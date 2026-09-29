"""Dataset ingestion script for Rajvardhan's SportsLens Ground Truth Dataset.
Reads the 'Dataset' sheet from the Excel file, normalizes claims and evidence sources,
and populates the database and JSON caches. Strictly ignores fictional illustrative examples.
"""

import os
import sys
import json
from datetime import datetime, date
import openpyxl

# Add project root to sys.path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.db.database import SessionLocal, init_db
from app.models.claim import Claim
from app.models.evidence import EvidenceSource
from app.core.logging import logger


def format_date(val):
    if val is None:
        return None
    if isinstance(val, (datetime, date)):
        return val.strftime("%Y-%m-%d")
    return str(val).strip()


def ingest_dataset(excel_path: str):
    if not os.path.exists(excel_path):
        raise FileNotFoundError(f"Excel dataset not found at {excel_path}")

    logger.info(f"Loading workbook: {excel_path}")
    wb = openpyxl.load_workbook(excel_path, data_only=True)

    if "Dataset" not in wb.sheetnames:
        raise ValueError("Workbook must contain a 'Dataset' sheet.")

    ws = wb["Dataset"]
    init_db()
    db = SessionLocal()

    claims_dict = {}
    evidence_rows = []

    # Read rows from row 2 onwards
    for r in range(2, ws.max_row + 1):
        claim_id = ws.cell(r, 1).value
        if not claim_id:
            continue
        claim_id = str(claim_id).strip()

        # Ignore non-claim headers or invalid identifiers
        if not claim_id.startswith("C"):
            continue

        claim_text = str(ws.cell(r, 2).value or "").strip()
        category = str(ws.cell(r, 3).value or "").strip()
        sport = str(ws.cell(r, 4).value or "Football").strip()
        headline = str(ws.cell(r, 5).value or "").strip()
        source_name = str(ws.cell(r, 6).value or "").strip()
        source_url = str(ws.cell(r, 7).value or "").strip()
        tier_raw = ws.cell(r, 8).value
        try:
            tier = int(tier_raw)
        except (ValueError, TypeError):
            tier = 3

        pub_date = format_date(ws.cell(r, 9).value)
        support_level = str(ws.cell(r, 10).value or "").strip()
        outcome_date = format_date(ws.cell(r, 11).value)
        reasoning = str(ws.cell(r, 12).value or "").strip()

        # Deduplicate Claims
        if claim_id not in claims_dict:
            claims_dict[claim_id] = {
                "id": claim_id,
                "claim_text": claim_text,
                "category": category,
                "sport": sport,
                "confirmed_outcome_date": outcome_date,
                "ground_truth_verdict": support_level,
                "reasoning_notes": reasoning,
            }

        evidence_rows.append({
            "claim_id": claim_id,
            "article_headline": headline,
            "source_name": source_name,
            "source_url": source_url,
            "tier": tier,
            "published_date": pub_date,
            "ground_truth_support_level": support_level,
            "reasoning_notes": reasoning,
            "content_snippet": headline  # Using headline and initial context as snippet
        })

    logger.info(f"Parsed {len(claims_dict)} unique claims and {len(evidence_rows)} evidence records.")

    # Clear and insert into database
    try:
        # Upsert Claims
        for c_id, c_data in claims_dict.items():
            existing = db.query(Claim).filter(Claim.id == c_id).first()
            if not existing:
                claim = Claim(**c_data)
                db.add(claim)
            else:
                for k, v in c_data.items():
                    setattr(existing, k, v)
        db.commit()

        # Compute embeddings for all evidence records in batch
        logger.info("Computing dense embeddings for evidence records...")
        headlines = [ev["article_headline"] for ev in evidence_rows]
        from app.services.embeddings import embedding_service
        vectors = embedding_service.embed_batch(headlines)
        for i, ev in enumerate(evidence_rows):
            ev["embedding_json"] = json.dumps(vectors[i])

        # Upsert Evidence Sources
        # Clear existing evidence sources to avoid duplicates on re-ingest
        db.query(EvidenceSource).delete()
        for ev in evidence_rows:
            source = EvidenceSource(**ev)
            db.add(source)
        db.commit()
        logger.info("Successfully saved claims and evidence to database with dense embeddings.")

        # Also write clean JSON files for fast offline access
        os.makedirs("data/processed", exist_ok=True)
        with open("data/processed/claims.json", "w", encoding="utf-8") as f:
            json.dump(list(claims_dict.values()), f, indent=2)

        with open("data/processed/evidence.json", "w", encoding="utf-8") as f:
            json.dump(evidence_rows, f, indent=2)

        logger.info("Dumped processed claims and evidence to data/processed/")

    except Exception as e:
        db.rollback()
        logger.error(f"Error during ingestion: {e}")
        raise
    finally:
        db.close()


if __name__ == "__main__":
    dataset_file = os.path.join(os.path.dirname(__file__), "..", "data", "raw", "SportsLensGroundTruthDataset_Football_v2.xlsx")
    ingest_dataset(dataset_file)

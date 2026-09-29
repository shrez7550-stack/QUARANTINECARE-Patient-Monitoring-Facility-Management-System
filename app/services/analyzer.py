"""Analysis Orchestrator for SportsLens.
Executes the full pipeline:
Claim Extraction -> Sports NER -> Evidence Retrieval -> Ranking -> NLI -> ERS -> Clickbait -> Explanation -> Persistence.
"""

import time
import uuid
import json
from typing import Dict, Any
from sqlalchemy.orm import Session
from app.services.claim_extractor import claim_extractor_service
from app.services.clickbait import clickbait_service
from app.services.retrieval import retrieval_service
from app.services.nli import nli_service
from app.services.ers import ers_engine
from app.services.explanation import explanation_service
from app.models.analysis import AnalysisRecord, ERSFactorRecord
from app.models.evidence import EvidenceRelation
from app.schemas.analyze import (
    AnalyzeResponse, ClaimOutput, EntityItem, ERSOutput, ERSFactorsOutput,
    BiasOutput, AnalyzeMetadata
)
from app.schemas.evidence import EvidenceItem
from app.core.logging import logger


class AnalysisOrchestrator:
    def __init__(self):
        logger.info("Initializing Analysis Orchestrator...")

    def analyze(self, raw_text: str, db: Session) -> AnalyzeResponse:
        start_time = time.time()
        analysis_id = str(uuid.uuid4())
        logger.info(f"[{analysis_id}] Beginning SportsLens analysis for input: '{raw_text[:50]}...'")

        # 1. Claim Extraction & Sports NER
        extracted = claim_extractor_service.extract_claim(raw_text)
        claim_text = extracted["claim_text"]
        entities = extracted["entities"]
        claim_type = extracted["claim_type"]
        sport = extracted["sport"]

        # 2. Clickbait & Language Quality Analysis
        bias_res = clickbait_service.analyze(raw_text)
        f4_quality = bias_res["language_quality_score"]

        # 3. Evidence Retrieval & Ranking
        retrieved_raw = retrieval_service.retrieve_evidence(
            claim_text=claim_text,
            entities=entities,
            db=db,
            top_k=5
        )

        # 4. NLI Inference on Retrieved Evidence
        evidence_items = []
        for ev in retrieved_raw:
            ev_headline = ev["headline"]
            ev_text = f"{ev_headline}. {ev.get('snippet', '')}"
            nli_res = nli_service.evaluate_pair(
                claim=claim_text,
                evidence=ev_text,
                source_name=ev["source"],
                tier=ev["tier"]
            )

            item = {
                "source": ev["source"],
                "headline": ev["headline"],
                "url": ev["url"],
                "tier": ev["tier"],
                "published_date": ev.get("published_date"),
                "snippet": ev.get("snippet"),
                "relationship": nli_res["label"],
                "confidence": nli_res["confidence"],
                "similarity_score": ev.get("similarity_score", 0.0),
                "retrieval_rank": ev.get("retrieval_rank", 1),
                "evidence_source_id": ev.get("id"),
                "claim_id": ev.get("claim_id")
            }
            evidence_items.append(item)

        # 5. ERS Calculation & Final Verdict
        ers_score, factors, verdict = ers_engine.calculate_ers(
            evidence_items=evidence_items,
            f4_language_quality=f4_quality,
            claim_context={"category": claim_type, "sport": sport}
        )

        # 6. Generate Grounded Explanation
        explanation = explanation_service.generate_explanation(
            claim_text=claim_text,
            verdict=verdict,
            ers_score=ers_score,
            factors=factors,
            evidence_items=evidence_items,
            bias_info=bias_res
        )

        latency_ms = int((time.time() - start_time) * 1000)

        # 7. Persist to Database
        try:
            matched_claim_id = evidence_items[0].get("claim_id") if evidence_items else None
            record = AnalysisRecord(
                id=analysis_id,
                claim_id=matched_claim_id,
                input_text=raw_text,
                extracted_claim=claim_text,
                claim_type=claim_type,
                sport=sport,
                verdict=verdict,
                ers_score=ers_score,
                explanation=explanation,
                processing_time_ms=latency_ms,
                entities_json=json.dumps(entities),
                bias_json=json.dumps(bias_res)
            )
            db.add(record)

            ers_record = ERSFactorRecord(
                analysis_id=analysis_id,
                f1_official_confirmation=factors["official_confirmation"],
                f2_trusted_publisher_coverage=factors["trusted_coverage"],
                f3_cross_source_agreement=factors["cross_source_agreement"],
                f4_language_quality=factors["clickbait"],
                f5_recency=factors["recency"],
                final_score=ers_score,
                breakdown_json=json.dumps(factors)
            )
            db.add(ers_record)

            for item in evidence_items:
                rel = EvidenceRelation(
                    analysis_id=analysis_id,
                    evidence_source_id=item.get("evidence_source_id"),
                    claim_text=claim_text,
                    evidence_headline=item["headline"],
                    predicted_label=item["relationship"],
                    confidence=item["confidence"],
                    similarity_score=item.get("similarity_score", 0.0),
                    reasoning=item.get("snippet")
                )
                db.add(rel)

            db.commit()
            logger.info(f"[{analysis_id}] Analysis persisted successfully in {latency_ms}ms.")
        except Exception as e:
            db.rollback()
            logger.error(f"[{analysis_id}] Failed to persist analysis record: {e}")

        # 8. Build API Response
        return AnalyzeResponse(
            id=analysis_id,
            claim=ClaimOutput(
                text=claim_text,
                entities=[EntityItem(**e) for e in entities],
                claim_type=claim_type,
                sport=sport
            ),
            verdict=verdict,
            ers=ERSOutput(
                score=ers_score,
                factors=ERSFactorsOutput(**factors)
            ),
            evidence=[EvidenceItem(**item) for item in evidence_items],
            explanation=explanation,
            bias=BiasOutput(**bias_res),
            metadata=AnalyzeMetadata(
                analysis_time_ms=latency_ms,
                retrieved_count=len(evidence_items)
            )
        )


# Singleton instance
orchestrator = AnalysisOrchestrator()

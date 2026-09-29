"""Analysis history endpoints."""

import json
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.models.analysis import AnalysisRecord
from app.models.evidence import EvidenceRelation
from app.schemas.analyze import (
    AnalyzeResponse, ClaimOutput, EntityItem, ERSOutput, ERSFactorsOutput,
    BiasOutput, AnalyzeMetadata
)
from app.schemas.evidence import EvidenceItem

router = APIRouter(prefix="/api/history", tags=["History"])


@router.get("", summary="Get recent analysis history")
def list_history(
    limit: int = Query(20, ge=1, le=100),
    offset: int = Query(0, ge=0),
    db: Session = Depends(get_db)
):
    records = db.query(AnalysisRecord).order_by(
        AnalysisRecord.created_at.desc()
    ).offset(offset).limit(limit).all()

    results = []
    for r in records:
        factors = {}
        if r.ers_factors:
            factors = {
                "official_confirmation": r.ers_factors.f1_official_confirmation,
                "trusted_coverage": r.ers_factors.f2_trusted_publisher_coverage,
                "cross_source_agreement": r.ers_factors.f3_cross_source_agreement,
                "clickbait": r.ers_factors.f4_language_quality,
                "recency": r.ers_factors.f5_recency
            }
        results.append({
            "id": r.id,
            "claim": r.extracted_claim,
            "verdict": r.verdict,
            "ers_score": r.ers_score,
            "factors": factors,
            "created_at": r.created_at.isoformat() if r.created_at else None
        })

    return {
        "total": len(results),
        "items": results
    }


@router.get("/{analysis_id}", response_model=AnalyzeResponse, summary="Get full details of a specific past analysis")
def get_analysis_detail(analysis_id: str, db: Session = Depends(get_db)):
    record = db.query(AnalysisRecord).filter(AnalysisRecord.id == analysis_id).first()
    if not record:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Analysis '{analysis_id}' not found."
        )

    entities = json.loads(record.entities_json) if record.entities_json else []
    bias_data = json.loads(record.bias_json) if record.bias_json else {
        "sensationalism_score": 0.0,
        "language_quality_score": 1.0,
        "indicators": [],
        "detected_phrases": []
    }

    factors_dict = {
        "official_confirmation": 0.0,
        "trusted_coverage": 0.0,
        "cross_source_agreement": 0.0,
        "clickbait": 1.0,
        "recency": 0.5
    }
    if record.ers_factors:
        factors_dict = {
            "official_confirmation": record.ers_factors.f1_official_confirmation,
            "trusted_coverage": record.ers_factors.f2_trusted_publisher_coverage,
            "cross_source_agreement": record.ers_factors.f3_cross_source_agreement,
            "clickbait": record.ers_factors.f4_language_quality,
            "recency": record.ers_factors.f5_recency
        }

    relations = db.query(EvidenceRelation).filter(EvidenceRelation.analysis_id == analysis_id).all()
    evidence_items = []
    for rel in relations:
        tier = 3
        source_name = "Retrieved Source"
        url = ""
        pub_date = None
        if rel.evidence_source:
            tier = rel.evidence_source.tier
            source_name = rel.evidence_source.source_name
            url = rel.evidence_source.source_url
            pub_date = rel.evidence_source.published_date

        evidence_items.append(EvidenceItem(
            source=source_name,
            headline=rel.evidence_headline,
            url=url,
            tier=tier,
            published_date=pub_date,
            snippet=rel.reasoning,
            relationship=rel.predicted_label,
            confidence=rel.confidence,
            similarity_score=rel.similarity_score
        ))

    return AnalyzeResponse(
        id=record.id,
        claim=ClaimOutput(
            text=record.extracted_claim,
            entities=[EntityItem(**e) for e in entities],
            claim_type=record.claim_type or "General",
            sport=record.sport or "Football"
        ),
        verdict=record.verdict,
        ers=ERSOutput(
            score=record.ers_score,
            factors=ERSFactorsOutput(**factors_dict)
        ),
        evidence=evidence_items,
        explanation=record.explanation,
        bias=BiasOutput(**bias_data),
        metadata=AnalyzeMetadata(
            analysis_time_ms=record.processing_time_ms,
            retrieved_count=len(evidence_items)
        )
    )

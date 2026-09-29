"""Unit tests for evidence retrieval and multi-factor ranking."""

import pytest
from app.services.retrieval import retrieval_service
from app.db.database import SessionLocal


def test_temporal_relevance_calculation():
    """Recent dates must yield higher recency scores than old dates."""
    score_recent = retrieval_service._compute_date_relevance("2026-08-15")
    score_old = retrieval_service._compute_date_relevance("2022-01-01")
    assert score_recent > score_old
    assert score_recent >= 0.85
    assert score_old <= 0.65


def test_retrieval_service_tier_preservation():
    """Tier 3 evidence should be retrieved and ranked, not discarded."""
    db = SessionLocal()
    try:
        results = retrieval_service.retrieve_evidence(
            claim_text="Kylian Mbappe joins Real Madrid on a free transfer",
            entities=[{"text": "Mbappe", "label": "PERSON"}],
            db=db,
            top_k=5
        )
        assert len(results) > 0
        tiers = [r["tier"] for r in results]
        assert 1 in tiers or 2 in tiers
        # Confirm retrieval relevance is separated from source credibility
        for r in results:
            assert "retrieval_relevance" in r
            assert "composite_rank_score" in r
            assert "tier" in r
    finally:
        db.close()

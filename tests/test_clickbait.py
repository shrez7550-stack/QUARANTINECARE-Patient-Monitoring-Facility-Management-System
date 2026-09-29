"""Unit tests for Clickbait and Sensational Language detection."""

import pytest
from app.services.clickbait import clickbait_service


def test_clean_objective_headline():
    headline = "Manchester United appoint Ruben Amorim as head coach"
    res = clickbait_service.analyze(headline)
    assert res["sensationalism_score"] <= 0.10
    assert res["language_quality_score"] >= 0.90
    assert len(res["indicators"]) == 0


def test_sensational_clickbait_headline():
    headline = "BREAKING: You Won't Believe What Happened After the Final Whistle!!!!"
    res = clickbait_service.analyze(headline)
    assert res["sensationalism_score"] >= 0.40
    assert res["language_quality_score"] <= 0.60
    assert "Curiosity-gap / sensational phrasing" in res["indicators"]
    assert "Excessive emotional punctuation" in res["indicators"]


def test_inverse_relationship():
    """F4 must strictly be 1.0 - sensationalism_score."""
    res = clickbait_service.analyze("SHOCKING: Star breaks silence on nightmare exit")
    assert round(res["language_quality_score"] + res["sensationalism_score"], 2) == 1.0

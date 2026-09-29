"""Integration tests for SportsLens FastAPI endpoints."""

import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_health_check_endpoint():
    res = client.get("/api/health")
    assert res.status_code == 200
    data = res.json()
    assert data["status"] in ("ok", "degraded")
    assert "models" in data
    assert "database" in data


def test_analyze_endpoint_valid():
    payload = {"text": "Erling Haaland becomes fastest player to 100 Premier League goals"}
    res = client.post("/api/analyze", json=payload)
    assert res.status_code == 200
    data = res.json()

    # Check contract response structure
    assert "claim" in data
    assert data["claim"]["text"] != ""
    assert "verdict" in data
    assert data["verdict"] in ("SUPPORTED", "PARTIALLY_SUPPORTED", "CONTRADICTED", "INSUFFICIENT_EVIDENCE")

    assert "ers" in data
    assert 0.0 <= data["ers"]["score"] <= 100.0
    assert "factors" in data["ers"]
    factors = data["ers"]["factors"]
    for f in ["official_confirmation", "trusted_coverage", "cross_source_agreement", "clickbait", "recency"]:
        assert f in factors
        assert 0.0 <= factors[f] <= 1.0

    assert "evidence" in data
    assert isinstance(data["evidence"], list)

    assert "explanation" in data
    assert len(data["explanation"]) > 50

    assert "bias" in data
    assert "metadata" in data
    assert data["metadata"]["analysis_time_ms"] >= 0


def test_analyze_endpoint_validation_error():
    """Inputs shorter than 5 chars must return 400 Bad Request."""
    res = client.post("/api/analyze", json={"text": "Goal"})
    assert res.status_code == 400


def test_history_endpoints():
    # 1. List history
    list_res = client.get("/api/history")
    assert list_res.status_code == 200
    items = list_res.json()["items"]
    assert len(items) > 0

    # 2. Get specific item
    target_id = items[0]["id"]
    detail_res = client.get(f"/api/history/{target_id}")
    assert detail_res.status_code == 200
    detail_data = detail_res.json()
    assert detail_data["id"] == target_id
    assert "explanation" in detail_data

"""Unit tests for Natural Language Inference (NLI) service."""

import pytest
from app.services.nli import nli_service


def test_nli_support():
    claim = "Alexander Isak completes transfer from Newcastle to Liverpool"
    evidence = "Liverpool complete signing of Alexander Isak"
    res = nli_service.evaluate_pair(claim, evidence, source_name="Liverpool FC (official)", tier=1)
    assert res["label"] == "SUPPORTED"
    assert res["confidence"] >= 0.80


def test_nli_contradiction():
    claim = "Victor Osimhen completes deadline-day move to Chelsea"
    evidence = "Victor Osimhen in limbo after Chelsea deadline day move fails"
    res = nli_service.evaluate_pair(claim, evidence, source_name="ESPN", tier=2)
    assert res["label"] == "CONTRADICTED"
    assert res["confidence"] >= 0.85


def test_nli_insufficient():
    claim = "Marcus Rashford's Barcelona loan is made permanent"
    evidence = "Barcelona reluctant to pay GBP26m for Rashford's permanent transfer"
    res = nli_service.evaluate_pair(claim, evidence, source_name="OneFootball", tier=3)
    assert res["label"] == "INSUFFICIENT"


def test_nli_unrelated_person_isolation():
    """Unrelated denials about a different person must not falsely contradict the claim."""
    claim = "Kylian Mbappe joins Real Madrid on a free transfer"
    evidence = "Real Madrid deny interest in signing Chelsea's Enzo Fernandez"
    res = nli_service.evaluate_pair(claim, evidence, source_name="ESPN", tier=2)
    assert res["label"] == "INSUFFICIENT"

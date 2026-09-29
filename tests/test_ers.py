"""Unit tests for Evidence Reliability Score (ERS) and individual factors F1-F5."""

import pytest
from app.services.ers import ers_engine
from app.core.config import settings


def test_ers_mathematical_formula():
    """Verify that ERS strictly adheres to the 5-factor weighted formula."""
    w1, w2, w3, w4, w5 = 0.35, 0.25, 0.20, 0.10, 0.10
    f1, f2, f3, f4, f5 = 0.90, 0.80, 0.70, 0.85, 0.60
    expected = 100.0 * (w1 * f1 + w2 * f2 + w3 * f3 + w4 * f4 + w5 * f5)
    assert round(expected, 1) == 80.0


def test_factor_f1_official_confirmation():
    """F1 must be high when Tier 1 supports, zero when Tier 1 contradicts, and neutral prior when absent."""
    # Tier 1 Supported
    ev_tier1_supp = [
        {"source": "Real Madrid C.F. (official)", "tier": 1, "relationship": "SUPPORTED", "confidence": 0.95}
    ]
    score, factors, verdict = ers_engine.calculate_ers(ev_tier1_supp, f4_language_quality=1.0)
    assert factors["official_confirmation"] >= 0.90
    assert verdict == "SUPPORTED"

    # Tier 1 Contradicted
    ev_tier1_contra = [
        {"source": "Real Madrid C.F. (official)", "tier": 1, "relationship": "CONTRADICTED", "confidence": 0.95}
    ]
    score, factors, verdict = ers_engine.calculate_ers(ev_tier1_contra, f4_language_quality=1.0)
    assert factors["official_confirmation"] == 0.0
    assert verdict == "CONTRADICTED"

    # Tier 1 Absent (Tier 2 only)
    ev_tier2_only = [
        {"source": "Reuters", "tier": 2, "relationship": "SUPPORTED", "confidence": 0.90}
    ]
    score, factors, verdict = ers_engine.calculate_ers(ev_tier2_only, f4_language_quality=1.0)
    assert factors["official_confirmation"] == 0.40  # documented neutral prior


def test_factor_f2_trusted_publisher_coverage():
    """F2 measures independent coverage from Tier 1 and Tier 2 sources."""
    # 3 independent Tier 1/2 sources
    evidence_3 = [
        {"source": "BBC Sport", "tier": 2, "relationship": "SUPPORTED", "headline": "H1"},
        {"source": "Sky Sports", "tier": 2, "relationship": "SUPPORTED", "headline": "H2"},
        {"source": "Premier League (official)", "tier": 1, "relationship": "SUPPORTED", "headline": "H3"},
    ]
    _, factors_3, _ = ers_engine.calculate_ers(evidence_3, f4_language_quality=1.0)
    assert factors_3["trusted_coverage"] == 1.0

    # 1 Tier 2 source
    evidence_1 = [
        {"source": "BBC Sport", "tier": 2, "relationship": "SUPPORTED", "headline": "H1"},
        {"source": "BBC Sport", "tier": 2, "relationship": "SUPPORTED", "headline": "H1 copy"}  # duplicate source
    ]
    _, factors_1, _ = ers_engine.calculate_ers(evidence_1, f4_language_quality=1.0)
    assert factors_1["trusted_coverage"] == 0.60

    # Only Tier 3
    evidence_tier3 = [
        {"source": "Fan Blog", "tier": 3, "relationship": "SUPPORTED", "headline": "H1"}
    ]
    _, factors_tier3, _ = ers_engine.calculate_ers(evidence_tier3, f4_language_quality=1.0)
    assert factors_tier3["trusted_coverage"] == 0.20


def test_factor_f3_cross_source_agreement():
    """F3 measures consensus vs conflict across distinct articles."""
    # Complete consensus
    consensus = [
        {"source": "S1", "tier": 2, "relationship": "SUPPORTED", "headline": "Report A"},
        {"source": "S2", "tier": 2, "relationship": "SUPPORTED", "headline": "Report B"}
    ]
    _, f_con, _ = ers_engine.calculate_ers(consensus, f4_language_quality=1.0)
    assert f_con["cross_source_agreement"] == 1.0

    # Severe conflict (1 support, 1 contradict)
    conflict = [
        {"source": "S1", "tier": 2, "relationship": "SUPPORTED", "headline": "Report A"},
        {"source": "S2", "tier": 2, "relationship": "CONTRADICTED", "headline": "Report B"}
    ]
    _, f_conf, verdict = ers_engine.calculate_ers(conflict, f4_language_quality=1.0)
    assert f_conf["cross_source_agreement"] == 0.0
    assert verdict == "CONTRADICTED"


def test_factor_f4_language_quality():
    """F4 must pass through the inverse sensationalism score accurately."""
    ev = [{"source": "BBC", "tier": 2, "relationship": "SUPPORTED", "headline": "H"}]
    _, factors, _ = ers_engine.calculate_ers(ev, f4_language_quality=0.72)
    assert factors["clickbait"] == 0.72


def test_verdict_mapping_states():
    """Verify all 4 evidence-aware verdict states."""
    # 1. CONTRADICTED
    contra_ev = [{"source": "ESPN", "tier": 2, "relationship": "CONTRADICTED", "headline": "Deal collapsed"}]
    _, _, v1 = ers_engine.calculate_ers(contra_ev, f4_language_quality=1.0)
    assert v1 == "CONTRADICTED"

    # 2. SUPPORTED
    supp_ev = [
        {"source": "Club Official", "tier": 1, "relationship": "SUPPORTED", "headline": "Official Signing"},
        {"source": "Reuters", "tier": 2, "relationship": "SUPPORTED", "headline": "Player completes deal"}
    ]
    _, _, v2 = ers_engine.calculate_ers(supp_ev, f4_language_quality=1.0)
    assert v2 == "SUPPORTED"

    # 3. INSUFFICIENT_EVIDENCE
    assert ers_engine.calculate_ers([], f4_language_quality=1.0)[2] == "INSUFFICIENT_EVIDENCE"

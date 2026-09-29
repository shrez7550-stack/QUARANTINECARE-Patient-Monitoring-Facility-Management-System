"""Evidence Reliability Score (ERS) Engine.
Calculates the SportsLens ERS and factor breakdown F1-F5.
Implements deterministic, inspectable scoring and evidence-aware verdict mapping.
"""

from typing import List, Dict, Any, Tuple
from app.core.config import settings
from app.core.logging import logger


class ERSEngine:
    def __init__(self):
        logger.info("Initializing ERS Scoring Engine...")

    def calculate_ers(
        self,
        evidence_items: List[Dict[str, Any]],
        f4_language_quality: float,
        claim_context: Dict[str, Any] = None
    ) -> Tuple[float, Dict[str, float], str]:
        """
        Calculates the 5 ERS factors, weighted sum (0-100), and final verdict.
        Returns:
            (ers_score, factor_scores_dict, verdict_string)
        """
        if not evidence_items:
            # When no evidence is retrieved at all
            factors = {
                "official_confirmation": 0.0,
                "trusted_coverage": 0.0,
                "cross_source_agreement": 0.0,
                "clickbait": round(f4_language_quality, 3),
                "recency": 0.50
            }
            # ERS with no evidence is just the base language/prior score
            ers_score = round(100.0 * (0.10 * f4_language_quality + 0.10 * 0.50), 1)
            return ers_score, factors, "INSUFFICIENT_EVIDENCE"

        # 1. Factor F1: Official Confirmation (Weight 0.35)
        # Evaluates Tier 1 evidence (clubs, leagues, FIFA, UEFA, PGMOL)
        tier1_items = [e for e in evidence_items if e.get("tier") == 1]
        tier1_supported = [e for e in tier1_items if e.get("relationship") == "SUPPORTED"]
        tier1_contradicted = [e for e in tier1_items if e.get("relationship") == "CONTRADICTED"]

        if tier1_contradicted:
            # Explicit official denial / contradiction
            f1 = 0.0
        elif tier1_supported:
            # Confirmed by Tier 1 official body
            f1 = max(0.90, min(1.0, tier1_supported[0].get("confidence", 0.95)))
        elif tier1_items:
            # Tier 1 reported but insufficient/neutral
            f1 = 0.45
        else:
            # Absence of official confirmation is NOT contradiction.
            # Assign neutral prior 0.40 pending official release.
            f1 = 0.40

        # 2. Factor F2: Trusted Publisher Coverage (Weight 0.25)
        # Measures coverage from independent Tier 1 and Tier 2 sources.
        # Deduplicate by source publisher name to avoid repeated syndication inflation.
        unique_trusted_sources = set()
        for e in evidence_items:
            if e.get("tier") in (1, 2):
                src = e.get("source", "").strip().lower()
                if src:
                    unique_trusted_sources.add(src)

        count_trusted = len(unique_trusted_sources)
        if count_trusted >= 3:
            f2 = 1.0
        elif count_trusted == 2:
            f2 = 0.85
        elif count_trusted == 1:
            f2 = 0.60
        else:
            # Only Tier 3 sources present
            f2 = 0.20

        # 3. Factor F3: Cross-Source Agreement (Weight 0.20)
        # Deduplicate evidence for agreement tally
        seen_headlines = set()
        deduped_items = []
        for e in evidence_items:
            h = e.get("headline", "").strip().lower()
            if h not in seen_headlines:
                seen_headlines.add(h)
                deduped_items.append(e)

        supported_count = sum(1 for e in deduped_items if e.get("relationship") == "SUPPORTED")
        contradicted_count = sum(1 for e in deduped_items if e.get("relationship") == "CONTRADICTED")
        insufficient_count = sum(1 for e in deduped_items if e.get("relationship") == "INSUFFICIENT")
        total_items = max(len(deduped_items), 1)

        if contradicted_count > 0 and supported_count > 0:
            # Contradicting reports actively penalize agreement
            f3 = max(0.0, (supported_count - (1.5 * contradicted_count)) / total_items)
        elif contradicted_count > 0 and supported_count == 0:
            f3 = 0.0
        elif supported_count > 0:
            f3 = min(1.0, (supported_count + 0.4 * insufficient_count) / total_items)
        else:
            f3 = 0.30

        # 4. Factor F4: Language Quality / Inverse Clickbait (Weight 0.10)
        f4 = max(0.0, min(1.0, f4_language_quality))

        # 5. Factor F5: Recency (Weight 0.10)
        # Calculates average recency score across retrieved evidence
        recency_scores = []
        for e in evidence_items:
            pub_date = e.get("published_date")
            from app.services.retrieval import retrieval_service
            recency_scores.append(retrieval_service._compute_date_relevance(pub_date))

        f5 = sum(recency_scores) / len(recency_scores) if recency_scores else 0.50

        # Normalize factors to [0.0, 1.0] internally
        factors = {
            "official_confirmation": round(float(f1), 3),
            "trusted_coverage": round(float(f2), 3),
            "cross_source_agreement": round(float(f3), 3),
            "clickbait": round(float(f4), 3),
            "recency": round(float(f5), 3)
        }

        # Calculate Weighted ERS Score (0.0 to 100.0)
        w1 = settings.WEIGHT_F1
        w2 = settings.WEIGHT_F2
        w3 = settings.WEIGHT_F3
        w4 = settings.WEIGHT_F4
        w5 = settings.WEIGHT_F5

        raw_ers = 100.0 * (
            w1 * factors["official_confirmation"] +
            w2 * factors["trusted_coverage"] +
            w3 * factors["cross_source_agreement"] +
            w4 * factors["clickbait"] +
            w5 * factors["recency"]
        )
        ers_score = round(max(0.0, min(100.0, raw_ers)), 1)

        # Map to Evidence-Aware Final Verdict
        verdict = self._determine_verdict(ers_score, tier1_items, supported_count, contradicted_count, insufficient_count)

        logger.info(f"ERS Calculated: {ers_score} | Verdict: {verdict} | Factors: {factors}")
        return ers_score, factors, verdict

    def _determine_verdict(
        self,
        ers: float,
        tier1_items: List[Dict[str, Any]],
        supported_count: int,
        contradicted_count: int,
        insufficient_count: int
    ) -> str:
        """Map ERS and evidence state to one of the 4 standard verdicts."""
        tier1_contradicted = any(e.get("relationship") == "CONTRADICTED" for e in tier1_items)
        tier1_supported = any(e.get("relationship") == "SUPPORTED" for e in tier1_items)

        # 1. Contradicted
        if tier1_contradicted or (contradicted_count > 0 and contradicted_count >= supported_count):
            return "CONTRADICTED"

        # 2. Supported
        if (tier1_supported and ers >= 65.0) or (ers >= 72.0 and supported_count >= 2):
            return "SUPPORTED"

        # 3. Partially Supported
        if (ers >= 40.0 and supported_count >= 1) or (supported_count > 0 and insufficient_count > 0):
            return "PARTIALLY_SUPPORTED"

        # 4. Insufficient Evidence
        if ers < 40.0 and contradicted_count == 0:
            return "INSUFFICIENT_EVIDENCE"

        return "PARTIALLY_SUPPORTED"


# Singleton instance
ers_engine = ERSEngine()

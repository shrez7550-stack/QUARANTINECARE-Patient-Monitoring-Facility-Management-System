"""Evidence-Grounded Explanation Engine.
Generates structured, plain-language explanations referencing actual retrieved sources,
source credibility tiers, NLI relationships, and the ERS factor breakdown.
Never invents facts, sources, or URLs.
"""

from typing import List, Dict, Any
from app.core.logging import logger


class ExplanationService:
    def __init__(self):
        logger.info("Initializing Explanation Engine...")

    def generate_explanation(
        self,
        claim_text: str,
        verdict: str,
        ers_score: float,
        factors: Dict[str, float],
        evidence_items: List[Dict[str, Any]],
        bias_info: Dict[str, Any]
    ) -> str:
        """
        Synthesizes a 6-part evidence-grounded explanation based on structured facts.
        """
        sections = []

        # 1. Overall Assessment
        sections.append(
            f"### 1. Overall Assessment\n"
            f"The claim **\"{claim_text}\"** is classified as **{verdict.replace('_', ' ')}** "
            f"with an Evidence Reliability Score (ERS) of **{ers_score}/100**."
        )

        # Separate Evidence by relationship and tier
        supporting = [e for e in evidence_items if e.get("relationship") == "SUPPORTED"]
        contradicting = [e for e in evidence_items if e.get("relationship") == "CONTRADICTED"]
        insufficient = [e for e in evidence_items if e.get("relationship") == "INSUFFICIENT"]
        tier1 = [e for e in evidence_items if e.get("tier") == 1]
        tier2 = [e for e in evidence_items if e.get("tier") == 2]
        tier3 = [e for e in evidence_items if e.get("tier") == 3]

        # 2. Strongest Supporting Evidence
        if supporting:
            support_bullets = []
            for ev in supporting[:3]:
                date_str = f" on {ev.get('published_date')}" if ev.get('published_date') else ""
                support_bullets.append(
                    f"- **{ev.get('source')}** (Tier {ev.get('tier')}){date_str}: \"{ev.get('headline')}\""
                )
            sections.append(
                "### 2. Strongest Supporting Evidence\n" + "\n".join(support_bullets)
            )
        else:
            sections.append(
                "### 2. Strongest Supporting Evidence\n"
                "No direct official or trusted corroborating evidence was found to verify this claim."
            )

        # 3. Conflicting Evidence
        if contradicting:
            conflict_bullets = []
            for ev in contradicting[:3]:
                date_str = f" on {ev.get('published_date')}" if ev.get('published_date') else ""
                conflict_bullets.append(
                    f"- **{ev.get('source')}** (Tier {ev.get('tier')}){date_str}: \"{ev.get('headline')}\""
                )
            sections.append(
                "### 3. Conflicting Evidence / Contradictions\n" + "\n".join(conflict_bullets)
            )
        else:
            sections.append(
                "### 3. Conflicting Evidence\n"
                "No explicit denials or contradictory statements from credible sports sources were retrieved."
            )

        # 4. Source Quality Hierarchy
        sections.append(
            f"### 4. Source Credibility Breakdown\n"
            f"- **Tier 1 (Official Feeds)**: {len(tier1)} source(s) — "
            f"{', '.join(e.get('source') for e in tier1) if tier1 else 'None retrieved'}\n"
            f"- **Tier 2 (Trusted Wire/Press)**: {len(tier2)} source(s) — "
            f"{', '.join(set(e.get('source') for e in tier2)) if tier2 else 'None retrieved'}\n"
            f"- **Tier 3 (Aggregators/Blogs)**: {len(tier3)} source(s) — "
            f"{', '.join(set(e.get('source') for e in tier3)) if tier3 else 'None retrieved'}"
        )

        # 5. Uncertainty & Important Nuances
        uncertainty_points = []
        if not tier1 and verdict != "CONTRADICTED":
            uncertainty_points.append(
                "The claim lacks direct Tier 1 official confirmation from the governing body or club."
            )
        if insufficient:
            uncertainty_points.append(
                f"{len(insufficient)} source(s) report unconfirmed timeline estimates or preliminary discussions."
            )
        if bias_info.get("sensationalism_score", 0.0) > 0.3:
            uncertainty_points.append(
                f"Headline language contains sensational patterns ({', '.join(bias_info.get('indicators', []))})."
            )
        if not uncertainty_points:
            uncertainty_points.append("Evidence is consistent across multiple independent verified outlets.")

        sections.append(
            "### 5. Uncertainty & Contextual Nuance\n" + "\n".join(f"- {p}" for p in uncertainty_points)
        )

        # 6. ERS Factor Breakdown Rationale
        f1_val = round(factors.get("official_confirmation", 0) * 100, 1)
        f2_val = round(factors.get("trusted_coverage", 0) * 100, 1)
        f3_val = round(factors.get("cross_source_agreement", 0) * 100, 1)
        f4_val = round(factors.get("clickbait", 0) * 100, 1)
        f5_val = round(factors.get("recency", 0) * 100, 1)

        sections.append(
            f"### 6. Evidence Reliability Score (ERS) Rationale\n"
            f"The composite score of **{ers_score}** was computed from the 5 standardized factors:\n"
            f"- **F1 (Official Confirmation, 35%)**: {f1_val}/100 — "
            f"{'Direct Tier 1 confirmation' if f1_val >= 80 else ('Official denial / dispute' if f1_val == 0 else 'Absence of Tier 1 statement (neutral prior)')}\n"
            f"- **F2 (Trusted Coverage, 25%)**: {f2_val}/100 — Based on independent Tier 1/2 coverage volume\n"
            f"- **F3 (Cross-Source Agreement, 20%)**: {f3_val}/100 — NLI consistency across retrieved outlets\n"
            f"- **F4 (Language Quality, 10%)**: {f4_val}/100 — Inverse sensationalism index\n"
            f"- **F5 (Recency, 10%)**: {f5_val}/100 — Freshness of reporting relative to the claim date"
        )

        return "\n\n".join(sections)


# Singleton instance
explanation_service = ExplanationService()

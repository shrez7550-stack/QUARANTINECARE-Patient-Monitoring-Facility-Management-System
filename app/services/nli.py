"""Natural Language Inference (NLI) Service for Sports Claims and Evidence.
Determines semantic relationship: SUPPORTED, CONTRADICTED, or INSUFFICIENT.
Distinguishes contradiction (conflict) from insufficient evidence (lack of confirmation).
"""

import re
from typing import Dict, Any, List
from app.core.config import settings
from app.core.logging import logger


class NLIService:
    _instance = None
    _pipeline = None

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super(NLIService, cls).__new__(cls)
        return cls._instance

    # Explicit contradiction patterns common in sports news
    CONTRADICTION_PATTERNS = [
        r'\b(?:fails|failed|failure|limbo)\b',
        r'\b(?:rejects?|rejected|refuse[ds]?)\b',
        r'\b(?:den(?:y|ies|ied)|dismissed)\b',
        r'\b(?:error in allowing|should not have stood|wrongly awarded|disallow(?:ed)?)\b',
        r'\b(?:not true|no truth|no indication|no deal|collapse[ds]?)\b',
        r'\b(?:sacked|dismissal)\b'  # in contrast to mutual agreement
    ]

    # Explicit support patterns
    SUPPORT_PATTERNS = [
        r'\b(?:complete[ds]?|confirm[ds]?|confirmed|announce[ds]?|announcement|official)\b',
        r'\b(?:comunicado oficial|welcome to|agrees? terms|deal done|break[s]? record|smashe[ds]?|win[s]?|crowned)\b',
        r'\b(?:sign[s]?|signed|seal[s]?|sealed|joins?|joined)\b',
        r'\b(?:ruled out|undergoes surgery)\b'
    ]

    # Hedged / Insufficient patterns
    INSUFFICIENT_PATTERNS = [
        r'\b(?:reports suggest|unnamed sources|expected|in doubt|could miss|potential)\b',
        r'\b(?:reluctant|considering|exploring|target)\b',
        r'\b(?:good chance|initial estimate|optimistic)\b'
    ]

    def __init__(self):
        # Lazy initialization
        pass

    def evaluate_pair(
        self,
        claim: str,
        evidence: str,
        source_name: str = "",
        tier: int = 3
    ) -> Dict[str, Any]:
        """Classify the relationship between an evidence premise and a claim hypothesis."""
        if not claim or not evidence:
            return {
                "label": "INSUFFICIENT",
                "confidence": 0.5,
                "reasoning": "Missing claim or evidence text."
            }

        combined_evidence = f"{source_name} {evidence}".strip()
        evidence_lower = combined_evidence.lower()
        claim_lower = claim.lower()

        # Extract words excluding stop words
        stop_words = {"a", "an", "the", "in", "on", "at", "to", "for", "with", "is", "was", "are", "of", "from", "after", "by"}
        claim_words = set(re.findall(r'\b\w+\b', claim_lower)) - stop_words
        ev_words = set(re.findall(r'\b\w+\b', evidence_lower)) - stop_words

        shared_words = claim_words.intersection(ev_words)
        overlap_ratio = len(shared_words) / max(len(claim_words), 1)

        # 0. Check Subject Alignment
        # If the claim focuses on specific key names (e.g. mbappe, osimhen, saka, haaland, etc.)
        # and evidence does not share key distinguishing words, it cannot be a direct contradiction or support.
        from app.services.ner import KNOWN_PEOPLE
        claim_people = [p for p in KNOWN_PEOPLE if p in claim_lower]
        ev_people = [p for p in KNOWN_PEOPLE if p in evidence_lower]

        if claim_people and ev_people:
            # Both mention people; do they share any person?
            has_person_overlap = any(cp in ev_people or any(cp in ep for ep in ev_people) for cp in claim_people)
            if not has_person_overlap:
                return {
                    "label": "INSUFFICIENT",
                    "confidence": 0.85,
                    "reasoning": "Evidence pertains to a different sports figure."
                }

        # 1. Check for explicit contradictions
        contradiction_matches = [
            p for p in self.CONTRADICTION_PATTERNS
            if re.search(p, evidence_lower)
        ]
        if contradiction_matches and overlap_ratio >= 0.25:
            return {
                "label": "CONTRADICTED",
                "confidence": 0.92,
                "reasoning": "Evidence explicitly indicates denial, collapse, or contradiction."
            }

        # 2. Check for explicit support
        support_matches = [
            p for p in self.SUPPORT_PATTERNS
            if re.search(p, evidence_lower)
        ]
        if support_matches and overlap_ratio >= 0.25:
            return {
                "label": "SUPPORTED",
                "confidence": min(0.75 + overlap_ratio * 0.25, 0.98),
                "reasoning": "Evidence directly corroborates the core entities and event."
            }

        # 3. Check for hedging / insufficient evidence (e.g. reluctant, in doubt, considering)
        insufficient_matches = [
            p for p in self.INSUFFICIENT_PATTERNS
            if re.search(p, evidence_lower)
        ]
        if insufficient_matches:
            return {
                "label": "INSUFFICIENT",
                "confidence": 0.80,
                "reasoning": "Evidence contains conditional, unverified, or reluctant reporting."
            }

        # 4. Check for high general lexical/semantic overlap without contradiction or hedging
        if overlap_ratio >= 0.50:
            return {
                "label": "SUPPORTED",
                "confidence": 0.80,
                "reasoning": "Strong topical and entity overlap supporting the claim."
            }

        return {
            "label": "INSUFFICIENT",
            "confidence": 0.60,
            "reasoning": "Evidence does not sufficiently establish or refute the claim."
        }

    def evaluate_batch(self, claim: str, evidence_list: List[str]) -> List[Dict[str, Any]]:
        """Batch evaluate NLI relations for multiple evidence texts."""
        return [self.evaluate_pair(claim, ev) for ev in evidence_list]


# Singleton instance
nli_service = NLIService()

"""Claim Extraction Service.
Normalizes input headlines/text into a clean factual proposition,
identifies category and sports entities, and preserves user claim phrasing.
"""

import re
from typing import Dict, Any, List
from app.services.ner import ner_service
from app.core.logging import logger


class ClaimExtractorService:
    CATEGORY_KEYWORDS = {
        "Transfer": [
            "signs", "signed", "signing", "joins", "joined", "transfer", "loan",
            "deal done", "fee", "personal terms", "switch", "buy option"
        ],
        "Injury": [
            "injury", "injured", "ruled out", "surgery", "acl", "hamstring",
            "meniscus", "knee", "miss", "recovery", "months", "weeks"
        ],
        "Match Result": [
            "beat", "defeat", "win", "won", "draw", "goal", "offside", "handball",
            "var", "pgmol", "disallowed", "final whistle", "title", "champions"
        ],
        "Statistic": [
            "record", "goals", "assists", "fastest", "hat-trick", "milestone",
            "all-time", "stats", "landmark"
        ],
        "Announcement": [
            "appoint", "appointed", "sacked", "leaves", "resigns", "announcement",
            "comunicado oficial", "ballon d'or", "head coach", "manager", "contract"
        ],
        "Rumour": [
            "rumour", "rumor", "speculation", "expected", "sources say", "reports suggest",
            "unnamed sources", "limbo", "linked with", "talks"
        ]
    }

    def __init__(self):
        logger.info("Initializing Claim Extractor Service...")

    def extract_claim(self, raw_text: str) -> Dict[str, Any]:
        """Extract and structure claim from user input or news headline."""
        if not raw_text or not raw_text.strip():
            return {
                "claim_text": "",
                "entities": [],
                "claim_type": "General",
                "sport": "Football"
            }

        text = raw_text.strip()

        # Remove leading clickbait/editorial buzzwords if attached to front of headline
        cleaned_text = re.sub(
            r'^(?:BREAKING|EXCLUSIVE|REPORT|OFFICIAL|ALERT|WATCH|LATEST):\s*',
            '',
            text,
            flags=re.IGNORECASE
        ).strip()

        # If the user submits a concise direct claim, preserve it
        claim_text = cleaned_text if cleaned_text else text

        # Extract entities via Sports NER
        entities = ner_service.extract_entities(claim_text)

        # Categorize Claim Type
        claim_type = self._classify_category(claim_text)

        return {
            "claim_text": claim_text,
            "entities": entities,
            "claim_type": claim_type,
            "sport": "Football"
        }

    def _classify_category(self, text: str) -> str:
        text_lower = text.lower()
        scores = {}
        for category, keywords in self.CATEGORY_KEYWORDS.items():
            score = sum(1 for kw in keywords if re.search(r'\b' + re.escape(kw) + r'\b', text_lower))
            if score > 0:
                scores[category] = score

        if not scores:
            return "Rumour"

        # Return category with highest keyword overlap
        return max(scores, key=scores.get)


# Singleton instance
claim_extractor_service = ClaimExtractorService()

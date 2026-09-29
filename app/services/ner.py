"""Sports Named Entity Recognition (NER) Service.
Modular entity extraction identifying players, teams, leagues, statistics, dates, and medical terms.
Designed to be modular and replaceable with fine-tuned models.
"""

import re
from typing import List, Dict, Any
from app.core.logging import logger

# Sports Entity Gazetteers & Lexicons
KNOWN_CLUBS = {
    "real madrid", "barcelona", "manchester united", "man utd", "manchester city", "man city",
    "chelsea", "arsenal", "liverpool", "tottenham", "nottingham forest", "galatasaray",
    "ac milan", "psg", "paris saint-germain", "lyon", "olympiacos", "bournemouth",
    "santos", "west ham", "newcastle", "sporting", "mumbai fc"
}

KNOWN_LEAGUES = {
    "premier league", "champions league", "la liga", "serie a", "bundesliga",
    "fifa club world cup", "ballon d'or", "fifa", "uefa", "fa cup"
}

KNOWN_PEOPLE = {
    "kylian mbappe", "mbappe", "erling haaland", "haaland", "victor osimhen", "osimhen",
    "marcus rashford", "rashford", "bukayo saka", "saka", "mikel arteta", "arteta",
    "ruben amorim", "amorim", "luis diaz", "diaz", "alexander isak", "isak",
    "rodri", "enzo fernandez", "mohamed salah", "salah", "jadon sancho", "sancho",
    "rodrygo", "ousmane dembele", "dembele", "endrick", "neymar", "xabi alonso", "alonso",
    "alvaro arbeloa", "arbeloa", "tijjani reijnders", "reijnders", "pep guardiola", "guardiola",
    "howard webb", "bryan mbeumo", "mbeumo", "matheus cunha", "alan shearer", "wayne rooney",
    "lamine yamal", "messi", "aitana bonmati"
}

KNOWN_INJURIES = {
    "acl injury", "acl", "hamstring surgery", "hamstring injury", "hamstring",
    "meniscus injury", "meniscus", "knee injury", "knee surgery"
}


class SportsNERService:
    def __init__(self):
        logger.info("Initializing Sports NER Service...")

    def extract_entities(self, text: str) -> List[Dict[str, Any]]:
        """Extract sports entities from text, returning surface form, label, and confidence."""
        if not text:
            return []

        entities = []
        text_lower = text.lower()
        seen_spans = set()

        # 1. Match Known People (Players / Coaches / Officials)
        for person in KNOWN_PEOPLE:
            pattern = r'\b' + re.escape(person) + r'\b'
            for match in re.finditer(pattern, text_lower):
                span = (match.start(), match.end())
                if not any(s <= span[0] and span[1] <= e for s, e in seen_spans):
                    seen_spans.add(span)
                    orig_text = text[match.start():match.end()]
                    entities.append({
                        "text": orig_text,
                        "label": "PERSON",
                        "confidence": 0.95
                    })

        # 2. Match Clubs / Teams
        for club in KNOWN_CLUBS:
            pattern = r'\b' + re.escape(club) + r'\b'
            for match in re.finditer(pattern, text_lower):
                span = (match.start(), match.end())
                if not any(s <= span[0] and span[1] <= e for s, e in seen_spans):
                    seen_spans.add(span)
                    orig_text = text[match.start():match.end()]
                    entities.append({
                        "text": orig_text,
                        "label": "TEAM",
                        "confidence": 0.95
                    })

        # 3. Match Leagues / Competitions
        for comp in KNOWN_LEAGUES:
            pattern = r'\b' + re.escape(comp) + r'\b'
            for match in re.finditer(pattern, text_lower):
                span = (match.start(), match.end())
                if not any(s <= span[0] and span[1] <= e for s, e in seen_spans):
                    seen_spans.add(span)
                    orig_text = text[match.start():match.end()]
                    entities.append({
                        "text": orig_text,
                        "label": "COMPETITION",
                        "confidence": 0.92
                    })

        # 4. Match Medical / Injuries
        for injury in KNOWN_INJURIES:
            pattern = r'\b' + re.escape(injury) + r'\b'
            for match in re.finditer(pattern, text_lower):
                span = (match.start(), match.end())
                if not any(s <= span[0] and span[1] <= e for s, e in seen_spans):
                    seen_spans.add(span)
                    orig_text = text[match.start():match.end()]
                    entities.append({
                        "text": orig_text,
                        "label": "INJURY",
                        "confidence": 0.90
                    })

        # 5. Extract Statistical Records / Quantities
        stat_patterns = [
            (r'\b\d+\s*(?:goals?|assists?|pts|points|games?|matches?|months?|weeks?|days?)\b', "STATISTIC"),
            (r'\b(?:fastest|second-fastest|all-time|record|hat-trick|clean sheet)\b', "STATISTIC"),
            (r'(?:£|€|\$)\s*\d+(?:\.\d+)?\s*(?:m|million|bn|billion)?\b', "TRANSFER_FEE"),
            (r'\b(?:19|20)\d{2}(?:-\d{2})?\b', "DATE")
        ]

        for pat, label in stat_patterns:
            for match in re.finditer(pat, text, re.IGNORECASE):
                span = (match.start(), match.end())
                if not any(s <= span[0] and span[1] <= e for s, e in seen_spans):
                    seen_spans.add(span)
                    entities.append({
                        "text": match.group(0),
                        "label": label,
                        "confidence": 0.88
                    })

        return entities


# Singleton instance
ner_service = SportsNERService()

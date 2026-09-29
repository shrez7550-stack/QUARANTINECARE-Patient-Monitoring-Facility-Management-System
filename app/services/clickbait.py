"""Clickbait and Sensational Language Detection Service.
Computes language quality factor F4 (inverse clickbait/sensationalism).
Analyzes stylistic, lexical, and sensational journalistic patterns.
"""

import re
from typing import Dict, Any, List
from app.core.logging import logger


class ClickbaitDetectorService:
    # Curiosity-gap and sensationalism triggers
    CLICKBAIT_TRIGGERS = [
        r'\byou won\'t believe\b',
        r'\bwhat happened next\b',
        r'\bbreaks silence\b',
        r'\bbombshell\b',
        r'\bshock(?:ing|ed)?\b',
        r'\bnightmare\b',
        r'\bmeltdown\b',
        r'\binsane\b',
        r'\bstunner\b',
        r'\bfurious\b',
        r'\btears\b',
        r'\bunbelievable\b',
        r'\bchaos\b',
        r'\bdisaster\b'
    ]

    INTENSIFIERS = [
        r'\bbreaking\b',
        r'\bexclusive\b',
        r'\bmassive\b',
        r'\bepic\b',
        r'\ball-time best\b'
    ]

    def __init__(self):
        logger.info("Initializing Clickbait & Sensationalism Detector...")

    def analyze(self, text: str) -> Dict[str, Any]:
        """Analyze headline or text for sensationalism, returning intensity and inverse score F4."""
        if not text:
            return {
                "sensationalism_score": 0.0,
                "language_quality_score": 1.0,
                "indicators": [],
                "detected_phrases": []
            }

        indicators = []
        detected_phrases = []
        raw_score = 0.0

        # 1. Punctuation Intensity (multiple ! or ?)
        if re.search(r'[!?]{2,}', text):
            raw_score += 0.25
            indicators.append("Excessive emotional punctuation")
            detected_phrases.extend(re.findall(r'[!?]{2,}', text))

        # 2. All-caps shouting words (length >= 3)
        caps_words = re.findall(r'\b[A-Z]{3,}\b', text)
        # Exclude common legitimate sports acronyms like VAR, PGMOL, PSG, ACL, AP, AFP, BBC, CNN, FIFA, UEFA
        legit_acronyms = {"VAR", "PGMOL", "PSG", "ACL", "AP", "AFP", "BBC", "CNN", "FIFA", "UEFA", "FC", "CF", "USA"}
        filtered_caps = [w for w in caps_words if w not in legit_acronyms]
        if filtered_caps:
            raw_score += min(len(filtered_caps) * 0.15, 0.35)
            indicators.append("Capitalized emphasis shouting")
            detected_phrases.extend(filtered_caps)

        # 3. High-intensity curiosity-gap / sensational trigger phrases
        text_lower = text.lower()
        for pat in self.CLICKBAIT_TRIGGERS:
            found = re.findall(pat, text_lower)
            if found:
                raw_score += 0.25
                indicators.append("Curiosity-gap / sensational phrasing")
                detected_phrases.extend(found)

        # 4. Intensifiers / Hype buzzwords
        for pat in self.INTENSIFIERS:
            found = re.findall(pat, text_lower)
            if found:
                raw_score += 0.10
                indicators.append("Urgent editorial hype")
                detected_phrases.extend(found)

        # Normalize sensationalism to [0.0, 1.0]
        sensationalism_score = round(min(raw_score, 1.0), 3)

        # F4 is INVERSE clickbait: 1.0 = clean objective journalism, 0.0 = extreme clickbait
        language_quality_score = round(1.0 - sensationalism_score, 3)

        return {
            "sensationalism_score": sensationalism_score,
            "language_quality_score": language_quality_score,  # F4
            "indicators": list(set(indicators)),
            "detected_phrases": list(set(detected_phrases))
        }


# Singleton instance
clickbait_service = ClickbaitDetectorService()

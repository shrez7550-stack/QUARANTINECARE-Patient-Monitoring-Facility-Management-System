"""Evidence Retrieval and Ranking Service.
Performs semantic vector search over the evidence repository,
applies multi-factor ranking (semantic relevance, source tier, entity overlap, temporal proximity),
and keeps retrieval relevance strictly separated from source credibility.
"""

import json
from datetime import datetime
from typing import List, Dict, Any, Optional
from sqlalchemy.orm import Session
from app.models.evidence import EvidenceSource
from app.services.embeddings import embedding_service
from app.core.logging import logger


class RetrievalService:
    def __init__(self):
        logger.info("Initializing Retrieval Service...")

    def retrieve_evidence(
        self,
        claim_text: str,
        entities: List[Dict[str, Any]],
        db: Session,
        top_k: int = 5,
        min_similarity: float = 0.25
    ) -> List[Dict[str, Any]]:
        """Retrieve and rank evidence records for a given claim."""
        if not claim_text or not claim_text.strip():
            return []

        # 1. Embed Query Claim
        claim_vector = embedding_service.embed_text(claim_text)

        # 2. Fetch Evidence Candidates from Database
        candidates = db.query(EvidenceSource).all()
        if not candidates:
            logger.warning("No evidence sources found in database.")
            return []

        entity_texts = [e["text"].lower() for e in entities if "text" in e]

        scored_candidates = []
        for doc in candidates:
            # Parse or compute embedding
            if doc.embedding_json:
                doc_vec = json.loads(doc.embedding_json)
                semantic_sim = embedding_service.cosine_similarity(claim_vector, doc_vec)
            else:
                # Fallback compute on the fly
                doc_vec = embedding_service.embed_text(doc.article_headline)
                semantic_sim = embedding_service.cosine_similarity(claim_vector, doc_vec)

            # Compute Entity Overlap (0.0 to 1.0)
            doc_text = f"{doc.article_headline} {doc.source_name}".lower()
            from app.services.ner import KNOWN_PEOPLE
            claim_people = [p for p in KNOWN_PEOPLE if p in claim_text.lower()]
            doc_people = [p for p in KNOWN_PEOPLE if p in doc_text]

            # Strong penalty if article is about a completely different player
            if claim_people and doc_people and not any(cp in doc_people or any(cp in dp for dp in doc_people) for cp in claim_people):
                entity_score = 0.0
                semantic_sim *= 0.4  # dampen semantic similarity for cross-entity false friends
            elif entity_texts:
                matches = sum(1 for ent in entity_texts if ent in doc_text)
                entity_score = matches / len(entity_texts)
            else:
                entity_score = 0.5

            # Tier Credibility Score: Tier 1 (1.0), Tier 2 (0.75), Tier 3 (0.50)
            tier_score = 1.0 if doc.tier == 1 else (0.75 if doc.tier == 2 else 0.50)

            # Temporal Relevance
            temporal_score = self._compute_date_relevance(doc.published_date)

            # Multi-factor Composite Retrieval Score
            retrieval_relevance = 0.70 * semantic_sim + 0.30 * entity_score
            composite_rank_score = (
                0.55 * semantic_sim +
                0.20 * tier_score +
                0.15 * entity_score +
                0.10 * temporal_score
            )

            # Filter out completely irrelevant articles
            if semantic_sim >= min_similarity:
                scored_candidates.append({
                    "id": doc.id,
                    "claim_id": doc.claim_id,
                    "source": doc.source_name,
                    "headline": doc.article_headline,
                    "url": doc.source_url,
                    "tier": doc.tier,
                    "published_date": doc.published_date,
                    "snippet": doc.content_snippet or doc.article_headline,
                    "ground_truth_support_level": doc.ground_truth_support_level,
                    "reasoning_notes": doc.reasoning_notes,
                    "similarity_score": round(float(semantic_sim), 4),
                    "entity_score": round(float(entity_score), 4),
                    "retrieval_relevance": round(float(retrieval_relevance), 4),
                    "composite_rank_score": round(float(composite_rank_score), 4),
                })

        # 3. Sort by composite rank score descending
        scored_candidates.sort(key=lambda x: x["composite_rank_score"], reverse=True)

        # 4. Assign rank and slice top_k
        results = scored_candidates[:top_k]
        for idx, item in enumerate(results, start=1):
            item["retrieval_rank"] = idx

        logger.info(f"Retrieved {len(results)} evidence articles for claim: '{claim_text[:40]}...'")
        return results

    def _compute_date_relevance(self, date_str: Optional[str]) -> float:
        """Calculate temporal relevance (0.0 - 1.0). More recent gets higher score."""
        if not date_str:
            return 0.5
        try:
            pub_date = datetime.strptime(date_str, "%Y-%m-%d")
            # Anchor reference to modern date (~2026/2027)
            ref_date = datetime(2026, 9, 1)
            days_diff = abs((ref_date - pub_date).days)
            if days_diff < 30:
                return 1.0
            elif days_diff < 180:
                return 0.9
            elif days_diff < 365:
                return 0.8
            elif days_diff < 730:
                return 0.65
            else:
                return 0.5
        except Exception:
            return 0.5


# Singleton instance
retrieval_service = RetrievalService()

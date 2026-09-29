"""Embedding service using Sentence Transformers singleton.
Loads once, caches, and provides batch vector operations.
"""

from typing import List, Union
import numpy as np
from app.core.config import settings
from app.core.logging import logger


class EmbeddingService:
    _instance = None
    _model = None

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super(EmbeddingService, cls).__new__(cls)
        return cls._instance

    def _get_model(self):
        if self._model is None:
            from sentence_transformers import SentenceTransformer
            logger.info(f"Loading embedding model: {settings.EMBEDDING_MODEL}")
            self._model = SentenceTransformer(settings.EMBEDDING_MODEL)
            logger.info("Embedding model loaded successfully.")
        return self._model

    def embed_text(self, text: str) -> List[float]:
        """Embed a single text string into a normalized dense vector."""
        if not text or not text.strip():
            return [0.0] * 384
        model = self._get_model()
        vector = model.encode(text, normalize_embeddings=True)
        return vector.tolist()

    def embed_batch(self, texts: List[str]) -> List[List[float]]:
        """Embed a batch of text strings into normalized dense vectors."""
        if not texts:
            return []
        model = self._get_model()
        vectors = model.encode(texts, normalize_embeddings=True, batch_size=32)
        return vectors.tolist()

    @staticmethod
    def cosine_similarity(v1: Union[List[float], np.ndarray], v2: Union[List[float], np.ndarray]) -> float:
        """Compute cosine similarity between two vectors."""
        a = np.array(v1, dtype=np.float32)
        b = np.array(v2, dtype=np.float32)
        norm_a = np.linalg.norm(a)
        norm_b = np.linalg.norm(b)
        if norm_a == 0 or norm_b == 0:
            return 0.0
        return float(np.dot(a, b) / (norm_a * norm_b))

    @staticmethod
    def batch_cosine_similarity(query_vec: Union[List[float], np.ndarray], doc_vecs: List[List[float]]) -> List[float]:
        """Compute cosine similarity between a single query vector and a matrix of document vectors."""
        if not doc_vecs:
            return []
        q = np.array(query_vec, dtype=np.float32)
        docs = np.array(doc_vecs, dtype=np.float32)
        q_norm = np.linalg.norm(q)
        if q_norm == 0:
            return [0.0] * len(doc_vecs)
        q_unit = q / q_norm

        doc_norms = np.linalg.norm(docs, axis=1, keepdims=True)
        doc_norms[doc_norms == 0] = 1e-10
        docs_unit = docs / doc_norms

        sims = np.dot(docs_unit, q_unit)
        return sims.tolist()


# Global singleton instance
embedding_service = EmbeddingService()

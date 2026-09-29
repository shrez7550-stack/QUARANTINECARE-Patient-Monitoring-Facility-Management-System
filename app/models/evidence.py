"""Evidence Source and Relation database models."""

from datetime import datetime
from sqlalchemy import Column, Integer, String, Text, Float, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from app.db.database import Base


class EvidenceSource(Base):
    __tablename__ = "evidence_sources"

    id = Column(Integer, primary_key=True, autoincrement=True, index=True)
    claim_id = Column(String(64), ForeignKey("claims.id", ondelete="CASCADE"), nullable=True, index=True)
    article_headline = Column(Text, nullable=False)
    source_name = Column(String(255), nullable=False)
    source_url = Column(Text, nullable=False)
    tier = Column(Integer, nullable=False)  # 1 = Official, 2 = Trusted journalism/wire, 3 = Aggregators/blogs
    published_date = Column(String(50), nullable=True)
    content_snippet = Column(Text, nullable=True)
    ground_truth_support_level = Column(String(50), nullable=True)
    reasoning_notes = Column(Text, nullable=True)
    embedding_json = Column(Text, nullable=True)  # JSON-encoded embedding vector for portability
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    claim = relationship("Claim", back_populates="evidence_sources")
    relations = relationship("EvidenceRelation", back_populates="evidence_source")

    def __repr__(self):
        return f"<EvidenceSource(id={self.id}, source={self.source_name}, tier={self.tier})>"


class EvidenceRelation(Base):
    __tablename__ = "evidence_relations"

    id = Column(Integer, primary_key=True, autoincrement=True, index=True)
    analysis_id = Column(String(64), ForeignKey("analyses.id", ondelete="CASCADE"), nullable=True, index=True)
    evidence_source_id = Column(Integer, ForeignKey("evidence_sources.id", ondelete="SET NULL"), nullable=True)
    claim_text = Column(Text, nullable=False)
    evidence_headline = Column(Text, nullable=False)
    predicted_label = Column(String(50), nullable=False)  # SUPPORTED, CONTRADICTED, INSUFFICIENT
    confidence = Column(Float, nullable=False, default=0.0)
    similarity_score = Column(Float, nullable=False, default=0.0)
    reasoning = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    analysis = relationship("AnalysisRecord", back_populates="evidence_relations")
    evidence_source = relationship("EvidenceSource", back_populates="relations")

    def __repr__(self):
        return f"<EvidenceRelation(id={self.id}, label={self.predicted_label}, conf={self.confidence:.2f})>"

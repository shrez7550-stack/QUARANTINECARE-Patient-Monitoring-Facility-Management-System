"""Analysis and ERS Factor database models."""

from datetime import datetime
from sqlalchemy import Column, Integer, String, Text, Float, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from app.db.database import Base


class AnalysisRecord(Base):
    __tablename__ = "analyses"

    id = Column(String(64), primary_key=True, index=True)
    claim_id = Column(String(64), ForeignKey("claims.id", ondelete="SET NULL"), nullable=True, index=True)
    input_text = Column(Text, nullable=False)
    extracted_claim = Column(Text, nullable=False)
    claim_type = Column(String(50), nullable=True)
    sport = Column(String(50), default="Football")
    verdict = Column(String(50), nullable=False)  # SUPPORTED, PARTIALLY_SUPPORTED, CONTRADICTED, INSUFFICIENT_EVIDENCE
    ers_score = Column(Float, nullable=False)  # 0 to 100
    explanation = Column(Text, nullable=False)
    processing_time_ms = Column(Integer, default=0)
    entities_json = Column(Text, nullable=True)
    bias_json = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    claim = relationship("Claim", back_populates="analyses")
    ers_factors = relationship("ERSFactorRecord", back_populates="analysis", uselist=False, cascade="all, delete-orphan")
    evidence_relations = relationship("EvidenceRelation", back_populates="analysis", cascade="all, delete-orphan")

    def __repr__(self):
        return f"<AnalysisRecord(id={self.id}, verdict={self.verdict}, score={self.ers_score})>"


class ERSFactorRecord(Base):
    __tablename__ = "ers_factors"

    id = Column(Integer, primary_key=True, autoincrement=True, index=True)
    analysis_id = Column(String(64), ForeignKey("analyses.id", ondelete="CASCADE"), unique=True, nullable=False, index=True)
    f1_official_confirmation = Column(Float, nullable=False)  # 0.0 to 1.0
    f2_trusted_publisher_coverage = Column(Float, nullable=False)  # 0.0 to 1.0
    f3_cross_source_agreement = Column(Float, nullable=False)  # 0.0 to 1.0
    f4_language_quality = Column(Float, nullable=False)  # 0.0 to 1.0
    f5_recency = Column(Float, nullable=False)  # 0.0 to 1.0
    final_score = Column(Float, nullable=False)  # 0.0 to 100.0
    weights_json = Column(Text, nullable=True)
    breakdown_json = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    analysis = relationship("AnalysisRecord", back_populates="ers_factors")

    def __repr__(self):
        return f"<ERSFactorRecord(score={self.final_score:.1f}, F1={self.f1_official_confirmation:.2f}, F2={self.f2_trusted_publisher_coverage:.2f})>"

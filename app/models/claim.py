"""Claim database model."""

from datetime import datetime
from sqlalchemy import Column, String, Text, DateTime
from sqlalchemy.orm import relationship
from app.db.database import Base


class Claim(Base):
    __tablename__ = "claims"

    id = Column(String(64), primary_key=True, index=True)
    claim_text = Column(Text, nullable=False)
    category = Column(String(50), nullable=True)  # Transfer, Injury, Match Result, Statistic, Announcement, Rumour
    sport = Column(String(50), default="Football")
    confirmed_outcome_date = Column(String(50), nullable=True)
    ground_truth_verdict = Column(String(50), nullable=True)  # Supported, Partially Supported, Unsupported/Contradicted
    reasoning_notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    evidence_sources = relationship("EvidenceSource", back_populates="claim", cascade="all, delete-orphan")
    analyses = relationship("AnalysisRecord", back_populates="claim")

    def __repr__(self):
        return f"<Claim(id={self.id}, category={self.category}, verdict={self.ground_truth_verdict})>"

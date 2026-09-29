"""Evaluation metric and error analysis database models."""

from datetime import datetime
from sqlalchemy import Column, Integer, String, Text, Float, DateTime
from app.db.database import Base


class EvaluationResult(Base):
    __tablename__ = "evaluation_results"

    id = Column(Integer, primary_key=True, autoincrement=True, index=True)
    experiment_name = Column(String(255), nullable=False)
    component = Column(String(100), nullable=False)  # Retrieval, NLI, ERS, Explainability, System
    metric_name = Column(String(100), nullable=False)
    metric_value = Column(Float, nullable=False)
    split = Column(String(50), default="test")
    dataset_size = Column(Integer, default=0)
    details_json = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    def __repr__(self):
        return f"<EvaluationResult({self.component} {self.metric_name}={self.metric_value:.4f})>"

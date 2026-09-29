"""Pydantic schemas for evaluation and research ablation benchmarks."""

from typing import Dict, List, Any, Optional
from pydantic import BaseModel, Field


class RetrievalMetrics(BaseModel):
    precision_at_3: float = Field(..., ge=0.0, le=1.0)
    precision_at_5: float = Field(..., ge=0.0, le=1.0)
    recall_at_5: float = Field(..., ge=0.0, le=1.0)
    mrr: float = Field(..., ge=0.0, le=1.0, description="Mean Reciprocal Rank")


class NLIMetrics(BaseModel):
    accuracy: float = Field(..., ge=0.0, le=1.0)
    macro_precision: float = Field(..., ge=0.0, le=1.0)
    macro_recall: float = Field(..., ge=0.0, le=1.0)
    macro_f1: float = Field(..., ge=0.0, le=1.0)
    per_class_f1: Dict[str, float] = Field(default_factory=dict)


class ERSMetrics(BaseModel):
    spearman_correlation: float = Field(..., ge=-1.0, le=1.0, description="Rank correlation with ground truth")
    mae: float = Field(..., description="Mean Absolute Error between predicted and normalized ground truth")
    exact_agreement: float = Field(..., ge=0.0, le=1.0, description="Accuracy of verdict classification vs ground truth")


class BaselineComparison(BaseModel):
    baseline_name: str
    ers_spearman: float
    verdict_accuracy: float
    notes: str


class AblationResult(BaseModel):
    variation: str
    f1_weight: float
    f2_weight: float
    f3_weight: float
    f4_weight: float
    f5_weight: float
    spearman_rho: float
    accuracy: float
    delta_accuracy: float


class ErrorCategoryCount(BaseModel):
    category: str
    count: int
    percentage: float
    examples: List[str] = Field(default_factory=list)


class FullEvaluationReport(BaseModel):
    dataset_size: int
    train_size: int
    dev_size: int
    test_size: int
    retrieval: RetrievalMetrics
    nli: NLIMetrics
    ers: ERSMetrics
    baselines: List[BaselineComparison]
    ablations: List[AblationResult]
    error_analysis: List[ErrorCategoryCount]
    system_latency: Dict[str, float]

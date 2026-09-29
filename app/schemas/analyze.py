"""Pydantic schemas for the SportsLens analysis API endpoint."""

from typing import List, Dict, Any, Optional
from pydantic import BaseModel, Field
from app.schemas.evidence import EvidenceItem


class AnalyzeRequest(BaseModel):
    text: str = Field(..., min_length=5, description="Sports headline or article claim to verify")


class EntityItem(BaseModel):
    text: str = Field(..., description="Surface entity text")
    label: str = Field(..., description="Entity category: PERSON, TEAM, CLUB, LEAGUE, STATISTIC, DATE, VENUE")
    confidence: Optional[float] = Field(1.0, ge=0.0, le=1.0)


class ClaimOutput(BaseModel):
    text: str = Field(..., description="Normalized claim statement")
    entities: List[EntityItem] = Field(default_factory=list, description="Extracted named sports entities")
    claim_type: str = Field("General", description="Category: Transfer, Injury, Match Result, Statistic, Announcement, Rumour")
    sport: str = Field("Football", description="Sport discipline")


class ERSFactorsOutput(BaseModel):
    official_confirmation: float = Field(..., description="F1: Official confirmation score (0.0 - 1.0 internally, 0-100 external)")
    trusted_coverage: float = Field(..., description="F2: Trusted publisher coverage score (0.0 - 1.0)")
    cross_source_agreement: float = Field(..., description="F3: Cross-source agreement score (0.0 - 1.0)")
    clickbait: float = Field(..., description="F4: Language quality / inverse sensationalism score (0.0 - 1.0)")
    recency: float = Field(..., description="F5: Temporal recency score (0.0 - 1.0)")


class ERSOutput(BaseModel):
    score: float = Field(..., ge=0.0, le=100.0, description="Overall Evidence Reliability Score (0 - 100)")
    factors: ERSFactorsOutput
    formula: Optional[str] = "Score = 100 * (0.35*F1 + 0.25*F2 + 0.20*F3 + 0.10*F4 + 0.10*F5)"
    weights: Optional[Dict[str, float]] = {
        "F1_official_confirmation": 0.35,
        "F2_trusted_publisher_coverage": 0.25,
        "F3_cross_source_agreement": 0.20,
        "F4_language_quality": 0.10,
        "F5_recency": 0.10
    }


class BiasOutput(BaseModel):
    sensationalism_score: float = Field(..., ge=0.0, le=1.0, description="Sensationalism/clickbait intensity (0=objective, 1=extreme clickbait)")
    language_quality_score: float = Field(..., ge=0.0, le=1.0, description="Inverse sensationalism factor F4 (1 - sensationalism_score)")
    indicators: List[str] = Field(default_factory=list, description="Categories of detected language patterns")
    detected_phrases: List[str] = Field(default_factory=list, description="Extracted sensational phrases or trigger words")


class AnalyzeMetadata(BaseModel):
    analysis_time_ms: int = Field(..., description="Total pipeline latency in milliseconds")
    retrieved_count: int = Field(0, description="Number of evidence articles retrieved")
    pipeline_version: str = "1.0.0"


class AnalyzeResponse(BaseModel):
    id: Optional[str] = Field(None, description="Unique analysis record identifier")
    claim: ClaimOutput
    verdict: str = Field(..., description="Final verdict: SUPPORTED, PARTIALLY_SUPPORTED, CONTRADICTED, INSUFFICIENT_EVIDENCE")
    status: Optional[str] = Field(None, description="UI verdict badge state")
    summary: Optional[str] = Field(None, description="1-line plain-language summary for frontend card header")
    ers: ERSOutput
    factors_list: Optional[List[Dict[str, Any]]] = Field(default_factory=list, description="UI-ready factor cards matching frontend format")
    evidence: List[EvidenceItem] = Field(default_factory=list, description="Ranked retrieved evidence items")
    frontend_evidence: Optional[List[Dict[str, Any]]] = Field(default_factory=list, description="UI-formatted evidence items")
    explanation: str = Field(..., description="Structured, evidence-grounded explanation")
    bias: BiasOutput
    pipeline_stages: Optional[List[List[str]]] = Field(default_factory=list, description="Pipeline stage markers")
    metadata: AnalyzeMetadata

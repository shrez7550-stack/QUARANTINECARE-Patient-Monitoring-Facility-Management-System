"""Pydantic schemas for evidence sources and evidence relations."""

from typing import Optional, List
from pydantic import BaseModel, Field


class EvidenceItem(BaseModel):
    source: str = Field(..., description="Name of the news publisher or official body")
    headline: str = Field(..., description="Article headline")
    url: str = Field(..., description="URL to the original article")
    tier: int = Field(..., ge=1, le=3, description="Source credibility tier (1=Official, 2=Trusted wire/press, 3=Aggregator/blog)")
    published_date: Optional[str] = Field(None, description="ISO publication date YYYY-MM-DD")
    snippet: Optional[str] = Field(None, description="Evidence content snippet or excerpt")
    relationship: str = Field(..., description="NLI relationship: SUPPORTED, CONTRADICTED, or INSUFFICIENT")
    confidence: float = Field(..., ge=0.0, le=1.0, description="NLI confidence score")
    similarity_score: Optional[float] = Field(0.0, description="Semantic similarity score to the claim")
    retrieval_rank: Optional[int] = Field(None, description="Position in retrieved evidence list")


class EvidenceCreate(BaseModel):
    claim_id: Optional[str] = None
    article_headline: str
    source_name: str
    source_url: str
    tier: int
    published_date: Optional[str] = None
    content_snippet: Optional[str] = None
    ground_truth_support_level: Optional[str] = None
    reasoning_notes: Optional[str] = None

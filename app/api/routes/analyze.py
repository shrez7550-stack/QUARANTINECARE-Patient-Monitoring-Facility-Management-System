"""FastAPI route for claim analysis."""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.schemas.analyze import AnalyzeRequest, AnalyzeResponse
from app.services.analyzer import orchestrator
from app.core.logging import logger

router = APIRouter(prefix="/api", tags=["Analysis"])


@router.post(
    "/analyze",
    response_model=AnalyzeResponse,
    status_code=status.HTTP_200_OK,
    summary="Analyze sports claim credibility",
    description="Extracts claim, identifies entities, retrieves evidence, runs NLI, calculates ERS, and generates grounded explanation."
)
def analyze_claim(
    request: AnalyzeRequest,
    db: Session = Depends(get_db)
):
    text = request.text.strip()
    if len(text) < 5:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Input text must be at least 5 characters long."
        )

    try:
        response = orchestrator.analyze(text, db)
        return response
    except Exception as e:
        logger.error(f"Error during analysis pipeline: {e}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An error occurred while evaluating the claim."
        )

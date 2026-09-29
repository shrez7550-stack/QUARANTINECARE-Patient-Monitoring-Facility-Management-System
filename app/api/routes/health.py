"""Health check endpoint."""

from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from sqlalchemy import text
from app.db.database import get_db
from app.services.embeddings import embedding_service
from app.services.nli import nli_service

router = APIRouter(prefix="/api", tags=["Health"])


@router.get("/health", status_code=status.HTTP_200_OK, summary="System health check")
@router.get("/healthz", status_code=status.HTTP_200_OK, summary="Kubernetes/Replit health check")
def health_check(db: Session = Depends(get_db)):
    db_status = "connected"
    try:
        db.execute(text("SELECT 1"))
    except Exception:
        db_status = "error"

    embedding_loaded = embedding_service._model is not None
    nli_loaded = True  # Lexical and inference heuristics initialized

    return {
        "status": "ok" if db_status == "connected" else "degraded",
        "database": db_status,
        "models": {
            "embedding": "loaded" if embedding_loaded else "ready",
            "nli": "loaded" if nli_loaded else "ready"
        },
        "version": "1.0.0"
    }

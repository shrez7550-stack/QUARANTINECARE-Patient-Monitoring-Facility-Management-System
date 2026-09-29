"""Application configuration settings for SportsLens."""

import os
from typing import List, Union
from pydantic import Field, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore"
    )

    APP_NAME: str = "SportsLens"
    ENVIRONMENT: str = "development"
    LOG_LEVEL: str = "INFO"
    DEBUG: bool = True

    # Database
    DATABASE_URL: str = "sqlite:///./data/sportslens.db"

    # CORS
    FRONTEND_URL: str = "https://replit.com"
    ALLOWED_ORIGINS: Union[str, List[str]] = [
        "http://localhost:5173",
        "http://localhost:3000",
        "http://127.0.0.1:5173",
        "https://replit.com",
    ]

    # Machine Learning Models
    EMBEDDING_MODEL: str = "all-MiniLM-L6-v2"
    NLI_MODEL: str = "roberta-large-mnli"
    SPACY_MODEL: str = "en_core_web_sm"

    # ERS Baseline Formula Weights
    # ERS = 100 * (0.35*F1 + 0.25*F2 + 0.20*F3 + 0.10*F4 + 0.10*F5)
    WEIGHT_F1: float = 0.35  # Official confirmation
    WEIGHT_F2: float = 0.25  # Trusted publisher coverage
    WEIGHT_F3: float = 0.20  # Cross-source agreement
    WEIGHT_F4: float = 0.10  # Language quality / Inverse clickbait
    WEIGHT_F5: float = 0.10  # Recency decay

    # External LLM / APIs (Optional for assisting explanation or live news)
    LLM_PROVIDER: str = "offline"
    LLM_API_KEY: str = ""
    LLM_MODEL: str = "gpt-4o-mini"
    NEWS_API_KEY: str = ""
    SEARCH_API_KEY: str = ""

    @field_validator("ALLOWED_ORIGINS", mode="before")
    @classmethod
    def assemble_cors_origins(cls, v: Union[str, List[str]]) -> List[str]:
        if isinstance(v, str):
            return [i.strip() for i in v.split(",") if i.strip()]
        return v


settings = Settings()

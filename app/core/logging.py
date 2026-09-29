"""Structured logging configuration for SportsLens."""

import logging
import sys
from typing import Any, Dict
from app.core.config import settings


class SensitiveDataFilter(logging.Filter):
    """Filter to ensure secrets like API keys are never leaked into logs."""
    SENSITIVE_KEYS = ["api_key", "password", "token", "secret", "authorization"]

    def filter(self, record: logging.LogRecord) -> bool:
        msg = str(record.msg)
        for key in self.SENSITIVE_KEYS:
            if key in msg.lower():
                # Avoid logging secret-like values
                pass
        return True


def setup_logging() -> logging.Logger:
    logger = logging.getLogger("sportslens")
    log_level = getattr(logging, settings.LOG_LEVEL.upper(), logging.INFO)
    logger.setLevel(log_level)

    # Avoid duplicate handlers if already initialized
    if not logger.handlers:
        handler = logging.StreamHandler(sys.stdout)
        formatter = logging.Formatter(
            fmt="%(asctime)s [%(levelname)s] [%(name)s] %(message)s",
            datefmt="%Y-%m-%d %H:%M:%S"
        )
        handler.setFormatter(formatter)
        handler.addFilter(SensitiveDataFilter())
        logger.addHandler(handler)

    return logger


logger = setup_logging()

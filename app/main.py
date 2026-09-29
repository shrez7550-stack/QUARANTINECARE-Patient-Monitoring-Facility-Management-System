"""Main FastAPI application entry point for SportsLens."""

from fastapi import FastAPI, Request, status
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.core.logging import logger
from app.db.database import init_db
from app.api.routes import health, analyze, history, evaluation

# Initialize FastAPI application
app = FastAPI(
    title="SportsLens API",
    description="Evidence-Backed Credibility Assessment for Sports News — Academic Capstone API",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# CORS Configuration
# Production Replit frontend integration and local development
origins = settings.ALLOWED_ORIGINS if isinstance(settings.ALLOWED_ORIGINS, list) else [settings.ALLOWED_ORIGINS]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)


@app.on_event("startup")
def on_startup():
    logger.info(f"Starting {settings.APP_NAME} in [{settings.ENVIRONMENT}] mode...")
    init_db()
    logger.info("Application startup completed successfully.")


# Exception Handlers ensuring structured error responses without leaking stack traces
from fastapi.exceptions import RequestValidationError


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    return JSONResponse(
        status_code=status.HTTP_400_BAD_REQUEST,
        content={
            "error": "Bad Request",
            "message": "Input validation failed. Please check your request parameters.",
            "details": exc.errors(),
            "path": request.url.path
        }
    )


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.error(f"Unhandled exception at {request.url.path}: {exc}", exc_info=True)
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={
            "error": "Internal Server Error",
            "message": "An unexpected error occurred during processing. Please try again.",
            "path": request.url.path
        }
    )


# Register Routers
app.include_router(health.router)
app.include_router(analyze.router)
app.include_router(history.router)
app.include_router(evaluation.router)


@app.get("/healthz", include_in_schema=False)
def root_healthz():
    return {"status": "ok"}


@app.get("/", include_in_schema=False)
def root():
    return {
        "service": "SportsLens API",
        "status": "online",
        "documentation": "/docs"
    }

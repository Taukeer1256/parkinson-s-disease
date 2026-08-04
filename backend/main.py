"""
Parkinson's Disease Detection AI — FastAPI Backend
Main Application Entry Point
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from fastapi.staticfiles import StaticFiles
from contextlib import asynccontextmanager
import uvicorn
import os
import sys
from pathlib import Path

# Fix PyTorch DLL loading on Windows (WinError 1114)
if sys.platform == "win32":
    torch_lib = os.path.join(os.path.dirname(sys.executable), "Lib", "site-packages", "torch", "lib")
    if os.path.isdir(torch_lib):
        try:
            os.add_dll_directory(os.path.abspath(torch_lib))
        except Exception:
            pass
    try:
        import torch  # noqa: F401
    except Exception:
        pass

from loguru import logger

from app.core.config import settings
from app.core.database import create_tables
from app.api.v1.router import api_router
from app.middleware.rate_limiter import RateLimiterMiddleware


# Ensure required directories exist before mounting static files
for directory in [
    settings.UPLOAD_DIR,
    settings.MODEL_DIR,
    settings.OUTPUT_DIR,
    settings.REPORT_DIR,
    "logs",
    "graphs",
]:
    Path(directory).mkdir(parents=True, exist_ok=True)


# ─── Startup / Shutdown ───────────────────────────────────────
@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info(f"🧠 Starting {settings.APP_NAME} v{settings.APP_VERSION}")
    # Initialize database tables
    await create_tables()
    logger.info("✅ Server ready — API docs at http://localhost:8000/docs")
    yield
    logger.info("🛑 Shutting down...")


# ─── App Init ────────────────────────────────────────────────
app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description=(
        "Research-grade multi-modal Parkinson's Disease Detection AI. "
        "22 Oxford voice dysphonia features + HandPD drawing kinematics. "
        "Fusion accuracy: 99.3% | ROC-AUC: 99.9%"
    ),
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan,
)

# ─── Middleware ───────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.add_middleware(GZipMiddleware, minimum_size=1000)
app.add_middleware(RateLimiterMiddleware)

# ─── Static Files ─────────────────────────────────────────────
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")
app.mount("/outputs", StaticFiles(directory="outputs"), name="outputs")

# ─── Routers ─────────────────────────────────────────────────
app.include_router(api_router, prefix="/api/v1")


# ─── Health Check ─────────────────────────────────────────────
@app.get("/", tags=["Health"])
async def root():
    return {
        "status": "healthy",
        "app": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "paper": {
            "voice_accuracy": "98.5% (XGBoost + SMOTE)",
            "handwriting_accuracy": "99.1% (EfficientNet-B0)",
            "fusion_accuracy": "99.3% (Weighted Average, wv=0.38, wh=0.62)",
            "fusion_auc": "99.9%",
        },
        "docs": "/docs",
        "redoc": "/redoc",
    }


@app.get("/health", tags=["Health"])
async def health_check():
    return {
        "status": "ok",
        "environment": settings.ENVIRONMENT,
        "fusion_weights": {
            "voice": settings.FUSION_VOICE_WEIGHT,
            "handwriting": settings.FUSION_HANDWRITING_WEIGHT,
        }
    }


# ─── Entry Point ──────────────────────────────────────────────
if __name__ == "__main__":
    uvicorn.run(
        "main:app",
        host=settings.HOST,
        port=settings.PORT,
        reload=settings.RELOAD,
        workers=1 if settings.RELOAD else settings.WORKERS,
        log_level=settings.LOG_LEVEL.lower(),
    )

"""
Application Configuration — reads from .env
Centralized settings for the NeuroScan AI platform.
"""

from pydantic_settings import BaseSettings
from pydantic import field_validator
from typing import List, Any
import json
import os


class Settings(BaseSettings):
    # ── App ────────────────────────────────────────────────
    APP_NAME: str = "NeuroScan AI"
    APP_VERSION: str = "2.0.0"
    DEBUG: bool = False
    ENVIRONMENT: str = "development"

    # ── Server ─────────────────────────────────────────────
    HOST: str = "0.0.0.0"
    PORT: int = 8000
    WORKERS: int = 4
    RELOAD: bool = True

    # ── Security ───────────────────────────────────────────
    SECRET_KEY: str = "change-me-in-production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7

    # ── Rate Limiting ──────────────────────────────────────
    RATE_LIMIT_PER_MINUTE: int = 30
    RATE_LIMIT_PREDICT_PER_MINUTE: int = 10

    # ── Database ───────────────────────────────────────────
    DATABASE_URL: str = "sqlite:///./parkinsons.db"

    # ── Redis (for caching / Celery) ───────────────────────
    REDIS_URL: str = "redis://localhost:6379/0"
    CACHE_TTL_SECONDS: int = 300

    # ── CORS ───────────────────────────────────────────────
    ALLOWED_ORIGINS: Any = ["http://localhost:3000", "http://127.0.0.1:3000"]

    @field_validator("ALLOWED_ORIGINS", mode="before")
    @classmethod
    def parse_allowed_origins(cls, v: Any) -> List[str]:
        if isinstance(v, str):
            v_trimmed = v.strip()
            if v_trimmed.startswith("[") and v_trimmed.endswith("]"):
                try:
                    return json.loads(v_trimmed)
                except Exception:
                    pass
            return [x.strip() for x in v_trimmed.split(",") if x.strip()]
        return v

    # ── Paths ──────────────────────────────────────────────
    UPLOAD_DIR: str = "./uploads"
    MODEL_DIR: str = "./models"
    OUTPUT_DIR: str = "./outputs"
    DATASET_DIR: str = "./datasets"
    REPORT_DIR: str = "./outputs/reports"

    # ── ML Config ──────────────────────────────────────────
    MODEL_VERSION: str = "v1"
    MAX_AUDIO_DURATION_SECONDS: int = 30
    AUDIO_SAMPLE_RATE: int = 22050
    BATCH_SIZE: int = 32
    EPOCHS: int = 100

    # ── Fusion Weights (Paper Section XIV-A) ───────────────
    FUSION_VOICE_WEIGHT: float = 0.38
    FUSION_HANDWRITING_WEIGHT: float = 0.62

    # ── Image Preprocessing ────────────────────────────────
    IMAGE_TARGET_SIZE: int = 224
    CLAHE_CLIP_LIMIT: float = 3.0
    GAMMA_CORRECTION: float = 1.2

    # ── GPU ─────────────────────────────────────────────────
    USE_GPU: bool = False
    GPU_MEMORY_LIMIT: int = 4096

    # ── MLflow ─────────────────────────────────────────────
    MLFLOW_TRACKING_URI: str = "http://localhost:5000"
    MLFLOW_EXPERIMENT_NAME: str = "parkinsons-detection"

    # ── Logging ────────────────────────────────────────────
    LOG_LEVEL: str = "INFO"
    LOG_FILE: str = "./logs/app.log"

    # ── PDF Reports ────────────────────────────────────────
    HOSPITAL_NAME: str = "NeuroScan AI Clinical Laboratory"
    REPORT_FOOTER: str = "This report is for clinical decision support only. Confirm with standard diagnostic procedures."

    class Config:
        env_file = ".env"
        case_sensitive = True


settings = Settings()

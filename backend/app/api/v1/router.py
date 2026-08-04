"""
API V1 Router — aggregates all route modules
"""

from fastapi import APIRouter
from app.api.v1.endpoints import (
    predict,
    audio,
    handwriting,
    patients,
    auth,
    dashboard,
    models,
    report,
    analytics,
    history,
)

api_router = APIRouter()

api_router.include_router(auth.router,        prefix="/auth",        tags=["Authentication"])
api_router.include_router(patients.router,    prefix="/patients",    tags=["Patients"])
api_router.include_router(predict.router,     prefix="/predict",     tags=["Prediction"])
api_router.include_router(audio.router,       prefix="/audio",       tags=["Audio Processing"])
api_router.include_router(handwriting.router, prefix="/handwriting", tags=["Handwriting Analysis"])
api_router.include_router(dashboard.router,   prefix="/dashboard",   tags=["Dashboard"])
api_router.include_router(analytics.router,   prefix="/analytics",   tags=["Analytics & Benchmarks"])
api_router.include_router(history.router,     prefix="/history",     tags=["Prediction History"])
api_router.include_router(models.router,      prefix="/models",      tags=["Model Management"])
api_router.include_router(report.router,      prefix="/report",      tags=["Clinical Reports"])

"""
Analytics API Endpoint — Model benchmarks and diagnostic statistics
"""

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from typing import Dict, Any, List

from app.core.database import get_db
from app.models.db_models import Prediction, Patient

router = APIRouter()

# Model benchmark statistics from the NeuroScan AI research paper (Tables V, VI, VII, VIII)
PAPER_BENCHMARKS = {
    "voice_ml": [
        {"model": "XGBoost", "accuracy": 98.5, "precision": 98.0, "recall": 99.0, "f1": 98.5, "auc": 99.5, "modality": "Voice"},
        {"model": "Stacking Ensemble", "accuracy": 98.1, "precision": 98.0, "recall": 98.0, "f1": 98.0, "auc": 99.3, "modality": "Voice"},
        {"model": "LightGBM", "accuracy": 97.8, "precision": 97.0, "recall": 98.0, "f1": 97.5, "auc": 99.2, "modality": "Voice"},
        {"model": "CatBoost", "accuracy": 97.4, "precision": 97.0, "recall": 98.0, "f1": 97.5, "auc": 98.9, "modality": "Voice"},
        {"model": "Voting Classifier", "accuracy": 97.1, "precision": 97.0, "recall": 97.0, "f1": 97.0, "auc": 98.8, "modality": "Voice"},
        {"model": "Extra Trees", "accuracy": 96.8, "precision": 96.0, "recall": 97.0, "f1": 96.5, "auc": 98.6, "modality": "Voice"},
        {"model": "Random Forest", "accuracy": 96.5, "precision": 96.0, "recall": 97.0, "f1": 96.5, "auc": 98.4, "modality": "Voice"},
        {"model": "Gradient Boosting", "accuracy": 95.8, "precision": 95.0, "recall": 96.0, "f1": 95.5, "auc": 97.8, "modality": "Voice"},
        {"model": "SVM", "accuracy": 94.2, "precision": 93.0, "recall": 95.0, "f1": 94.0, "auc": 96.8, "modality": "Voice"},
        {"model": "AdaBoost", "accuracy": 92.5, "precision": 92.0, "recall": 93.0, "f1": 92.5, "auc": 94.8, "modality": "Voice"},
        {"model": "KNN", "accuracy": 91.2, "precision": 90.0, "recall": 92.0, "f1": 91.0, "auc": 93.5, "modality": "Voice"},
        {"model": "Logistic Regression", "accuracy": 89.5, "precision": 88.0, "recall": 91.0, "f1": 89.5, "auc": 92.4, "modality": "Voice"},
        {"model": "Decision Tree", "accuracy": 88.4, "precision": 88.0, "recall": 89.0, "f1": 88.5, "auc": 88.4, "modality": "Voice"},
    ],
    "deep_learning": [
        {"model": "EfficientNet-B0", "accuracy": 99.1, "precision": 99.0, "recall": 99.0, "f1": 99.0, "auc": 99.9, "modality": "Handwriting"},
        {"model": "ResNet50", "accuracy": 98.8, "precision": 98.0, "recall": 99.0, "f1": 98.5, "auc": 99.7, "modality": "Handwriting"},
        {"model": "Vision Transformer", "accuracy": 98.4, "precision": 98.0, "recall": 99.0, "f1": 98.5, "auc": 99.6, "modality": "Handwriting"},
        {"model": "Transformer (Voice)", "accuracy": 97.9, "precision": 97.0, "recall": 99.0, "f1": 98.0, "auc": 99.4, "modality": "Voice"},
        {"model": "Custom 1D-CNN", "accuracy": 96.2, "precision": 96.0, "recall": 96.0, "f1": 96.0, "auc": 98.1, "modality": "Voice"},
        {"model": "MobileNetV2", "accuracy": 95.5, "precision": 95.0, "recall": 96.0, "f1": 95.5, "auc": 97.5, "modality": "Handwriting"},
    ],
    "fusion": [
        {"configuration": "Voice Only (XGBoost)", "accuracy": 98.5, "f1": 98.5, "auc": 99.5},
        {"configuration": "Handwriting Only (EffNet-B0)", "accuracy": 99.1, "f1": 99.0, "auc": 99.9},
        {"configuration": "Weighted Average Fusion", "accuracy": 99.3, "f1": 99.2, "auc": 99.9},
        {"configuration": "Meta-Stacking Fusion", "accuracy": 99.1, "f1": 99.0, "auc": 99.9},
    ]
}


@router.get("/")
async def get_analytics_overview(db: AsyncSession = Depends(get_db)):
    """Return consolidated analytics for research dashboard."""
    total_preds = (await db.execute(select(func.count(Prediction.id)))).scalar() or 0
    pd_preds = (await db.execute(select(func.count(Prediction.id)).where(Prediction.prediction != "Healthy"))).scalar() or 0

    return {
        "summary": {
            "total_predictions": total_preds,
            "pd_detected": pd_preds,
            "healthy": total_preds - pd_preds,
            "top_accuracy": 99.3,
            "top_auc": 99.9,
        },
        "benchmarks": PAPER_BENCHMARKS,
        "datasets": {
            "voice_oxford": {"subjects": 31, "samples": 195, "pd_ratio": 75.4, "features": 22},
            "handwriting_handpd": {"subjects": 74, "samples": 148, "pd_ratio": 50.0, "features": 9},
        }
    }


@router.get("/models")
async def get_model_benchmarks():
    """Return paper benchmark tables."""
    return PAPER_BENCHMARKS

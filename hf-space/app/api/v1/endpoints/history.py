"""
Prediction History API Endpoint
"""

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from typing import Optional, List, Dict, Any

from app.core.database import get_db
from app.models.db_models import Prediction, Patient

router = APIRouter()


@router.get("/")
async def get_history(
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    modality: Optional[str] = None,
    risk_level: Optional[str] = None,
    prediction: Optional[str] = None,
    db: AsyncSession = Depends(get_db),
):
    """
    Get paginated prediction history with optional filters.
    """
    query = select(Prediction)

    if modality:
        query = query.where(Prediction.modality.ilike(f"%{modality}%"))
    if risk_level:
        query = query.where(Prediction.risk_level == risk_level)
    if prediction:
        query = query.where(Prediction.prediction.ilike(f"%{prediction}%"))

    # Count total matching
    count_query = select(func.count()).select_from(query.subquery())
    total = (await db.execute(count_query)).scalar() or 0

    # Order and paginate
    query = query.order_by(Prediction.created_at.desc()).offset(skip).limit(limit)
    result = await db.execute(query)
    items = result.scalars().all()

    return {
        "total": total,
        "skip": skip,
        "limit": limit,
        "items": [
            {
                "id": r.id,
                "patient_id": r.patient_id,
                "modality": r.modality,
                "prediction": r.prediction,
                "probability": r.probability,
                "confidence": r.confidence,
                "risk_level": r.risk_level,
                "model_version": r.model_version,
                "processing_time_ms": r.processing_time_ms,
                "audio_filename": r.audio_filename,
                "image_filename": r.image_filename,
                "created_at": r.created_at,
            }
            for r in items
        ]
    }


@router.get("/{prediction_id}")
async def get_history_item(prediction_id: int, db: AsyncSession = Depends(get_db)):
    """Get single prediction detail with features & SHAP values."""
    import json

    res = await db.execute(select(Prediction).where(Prediction.id == prediction_id))
    pred = res.scalar_one_or_none()

    if not pred:
        raise HTTPException(404, "Prediction not found")

    patient = None
    if pred.patient_id:
        pat_res = await db.execute(select(Patient).where(Patient.id == pred.patient_id))
        patient = pat_res.scalar_one_or_none()

    features = json.loads(pred.features_json) if pred.features_json else {}
    shap_vals = json.loads(pred.shap_json) if pred.shap_json else None

    return {
        "id": pred.id,
        "patient": {
            "name": patient.name if patient else "Anonymous Patient",
            "age": patient.age if patient else None,
            "gender": patient.gender if patient else None,
        } if patient else None,
        "modality": pred.modality,
        "prediction": pred.prediction,
        "probability": pred.probability,
        "confidence": pred.confidence,
        "risk_level": pred.risk_level,
        "model_version": pred.model_version,
        "processing_time_ms": pred.processing_time_ms,
        "features": features,
        "shap_values": shap_vals,
        "audio_filename": pred.audio_filename,
        "image_filename": pred.image_filename,
        "created_at": pred.created_at,
    }

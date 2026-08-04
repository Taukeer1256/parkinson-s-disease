"""Dashboard statistics endpoint"""

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from app.core.database import get_db
from app.models.db_models import Prediction, Patient

router = APIRouter()


@router.get("/stats")
async def get_stats(db: AsyncSession = Depends(get_db)):
    """Return aggregate stats for the dashboard."""
    total_patients = (await db.execute(select(func.count(Patient.id)))).scalar() or 0  # type: ignore[attr-defined]
    total_predictions = (await db.execute(select(func.count(Prediction.id)))).scalar() or 0  # type: ignore[attr-defined]

    pd_count = (
        await db.execute(
            select(func.count(Prediction.id)).where(Prediction.prediction != "Healthy")  # type: ignore[attr-defined]
        )
    ).scalar() or 0

    healthy_count = total_predictions - pd_count
    detection_rate = round((pd_count / total_predictions * 100), 1) if total_predictions else 0

    avg_confidence = (
        await db.execute(select(func.avg(Prediction.confidence)))
    ).scalar() or 0

    return {
        "total_patients": total_patients,
        "total_predictions": total_predictions,
        "pd_detected": pd_count,
        "healthy": healthy_count,
        "detection_rate_percent": detection_rate,
        "avg_confidence": round(float(avg_confidence), 3),
    }


@router.get("/recent")
async def get_recent_predictions(limit: int = 10, db: AsyncSession = Depends(get_db)):
    """Return most recent predictions."""
    result = await db.execute(
        select(Prediction)
        .order_by(Prediction.created_at.desc())
        .limit(limit)
    )
    rows = result.scalars().all()
    return [
        {
            "id": r.id,
            "modality": r.modality,
            "prediction": r.prediction,
            "probability": r.probability,
            "risk_level": r.risk_level,
            "created_at": r.created_at,
        }
        for r in rows
    ]


@router.get("/risk-distribution")
async def get_risk_distribution(db: AsyncSession = Depends(get_db)):
    """Return count by risk level for chart."""
    result = await db.execute(
        select(Prediction.risk_level, func.count(Prediction.id))  # type: ignore[attr-defined]
        .group_by(Prediction.risk_level)
    )
    return [{"risk_level": r, "count": c} for r, c in result.all()]

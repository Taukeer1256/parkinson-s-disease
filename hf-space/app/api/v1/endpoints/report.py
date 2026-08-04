"""
Clinical PDF Report Generation Endpoint
Aggregates full patient diagnosis data, SHAP biomarkers, and GradCAM paths,
formatting them into a structured medical record template and generating downloadable PDFs.
"""

from fastapi import APIRouter, HTTPException, Depends
from fastapi.responses import FileResponse, JSONResponse
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import Optional
import os
import time

from app.core.database import get_db
from app.models.db_models import Prediction, Patient
from app.services.pdf_generator import PDFReportGenerator
from app.schemas.report import ReportGenerateRequest

router = APIRouter()
pdf_generator = PDFReportGenerator()


@router.get("/generate/{prediction_id}")
async def generate_report(prediction_id: int, db: AsyncSession = Depends(get_db)):
    """
    Generates clinical data mappings and compiles a downloadable PDF report.
    """
    try:
        # Load Prediction
        pred_q = await db.execute(select(Prediction).where(Prediction.id == prediction_id))
        prediction = pred_q.scalar_one_or_none()

        if not prediction:
            raise HTTPException(status_code=404, detail="Prediction record not found")

        # Load Patient
        patient = None
        if prediction.patient_id:
            pat_q = await db.execute(select(Patient).where(Patient.id == prediction.patient_id))
            patient = pat_q.scalar_one_or_none()

        import json
        features = {}
        if prediction.features_json:
            try:
                features = json.loads(prediction.features_json)
            except Exception:
                features = {}

        shap_vals = []
        if prediction.shap_json:
            try:
                shap_vals = json.loads(prediction.shap_json)
            except Exception:
                shap_vals = []

        report_id = f"REP-{prediction.id:05d}-{int(time.time())}"

        report_data = {
            "report_id": report_id,
            "generated_at": prediction.created_at.strftime("%Y-%m-%d %H:%M:%S") if prediction.created_at else "Just now",
            "patient": {
                "name": patient.name if patient else "Anonymous Patient",
                "email": patient.email if patient else "N/A",
                "age": patient.age if patient else "N/A",
                "gender": patient.gender if patient else "N/A",
                "id": patient.id if patient else "N/A",
            },
            "diagnosis": {
                "modality": prediction.modality,
                "outcome": prediction.prediction,
                "probability": round(prediction.probability, 4),
                "confidence": round(prediction.confidence, 4),
                "risk_level": prediction.risk_level,
                "model_version": prediction.model_version,
                "processing_time_ms": prediction.processing_time_ms,
            },
            "explainability": {
                "top_features": shap_vals[:8],  # Top contributing factors
                "gradcam_url": f"/outputs/gradcam_{prediction.image_filename}" if prediction.image_filename else None,
            },
            "clinical_notes": (
                "Early clinical-grade decision support indicator. "
                "Calculated using multi-modal AI stacking (XGBoost + Convolutional Neural Networks). "
                "Confirm findings using standard clinical DATSCAN or specialized motor exams."
            )
        }

        # Generate actual PDF on disk
        pdf_filename = f"NeuroScan_Report_{report_id}.pdf"
        pdf_path = pdf_generator.generate_pdf(report_data, filename=pdf_filename)

        report_data["pdf_url"] = f"/outputs/reports/{pdf_filename}"
        report_data["pdf_path"] = pdf_path

        return report_data

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/custom")
async def generate_custom_report(request: ReportGenerateRequest, db: AsyncSession = Depends(get_db)):
    """Generate custom clinical PDF report with custom patient details and doctor notes."""
    try:
        pred_q = await db.execute(select(Prediction).where(Prediction.id == request.prediction_id))
        prediction = pred_q.scalar_one_or_none()

        if not prediction:
            raise HTTPException(status_code=404, detail="Prediction record not found")

        import json
        shap_vals = json.loads(prediction.shap_json) if prediction.shap_json else []

        report_id = f"REP-{prediction.id:05d}-{int(time.time())}"

        report_data = {
            "report_id": report_id,
            "generated_at": time.strftime("%Y-%m-%d %H:%M:%S"),
            "hospital_name": request.hospital_name,
            "patient": {
                "name": request.patient_name,
                "age": request.patient_age or "N/A",
                "gender": request.patient_gender or "N/A",
                "id": prediction.patient_id or "N/A",
            },
            "diagnosis": {
                "modality": prediction.modality,
                "outcome": prediction.prediction,
                "probability": round(prediction.probability, 4),
                "confidence": round(prediction.confidence, 4),
                "risk_level": prediction.risk_level,
                "model_version": prediction.model_version,
                "processing_time_ms": prediction.processing_time_ms,
            },
            "explainability": {
                "top_features": shap_vals[:8],
                "gradcam_url": f"/outputs/gradcam_{prediction.image_filename}" if prediction.image_filename else None,
            },
            "clinical_notes": request.doctor_notes or (
                "Clinical decision support summary generated by NeuroScan AI. "
                "Confirm results with standard UPDRS motor evaluation."
            )
        }

        pdf_filename = f"NeuroScan_Report_{report_id}.pdf"
        pdf_path = pdf_generator.generate_pdf(report_data, filename=pdf_filename)

        report_data["pdf_url"] = f"/outputs/reports/{pdf_filename}"
        return report_data

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/download/{filename}")
async def download_report_pdf(filename: str):
    """Download generated PDF file."""
    file_path = os.path.join(pdf_generator.output_dir, filename)
    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="Report PDF not found")
    return FileResponse(file_path, media_type="application/pdf", filename=filename)

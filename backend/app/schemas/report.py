"""
Pydantic Schemas for Clinical PDF Reports
"""

from pydantic import BaseModel
from typing import Optional, Dict, Any, List


class ReportGenerateRequest(BaseModel):
    prediction_id: int
    patient_name: Optional[str] = "Anonymous Patient"
    patient_age: Optional[int] = None
    patient_gender: Optional[str] = None
    doctor_notes: Optional[str] = None
    hospital_name: Optional[str] = None


class ReportResponse(BaseModel):
    report_id: str
    generated_at: str
    pdf_url: str
    patient: Dict[str, Any]
    diagnosis: Dict[str, Any]
    explainability: Dict[str, Any]
    clinical_notes: str

"""
Pydantic Schemas for Prediction Endpoints
"""

from pydantic import BaseModel, Field
from typing import Optional, Dict, Any, List


class VoicePredictionResponse(BaseModel):
    prediction: str
    probability: float
    confidence: float
    risk_level: str
    features: Dict[str, float]
    shap_values: Optional[List[Dict[str, Any]]] = None
    processing_time_ms: float
    model_version: str


class HandwritingPredictionResponse(BaseModel):
    prediction: str
    probability: float
    confidence: float
    risk_level: str
    features: Dict[str, float]
    gradcam: Dict[str, Any]
    processing_time_ms: float
    model_version: str


class FusionPredictionResponse(BaseModel):
    prediction: str
    probability: float
    confidence: float
    risk_level: str
    modality: str
    individual_predictions: Dict[str, Dict[str, Any]]
    fusion_details: Dict[str, Any]
    processing_time_ms: float
    model_version: str
    prediction_id: Optional[int] = None

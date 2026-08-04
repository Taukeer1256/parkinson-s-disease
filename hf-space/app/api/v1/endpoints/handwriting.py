"""Handwriting analysis endpoint"""

from fastapi import APIRouter, UploadFile, File, HTTPException
import tempfile, os
from app.services.feature_extractor import FeatureExtractor

router = APIRouter()
extractor = FeatureExtractor()


@router.post("/analyze")
async def analyze_handwriting(
    file: UploadFile = File(...),
    drawing_type: str = "spiral",  # spiral | meander
):
    """Analyze handwriting image (spiral or meander) for tremor biomarkers."""
    ext = os.path.splitext(file.filename)[1].lower()
    if ext not in {".png", ".jpg", ".jpeg", ".bmp"}:
        raise HTTPException(400, "Unsupported image format")
    try:
        with tempfile.NamedTemporaryFile(suffix=ext, delete=False) as tmp:
            tmp.write(await file.read())
            tmp_path = tmp.name
        features = extractor.extract_handwriting_features(tmp_path)
        return {
            "drawing_type": drawing_type,
            "filename": file.filename,
            "features": features,
            "feature_count": len(features),
        }
    finally:
        if os.path.exists(tmp_path):
            os.unlink(tmp_path)

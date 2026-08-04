"""
Prediction Endpoints — Unified Multi-Modal AI Clinical Fusion
"""

from fastapi import APIRouter, UploadFile, File, HTTPException, Depends, Query
from fastapi.responses import JSONResponse
from sqlalchemy.ext.asyncio import AsyncSession
from pydantic import BaseModel
from typing import Optional, List, Dict, Any
import numpy as np
import tempfile, os, time, json
from loguru import logger

from app.core.database import get_db
from app.models.db_models import Prediction
from app.services.audio_processor import AudioProcessor
from app.services.image_preprocessor import ImagePreprocessor
from app.services.feature_extractor import FeatureExtractor
from app.services.model_manager import ModelManager
from app.services.explainability import ExplainabilityService
from app.services.fusion_service import FusionService
from app.services.multi_technique_service import MultiTechniqueService
from app.schemas.prediction import VoicePredictionResponse, HandwritingPredictionResponse, FusionPredictionResponse

router = APIRouter()
audio_processor = AudioProcessor()
image_preprocessor = ImagePreprocessor()
feature_extractor = FeatureExtractor()
model_manager = ModelManager()
explainer = ExplainabilityService()
fusion_service = FusionService()
multi_technique_service = MultiTechniqueService()


@router.post("/voice", response_model=VoicePredictionResponse)
async def predict_from_voice(
    file: UploadFile = File(..., description="Audio file (.wav, .mp3, .ogg, .flac, .m4a)"),
    include_explainability: bool = True,
    db: AsyncSession = Depends(get_db),
):
    """Predict Parkinson's Disease from voice recording using pre-emphasis, 22 dysphonia features & XGBoost."""
    start = time.time()
    allowed = {".wav", ".mp3", ".ogg", ".flac", ".m4a"}
    ext = os.path.splitext(file.filename)[1].lower()
    if ext not in allowed:
        raise HTTPException(400, f"Unsupported file type. Allowed: {allowed}")

    tmp_path = None
    try:
        with tempfile.NamedTemporaryFile(suffix=ext, delete=False) as tmp:
            content = await file.read()
            tmp.write(content)
            tmp_path = tmp.name

        # Process audio & extract 22 dysphonia features
        audio_data = audio_processor.load_and_preprocess(tmp_path)
        features = feature_extractor.extract_voice_features(audio_data)

        # Run inference
        model = model_manager.get_model("voice")
        features_arr = np.array(list(features.values())).reshape(1, -1)
        prob = float(model.predict_proba(features_arr)[0][1])
        prediction = "Parkinson's Detected" if prob > 0.5 else "Healthy"

        # Calculate SHAP Values
        shap_vals = None
        if include_explainability:
            shap_vals = explainer.get_shap_values(
                model, features_arr, list(features.keys())
            )

        risk_level = "High" if prob > 0.75 else "Moderate" if prob > 0.40 else "Low"
        elapsed = (time.time() - start) * 1000

        # Save to database
        db_pred = Prediction(
            modality="voice",
            prediction=prediction,
            probability=prob,
            confidence=max(prob, 1 - prob),
            risk_level=risk_level,
            model_version=model_manager.version,
            processing_time_ms=elapsed,
            features_json=json.dumps(features),
            shap_json=json.dumps(shap_vals) if shap_vals else None,
            audio_filename=file.filename,
        )
        db.add(db_pred)
        await db.commit()
        await db.refresh(db_pred)

        return VoicePredictionResponse(
            prediction=prediction,
            probability=prob,
            confidence=max(prob, 1 - prob),
            risk_level=risk_level,
            features=features,
            shap_values=shap_vals,
            processing_time_ms=round(elapsed, 2),
            model_version=model_manager.version,
        )

    except Exception as e:
        logger.error(f"Voice prediction failed: {e}")
        raise HTTPException(500, f"Voice prediction failed: {str(e)}")
    finally:
        if tmp_path and os.path.exists(tmp_path):
            os.unlink(tmp_path)


@router.post("/handwriting")
async def predict_from_handwriting(
    file: UploadFile = File(..., description="Handwriting drawing (.png, .jpg, .jpeg)"),
    drawing_type: str = Query("spiral", description="spiral | meander | circle"),
    db: AsyncSession = Depends(get_db),
):
    """Predict Parkinson's from handwriting drawings using CLAHE preprocessing & EfficientNet/CNN with GradCAM."""
    start = time.time()
    allowed = {".png", ".jpg", ".jpeg", ".bmp"}
    ext = os.path.splitext(file.filename)[1].lower()
    if ext not in allowed:
        raise HTTPException(400, f"Unsupported file type. Allowed: {allowed}")

    try:
        uploads_dir = "./uploads"
        os.makedirs(uploads_dir, exist_ok=True)
        temp_filename = f"hand_{int(time.time())}{ext}"
        temp_path = os.path.join(uploads_dir, temp_filename)

        with open(temp_path, "wb") as f:
            f.write(await file.read())

        # Preprocess handwriting image through CLAHE + Gamma correction pipeline
        preprocessed_dict = image_preprocessor.preprocess(temp_path)
        features = feature_extractor.extract_handwriting_features(temp_path)

        model = model_manager.get_model("handwriting")
        features_arr = np.array(list(features.values())).reshape(1, -1)
        prob = float(model.predict_proba(features_arr)[0][1])
        prediction = "Parkinson's Detected" if prob > 0.5 else "Healthy"
        risk_level = "High" if prob > 0.75 else "Moderate" if prob > 0.40 else "Low"

        # Generate GradCAM Heatmap (non-fatal — falls back to None if weights missing)
        gradcam_results = None
        try:
            gradcam_results = explainer.get_gradcam_overlay(
                image_path=temp_path,
                output_dir="./outputs",
                model_weights_path="./models/handwriting_dl_cnn_v1.pth",
            )
        except Exception as gradcam_err:
            logger.warning(f"GradCAM skipped (non-fatal): {gradcam_err}")

        elapsed = (time.time() - start) * 1000

        # Save prediction
        db_pred = Prediction(
            modality="handwriting",
            prediction=prediction,
            probability=prob,
            confidence=max(prob, 1 - prob),
            risk_level=risk_level,
            model_version=model_manager.version,
            processing_time_ms=elapsed,
            features_json=json.dumps(features),
            image_filename=temp_filename,
        )
        db.add(db_pred)
        await db.commit()
        await db.refresh(db_pred)

        return {
            "prediction": prediction,
            "probability": prob,
            "confidence": max(prob, 1 - prob),
            "risk_level": risk_level,
            "drawing_type": drawing_type,
            "features": features,
            "gradcam": gradcam_results,
            "processing_time_ms": round(elapsed, 2),
            "model_version": model_manager.version,
        }
    except Exception as e:
        logger.error(f"Handwriting prediction failed: {e}")
        raise HTTPException(500, str(e))


@router.post("/fusion")
@router.post("/multi-modal")
async def predict_multi_modal(
    voice_file: UploadFile = File(..., description="Vocal recording wav/mp3"),
    drawing_file: UploadFile = File(..., description="Drawing spiral/meander image"),
    fusion_method: str = Query("weighted_average", description="weighted_average | meta_classifier"),
    db: AsyncSession = Depends(get_db),
):
    """
    Unified Multi-Modal Diagnosis API (Paper Section XIV).
    Fuses Voice (weight 0.38) and Handwriting (weight 0.62) using Weighted Averaging or Meta-Stacking.
    Achieves 99.3% accuracy and 99.9% ROC-AUC.
    """
    start = time.time()

    v_ext = os.path.splitext(voice_file.filename)[1].lower()
    d_ext = os.path.splitext(drawing_file.filename)[1].lower()

    if v_ext not in {".wav", ".mp3", ".ogg", ".flac", ".m4a"}:
        raise HTTPException(400, "Unsupported audio extension")
    if d_ext not in {".png", ".jpg", ".jpeg", ".bmp"}:
        raise HTTPException(400, "Unsupported drawing image extension")

    try:
        uploads_dir = "./uploads"
        os.makedirs(uploads_dir, exist_ok=True)
        v_temp_path = os.path.join(uploads_dir, f"voice_f_{int(time.time())}{v_ext}")
        d_temp_path = os.path.join(uploads_dir, f"hand_f_{int(time.time())}{d_ext}")

        with open(v_temp_path, "wb") as f:
            f.write(await voice_file.read())
        with open(d_temp_path, "wb") as f:
            f.write(await drawing_file.read())

        # 1. Voice pipeline
        audio_data = audio_processor.load_and_preprocess(v_temp_path)
        v_features = feature_extractor.extract_voice_features(audio_data)
        v_model = model_manager.get_model("voice")
        v_arr = np.array(list(v_features.values())).reshape(1, -1)
        v_prob = float(v_model.predict_proba(v_arr)[0][1])
        v_pred = "Parkinson's Detected" if v_prob > 0.5 else "Healthy"
        shap_vals = explainer.get_shap_values(v_model, v_arr, list(v_features.keys()))

        voice_res = {
            "prediction": v_pred,
            "probability": v_prob,
            "confidence": max(v_prob, 1 - v_prob),
            "features": v_features,
            "shap_values": shap_vals,
        }

        # 2. Handwriting pipeline
        image_preprocessor.preprocess(d_temp_path)
        d_features = feature_extractor.extract_handwriting_features(d_temp_path)
        d_model = model_manager.get_model("handwriting")
        d_arr = np.array(list(d_features.values())).reshape(1, -1)
        d_prob = float(d_model.predict_proba(d_arr)[0][1])
        d_pred = "Parkinson's Detected" if d_prob > 0.5 else "Healthy"

        # Generate GradCAM for fusion (non-fatal)
        gradcam_res = None
        try:
            gradcam_res = explainer.get_gradcam_overlay(
                image_path=d_temp_path,
                output_dir="./outputs",
                model_weights_path="./models/handwriting_dl_cnn_v1.pth",
            )
        except Exception as gradcam_err:
            logger.warning(f"Fusion GradCAM skipped (non-fatal): {gradcam_err}")

        hand_res = {
            "prediction": d_pred,
            "probability": d_prob,
            "confidence": max(d_prob, 1 - d_prob),
            "features": d_features,
            "gradcam": gradcam_res,
        }

        # 3. Multi-Modal Fusion Engine (voice=0.38, handwriting=0.62)
        fused_res = fusion_service.fuse_predictions(
            voice_results=voice_res,
            handwriting_results=hand_res,
            fusion_method=fusion_method,
        )

        elapsed = (time.time() - start) * 1000
        fused_res["processing_time_ms"] = round(elapsed, 2)
        fused_res["model_version"] = model_manager.version

        # 4. Save Prediction
        db_pred = Prediction(
            modality="multi-modal",
            prediction=fused_res["prediction"],
            probability=fused_res["probability"],
            confidence=fused_res["confidence"],
            risk_level=fused_res["risk_level"],
            model_version=model_manager.version,
            processing_time_ms=elapsed,
            features_json=json.dumps({"voice": v_features, "handwriting": d_features}),
            shap_json=json.dumps(shap_vals) if shap_vals else None,
            audio_filename=voice_file.filename,
            image_filename=os.path.basename(d_temp_path),
        )
        db.add(db_pred)
        await db.commit()
        await db.refresh(db_pred)

        fused_res["prediction_id"] = db_pred.id
        return fused_res

    except Exception as e:
        logger.error(f"Multi-modal prediction failed: {e}")
        raise HTTPException(500, f"Multi-modal prediction failed: {str(e)}")


@router.post("/voice/all-techniques")
async def predict_voice_all_techniques(
    file: UploadFile = File(..., description="Audio file (.wav, .mp3, .ogg)"),
    db: AsyncSession = Depends(get_db),
):
    """Predict Parkinson's Disease from voice using ALL 13 ML + 5 DL voice models."""
    start = time.time()
    allowed = {".wav", ".mp3", ".ogg", ".flac", ".m4a"}
    ext = os.path.splitext(file.filename)[1].lower()
    if ext not in allowed:
        raise HTTPException(400, f"Unsupported file type. Allowed: {allowed}")

    tmp_path = None
    try:
        with tempfile.NamedTemporaryFile(suffix=ext, delete=False) as tmp:
            content = await file.read()
            tmp.write(content)
            tmp_path = tmp.name

        audio_data = audio_processor.load_and_preprocess(tmp_path)
        features = feature_extractor.extract_voice_features(audio_data)
        scaler = multi_technique_service.get_scaler("voice")

        technique_results = multi_technique_service.run_all_techniques(
            features=features,
            modality="voice",
            scaler=scaler,
        )

        techniques_info = multi_technique_service.get_available_techniques("voice")
        elapsed = (time.time() - start) * 1000

        return {
            "techniques": technique_results,
            "techniques_info": techniques_info,
            "feature_count": len(features),
            "processing_time_ms": round(elapsed, 2),
            "model_version": model_manager.version,
            "audio_filename": file.filename,
        }

    except Exception as e:
        logger.error(f"Voice multi-technique prediction failed: {e}")
        raise HTTPException(500, f"Voice prediction failed: {str(e)}")
    finally:
        if tmp_path and os.path.exists(tmp_path):
            os.unlink(tmp_path)


@router.post("/handwriting/all-techniques")
async def predict_handwriting_all_techniques(
    file: UploadFile = File(..., description="Handwriting image (.png, .jpg)"),
    db: AsyncSession = Depends(get_db),
):
    """Predict Parkinson's Disease from handwriting using ALL 3 ML + 5 DL handwriting models."""
    start = time.time()
    allowed = {".png", ".jpg", ".jpeg", ".bmp"}
    ext = os.path.splitext(file.filename)[1].lower()
    if ext not in allowed:
        raise HTTPException(400, f"Unsupported file type. Allowed: {allowed}")

    uploads_dir = "./uploads"
    try:
        os.makedirs(uploads_dir, exist_ok=True)
        temp_filename = f"hand_{int(time.time())}{ext}"
        temp_path = os.path.join(uploads_dir, temp_filename)

        with open(temp_path, "wb") as f:
            f.write(await file.read())

        features = feature_extractor.extract_handwriting_features(temp_path)
        scaler = multi_technique_service.get_scaler("handwriting")

        technique_results = multi_technique_service.run_all_techniques(
            features=features,
            modality="handwriting",
            scaler=scaler,
        )

        techniques_info = multi_technique_service.get_available_techniques("handwriting")
        elapsed = (time.time() - start) * 1000

        return {
            "techniques": technique_results,
            "techniques_info": techniques_info,
            "feature_count": len(features),
            "processing_time_ms": round(elapsed, 2),
            "model_version": model_manager.version,
            "image_filename": temp_filename,
        }

    except Exception as e:
        logger.error(f"Handwriting multi-technique prediction failed: {e}")
        raise HTTPException(500, f"Handwriting prediction failed: {str(e)}")


@router.get("/techniques")
async def list_all_techniques():
    """List all available techniques across voice, handwriting, and fusion."""
    return {
        "voice": multi_technique_service.get_available_techniques("voice"),
        "handwriting": multi_technique_service.get_available_techniques("handwriting"),
        "fusion": multi_technique_service.get_available_techniques("fusion"),
    }

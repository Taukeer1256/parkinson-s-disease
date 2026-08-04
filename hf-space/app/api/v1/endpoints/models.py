"""Model management endpoint"""

from fastapi import APIRouter
from app.services.model_manager import ModelManager

router = APIRouter()
manager = ModelManager()


@router.get("/")
async def list_models():
    return {"models": manager.list_available_models(), "active_version": manager.version}


@router.post("/{model_type}/reload")
async def reload_model(model_type: str):
    manager.reload_model(model_type)
    return {"message": f"Model '{model_type}' reloaded", "version": manager.version}

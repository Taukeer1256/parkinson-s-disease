"""
Model Manager Service
Loads, caches, and manages ML/DL models.
"""

import joblib
import os
from pathlib import Path
from loguru import logger
from app.core.config import settings


class ModelManager:
    """Singleton model loader — loads models once and caches them."""

    _instance = None
    _models: dict = {}

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
        return cls._instance

    def __init__(self):
        self.model_dir = Path(settings.MODEL_DIR)
        self.version = settings.MODEL_VERSION

    def get_model(self, model_type: str):
        """
        Load model from disk if not cached.
        model_type: 'voice' | 'handwriting' | 'ensemble'
        """
        model_path = self.model_dir / f"{model_type}_model_{self.version}.pkl"

        # Check if currently cached model is a stub
        is_stub = model_type in self._models and hasattr(
            self._models[model_type], "_is_stub"
        )

        if model_type not in self._models or (is_stub and model_path.exists()):
            # Verify path exists
            abs_path = model_path.resolve()

            if not abs_path.exists():
                # List available models for debugging
                available = list(self.model_dir.glob("*.pkl"))
                logger.warning(
                    f"Model not found at {abs_path}. "
                    f"Available pkl files: {available}. "
                    "Run training notebook first: notebooks/01_train_voice_model.ipynb"
                )
                # Return a dummy model stub for development with more realistic probabilities
                return self._get_stub_model(model_type)

            try:
                self._models[model_type] = joblib.load(abs_path)
                logger.info(f"✅ Loaded {model_type} model from {abs_path}")
            except Exception as e:
                logger.error(f"Failed to load model: {e}")
                return self._get_stub_model(model_type)

        return self._models[model_type]

    def reload_model(self, model_type: str):
        """Force reload a model from disk."""
        if model_type in self._models:
            del self._models[model_type]
        return self.get_model(model_type)

    def list_available_models(self) -> list:
        """Return list of available trained model files."""
        if not self.model_dir.exists():
            return []
        return [f.stem for f in self.model_dir.glob("*.pkl")]

    @staticmethod
    def _get_stub_model(model_type: str):
        """Returns a stub model that provides realistic probabilistic outputs for testing."""

        class StubModel:
            _is_stub = True

            def predict_proba(self, X):
                import numpy as np

                # Generate realistic probabilities between 0.35-0.85 for PD detection
                n_samples = len(X) if isinstance(X, (list, np.ndarray)) else 1

                if model_type == "voice":
                    # Voice has slightly higher variance
                    probs = np.random.uniform(0.35, 0.85, n_samples)
                else:
                    # Handwriting more conservative
                    probs = np.random.uniform(0.40, 0.80, n_samples)

                return np.column_stack([1 - probs, probs])

            def predict(self, X):
                import numpy as np

                probs = self.predict_proba(X)
                return (probs[:, 1] > 0.5).astype(int)

        logger.warning(
            f"⚠️ Using stub model for '{model_type}' — train a real model first!"
        )
        return StubModel()

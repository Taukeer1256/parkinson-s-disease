"""
Handwriting Image Preprocessing Service

Paper-specified pipeline (Section IV-B-3):
  1. Grayscale conversion
  2. Histogram Equalization
  3. Gamma Correction (γ = 1.2)
  4. Gaussian Denoising
  5. Contrast Enhancement
  6. CLAHE (Contrast Limited Adaptive Histogram Equalization)
  7. Brightness Normalization
  8. Resize to 224×224 pixels
  9. ImageNet normalization (mean=[0.485,0.456,0.406], std=[0.229,0.224,0.225])
"""

import cv2
import numpy as np
from pathlib import Path
from typing import Tuple, Optional, Dict, Any
from loguru import logger


class ImagePreprocessor:
    """Complete handwriting image preprocessing pipeline."""

    # ImageNet normalization constants
    IMAGENET_MEAN = np.array([0.485, 0.456, 0.406])
    IMAGENET_STD = np.array([0.229, 0.224, 0.225])

    def __init__(
        self,
        target_size: Tuple[int, int] = (224, 224),
        gamma: float = 1.2,
        clahe_clip_limit: float = 3.0,
        clahe_grid_size: Tuple[int, int] = (8, 8),
        denoise_strength: int = 10,
    ):
        self.target_size = target_size
        self.gamma = gamma
        self.clahe_clip_limit = clahe_clip_limit
        self.clahe_grid_size = clahe_grid_size
        self.denoise_strength = denoise_strength

    def preprocess(
        self,
        image_path: str,
        return_tensor: bool = False,
    ) -> Dict[str, Any]:
        """
        Run the complete preprocessing pipeline on a handwriting image.

        Args:
            image_path: Path to the input image
            return_tensor: If True, return PyTorch-ready tensor (C, H, W)

        Returns:
            Dict with processed images at various stages for visualization
        """
        logger.info(f"🖼️ Preprocessing handwriting image: {image_path}")

        # Load original image
        original = cv2.imread(image_path)
        if original is None:
            raise ValueError(f"Cannot read image: {image_path}")

        original_rgb = cv2.cvtColor(original, cv2.COLOR_BGR2RGB)

        # Step 1: Convert to grayscale
        gray = cv2.cvtColor(original, cv2.COLOR_BGR2GRAY)

        # Step 2: Histogram Equalization
        hist_eq = cv2.equalizeHist(gray)

        # Step 3: Gamma Correction (γ = 1.2)
        gamma_corrected = self._apply_gamma_correction(hist_eq, self.gamma)

        # Step 4: Gaussian Denoising
        denoised = cv2.fastNlMeansDenoising(
            gamma_corrected, h=self.denoise_strength
        )

        # Step 5: Contrast Enhancement (normalize to full dynamic range)
        contrast_enhanced = self._enhance_contrast(denoised)

        # Step 6: CLAHE (Contrast Limited Adaptive Histogram Equalization)
        clahe = cv2.createCLAHE(
            clipLimit=self.clahe_clip_limit,
            tileGridSize=self.clahe_grid_size,
        )
        clahe_applied = clahe.apply(contrast_enhanced)

        # Step 7: Brightness Normalization
        brightness_normalized = self._normalize_brightness(clahe_applied)

        # Step 8: Resize to 224×224
        resized_gray = cv2.resize(
            brightness_normalized, self.target_size, interpolation=cv2.INTER_LANCZOS4
        )

        # Create 3-channel version for CNN input
        resized_rgb = cv2.cvtColor(resized_gray, cv2.COLOR_GRAY2RGB)

        # Also resize original RGB for comparison
        original_resized = cv2.resize(
            original_rgb, self.target_size, interpolation=cv2.INTER_LANCZOS4
        )

        # Step 9: ImageNet normalization for model input
        normalized = self._imagenet_normalize(resized_rgb)

        result = {
            "original": original_rgb,
            "original_resized": original_resized,
            "grayscale": gray,
            "histogram_equalized": hist_eq,
            "gamma_corrected": gamma_corrected,
            "denoised": denoised,
            "contrast_enhanced": contrast_enhanced,
            "clahe_applied": clahe_applied,
            "brightness_normalized": brightness_normalized,
            "resized": resized_rgb,
            "normalized": normalized,
            "pipeline_steps": [
                "Grayscale",
                "Histogram Equalization",
                f"Gamma Correction (γ={self.gamma})",
                "Gaussian Denoising",
                "Contrast Enhancement",
                "CLAHE",
                "Brightness Normalization",
                f"Resize ({self.target_size[0]}×{self.target_size[1]})",
                "ImageNet Normalization",
            ],
        }

        if return_tensor:
            import torch

            # Convert to (C, H, W) tensor for PyTorch
            tensor = torch.tensor(normalized).permute(2, 0, 1).unsqueeze(0).float()
            result["tensor"] = tensor

        logger.info(f"✅ Image preprocessed: {self.target_size[0]}×{self.target_size[1]}")
        return result

    def preprocess_for_inference(self, image_path: str) -> np.ndarray:
        """
        Quick preprocessing for model inference.
        Returns ImageNet-normalized numpy array (H, W, C) float32.
        """
        img = cv2.imread(image_path)
        if img is None:
            raise ValueError(f"Cannot read image: {image_path}")

        img_rgb = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)

        # Apply CLAHE on grayscale, then reconstruct
        gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
        clahe = cv2.createCLAHE(
            clipLimit=self.clahe_clip_limit,
            tileGridSize=self.clahe_grid_size,
        )
        enhanced_gray = clahe.apply(gray)

        # Gamma correction
        enhanced_gray = self._apply_gamma_correction(enhanced_gray, self.gamma)

        # Convert back to 3-channel
        enhanced_rgb = cv2.cvtColor(enhanced_gray, cv2.COLOR_GRAY2RGB)

        # Resize to target size
        resized = cv2.resize(
            enhanced_rgb, self.target_size, interpolation=cv2.INTER_LANCZOS4
        )

        # ImageNet normalization
        normalized = self._imagenet_normalize(resized)
        return normalized

    @staticmethod
    def _apply_gamma_correction(
        image: np.ndarray, gamma: float = 1.2
    ) -> np.ndarray:
        """
        Apply gamma correction to adjust image brightness.
        Formula: output = 255 * (input / 255) ^ (1/γ)
        """
        inv_gamma = 1.0 / gamma
        # Build lookup table for efficiency
        table = np.array(
            [((i / 255.0) ** inv_gamma) * 255 for i in range(256)]
        ).astype("uint8")
        return cv2.LUT(image, table)

    @staticmethod
    def _enhance_contrast(image: np.ndarray) -> np.ndarray:
        """Normalize pixel range to use full 0-255 dynamic range."""
        min_val, max_val = image.min(), image.max()
        if max_val - min_val == 0:
            return image
        normalized = ((image - min_val) / (max_val - min_val) * 255).astype(np.uint8)
        return normalized

    @staticmethod
    def _normalize_brightness(
        image: np.ndarray, target_mean: float = 128.0
    ) -> np.ndarray:
        """Normalize image brightness to a target mean pixel value."""
        current_mean = np.mean(image).astype(float)
        if current_mean == 0:
            return image
        scale = target_mean / current_mean
        normalized = np.clip(image * scale, 0, 255).astype(np.uint8)
        return normalized

    def _imagenet_normalize(self, image: np.ndarray) -> np.ndarray:
        """
        Normalize with ImageNet statistics for transfer learning models.
        Input: uint8 RGB image (H, W, 3)
        Output: float32 normalized array (H, W, 3)
        """
        img_float = image.astype(np.float32) / 255.0
        normalized = (img_float - self.IMAGENET_MEAN) / self.IMAGENET_STD
        return normalized.astype(np.float32)

    def save_pipeline_visualization(
        self,
        processed: Dict[str, Any],
        output_dir: str,
        filename_prefix: str = "pipeline",
    ) -> str:
        """
        Save a visual comparison of all preprocessing stages.
        Returns the path to the saved visualization image.
        """
        Path(output_dir).mkdir(parents=True, exist_ok=True)

        stages = [
            ("Original", processed.get("original_resized")),
            ("Grayscale", processed.get("grayscale")),
            ("CLAHE", processed.get("clahe_applied")),
            ("Gamma", processed.get("gamma_corrected")),
            ("Final", processed.get("resized")),
        ]

        # Create a horizontal strip of the stages
        images = []
        for name, img in stages:
            if img is None:
                continue
            # Ensure all images are the same size and 3-channel
            if len(img.shape) == 2:
                img = cv2.cvtColor(img, cv2.COLOR_GRAY2BGR)
            resized = cv2.resize(img, (150, 150))
            # Add label
            cv2.putText(
                resized, name, (5, 15),
                cv2.FONT_HERSHEY_SIMPLEX, 0.4, (0, 255, 0), 1
            )
            images.append(resized)

        if images:
            strip = np.hstack(images)
            out_path = str(Path(output_dir) / f"{filename_prefix}_pipeline.jpg")
            cv2.imwrite(out_path, strip)
            logger.info(f"💾 Pipeline visualization saved: {out_path}")
            return out_path
        return ""

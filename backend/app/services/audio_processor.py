"""
Audio Processing Service
Loads, preprocesses, and augments audio files for feature extraction.

Preprocessing Pipeline (Paper Section IV-B-2):
  1. Load audio (supports wav, mp3, ogg, flac, m4a)
  2. Trim silence (top_db=20)
  3. Normalize amplitude
  4. Noise reduction (stationary noise)
  5. Pre-emphasis filter: y[n] = x[n] - α·x[n-1], α=0.97
  6. Hamming windowing for frame-level analysis
"""

import numpy as np
import librosa
import soundfile as sf
import noisereduce as nr
from pathlib import Path
from loguru import logger
from app.core.config import settings


class AudioProcessor:
    """Handles all audio loading, normalization and preprocessing."""

    def __init__(self):
        self.sr = settings.AUDIO_SAMPLE_RATE
        self.max_duration = settings.MAX_AUDIO_DURATION_SECONDS
        self.pre_emphasis_coeff = 0.97  # Standard pre-emphasis coefficient

    def load_and_preprocess(self, path: str) -> dict:
        """
        Load audio file and return fully preprocessed signal dict.

        Pipeline:
          1. Load with librosa (handles mp3, wav, ogg, flac)
          2. Trim silence
          3. Normalize amplitude to [-1, 1]
          4. Apply noise reduction
          5. Apply pre-emphasis filter
        """
        logger.debug(f"Loading audio: {path}")

        # Step 1: Load with librosa (handles multiple formats)
        y, sr = librosa.load(path, sr=self.sr, mono=True, duration=self.max_duration)
        original = y.copy()

        # Step 2: Trim silence from both ends
        y, trim_indices = librosa.effects.trim(y, top_db=20)

        # Step 3: Normalize amplitude to [-1, 1]
        y = librosa.util.normalize(y)

        # Step 4: Noise reduction (stationary noise model)
        y_denoised = nr.reduce_noise(
            y=y, sr=sr, stationary=True, prop_decrease=0.75
        )

        # Step 5: Pre-emphasis filter — boosts high frequencies to balance spectrum
        # y_pre[n] = y[n] - α · y[n-1]
        y_preemph = self._apply_pre_emphasis(y_denoised)

        duration = librosa.get_duration(y=y_preemph, sr=sr)
        logger.info(f"Audio loaded: {duration:.2f}s @ {sr}Hz | Pre-emphasis applied")

        return {
            "signal": y_preemph,
            "signal_denoised": y_denoised,
            "original": original,
            "sr": sr,
            "duration": duration,
            "path": path,
            "num_samples": len(y_preemph),
        }

    def _apply_pre_emphasis(self, y: np.ndarray) -> np.ndarray:
        """
        Apply pre-emphasis filter to boost high-frequency components.
        Formula: y_pre[n] = y[n] - α · y[n-1]
        This compensates for the natural roll-off in speech signals.
        """
        return np.append(y[0], y[1:] - self.pre_emphasis_coeff * y[:-1])

    def get_spectrogram(self, audio_data: dict) -> np.ndarray:
        """Compute mel spectrogram (128 mel bands, fmax=8000Hz)."""
        y = audio_data["signal"]
        sr = audio_data["sr"]
        mel = librosa.feature.melspectrogram(y=y, sr=sr, n_mels=128, fmax=8000)
        mel_db = librosa.power_to_db(mel, ref=np.max)
        return mel_db

    def get_mfcc(self, audio_data: dict, n_mfcc: int = 13) -> np.ndarray:
        """Extract MFCC features (default 13 coefficients per the paper)."""
        y = audio_data["signal"]
        sr = audio_data["sr"]
        mfcc = librosa.feature.mfcc(y=y, sr=sr, n_mfcc=n_mfcc)
        return mfcc

    def split_frames(
        self,
        audio_data: dict,
        frame_length: float = 0.025,
        hop_length: float = 0.010,
        window: str = "hamming",
    ) -> np.ndarray:
        """
        Split audio into overlapping frames with Hamming windowing.

        Args:
            audio_data: Preprocessed audio dict
            frame_length: Frame length in seconds (25ms default)
            hop_length: Hop length in seconds (10ms default)
            window: Window function (hamming default)

        Returns:
            Windowed frames array (n_frames x frame_len)
        """
        y = audio_data["signal"]
        sr = audio_data["sr"]
        frame_len = int(frame_length * sr)
        hop = int(hop_length * sr)

        # Frame the signal
        frames = librosa.util.frame(y, frame_length=frame_len, hop_length=hop)

        # Apply Hamming window to each frame
        if window == "hamming":
            win = np.hamming(frame_len)
        elif window == "hann":
            win = np.hanning(frame_len)
        else:
            win = np.ones(frame_len)

        windowed_frames = frames.T * win
        return windowed_frames

    def get_pitch_contour(self, audio_data: dict) -> dict:
        """
        Extract fundamental frequency (F0) contour using pYIN algorithm.
        Returns F0 statistics needed for jitter/shimmer calculations.
        """
        y = audio_data["signal"]
        sr = audio_data["sr"]

        f0, voiced_flag, voiced_probs = librosa.pyin(
            y, fmin=50, fmax=500, sr=sr
        )

        # Filter to voiced segments only
        f0_voiced = f0[voiced_flag] if voiced_flag is not None else np.array([])

        return {
            "f0": f0,
            "f0_voiced": f0_voiced,
            "voiced_flag": voiced_flag,
            "voiced_probs": voiced_probs,
            "f0_mean": float(np.nanmean(f0_voiced)) if len(f0_voiced) > 0 else 0.0,
            "f0_std": float(np.nanstd(f0_voiced)) if len(f0_voiced) > 0 else 0.0,
            "f0_min": float(np.nanmin(f0_voiced)) if len(f0_voiced) > 0 else 0.0,
            "f0_max": float(np.nanmax(f0_voiced)) if len(f0_voiced) > 0 else 0.0,
        }

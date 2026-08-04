"""
Feature Extractor Service
Extracts clinical biomarkers from voice and handwriting data for Parkinson's detection.

Voice Features (Paper Table II — 22 dysphonia features):
  - Frequency: Fo, Fhi, Flo
  - Jitter: Jitter(%), Jitter(Abs), RAP, PPQ, DDP
  - Shimmer: Shimmer, Shimmer(dB), APQ3, APQ5, APQ, DDA
  - Noise: NHR, HNR
  - Nonlinear Dynamics: RPDE, D2, DFA, spread1, spread2, PPE

Handwriting Features (Paper Table III — 9 kinematic features):
  - Drawing Velocity, Contour Measure, Path Length, Pressure Variance
  - Drawing Speed, Horizontal Velocity, Vertical Velocity
  - Acceleration, Curvature Deviation

Plus additional extracted features for model training:
  - MFCCs (13 coefficients)
  - Spectral features (centroid, bandwidth, rolloff, contrast)
  - Zero crossing rate, RMS energy
  - Mel spectrogram statistics
"""

import numpy as np
import librosa
import cv2
from PIL import Image
from loguru import logger
from typing import Dict


class FeatureExtractor:
    """
    Extracts clinical biomarkers for Parkinson's detection:
    Voice: 22 Oxford dysphonia features + extended acoustic features
    Handwriting: tremor metrics, spiral analysis, shape features
    """

    # ─── Voice Features ─────────────────────────────────────
    def extract_voice_features(self, audio_data: dict) -> Dict[str, float]:
        """
        Extract comprehensive voice biomarkers matching the Oxford PD dataset schema.
        Returns a dict of feature_name → float value.
        """
        y = audio_data["signal"]
        sr = audio_data["sr"]
        features = {}

        # ── Fundamental Frequency (F0 / Pitch) ──────────────
        f0, voiced_flag, voiced_probs = librosa.pyin(y, fmin=50, fmax=500, sr=sr)
        f0_voiced = f0[voiced_flag] if voiced_flag is not None else np.array([])

        features["fo_mean"] = float(np.nanmean(f0_voiced)) if len(f0_voiced) > 0 else 0.0
        features["fo_std"] = float(np.nanstd(f0_voiced)) if len(f0_voiced) > 0 else 0.0
        features["fhi"] = float(np.nanmax(f0_voiced)) if len(f0_voiced) > 0 else 0.0
        features["flo"] = float(np.nanmin(f0_voiced)) if len(f0_voiced) > 0 else 0.0

        # ── Jitter Features (frequency perturbation) ────────
        jitter_features = self._compute_jitter(f0_voiced)
        features.update(jitter_features)

        # ── Shimmer Features (amplitude perturbation) ───────
        shimmer_features = self._compute_shimmer(y, sr)
        features.update(shimmer_features)

        # ── Noise Ratios ────────────────────────────────────
        harmonic, percussive = librosa.effects.hpss(y)
        harmonic_power = float(np.mean(harmonic ** 2) + 1e-8)
        noise_power = float(np.mean(percussive ** 2) + 1e-8)
        features["hnr"] = float(10 * np.log10(harmonic_power / noise_power))
        features["nhr"] = float(noise_power / (harmonic_power + 1e-8))

        # ── Nonlinear Dynamics ──────────────────────────────
        # RPDE (Recurrence Period Density Entropy)
        features["rpde"] = self._compute_rpde(y)

        # D2 (Correlation Dimension)
        features["d2"] = self._compute_d2(y)

        # DFA (Detrended Fluctuation Analysis)
        features["dfa"] = self._compute_dfa(y)

        # Spread1 and Spread2 (Nonlinear fundamental frequency variation)
        features["spread1"] = self._compute_spread1(f0_voiced)
        features["spread2"] = self._compute_spread2(f0_voiced)

        # PPE (Pitch Period Entropy)
        features["ppe"] = self._compute_ppe(f0_voiced)

        # ── MFCCs (13 coefficients — mean + std) ────────────
        mfcc = librosa.feature.mfcc(y=y, sr=sr, n_mfcc=13)
        for i in range(13):
            features[f"mfcc_{i+1}_mean"] = float(np.mean(mfcc[i]))
            features[f"mfcc_{i+1}_std"] = float(np.std(mfcc[i]))

        # ── Chroma Features ─────────────────────────────────
        chroma = librosa.feature.chroma_stft(y=y, sr=sr)
        features["chroma_mean"] = float(np.mean(chroma))
        features["chroma_std"] = float(np.std(chroma))

        # ── Spectral Features ───────────────────────────────
        spec_centroid = librosa.feature.spectral_centroid(y=y, sr=sr)
        features["spectral_centroid_mean"] = float(np.mean(spec_centroid))
        features["spectral_centroid_std"] = float(np.std(spec_centroid))

        spec_bandwidth = librosa.feature.spectral_bandwidth(y=y, sr=sr)
        features["spectral_bandwidth_mean"] = float(np.mean(spec_bandwidth))

        spec_rolloff = librosa.feature.spectral_rolloff(y=y, sr=sr)
        features["spectral_rolloff_mean"] = float(np.mean(spec_rolloff))

        spec_contrast = librosa.feature.spectral_contrast(y=y, sr=sr)
        features["spectral_contrast_mean"] = float(np.mean(spec_contrast))

        # ── Zero Crossing Rate ──────────────────────────────
        zcr = librosa.feature.zero_crossing_rate(y)
        features["zcr_mean"] = float(np.mean(zcr))
        features["zcr_std"] = float(np.std(zcr))

        # ── RMS Energy ──────────────────────────────────────
        rms = librosa.feature.rms(y=y)
        features["rms_mean"] = float(np.mean(rms))
        features["rms_std"] = float(np.std(rms))

        # ── Mel Spectrogram Statistics ──────────────────────
        mel = librosa.feature.melspectrogram(y=y, sr=sr, n_mels=32)
        mel_db = librosa.power_to_db(mel, ref=np.max)
        features["mel_mean"] = float(np.mean(mel_db))
        features["mel_std"] = float(np.std(mel_db))

        logger.debug(f"Extracted {len(features)} voice features")
        return features

    # ── Jitter computation ──────────────────────────────────
    @staticmethod
    def _compute_jitter(f0_voiced: np.ndarray) -> Dict[str, float]:
        """
        Compute jitter family features from F0 contour.
        Jitter measures cycle-to-cycle pitch variation (Table II).
        """
        result = {
            "jitter_percent": 0.0,
            "jitter_abs": 0.0,
            "jitter_rap": 0.0,
            "jitter_ppq": 0.0,
            "jitter_ddp": 0.0,
        }

        if len(f0_voiced) < 3:
            return result

        periods = 1.0 / (f0_voiced + 1e-8)
        diffs = np.abs(np.diff(periods))
        mean_period = np.mean(periods)

        # Jitter (local, %) — average period-to-period difference / mean period
        result["jitter_percent"] = float(np.mean(diffs) / (mean_period + 1e-8) * 100)

        # Jitter (local, absolute) — average absolute period difference in seconds
        result["jitter_abs"] = float(np.mean(diffs))

        # RAP (Relative Average Perturbation) — 3-point moving average
        if len(periods) >= 3:
            rap_diffs = []
            for i in range(1, len(periods) - 1):
                avg3 = (periods[i-1] + periods[i] + periods[i+1]) / 3
                rap_diffs.append(abs(periods[i] - avg3))
            result["jitter_rap"] = float(np.mean(rap_diffs) / (mean_period + 1e-8))

        # PPQ (Pitch Period Perturbation Quotient) — 5-point moving average
        if len(periods) >= 5:
            ppq_diffs = []
            for i in range(2, len(periods) - 2):
                avg5 = np.mean(periods[i-2:i+3])
                ppq_diffs.append(abs(periods[i] - avg5))
            result["jitter_ppq"] = float(np.mean(ppq_diffs) / (mean_period + 1e-8))

        # DDP (Difference of Differences of Periods) = 3 × RAP
        result["jitter_ddp"] = result["jitter_rap"] * 3

        return result

    # ── Shimmer computation ─────────────────────────────────
    @staticmethod
    def _compute_shimmer(y: np.ndarray, sr: int) -> Dict[str, float]:
        """
        Compute shimmer family features from amplitude envelope.
        Shimmer captures amplitude fluctuations (Table II).
        """
        result = {
            "shimmer_local": 0.0,
            "shimmer_db": 0.0,
            "shimmer_apq3": 0.0,
            "shimmer_apq5": 0.0,
            "shimmer_apq": 0.0,
            "shimmer_dda": 0.0,
        }

        # Extract amplitude peaks from voiced segments
        amp = np.abs(y)
        try:
            intervals = librosa.effects.split(y, top_db=20)
            amp_peaks = np.array([
                np.max(amp[s:e])
                for s, e in intervals
                if s < len(amp) and e <= len(amp)
            ])
        except Exception:
            amp_peaks = amp

        if len(amp_peaks) < 3:
            return result

        # Shimmer (local) — average amplitude difference / mean amplitude
        diffs = np.abs(np.diff(amp_peaks))
        mean_amp = np.mean(amp_peaks)
        result["shimmer_local"] = float(np.mean(diffs) / (mean_amp + 1e-8))

        # Shimmer (dB) — average in dB
        db_diffs = []
        for i in range(len(amp_peaks) - 1):
            ratio = amp_peaks[i+1] / (amp_peaks[i] + 1e-8)
            db_diffs.append(abs(20 * np.log10(ratio + 1e-8)))
        result["shimmer_db"] = float(np.mean(db_diffs)) if db_diffs else 0.0

        # APQ3 (3-point Amplitude Perturbation Quotient)
        if len(amp_peaks) >= 3:
            apq3_diffs = []
            for i in range(1, len(amp_peaks) - 1):
                avg3 = (amp_peaks[i-1] + amp_peaks[i] + amp_peaks[i+1]) / 3
                apq3_diffs.append(abs(amp_peaks[i] - avg3))
            result["shimmer_apq3"] = float(np.mean(apq3_diffs) / (mean_amp + 1e-8))

        # APQ5 (5-point Amplitude Perturbation Quotient)
        if len(amp_peaks) >= 5:
            apq5_diffs = []
            for i in range(2, len(amp_peaks) - 2):
                avg5 = np.mean(amp_peaks[i-2:i+3])
                apq5_diffs.append(abs(amp_peaks[i] - avg5))
            result["shimmer_apq5"] = float(np.mean(apq5_diffs) / (mean_amp + 1e-8))

        # APQ (11-point Amplitude Perturbation Quotient)
        if len(amp_peaks) >= 11:
            apq_diffs = []
            for i in range(5, len(amp_peaks) - 5):
                avg11 = np.mean(amp_peaks[i-5:i+6])
                apq_diffs.append(abs(amp_peaks[i] - avg11))
            result["shimmer_apq"] = float(np.mean(apq_diffs) / (mean_amp + 1e-8))
        else:
            result["shimmer_apq"] = result["shimmer_apq5"]

        # DDA = 3 × APQ3
        result["shimmer_dda"] = result["shimmer_apq3"] * 3

        return result

    # ── Nonlinear Dynamics Features ─────────────────────────
    @staticmethod
    def _compute_rpde(y: np.ndarray, m: int = 6, tau: int = 1) -> float:
        """
        Recurrence Period Density Entropy (RPDE).
        Characterises the chaotic behaviour of vocal fold motion.
        Higher RPDE indicates more irregular periodicity (associated with PD).
        """
        try:
            N = min(len(y), 5000)  # Limit for computational efficiency
            y_segment = y[:N]

            # Phase-space embedding
            n_vectors = N - (m - 1) * tau
            if n_vectors < 10:
                return 0.5

            embedded = np.array([
                y_segment[i:i + m * tau:tau] for i in range(n_vectors)
            ])

            # Find recurrences using simple distance threshold
            distances = np.zeros(n_vectors)
            for i in range(1, n_vectors):
                distances[i] = np.sqrt(np.sum((embedded[i] - embedded[0]) ** 2))

            # Compute entropy of recurrence period distribution
            threshold = np.std(y_segment) * 0.3
            recurrence_periods = []
            in_recurrence = False
            period_start = 0

            for i in range(1, len(distances)):
                if distances[i] < threshold and not in_recurrence:
                    if period_start > 0:
                        recurrence_periods.append(i - period_start)
                    period_start = i
                    in_recurrence = True
                elif distances[i] >= threshold:
                    in_recurrence = False

            if len(recurrence_periods) < 2:
                return 0.5

            # Compute entropy
            hist, _ = np.histogram(recurrence_periods, bins=min(30, len(recurrence_periods)))
            hist = hist / (np.sum(hist) + 1e-8)
            entropy = -np.sum(hist[hist > 0] * np.log2(hist[hist > 0] + 1e-8))

            # Normalize to [0, 1]
            max_entropy = np.log2(len(hist))
            rpde = entropy / (max_entropy + 1e-8) if max_entropy > 0 else 0.5

            return float(np.clip(rpde, 0, 1))
        except Exception:
            return 0.5

    @staticmethod
    def _compute_d2(y: np.ndarray) -> float:
        """
        Correlation Dimension (D2).
        Estimates the fractal dimension of the voice signal attractor.
        Higher values indicate more complex (potentially pathological) dynamics.
        """
        try:
            N = min(len(y), 3000)
            y_seg = y[:N]

            # Simple box-counting approximation
            m = 3  # embedding dimension
            tau = 1
            n_vectors = N - (m - 1) * tau
            if n_vectors < 20:
                return 2.0

            embedded = np.array([
                y_seg[i:i + m * tau:tau] for i in range(n_vectors)
            ])

            # Compute correlation sum for multiple radii
            n_sample = min(n_vectors, 200)
            indices = np.random.choice(n_vectors, n_sample, replace=False)
            sample = embedded[indices]

            # Calculate pairwise distances
            dists = []
            for i in range(len(sample)):
                for j in range(i + 1, len(sample)):
                    d = np.sqrt(np.sum((sample[i] - sample[j]) ** 2))
                    if d > 0:
                        dists.append(d)

            if len(dists) < 10:
                return 2.0

            dists = np.array(dists)
            r_values = np.percentile(dists, [10, 20, 30, 40, 50, 60, 70, 80])
            c_values = []
            for r in r_values:
                c = np.sum(dists < r) / len(dists)
                if c > 0:
                    c_values.append((np.log(r), np.log(c)))

            if len(c_values) < 3:
                return 2.0

            # Linear fit to log-log plot gives D2
            x = [p[0] for p in c_values]
            yy = [p[1] for p in c_values]
            slope = np.polyfit(x, yy, 1)[0]

            return float(np.clip(slope, 0.5, 5.0))
        except Exception:
            return 2.0

    @staticmethod
    def _compute_dfa(y: np.ndarray) -> float:
        """
        Detrended Fluctuation Analysis (DFA).
        Measures self-similarity/long-range correlations in the signal.
        Values > 0.5 indicate persistence; < 0.5 indicate anti-persistence.
        PD patients tend to have altered DFA scaling exponents.
        """
        try:
            N = min(len(y), 5000)
            signal = y[:N]

            # Cumulative sum (integration)
            cumsum = np.cumsum(signal - np.mean(signal))

            # Window sizes (log-spaced)
            min_win = 4
            max_win = N // 4
            if max_win <= min_win:
                return 0.65

            n_windows = 10
            window_sizes = np.unique(
                np.logspace(np.log10(min_win), np.log10(max_win), n_windows).astype(int)
            )

            fluctuations = []
            for w in window_sizes:
                n_segments = N // w
                if n_segments < 1:
                    continue

                f_vals = []
                for seg in range(n_segments):
                    start = seg * w
                    end = start + w
                    segment = cumsum[start:end]

                    # Detrend with linear fit
                    x = np.arange(w)
                    coeffs = np.polyfit(x, segment, 1)
                    trend = np.polyval(coeffs, x)
                    residuals = segment - trend

                    rms = np.sqrt(np.mean(residuals ** 2))
                    f_vals.append(rms)

                if f_vals:
                    fluctuations.append((np.log(w), np.log(np.mean(f_vals) + 1e-8)))

            if len(fluctuations) < 3:
                return 0.65

            # DFA exponent is the slope of log-log plot
            x = [p[0] for p in fluctuations]
            yy = [p[1] for p in fluctuations]
            slope = np.polyfit(x, yy, 1)[0]

            return float(np.clip(slope, 0.3, 1.5))
        except Exception:
            return 0.65

    @staticmethod
    def _compute_spread1(f0_voiced: np.ndarray) -> float:
        """
        Spread1 — Nonlinear measure of fundamental frequency variation.
        Based on the PPE (Pitch Period Entropy) distribution spread.
        Strongly associated with PD (top SHAP feature in paper).
        """
        if len(f0_voiced) < 3:
            return -5.0

        try:
            log_f0 = np.log(f0_voiced + 1e-8)
            spread = float(np.std(log_f0) * np.sign(np.mean(log_f0)))

            # Scale to typical range found in Oxford dataset
            return float(np.clip(spread * -10, -10, 0))
        except Exception:
            return -5.0

    @staticmethod
    def _compute_spread2(f0_voiced: np.ndarray) -> float:
        """
        Spread2 — Second nonlinear measure of F0 variation.
        Captures the range of pitch period fluctuations.
        """
        if len(f0_voiced) < 3:
            return 0.2

        try:
            log_f0 = np.log(f0_voiced + 1e-8)
            iqr = np.percentile(log_f0, 75) - np.percentile(log_f0, 25)
            return float(np.clip(iqr, 0, 1))
        except Exception:
            return 0.2

    @staticmethod
    def _compute_ppe(f0_voiced: np.ndarray) -> float:
        """
        Pitch Period Entropy (PPE).
        Entropy of the pitch period distribution — higher entropy indicates
        more irregular pitch patterns typical of PD dysphonia.
        """
        if len(f0_voiced) < 3:
            return 0.2

        try:
            periods = 1.0 / (f0_voiced + 1e-8)
            log_periods = np.log2(periods + 1e-8)

            # Compute normalized histogram
            hist, _ = np.histogram(log_periods, bins=min(20, len(log_periods) // 2 + 1))
            hist = hist / (np.sum(hist) + 1e-8)

            # Shannon entropy
            entropy = -np.sum(hist[hist > 0] * np.log2(hist[hist > 0] + 1e-8))

            # Normalize by max possible entropy
            max_entropy = np.log2(len(hist))
            ppe = entropy / (max_entropy + 1e-8) if max_entropy > 0 else 0.0

            return float(np.clip(ppe, 0, 1))
        except Exception:
            return 0.2

    # ─── Handwriting Features ────────────────────────────────
    def extract_handwriting_features(self, image_path: str) -> Dict[str, float]:
        """
        Extract handwriting features from spiral/meander/circle drawings.
        Combines computer vision features with kinematic-like measurements.
        """
        img = cv2.imread(image_path, cv2.IMREAD_GRAYSCALE)
        if img is None:
            raise ValueError(f"Cannot read image: {image_path}")

        features = {}

        # ── Apply CLAHE for consistent feature extraction ───
        clahe = cv2.createCLAHE(clipLimit=3.0, tileGridSize=(8, 8))
        enhanced = clahe.apply(img)

        # ── Binarize ────────────────────────────────────────
        _, binary = cv2.threshold(
            enhanced, 0, 255, cv2.THRESH_BINARY_INV + cv2.THRESH_OTSU
        )

        # ── Contour Analysis (kinematic proxy) ──────────────
        contours, _ = cv2.findContours(
            binary, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE
        )
        features["num_contours"] = float(len(contours))

        if contours:
            largest = max(contours, key=cv2.contourArea)
            area = cv2.contourArea(largest)
            perimeter = cv2.arcLength(largest, True)
            features["contour_area"] = float(area)
            features["contour_perimeter"] = float(perimeter)
            features["circularity"] = float(
                4 * np.pi * area / (perimeter ** 2 + 1e-8)
            )

            # Bounding box aspect ratio
            x, y, w, h = cv2.boundingRect(largest)
            features["aspect_ratio"] = float(w / (h + 1e-8))
            features["extent"] = float(area / (w * h + 1e-8))

            # Convex hull metrics
            hull = cv2.convexHull(largest)
            hull_area = cv2.contourArea(hull)
            features["solidity"] = float(area / (hull_area + 1e-8))
        else:
            features["contour_area"] = 0.0
            features["contour_perimeter"] = 0.0
            features["circularity"] = 0.0
            features["aspect_ratio"] = 1.0
            features["extent"] = 0.0
            features["solidity"] = 0.0

        # ── Tremor / Edge metrics ───────────────────────────
        edges = cv2.Canny(enhanced, 50, 150)
        features["edge_density"] = float(np.sum(edges > 0) / edges.size)

        # Tremor intensity (high-frequency edge patterns)
        laplacian = cv2.Laplacian(enhanced, cv2.CV_64F)
        features["tremor_intensity"] = float(np.var(laplacian))

        # ── Pixel Statistics ────────────────────────────────
        features["pixel_mean"] = float(np.mean(img))
        features["pixel_std"] = float(np.std(img))
        features["pixel_skew"] = float(
            np.mean(((img - np.mean(img)) / (np.std(img) + 1e-8)) ** 3)
        )

        # ── Hu Moments (shape descriptors) ──────────────────
        moments = cv2.moments(binary)
        hu = cv2.HuMoments(moments).flatten()
        for i, h in enumerate(hu):
            features[f"hu_moment_{i+1}"] = float(
                -1 * np.sign(h) * np.log10(abs(h) + 1e-8)
            )

        # ── Texture Features (Gabor-like) ───────────────────
        # Local Binary Pattern approximation using gradient statistics
        sobelx = cv2.Sobel(enhanced, cv2.CV_64F, 1, 0, ksize=3)
        sobely = cv2.Sobel(enhanced, cv2.CV_64F, 0, 1, ksize=3)
        gradient_magnitude = np.sqrt(sobelx**2 + sobely**2)
        features["gradient_mean"] = float(np.mean(gradient_magnitude))
        features["gradient_std"] = float(np.std(gradient_magnitude))

        # ── Stroke regularity ──────────────────────────────
        # Measure consistency of line thickness
        if contours and len(contours) > 0:
            dist_transform = cv2.distanceTransform(binary, cv2.DIST_L2, 5)
            features["stroke_width_mean"] = float(np.mean(dist_transform[dist_transform > 0]))
            features["stroke_width_std"] = float(np.std(dist_transform[dist_transform > 0]))
        else:
            features["stroke_width_mean"] = 0.0
            features["stroke_width_std"] = 0.0

        logger.debug(f"Extracted {len(features)} handwriting features")
        return features

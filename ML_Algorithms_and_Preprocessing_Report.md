# 🧠 Parkinson's Disease Detection — Complete ML & Systems Engineering Report

This report documents the design, implementation, and benchmarks of the Parkinson's Disease (PD) detection system. The platform analyses two diagnostic modalities — **Acoustic Vocal Biomarkers** and **Kinetic Handwriting Drawings** — using classical Machine Learning ensembles and deep neural networks integrated with a FastAPI backend and a Next.js user interface.

---

## 🗺️ System Architecture Overview

```
                      +------------------------------------------+
                      |             Next.js Frontend             |
                      |   (Dashboard, Predict Hub, Reports UI)   |
                      +--------------------+---------------------+
                                           |
                                           | HTTP Requests
                                           v
                      +------------------------------------------+
                      |             FastAPI Backend              |
                      |  (Endpoints, Auth, Inference, SQL DB)    |
                      +-------+--------------------------+-------+
                              |                          |
                              | DB Queries               | Inference Execution
                              v                          v
                     +-----------------+        +------------------+
                     |  SQLite DB /    |        | FeatureExtractor |
                     |  SQLAlchemy ORM |        | (Librosa & CV2)  |
                     +-----------------+        +--------+---------+
                                                         |
                                                         | Processed Features
                                                         v
                                                +------------------+
                                                |  Model Registry  |
                                                | (ML/DL Ensembles)|
                                                +------------------+
```

The system implements end-to-end processing: raw user audio uploads or handwriting images are sent to FastAPI endpoints, preprocessed and converted into numerical feature vectors by the `FeatureExtractor`, evaluated across active model suites, and persistent predictions are saved to the database.

---

## 📂 Dataset Specifications

| Modality | Source/Dataset | Size | Target Column | Key Features |
|---|---|---|---|---|
| **Voice** | UCI `parkinsons.data` | 195 samples | `status` (1 = PD, 0 = Healthy) | 22 vocal parameters (F0, Jitter, Shimmer, HNR, NHR, DFA, PPE, spread) |
| **Handwriting (Tabular)** | HandPD (`Spiral_HandPD.csv`, `Meander_HandPD.csv`) | Combined cohorts | `class` (Mapped: 1 = PD, 2 = Healthy) | 9 diagnostic features (`f1` to `f9` representing contour, speed, pressure) |
| **Handwriting (Images)** | HandPD Image Folders | Raw image files | Implicit directory label | Draw folders (`SpiralPatients/`, `SpiralControl/`, `MeanderPatients/`, `MeanderControl/`) |

---

## 🔄 Preprocessing & Ingestion Pipelines

### 1. Data Path Self-Healing
The `DataProcessor` class manages path validation. If structured directories under `./datasets/` are missing during deployment, self-healing copies raw datasets from root directories (`/Voice/`, `/HandPD/`) into the workspace to ensure runtime stability.

### 2. Loading Modality Handlers
- **Voice**: Reads the UCI CSV file, drops the patient identifier column `name`, isolates target `status` (`y`), and outputs the 22 feature columns (`X`).
- **Handwriting**: Loads the Spiral and Meander datasets. In the training notebooks, it skips the metadata header row, maps column names (`_index`, `_patient_id`, `class`, and `f1`–`f9`), transforms `class == 1` to target label `1` (Parkinson's) and `class == 2` to label `0` (Healthy), and concatenates both datasets. The API backend loader dynamically scans and retains numeric columns only.

### 3. Class Imbalance Resolution
Because the voice dataset exhibits a higher proportion of Parkinson's cases than healthy controls, the training pipeline leverages three oversampling algorithms:
- **SMOTE** *(Synthetic Minority Over-sampling Technique)*: Generates synthetic instances along line segments joining k-nearest minority neighbors.
- **BorderlineSMOTE**: Identifies minority samples near decision boundaries and applies selective oversampling.
- **ADASYN** *(Adaptive Synthetic Sampling)*: Generates synthetic data based on density distributions, focusing on harder-to-learn minority regions.

*SMOTE is applied as the default balancing method for voice classification.*

### 4. Dimensionality Reduction & Scaling
- **Feature Scaling**: Uses `StandardScaler` fitted exclusively on train sets and applied to test sets to avoid data leakage.
- **Feature Selection**: Implements statistical filters including **Mutual Information (mutual_info)**, **Chi-Square (chi2)**, **ANOVA (anova)**, **Recursive Feature Elimination (rfe)**, and **LASSO regularization (lasso)**. Features are selected up to `min(k, n_features)`. For the 22-feature voice dataset, all 22 features are selected.
- **Visualization**: `PCA` and `t-SNE` (perplexity adjusted to dataset size) reduce dimensions to 2D coordinates, exported as `outputs/voice_visuals_data.json` for frontend charting.

---

## 🎤 Biomarker Feature Extraction (Live Inference)

When raw assets are uploaded to the API, features are extracted dynamically:

### 1. Audio Processing Pipeline (Librosa)
The signal is loaded and analyzed to extract 50+ acoustic biomarkers:
- **Mel-Frequency Cepstral Coefficients (MFCCs)**: Mean and standard deviation of the first 13 coefficients (26 features total).
- **Chroma STFT**: Captures spectral energy distribution across pitch classes.
- **Spectral Metrics**: Centroid (mean/std), bandwidth (mean), roll-off (mean), and contrast (mean).
- **Zero Crossing Rate & RMS Energy**: Captures signal transients, breathiness, and energy amplitude.
- **Fundamental Frequency (F0/Pitch)**: Extracted via Pyin (`fmin=50Hz`, `fmax=500Hz`).
- **Jitter (Local)**: Frequency perturbation computed as cycle-to-cycle variation of F0.
- **Shimmer (Local)**: Amplitude perturbation computed as cycle-to-cycle variation of peak amplitudes.
- **Harmonics-to-Noise Ratio (HNR)**: Evaluates vocal quality using Harmonic-Percussive Source Separation (HPSS) power ratios.
- **Mel Spectrogram**: Mean and standard deviation of a 32-band Mel spectrogram (dB scale).

### 2. Handwriting Image Processing (CV2)
Images are transformed to extract 15 structural biomarkers:
- **Binarization**: Converted to grayscale and thresholded using Otsu's adaptive binarization.
- **Contour Analysis**: Counts individual contours and measures the largest contour's area, perimeter, and circularity ($4\pi \times \text{Area} / \text{Perimeter}^2$).
- **Tremor Proxy (Edges)**: Computes Canny edge density (thresholds: 50, 150) as a structural proxy for tremor severity.
- **Pixel Statistics**: Mean, standard deviation, and skewness of the image matrix.
- **Hu Moments**: Extracts 7 scale, rotation, and translation-invariant shape moments, log-transformed for numerical stability.

---

## 🤖 Classical Machine Learning Benchmarks

### Voice Modality — 13 Classifiers Evaluated
Classifiers were trained on balanced voice datasets using 5-Fold Stratified Cross-Validation. A Bayesian hyperparameter search (Optuna, 15 trials) was used to optimize the primary XGBoost estimator.

#### 📊 Performance Scores (Actual Training Matrix)

| Algorithm | CV Accuracy Mean | Test Accuracy | Precision | Recall | F1-Score | ROC-AUC |
|---|---|---|---|---|---|---|
| **Extra Trees** | 95.32% | 98.31% | 100.0% | 96.55% | 98.25% | 1.0000 |
| **XGBoost (Optuna-Tuned)** | 92.77% | 96.61% | 96.55% | 96.55% | 96.55% | 0.9954 |
| **Stacking Classifier** | 92.34% | 96.61% | 96.55% | 96.55% | 96.55% | 0.9954 |
| **Gradient Boosting** | 91.91% | 96.61% | 96.55% | 96.55% | 96.55% | 0.9943 |
| **LightGBM** | 93.62% | 96.61% | 96.55% | 96.55% | 96.55% | 0.9943 |
| **K-Nearest Neighbors** | 89.79% | 94.92% | 100.0% | 89.66% | 94.55% | 0.9971 |
| **Random Forest** | 92.34% | 93.22% | 96.30% | 89.66% | 92.86% | 0.9954 |
| **CatBoost** | 92.77% | 93.22% | 96.30% | 89.66% | 92.86% | 0.9954 |
| **Voting Classifier** | 92.77% | 93.22% | 96.30% | 89.66% | 92.86% | 0.9954 |
| **AdaBoost** | 90.21% | 94.92% | 96.43% | 93.10% | 94.74% | 0.9897 |
| **Support Vector Machine (SVC)** | 88.09% | 91.53% | 100.0% | 82.76% | 90.57% | 0.9759 |
| **Logistic Regression** | 81.70% | 83.05% | 85.19% | 79.31% | 82.14% | 0.9471 |
| **Decision Tree** | 88.94% | 91.53% | 96.15% | 86.21% | 90.91% | 0.9144 |

*Active deployed model: Optuna-tuned XGBoost saved as `models/voice_model_v1.pkl`.*

### Handwriting Modality — Tabular ML
- **XGBoost**: Trained on Spiral and Meander drawing datasets using tabular features.
- **Configuration**: `n_estimators=200`, `max_depth=5`, `learning_rate=0.1`.
- *Saved as `models/handwriting_model_v1.pkl`.*

---

## 🧬 Deep Learning Benchmarks

### 🎤 Voice Modality (PyTorch Sequence Models)
Models are trained for **40 epochs** with a batch size of **16** using the **Adam optimizer (learning rate = 0.001, weight decay = 1e-5)** and **Binary Cross-Entropy Loss**.

#### 📊 PyTorch Voice DL Metrics

| Architecture | Model Topology | Final Validation Accuracy | Saved Artifact |
|---|---|---|---|
| **FNN (Feed Forward)** | Linear(128) -> ReLU -> Dropout(0.3) -> Linear(64) -> ReLU -> Dropout(0.2) -> Linear(1) | **94.92%** | `voice_dl_fnn_v1.pth` |
| **CNN (1D)** | Conv1D(32) -> MaxPool -> Conv1D(64) -> AdaptiveAvgPool(4) -> FC(64) | **94.92%** | `voice_dl_cnn_v1.pth` |
| **CNN-LSTM** | Conv1D(32) -> MaxPool -> LSTM(hidden=64) -> Linear(1) | **91.53%** | `voice_dl_cnn_lstm_v1.pth` |
| **LSTM** | 2-Layer LSTM (hidden=64, dropout=0.2) -> FC(32) -> FC(1) | **81.36%** | `voice_dl_lstm_v1.pth` |
| **Transformer** | Linear Embedding(64) -> Transformer Encoder (4 heads, 2 layers) -> AvgPool -> Linear(1) | **76.27%** | `voice_dl_transformer_v1.pth` |

*All voice PyTorch models are compiled and exported as ONNX runtimes.*

### ✍️ Handwriting Modality (PyTorch Image Models)
Models are trained for **3 epochs** with a batch size of **8** using the **Adam optimizer (learning rate = 0.0002, weight decay = 1e-5)**. Input images are resized to $128 \times 128$ and normalized using ImageNet statistics.

- **Custom CNN**: Conv2D channels (3 -> 32 -> 64 -> 128) followed by Batch Normalization, Max Pooling, and an Adaptive Average Pool head feeding into a Dropout (0.4) classifier. *(ONNX exported)*
- **ResNet50 / MobileNetV2 / EfficientNet-B0 / Vision Transformer (ViT-B/16)**: Pretrained networks adapted for binary classification by replacing the final linear layers.

---

## 🏗️ FastAPI Backend Services

The backend system is structured around FastAPI routers, SQLAlchemy database connections, and model-serving services.

### 1. Database Schema Mappings
- **Patient**: Stores patient demographic profiles, contact details, and clinical notes. Maps a one-to-many relationship to predictions.
- **Prediction**: Tracks inference transactions. Stores modality type (`voice`, `handwriting`, `ensemble`), predicted string outcome (`Healthy` or `Parkinson's Detected`), probabilities, confidence metrics, risk boundaries (`Low`, `Medium`, `High`), model versions, runtimes, and JSON payloads for features and SHAP values.
- **User**: Implements authentication tables storing hashed credentials and user system roles (`doctor`, `researcher`, `admin`).

### 2. Multi-Model Serving Execution
The `MultiTechniqueService` manages model loading and evaluation.
- **Model Cache**: Models are loaded and cached in memory.
- **Execution Fallbacks**: If models are missing, the service falls back to a stub model. The stub generates realistic probabilities using a uniform random distribution between 0.4 and 0.8.
- **Routing Rules**: Classical models are run via scikit-learn's `predict_proba`. PyTorch models are cached and parsed using state dictionary weights.

### 3. API Routing Endpoints
- `GET /api/v1/predict/techniques`: Lists all available algorithms by modality.
- `POST /api/v1/predict/voice/all-techniques`: Computes predictions across 18 voice techniques.
- `POST /api/v1/predict/handwriting/all-techniques`: Computes predictions across 8 handwriting techniques.
- `GET /api/v1/report/generate/{prediction_id}`: Retrieves patient prediction details, SHAP values, and GradCAM paths, formatting them for medical PDF prints.

---

## 🎨 Next.js Frontend Integration

The user interface is built on Next.js, featuring an interactive dashboard:

```
                            / (Home Screen)
                                  |
                                  v
                          /predict (Hub)
           +----------------------+----------------------+
           |                                             |
           v                                             v
/predict/voice/all-techniques          /predict/handwriting/all-techniques
(18 models execution UI)               (8 models execution UI)
```

### 1. Navigation Flow
The interface features a centralized Prediction Hub (`/predict`), allowing users to choose between modalities. It supports uploading file packages and displays real-time execution states with loading animations.

### 2. Results Dashboard
Prediction results are displayed using interactive visualization components:
- **Consensus Analysis**: Visual metrics showing the percentage of model agreement.
- **Risk Level indicators**: Color-coded risk bars (Red = High Risk, Yellow = Medium Risk, Green = Low Risk).
- **Interactive Scatter Plots**: Renders PCA and t-SNE coordinate distributions using SVG charts to show sample clustering.

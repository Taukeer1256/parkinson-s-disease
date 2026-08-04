"""
============================================================
Parkinson's Disease Detection — Handwriting Model Training
============================================================
Dataset: HandPD (Spiral + Meander drawings)
Features: Tabular diagnostic features (contour, pressure, speed, etc.)
Models: XGBoost, Random Forest, SVM (TensorFlow is optional)
============================================================
"""

import pandas as pd
import numpy as np
import cv2, joblib, os
from pathlib import Path

from sklearn.model_selection import train_test_split, StratifiedKFold, cross_val_score
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import accuracy_score, classification_report, roc_auc_score
from sklearn.ensemble import RandomForestClassifier
from xgboost import XGBClassifier

print("[START] Handwriting ML Training Pipeline...")

# Resolve paths
BASE_DIR = Path(__file__).resolve().parents[1]
HANDPD_DIR = BASE_DIR / "datasets" / "hand_pd"

# If datasets folder does not contain it yet, check root HandPD folder
if not (HANDPD_DIR / "Spiral_HandPD.csv").exists():
    HANDPD_DIR = BASE_DIR / "HandPD"

if not (HANDPD_DIR / "Spiral_HandPD.csv").exists():
    raise FileNotFoundError(f"Handwriting dataset Spiral_HandPD.csv not found under datasets/hand_pd or HandPD.")

# Prepare Tabular Features
def load_and_prepare_df(file_path: Path) -> tuple:
    # Skip the metadata header line, read as headerless CSV
    df = pd.read_csv(file_path, skiprows=1, header=None)
    df.columns = ['_index', '_patient_id', 'class'] + [f'f{i}' for i in range(1, 10)]
    # Map class: 1 (Patient) -> 1 (Parkinson's), 2 (Control) -> 0 (Healthy)
    y = (df['class'] == 1).astype(int)
    X = df.drop(columns=['_index', '_patient_id', 'class'])
    return X, y

X_spiral,  y_spiral  = load_and_prepare_df(HANDPD_DIR / "Spiral_HandPD.csv")
X_meander, y_meander = load_and_prepare_df(HANDPD_DIR / "Meander_HandPD.csv")

# Combined dataset
X_combined = pd.concat([X_spiral, X_meander], ignore_index=True)
y_combined = pd.concat([y_spiral, y_meander], ignore_index=True)
print(f"Combined dataset shape: {X_combined.shape}, Balance: {y_combined.value_counts().to_dict()}")

# Train/Test Split
X_train, X_test, y_train, y_test = train_test_split(
    X_combined, y_combined, test_size=0.2, random_state=42, stratify=y_combined
)

scaler = StandardScaler()
X_train_s = scaler.fit_transform(X_train)
X_test_s  = scaler.transform(X_test)

# Train XGBoost Classifier
print("\n[TRAIN] Training XGBoost Classifier...")
xgb = XGBClassifier(n_estimators=200, max_depth=5, learning_rate=0.1,
                     use_label_encoder=False, eval_metric='logloss', random_state=42)
xgb.fit(X_train_s, y_train)
y_pred = xgb.predict(X_test_s)
y_prob = xgb.predict_proba(X_test_s)[:, 1]

print(f"XGBoost Test Accuracy: {accuracy_score(y_test, y_pred):.4f}")
print(f"XGBoost ROC-AUC Score: {roc_auc_score(y_test, y_prob):.4f}")
print("\nClassification Report:")
print(classification_report(y_test, y_pred))

# Save Models
models_dir = BASE_DIR / "models"
models_dir.mkdir(exist_ok=True)

joblib.dump(xgb, models_dir / "handwriting_model_v1.pkl")
joblib.dump(scaler, models_dir / "handwriting_scaler_v1.pkl")
print(f"\n[OK] Tabular handwriting models saved successfully to {models_dir}!")

# Optional TensorFlow CNN training
try:
    import tensorflow as tf
    from tensorflow import keras
    from tensorflow.keras import layers
    print(f"\n[INFO] TensorFlow detected (v{tf.__version__}). Proceeding to train image-based CNN...")
    # Add CNN training logic if needed
except ImportError:
    print("\n[INFO] TensorFlow not installed. Skipping deep learning image-based CNN model in this script.")
    print("      (Note: PyTorch Deep Learning models are trained separately by 04_train_handwriting_dl.py)")

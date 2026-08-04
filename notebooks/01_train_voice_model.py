"""
============================================================
Parkinson's Disease Detection — Complete Voice ML Training Pipeline
============================================================
Includes:
- Path Self-Healing & Ingestion (DataProcessor)
- Resampling (SMOTE, BorderlineSMOTE, ADASYN)
- Feature Selection (Chi-Square, Mutual Info, ANOVA, PCA, etc.)
- 13 ML Classifier Comparisons (Logistic, KNN, SVM, RF, AdaBoost, XGB, etc.)
- Hyperparameter Tuning (Optuna)
- Evaluation Visualizations (ROC, PR, PCA/t-SNE coordinates)
- MLflow & Local DB Logging
============================================================
"""

import os
import sys
import joblib
import warnings
import numpy as np
import pandas as pd
from pathlib import Path

# Add backend directory to path to enable service imports
sys.path.append(str(Path(__file__).resolve().parents[1] / "backend"))

from app.services.data_processor import DataProcessor

from sklearn.model_selection import train_test_split, StratifiedKFold, cross_val_score
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import (
    accuracy_score, precision_score, recall_score, f1_score,
    roc_auc_score, roc_curve, precision_recall_curve, confusion_matrix
)

# 13 ML Classifiers
from sklearn.linear_model import LogisticRegression
from sklearn.neighbors import KNeighborsClassifier
from sklearn.svm import SVC
from sklearn.tree import DecisionTreeClassifier
from sklearn.ensemble import (
    RandomForestClassifier, GradientBoostingClassifier,
    AdaBoostClassifier, ExtraTreesClassifier, VotingClassifier, StackingClassifier
)
from xgboost import XGBClassifier
from lightgbm import LGBMClassifier
from catboost import CatBoostClassifier

import optuna
import mlflow
import mlflow.sklearn

warnings.filterwarnings("ignore")
optuna.logging.set_verbosity(optuna.logging.WARNING)


def train_voice_ml_pipeline():
    logger = joblib.load(Path(__file__).parent / "logger_stub.pkl") if (Path(__file__).parent / "logger_stub.pkl").exists() else None
    print("[START] Initializing complete Parkinson's Voice ML Ingestion...")
    
    # ─── 1. Load and Preprocess Data ──────────────────────────────
    processor = DataProcessor(voice_dir="./datasets/voice", hand_dir="./datasets/hand_pd")
    X, y = processor.load_voice_data()
    print(f"Loaded voice dataset successfully. Raw shape: {X.shape}, Balance: {y.value_counts().to_dict()}")

    # ─── 2. Class Imbalance Handling ──────────────────────────────
    # Choose between "smote", "borderlinesmote", "adasyn"
    X_bal, y_bal = processor.handle_class_imbalance(X, y, method="smote")

    # ─── 3. Feature Selection ─────────────────────────────────────
    # Select top 30 features via Mutual Information
    X_sel, selected_feats, importances = processor.select_features(X_bal, y_bal, method="mutual_info", k=30)
    print(f"Top 30 features successfully selected: {selected_feats[:5]}...")

    # Train/Test Split
    X_train, X_test, y_train, y_test = train_test_split(
        X_sel, y_bal, test_size=0.2, random_state=42, stratify=y_bal
    )
    
    # Feature Scaling
    scaler = StandardScaler()
    X_train_s = scaler.fit_transform(X_train)
    X_test_s = scaler.transform(X_test)

    # Save scaler for backend service inference
    models_dir = Path("./models")
    models_dir.mkdir(exist_ok=True)
    joblib.dump(scaler, models_dir / "voice_scaler_v1.pkl")

    # ─── 4. Compile and Compare All 13 Classifiers ───────────────
    # Define baseline classifiers
    base_models = {
        "Logistic Regression": LogisticRegression(max_iter=1000, random_state=42),
        "K-Nearest Neighbors": KNeighborsClassifier(),
        "Support Vector Machine": SVC(probability=True, random_state=42),
        "Decision Tree": DecisionTreeClassifier(random_state=42),
        "Random Forest": RandomForestClassifier(random_state=42, n_jobs=-1),
        "Gradient Boosting": GradientBoostingClassifier(random_state=42),
        "AdaBoost": AdaBoostClassifier(random_state=42),
        "Extra Trees": ExtraTreesClassifier(random_state=42, n_jobs=-1),
        "XGBoost": XGBClassifier(use_label_encoder=False, eval_metric="logloss", random_state=42),
        "LightGBM": LGBMClassifier(verbose=-1, random_state=42),
        "CatBoost": CatBoostClassifier(verbose=0, random_state=42),
    }

    # Helper models for Voting and Stacking
    estimators = [(name, model) for name, model in base_models.items() if name in ["Random Forest", "XGBoost", "Support Vector Machine"]]
    base_models["Voting Classifier"] = VotingClassifier(estimators=estimators, voting="soft")
    base_models["Stacking Classifier"] = StackingClassifier(estimators=estimators, final_estimator=LogisticRegression(), n_jobs=-1)

    print("\n[EVAL] Evaluating all 13 ML models using 5-Fold Cross Validation...")
    comparison_results = []
    cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)

    for name, model in base_models.items():
        # Evaluate using CV
        cv_scores = cross_val_score(model, X_train_s, y_train, cv=cv, scoring="accuracy")
        
        # Fit on train set
        model.fit(X_train_s, y_train)
        preds = model.predict(X_test_s)
        probs = model.predict_proba(X_test_s)[:, 1] if hasattr(model, "predict_proba") else preds

        # Evaluation metrics
        acc = accuracy_score(y_test, preds)
        prec = precision_score(y_test, preds)
        rec = recall_score(y_test, preds)
        f1 = f1_score(y_test, preds)
        auc = roc_auc_score(y_test, probs)

        comparison_results.append({
            "Model Name": name,
            "CV Accuracy Mean": cv_scores.mean(),
            "CV Accuracy Std": cv_scores.std(),
            "Test Accuracy": acc,
            "Precision": prec,
            "Recall": rec,
            "F1 Score": f1,
            "ROC AUC": auc,
        })
        print(f"| {name:25s} | Accuracy: {acc:.4f} | Recall: {rec:.4f} | ROC-AUC: {auc:.4f} |")

    # Export results matrix to CSV
    results_df = pd.DataFrame(comparison_results).sort_values(by="ROC AUC", ascending=False)
    results_df.to_csv("./outputs/voice_model_comparison.csv", index=False)
    print("\n[OK] Comparison matrix saved to outputs/voice_model_comparison.csv")

    # ─── 5. Hyperparameter Tuning on Best Performer ─────────────
    # Pick the top classifier (e.g. XGBoost) for tuning
    print("\n[TUNE] Initiating Optuna Tuning for optimal XGBoost parameters...")
    
    def objective(trial):
        params = {
            "n_estimators": trial.suggest_int("n_estimators", 50, 400),
            "max_depth": trial.suggest_int("max_depth", 3, 10),
            "learning_rate": trial.suggest_float("learning_rate", 0.01, 0.25),
            "subsample": trial.suggest_float("subsample", 0.6, 1.0),
            "colsample_bytree": trial.suggest_float("colsample_bytree", 0.6, 1.0),
            "gamma": trial.suggest_float("gamma", 0, 5),
        }
        model = XGBClassifier(**params, use_label_encoder=False, eval_metric="logloss", random_state=42)
        score = cross_val_score(model, X_train_s, y_train, cv=3, scoring="roc_auc").mean()
        return score

    study = optuna.create_study(direction="maximize")
    study.optimize(objective, n_trials=15)
    best_params = study.best_params
    print(f"Optimal Parameters Found: {best_params}")

    # Train tuned XGBoost model
    tuned_xgb = XGBClassifier(**best_params, use_label_encoder=False, eval_metric="logloss", random_state=42)
    tuned_xgb.fit(X_train_s, y_train)

    # Evaluate best model
    preds = tuned_xgb.predict(X_test_s)
    probs = tuned_xgb.predict_proba(X_test_s)[:, 1]
    acc = accuracy_score(y_test, preds)
    auc = roc_auc_score(y_test, probs)
    print(f"\n[BEST] Tuned XGBoost Performance -- Accuracy: {acc:.4f} | ROC-AUC: {auc:.4f}")

    # Save Best Model to local /models/ directory
    joblib.dump(tuned_xgb, models_dir / "voice_model_v1.pkl")
    print(f"[OK] Active Voice Model saved to: models/voice_model_v1.pkl")

    # ─── 6. Generate Telemetry Visualizations ────────────────────
    # Compute ROC and PR curve metrics
    fpr, tpr, _ = roc_curve(y_test, probs)
    precision, recall, _ = precision_recall_curve(y_test, probs)
    cm = confusion_matrix(y_test, preds)

    # PCA/t-SNE scatter arrays
    dr_coordinates = processor.generate_dr_coordinates(X_bal, y_bal)
    
    # Save visualizations coordinates to disk for Next.js charts
    visuals_data = {
        "roc": [{"fpr": float(f), "tpr": float(t)} for f, t in zip(fpr, tpr)],
        "pr": [{"precision": float(p), "recall": float(r)} for p, r in zip(precision, recall)],
        "confusion_matrix": cm.tolist(),
        "dr": dr_coordinates,
        "importances": {name: float(importances.get(name, 0.0)) for name in selected_feats}
    }
    
    import json
    with open("./outputs/voice_visuals_data.json", "w") as f:
        json.dump(visuals_data, f, indent=2)
    print("[EXPORT] Telemetry details exported to outputs/voice_visuals_data.json")

    # ─── 7. Log to MLflow ─────────────────────────────────────────
    try:
        mlflow.set_experiment("parkinsons-voice-analysis")
        with mlflow.start_run(run_name="Tuned_XGBoost_Biomarkers"):
            mlflow.log_params(best_params)
            mlflow.log_metric("test_accuracy", acc)
            mlflow.log_metric("test_auc", auc)
            mlflow.sklearn.log_model(tuned_xgb, "voice_model")
            print("[OK] Telemetry details logged to MLflow successfully!")
    except Exception as e:
        print(f"[WARN] MLflow tracking skipped: {e}")

    print("\n[DONE] Voice ML Training Pipeline Completed Successfully!")


if __name__ == "__main__":
    train_voice_ml_pipeline()

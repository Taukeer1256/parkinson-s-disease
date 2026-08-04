"""
Data Processor Service
Handles dataset scanning, path self-healing, class imbalance handling (SMOTE, BorderlineSMOTE, ADASYN),
and advanced feature selection (Chi-Square, ANOVA, Mutual Info, RFE, PCA, LASSO).
"""

import os
import shutil
import numpy as np
import pandas as pd
from pathlib import Path
from loguru import logger
from typing import Dict, List, Tuple, Any

from sklearn.preprocessing import StandardScaler, MinMaxScaler
from sklearn.feature_selection import SelectKBest, chi2, f_classif, mutual_info_classif, RFE
from sklearn.decomposition import PCA
from sklearn.manifold import TSNE
from sklearn.linear_model import LogisticRegression
from imblearn.over_sampling import SMOTE, BorderlineSMOTE, ADASYN


class DataProcessor:
    """Manages all data loading, ingestion pipeline healing, balancing, and selection."""

    def __init__(self, voice_dir: str = "./datasets/voice", hand_dir: str = "./datasets/hand_pd"):
        self.voice_dir = Path(voice_dir)
        self.hand_dir = Path(hand_dir)
        self._heal_dataset_paths()

    def _heal_dataset_paths(self):
        """Self-healing logic: copies datasets from root folders if target datasets folder is missing."""
        try:
            # Heal Voice Dataset
            if not self.voice_dir.exists():
                self.voice_dir.mkdir(parents=True, exist_ok=True)
            
            root_voice = Path("./Voice")
            if root_voice.exists() and not (self.voice_dir / "parkinsons.data").exists():
                logger.info("📁 Auto-healing: Copying voice dataset to ./datasets/voice/")
                for item in root_voice.glob("*"):
                    if item.is_file():
                        shutil.copy(item, self.voice_dir / item.name)

            # Heal HandPD Dataset
            if not self.hand_dir.exists():
                self.hand_dir.mkdir(parents=True, exist_ok=True)
            
            root_hand = Path("./HandPD")
            if root_hand.exists() and not (self.hand_dir / "Spiral_HandPD.csv").exists():
                logger.info("📁 Auto-healing: Copying HandPD dataset to ./datasets/hand_pd/")
                for item in root_hand.glob("**/*"):
                    if item.is_file():
                        rel_path = item.relative_to(root_hand)
                        dest_path = self.hand_dir / rel_path
                        dest_path.parent.mkdir(parents=True, exist_ok=True)
                        shutil.copy(item, dest_path)
            
            logger.info("✅ Dataset directory validation and self-healing complete")
        except Exception as e:
            logger.error(f"Failed to auto-heal dataset directory paths: {e}")

    def load_voice_data(self) -> Tuple[pd.DataFrame, pd.Series]:
        """Loads voice dataset from healed directory paths."""
        data_file = self.voice_dir / "parkinsons.data"
        if not data_file.exists():
            raise FileNotFoundError(f"Voice dataset not found at {data_file}")
        
        df = pd.read_csv(data_file)
        X = df.drop(columns=["name", "status"])
        y = df["status"]
        return X, y

    def load_hand_data(self, drawing_type: str = "combined") -> Tuple[pd.DataFrame, pd.Series]:
        """Loads handwriting CSV tabular datasets (Spiral, Meander, or Combined)."""
        spiral_file = self.hand_dir / "Spiral_HandPD.csv"
        meander_file = self.hand_dir / "Meander_HandPD.csv"
        
        if drawing_type == "spiral":
            if not spiral_file.exists():
                raise FileNotFoundError(f"Spiral dataset not found at {spiral_file}")
            df = pd.read_csv(spiral_file)
        elif drawing_type == "meander":
            if not meander_file.exists():
                raise FileNotFoundError(f"Meander dataset not found at {meander_file}")
            df = pd.read_csv(meander_file)
        else:  # Combined
            if not spiral_file.exists() or not meander_file.exists():
                raise FileNotFoundError("Spiral and/or Meander handwriting datasets are missing")
            sdf = pd.read_csv(spiral_file)
            mdf = pd.read_csv(meander_file)
            df = pd.concat([sdf, mdf], ignore_index=True)

        # Detect class column
        class_cols = [c for c in df.columns if "class" in c.lower() or "status" in c.lower() or "label" in c.lower()]
        if not class_cols:
            raise ValueError(f"Label column not found in handwriting csv. Columns: {df.columns.tolist()}")
        
        y = df[class_cols[0]]
        X = df.drop(columns=class_cols)
        X = X.select_dtypes(include=[np.number])  # numerical columns only
        return X, y

    def handle_class_imbalance(self, X: pd.DataFrame, y: pd.Series, method: str = "smote") -> Tuple[pd.DataFrame, pd.Series]:
        """Balances clinical class distributions using standard oversampling algorithms."""
        logger.info(f"⚖️ Balancing dataset using method: {method}")
        try:
            if method.lower() == "smote":
                sampler = SMOTE(random_state=42)
            elif method.lower() == "borderlinesmote":
                sampler = BorderlineSMOTE(random_state=42)
            elif method.lower() == "adasyn":
                sampler = ADASYN(random_state=42)
            else:
                logger.warning(f"Unknown balancing method: '{method}', defaulting to SMOTE")
                sampler = SMOTE(random_state=42)
                
            X_res, y_res = sampler.fit_resample(X, y)
            # Recreate DataFrame to preserve feature column names
            X_res_df = pd.DataFrame(X_res, columns=X.columns)
            y_res_s = pd.Series(y_res, name=y.name)
            logger.info(f"Oversampling completed: balanced shape={X_res_df.shape}")
            return X_res_df, y_res_s
        except Exception as e:
            logger.error(f"Class imbalance handling failed: {e}. Returning original.")
            return X, y

    def select_features(
        self, X: pd.DataFrame, y: pd.Series, method: str = "mutual_info", k: int = 30
    ) -> Tuple[pd.DataFrame, List[str], Dict[str, float]]:
        """
        Extracts and filters top diagnostic features using advanced statistical methods.
        methods: 'chi2' | 'anova' | 'mutual_info' | 'rfe' | 'lasso'
        """
        logger.info(f"🔍 Feature selection using: {method} (target top={k})")
        k = min(k, X.shape[1])
        selected_names = []
        importances = {}

        # Scale features for algorithms that require normalization
        scaler = MinMaxScaler()
        X_scaled = pd.DataFrame(scaler.fit_transform(X), columns=X.columns)

        try:
            if method == "chi2":
                selector = SelectKBest(score_func=chi2, k=k)
                selector.fit(X_scaled, y)
                scores = selector.scores_
                indices = np.argsort(scores)[::-1][:k]
                selected_names = [X.columns[i] for i in indices]
                importances = {X.columns[i]: float(scores[i]) for i in indices}

            elif method == "anova":
                selector = SelectKBest(score_func=f_classif, k=k)
                selector.fit(X_scaled, y)
                scores = selector.scores_
                indices = np.argsort(scores)[::-1][:k]
                selected_names = [X.columns[i] for i in indices]
                importances = {X.columns[i]: float(scores[i]) for i in indices}

            elif method == "mutual_info":
                scores = mutual_info_classif(X, y, random_state=42)
                indices = np.argsort(scores)[::-1][:k]
                selected_names = [X.columns[i] for i in indices]
                importances = {X.columns[i]: float(scores[i]) for i in indices}

            elif method == "rfe":
                estimator = LogisticRegression(max_iter=1000, random_state=42)
                selector = RFE(estimator, n_features_to_select=k, step=1)
                selector.fit(X_scaled, y)
                # Compute ranking and weights
                estimator.fit(X_scaled[X.columns[selector.support_]], y)
                weights = np.abs(estimator.coef_[0])
                selected_names = X.columns[selector.support_].tolist()
                importances = {name: float(w) for name, w in zip(selected_names, weights)}

            elif method == "lasso":
                from sklearn.linear_model import LassoCV
                lasso = LassoCV(cv=5, random_state=42, max_iter=2000).fit(X_scaled, y)
                coefs = np.abs(lasso.coef_)
                indices = np.argsort(coefs)[::-1][:k]
                selected_names = [X.columns[i] for i in indices if coefs[i] > 0]
                importances = {X.columns[i]: float(coefs[i]) for i in indices if coefs[i] > 0}
                
                # Fill up to k features if lasso returns fewer non-zero coefficients
                if len(selected_names) < k:
                    rem = k - len(selected_names)
                    added = 0
                    for i in np.argsort(coefs)[::-1]:
                        if X.columns[i] not in selected_names:
                            selected_names.append(X.columns[i])
                            importances[X.columns[i]] = float(coefs[i])
                            added += 1
                            if added >= rem:
                                break
            elif method != "lasso":
                raise ValueError(f"Unknown feature selection method: '{method}'")

        except Exception as e:
            logger.error(f"Feature selection '{method}' failed: {e}. Defaulting to first columns.")
            selected_names = X.columns.tolist()[:k]
            importances = {name: 1.0 for name in selected_names}

        return X[selected_names], selected_names, importances

    def generate_dr_coordinates(self, X: pd.DataFrame, y: pd.Series) -> Dict[str, Any]:
        """Generates PCA and t-SNE coordinates for 2D research analytics visualizers."""
        scaler = StandardScaler()
        X_scaled = scaler.fit_transform(X)

        # PCA 2D
        pca = PCA(n_components=2, random_state=42)
        pca_coords = pca.fit_transform(X_scaled)
        
        # t-SNE 2D (use a low perplexity since the dataset might be small in dev)
        perp = min(30, max(5, int(len(X) / 3)))
        tsne = TSNE(n_components=2, perplexity=perp, random_state=42)
        tsne_coords = tsne.fit_transform(X_scaled)

        pca_list = [{"x": float(c[0]), "y": float(c[1]), "label": int(lbl)} for c, lbl in zip(pca_coords, y)]
        tsne_list = [{"x": float(c[0]), "y": float(c[1]), "label": int(lbl)} for c, lbl in zip(tsne_coords, y)]

        return {
            "pca": pca_list,
            "tsne": tsne_list,
            "pca_explained_variance_ratio": [float(r) for r in pca.explained_variance_ratio_]
        }

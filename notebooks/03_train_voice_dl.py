"""
============================================================
Parkinson's Disease Detection — Complete Voice Deep Learning Pipeline
============================================================
Includes:
- Dynamic PyTorch model loaders for 5 distinct topologies:
  1. Feed Forward Neural Network (FNN)
  2. Conv1D CNN (1D CNN over sequential features)
  3. LSTM (Recurrent Sequence network)
  4. CNN + LSTM (Hybrid Feature Extractor + Sequence model)
  5. PyTorch Transformer Classifier (Self-Attention network)
- Auto-validation on CUDA/GPU device selection
- Automated export of training loss/accuracy curves to JSON
- Auto-saving trained networks to ONNX and state dictionaries
============================================================
"""

import os
import sys
import json
import warnings
import numpy as np
import pandas as pd
from pathlib import Path

# IMPORTANT: Import torch BEFORE DataProcessor/imblearn to avoid DLL conflict on Windows
import torch
import torch.nn as nn
import torch.optim as optim
from torch.utils.data import DataLoader, TensorDataset
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler

# Add backend to python path for service imports
sys.path.append(str(Path(__file__).resolve().parents[1] / "backend"))

from app.services.data_processor import DataProcessor

warnings.filterwarnings("ignore")


# ─── 1. PyTorch Deep Learning Model Architectures ─────────────

class FNNClassifier(nn.Module):
    """Feed Forward Neural Network (MLP) for vocal feature classification."""
    def __init__(self, input_dim):
        super().__init__()
        self.network = nn.Sequential(
            nn.Linear(input_dim, 128),
            nn.BatchNorm1d(128),
            nn.ReLU(),
            nn.Dropout(0.3),
            nn.Linear(128, 64),
            nn.BatchNorm1d(64),
            nn.ReLU(),
            nn.Dropout(0.2),
            nn.Linear(64, 1),
            nn.Sigmoid()
        )
    def forward(self, x):
        return self.network(x)


class CNN1DClassifier(nn.Module):
    """1D Convolutional Neural Network for capturing local patterns in vocal arrays."""
    def __init__(self, input_dim):
        super().__init__()
        self.conv = nn.Sequential(
            nn.Conv1d(1, 32, kernel_size=3, padding=1),
            nn.BatchNorm1d(32),
            nn.ReLU(),
            nn.MaxPool1d(2),
            nn.Conv1d(32, 64, kernel_size=3, padding=1),
            nn.BatchNorm1d(64),
            nn.ReLU(),
            nn.AdaptiveAvgPool1d(4)
        )
        self.fc = nn.Sequential(
            nn.Linear(64 * 4, 64),
            nn.ReLU(),
            nn.Dropout(0.3),
            nn.Linear(64, 1),
            nn.Sigmoid()
        )
    def forward(self, x):
        # Input shape: [batch, features] -> reshape to [batch, channels(1), features]
        x = x.unsqueeze(1)
        x = self.conv(x)
        x = x.view(x.size(0), -1)
        return self.fc(x)


class LSTMClassifier(nn.Module):
    """LSTM Recurrent Sequence network modeling step-by-step feature vectors."""
    def __init__(self, input_dim, hidden_dim=64, num_layers=2):
        super().__init__()
        self.lstm = nn.LSTM(
            input_size=1,
            hidden_size=hidden_dim,
            num_layers=num_layers,
            batch_first=True,
            dropout=0.2 if num_layers > 1 else 0.0
        )
        self.fc = nn.Sequential(
            nn.Linear(hidden_dim, 32),
            nn.ReLU(),
            nn.Linear(32, 1),
            nn.Sigmoid()
        )
    def forward(self, x):
        # Input shape: [batch, features] -> sequence [batch, features, input_dim(1)]
        x = x.unsqueeze(2)
        out, _ = self.lstm(x)
        out = out[:, -1, :]  # Take latest step output
        return self.fc(out)


class CNNLSTMClassifier(nn.Module):
    """CNN-LSTM Hybrid network capturing spatial biomarkers followed by sequence step logs."""
    def __init__(self, input_dim):
        super().__init__()
        self.conv = nn.Sequential(
            nn.Conv1d(1, 32, kernel_size=3, padding=1),
            nn.ReLU(),
            nn.MaxPool1d(2)
        )
        # Sequence input size for LSTM will be conv channels (32)
        self.lstm = nn.LSTM(
            input_size=32,
            hidden_size=64,
            batch_first=True
        )
        self.fc = nn.Sequential(
            nn.Linear(64, 1),
            nn.Sigmoid()
        )
    def forward(self, x):
        x = x.unsqueeze(1)  # [batch, 1, features]
        x = self.conv(x)    # [batch, 32, features/2]
        x = x.transpose(1, 2)  # [batch, steps, channels(32)]
        out, _ = self.lstm(x)
        out = out[:, -1, :]
        return self.fc(out)


class TransformerClassifier(nn.Module):
    """Transformer self-attention encoder for voice biomarker inputs."""
    def __init__(self, input_dim, num_heads=4, num_layers=2):
        super().__init__()
        # Input features projected to D-model dimensions
        self.embedding = nn.Linear(1, 64)
        encoder_layer = nn.TransformerEncoderLayer(
            d_model=64,
            nhead=num_heads,
            dim_feedforward=128,
            dropout=0.2,
            batch_first=True
        )
        self.transformer = nn.TransformerEncoder(encoder_layer, num_layers=num_layers)
        self.fc = nn.Sequential(
            nn.AdaptiveAvgPool1d(1),
            nn.Flatten(),
            nn.Linear(64, 1),
            nn.Sigmoid()
        )
    def forward(self, x):
        x = x.unsqueeze(2)  # [batch, features, 1]
        x = self.embedding(x)  # [batch, features, 64]
        x = self.transformer(x)  # [batch, features, 64]
        x = x.transpose(1, 2)  # [batch, 64, features]
        return self.fc(x)


# ─── 2. Pipeline Ingestion & Train Loops ─────────────────────

def train_dl_models():
    print("[START] Initializing complete Parkinson's Voice DL Pipeline...")
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    print(f"[HW] Hardware Accelerator Selected: {device}")

    # Load voice dataset
    processor = DataProcessor(voice_dir="./datasets/voice", hand_dir="./datasets/hand_pd")
    X, y = processor.load_voice_data()
    
    # Preprocess & balance (SMOTE)
    X_bal, y_bal = processor.handle_class_imbalance(X, y, method="smote")
    X_sel, selected_feats, _ = processor.select_features(X_bal, y_bal, method="mutual_info", k=30)
    
    # Train/Test Split & scale
    X_train, X_test, y_train, y_test = train_test_split(
        X_sel, y_bal, test_size=0.2, random_state=42, stratify=y_bal
    )
    scaler = StandardScaler()
    X_train_s = scaler.fit_transform(X_train)
    X_test_s = scaler.transform(X_test)

    # Convert to Tensor Datasets
    train_dataset = TensorDataset(torch.FloatTensor(X_train_s), torch.FloatTensor(y_train.values).unsqueeze(1))
    test_dataset = TensorDataset(torch.FloatTensor(X_test_s), torch.FloatTensor(y_test.values).unsqueeze(1))

    train_loader = DataLoader(train_dataset, batch_size=16, shuffle=True)
    test_loader = DataLoader(test_dataset, batch_size=16, shuffle=False)

    input_dim = X_train_s.shape[1]
    
    # Define models dictionary
    models = {
        "fnn": FNNClassifier(input_dim),
        "cnn": CNN1DClassifier(input_dim),
        "lstm": LSTMClassifier(input_dim),
        "cnn_lstm": CNNLSTMClassifier(input_dim),
        "transformer": TransformerClassifier(input_dim)
    }

    epochs = 40
    history_logs = {}

    for model_name, model in models.items():
        print(f"\n[TRAIN] Training PyTorch Deep Learning Model: '{model_name.upper()}'")
        model = model.to(device)
        criterion = nn.BCELoss()
        optimizer = optim.Adam(model.parameters(), lr=0.001, weight_decay=1e-5)
        
        train_losses = []
        val_accuracies = []

        for epoch in range(epochs):
            model.train()
            epoch_loss = 0
            for batch_X, batch_y in train_loader:
                batch_X, batch_y = batch_X.to(device), batch_y.to(device)
                
                optimizer.zero_grad()
                preds = model(batch_X)
                loss = criterion(preds, batch_y)
                loss.backward()
                optimizer.step()
                
                epoch_loss += loss.item() * batch_X.size(0)

            epoch_loss /= len(train_loader.dataset)
            train_losses.append(float(epoch_loss))

            # Run validation step
            model.eval()
            correct = 0
            with torch.no_grad():
                for batch_X, batch_y in test_loader:
                    batch_X, batch_y = batch_X.to(device), batch_y.to(device)
                    preds = model(batch_X)
                    pred_classes = (preds > 0.5).float()
                    correct += (pred_classes == batch_y).sum().item()
            
            val_acc = correct / len(test_loader.dataset)
            val_accuracies.append(float(val_acc))
            
            if (epoch + 1) % 10 == 0:
                print(f"Epoch {epoch+1:02d}/{epochs:02d} | Train Loss: {epoch_loss:.4f} | Val Accuracy: {val_acc * 100:.2f}%")

        # Save training logs for frontend visualization charts
        history_logs[model_name] = {
            "loss": train_losses,
            "accuracy": val_accuracies,
            "final_accuracy": float(val_accuracies[-1])
        }

        # Save PyTorch Model weights locally
        models_dir = Path("./models")
        models_dir.mkdir(exist_ok=True)
        torch.save(model.state_dict(), models_dir / f"voice_dl_{model_name}_v1.pth")
        print(f"[SAVE] Saved: models/voice_dl_{model_name}_v1.pth")

        # Export to ONNX for fast browser execution fallback
        try:
            dummy_input = torch.randn(1, input_dim).to(device)
            torch.onnx.export(
                model, dummy_input, models_dir / f"voice_dl_{model_name}_v1.onnx",
                input_names=["input"], output_names=["output"],
                dynamic_axes={"input": {0: "batch_size"}, "output": {0: "batch_size"}}
            )
            print(f"[ONNX] Saved ONNX: models/voice_dl_{model_name}_v1.onnx")
        except Exception as e:
            print(f"[WARN] ONNX export bypassed for {model_name}: {e}")

    # Write training history curves to outputs
    outputs_dir = Path("./outputs")
    outputs_dir.mkdir(exist_ok=True)
    with open(outputs_dir / "voice_dl_history.json", "w") as f:
        json.dump(history_logs, f, indent=2)
    print("\n[OK] Deep learning training metrics exported to outputs/voice_dl_history.json")


if __name__ == "__main__":
    train_dl_models()

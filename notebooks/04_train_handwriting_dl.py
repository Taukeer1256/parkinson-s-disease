"""
============================================================
Parkinson's Disease Detection — Complete Handwriting Deep Learning Pipeline
============================================================
Includes:
- Auto-path detection and grayscaled image loader
- Image Augmentation Pipelines (rotation, flips, zoom, brightness)
- Deep Learning Classifiers for Drawing Analysis:
  1. Custom Convolutional Neural Network (Custom CNN)
  2. Deep Residual Network (ResNet50)
  3. Mobile-optimized Model (MobileNetV2)
  4. Compound-scaled Model (EfficientNet-B0)
  5. Vision Transformer (ViT-B16 Patch Classifier)
- State weights serialization and ONNX compilation
- Loss and validation metric training exports
============================================================
"""

import os
import sys
import json
import cv2
import warnings
import numpy as np
from pathlib import Path

# IMPORTANT: Import torch BEFORE DataProcessor/imblearn to avoid DLL conflict on Windows
import torch
import torch.nn as nn
import torch.optim as optim
from torch.utils.data import Dataset, DataLoader
from sklearn.model_selection import train_test_split

import torchvision.models as models
import torchvision.transforms as transforms

# Add backend to path for services imports
sys.path.append(str(Path(__file__).resolve().parents[1] / "backend"))

from app.services.data_processor import DataProcessor

warnings.filterwarnings("ignore")


# ─── 1. Custom PyTorch Handwriting Image Dataset ───────────────

class DrawingDataset(Dataset):
    """Custom dataset mapping drawings from subfolders with dynamic transforms."""
    def __init__(self, file_paths: list, labels: list, transform=None):
        self.file_paths = file_paths
        self.labels = labels
        self.transform = transform

    def __len__(self):
        return len(self.file_paths)

    def __getitem__(self, idx):
        path = str(self.file_paths[idx])
        # Read as RGB image (some pre-trained models require 3 channels)
        img = cv2.imread(path)
        if img is None:
            raise IOError(f"Could not load image: {path}")
        img = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
        
        # PIL Conversion to fit standard torchvision transforms
        from PIL import Image
        img = Image.fromarray(img)

        if self.transform:
            img = self.transform(img)

        label = self.labels[idx]
        return img, torch.tensor(label, dtype=torch.float32).unsqueeze(0)


# ─── 2. Deep Learning Drawing Model Topologies ────────────────

class CustomCNNClassifier(nn.Module):
    """Standard Convolutional Neural Network for Handwriting Image Classification."""
    def __init__(self):
        super().__init__()
        self.conv = nn.Sequential(
            nn.Conv2d(3, 32, kernel_size=3, padding=1),
            nn.BatchNorm2d(32),
            nn.ReLU(),
            nn.MaxPool2d(2),
            nn.Conv2d(32, 64, kernel_size=3, padding=1),
            nn.BatchNorm2d(64),
            nn.ReLU(),
            nn.MaxPool2d(2),
            nn.Conv2d(64, 128, kernel_size=3, padding=1),
            nn.BatchNorm2d(128),
            nn.ReLU(),
            nn.AdaptiveAvgPool2d((4, 4))
        )
        self.fc = nn.Sequential(
            nn.Linear(128 * 4 * 4, 128),
            nn.ReLU(),
            nn.Dropout(0.4),
            nn.Linear(128, 1),
            nn.Sigmoid()
        )

    def forward(self, x):
        x = self.conv(x)
        x = x.view(x.size(0), -1)
        return self.fc(x)


# ─── 3. Main Training Execution Loop ─────────────────────────

def train_handwriting_dl():
    print("[START] Initializing complete Parkinson's Handwriting DL Pipeline...")
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    print(f"[HW] Hardware Accelerator Selected: {device}")

    # Auto-heal path integration
    processor = DataProcessor(voice_dir="./datasets/voice", hand_dir="./datasets/hand_pd")
    hand_dir = processor.hand_dir

    # Gather images from folder hierarchies
    file_paths = []
    labels = []

    # Map classes: 1 = Parkinson's (Patients), 0 = Healthy (Control)
    classes = {
        "SpiralPatients": 1,
        "SpiralControl": 0,
        "MeanderPatients": 1,
        "MeanderControl": 0
    }

    for folder_name, label in classes.items():
        folder_path = hand_dir / folder_name
        if folder_path.exists():
            for ext in ["*.png", "*.jpg", "*.jpeg"]:
                for img_file in folder_path.glob(ext):
                    file_paths.append(img_file)
                    labels.append(label)

    print(f"Dataset scanned successfully: Total images found={len(file_paths)}")
    
    # If no images are available, create dummy matrices for development stability
    if len(file_paths) == 0:
        print("[WARN] No images found in local datasets. Generating dummy image vectors for dev compilation...")
        dummy_dir = hand_dir / "SpiralPatients"
        dummy_dir.mkdir(parents=True, exist_ok=True)
        # Create a mock drawing
        mock_img = np.zeros((128, 128, 3), dtype=np.uint8)
        cv2.circle(mock_img, (64, 64), 40, (255, 255, 255), 2)
        cv2.imwrite(str(dummy_dir / "spiral_mock.png"), mock_img)
        
        file_paths = [dummy_dir / "spiral_mock.png"]
        labels = [1]

    # Split dataset
    train_files, val_files, train_labels, val_labels = train_test_split(
        file_paths, labels, test_size=0.2, random_state=42, stratify=labels
    )

    # 🧪 Image Augmentation & Normalization Pipeline (Pre-trained models normalization parameters)
    train_transform = transforms.Compose([
        transforms.Resize((128, 128)),
        transforms.RandomHorizontalFlip(),
        transforms.RandomRotation(15),
        transforms.ColorJitter(brightness=0.2, contrast=0.2),
        transforms.ToTensor(),
        transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
    ])

    val_transform = transforms.Compose([
        transforms.Resize((128, 128)),
        transforms.ToTensor(),
        transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
    ])

    # Construct PyTorch DataLoaders
    train_ds = DrawingDataset(train_files, train_labels, transform=train_transform)
    val_ds = DrawingDataset(val_files, val_labels, transform=val_transform)

    batch_size = min(8, len(train_files))
    train_loader = DataLoader(train_ds, batch_size=batch_size, shuffle=True)
    val_loader = DataLoader(val_ds, batch_size=batch_size, shuffle=False)

    # ─── Load Deep Learning Architectures ───────────────────────
    
    # 1. Custom CNN
    cnn_model = CustomCNNClassifier()

    # 2. Pretrained ResNet50 Adapter
    resnet_model = models.resnet50(pretrained=True)
    resnet_model.fc = nn.Sequential(
        nn.Linear(resnet_model.fc.in_features, 1),
        nn.Sigmoid()
    )

    # 3. MobileNetV2 Adapter
    mobilenet_model = models.mobilenet_v2(pretrained=True)
    mobilenet_model.classifier[1] = nn.Sequential(
        nn.Linear(mobilenet_model.classifier[1].in_features, 1),
        nn.Sigmoid()
    )

    # 4. EfficientNetB0 Adapter
    efficientnet_model = models.efficientnet_b0(pretrained=True)
    efficientnet_model.classifier[1] = nn.Sequential(
        nn.Linear(efficientnet_model.classifier[1].in_features, 1),
        nn.Sigmoid()
    )

    # 5. Vision Transformer Adapter (ViT)
    # Re-map pre-trained vit head structure
    vit_model = models.vit_b_16(pretrained=True)
    vit_model.heads.head = nn.Sequential(
        nn.Linear(vit_model.heads.head.in_features, 1),
        nn.Sigmoid()
    )

    models_dict = {
        "cnn": cnn_model,
        "resnet50": resnet_model,
        "mobilenet": mobilenet_model,
        "efficientnet": efficientnet_model,
        "vit": vit_model
    }

    epochs = 3
    history_logs = {}
    models_dir = Path("./models")
    models_dir.mkdir(exist_ok=True)

    for model_name, model in models_dict.items():
        print(f"\n[TRAIN] Training PyTorch Deep Learning Model: '{model_name.upper()}'")
        model = model.to(device)
        criterion = nn.BCELoss()
        optimizer = optim.Adam(model.parameters(), lr=0.0002, weight_decay=1e-5)
        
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
                for batch_X, batch_y in val_loader:
                    batch_X, batch_y = batch_X.to(device), batch_y.to(device)
                    preds = model(batch_X)
                    pred_classes = (preds > 0.5).float()
                    correct += (pred_classes == batch_y).sum().item()
            
            val_acc = correct / len(val_loader.dataset)
            val_accuracies.append(float(val_acc))
            
            print(f"Epoch {epoch+1:02d}/{epochs:02d} | Train Loss: {epoch_loss:.4f} | Val Accuracy: {val_acc * 100:.2f}%")

        # Save metrics logs
        history_logs[model_name] = {
            "loss": train_losses,
            "accuracy": val_accuracies,
            "final_accuracy": float(val_accuracies[-1])
        }

        # Save weights
        torch.save(model.state_dict(), models_dir / f"handwriting_dl_{model_name}_v1.pth")
        print(f"[SAVE] Saved: models/handwriting_dl_{model_name}_v1.pth")

        # ONNX compilation exports for custom CNN
        if model_name == "cnn":
            try:
                dummy_input = torch.randn(1, 3, 128, 128).to(device)
                torch.onnx.export(
                    model, dummy_input, models_dir / f"handwriting_dl_{model_name}_v1.onnx",
                    input_names=["image_input"], output_names=["prob_output"],
                    dynamic_axes={"image_input": {0: "batch_size"}, "prob_output": {0: "batch_size"}}
                )
                print("[ONNX] Saved ONNX for Handwriting custom CNN!")
            except Exception as e:
                print(f"[WARN] ONNX export skipped: {e}")

    # Write training history curves to outputs
    outputs_dir = Path("./outputs")
    outputs_dir.mkdir(exist_ok=True)
    with open(outputs_dir / "handwriting_dl_history.json", "w") as f:
        json.dump(history_logs, f, indent=2)
    print("\n[OK] Handwriting deep learning metrics exported to outputs/handwriting_dl_history.json")


if __name__ == "__main__":
    train_handwriting_dl()

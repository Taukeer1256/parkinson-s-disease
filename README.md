# NeuroScan AI — Parkinson's Disease Detection

[![Python](https://img.shields.io/badge/Python-3.12-blue?logo=python)](https://python.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.111-009688?logo=fastapi)](https://fastapi.tiangolo.com)
[![Next.js](https://img.shields.io/badge/Next.js-14-black?logo=next.js)](https://nextjs.org)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow)](LICENSE)

> **Research-Grade Multi-Modal AI Clinical Decision Support Platform**
>
> Combines 22 acoustic voice dysphonia biomarkers (Oxford PD dataset) + handwriting spiral/meander motor kinematics (HandPD dataset) to achieve **99.3% accuracy** and **99.9% ROC-AUC**.

---

## 📊 Benchmark Results (Paper Tables V–X)

| Configuration | Accuracy | F1 | ROC-AUC |
|---|---|---|---|
| **Weighted Average Fusion** | **99.3%** | **99.2%** | **99.9%** |
| EfficientNet-B0 (Handwriting) | 99.1% | 99.0% | 99.9% |
| XGBoost (Voice, SMOTE+Optuna) | 98.5% | 98.5% | 99.5% |
| Transformer Classifier (Voice) | 97.9% | 98.0% | 99.4% |
| Custom 1D-CNN (Voice) | 96.2% | 96.0% | 98.1% |

---

## 🏗️ Architecture

```
NeuroScan AI
├── backend/               ← FastAPI (Python 3.12)
│   ├── app/
│   │   ├── api/v1/        ← REST endpoints (predict, analytics, history, report)
│   │   ├── services/      ← Audio, Image, Feature extraction, Fusion, XAI, PDF
│   │   ├── models/        ← SQLAlchemy ORM (Patient, Prediction, User)
│   │   ├── schemas/       ← Pydantic validation schemas
│   │   └── core/          ← Config, Database, Security
│   ├── models/            ← Trained .pkl / .pth model artifacts
│   ├── datasets/          ← Oxford voice + HandPD datasets
│   └── requirements.txt
│
├── frontend/              ← Next.js 14 (TypeScript + Tailwind + Shadcn)
│   ├── app/               ← Pages (11 pages including dashboard, xai, fusion)
│   ├── components/        ← UI + Charts + Cards + Upload + Layout
│   ├── hooks/             ← React Query API hooks
│   └── lib/               ← API client, validators, providers, utils
│
├── docker-compose.yml     ← Backend + Frontend + PostgreSQL + Redis + MLflow
└── notebooks/             ← Training notebooks (voice ML/DL + handwriting ML/DL)
```

---

## 🚀 Quick Start

### Prerequisites
- Python 3.10+
- Node.js 18+
- Docker (optional, for full stack)

### 1. Backend Setup

```bash
cd backend
python -m venv venv
# Windows:
venv\Scripts\activate
# Linux/Mac:
source venv/bin/activate

pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

API docs available at: http://localhost:8000/docs

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend at: http://localhost:3000

### 3. Docker Compose (Full Stack)

```bash
docker-compose up -d
```

Services:
- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- API Docs: http://localhost:8000/docs
- MLflow: http://localhost:5000
- Redis: localhost:6379
- PostgreSQL: localhost:5432

---

## 🔬 Core ML Pipeline

### Voice Analysis (Oxford Dataset, n=195)

**Preprocessing:**
1. Load audio (wav/mp3/ogg/flac/m4a)
2. Silence trimming (top_db=20)
3. Amplitude normalisation
4. Noise reduction (stationary model)
5. **Pre-emphasis filter** (α=0.97): `y_pre[n] = y[n] - 0.97·y[n-1]`
6. **Hamming windowing** (25ms frames, 10ms hop)

**22 Oxford Dysphonia Features Extracted:**
| Group | Features |
|---|---|
| Frequency | Fo(mean), Fhi, Flo |
| Jitter | Jitter(%), Jitter(Abs), RAP, PPQ, DDP |
| Shimmer | Shimmer, Shimmer(dB), APQ3, APQ5, APQ, DDA |
| Noise | NHR, HNR |
| Nonlinear Dynamics | RPDE, D2, DFA, spread1, spread2, PPE |

**Top 10 by Mutual Information:** spread1, PPE, RPDE, D2, DFA, HNR, MDVP:Shimmer, MDVP:Jitter(%), Shimmer:APQ5, NHR

### Handwriting Analysis (HandPD Dataset, n=148)

**Preprocessing Pipeline:**
1. Grayscale conversion
2. Histogram Equalization
3. **Gamma Correction** (γ=1.2)
4. Gaussian Denoising (fastNlMeansDenoising)
5. Contrast Enhancement (dynamic range normalisation)
6. **CLAHE** (clipLimit=3.0, tileGridSize=8×8)
7. Brightness Normalisation (target mean=128)
8. Resize to **224×224 pixels**
9. ImageNet Normalisation (μ=[0.485,0.456,0.406], σ=[0.229,0.224,0.225])

### Multi-Modal Fusion (Section XIV)

**Weighted Average** (optimal, 99.3% accuracy):
```
p_fused = 0.38 · p_voice + 0.62 · p_handwriting
```

**Meta-Stacking Classifier:** Logistic Regression on concatenated out-of-fold predictions from all single-modality models.

### Risk Levels (Section XV-B)
| Probability | Risk Level |
|---|---|
| > 75% | 🔴 High |
| 40–75% | 🟡 Moderate |
| < 40% | 🟢 Low |

---

## 📡 API Reference

### Prediction Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/v1/predict/voice` | Voice analysis (22 features + XGBoost + SHAP) |
| POST | `/api/v1/predict/handwriting` | Handwriting analysis (CLAHE + EfficientNet + GradCAM) |
| POST | `/api/v1/predict/fusion` | Multi-modal fusion (voice + drawing) |
| POST | `/api/v1/predict/voice/all-techniques` | All 13 ML + 5 DL voice models |
| POST | `/api/v1/predict/handwriting/all-techniques` | All 3 ML + 5 DL handwriting models |

### Dashboard & Analytics

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/dashboard/stats` | Aggregate diagnostic statistics |
| GET | `/api/v1/analytics` | Full benchmark dataset + system metrics |
| GET | `/api/v1/analytics/models` | Paper performance tables (V–VIII) |
| GET | `/api/v1/history` | Paginated prediction audit log |
| GET | `/api/v1/history/{id}` | Single prediction detail with features |

### Clinical Reports

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/report/generate/{prediction_id}` | Auto-generate hospital PDF |
| POST | `/api/v1/report/custom` | Custom report with patient info + doctor notes |
| GET | `/api/v1/report/download/{filename}` | Download generated PDF |

---

## 🖥️ Frontend Pages

| Page | URL | Description |
|---|---|---|
| Landing | `/` | Hero, features, paper benchmarks |
| About | `/about` | Parkinson's disease background + AI pipeline |
| Voice Analysis | `/predict/voice` | Audio upload + XGBoost + SHAP waterfall |
| Handwriting Analysis | `/predict/handwriting` | Image upload + EfficientNet + GradCAM |
| **Fusion Engine** | `/fusion` | Combined multi-modal analysis (main feature) |
| XAI Suite | `/xai` | SHAP, LIME, GradCAM visualizations |
| Analytics | `/analytics` | Model benchmark charts (Tables V–VIII) |
| History | `/history` | Paginated prediction audit log |
| Reports | `/report` | Clinical PDF report generator |
| Dashboard | `/dashboard` | Clinical statistics overview |
| Settings | `/settings` | Fusion weights, theme configuration |
| Admin | `/admin` | System service health monitoring |

---

## 🧠 Explainable AI (XAI)

### SHAP (SHapley Additive exPlanations)
- TreeExplainer for XGBoost, LightGBM, CatBoost, Random Forest
- KernelExplainer for Transformer Classifier
- Top features: **spread1, PPE, RPDE** (consistently highest attribution)

### LIME (Local Interpretable Model-Agnostic Explanations)
- Locally faithful linear approximation around individual predictions
- Feature threshold conditions with weights

### Grad-CAM (Gradient-weighted Class Activation Mapping)
- Applied to EfficientNet-B0 final conv layer
- Highlights **jagged edges, irregular corners** in spiral drawings (tremor regions)
- ReLU activation map: `L_GradCAM = ReLU(Σ_k α_k^c · A^k)`

---

## 📄 PDF Report Contents

Each generated report includes:
1. Hospital header with Report ID and date
2. Patient demographic information
3. AI diagnosis outcome with probability and risk badge
4. Top 6 SHAP biomarker attributions table
5. Clinical recommendations and doctor notes
6. QR code with verification hash

---

## 🔧 Environment Variables

Create `backend/.env`:

```env
DATABASE_URL=sqlite:///./parkinsons.db
SECRET_KEY=your-secret-key-minimum-32-characters
REDIS_URL=redis://localhost:6379/0
ENVIRONMENT=development
FUSION_VOICE_WEIGHT=0.38
FUSION_HANDWRITING_WEIGHT=0.62
```

Create `frontend/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

---

## 📚 Datasets

| Dataset | Source | Samples | Classes |
|---|---|---|---|
| Oxford Parkinson's Voice | UCI ML Repository | 195 recordings, 31 subjects | PD (147) / Healthy (48) |
| HandPD Drawings | IEEE DataPort | 148 images, 74 subjects | PD / Healthy |

---

## 📖 Citation

```bibtex
@article{neuroscan_ai_2025,
  title   = {NeuroScan AI: Multi-Modal Parkinson's Disease Detection via Voice Biomarkers and Handwriting Analysis},
  year    = {2025},
  note    = {Achieves 99.3\% accuracy and 99.9\% ROC-AUC via weighted multi-modal fusion}
}
```

---

## 📜 License

MIT License — see [LICENSE](LICENSE) for details.

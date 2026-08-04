# Quick Command Reference - NeuroScan AI Parkinsons Detection System

## 🚀 FASTEST WAY TO RUN (1 Command - Requires Docker)

```bash
docker-compose up --build -d
```

Then visit:

- Frontend: http://localhost:3000
- API Docs: http://localhost:8000/docs

---

## ⚡ WINDOWS - MANUAL SETUP (No Docker)

### First Time Setup

```powershell
# 1. Create virtual environment
python -m venv .venv

# 2. Activate virtual environment
.\.venv\Scripts\Activate.ps1

# 3. Install backend dependencies
cd backend
pip install -r requirements.txt
cd ..

# 4. Install frontend dependencies
cd frontend
npm install
cd ..
```

### Running the Project (Always Use These Commands)

```powershell
# TERMINAL 1: Start Backend
.\.venv\Scripts\Activate.ps1
cd backend
uvicorn main:app --reload --port 8000

# TERMINAL 2: Start Frontend
cd frontend
npm run dev
```

Then visit: http://localhost:3000

---

## 🍎 macOS / 🐧 Linux - MANUAL SETUP (No Docker)

### First Time Setup

```bash
# 1. Create virtual environment
python3 -m venv .venv

# 2. Activate virtual environment
source .venv/bin/activate

# 3. Install backend dependencies
cd backend
pip install -r requirements.txt
cd ..

# 4. Install frontend dependencies
cd frontend
npm install
cd ..
```

### Running the Project (Always Use These Commands)

```bash
# TERMINAL 1: Start Backend
source .venv/bin/activate
cd backend
uvicorn main:app --reload --port 8000

# TERMINAL 2: Start Frontend
cd frontend
npm run dev
```

Then visit: http://localhost:3000

---

## 📋 USEFUL COMMANDS

### Backend Commands

```powershell
# Activate virtual environment (Windows)
.\.venv\Scripts\Activate.ps1

# Activate virtual environment (Mac/Linux)
source .venv/bin/activate

# Run backend in production
cd backend
uvicorn main:app --host 0.0.0.0 --port 8000 --workers 4

# View API documentation
# Visit: http://localhost:8000/docs
```

### Frontend Commands

```powershell
# Install/update dependencies
cd frontend
npm install

# Development server (with live reload)
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linting
npm run lint

# Type checking
npm run type-check
```

### Training Commands

```powershell
# Activate virtual environment first
.\.venv\Scripts\Activate.ps1

# Train all models
python run_training.py

# Or train individually:
cd notebooks
python 01_train_voice_model.py
python 02_train_handwriting_model.py
python 03_train_voice_dl.py
python 04_train_handwriting_dl.py
```

### Docker Commands

```bash
# Start all services
docker-compose up --build -d

# Stop all services
docker-compose down

# View logs
docker-compose logs -f

# Restart services
docker-compose restart

# Remove everything (including data)
docker-compose down -v
```

---

## 🌐 WHERE TO ACCESS

| Service            | URL                          | Purpose              |
| ------------------ | ---------------------------- | -------------------- |
| Frontend App       | http://localhost:3000        | Main UI              |
| API Docs (Swagger) | http://localhost:8000/docs   | API Documentation    |
| API ReDoc          | http://localhost:8000/redoc  | Alternative API Docs |
| MLflow             | http://localhost:5000        | Model Tracking       |
| Health Check       | http://localhost:8000/health | Backend Status       |

---

## 🎯 COMMON WORKFLOWS

### First Time Setup (Windows)

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
cd backend && pip install -r requirements.txt && cd ..
cd frontend && npm install && cd ..
# Then use "Running the Project" section above
```

### First Time Setup (Mac/Linux)

```bash
python3 -m venv .venv
source .venv/bin/activate
cd backend && pip install -r requirements.txt && cd ..
cd frontend && npm install && cd ..
# Then use "Running the Project" section above
```

### When You Restart Your Computer

```powershell
# Just run these two commands in separate terminals:
# Terminal 1:
.\.venv\Scripts\Activate.ps1
cd backend
uvicorn main:app --reload --port 8000

# Terminal 2:
cd frontend
npm run dev
```

### Add New Python Dependencies

```powershell
.\.venv\Scripts\Activate.ps1
cd backend
pip install <package-name>
pip freeze > requirements.txt
```

### Add New Node Dependencies

```powershell
cd frontend
npm install <package-name>
```

---

## ❌ TROUBLESHOOTING

### Port Already in Use (Windows)

```powershell
# Find what's using port 8000
netstat -ano | findstr :8000

# Kill the process (replace PID with actual number)
taskkill /PID <PID> /F
```

### Port Already in Use (Mac/Linux)

```bash
# Kill process on port 8000
lsof -ti :8000 | xargs kill -9
```

### Virtual Environment Won't Activate (Windows)

```powershell
# Fix execution policy
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser

# Then try again
.\.venv\Scripts\Activate.ps1
```

### Dependencies Won't Install

```powershell
# Upgrade pip first
python -m pip install --upgrade pip

# Then reinstall
cd backend
pip install -r requirements.txt --force-reinstall
```

### Node Modules Issues

```powershell
cd frontend
rm -r node_modules package-lock.json
npm install --legacy-peer-deps
```

---

## 📊 ACCESSING FEATURES

### Voice Analysis

- Upload audio: http://localhost:3000/predict/voice
- All 18 techniques: http://localhost:3000/predict/voice/all-techniques

### Handwriting Analysis

- Upload drawing: http://localhost:3000/predict/handwriting
- All 8 techniques: http://localhost:3000/predict/handwriting/all-techniques

### Multi-Modal Fusion

- Voice + Handwriting: http://localhost:3000/predict/results

### Analytics & Research

- Dashboard: http://localhost:3000/dashboard
- Analytics: http://localhost:3000/analytics
- Research (Model Comparison): http://localhost:3000/research
- Explainability (SHAP/LIME): http://localhost:3000/xai

---

## 🔗 API ENDPOINTS

### Prediction

```
POST /api/v1/predict/voice
POST /api/v1/predict/voice/all-techniques
POST /api/v1/predict/handwriting
POST /api/v1/predict/handwriting/all-techniques
POST /api/v1/predict/multi-modal
GET /api/v1/predict/techniques
```

### Other

```
GET /health                    # Backend health check
GET /api/v1/dashboard/stats    # Dashboard statistics
GET /api/v1/patients           # Patient list
POST /api/v1/patients          # Create patient
```

Full documentation: http://localhost:8000/docs

---

## 💡 TIPS

1. **Always keep Terminal 1 and Terminal 2 running** - the project needs both backend and frontend
2. **Check http://localhost:8000/health** if frontend can't connect to backend
3. **Ctrl+C** in terminal to stop the server
4. **Changes in backend code** auto-reload (due to --reload flag)
5. **Changes in frontend code** auto-reload instantly
6. **Port 3000** is for frontend, **Port 8000** is for backend - don't confuse them!

---

## 📝 NOTES

- The project uses SQLite by default (`parkinsons.db` file created automatically)
- All uploaded files go to `./uploads` directory
- Trained models go to `./models` directory
- Logs are saved to `./logs` directory
- Change `.env` file to modify configuration
- For production, set `DEBUG=false` in `.env`

---

Last Updated: June 1, 2026
Project: NeuroScan AI - Parkinson's Disease Detection

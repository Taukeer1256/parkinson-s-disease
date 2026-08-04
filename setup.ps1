# ─────────────────────────────────────────────────────────────
# Parkinson's AI Full-Stack Setup Script (Windows PowerShell)
# ─────────────────────────────────────────────────────────────

$Host.UI.RawUI.WindowTitle = "🧠 Parkinson's AI Setup"
Clear-Host

Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "     🧠 Parkinson's Disease Detection AI Setup Script     " -ForegroundColor Cyan -Bold
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "Operating System: Windows" -ForegroundColor Gray
Write-Host "CWD: $PSScriptRoot" -ForegroundColor Gray
Write-Host ""

# ─── 1. Check Prerequisites ────────────────────────────────────
Write-Host "🔍 Checking Prerequisites..." -ForegroundColor Yellow

$python = Get-Command python.exe -ErrorAction SilentlyContinue
if (-not $python) {
    Write-Error "❌ Python is not installed or not in PATH! Please install Python 3.10+."
    Exit
}
$pythonVersion = python --version
Write-Host "✅ Python found: $pythonVersion" -ForegroundColor Green

$node = Get-Command node.exe -ErrorAction SilentlyContinue
if (-not $node) {
    Write-Warning "⚠️ Node.js is not installed! Frontend will require Node 18+ to run locally."
} else {
    $nodeVersion = node --version
    Write-Host "✅ Node.js found: $nodeVersion" -ForegroundColor Green
}

$docker = Get-Command docker.exe -ErrorAction SilentlyContinue
if (-not $docker) {
    Write-Warning "⚠️ Docker is not installed or not running! Docker Compose deployment won't work."
} else {
    Write-Host "✅ Docker found" -ForegroundColor Green
}

# ─── 2. Create Python Virtual Environment ─────────────────────
Write-Host ""
Write-Host "🐍 Creating Python Virtual Environment..." -ForegroundColor Yellow
if (-not (Test-Path "venv")) {
    python -m venv venv
    Write-Host "✅ Virtual environment created at .\venv" -ForegroundColor Green
} else {
    Write-Host "ℹ️ Virtual environment already exists at .\venv" -ForegroundColor Gray
}

# ─── 3. Upgrade Pip & Build Tools ──────────────────────────────
Write-Host ""
Write-Host "📦 Upgrading package managers and build tools..." -ForegroundColor Yellow
& ".\venv\Scripts\python.exe" -m pip install --upgrade pip setuptools wheel
Write-Host "✅ Pip upgraded" -ForegroundColor Green

# ─── 4. Install PyTorch with CUDA support ──────────────────────
Write-Host ""
Write-Host "🔥 Installing PyTorch (CUDA-enabled if possible)..." -ForegroundColor Yellow
Write-Host "Checking for GPU (NVIDIA CUDA)..." -ForegroundColor Gray

# Simple script to check CUDA status via Python/Windows
$gpuCheck = & ".\venv\Scripts\python.exe" -c "
try:
    import torch
    print('installed')
except:
    print('none')
"

if ($gpuCheck -ne "installed") {
    $nvidiaGpu = Get-CimInstance Win32_VideoController | Where-Object { $_.Name -like "*NVIDIA*" }
    if ($nvidiaGpu) {
        Write-Host "🚀 NVIDIA GPU Detected ($($nvidiaGpu.Name))! Installing PyTorch with CUDA 12.1 support..." -ForegroundColor Green
        & ".\venv\Scripts\pip.exe" install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cu121
    } else {
        Write-Host "ℹ️ No NVIDIA GPU detected. Installing CPU-only PyTorch..." -ForegroundColor Gray
        & ".\venv\Scripts\pip.exe" install torch torchvision torchaudio
    }
} else {
    Write-Host "✅ PyTorch already installed" -ForegroundColor Gray
}

# ─── 5. Install Backend Python Dependencies ───────────────────
Write-Host ""
Write-Host "📚 Installing Python packages from backend/requirements.txt..." -ForegroundColor Yellow
& ".\venv\Scripts\pip.exe" install -r backend/requirements.txt
Write-Host "✅ Backend packages installed successfully!" -ForegroundColor Green

# ─── 6. Create Directories & Setup Local Env ──────────────────
Write-Host ""
Write-Host "📂 Creating workspace directories..." -ForegroundColor Yellow
$directories = @("backend/uploads", "backend/models", "backend/outputs", "backend/logs", "graphs")
foreach ($dir in $directories) {
    if (-not (Test-Path $dir)) {
        New-Item -ItemType Directory -Path $dir -Force | Out-Null
        Write-Host "Created: $dir" -ForegroundColor Gray
    }
}

if (-not (Test-Path "backend/.env")) {
    Copy-Item "backend/.env.example" "backend/.env"
    Write-Host "✅ Created backend/.env from .env.example" -ForegroundColor Green
}

# ─── 7. Install Frontend Packages ──────────────────────────────
if ($node) {
    Write-Host ""
    Write-Host "⚛️ Installing Next.js Frontend dependencies..." -ForegroundColor Yellow
    Push-Location frontend
    npm install
    Pop-Location
    Write-Host "✅ Frontend dependencies installed successfully!" -ForegroundColor Green
}

# ─── 8. Setup verification and final summary ───────────────────
Write-Host ""
Write-Host "==========================================================" -ForegroundColor Green
Write-Host " 🎉 PARKINSON'S AI ENVIRONMENT SETUP COMPLETED SUCCESSFULLY! " -ForegroundColor Green -Bold
Write-Host "==========================================================" -ForegroundColor Green
Write-Host ""
Write-Host "How to run the full stack:" -ForegroundColor White
Write-Host "  1. Activate Virtual Environment:" -ForegroundColor Gray
Write-Host "     powershell:  .\\venv\\Scripts\\Activate.ps1" -ForegroundColor Cyan
Write-Host "     cmd:         .\\venv\\Scripts\\activate.bat" -ForegroundColor Cyan
Write-Host "  2. Start FastAPI Backend:" -ForegroundColor Gray
Write-Host "     cd backend" -ForegroundColor Cyan
Write-Host "     uvicorn main:app --reload --port 8000" -ForegroundColor Cyan
Write-Host "  3. Start Next.js Frontend:" -ForegroundColor Gray
Write-Host "     cd frontend" -ForegroundColor Cyan
Write-Host "     npm run dev" -ForegroundColor Cyan
Write-Host ""
Write-Host "Docker Compose deployment:" -ForegroundColor White
Write-Host "  docker-compose up --build -d" -ForegroundColor Cyan
Write-Host ""
Write-Host "Train your models:" -ForegroundColor White
Write-Host "  python notebooks/01_train_voice_model.py" -ForegroundColor Cyan
Write-Host "  python notebooks/02_train_handwriting_model.py" -ForegroundColor Cyan
Write-Host "==========================================================" -ForegroundColor Green

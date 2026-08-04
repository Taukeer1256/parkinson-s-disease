# 🚀 Free Cloud Deployment Guide — NeuroScan AI

This guide walks you through hosting both your **FastAPI Backend** and **Next.js Frontend** live on the internet **100% free forever**.

---

## 📌 Deployment Overview

| Component | Service | Price | Link / Host Type |
|---|---|---|---|
| **Frontend** | [Vercel](https://vercel.com) | **Free** | Next.js Hosting (`.vercel.app`) |
| **Backend** | [Render](https://render.com) or [Hugging Face](https://huggingface.co) | **Free** | Python / Docker Web Service |

---

## Step 1: Push Project to GitHub

If you haven't pushed your project to GitHub yet, run these commands:

```bash
git init
git add .
git commit -m "Prepare project for free cloud deployment"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
git push -u origin main
```

---

## Step 2: Deploy Backend (FastAPI + Machine Learning)

### Option A: Render.com (Recommended — 1-Click Setup)

1. Sign up at [Render.com](https://render.com) using your GitHub account.
2. Click **New +** → **Blueprint**.
3. Connect your GitHub repository (`YOUR_REPO_NAME`).
4. Render will automatically detect `render.yaml` and configure the **neuroscan-ai-backend** service!
5. Click **Apply**.
6. Once deployed (~3 minutes), Render will give you your live API URL:
   `https://neuroscan-ai-backend.onrender.com`

---

### Option B: Hugging Face Spaces (Best for Heavy ML — 16 GB RAM Free)

1. Sign up at [Hugging Face](https://huggingface.co).
2. Click **New Space** → Name it `neuroscan-ai-backend`.
3. Select SDK: **Docker** (Blank).
4. Upload the contents of your `backend/` folder.
5. Hugging Face will automatically build your Docker container and give you a free HTTPS API endpoint:
   `https://YOUR_USERNAME-neuroscan-ai-backend.hf.space`

---

## Step 3: Deploy Frontend (Next.js) on Vercel

1. Sign up at [Vercel.com](https://vercel.com) with GitHub.
2. Click **Add New Project** → Select your GitHub repository.
3. In the configuration screen:
   - **Framework Preset**: `Next.js`
   - **Root Directory**: Click `Edit` and select **`frontend`**.
4. Expand **Environment Variables** and add:
   - **Name**: `NEXT_PUBLIC_API_URL`
   - **Value**: `https://neuroscan-ai-backend.onrender.com` (Your Backend URL from Step 2)
5. Click **Deploy**.

Vercel will build your site in ~1 minute and provide your live link (e.g., `https://neuroscan-ai.vercel.app`).

---

## Step 4: Verify Deployment

1. Open your Vercel URL (`https://your-app.vercel.app`).
2. Test a **Voice Dysphonia Prediction** or **Handwriting Spiral Analysis**.
3. Check the **Dashboard** and **XAI Explainability** reports to ensure full-stack connectivity.

---

## 🛠️ Summary of Files Created for Deployment
- [`render.yaml`](file:///e:/Parkinsions/render.yaml): Render Blueprint for backend deployment.
- [`frontend/vercel.json`](file:///e:/Parkinsions/frontend/vercel.json): Vercel configuration for Next.js.
- [`backend/Dockerfile`](file:///e:/Parkinsions/backend/Dockerfile): Production Docker container for FastAPI & PyTorch.

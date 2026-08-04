import axios from "axios";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

const api = axios.create({
  baseURL: `${API_URL}/api/v1`,
  timeout: 60000,
  headers: { "Content-Type": "application/json" },
});

// Auth token interceptor
api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("access_token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Voice Prediction
export const predictVoice = async (file: File, includeExplainability = true) => {
  const form = new FormData();
  form.append("file", file);
  const { data } = await api.post(
    `/predict/voice?include_explainability=${includeExplainability}`,
    form,
    { headers: { "Content-Type": "multipart/form-data" } }
  );
  return data;
};

// Handwriting Prediction
export const predictHandwriting = async (file: File, drawingType = "spiral") => {
  const form = new FormData();
  form.append("file", file);
  const { data } = await api.post(
    `/predict/handwriting?drawing_type=${drawingType}`,
    form,
    { headers: { "Content-Type": "multipart/form-data" } }
  );
  return data;
};

// Multi-Modal Fusion Prediction
export const predictMultiModal = async (voiceFile: File, drawingFile: File, fusionMethod = "weighted_average") => {
  const form = new FormData();
  form.append("voice_file", voiceFile);
  form.append("drawing_file", drawingFile);
  const { data } = await api.post(
    `/predict/fusion?fusion_method=${fusionMethod}`,
    form,
    { headers: { "Content-Type": "multipart/form-data" } }
  );
  return data;
};

// Dashboard Stats
export const getDashboardStats = () => api.get("/dashboard/stats").then((r) => r.data);
export const getRecentPredictions = (limit = 10) => api.get(`/dashboard/recent?limit=${limit}`).then((r) => r.data);
export const getRiskDistribution = () => api.get("/dashboard/risk-distribution").then((r) => r.data);

// Analytics
export const getAnalytics = () => api.get("/analytics").then((r) => r.data);
export const getModelBenchmarks = () => api.get("/analytics/models").then((r) => r.data);

// History
export const getHistory = (skip = 0, limit = 20, modality?: string, riskLevel?: string) => {
  const params = new URLSearchParams({ skip: String(skip), limit: String(limit) });
  if (modality) params.append("modality", modality);
  if (riskLevel) params.append("risk_level", riskLevel);
  return api.get(`/history?${params.toString()}`).then((r) => r.data);
};

export const getHistoryDetail = (id: number) => api.get(`/history/${id}`).then((r) => r.data);

// PDF Reports
export const generatePDFReport = (predictionId: number) => api.get(`/report/generate/${predictionId}`).then((r) => r.data);
export const generateCustomPDFReport = (data: Record<string, any>) => api.post("/report/custom", data).then((r) => r.data);

// Patients
export const getPatients = () => api.get("/patients").then((r) => r.data);
export const getPatient = (id: number) => api.get(`/patients/${id}`).then((r) => r.data);
export const createPatient = (data: Record<string, any>) => api.post("/patients", data).then((r) => r.data);
export const deletePatient = (id: number) => api.delete(`/patients/${id}`).then((r) => r.data);

// Auth
export const login = (username: string, password: string) => {
  const form = new FormData();
  form.append("username", username);
  form.append("password", password);
  return api.post("/auth/login", form, { headers: { "Content-Type": "multipart/form-data" } }).then((r) => r.data);
};
export const register = (data: Record<string, any>) => api.post("/auth/register", data).then((r) => r.data);
export const getMe = () => api.get("/auth/me").then((r) => r.data);

export default api;

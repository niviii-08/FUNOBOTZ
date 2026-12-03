import axios from 'axios';

const BASE_URL = process.env.REACT_APP_API_URL || '/api';

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 35000,
  headers: { 'Content-Type': 'application/json' },
});

// Response interceptor for error normalization
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message =
      error.response?.data?.error?.message ||
      error.message ||
      'Something went wrong. Please try again.';
    return Promise.reject(new Error(message));
  }
);

// ─── Kit APIs ─────────────────────────────────────────────────────────────────
export const validateKit = (kitId) =>
  api.post('/kit/validate', { kitId });

export const getAllKits = () =>
  api.get('/kit');

export const getDataset = (kitId) =>
  api.get(`/kit/dataset/${kitId}`);

export const getRobotInfo = (kitId) =>
  api.get(`/kit/info/${kitId}`);

// ─── Chat APIs ────────────────────────────────────────────────────────────────
export const sendMessage = ({ message, kitId, sessionId, stage }) =>
  api.post('/chat', { message, kitId, sessionId, stage });

// ─── Session APIs ─────────────────────────────────────────────────────────────
export const startSession = (kitId, stage = 'beginner') =>
  api.post('/session/start', { kitId, stage });

export const getSession = (sessionId) =>
  api.get(`/session/${sessionId}`);

export const updateStage = (sessionId, stage) =>
  api.patch(`/session/${sessionId}/stage`, { stage });

export const deleteSession = (sessionId) =>
  api.delete(`/session/${sessionId}`);

// ─── Health ───────────────────────────────────────────────────────────────────
export const healthCheck = () =>
  api.get('/health');

export default api;

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';

export const API_ENDPOINTS = {
  login: `${API_BASE_URL}/api/auth/login`,
  register: `${API_BASE_URL}/api/auth/register`,
  createLearningPath: `${API_BASE_URL}/api/learning-path`,
  getJobStatus: (jobId) => `${API_BASE_URL}/api/learning-path/${jobId}`,
  getJobResult: (jobId) => `${API_BASE_URL}/api/learning-path/${jobId}/result`,
  history: `${API_BASE_URL}/api/learning-path/history`,
  health: `${API_BASE_URL}/api/health`,
};


import axios from 'axios';

const renderApiBaseUrl = 'https://kamaleshct1-1.onrender.com/api';
const configuredApiUrl = import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, '');
const configuredApiBaseUrl = configuredApiUrl
  ? configuredApiUrl.endsWith('/api') ? configuredApiUrl : `${configuredApiUrl}/api`
  : '';
const invalidProductionApiUrl = Boolean(
  import.meta.env.PROD && configuredApiUrl && configuredApiBaseUrl !== renderApiBaseUrl,
);

if (invalidProductionApiUrl) {
  console.error('VITE_API_URL must target the configured Render API in production. Using the configured Render backend.');
}

const apiBaseUrl = import.meta.env.PROD
  ? (invalidProductionApiUrl || !configuredApiUrl ? renderApiBaseUrl : configuredApiBaseUrl)
  : (configuredApiBaseUrl || '/api');

const api = axios.create({
  baseURL: apiBaseUrl,
  timeout: 30000
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('skillconnect_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export function getErrorMessage(error) {
  if (error.response?.data?.message) return error.response.data.message;
  if (error.code === 'ECONNABORTED') return 'The request timed out. Please try again.';
  if (!error.response) return 'Cannot reach SkillConnect. Check your internet connection.';
  return 'Something went wrong. Please try again.';
}

export default api;

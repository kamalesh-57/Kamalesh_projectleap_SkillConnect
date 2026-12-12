
import axios from 'axios';

const renderApiUrl = 'https://kamaleshct1-1.onrender.com';
const configuredApiUrl = import.meta.env.VITE_API_URL?.trim();
const invalidProductionApiUrl = Boolean(
  import.meta.env.PROD && configuredApiUrl && !/^https:\/\//i.test(configuredApiUrl),
);

if (invalidProductionApiUrl) {
  console.error('VITE_API_URL must be an absolute HTTPS backend URL in production. Using the configured Render backend.');
}

const apiUrl = invalidProductionApiUrl
  ? renderApiUrl
  : configuredApiUrl || (import.meta.env.DEV ? '/api' : renderApiUrl);
const apiBaseUrl = apiUrl.replace(/\/+$/, '');

const api = axios.create({
  baseURL: apiBaseUrl.endsWith('/api') ? apiBaseUrl : `${apiBaseUrl}/api`,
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

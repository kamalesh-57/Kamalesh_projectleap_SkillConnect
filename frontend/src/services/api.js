
import axios from 'axios';

const api = axios.create({
  baseURL: 'https://kamaleshct1-1.onrender.com/api',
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

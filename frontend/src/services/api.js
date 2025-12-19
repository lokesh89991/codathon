import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests if available
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle 401 errors (unauthorized)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (email, password) =>
    api.post('/auth/register', { email, password }),
  
  login: async (email, password) => {
    const formData = new FormData();
    formData.append('username', email);
    formData.append('password', password);
    return api.post('/auth/login', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },
};

// Generate API
export const generateAPI = {
  generate: (role, difficulty) =>
    api.post('/generate', { role, difficulty }),
};

// Question Sets API
export const questionSetsAPI = {
  create: (questionSet) =>
    api.post('/question-sets', questionSet),
  
  list: () =>
    api.get('/question-sets'),
  
  get: (id) =>
    api.get(`/question-sets/${id}`),
  
  search: (query) =>
    api.get(`/question-sets/search?q=${encodeURIComponent(query)}`),
  
  exportCSV: (id) =>
    api.get(`/question-sets/${id}/export/csv`, {
      responseType: 'blob',
    }),
};

export default api;


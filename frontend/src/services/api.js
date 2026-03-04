import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
});

api.interceptors.request.use(
  (config) => {
    const token = sessionStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export const register = async (formData) => {
  const response = await api.post('/register/', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  return response.data;
};

export const login = async (email, password) => {
  const response = await api.post('/login/', { email, password });
  return response.data;
};

export const getDashboard = async () => {
  const response = await api.get('/dashboard/');
  return response.data;
};

export const uploadPhoto = async (formData) => {
  const response = await api.post('/upload/', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  return response.data;
};

export const getFeed = async () => {
  const response = await api.get('/feed/');
  return response.data;
};

export const getAlerts = async () => {
  const response = await api.get('/alerts/');
  return response.data;
};

export const approvePhoto = async (photoId) => {
  const response = await api.post(`/photo/${photoId}/approve/`);
  return response.data;
};

export const rejectPhoto = async (photoId) => {
  const response = await api.post(`/photo/${photoId}/reject/`);
  return response.data;
};

export const getMyPhotos = async () => {
  const response = await api.get('/my-photos/');
  return response.data;
};

export const deletePhoto = async (photoId) => {
  const response = await api.delete(`/photo/${photoId}/delete/`);
  return response.data;
};

export default api;

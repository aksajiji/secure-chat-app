import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

export const authApi = {
  register: (data) => api.post('/auth/register', data).then((r) => r.data),
  login: (data) => api.post('/auth/login', data).then((r) => r.data),
  getMe: (token) =>
    api.get('/auth/me', { headers: { Authorization: `Bearer ${token}` } }).then((r) => r.data),
  getUsers: (token) =>
    api.get('/auth/users', { headers: { Authorization: `Bearer ${token}` } }).then((r) => r.data),
  updateProfile: (formData, token) =>
    api
      .patch('/auth/profile', formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data',
        },
      })
      .then((r) => r.data),
};
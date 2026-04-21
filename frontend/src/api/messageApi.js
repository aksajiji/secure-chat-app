import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

const getAuthHeader = (token) => ({ Authorization: `Bearer ${token}` });

export const messageApi = {
  sendMessage: (data, token) =>
    api.post('/messages/send', data, { headers: getAuthHeader(token) }).then((r) => r.data),

  sendImage: (formData, token) =>
    api
      .post('/messages/send-image', formData, {
        headers: { ...getAuthHeader(token), 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data),

  getConversation: (userId, token, page = 1) =>
    api
      .get(`/messages/conversation/${userId}`, {
        headers: getAuthHeader(token),
        params: { page, limit: 50 },
      })
      .then((r) => r.data),

  searchMessages: (userId, query, token) =>
    api
      .get(`/messages/search/${userId}`, {
        headers: getAuthHeader(token),
        params: { q: query },
      })
      .then((r) => r.data),

  getUnreadCounts: (token) =>
    api.get('/messages/unread', { headers: getAuthHeader(token) }).then((r) => r.data),

  deleteMessage: (messageId, token) =>
    api.delete(`/messages/${messageId}`, { headers: getAuthHeader(token) }).then((r) => r.data),

  reactToMessage: (messageId, emoji, token) =>
    api
      .post(`/messages/${messageId}/react`, { emoji }, { headers: getAuthHeader(token) })
      .then((r) => r.data),

  markRead: (conversationId, token) =>
    api
      .patch(`/messages/read/${conversationId}`, {}, { headers: getAuthHeader(token) })
      .then((r) => r.data),
};
import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

const getAuthHeader = (token) => ({ Authorization: `Bearer ${token}` });

export const messageApi = {
  /**
   * Send a pre-encrypted message to the server.
   * @param {{ recipientId: string, encryptedContent: string, iv: string }} data
   * @param {string} token
   */
  sendMessage: (data, token) =>
    api
      .post('/messages/send', data, { headers: getAuthHeader(token) })
      .then((res) => res.data),

  /**
   * Fetch conversation — returns raw ciphertext.
   * Client is responsible for decryption.
   */
  getConversation: (userId, token, page = 1) =>
    api
      .get(`/messages/conversation/${userId}`, {
        headers: getAuthHeader(token),
        params: { page, limit: 50 },
      })
      .then((res) => res.data),

  markRead: (conversationId, token) =>
    api
      .patch(`/messages/read/${conversationId}`, {}, { headers: getAuthHeader(token) })
      .then((res) => res.data),
};
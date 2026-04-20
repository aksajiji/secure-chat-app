import { useState, useCallback, useEffect, useRef } from 'react';
import { messageApi } from '../api/messageApi';
import { decryptMessage } from '../utils/cryptoUtils';

/**
 * All decryption happens inside this hook.
 * Raw ciphertext comes from the API/socket.
 * By the time a message leaves this hook it has a .content field (plaintext).
 * The server at no point has access to plaintext.
 */
export const useMessages = (selectedUser, token) => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const decryptSingle = useCallback((msg) => {
    const content = decryptMessage(msg.encryptedContent, msg.iv);
    return { ...msg, content };
  }, []);

  const fetchMessages = useCallback(
    async (userId) => {
      if (!userId || !token) return;
      setLoading(true);
      setError(null);
      try {
        const response = await messageApi.getConversation(userId, token);
        // Server returns ciphertext — decrypt every message here on the client
        const decrypted = response.data.messages.map(decryptSingle);
        setMessages(decrypted);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load messages');
      } finally {
        setLoading(false);
      }
    },
    [token, decryptSingle]
  );

  useEffect(() => {
    if (selectedUser) {
      setMessages([]);
      fetchMessages(selectedUser._id);
    }
  }, [selectedUser, fetchMessages]);

  /**
   * Add a locally-originated message (optimistic update).
   * Already has plaintext content since the sender typed it.
   */
  const addMessage = useCallback((message) => {
    setMessages((prev) => {
      // Deduplicate by _id
      if (prev.some((m) => m._id === message._id)) return prev;
      return [...prev, message];
    });
  }, []);

  /**
   * Replace an optimistic message with the server-confirmed version.
   */
  const confirmMessage = useCallback((tempId, serverMessage) => {
    setMessages((prev) =>
      prev.map((m) =>
        m._id === tempId ? { ...serverMessage, content: m.content } : m
      )
    );
  }, []);

  /**
   * Handle an incoming encrypted message from socket.
   * Decrypt it here — never ask the server to decrypt.
   */
  const addIncomingMessage = useCallback(
    (data) => {
      const { encryptedContent, iv } = data;
      const decryptedMsg = decryptSingle(data);

      setMessages((prev) => {
        // Deduplicate by _id if server already persisted it
        if (data._id && prev.some((m) => m._id === data._id)) {
          return prev;
        }
        return [...prev, decryptedMsg];
      });
    },
    [decryptSingle]
  );

  /**
   * Update message delivery/read status.
   */
  const updateMessageStatus = useCallback((messageId, status) => {
    setMessages((prev) =>
      prev.map((m) => (m._id === messageId ? { ...m, status } : m))
    );
  }, []);

  const updateBulkStatus = useCallback((conversationId, status) => {
    setMessages((prev) =>
      prev.map((m) =>
        m.conversationId === conversationId && m.status !== 'read'
          ? { ...m, status }
          : m
      )
    );
  }, []);

  return {
    messages,
    loading,
    error,
    addMessage,
    confirmMessage,
    addIncomingMessage,
    updateMessageStatus,
    updateBulkStatus,
    fetchMessages,
  };
};
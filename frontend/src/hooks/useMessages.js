import { useState, useCallback, useEffect } from 'react';
import { messageApi } from '../api/messageApi';
import { decryptMessage } from '../utils/cryptoUtils';

export const useMessages = (selectedUser, token) => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const decryptSingle = useCallback((msg) => {
    if (msg.isDeleted) return { ...msg, content: null };
    if (msg.messageType === 'image') return { ...msg, content: null };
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

  const addMessage = useCallback((message) => {
    setMessages((prev) => {
      if (prev.some((m) => m._id === message._id)) return prev;
      return [...prev, message];
    });
  }, []);

  const confirmMessage = useCallback((tempId, serverMessage) => {
    setMessages((prev) =>
      prev.map((m) =>
        m._id === tempId ? { ...serverMessage, content: m.content } : m
      )
    );
  }, []);

  const addIncomingMessage = useCallback(
    (data) => {
      const decryptedMsg = decryptSingle(data);
      setMessages((prev) => {
        if (data._id && prev.some((m) => m._id === data._id)) return prev;
        return [...prev, decryptedMsg];
      });
    },
    [decryptSingle]
  );

  const updateMessageStatus = useCallback((messageId, status) => {
    setMessages((prev) =>
      prev.map((m) => (m._id === messageId ? { ...m, status } : m))
    );
  }, []);

  const updateBulkStatus = useCallback((conversationId, status) => {
    setMessages((prev) =>
      prev.map((m) =>
        m.conversationId === conversationId && m.status !== 'read' ? { ...m, status } : m
      )
    );
  }, []);

  const removeMessage = useCallback((messageId) => {
    setMessages((prev) =>
      prev.map((m) =>
        m._id === messageId ? { ...m, isDeleted: true, content: null } : m
      )
    );
  }, []);

  const updateReactions = useCallback((messageId, reactions) => {
    setMessages((prev) =>
      prev.map((m) => (m._id === messageId ? { ...m, reactions } : m))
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
    removeMessage,
    updateReactions,
    fetchMessages,
  };
};
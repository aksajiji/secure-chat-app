import React, { useState, useCallback, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useMessages } from '../hooks/useMessages';
import { useSocket } from '../hooks/useSocket';
import { useSocketContext } from '../context/SocketContext';
import { encryptMessage, selfTest } from '../utils/cryptoUtils';
import Sidebar from '../components/layout/Sidebar';
import Header from '../components/layout/Header';
import ChatWindow from '../components/chat/ChatWindow';
import MessageInput from '../components/chat/MessageInput';
import { authApi } from '../api/authApi';
import { MessageSquare } from 'lucide-react';

const ChatPage = () => {
  const { user, token } = useAuth();
  const { socket } = useSocketContext();
  const [selectedUser, setSelectedUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [onlineUsers, setOnlineUsers] = useState({});
  const [typingUsers, setTypingUsers] = useState({});
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const {
    messages,
    loading,
    addMessage,
    confirmMessage,
    addIncomingMessage,
    updateMessageStatus,
    updateBulkStatus,
  } = useMessages(selectedUser, token);

  // Run crypto self-test once on mount in development
  useEffect(() => {
    if (import.meta.env.DEV) {
      const ok = selfTest();
      if (!ok) {
        console.error(
          'FATAL: AES self-test failed. Check VITE_ENCRYPTION_KEY in frontend .env'
        );
      }
    }
  }, []);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await authApi.getUsers(token);
        const userList = res.data.users;
        setUsers(userList);
        const statusMap = {};
        userList.forEach((u) => {
          statusMap[u._id] = u.isOnline;
        });
        setOnlineUsers(statusMap);
      } catch (err) {
        console.error('Failed to fetch users:', err);
      }
    };
    if (token) fetchUsers();
  }, [token]);

  const handleUserStatus = useCallback(({ userId, isOnline }) => {
    setOnlineUsers((prev) => ({ ...prev, [userId]: isOnline }));
  }, []);

  /**
   * Incoming message from socket: ciphertext arrives here,
   * addIncomingMessage decrypts it inside useMessages hook.
   */
  const handleIncomingMessage = useCallback(
    (data) => {
      if (selectedUser && data.sender === selectedUser._id) {
        addIncomingMessage(data);
        // Notify sender we received it
        if (socket) {
          socket.emit('message:read', {
            conversationId: data.conversationId,
            senderId: data.sender,
          });
        }
      }
    },
    [selectedUser, addIncomingMessage, socket]
  );

  /**
   * Server confirmed our sent message with a real DB _id.
   * Replace the optimistic message.
   */
  const handleMessageSent = useCallback(
    (data) => {
      if (data.tempId) {
        confirmMessage(data.tempId, data);
      }
    },
    [confirmMessage]
  );

  const handleMessageStatus = useCallback(
    ({ messageId, status }) => {
      updateMessageStatus(messageId, status);
    },
    [updateMessageStatus]
  );

  const handleBulkStatus = useCallback(
    ({ conversationId, status }) => {
      updateBulkStatus(conversationId, status);
    },
    [updateBulkStatus]
  );

  const handleTypingUpdate = useCallback(({ userId, isTyping }) => {
    setTypingUsers((prev) => ({ ...prev, [userId]: isTyping }));
  }, []);

  const handleSocketError = useCallback(({ error }) => {
    console.error('Socket message error:', error);
  }, []);

  useSocket('user:status', handleUserStatus);
  useSocket('message:receive', handleIncomingMessage);
  useSocket('message:sent', handleMessageSent);
  useSocket('message:status', handleMessageStatus);
  useSocket('message:status_bulk', handleBulkStatus);
  useSocket('typing:update', handleTypingUpdate);
  useSocket('message:error', handleSocketError);

  /**
   * Send flow:
   * 1. Encrypt plaintext on the client using AES-256-CBC
   * 2. Create optimistic message with plaintext (for immediate UI update)
   * 3. Emit encrypted payload to socket (server relays ciphertext only)
   * 4. Server confirms with real _id via 'message:sent' event
   * 5. Server never sees plaintext at any point
   */
  const handleSendMessage = useCallback(
    (content) => {
      if (!selectedUser || !content.trim() || !socket) return;

      let encrypted;
      try {
        encrypted = encryptMessage(content.trim());
      } catch (err) {
        console.error('Encryption failed:', err.message);
        return;
      }

      const { encryptedContent, iv } = encrypted;
      const tempId = `optimistic_${Date.now()}_${Math.random().toString(36).slice(2)}`;

      // Optimistic update — show message immediately with plaintext
      const optimisticMessage = {
        _id: tempId,
        sender: user._id,
        recipient: selectedUser._id,
        content: content.trim(), // plaintext for display
        encryptedContent,
        iv,
        status: 'sent',
        createdAt: new Date().toISOString(),
      };

      addMessage(optimisticMessage);

      // Send ONLY ciphertext to the server via socket
      socket.emit('message:send', {
        recipientId: selectedUser._id,
        encryptedContent,
        iv,
        tempId,
      });
    },
    [selectedUser, user, socket, addMessage]
  );

  const handleTyping = useCallback(
    (isTyping) => {
      if (!selectedUser || !socket) return;
      socket.emit(isTyping ? 'typing:start' : 'typing:stop', {
        recipientId: selectedUser._id,
      });
    },
    [selectedUser, socket]
  );

  const isSelectedUserTyping = selectedUser ? typingUsers[selectedUser._id] : false;
  const isSelectedUserOnline = selectedUser ? onlineUsers[selectedUser._id] : false;

  return (
    <div style={styles.container}>
      <Sidebar
        users={users}
        selectedUser={selectedUser}
        onSelectUser={setSelectedUser}
        onlineUsers={onlineUsers}
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen((prev) => !prev)}
        currentUser={user}
      />

      <div style={styles.main}>
        {selectedUser ? (
          <>
            <Header
              selectedUser={selectedUser}
              isOnline={isSelectedUserOnline}
              isTyping={isSelectedUserTyping}
              onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
            />
            <ChatWindow
              messages={messages}
              loading={loading}
              currentUserId={user._id}
            />
            <MessageInput onSend={handleSendMessage} onTyping={handleTyping} />
          </>
        ) : (
          <div style={styles.emptyState}>
            <div style={styles.emptyIcon}>
              <MessageSquare size={48} color="var(--text-muted)" strokeWidth={1} />
            </div>
            <h2 style={styles.emptyTitle}>Select a conversation</h2>
            <p style={styles.emptyText}>
              Choose a user from the sidebar to start an encrypted chat
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

const styles = {
  container: {
    display: 'flex',
    height: '100vh',
    overflow: 'hidden',
    backgroundColor: 'var(--bg-primary)',
  },
  main: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
    minWidth: 0,
  },
  emptyState: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '12px',
    backgroundColor: 'var(--bg-secondary)',
  },
  emptyIcon: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '80px',
    height: '80px',
    borderRadius: 'var(--radius-xl)',
    backgroundColor: 'var(--bg-tertiary)',
    marginBottom: '8px',
  },
  emptyTitle: {
    fontSize: '20px',
    fontWeight: '600',
    color: 'var(--text-primary)',
  },
  emptyText: {
    fontSize: '14px',
    color: 'var(--text-muted)',
  },
};

export default ChatPage;
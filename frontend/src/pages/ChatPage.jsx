import React, { useState, useCallback, useEffect, useRef } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useMessages } from '../hooks/useMessages';
import { useSocket } from '../hooks/useSocket';
import { useSocketContext } from '../context/SocketContext';
import { encryptMessage, selfTest } from '../utils/cryptoUtils';
import Sidebar from '../components/layout/Sidebar';
import Header from '../components/layout/Header';
import ChatWindow from '../components/chat/ChatWindow';
import MessageInput from '../components/chat/MessageInput';
import ProfileModal from '../components/ui/ProfileModal';
import Toast from '../components/ui/Toast';
import { authApi } from '../api/authApi';
import { messageApi } from '../api/messageApi';
import { MessageSquare } from 'lucide-react';

const ChatPage = () => {
  const { user, token, updateUser } = useAuth();
  const { socket } = useSocketContext();
  const [selectedUser, setSelectedUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [onlineUsers, setOnlineUsers] = useState({});
  const [typingUsers, setTypingUsers] = useState({});
  const [unreadCounts, setUnreadCounts] = useState({});
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [profileOpen, setProfileOpen] = useState(false);
  const [toasts, setToasts] = useState([]);

  const {
    messages,
    loading,
    addMessage,
    confirmMessage,
    addIncomingMessage,
    updateMessageStatus,
    updateBulkStatus,
    removeMessage,
    updateReactions,
  } = useMessages(selectedUser, token);

  const addToast = useCallback((message, type = 'info') => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3500);
  }, []);

  useEffect(() => {
    if (import.meta.env.DEV) {
      const ok = selfTest();
      if (!ok) addToast('Crypto self-test failed. Check VITE_ENCRYPTION_KEY', 'error');
    }
  }, []);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await authApi.getUsers(token);
        const userList = res.data.users;
        setUsers(userList);
        const statusMap = {};
        userList.forEach((u) => { statusMap[u._id] = u.isOnline; });
        setOnlineUsers(statusMap);
      } catch {
        addToast('Failed to load users', 'error');
      }
    };
    const fetchUnread = async () => {
      try {
        const res = await messageApi.getUnreadCounts(token);
        setUnreadCounts(res.data.counts);
      } catch {}
    };
    if (token) {
      fetchUsers();
      fetchUnread();
    }
  }, [token]);

  const handleSelectUser = useCallback(async (user) => {
    setSelectedUser(user);
    setUnreadCounts((prev) => ({ ...prev, [user._id]: 0 }));
  }, []);

  const handleUserStatus = useCallback(({ userId, isOnline }) => {
    setOnlineUsers((prev) => ({ ...prev, [userId]: isOnline }));
    setUsers((prev) =>
      prev.map((u) => (u._id === userId ? { ...u, isOnline } : u))
    );
  }, []);

  const handleIncomingMessage = useCallback(
    (data) => {
      if (selectedUser && data.sender === selectedUser._id) {
        addIncomingMessage(data);
        if (socket) {
          socket.emit('message:read', {
            conversationId: data.conversationId,
            senderId: data.sender,
          });
        }
      } else {
        setUnreadCounts((prev) => ({
          ...prev,
          [data.sender]: (prev[data.sender] || 0) + 1,
        }));
        const senderUser = users.find((u) => u._id === data.sender);
        if (senderUser) {
          addToast(`New message from ${senderUser.username}`, 'info');
        }
      }
    },
    [selectedUser, addIncomingMessage, socket, users, addToast]
  );

  const handleMessageSent = useCallback(
    (data) => {
      if (data.tempId) confirmMessage(data.tempId, data);
    },
    [confirmMessage]
  );

  const handleMessageDeleted = useCallback(
    ({ messageId }) => {
      removeMessage(messageId);
    },
    [removeMessage]
  );

  const handleMessageReacted = useCallback(
    ({ messageId, reactions }) => {
      updateReactions(messageId, reactions);
    },
    [updateReactions]
  );

  const handleTypingUpdate = useCallback(({ userId, isTyping }) => {
    setTypingUsers((prev) => ({ ...prev, [userId]: isTyping }));
  }, []);

  useSocket('user:status', handleUserStatus);
  useSocket('message:receive', handleIncomingMessage);
  useSocket('message:sent', handleMessageSent);
  useSocket('message:status', ({ messageId, status }) => updateMessageStatus(messageId, status));
  useSocket('message:status_bulk', ({ conversationId, status }) => updateBulkStatus(conversationId, status));
  useSocket('message:deleted', handleMessageDeleted);
  useSocket('message:reacted', handleMessageReacted);
  useSocket('typing:update', handleTypingUpdate);

  const handleSendMessage = useCallback(
    (content) => {
      if (!selectedUser || !content.trim() || !socket) return;
      let encrypted;
      try {
        encrypted = encryptMessage(content.trim());
      } catch (err) {
        addToast('Encryption failed. Check your encryption key.', 'error');
        return;
      }
      const { encryptedContent, iv } = encrypted;
      const tempId = `optimistic_${Date.now()}_${Math.random().toString(36).slice(2)}`;

      addMessage({
        _id: tempId,
        sender: user._id,
        recipient: selectedUser._id,
        content: content.trim(),
        encryptedContent,
        iv,
        messageType: 'text',
        status: 'sent',
        reactions: [],
        isDeleted: false,
        createdAt: new Date().toISOString(),
      });

      socket.emit('message:send', {
        recipientId: selectedUser._id,
        encryptedContent,
        iv,
        tempId,
      });
    },
    [selectedUser, user, socket, addMessage, addToast]
  );

  const handleSendImage = useCallback(
    async (file) => {
      if (!selectedUser || !file) return;
      try {
        const formData = new FormData();
        formData.append('image', file);
        formData.append('recipientId', selectedUser._id);
        const response = await messageApi.sendImage(formData, token);
        const msg = response.data.message;

        addMessage({ ...msg, content: null });

        if (socket) {
          const recipientSocketId = selectedUser._id;
          socket.emit('message:send_image', {
            recipientId: selectedUser._id,
            messageId: msg._id,
            imageUrl: msg.imageUrl,
          });
        }
        addToast('Image sent', 'success');
      } catch {
        addToast('Failed to send image', 'error');
      }
    },
    [selectedUser, token, socket, addMessage, addToast]
  );

  const handleDeleteMessage = useCallback(
    (messageId) => {
      if (!socket || !selectedUser) return;
      socket.emit('message:delete', { messageId, recipientId: selectedUser._id });
    },
    [socket, selectedUser]
  );

  const handleReact = useCallback(
    (messageId, emoji) => {
      if (!socket || !selectedUser) return;
      socket.emit('message:react', { messageId, emoji, recipientId: selectedUser._id });
    },
    [socket, selectedUser]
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

  const handleProfileUpdate = useCallback(
    (updatedUser) => {
      updateUser(updatedUser);
      addToast('Profile updated', 'success');
    },
    [updateUser, addToast]
  );

  return (
    <div style={styles.container}>
      <Sidebar
        users={users}
        selectedUser={selectedUser}
        onSelectUser={handleSelectUser}
        onlineUsers={onlineUsers}
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen((p) => !p)}
        currentUser={user}
        onOpenProfile={() => setProfileOpen(true)}
        unreadCounts={unreadCounts}
      />

      <div style={styles.main}>
        {selectedUser ? (
          <>
            <Header
              selectedUser={selectedUser}
              isOnline={onlineUsers[selectedUser._id]}
              isTyping={typingUsers[selectedUser._id]}
              onToggleSidebar={() => setSidebarOpen((p) => !p)}
            />
            <ChatWindow
              messages={messages}
              loading={loading}
              currentUserId={user._id}
              onDeleteMessage={handleDeleteMessage}
              onReact={handleReact}
            />
            <MessageInput
              onSend={handleSendMessage}
              onSendImage={handleSendImage}
              onTyping={handleTyping}
            />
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

      {profileOpen && (
        <ProfileModal
          user={user}
          token={token}
          onClose={() => setProfileOpen(false)}
          onUpdate={handleProfileUpdate}
        />
      )}

      <div style={styles.toastContainer}>
        {toasts.map((toast) => (
          <Toast key={toast.id} message={toast.message} type={toast.type} />
        ))}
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
    position: 'relative',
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
  toastContainer: {
    position: 'fixed',
    bottom: '24px',
    right: '24px',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    zIndex: 9999,
  },
};

export default ChatPage;
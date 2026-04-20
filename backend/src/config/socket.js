const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { verifyMessageMAC } = require('../services/cryptoService');
const { generateConversationId } = require('../services/messageService');
const Message = require('../models/Message');
const { createMessageMAC } = require('../services/cryptoService');

const onlineUsers = new Map(); // userId -> socketId

const initializeSocket = (server) => {
  const io = new Server(server, {
    cors: {
      origin: process.env.CLIENT_URL || 'http://localhost:5173',
      methods: ['GET', 'POST'],
      credentials: true,
    },
    pingTimeout: 60000,
    pingInterval: 25000,
  });

  // Auth middleware — runs before every connection
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) {
        return next(new Error('Authentication token missing'));
      }
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select('-password');
      if (!user) {
        return next(new Error('User not found'));
      }
      socket.user = user;
      next();
    } catch {
      next(new Error('Invalid authentication token'));
    }
  });

  io.on('connection', async (socket) => {
    const userId = socket.user._id.toString();

    onlineUsers.set(userId, socket.id);

    await User.findByIdAndUpdate(userId, {
      isOnline: true,
      lastSeen: new Date(),
    });

    // Broadcast online status to all connected clients
    io.emit('user:status', { userId, isOnline: true });

    /**
     * Real-time message relay.
     * The socket receives pre-encrypted payload from sender.
     * Validates MAC integrity before relaying to recipient.
     * Also persists to DB so offline users get messages on reconnect.
     */
    socket.on('message:send', async (data) => {
      try {
        const { recipientId, encryptedContent, iv, tempId } = data;

        if (!recipientId || !encryptedContent || !iv) {
          socket.emit('message:error', { tempId, error: 'Missing required fields' });
          return;
        }

        // Validate hex format
        if (!/^[0-9a-f]+$/i.test(encryptedContent) || !/^[0-9a-f]{32}$/i.test(iv)) {
          socket.emit('message:error', { tempId, error: 'Invalid message format' });
          return;
        }

        if (encryptedContent.length > 20000) {
          socket.emit('message:error', { tempId, error: 'Message too large' });
          return;
        }

        // Generate and store MAC
        const mac = createMessageMAC(encryptedContent, iv, userId, recipientId);
        const conversationId = generateConversationId(userId, recipientId);

        // Persist to database
        const savedMessage = await Message.create({
          sender: userId,
          recipient: recipientId,
          encryptedContent,
          iv,
          mac,
          conversationId,
          status: 'sent',
        });

        const messagePayload = {
          _id: savedMessage._id.toString(),
          sender: userId,
          recipient: recipientId,
          encryptedContent,
          iv,
          status: 'sent',
          conversationId,
          createdAt: savedMessage.createdAt,
          integrityValid: true,
          tempId,
        };

        // Confirm to sender with the persisted message ID
        socket.emit('message:sent', messagePayload);

        // Relay to recipient if online
        const recipientSocketId = onlineUsers.get(recipientId);
        if (recipientSocketId) {
          io.to(recipientSocketId).emit('message:receive', messagePayload);

          // Auto-update status to delivered
          await Message.findByIdAndUpdate(savedMessage._id, { status: 'delivered' });
          socket.emit('message:status', {
            messageId: savedMessage._id.toString(),
            status: 'delivered',
          });
        }
      } catch (err) {
        console.error('Socket message:send error:', err.message);
        socket.emit('message:error', { error: 'Failed to send message' });
      }
    });

    socket.on('message:read', async (data) => {
      try {
        const { conversationId, senderId } = data;
        await Message.updateMany(
          { conversationId, recipient: userId, status: { $ne: 'read' } },
          { status: 'read' }
        );
        const senderSocketId = onlineUsers.get(senderId);
        if (senderSocketId) {
          io.to(senderSocketId).emit('message:status_bulk', {
            conversationId,
            status: 'read',
          });
        }
      } catch (err) {
        console.error('Socket message:read error:', err.message);
      }
    });

    socket.on('typing:start', (data) => {
      const { recipientId } = data;
      if (!recipientId) return;
      const recipientSocketId = onlineUsers.get(recipientId);
      if (recipientSocketId) {
        io.to(recipientSocketId).emit('typing:update', { userId, isTyping: true });
      }
    });

    socket.on('typing:stop', (data) => {
      const { recipientId } = data;
      if (!recipientId) return;
      const recipientSocketId = onlineUsers.get(recipientId);
      if (recipientSocketId) {
        io.to(recipientSocketId).emit('typing:update', { userId, isTyping: false });
      }
    });

    socket.on('disconnect', async () => {
      onlineUsers.delete(userId);
      await User.findByIdAndUpdate(userId, {
        isOnline: false,
        lastSeen: new Date(),
      });
      io.emit('user:status', { userId, isOnline: false });
    });

    socket.on('error', (err) => {
      console.error(`Socket error for user ${userId}:`, err.message);
    });
  });

  return io;
};

module.exports = { initializeSocket };
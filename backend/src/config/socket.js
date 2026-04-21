const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { createMessageMAC } = require('../services/cryptoService');
const { generateConversationId } = require('../services/messageService');
const Message = require('../models/Message');

const onlineUsers = new Map();

const initializeSocket = (server) => {
  const io = new Server(server, {
    cors: {
      origin: process.env.CLIENT_URL || 'http://localhost:5173',
      methods: ['GET', 'POST'],
      credentials: true,
    },
    pingTimeout: 60000,
    pingInterval: 25000,
    maxHttpBufferSize: 5e6,
  });

  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error('Authentication token missing'));
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select('-password');
      if (!user) return next(new Error('User not found'));
      socket.user = user;
      next();
    } catch {
      next(new Error('Invalid authentication token'));
    }
  });

  io.on('connection', async (socket) => {
    const userId = socket.user._id.toString();
    onlineUsers.set(userId, socket.id);

    await User.findByIdAndUpdate(userId, { isOnline: true, lastSeen: new Date() });
    io.emit('user:status', { userId, isOnline: true });

    socket.on('message:send', async (data) => {
      try {
        const { recipientId, encryptedContent, iv, tempId } = data;

        if (!recipientId || !encryptedContent || !iv) {
          return socket.emit('message:error', { tempId, error: 'Missing required fields' });
        }
        if (!/^[0-9a-f]+$/i.test(encryptedContent) || !/^[0-9a-f]{32}$/i.test(iv)) {
          return socket.emit('message:error', { tempId, error: 'Invalid message format' });
        }
        if (encryptedContent.length > 20000) {
          return socket.emit('message:error', { tempId, error: 'Message too large' });
        }

        const mac = createMessageMAC(encryptedContent, iv, userId, recipientId);
        const conversationId = generateConversationId(userId, recipientId);

        const savedMessage = await Message.create({
          sender: userId,
          recipient: recipientId,
          encryptedContent,
          iv,
          mac,
          conversationId,
          messageType: 'text',
          status: 'sent',
        });

        const messagePayload = {
          _id: savedMessage._id.toString(),
          sender: userId,
          recipient: recipientId,
          encryptedContent,
          iv,
          messageType: 'text',
          status: 'sent',
          reactions: [],
          conversationId,
          createdAt: savedMessage.createdAt,
          isDeleted: false,
          tempId,
        };

        socket.emit('message:sent', messagePayload);

        const recipientSocketId = onlineUsers.get(recipientId);
        if (recipientSocketId) {
          io.to(recipientSocketId).emit('message:receive', messagePayload);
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

    socket.on('message:delete', async (data) => {
      try {
        const { messageId, recipientId } = data;
        const message = await Message.findById(messageId);
        if (!message || message.sender.toString() !== userId) return;

        message.isDeleted = true;
        message.encryptedContent = '';
        message.iv = '';
        message.mac = '';
        message.imageUrl = '';
        await message.save();

        socket.emit('message:deleted', { messageId });
        const recipientSocketId = onlineUsers.get(recipientId);
        if (recipientSocketId) {
          io.to(recipientSocketId).emit('message:deleted', { messageId });
        }
      } catch (err) {
        console.error('Socket message:delete error:', err.message);
      }
    });

    socket.on('message:react', async (data) => {
      try {
        const { messageId, emoji, recipientId } = data;
        const validEmojis = ['👍', '❤️', '😂', '😮', '😢', '👎'];
        if (!validEmojis.includes(emoji)) return;

        const message = await Message.findById(messageId);
        if (!message || message.isDeleted) return;

        const existingIndex = message.reactions.findIndex(
          (r) => r.userId.toString() === userId
        );

        if (existingIndex !== -1) {
          if (message.reactions[existingIndex].emoji === emoji) {
            message.reactions.splice(existingIndex, 1);
          } else {
            message.reactions[existingIndex].emoji = emoji;
          }
        } else {
          message.reactions.push({ userId, emoji });
        }

        await message.save();

        const reactionPayload = { messageId, reactions: message.reactions };
        socket.emit('message:reacted', reactionPayload);
        const recipientSocketId = onlineUsers.get(recipientId);
        if (recipientSocketId) {
          io.to(recipientSocketId).emit('message:reacted', reactionPayload);
        }
      } catch (err) {
        console.error('Socket message:react error:', err.message);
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
          io.to(senderSocketId).emit('message:status_bulk', { conversationId, status: 'read' });
        }
      } catch (err) {
        console.error('Socket message:read error:', err.message);
      }
    });

    socket.on('typing:start', ({ recipientId }) => {
      if (!recipientId) return;
      const recipientSocketId = onlineUsers.get(recipientId);
      if (recipientSocketId) {
        io.to(recipientSocketId).emit('typing:update', { userId, isTyping: true });
      }
    });

    socket.on('typing:stop', ({ recipientId }) => {
      if (!recipientId) return;
      const recipientSocketId = onlineUsers.get(recipientId);
      if (recipientSocketId) {
        io.to(recipientSocketId).emit('typing:update', { userId, isTyping: false });
      }
    });

    socket.on('disconnect', async () => {
      onlineUsers.delete(userId);
      await User.findByIdAndUpdate(userId, { isOnline: false, lastSeen: new Date() });
      io.emit('user:status', { userId, isOnline: false });
    });
  });

  return io;
};

module.exports = { initializeSocket };
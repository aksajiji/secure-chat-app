const Message = require('../models/Message');
const { createMessageMAC, verifyMessageMAC } = require('./cryptoService');
const { cloudinary } = require('../config/cloudinary');

const generateConversationId = (userId1, userId2) => {
  return [userId1.toString(), userId2.toString()].sort().join('_');
};

const storeMessage = async ({ senderId, recipientId, encryptedContent, iv }) => {
  if (!encryptedContent || !iv) {
    throw Object.assign(new Error('Encrypted content and IV are required'), { statusCode: 400 });
  }
  if (!/^[0-9a-f]+$/i.test(encryptedContent)) {
    throw Object.assign(new Error('Invalid encrypted content format'), { statusCode: 400 });
  }
  if (!/^[0-9a-f]{32}$/i.test(iv)) {
    throw Object.assign(new Error('Invalid IV format'), { statusCode: 400 });
  }

  const conversationId = generateConversationId(senderId, recipientId);
  const mac = createMessageMAC(encryptedContent, iv, senderId.toString(), recipientId.toString());

  const message = await Message.create({
    sender: senderId,
    recipient: recipientId,
    encryptedContent,
    iv,
    mac,
    conversationId,
    messageType: 'text',
    status: 'sent',
  });

  return formatMessage(message, senderId);
};

const storeImageMessage = async ({ senderId, recipientId, imageUrl, imagePublicId }) => {
  const conversationId = generateConversationId(senderId, recipientId);

  const message = await Message.create({
    sender: senderId,
    recipient: recipientId,
    imageUrl,
    imagePublicId,
    conversationId,
    messageType: 'image',
    status: 'sent',
  });

  return formatMessage(message, senderId);
};

const getConversation = async (userId1, userId2, page = 1, limit = 50) => {
  const conversationId = generateConversationId(userId1, userId2);
  const skip = (page - 1) * limit;

  const messages = await Message.find({ conversationId })
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .lean();

  return messages
    .map((msg) => {
      if (msg.isDeleted) {
        return {
          _id: msg._id,
          sender: msg.sender,
          recipient: msg.recipient,
          messageType: msg.messageType,
          isDeleted: true,
          status: msg.status,
          reactions: msg.reactions || [],
          conversationId: msg.conversationId,
          createdAt: msg.createdAt,
        };
      }

      if (msg.messageType === 'image') {
        return {
          _id: msg._id,
          sender: msg.sender,
          recipient: msg.recipient,
          messageType: 'image',
          imageUrl: msg.imageUrl,
          isDeleted: false,
          status: msg.status,
          reactions: msg.reactions || [],
          conversationId: msg.conversationId,
          createdAt: msg.createdAt,
        };
      }

      const integrityValid =
        msg.mac
          ? verifyMessageMAC(
              msg.mac,
              msg.encryptedContent,
              msg.iv,
              msg.sender.toString(),
              msg.recipient.toString()
            )
          : true;

      return {
        _id: msg._id,
        sender: msg.sender,
        recipient: msg.recipient,
        messageType: 'text',
        encryptedContent: msg.encryptedContent,
        iv: msg.iv,
        isDeleted: false,
        integrityValid,
        status: msg.status,
        reactions: msg.reactions || [],
        conversationId: msg.conversationId,
        createdAt: msg.createdAt,
      };
    })
    .reverse();
};

const deleteMessage = async (messageId, userId) => {
  const message = await Message.findById(messageId);
  if (!message) {
    throw Object.assign(new Error('Message not found'), { statusCode: 404 });
  }
  if (message.sender.toString() !== userId.toString()) {
    throw Object.assign(new Error('You can only delete your own messages'), { statusCode: 403 });
  }

  if (message.messageType === 'image' && message.imagePublicId) {
    await cloudinary.uploader.destroy(message.imagePublicId).catch(() => {});
  }

  message.isDeleted = true;
  message.encryptedContent = '';
  message.iv = '';
  message.mac = '';
  message.imageUrl = '';
  await message.save();

  return message;
};

const toggleReaction = async (messageId, userId, emoji) => {
  const message = await Message.findById(messageId);
  if (!message) {
    throw Object.assign(new Error('Message not found'), { statusCode: 404 });
  }
  if (message.isDeleted) {
    throw Object.assign(new Error('Cannot react to deleted message'), { statusCode: 400 });
  }

  const validEmojis = ['👍', '❤️', '😂', '😮', '😢', '👎'];
  if (!validEmojis.includes(emoji)) {
    throw Object.assign(new Error('Invalid reaction'), { statusCode: 400 });
  }

  const existingIndex = message.reactions.findIndex(
    (r) => r.userId.toString() === userId.toString()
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
  return message;
};

const markMessagesAsRead = async (conversationId, recipientId) => {
  await Message.updateMany(
    { conversationId, recipient: recipientId, status: { $ne: 'read' } },
    { status: 'read' }
  );
};

const mongoose = require('mongoose');
const getUnreadCounts = async (userId) => {
  const counts = await Message.aggregate([
    {
      $match: {
        recipient: new mongoose.Types.ObjectId(userId),
        status: { $ne: 'read' },
        isDeleted: false,
      },
    },
    {
      $group: {
        _id: '$sender',
        count: { $sum: 1 },
      },
    },
  ]);

  const result = {};
  counts.forEach((c) => {
    result[c._id.toString()] = c.count;
  });
  return result;
};

const searchMessages = async (userId, otherUserId, query) => {
  if (!query || query.trim().length < 2) return [];
  const conversationId = generateConversationId(userId, otherUserId);

  const messages = await Message.find({
    conversationId,
    isDeleted: false,
    messageType: 'text',
  })
    .select('_id sender recipient encryptedContent iv status createdAt conversationId reactions')
    .lean();

  return messages;
};

const formatMessage = (message, senderId) => ({
  _id: message._id,
  sender: senderId,
  recipient: message.recipient,
  messageType: message.messageType,
  encryptedContent: message.encryptedContent,
  iv: message.iv,
  imageUrl: message.imageUrl,
  status: message.status,
  reactions: message.reactions,
  conversationId: message.conversationId,
  isDeleted: message.isDeleted,
  createdAt: message.createdAt,
});

module.exports = {
  storeMessage,
  storeImageMessage,
  getConversation,
  deleteMessage,
  toggleReaction,
  markMessagesAsRead,
  getUnreadCounts,
  searchMessages,
  generateConversationId,
};
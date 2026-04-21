const {
  storeMessage,
  storeImageMessage,
  getConversation,
  deleteMessage,
  toggleReaction,
  markMessagesAsRead,
  getUnreadCounts,
  searchMessages,
} = require('../services/messageService');

const send = async (req, res, next) => {
  try {
    const { recipientId, encryptedContent, iv } = req.body;
    const senderId = req.user._id;

    if (!recipientId) {
      return res.status(400).json({ success: false, message: 'Recipient ID is required' });
    }
    if (!encryptedContent || typeof encryptedContent !== 'string') {
      return res.status(400).json({ success: false, message: 'Encrypted content is required' });
    }
    if (!iv || typeof iv !== 'string') {
      return res.status(400).json({ success: false, message: 'IV is required' });
    }
    if (encryptedContent.length > 20000) {
      return res.status(400).json({ success: false, message: 'Message too large' });
    }
    if (senderId.toString() === recipientId) {
      return res.status(400).json({ success: false, message: 'Cannot send messages to yourself' });
    }

    const message = await storeMessage({ senderId, recipientId, encryptedContent, iv });
    res.status(201).json({ success: true, data: { message } });
  } catch (error) {
    next(error);
  }
};

const sendImage = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Image file is required' });
    }

    const { recipientId } = req.body;
    if (!recipientId) {
      return res.status(400).json({ success: false, message: 'Recipient ID is required' });
    }

    const message = await storeImageMessage({
      senderId: req.user._id,
      recipientId,
      imageUrl: req.file.path,
      imagePublicId: req.file.filename,
    });

    res.status(201).json({ success: true, data: { message } });
  } catch (error) {
    next(error);
  }
};

const getMessages = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const page = parseInt(req.query.page) || 1;
    const limit = Math.min(parseInt(req.query.limit) || 50, 100);
    const messages = await getConversation(req.user._id, userId, page, limit);
    res.status(200).json({ success: true, data: { messages } });
  } catch (error) {
    next(error);
  }
};

const deleteMsg = async (req, res, next) => {
  try {
    const { messageId } = req.params;
    await deleteMessage(messageId, req.user._id);
    res.status(200).json({ success: true, message: 'Message deleted' });
  } catch (error) {
    next(error);
  }
};

const reactToMessage = async (req, res, next) => {
  try {
    const { messageId } = req.params;
    const { emoji } = req.body;
    if (!emoji) {
      return res.status(400).json({ success: false, message: 'Emoji is required' });
    }
    const message = await toggleReaction(messageId, req.user._id, emoji);
    res.status(200).json({ success: true, data: { reactions: message.reactions } });
  } catch (error) {
    next(error);
  }
};

const markRead = async (req, res, next) => {
  try {
    const { conversationId } = req.params;
    await markMessagesAsRead(conversationId, req.user._id);
    res.status(200).json({ success: true, message: 'Messages marked as read' });
  } catch (error) {
    next(error);
  }
};

const unreadCounts = async (req, res, next) => {
  try {
    const counts = await getUnreadCounts(req.user._id);
    res.status(200).json({ success: true, data: { counts } });
  } catch (error) {
    next(error);
  }
};

const search = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const { q } = req.query;
    const messages = await searchMessages(req.user._id, userId, q);
    res.status(200).json({ success: true, data: { messages } });
  } catch (error) {
    next(error);
  }
};

module.exports = { send, sendImage, getMessages, deleteMsg, reactToMessage, markRead, unreadCounts, search };
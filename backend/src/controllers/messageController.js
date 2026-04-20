const {
  storeMessage,
  getConversation,
  markMessagesAsRead,
} = require('../services/messageService');

/**
 * POST /api/messages/send
 * Receives pre-encrypted message from client.
 * Validates format, stores ciphertext, never touches plaintext.
 */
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

    // Validate sender is not messaging themselves
    if (senderId.toString() === recipientId) {
      return res.status(400).json({ success: false, message: 'Cannot send messages to yourself' });
    }

    const message = await storeMessage({
      senderId,
      recipientId,
      encryptedContent,
      iv,
    });

    res.status(201).json({ success: true, data: { message } });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/messages/conversation/:userId
 * Returns ciphertext messages — client decrypts them.
 */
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

/**
 * PATCH /api/messages/read/:conversationId
 */
const markRead = async (req, res, next) => {
  try {
    const { conversationId } = req.params;
    await markMessagesAsRead(conversationId, req.user._id);
    res.status(200).json({ success: true, message: 'Messages marked as read' });
  } catch (error) {
    next(error);
  }
};

module.exports = { send, getMessages, markRead };
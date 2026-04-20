const Message = require('../models/Message');
const { createMessageMAC, verifyMessageMAC } = require('./cryptoService');

/**
 * Conversation ID is deterministic and sorted so
 * user_A <-> user_B and user_B <-> user_A produce the same ID
 */
const generateConversationId = (userId1, userId2) => {
  return [userId1.toString(), userId2.toString()].sort().join('_');
};

/**
 * Store an already-encrypted message.
 * The server receives ciphertext + IV from the client.
 * It NEVER sees or processes plaintext.
 * An HMAC is computed over (ciphertext + IV + sender + recipient)
 * so we can detect tampering without decrypting.
 */
const storeMessage = async ({ senderId, recipientId, encryptedContent, iv }) => {
  if (!encryptedContent || !iv) {
    throw Object.assign(new Error('Encrypted content and IV are required'), { statusCode: 400 });
  }

  // Validate hex format
  if (!/^[0-9a-f]+$/i.test(encryptedContent)) {
    throw Object.assign(new Error('Invalid encrypted content format'), { statusCode: 400 });
  }
  if (!/^[0-9a-f]{32}$/i.test(iv)) {
    throw Object.assign(new Error('Invalid IV format — must be 32 hex chars (16 bytes)'), { statusCode: 400 });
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
    status: 'sent',
  });

  return {
    _id: message._id,
    sender: senderId,
    recipient: recipientId,
    encryptedContent: message.encryptedContent,
    iv: message.iv,
    status: message.status,
    conversationId: message.conversationId,
    createdAt: message.createdAt,
  };
};

/**
 * Retrieve conversation messages.
 * Returns raw ciphertext + IV.
 * Decryption happens exclusively on the client.
 */
const getConversation = async (userId1, userId2, page = 1, limit = 50) => {
  const conversationId = generateConversationId(userId1, userId2);
  const skip = (page - 1) * limit;

  const messages = await Message.find({ conversationId })
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .select('sender recipient encryptedContent iv status conversationId createdAt mac')
    .lean();

  // Verify MAC integrity for each message before returning
  const verifiedMessages = messages.map((msg) => {
    const isValid = verifyMessageMAC(
      msg.mac,
      msg.encryptedContent,
      msg.iv,
      msg.sender.toString(),
      msg.recipient.toString()
    );

    return {
      _id: msg._id,
      sender: msg.sender,
      recipient: msg.recipient,
      encryptedContent: msg.encryptedContent,
      iv: msg.iv,
      status: msg.status,
      conversationId: msg.conversationId,
      createdAt: msg.createdAt,
      // Tell the client if integrity check passed
      integrityValid: isValid,
    };
  });

  return verifiedMessages.reverse();
};

const markMessagesAsRead = async (conversationId, recipientId) => {
  await Message.updateMany(
    { conversationId, recipient: recipientId, status: { $ne: 'read' } },
    { status: 'read' }
  );
};

module.exports = {
  storeMessage,
  getConversation,
  markMessagesAsRead,
  generateConversationId,
};
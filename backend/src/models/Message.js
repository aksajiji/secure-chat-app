const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema(
  {
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    /**
     * AES-256-CBC ciphertext stored as hex string.
     * Encrypted by the CLIENT before transmission.
     * The server stores and forwards this opaque blob.
     * The server is NEVER able to read message content.
     */
    encryptedContent: {
      type: String,
      required: [true, 'Encrypted content is required'],
      validate: {
        validator: (v) => /^[0-9a-f]+$/i.test(v),
        message: 'Encrypted content must be a hex string',
      },
    },
    /**
     * AES IV stored as 32-char hex string (16 bytes).
     * Each message has a unique random IV.
     * Reusing IVs with the same key breaks AES-CBC security.
     */
    iv: {
      type: String,
      required: [true, 'IV is required'],
      validate: {
        validator: (v) => /^[0-9a-f]{32}$/i.test(v),
        message: 'IV must be a 32-character hex string',
      },
    },
    /**
     * HMAC-SHA256 over (ciphertext + IV + sender + recipient).
     * Allows server to detect tampering without decrypting.
     */
    mac: {
      type: String,
      required: [true, 'Message MAC is required'],
    },
    status: {
      type: String,
      enum: ['sent', 'delivered', 'read'],
      default: 'sent',
    },
    conversationId: {
      type: String,
      required: true,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

messageSchema.index({ conversationId: 1, createdAt: -1 });
messageSchema.index({ sender: 1, recipient: 1 });

module.exports = mongoose.model('Message', messageSchema);
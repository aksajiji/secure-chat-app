// Server-side crypto is used ONLY for verifying message integrity
// Messages are encrypted client-side and stored as opaque ciphertext
// The server NEVER decrypts message content

const crypto = require('crypto');

/**
 * Generate a cryptographically secure random token
 * Used for things like conversation IDs, not message encryption
 */
const generateSecureToken = (bytes = 32) => {
  return crypto.randomBytes(bytes).toString('hex');
};

/**
 * HMAC-SHA256 for message integrity verification
 * This allows the server to verify a message hasn't been tampered with
 * WITHOUT being able to read the content
 */
const createMessageMAC = (encryptedContent, iv, senderId, recipientId) => {
  const key = process.env.MAC_SECRET || process.env.JWT_SECRET;
  const data = `${encryptedContent}:${iv}:${senderId}:${recipientId}`;
  return crypto.createHmac('sha256', key).update(data).digest('hex');
};

const verifyMessageMAC = (mac, encryptedContent, iv, senderId, recipientId) => {
  const expected = createMessageMAC(encryptedContent, iv, senderId, recipientId);
  const expectedBuf = Buffer.from(expected, 'hex');
  const actualBuf = Buffer.from(mac, 'hex');
  if (expectedBuf.length !== actualBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
};

module.exports = {
  generateSecureToken,
  createMessageMAC,
  verifyMessageMAC,
};
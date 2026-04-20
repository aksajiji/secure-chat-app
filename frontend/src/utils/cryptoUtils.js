import CryptoJS from 'crypto-js';

/**
 * ARCHITECTURE: True client-side encryption
 *
 * - The encryption key NEVER leaves the client environment
 * - Messages are encrypted HERE before being sent to the server
 * - The server stores only opaque hex ciphertext + IV
 * - The server cannot read any message content
 * - Decryption happens HERE when messages are received
 *
 * Algorithm: AES-256-CBC
 * Key: 32 bytes (256 bits) from env as 64-char hex
 * IV: 16 bytes random per message (128 bits)
 * Padding: PKCS7
 * Encoding: Hex for both ciphertext and IV
 */

const getEncryptionKey = () => {
  const hexKey = import.meta.env.VITE_ENCRYPTION_KEY;

  if (!hexKey) {
    throw new Error('VITE_ENCRYPTION_KEY is not set in environment variables');
  }

  if (hexKey.length !== 64) {
    throw new Error(
      `VITE_ENCRYPTION_KEY must be exactly 64 hex characters (32 bytes). Got ${hexKey.length} chars.`
    );
  }

  if (!/^[0-9a-f]+$/i.test(hexKey)) {
    throw new Error('VITE_ENCRYPTION_KEY must contain only hex characters (0-9, a-f)');
  }

  return CryptoJS.enc.Hex.parse(hexKey);
};

/**
 * Encrypt a plaintext string using AES-256-CBC.
 *
 * @param {string} plaintext - The message to encrypt
 * @returns {{ encryptedContent: string, iv: string }}
 *   encryptedContent: hex-encoded ciphertext
 *   iv: hex-encoded random IV (32 chars = 16 bytes)
 */
export const encryptMessage = (plaintext) => {
  if (typeof plaintext !== 'string' || plaintext.length === 0) {
    throw new Error('Plaintext must be a non-empty string');
  }

  const key = getEncryptionKey();

  // Generate a fresh random 16-byte IV for every single message.
  // NEVER reuse an IV with the same key in CBC mode.
  const iv = CryptoJS.lib.WordArray.random(16);

  const encrypted = CryptoJS.AES.encrypt(plaintext, key, {
    iv,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7,
  });

  return {
    encryptedContent: encrypted.ciphertext.toString(CryptoJS.enc.Hex),
    iv: iv.toString(CryptoJS.enc.Hex), // 32 hex chars = 16 bytes
  };
};

/**
 * Decrypt an AES-256-CBC encrypted hex string.
 *
 * @param {string} encryptedHex - Hex-encoded ciphertext
 * @param {string} ivHex - Hex-encoded IV (32 chars)
 * @returns {string} Decrypted plaintext
 */
export const decryptMessage = (encryptedHex, ivHex) => {
  if (!encryptedHex || !ivHex) {
    return '[Missing encrypted data]';
  }

  try {
    const key = getEncryptionKey();
    const iv = CryptoJS.enc.Hex.parse(ivHex);
    const ciphertext = CryptoJS.enc.Hex.parse(encryptedHex);

    const cipherParams = CryptoJS.lib.CipherParams.create({ ciphertext });

    const decrypted = CryptoJS.AES.decrypt(cipherParams, key, {
      iv,
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Pkcs7,
    });

    const plaintext = decrypted.toString(CryptoJS.enc.Utf8);

    if (!plaintext) {
      return '[Decryption produced empty result — wrong key?]';
    }

    return plaintext;
  } catch (err) {
    console.error('Decryption error:', err.message);
    return '[Decryption failed]';
  }
};

/**
 * Verify that a round-trip encrypt → decrypt produces the original text.
 * Use this in development to validate your key is correctly configured.
 *
 * @returns {boolean}
 */
export const selfTest = () => {
  try {
    const original = 'SecureChat self-test message 1234567890!@#$';
    const { encryptedContent, iv } = encryptMessage(original);
    const decrypted = decryptMessage(encryptedContent, iv);
    const passed = decrypted === original;
    if (!passed) {
      console.error('Crypto self-test FAILED: decrypted output does not match original');
    }
    return passed;
  } catch (err) {
    console.error('Crypto self-test ERROR:', err.message);
    return false;
  }
};
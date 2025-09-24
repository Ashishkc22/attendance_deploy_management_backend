const crypto = require("crypto");

const IV_LENGTH = 16; // AES block size (128 bits)

// Store this key securely (e.g., from env variable)
const ENCRYPTION_KEY = crypto
  .createHash("sha256")
  .update(String(process.env.SECRET_KEY || "6nBvT/iOW0WAgEv/3LW65dId4oY3hWbftBYlnU/hrwY="))
  .digest(); // 32 bytes for AES-256

/**
 * Encrypts a text string using AES-256-CBC
 * @param {string} text - The plaintext to encrypt
 * @returns {string} - Base64 encoded ciphertext with IV prepended
 */
function encrypt(text) {
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv("aes-256-cbc", ENCRYPTION_KEY, iv);
  let encrypted = cipher.update(text, "utf8", "base64");
  encrypted += cipher.final("base64");
  return iv.toString("base64") + ":" + encrypted;
}

/**
 * Decrypts an encrypted string using AES-256-CBC
 * @param {string} encryptedData - The Base64-encoded data with IV
 * @returns {string} - The decrypted plaintext
 */
function decrypt(encryptedData) {
  const [ivBase64, encryptedText] = encryptedData.split(":");
  const iv = Buffer.from(ivBase64, "base64");
  const decipher = crypto.createDecipheriv("aes-256-cbc", ENCRYPTION_KEY, iv);
  let decrypted = decipher.update(encryptedText, "base64", "utf8");
  decrypted += decipher.final("utf8");
  return decrypted;
}

module.exports = {
  encrypt,
  decrypt,
};

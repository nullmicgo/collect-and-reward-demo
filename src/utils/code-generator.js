const crypto = require('node:crypto');

const CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // 30 chars, no O/0/I/1

/**
 * Generate a random customer code using a reduced charset.
 * @param {number} [length=6] - Code length.
 * @returns {string} Uppercase alphanumeric code.
 */
function generateCode(length = 6) {
  return Array.from(crypto.randomBytes(length), (b) => CHARS[b % CHARS.length]).join('');
}

module.exports = { generateCode };

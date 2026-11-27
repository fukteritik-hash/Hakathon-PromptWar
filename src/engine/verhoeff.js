/**
 * Verhoeff Checksum Algorithm Implementation
 * Based on dihedral group D5 multiplication and permutation tables.
 * Used by UIDAI for 12-digit Indian Aadhaar number validation.
 */

// The multiplication table (d)
export const D_TABLE = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  [1, 2, 3, 4, 0, 6, 7, 8, 9, 5],
  [2, 3, 4, 0, 1, 7, 8, 9, 5, 6],
  [3, 4, 0, 1, 2, 8, 9, 5, 6, 7],
  [4, 0, 1, 2, 3, 9, 5, 6, 7, 8],
  [5, 9, 8, 7, 6, 0, 4, 3, 2, 1],
  [6, 5, 9, 8, 7, 1, 0, 4, 3, 2],
  [7, 6, 5, 9, 8, 2, 1, 0, 4, 3],
  [8, 7, 6, 5, 9, 3, 2, 1, 0, 4],
  [9, 8, 7, 6, 5, 4, 3, 2, 1, 0],
];

// The permutation table (p)
export const P_TABLE = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  [1, 5, 7, 6, 2, 8, 3, 0, 9, 4],
  [5, 8, 0, 3, 7, 9, 6, 1, 4, 2],
  [8, 9, 1, 6, 0, 4, 3, 5, 2, 7],
  [9, 4, 5, 3, 1, 2, 6, 8, 7, 0],
  [4, 2, 8, 6, 5, 7, 3, 9, 0, 1],
  [2, 7, 9, 3, 8, 0, 6, 4, 1, 5],
  [7, 0, 4, 6, 9, 1, 3, 2, 5, 8],
];

// The inverse table (inv)
export const INV_TABLE = [0, 4, 3, 2, 1, 5, 6, 7, 8, 9];

/**
 * Validates a number string using the Verhoeff checksum algorithm.
 * @param {string|number} numStr - The full number including check digit.
 * @returns {boolean} True if valid according to Verhoeff algorithm.
 */
export function validateVerhoeff(numStr) {
  if (numStr === null || numStr === undefined) return false;
  const clean = String(numStr).replace(/[\s-]/g, '');
  if (!/^\d+$/.test(clean)) return false;

  let c = 0;
  const len = clean.length;
  // Process digits from right to left (i = 0 is the rightmost / check digit)
  for (let i = 0; i < len; i++) {
    const digit = parseInt(clean.charAt(len - 1 - i), 10);
    c = D_TABLE[c][P_TABLE[i % 8][digit]];
  }
  return c === 0;
}

/**
 * Computes the Verhoeff check digit for a given numerical string.
 * @param {string|number} numStr - Number string without check digit.
 * @returns {number|null} The single check digit (0-9) or null on invalid input.
 */
export function computeVerhoeff(numStr) {
  if (numStr === null || numStr === undefined) return null;
  const clean = String(numStr).replace(/[\s-]/g, '');
  if (!/^\d+$/.test(clean)) return null;

  let c = 0;
  const len = clean.length;
  for (let i = 0; i < len; i++) {
    const digit = parseInt(clean.charAt(len - 1 - i), 10);
    c = D_TABLE[c][P_TABLE[(i + 1) % 8][digit]];
  }
  return INV_TABLE[c];
}

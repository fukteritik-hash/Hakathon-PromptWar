/**
 * Luhn (Mod-10) Algorithm Implementation & Credit Card Issuer Detection
 */

/**
 * Validates a numerical string using the Luhn Mod-10 algorithm.
 * @param {string} cardStr - Credit card number string (spaces/dashes permitted)
 * @returns {boolean} True if checksum is valid
 */
export function validateLuhn(cardStr) {
  if (!cardStr) return false;
  const clean = String(cardStr).replace(/[\s-]/g, '');
  if (!/^\d{13,19}$/.test(clean)) return false;

  let sum = 0;
  let alternate = false;

  for (let i = clean.length - 1; i >= 0; i--) {
    let digit = parseInt(clean.charAt(i), 10);
    if (alternate) {
      digit *= 2;
      if (digit > 9) {
        digit -= 9;
      }
    }
    sum += digit;
    alternate = !alternate;
  }

  return sum % 10 === 0;
}

/**
 * Identifies the credit card brand from the Primary Account Number (PAN).
 * @param {string} cleanDigits - Digit-only string
 * @returns {string} Card network name (e.g., Visa, Mastercard, RuPay, Amex)
 */
export function detectCardBrand(cleanDigits) {
  if (!cleanDigits) return 'Unknown';
  const str = String(cleanDigits).replace(/[\s-]/g, '');

  // RuPay (India): 60, 65, 81, 82, 508, 353, 356
  if (/^(?:508[5-9]|60[6-8]|65[2-3]|81\d|82\d|353|356)/.test(str)) {
    return 'RuPay';
  }
  // Visa: Starts with 4
  if (/^4/.test(str)) {
    return 'Visa';
  }
  // Mastercard: 51-55 or 2221-2720
  if (/^(?:5[1-5]|222[1-9]|22[3-9]\d|2[3-6]\d{2}|27[0-1]\d|2720)/.test(str)) {
    return 'Mastercard';
  }
  // American Express: 34 or 37
  if (/^3[47]/.test(str)) {
    return 'American Express';
  }
  // Discover: 6011, 644-649, 65
  if (/^(?:6011|65|64[4-9])/.test(str)) {
    return 'Discover';
  }
  // Diners Club: 300-305, 36, 38
  if (/^(?:30[0-5]|36|38)/.test(str)) {
    return 'Diners Club';
  }
  // JCB: 3528-3589
  if (/^35(?:2[89]|[3-8]\d)/.test(str)) {
    return 'JCB';
  }

  return 'Payment Card';
}

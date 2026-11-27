/**
 * Three Live Redaction Modes:
 * 1. FULL_MASK: [REDACTED_<TYPE>]
 * 2. PARTIAL_MASK: Context-preserving masking (e.g. ro***@domain.com, +91-XXXXXX3210, XXXX-XXXX-0366)
 * 3. PSEUDONYMIZE: Consistent deterministic pseudonymization mapping duplicate values to identical tokens (USER_01, PAN_01, etc.)
 */

export const REDACTION_MODES = {
  FULL: 'FULL_MASK',
  PARTIAL: 'PARTIAL_MASK',
  PSEUDONYMIZE: 'PSEUDONYMIZE',
};

/**
 * Normalizes an entity value for consistent dictionary lookups.
 * @param {string} raw - Raw entity string
 * @param {string} type - Entity type
 * @returns {string} Normalized key
 */
export function normalizeEntityValue(raw, type) {
  if (!raw) return '';
  switch (type) {
    case 'EMAIL':
      return raw.trim().toLowerCase();
    case 'PAN':
      return raw.trim().toUpperCase();
    case 'AADHAAR':
      return raw.replace(/[\s-]/g, '');
    case 'CREDIT_CARD':
      return raw.replace(/[\s-]/g, '');
    case 'PHONE':
      return raw.replace(/[\s-]/g, '');
    case 'IP':
      return raw.trim().toLowerCase();
    default:
      return raw.trim();
  }
}

/**
 * Generates partial mask for an entity preserving verification context.
 * @param {string} raw - Raw text
 * @param {string} type - Entity type
 * @returns {string} Partially masked string
 */
export function generatePartialMask(raw, type) {
  if (!raw) return '';

  switch (type) {
    case 'EMAIL': {
      const parts = raw.split('@');
      if (parts.length !== 2) return '[REDACTED_EMAIL]';
      const [name, domain] = parts;
      const visible = name.length <= 2 ? name.charAt(0) : name.slice(0, 2);
      return `${visible}***@${domain}`;
    }

    case 'PHONE': {
      const clean = raw.replace(/[\s.-]/g, '');
      const last4 = clean.slice(-4);
      if (clean.startsWith('+91')) {
        return `+91-XXXXXX${last4}`;
      } else if (clean.startsWith('+')) {
        const countryCode = clean.slice(0, 3);
        return `${countryCode}-XXXXX${last4}`;
      } else {
        return `XXXXXX${last4}`;
      }
    }

    case 'AADHAAR': {
      const clean = raw.replace(/[\s-]/g, '');
      const last4 = clean.slice(-4);
      return `XXXX-XXXX-${last4}`;
    }

    case 'CREDIT_CARD': {
      const clean = raw.replace(/[\s-]/g, '');
      const last4 = clean.slice(-4);
      if (clean.length === 15) {
        // Amex
        return `XXXX-XXXXXX-${last4}`;
      }
      return `XXXX-XXXX-XXXX-${last4}`;
    }

    case 'PAN': {
      const clean = raw.trim().toUpperCase();
      if (clean.length === 10) {
        // First 2 chars + 5 X's + last 3 chars
        return `${clean.slice(0, 2)}XXXXX${clean.slice(7)}`;
      }
      return 'ABXXXXX34F';
    }

    case 'IP': {
      if (raw.includes('.')) {
        // IPv4: preserve first 2 octets, mask last 2
        const octets = raw.split('.');
        if (octets.length === 4) {
          return `${octets[0]}.${octets[1]}.***.***`;
        }
      } else if (raw.includes(':')) {
        // IPv6
        const parts = raw.split(':');
        return `${parts[0]}:${parts[1] || '0'}:****:****`;
      }
      return '192.168.***.***';
    }

    default:
      return `[MASKED_${type}]`;
  }
}

/**
 * Generates full mask token.
 * @param {string} type - Entity type
 * @returns {string} Full mask replacement
 */
export function generateFullMask(type) {
  switch (type) {
    case 'EMAIL':
      return '[REDACTED_EMAIL]';
    case 'PHONE':
      return '[REDACTED_PHONE]';
    case 'IP':
      return '[REDACTED_IP]';
    case 'PAN':
      return '[REDACTED_PAN]';
    case 'AADHAAR':
      return '[REDACTED_AADHAAR]';
    case 'CREDIT_CARD':
      return '[REDACTED_CARD]';
    default:
      return `[REDACTED_${type}]`;
  }
}

/**
 * Prefix types for consistent pseudonymization tokens
 */
const PSEUDONYM_PREFIXES = {
  EMAIL: 'USER',
  PHONE: 'PHONE',
  IP: 'IP',
  PAN: 'PAN',
  AADHAAR: 'AADHAAR',
  CREDIT_CARD: 'CARD',
};

/**
 * Redacts text based on detected entities and chosen redaction mode.
 * @param {string} originalText - Source input text
 * @param {Array} entities - Resolved entities from detector
 * @param {string} mode - One of REDACTION_MODES
 * @param {Map|Object} [existingDict] - Optional existing pseudonym dictionary
 * @param {Object} [enabledCategories] - Optional filter object { EMAIL: true, PHONE: false, ... }
 * @returns {Object} { sanitizedText, pseudonymMap, replacements: Array }
 */
export function redactText(originalText, entities, mode = REDACTION_MODES.FULL, existingDict = null, enabledCategories = null) {
  if (!originalText || !entities || entities.length === 0) {
    return {
      sanitizedText: originalText || '',
      pseudonymMap: existingDict ? { ...existingDict } : {},
      replacements: [],
    };
  }

  // Filter entities by enabled categories if provided
  const activeEntities = enabledCategories
    ? entities.filter(e => enabledCategories[e.type] !== false)
    : entities;

  // Consistent pseudonym state: maps normalizedKey -> pseudonymToken
  const pseudonymMap = existingDict ? { ...existingDict } : {};
  const categoryCounters = {
    USER: 0,
    PHONE: 0,
    IP: 0,
    PAN: 0,
    AADHAAR: 0,
    CARD: 0,
  };

  // Pre-seed categoryCounters if existingDict is provided
  for (const token of Object.values(pseudonymMap)) {
    const [prefix, numStr] = token.split('_');
    const num = parseInt(numStr, 10);
    if (categoryCounters[prefix] !== undefined && !isNaN(num)) {
      categoryCounters[prefix] = Math.max(categoryCounters[prefix], num);
    }
  }

  // Build the replacement list
  const replacements = [];

  for (const ent of activeEntities) {
    let replacementToken = '';

    if (mode === REDACTION_MODES.FULL) {
      replacementToken = generateFullMask(ent.type);
    } else if (mode === REDACTION_MODES.PARTIAL) {
      replacementToken = generatePartialMask(ent.raw, ent.type);
    } else if (mode === REDACTION_MODES.PSEUDONYMIZE) {
      const normalized = normalizeEntityValue(ent.raw, ent.type);
      const prefix = PSEUDONYM_PREFIXES[ent.type] || 'ENTITY';

      if (!pseudonymMap[normalized]) {
        if (categoryCounters[prefix] === undefined) {
          categoryCounters[prefix] = 0;
        }
        categoryCounters[prefix]++;
        const formattedIndex = String(categoryCounters[prefix]).padStart(2, '0');
        pseudonymMap[normalized] = `${prefix}_${formattedIndex}`;
      }
      replacementToken = pseudonymMap[normalized];
    } else {
      replacementToken = generateFullMask(ent.type);
    }

    replacements.push({
      start: ent.start,
      end: ent.end,
      original: ent.raw,
      replacement: replacementToken,
      type: ent.type,
      meta: ent.meta,
    });
  }

  // Reconstruct sanitized text from replacements (sorted by start index)
  let sanitizedText = '';
  let cursor = 0;

  for (const rep of replacements) {
    // Append unredacted text leading up to this entity
    sanitizedText += originalText.substring(cursor, rep.start);
    // Append replacement token
    sanitizedText += rep.replacement;
    cursor = rep.end;
  }
  // Append any remainder
  sanitizedText += originalText.substring(cursor);

  return {
    sanitizedText,
    pseudonymMap,
    replacements,
  };
}

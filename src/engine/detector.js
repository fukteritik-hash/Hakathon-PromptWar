import { validateVerhoeff } from './verhoeff.js';
import { validateLuhn, detectCardBrand } from './luhn.js';

export const ENTITY_COLORS = {
  EMAIL: '#38BDF8',       // Sky
  PHONE: '#A78BFA',       // Violet
  IP: '#FBBF24',          // Amber
  PAN: '#F472B6',         // Pink
  AADHAAR: '#FB923C',     // Orange
  CREDIT_CARD: '#34D399', // Emerald
};

export const ENTITY_LABELS = {
  EMAIL: 'Email Address',
  PHONE: 'Phone Number',
  IP: 'IP Address',
  PAN: 'Indian PAN Card',
  AADHAAR: 'Indian Aadhaar (Verhoeff)',
  CREDIT_CARD: 'Credit Card (Luhn)',
};

export const PAN_ENTITY_TYPES = {
  P: 'Individual (Person)',
  C: 'Company',
  H: 'Hindu Undivided Family (HUF)',
  F: 'Partnership Firm / LLP',
  A: 'Association of Persons (AOP)',
  T: 'Trust',
  B: 'Body of Individuals (BOI)',
  L: 'Local Authority',
  J: 'Artificial Juridical Person',
  G: 'Government Agency',
};

// Priority score for resolving overlapping spans
const PRIORITY_SCORES = {
  CREDIT_CARD: 60,
  AADHAAR: 60,
  PAN: 50,
  EMAIL: 40,
  IP: 30,
  PHONE: 20,
};

/**
 * Detects all PII entities and tracks rejected false positives with checksum validation.
 * @param {string} text - Raw input text
 * @returns {Object} { entities: Array, falsePositives: Array, counts: Object, blockedCount: number }
 */
export function detectPII(text) {
  if (!text || typeof text !== 'string') {
    return {
      entities: [],
      falsePositives: [],
      counts: { EMAIL: 0, PHONE: 0, IP: 0, PAN: 0, AADHAAR: 0, CREDIT_CARD: 0 },
      blockedCount: 0,
    };
  }

  const rawMatches = [];
  const falsePositives = [];

  // 1. Emails (RFC 5322 compliant pattern)
  const emailRegex = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g;
  let match;
  while ((match = emailRegex.exec(text)) !== null) {
    rawMatches.push({
      type: 'EMAIL',
      raw: match[0],
      start: match.index,
      end: match.index + match[0].length,
      priority: PRIORITY_SCORES.EMAIL,
      meta: {
        domain: match[0].split('@')[1],
        valid: true,
      },
    });
  }

  // 2. Indian PAN: [A-Z]{5}[0-9]{4}[A-Z]{1}
  const panRegex = /\b([A-Z]{5}[0-9]{4}[A-Z]{1})\b/g;
  while ((match = panRegex.exec(text)) !== null) {
    const rawPan = match[0];
    const entityChar = rawPan.charAt(3);
    const entityTypeDesc = PAN_ENTITY_TYPES[entityChar] || 'Standard Registered Entity';

    rawMatches.push({
      type: 'PAN',
      raw: rawPan,
      start: match.index,
      end: match.index + rawPan.length,
      priority: PRIORITY_SCORES.PAN,
      meta: {
        entityCategory: entityTypeDesc,
        status: 'Valid PAN Format',
        valid: true,
      },
    });
  }

  // 3. Indian Aadhaar: 12 digits, begins with 2-9, optional spaces/dashes
  // Strict non-digit lookaround to prevent matching parts of 16-digit cards or longer numbers
  const aadhaarRegex = /(?<![\d-])([2-9]\d{3}[\s-]?\d{4}[\s-]?\d{4})(?![\s-]?\d)/g;
  while ((match = aadhaarRegex.exec(text)) !== null) {
    const rawAadhaar = match[0];
    const cleanDigits = rawAadhaar.replace(/[\s-]/g, '');

    if (cleanDigits.length === 12) {
      if (validateVerhoeff(cleanDigits)) {
        rawMatches.push({
          type: 'AADHAAR',
          raw: rawAadhaar,
          start: match.index,
          end: match.index + rawAadhaar.length,
          priority: PRIORITY_SCORES.AADHAAR,
          meta: {
            checksumAlgorithm: 'Verhoeff (Dihedral D5)',
            status: 'Verhoeff Checksum Passed',
            valid: true,
          },
        });
      } else {
        // Record as False Positive
        falsePositives.push({
          type: 'REJECTED_AADHAAR',
          raw: rawAadhaar,
          start: match.index,
          end: match.index + rawAadhaar.length,
          reason: 'Failed Verhoeff Dihedral D5 Checksum (Non-Aadhaar 12-digit number / Invalid ID)',
        });
      }
    }
  }

  // 4. Credit Cards: 13-19 digits, standard grouping (4-4-4-4, 4-6-5, or continuous)
  const cardRegex = /(?<![\d-])(?:\d{4}[\s-]\d{4}[\s-]\d{4}[\s-]\d{1,7}|\d{4}[\s-]\d{6}[\s-]\d{5}|\d{13,19})(?![\s-]?\d)/g;
  while ((match = cardRegex.exec(text)) !== null) {
    const rawCard = match[0];
    const cleanDigits = rawCard.replace(/[\s-]/g, '');

    if (cleanDigits.length >= 13 && cleanDigits.length <= 19) {
      if (validateLuhn(cleanDigits)) {
        const brand = detectCardBrand(cleanDigits);
        rawMatches.push({
          type: 'CREDIT_CARD',
          raw: rawCard,
          start: match.index,
          end: match.index + rawCard.length,
          priority: PRIORITY_SCORES.CREDIT_CARD,
          meta: {
            brand,
            checksumAlgorithm: 'Luhn Mod-10',
            status: 'Luhn Checksum Passed',
            valid: true,
          },
        });
      } else if (cleanDigits.length >= 15 && cleanDigits.length <= 16) {
        // Log deliberate decoy order/tracking IDs as false positives
        falsePositives.push({
          type: 'REJECTED_CREDIT_CARD',
          raw: rawCard,
          start: match.index,
          end: match.index + rawCard.length,
          reason: `Failed Luhn Checksum (${cleanDigits.length}-digit Order / Tracking ID / Non-PAN sequence)`,
        });
      }
    }
  }

  // 5. IP Addresses (Strict IPv4 bounds 0-255, and IPv6)
  const ipv4Regex = /\b(?:25[0-5]|2[0-4][0-9]|1[0-9]{2}|[1-9]?[0-9])\.(?:25[0-5]|2[0-4][0-9]|1[0-9]{2}|[1-9]?[0-9])\.(?:25[0-5]|2[0-4][0-9]|1[0-9]{2}|[1-9]?[0-9])\.(?:25[0-5]|2[0-4][0-9]|1[0-9]{2}|[1-9]?[0-9])\b/g;
  while ((match = ipv4Regex.exec(text)) !== null) {
    rawMatches.push({
      type: 'IP',
      raw: match[0],
      start: match.index,
      end: match.index + match[0].length,
      priority: PRIORITY_SCORES.IP,
      meta: {
        version: 'IPv4',
        valid: true,
      },
    });
  }

  const ipv6Regex = /\b(?:[0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}\b|\b(?:[0-9a-fA-F]{1,4}:){1,7}:[0-9a-fA-F]{1,4}\b/g;
  while ((match = ipv6Regex.exec(text)) !== null) {
    rawMatches.push({
      type: 'IP',
      raw: match[0],
      start: match.index,
      end: match.index + match[0].length,
      priority: PRIORITY_SCORES.IP,
      meta: {
        version: 'IPv6',
        valid: true,
      },
    });
  }

  // 6. Phone Numbers:
  // - Indian Mobile: (+91 or 0 prefix optional, starting with 6-9, 10 digits)
  // - International: +1, +44, etc. with valid area codes and line numbers
  const phoneRegex = /(?<![\d-])(?:\+91[\s.-]?|0)?[6-9]\d{4}[\s.-]?\d{5}(?![\s-]?\d)|(?<![\d-])(?:\+91[\s.-]?|0)?[6-9]\d{9}(?![\s-]?\d)|(?<![\d-])\+(?:1|44|61|81|49)[\s.-]?(?:\(?\d{2,4}\)?[\s.-]?)?\d{3,4}[\s.-]?\d{3,4}(?![\s-]?\d)/g;
  while ((match = phoneRegex.exec(text)) !== null) {
    rawMatches.push({
      type: 'PHONE',
      raw: match[0],
      start: match.index,
      end: match.index + match[0].length,
      priority: PRIORITY_SCORES.PHONE,
      meta: {
        format: match[0].startsWith('+') ? 'International' : 'Domestic Mobile',
        valid: true,
      },
    });
  }

  // Cleanly resolve overlapping spans using Priority Score + Longest-Match sorting
  // 1. Sort matches by start index, then priority descending, then length descending
  rawMatches.sort((a, b) => {
    if (a.start !== b.start) return a.start - b.start;
    if (b.priority !== a.priority) return b.priority - a.priority;
    return (b.end - b.start) - (a.end - a.start);
  });

  const resolvedEntities = [];
  let lastEnd = -1;

  for (const item of rawMatches) {
    // If this item starts after or at lastEnd, no overlap
    if (item.start >= lastEnd) {
      resolvedEntities.push(item);
      lastEnd = item.end;
    } else {
      // Overlap detected: check if current item has higher priority or longer span
      const prev = resolvedEntities[resolvedEntities.length - 1];
      if (item.priority > prev.priority || (item.priority === prev.priority && (item.end - item.start) > (prev.end - prev.start))) {
        resolvedEntities[resolvedEntities.length - 1] = item;
        lastEnd = item.end;
      }
      // Otherwise skip lower-priority overlapping candidate
    }
  }

  // Compute category counts
  const counts = {
    EMAIL: 0,
    PHONE: 0,
    IP: 0,
    PAN: 0,
    AADHAAR: 0,
    CREDIT_CARD: 0,
  };

  for (const ent of resolvedEntities) {
    if (counts[ent.type] !== undefined) {
      counts[ent.type]++;
    }
  }

  return {
    entities: resolvedEntities,
    falsePositives,
    counts,
    blockedCount: falsePositives.length,
  };
}

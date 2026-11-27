/**
 * Unit Test Suite for PII Shield Engine
 * Verifies:
 * 1. Luhn algorithm passes valid Visa/Mastercard/RuPay/Amex numbers and rejects random 16-digit strings.
 * 2. Verhoeff algorithm passes valid 12-digit Aadhaar test numbers and rejects invalid checksums.
 * 3. Consistent Pseudonymization maps duplicate emails/IDs to the exact same token across multi-line text and CSV rows.
 * 4. PII Detector correctly flags valid entities and logs rejected false positives into telemetry.
 */

import { validateLuhn, detectCardBrand } from '../src/engine/luhn.js';
import { validateVerhoeff, computeVerhoeff } from '../src/engine/verhoeff.js';
import { detectPII } from '../src/engine/detector.js';
import { redactText, REDACTION_MODES } from '../src/engine/redactor.js';

let totalTests = 0;
let passedTests = 0;
let failedTests = 0;

function assert(condition, message) {
  totalTests++;
  if (condition) {
    passedTests++;
    console.log(`  \x1b[32m✔ PASS:\x1b[0m ${message}`);
  } else {
    failedTests++;
    console.error(`  \x1b[31m✖ FAIL:\x1b[0m ${message}`);
  }
}

function assertEqual(actual, expected, message) {
  totalTests++;
  if (actual === expected) {
    passedTests++;
    console.log(`  \x1b[32m✔ PASS:\x1b[0m ${message}`);
  } else {
    failedTests++;
    console.error(`  \x1b[31m✖ FAIL:\x1b[0m ${message} (Expected: "${expected}", Actual: "${actual}")`);
  }
}

console.log('\n======================================================');
console.log('       PII SHIELD CORE ENGINE UNIT TEST SUITE         ');
console.log('======================================================\n');

// ---------------------------------------------------------------------------
// 1. Luhn Checksum Algorithm Tests
// ---------------------------------------------------------------------------
console.log('\x1b[34m[1/4] Testing Luhn (Mod-10) Algorithm & Card Brand Detection\x1b[0m');

// Valid test cards
const validVisa = '4242 4242 4242 4242';
const validMastercard = '5105 1051 0510 5100';
const validAmex = '3782 822463 10005';
const validRuPay = '6071 2345 6789 0120';

assert(validateLuhn(validVisa), 'Valid 16-digit Visa passes Luhn algorithm');
assertEqual(detectCardBrand(validVisa), 'Visa', 'Visa brand correctly identified');

assert(validateLuhn(validMastercard), 'Valid 16-digit Mastercard passes Luhn algorithm');
assertEqual(detectCardBrand(validMastercard), 'Mastercard', 'Mastercard brand correctly identified');

assert(validateLuhn(validAmex), 'Valid 15-digit American Express passes Luhn algorithm');
assertEqual(detectCardBrand(validAmex), 'American Express', 'Amex brand correctly identified');

assert(validateLuhn(validRuPay), 'Valid 16-digit RuPay passes Luhn algorithm');
assertEqual(detectCardBrand(validRuPay), 'RuPay', 'RuPay brand correctly identified');

// Random 16-digit strings & decoy tracking IDs that MUST fail Luhn
const decoyTrackingId1 = '9876-5432-1098-7654';
const decoyTrackingId2 = '4111 2222 3333 4443';
const random16Digit = '1234567890123456';

assert(!validateLuhn(decoyTrackingId1), 'Decoy tracking ID 9876-5432-1098-7654 is rejected by Luhn');
assert(!validateLuhn(decoyTrackingId2), 'Decoy barcode 4111 2222 3333 4443 is rejected by Luhn');
assert(!validateLuhn(random16Digit), 'Arbitrary 16-digit sequence 1234567890123456 is rejected by Luhn');

// ---------------------------------------------------------------------------
// 2. Verhoeff Dihedral D5 Checksum Algorithm Tests (Indian Aadhaar)
// ---------------------------------------------------------------------------
console.log('\n\x1b[34m[2/4] Testing Verhoeff Dihedral D5 Algorithm (Aadhaar)\x1b[0m');

// Compute and validate known Verhoeff check digits
const testBase1 = '23456789012';
const checkDigit1 = computeVerhoeff(testBase1);
const fullAadhaar1 = `${testBase1}${checkDigit1}`;
assert(validateVerhoeff(fullAadhaar1), `Valid Aadhaar ${fullAadhaar1} passes Verhoeff checksum`);

const validAadhaarWithSpaces = '2345 6789 0124';
const validAadhaar2 = '3675 9834 1257';
const validAadhaar3 = '8912 3456 7891';
assert(validateVerhoeff(validAadhaarWithSpaces), 'Formatted 12-digit Aadhaar "2345 6789 0124" passes Verhoeff');
assert(validateVerhoeff(validAadhaar2), 'Formatted 12-digit Aadhaar "3675 9834 1257" passes Verhoeff');
assert(validateVerhoeff(validAadhaar3), 'Formatted 12-digit Aadhaar "8912 3456 7891" passes Verhoeff');

// Deliberately corrupted / random 12-digit numbers that MUST fail Verhoeff
const corruptedAadhaar1 = '2345 6789 0120'; // check digit should be 4
const corruptedAadhaar2 = '5489 1234 5671';
const random12Digits = '123456789012';
assert(!validateVerhoeff(corruptedAadhaar1), 'Corrupted Aadhaar "2345 6789 0120" is rejected by Verhoeff');
assert(!validateVerhoeff(corruptedAadhaar2), 'Invalid 12-digit string "5489 1234 5671" is rejected by Verhoeff');
assert(!validateVerhoeff(random12Digits), 'Sequential 12-digit "123456789012" is rejected by Verhoeff');

// ---------------------------------------------------------------------------
// 3. Consistent Pseudonymization Tests
// ---------------------------------------------------------------------------
console.log('\n\x1b[34m[3/4] Testing Consistent Pseudonymization Mapping\x1b[0m');

const multiLineText = `
Line 1: Contact john.doe@acme.com with PAN ABCDE1234F.
Line 2: Secondary support to sarah.smith@test.org.
Line 3: Repeat email for confirmation: john.doe@acme.com.
Line 4: Repeat PAN for confirmation: ABCDE1234F.
Line 5: Third user arrives: alex.turner@corp.net.
`;

const detectionResult = detectPII(multiLineText);
const pseudonymized = redactText(multiLineText, detectionResult.entities, REDACTION_MODES.PSEUDONYMIZE);

// john.doe@acme.com should be USER_01 both times
// sarah.smith@test.org should be USER_02
// alex.turner@corp.net should be USER_03
// ABCDE1234F should be PAN_01 both times
assertEqual(pseudonymized.pseudonymMap['john.doe@acme.com'], 'USER_01', 'First recurring email mapped to USER_01');
assertEqual(pseudonymized.pseudonymMap['sarah.smith@test.org'], 'USER_02', 'Second email mapped to USER_02');
assertEqual(pseudonymized.pseudonymMap['alex.turner@corp.net'], 'USER_03', 'Third email mapped to USER_03');
assertEqual(pseudonymized.pseudonymMap['ABCDE1234F'], 'PAN_01', 'Recurring PAN mapped to PAN_01');

// Verify actual text occurrences
const user01Occurrences = (pseudonymized.sanitizedText.match(/USER_01/g) || []).length;
const pan01Occurrences = (pseudonymized.sanitizedText.match(/PAN_01/g) || []).length;
assertEqual(user01Occurrences, 2, 'USER_01 appears exactly 2 times in sanitized text');
assertEqual(pan01Occurrences, 2, 'PAN_01 appears exactly 2 times in sanitized text');

// CSV row consistency test
const csvSample = `user,email,pan
1,john.doe@acme.com,ABCDE1234F
2,john.doe@acme.com,ABCDE1234F`;

const csvDetection = detectPII(csvSample);
const csvRedacted = redactText(csvSample, csvDetection.entities, REDACTION_MODES.PSEUDONYMIZE);
const csvUser01Count = (csvRedacted.sanitizedText.match(/USER_01/g) || []).length;
assertEqual(csvUser01Count, 2, 'Consistent pseudonymization works across CSV rows for duplicate entries');

// ---------------------------------------------------------------------------
// 4. False-Positive Rejection & Telemetry Validation
// ---------------------------------------------------------------------------
console.log('\n\x1b[34m[4/4] Testing False Positive Detection & Telemetry Tracking\x1b[0m');

const mixedNoisyText = `
Customer rohan.deshmukh@fintechhub.in presented card 4242-4242-4242-4242.
Order reference tracking number is 9876-5432-1098-7654 (16-digit decoy).
Valid Aadhaar: 2345 6789 0124.
Invalid Aadhaar: 2345 6789 0120 (checksum fail).
`;

const telemetryTest = detectPII(mixedNoisyText);

// Assert valid entities were detected
const creditCardMatches = telemetryTest.entities.filter(e => e.type === 'CREDIT_CARD');
const aadhaarMatches = telemetryTest.entities.filter(e => e.type === 'AADHAAR');
const emailMatches = telemetryTest.entities.filter(e => e.type === 'EMAIL');

assertEqual(creditCardMatches.length, 1, 'Only valid Luhn card was accepted as CREDIT_CARD');
assertEqual(aadhaarMatches.length, 1, 'Only valid Verhoeff Aadhaar was accepted as AADHAAR');
assertEqual(emailMatches.length, 1, 'Email was detected properly');

// Assert false positives were blocked and tracked
assertEqual(telemetryTest.blockedCount, 2, 'Exactly 2 false positives were blocked');
const cardFalsePositive = telemetryTest.falsePositives.find(fp => fp.type === 'REJECTED_CREDIT_CARD');
const aadhaarFalsePositive = telemetryTest.falsePositives.find(fp => fp.type === 'REJECTED_AADHAAR');

assert(!!cardFalsePositive, 'Decoy 16-digit order ID logged in falsePositives telemetry');
assert(!!aadhaarFalsePositive, 'Corrupted 12-digit Aadhaar logged in falsePositives telemetry');

console.log('\n======================================================');
console.log(`TOTAL TESTS: ${totalTests} | PASSED: ${passedTests} | FAILED: ${failedTests}`);
console.log('======================================================\n');

if (failedTests > 0) {
  process.exit(1);
} else {
  console.log('\x1b[32m✔ ALL ENGINE VALIDATION TESTS PASSED PERFECTLY!\x1b[0m\n');
  process.exit(0);
}

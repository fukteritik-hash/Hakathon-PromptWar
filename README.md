# PII Shield Studio 🛡️

> **100% Client-Side, Zero-Server PII Data Sanitization & Redaction Web App**  
> Built for developer privacy, enterprise audit compliance, and high-performance local text de-identification.

---

## ⚡ Key Highlights & Architecture

- **🔒 100% Offline / Client-Side Verified:** Zero network requests (`fetch`, `XMLHttpRequest`, or WebSockets) for data processing. All detection, checksum calculation, and redactions execute strictly in local browser memory.
- **🧮 Mathematical Checksum Integrity:**
  - **Indian Aadhaar (UIDAI):** Validated using the **Verhoeff algorithm** (dihedral group $D_5$ permutations) to eliminate random 12-digit false positives.
  - **Payment Cards:** Validated using the **Luhn (Mod-10) algorithm** across Visa, Mastercard, RuPay, and American Express. Decoy 16-digit order numbers and carrier tracking barcodes are filtered out and logged as *Blocked False Positives*.
  - **Indian PAN:** Validated via Income Tax department entity-type matching (4th character classification: Individual `P`, Company `C`, Firm `F`, Trust `T`, etc.).
- **⚡ Three Live Redaction Modes (<50ms Instantaneous Switch):**
  1. **Full Mask:** Tokens replaced with `[REDACTED_<TYPE>]` (e.g. `[REDACTED_PAN]`, `[REDACTED_CARD]`).
  2. **Partial Mask:** Context preserved for verification (e.g. `ro***@domain.com`, `+91-XXXXXX3210`, `XXXX-XXXX-0366`, `ABXXXXX34F`).
  3. **Consistent Pseudonymization:** Deterministic in-memory session dictionary mapping recurring entities to identical tokens across multi-line logs and CSV rows (`john@acme.com` → `USER_01`).
- **📊 Live Side-by-Side Diff Studio:**
  - Left Pane: Color-coded inline entity highlights with interactive hover tooltips (showing Entity Class, Checksum Status, and byte positions).
  - Right Pane: Sanitized text stream with synchronized scrolling and instantaneous updates.
  - Audit Telemetry Bar: Real-time category counters + "False Positives Blocked" filter inspector.
- **💾 1-Click Zero-PII Compliance Exports:**
  - Download Sanitized File (`.txt` or `.csv`).
  - Download Zero-PII Compliance Audit Report (`.json` for GDPR / DPDP audit compliance).
  - 1-Click Copy with visual feedback.
- **📑 Judge & Architecture Dossier:** Built-in modal documenting the mathematical formulas, regex priority matrices, and privacy invariants.

---

## 🚀 Quick Start

### 1. Run Unit Tests (Node.js)
```bash
npm test
# Or directly:
node tests/validator.test.js
```

### 2. Launch Development Studio
```bash
npm run dev
```
Open **[http://localhost:3000](http://localhost:3000)** in your browser.

### 3. Build for Production
```bash
npm run build
```

---

## 📂 Project Structure

```
Hakathon-PromptWar/
├── src/
│   ├── engine/
│   │   ├── verhoeff.js       # Verhoeff dihedral D5 multiplication & permutation tables
│   │   ├── luhn.js           # Luhn Mod-10 algorithm & card issuer identification
│   │   ├── detector.js       # PII regex patterns, checksum verification & overlap resolution
│   │   └── redactor.js       # Full, Partial, and Consistent Pseudonymization modes
│   ├── data/
│   │   └── samples.js        # Realistic mixed telemetry logs, support tickets, & CSV samples
│   ├── components/
│   │   ├── Header.jsx             # Brand, offline status badge, and navigation
│   │   ├── TelemetryBar.jsx       # Category metrics & False Positives Blocked counter
│   │   ├── ControlToolbar.jsx     # Mode selector, 1-click presets, file uploader, exports
│   │   ├── DiffViewer.jsx         # Synchronized dual-pane diff with hover metadata tooltips
│   │   ├── PromptLogModal.jsx     # Hackathon Judge & Architecture Dossier modal
│   │   └── FalsePositivesModal.jsx# Filtered decoys inspector
│   ├── App.jsx               # Main state orchestration
│   ├── main.jsx              # React DOM entry
│   └── index.css             # Tailwind CSS tokens & styling
├── tests/
│   └── validator.test.js     # Comprehensive unit tests (31 test cases)
├── index.html                # App shell with Inter & JetBrains Mono fonts
├── vite.config.js            # Vite + React + Tailwind v4 config
└── package.json
```

---

## 🎨 Design System & WCAG AA Tokens

| Entity Type | Accent Hex | Role / Algorithm |
| :--- | :--- | :--- |
| **Email** | `#38BDF8` (Sky) | RFC 5322 Compliant Parser |
| **Phone** | `#A78BFA` (Violet) | Domestic Mobile & International Formats |
| **IP Address** | `#FBBF24` (Amber) | Strict 0-255 Octet Bounds & IPv6 |
| **Indian PAN** | `#F472B6` (Pink) | Format & Entity-Type Category Validation |
| **Indian Aadhaar** | `#FB923C` (Orange) | Verhoeff Dihedral $D_5$ Algorithm |
| **Credit Card** | `#34D399` (Emerald) | Luhn Mod-10 Algorithm (Visa, MC, RuPay, Amex) |

---

## 🧪 Unit Test Coverage (`tests/validator.test.js`)

- **Luhn Checksum:** Validates genuine Visa, Mastercard, American Express, and RuPay card sequences; blocks 16-digit order identifiers, tracking barcodes, and arbitrary numbers.
- **Verhoeff Checksum:** Validates genuine 12-digit Indian Aadhaar numbers; blocks corrupted check digits and sequential 12-digit strings.
- **Consistent Pseudonymization:** Verifies identical `USER_01`, `PAN_01`, etc. token assignments across multiple occurrences in multi-line logs and structured CSV columns.
- **False-Positive Telemetry:** Asserts that rejected non-card / non-Aadhaar numbers increment the "False Positives Blocked" counter without scrambling user data.

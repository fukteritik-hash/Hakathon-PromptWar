import React, { useState } from 'react';
import { 
  X, 
  FileText, 
  Cpu, 
  ShieldCheck, 
  Layers, 
  Calculator, 
  Code2, 
  FileJson, 
  Check, 
  Copy,
  Lock
} from 'lucide-react';

export default function PromptLogModal({ isOpen, onClose }) {
  const [activeTab, setActiveTab] = useState('architecture');
  const [copiedSection, setCopiedSection] = useState(null);

  if (!isOpen) return null;

  const copyToClipboard = (text, sectionId) => {
    navigator.clipboard.writeText(text);
    setCopiedSection(sectionId);
    setTimeout(() => setCopiedSection(null), 2000);
  };

  const tabs = [
    { id: 'architecture', label: 'Architecture & Zero-Server', icon: Lock },
    { id: 'checksums', label: 'Verhoeff & Luhn Algorithms', icon: Calculator },
    { id: 'regex-spans', label: 'Regex & Overlap Resolution', icon: Code2 },
    { id: 'pseudonymization', label: 'Consistent Pseudonymization', icon: Layers },
    { id: 'audit-spec', label: 'Zero-PII Compliance Spec', icon: FileJson },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-4xl bg-[#111827] border border-[#1F2937] rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#1F2937] bg-[#0d131f]">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-sky-500/10 border border-sky-500/30 text-sky-400">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                Prompt & System Architecture Dossier
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-sky-950 text-sky-300 border border-sky-800">
                  JUDGE SPECIFICATION
                </span>
              </h2>
              <p className="text-xs text-gray-400">
                Detailed design decisions, mathematical checksum proofs, and client-side privacy architecture
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-gray-400 hover:text-white rounded-lg hover:bg-[#1F2937] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-1 px-6 pt-3 bg-[#0d131f] border-b border-[#1F2937] overflow-x-auto">
          {tabs.map((tab) => {
            const IconComponent = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-3.5 py-2 border-b-2 text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  isActive
                    ? 'border-sky-500 text-sky-400 bg-sky-500/10 rounded-t-lg'
                    : 'border-transparent text-gray-400 hover:text-gray-200 hover:bg-[#1f293d]/40 rounded-t-lg'
                }`}
              >
                <IconComponent className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Content Body */}
        <div className="p-6 overflow-y-auto space-y-6 text-xs text-gray-300 leading-relaxed font-sans">

          {/* TAB 1: ARCHITECTURE & ZERO-SERVER */}
          {activeTab === 'architecture' && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-emerald-950/20 border border-emerald-500/30 text-emerald-300 space-y-2">
                <h3 className="font-bold text-sm text-emerald-200 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  100% Client-Side / Zero-Server Invariant
                </h3>
                <p className="text-xs leading-relaxed text-emerald-300/90">
                  PII Shield operates with a zero-trust, client-isolated execution model. Data never leaves
                  the browser runtime:
                </p>
                <ul className="list-disc list-inside space-y-1 text-xs text-emerald-300/80">
                  <li><strong>Zero Network Calls:</strong> No <code className="bg-emerald-900/60 px-1 py-0.5 rounded">fetch()</code>, <code className="bg-emerald-900/60 px-1 py-0.5 rounded">XMLHttpRequest</code>, or WebSocket connections exist for text processing.</li>
                  <li><strong>Local File Reading:</strong> Files (.txt, .csv) are processed via the standard HTML5 <code className="bg-emerald-900/60 px-1 py-0.5 rounded">FileReader</code> API entirely in user memory.</li>
                  <li><strong>In-Memory Volatility:</strong> Sanitization state and pseudonymization dictionaries exist solely in transient memory and are discarded upon browser tab closure.</li>
                </ul>
              </div>

              <div className="border border-[#1F2937] rounded-xl p-4 bg-[#0B0F19] space-y-2">
                <h4 className="font-bold text-white text-xs uppercase tracking-wider text-sky-400">
                  Data Flow Pipeline
                </h4>
                <div className="font-mono text-[11px] bg-[#090d16] p-3 rounded-lg border border-[#1F2937] text-gray-300">
                  [User Input / File Drop] <br />
                  &nbsp;&nbsp;↓ (100% Client Memory)<br />
                  [PII Detection Engine (`src/engine/detector.js`)] <br />
                  &nbsp;&nbsp;├─ RFC 5322 Email Parser<br />
                  &nbsp;&nbsp;├─ Indian PAN Validator (Entity Character Categorization)<br />
                  &nbsp;&nbsp;├─ Verhoeff Dihedral D5 Checksum (Indian Aadhaar)<br />
                  &nbsp;&nbsp;├─ Luhn Mod-10 Checksum (Credit Cards: Visa, MC, RuPay, Amex)<br />
                  &nbsp;&nbsp;└─ False Positive Isolation (Rejection of Non-Luhn Tracking IDs)<br />
                  &nbsp;&nbsp;↓<br />
                  [Priority & Overlapping Span Resolver]<br />
                  &nbsp;&nbsp;↓<br />
                  [Redaction Engine (`src/engine/redactor.js`)] <br />
                  &nbsp;&nbsp;├─ Full Mask: `[REDACTED_TYPE]`<br />
                  &nbsp;&nbsp;├─ Partial Mask: `ro***@domain.com`, `XXXX-XXXX-0366`<br />
                  &nbsp;&nbsp;└─ Consistent Pseudonymization: Deterministic Dictionary (`USER_01`)<br />
                  &nbsp;&nbsp;↓<br />
                  [Live Synchronized Diff Studio & Zero-PII Compliance Export]
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: VERHOEFF & LUHN ALGORITHMS */}
          {activeTab === 'checksums' && (
            <div className="space-y-4">
              <div className="border border-[#1F2937] rounded-xl p-4 bg-[#0B0F19] space-y-2">
                <h3 className="font-bold text-sm text-amber-300 flex items-center gap-2">
                  <Calculator className="w-4 h-4 text-amber-400" />
                  Verhoeff Checksum Algorithm (Dihedral Group D5)
                </h3>
                <p className="text-gray-300 text-xs">
                  The Indian Unique Identification Authority of India (UIDAI) utilizes the Verhoeff algorithm
                  to compute the 12th check digit of all Aadhaar numbers. Unlike simple modulo-10 sums,
                  Verhoeff detects <strong>100% of all single-digit errors</strong> and <strong>transposition errors between adjacent digits</strong>.
                </p>
                <div className="bg-[#090d16] p-3 rounded-lg border border-[#1F2937] font-mono text-[11px] text-gray-300">
                  <strong>Permutation Table (p) & Multiplication Table (d) in D5:</strong><br />
                  c = 0<br />
                  for i = 0 to len - 1 (right-to-left):<br />
                  &nbsp;&nbsp;c = d[c][p[i % 8][digit]]<br />
                  valid = (c === 0)
                </div>
              </div>

              <div className="border border-[#1F2937] rounded-xl p-4 bg-[#0B0F19] space-y-2">
                <h3 className="font-bold text-sm text-emerald-300 flex items-center gap-2">
                  <Calculator className="w-4 h-4 text-emerald-400" />
                  Luhn Checksum Algorithm (Mod-10)
                </h3>
                <p className="text-gray-300 text-xs">
                  International credit card networks (Visa, Mastercard, RuPay, American Express, Discover) enforce
                  the Luhn formula (ISO/IEC 7812-1). In PII Shield, Luhn validation prevents accidental scrambling of:
                </p>
                <ul className="list-disc list-inside space-y-1 text-gray-400 text-xs">
                  <li>16-digit logistics and shipment barcodes (e.g., FedEx, DHL, Blue Dart)</li>
                  <li>16-digit ecommerce order references and invoice IDs</li>
                  <li>16-digit internal database UUIDs and partition hashes</li>
                </ul>
                <div className="bg-[#090d16] p-3 rounded-lg border border-[#1F2937] font-mono text-[11px] text-gray-300">
                  Luhn Validation:<br />
                  Sum = (sum of unaltered digits) + (sum of double digits modulo 9)<br />
                  valid = (Sum % 10 === 0)
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: REGEX & SPANS */}
          {activeTab === 'regex-spans' && (
            <div className="space-y-4">
              <div className="border border-[#1F2937] rounded-xl p-4 bg-[#0B0F19] space-y-3">
                <h3 className="font-bold text-sm text-sky-300 flex items-center gap-2">
                  <Code2 className="w-4 h-4 text-sky-400" />
                  Overlapping Regex Priority Matrix
                </h3>
                <p className="text-xs text-gray-300">
                  When raw text is evaluated, multiple patterns may match overlapping substrings (for example, a 16-digit card
                  number containing a sequence that looks like a phone number, or a PAN card embedded within an identifier).
                  PII Shield resolves overlaps using strict deterministic sorting:
                </p>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-[11px]">
                    <thead>
                      <tr className="border-b border-[#1F2937] text-gray-400">
                        <th className="py-1.5 font-semibold">Priority</th>
                        <th className="py-1.5 font-semibold">Entity Type</th>
                        <th className="py-1.5 font-semibold">Validation Requirement</th>
                        <th className="py-1.5 font-semibold">Weight</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#1F2937]/50 text-gray-300 font-mono">
                      <tr>
                        <td className="py-1.5 text-emerald-400">P0 (Highest)</td>
                        <td>CREDIT_CARD</td>
                        <td>Luhn Mod-10 Checksum Pass</td>
                        <td>60</td>
                      </tr>
                      <tr>
                        <td className="py-1.5 text-orange-400">P0 (Highest)</td>
                        <td>AADHAAR</td>
                        <td>Verhoeff Dihedral D5 Pass</td>
                        <td>60</td>
                      </tr>
                      <tr>
                        <td className="py-1.5 text-pink-400">P1</td>
                        <td>PAN</td>
                        <td>4th Character Entity Classification</td>
                        <td>50</td>
                      </tr>
                      <tr>
                        <td className="py-1.5 text-sky-400">P2</td>
                        <td>EMAIL</td>
                        <td>RFC 5322 Compliance</td>
                        <td>40</td>
                      </tr>
                      <tr>
                        <td className="py-1.5 text-amber-400">P3</td>
                        <td>IP</td>
                        <td>Strict 0-255 Octet Bounds & IPv6</td>
                        <td>30</td>
                      </tr>
                      <tr>
                        <td className="py-1.5 text-violet-400">P4</td>
                        <td>PHONE</td>
                        <td>International & Domestic Mobile Rules</td>
                        <td>20</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="border border-[#1F2937] rounded-xl p-4 bg-[#0B0F19] space-y-2">
                <h4 className="font-bold text-white text-xs uppercase tracking-wider text-pink-400">
                  Indian PAN 4th Character Mapping
                </h4>
                <p className="text-xs text-gray-400">
                  In Indian Income Tax PAN numbers (<code className="text-gray-200">AAAAA9999A</code>), the 4th character encodes
                  the holder's entity status:
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 font-mono text-[11px] pt-1">
                  <div className="p-1.5 rounded bg-[#111827] border border-[#1F2937]"><strong>P</strong>: Individual</div>
                  <div className="p-1.5 rounded bg-[#111827] border border-[#1F2937]"><strong>C</strong>: Company</div>
                  <div className="p-1.5 rounded bg-[#111827] border border-[#1F2937]"><strong>H</strong>: HUF</div>
                  <div className="p-1.5 rounded bg-[#111827] border border-[#1F2937]"><strong>F</strong>: Firm / LLP</div>
                  <div className="p-1.5 rounded bg-[#111827] border border-[#1F2937]"><strong>T</strong>: Trust</div>
                  <div className="p-1.5 rounded bg-[#111827] border border-[#1F2937]"><strong>G</strong>: Govt Agency</div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: CONSISTENT PSEUDONYMIZATION */}
          {activeTab === 'pseudonymization' && (
            <div className="space-y-4">
              <div className="border border-[#1F2937] rounded-xl p-4 bg-[#0B0F19] space-y-3">
                <h3 className="font-bold text-sm text-indigo-300 flex items-center gap-2">
                  <Layers className="w-4 h-4 text-indigo-400" />
                  Deterministic Session Dictionary
                </h3>
                <p className="text-xs text-gray-300 leading-relaxed">
                  Data science teams and LLM fine-tuning pipelines often require anonymized data that still
                  preserves relational join integrity across rows. Consistent Pseudonymization creates a session
                  dictionary where:
                </p>
                <div className="bg-[#090d16] p-3 rounded-lg border border-[#1F2937] font-mono text-[11px] space-y-1">
                  <div>// Raw text:</div>
                  <div className="text-gray-400">Customer john.doe@acme.com approved transfer for john.doe@acme.com</div>
                  <div className="text-sky-400 pt-1">// Sanitized output:</div>
                  <div className="text-emerald-300">Customer USER_01 approved transfer for USER_01</div>
                </div>
                <ul className="list-disc list-inside space-y-1 text-gray-400 text-xs">
                  <li><strong>Normalized Keys:</strong> Strings are normalized (e.g. emails lowercased, PAN uppercased, numbers stripped of dashes) to guarantee identical tokens even if formatting fluctuates.</li>
                  <li><strong>Zero Raw Leakage:</strong> When exporting audit logs, raw keys are omitted or replaced with non-invertible identifiers.</li>
                </ul>
              </div>
            </div>
          )}

          {/* TAB 5: ZERO-PII COMPLIANCE SPEC */}
          {activeTab === 'audit-spec' && (
            <div className="space-y-4">
              <div className="border border-[#1F2937] rounded-xl p-4 bg-[#0B0F19] space-y-3">
                <h3 className="font-bold text-sm text-emerald-300 flex items-center gap-2">
                  <FileJson className="w-4 h-4 text-emerald-400" />
                  Zero-PII Compliance Audit Report Schema
                </h3>
                <p className="text-xs text-gray-300">
                  The 1-click Compliance Audit JSON export provides verifiable evidence of sanitization for GDPR, HIPAA,
                  and DPDP (India) audits without leaking a single raw PII token into audit logs:
                </p>
                <pre className="bg-[#090d16] p-3 rounded-lg border border-[#1F2937] font-mono text-[11px] text-gray-300 overflow-x-auto leading-relaxed">
{`{
  "reportVersion": "1.0",
  "appName": "PII Shield Studio",
  "generatedAt": "2026-11-27T10:15:00.000Z",
  "offlineVerified": true,
  "redactionMode": "PSEUDONYMIZE",
  "summary": {
    "totalEntitiesDetected": 9,
    "totalRedacted": 9,
    "falsePositivesBlocked": 2
  },
  "entityBreakdown": {
    "EMAIL": 3,
    "PHONE": 2,
    "IP": 1,
    "PAN": 1,
    "AADHAAR": 1,
    "CREDIT_CARD": 1
  },
  "verificationAlgorithms": {
    "creditCard": "Luhn Mod-10 Checksum",
    "aadhaar": "Verhoeff Dihedral D5 Checksum"
  },
  "pseudonymDictionarySummary": {
    "USER": 2,
    "PAN": 1,
    "CARD": 1,
    "AADHAAR": 1
  }
}`}
                </pre>
              </div>
            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3 border-t border-[#1F2937] bg-[#0d131f] flex items-center justify-between">
          <span className="text-[11px] text-gray-500 font-mono">
            PII Shield Studio • Ready for Hackathon Evaluation
          </span>
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#1F2937] hover:bg-[#2d3a4e] text-gray-200 transition-colors cursor-pointer"
          >
            Close Dossier
          </button>
        </div>

      </div>
    </div>
  );
}

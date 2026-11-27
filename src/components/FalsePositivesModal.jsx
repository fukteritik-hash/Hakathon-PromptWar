import React from 'react';
import { X, ShieldAlert, CheckCircle2, AlertTriangle, ShieldCheck, Filter } from 'lucide-react';

export default function FalsePositivesModal({ isOpen, onClose, falsePositives }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-[#111827] border border-[#1F2937] rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#1F2937] bg-[#0d131f]">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400">
              <Filter className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                Blocked False Positives Inspector
                <span className="text-xs px-2 py-0.5 rounded-full bg-amber-950 text-amber-300 border border-amber-800 font-mono">
                  {falsePositives.length} Ignored
                </span>
              </h2>
              <p className="text-xs text-gray-400">
                Non-PII numbers saved from accidental redaction by Verhoeff & Luhn checksums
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

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-4">
          <div className="p-4 rounded-xl bg-sky-950/30 border border-sky-800/40 text-xs text-sky-200 leading-relaxed flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-sky-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-white">Why Checksum Filtering is Critical:</span>
              <p className="mt-1 text-sky-300/80">
                Naive PII tools blindly redact any 16-digit or 12-digit number, corrupting internal tracking numbers,
                invoice references, and database UUIDs. PII Shield validates mathematical check digits (Luhn Mod-10 for cards,
                Verhoeff Dihedral D5 for Aadhaar), ensuring legitimate business identifiers remain intact while genuine PII is quarantined.
              </p>
            </div>
          </div>

          {falsePositives.length === 0 ? (
            <div className="text-center py-10 text-gray-500 text-xs">
              No false positives detected in current text.
            </div>
          ) : (
            <div className="space-y-2.5">
              {falsePositives.map((item, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-xl bg-[#0B0F19] border border-[#1F2937] hover:border-amber-500/40 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-sm font-semibold text-amber-300">
                      {item.raw}
                    </span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-950/80 text-amber-300 border border-amber-800/60 uppercase">
                      {item.type}
                    </span>
                  </div>
                  <p className="text-xs text-gray-400 mt-1.5 flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span>{item.reason}</span>
                  </p>
                  <div className="mt-2 text-[10px] font-mono text-gray-500">
                    Span index: [{item.start}..{item.end}] ({item.raw.length} chars)
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3 border-t border-[#1F2937] bg-[#0d131f] flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#1F2937] hover:bg-[#2d3a4e] text-gray-200 transition-colors cursor-pointer"
          >
            Close Inspector
          </button>
        </div>

      </div>
    </div>
  );
}

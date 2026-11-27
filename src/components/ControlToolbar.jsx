import React, { useRef, useState } from 'react';
import { 
  Sparkles, 
  Upload, 
  FileText, 
  Download, 
  Copy, 
  Check, 
  Trash2, 
  ShieldAlert, 
  Layers, 
  SlidersHorizontal,
  FileCheck,
  ChevronDown
} from 'lucide-react';
import { REDACTION_MODES } from '../engine/redactor';
import { SAMPLE_PRESETS } from '../data/samples';

export default function ControlToolbar({
  mode,
  onModeChange,
  onLoadPreset,
  onFileUpload,
  onClear,
  onCopySanitized,
  onDownloadSanitized,
  onDownloadAuditReport,
  isCopied,
  currentFileName,
}) {
  const fileInputRef = useRef(null);
  const [selectedPresetId, setSelectedPresetId] = useState(SAMPLE_PRESETS[0].id);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      onFileUpload(file);
      e.target.value = '';
    }
  };

  const handlePresetSelect = (presetId) => {
    setSelectedPresetId(presetId);
    const preset = SAMPLE_PRESETS.find(p => p.id === presetId);
    if (preset) {
      onLoadPreset(preset);
    }
  };

  return (
    <div className="max-w-[1720px] w-full mx-auto px-4 lg:px-8 py-2">
      <div className="card-deck p-3 rounded-2xl flex flex-col xl:flex-row items-stretch xl:items-center justify-between gap-3 shadow-xl">
        
        {/* Left Section: 1-Click Samples & File Uploader */}
        <div className="flex items-center flex-wrap gap-2.5">
          {/* Preset Selector */}
          <div className="flex items-center gap-2 bg-slate-900/90 border border-white/10 rounded-xl p-1 shadow-inner">
            <Sparkles className="w-4 h-4 text-amber-400 ml-2 shrink-0" />
            <select
              value={selectedPresetId}
              onChange={(e) => handlePresetSelect(e.target.value)}
              className="bg-transparent text-xs font-semibold text-slate-200 outline-none pr-3 py-1 cursor-pointer"
            >
              {SAMPLE_PRESETS.map((p) => (
                <option key={p.id} value={p.id} className="bg-[#0F172A] text-slate-200">
                  {p.name}
                </option>
              ))}
            </select>
            <button
              onClick={() => handlePresetSelect(selectedPresetId)}
              className="px-3 py-1 text-xs font-bold rounded-lg bg-sky-500/20 text-sky-300 hover:bg-sky-500/30 transition-all border border-sky-500/30 cursor-pointer shadow-sm"
              title="Reload chosen sample text"
            >
              Load Sample
            </button>
          </div>

          {/* Local File Uploader (TXT / CSV) */}
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept=".txt,.csv,.log,.json"
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-white/10 text-slate-300 hover:text-white text-xs font-semibold transition-all cursor-pointer shadow-inner"
            title="Upload local .txt or .csv file (Processed 100% in-browser via FileReader API)"
          >
            <Upload className="w-3.5 h-3.5 text-sky-400" />
            <span>Upload File (.txt/.csv)</span>
          </button>

          {currentFileName && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-950/40 border border-sky-500/30 text-sky-300 text-xs font-mono">
              <FileText className="w-3.5 h-3.5 text-sky-400" />
              <span className="truncate max-w-[140px] font-medium">{currentFileName}</span>
            </div>
          )}

          <button
            onClick={onClear}
            className="p-2 rounded-xl text-slate-400 hover:text-red-400 hover:bg-red-950/20 transition-all cursor-pointer"
            title="Clear workspace"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>

        {/* Center Section: Three Live Redaction Modes (Segmented Deck Pill) */}
        <div className="flex items-center justify-center">
          <div className="inline-flex p-1 rounded-2xl bg-slate-900/90 border border-white/10 shadow-inner">
            {/* Full Mask */}
            <button
              onClick={() => onModeChange(REDACTION_MODES.FULL)}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                mode === REDACTION_MODES.FULL
                  ? 'bg-gradient-to-r from-red-600/30 to-rose-600/30 border border-red-500/50 text-red-200 shadow-md shadow-red-950/50'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Full Mask: Replaces entities with [REDACTED_TYPE] (e.g. [REDACTED_PAN])"
            >
              <ShieldAlert className="w-3.5 h-3.5 text-red-400" />
              <span>Full Mask</span>
            </button>

            {/* Partial Mask */}
            <button
              onClick={() => onModeChange(REDACTION_MODES.PARTIAL)}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                mode === REDACTION_MODES.PARTIAL
                  ? 'bg-gradient-to-r from-amber-600/30 to-orange-600/30 border border-amber-500/50 text-amber-200 shadow-md shadow-amber-950/50'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Partial Mask: Preserves context (e.g. ro***@domain.com, XXXX-XXXX-0366)"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-amber-400" />
              <span>Partial Mask</span>
            </button>

            {/* Consistent Pseudonymization */}
            <button
              onClick={() => onModeChange(REDACTION_MODES.PSEUDONYMIZE)}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                mode === REDACTION_MODES.PSEUDONYMIZE
                  ? 'bg-gradient-to-r from-indigo-600/30 via-sky-600/30 to-blue-600/30 border border-sky-500/50 text-sky-200 shadow-md shadow-sky-950/50'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Consistent Pseudonymization: Deterministic tokens (USER_01, PAN_01) preserving cross-record correlation"
            >
              <Layers className="w-3.5 h-3.5 text-sky-400" />
              <span>Consistent Pseudonymization</span>
            </button>
          </div>
        </div>

        {/* Right Section: 1-Click Exports */}
        <div className="flex items-center flex-wrap gap-2 justify-end">
          {/* Copy to Clipboard */}
          <button
            onClick={onCopySanitized}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-white/10 text-slate-200 text-xs font-semibold transition-all cursor-pointer shadow-inner"
            title="Copy sanitized output to clipboard"
          >
            {isCopied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-400 font-bold">Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-slate-400" />
                <span>Copy Output</span>
              </>
            )}
          </button>

          {/* Download Sanitized File */}
          <button
            onClick={onDownloadSanitized}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-sky-600/20 to-blue-600/20 hover:from-sky-600/30 hover:to-blue-600/30 border border-sky-500/40 text-sky-200 text-xs font-semibold transition-all cursor-pointer shadow-md shadow-sky-950/40"
            title="Download sanitized text or CSV file matching input format"
          >
            <Download className="w-3.5 h-3.5 text-sky-400" />
            <span>Download File</span>
          </button>

          {/* Download Zero-PII Audit Report */}
          <button
            onClick={onDownloadAuditReport}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-emerald-600/20 to-teal-600/20 hover:from-emerald-600/30 hover:to-teal-600/30 border border-emerald-500/40 text-emerald-200 text-xs font-semibold transition-all cursor-pointer shadow-md shadow-emerald-950/40"
            title="Download Zero-PII Compliance Audit Report JSON"
          >
            <FileCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span className="hidden sm:inline">Compliance Audit JSON</span>
            <span className="sm:hidden">Audit JSON</span>
          </button>
        </div>

      </div>
    </div>
  );
}

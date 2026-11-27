import React, { useRef, useState } from 'react';
import { 
  Eye, 
  EyeOff,
  Edit3, 
  CheckCircle2, 
  ShieldCheck, 
  Copy, 
  Check, 
  Hash,
  WrapText,
  Unlink,
  Link2,
  Table as TableIcon,
  Code2,
  Maximize2,
  Minimize2,
  UploadCloud,
  FileCode,
  Sparkles,
  Lock
} from 'lucide-react';
import { ENTITY_COLORS, ENTITY_LABELS } from '../engine/detector';

/**
 * Conceals sensitive credential details (Aadhaar, Cards, PAN, Phone)
 * for screen-share / shoulder-surfing protection.
 */
export function concealValue(raw, type) {
  if (!raw) return '';
  switch (type) {
    case 'AADHAAR': {
      const clean = raw.replace(/[\s-]/g, '');
      const last4 = clean.slice(-4);
      return `•••• •••• ${last4}`;
    }
    case 'CREDIT_CARD': {
      const clean = raw.replace(/[\s-]/g, '');
      const last4 = clean.slice(-4);
      return `•••• •••• •••• ${last4}`;
    }
    case 'PAN': {
      const clean = raw.trim();
      return `•••••${clean.slice(-4)}`;
    }
    case 'PHONE': {
      const clean = raw.replace(/[\s-]/g, '');
      const last4 = clean.slice(-4);
      return `••••••${last4}`;
    }
    case 'EMAIL': {
      const parts = raw.split('@');
      if (parts.length === 2) {
        return `••••@${parts[1]}`;
      }
      return '••••@***';
    }
    default:
      return '••••••••';
  }
}

export default function DiffViewer({
  rawText,
  sanitizedText,
  entities,
  onRawTextChange,
  onFileUpload,
  activeMode,
  isCopied,
  onCopySanitized,
  concealCredentials = true,
  onToggleConcealCredentials,
}) {
  const [viewMode, setViewMode] = useState('inspect'); // 'inspect' | 'edit'
  const [showLineNumbers, setShowLineNumbers] = useState(true);
  const [wordWrap, setWordWrap] = useState(true);
  const [syncScroll, setSyncScroll] = useState(true);
  const [isTableDiff, setIsTableDiff] = useState(false);
  const [activeTooltip, setActiveTooltip] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [revealedSpans, setRevealedSpans] = useState({});

  const leftPaneRef = useRef(null);
  const rightPaneRef = useRef(null);
  const isSyncingScroll = useRef(false);

  // Synchronized scrolling between left and right panes
  const handleScroll = (sourceRef, targetRef) => {
    if (!syncScroll) return;
    if (!sourceRef.current || !targetRef.current) return;
    if (isSyncingScroll.current) return;

    isSyncingScroll.current = true;
    const { scrollTop, scrollHeight, clientHeight } = sourceRef.current;
    const scrollRatio = scrollTop / (scrollHeight - clientHeight || 1);
    
    targetRef.current.scrollTop = scrollRatio * (targetRef.current.scrollHeight - targetRef.current.clientHeight);
    targetRef.current.scrollLeft = sourceRef.current.scrollLeft;

    requestAnimationFrame(() => {
      isSyncingScroll.current = false;
    });
  };

  // Drag and drop handlers
  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file && onFileUpload) {
      onFileUpload(file);
    }
  };

  const togglePeekSpan = (spanKey) => {
    setRevealedSpans(prev => ({
      ...prev,
      [spanKey]: !prev[spanKey],
    }));
  };

  // Check if content looks like CSV
  const isCsvFormat = rawText && rawText.includes(',') && rawText.split('\n').length > 1;

  // Render original text with interactive inline entity highlights & tooltips
  const renderHighlightedContent = () => {
    if (!rawText) {
      return (
        <div className="flex flex-col items-center justify-center h-full min-h-[380px] text-gray-500 py-16 px-4 text-center">
          <UploadCloud className="w-12 h-12 text-gray-600 mb-3 animate-pulse" />
          <p className="text-sm font-medium text-gray-400">Workspace is empty</p>
          <p className="text-xs text-gray-600 mt-1 max-w-sm">
            Paste logs/text here, drag and drop a .txt/.csv file, or click "Load Sample" above.
          </p>
        </div>
      );
    }

    if (!entities || entities.length === 0) {
      return (
        <pre className={`font-mono text-xs sm:text-sm text-gray-300 leading-relaxed ${wordWrap ? 'whitespace-pre-wrap' : 'whitespace-pre'}`}>
          {rawText}
        </pre>
      );
    }

    const elements = [];
    let cursor = 0;

    entities.forEach((ent, index) => {
      // Append text preceding the entity
      if (ent.start > cursor) {
        elements.push(
          <span key={`text-${cursor}`}>
            {rawText.substring(cursor, ent.start)}
          </span>
        );
      }

      const color = ENTITY_COLORS[ent.type] || '#38BDF8';
      const spanKey = `${ent.start}-${ent.end}`;
      const isPeeked = revealedSpans[spanKey];
      
      // If credential concealment is ON and not individually peeked, disguise sensitive credential
      const displayText = (concealCredentials && !isPeeked)
        ? concealValue(ent.raw, ent.type)
        : ent.raw;

      // Inline highlighted token with hover tooltip
      elements.push(
        <span
          key={`ent-${ent.start}-${index}`}
          className="relative inline-block cursor-pointer font-mono font-semibold rounded px-1.5 py-0.5 mx-0.5 text-xs transition-all select-all group"
          style={{
            backgroundColor: `${color}20`,
            color: color,
            border: `1px solid ${color}70`,
            boxShadow: `0 0 12px ${color}25`,
          }}
          onMouseEnter={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            setActiveTooltip({
              entity: ent,
              spanKey,
              x: rect.left + rect.width / 2,
              y: rect.top,
            });
          }}
          onMouseLeave={() => setActiveTooltip(null)}
          onClick={() => togglePeekSpan(spanKey)}
          title={concealCredentials ? 'Click to temporarily peek/unhide credential' : 'Click to inspect'}
        >
          {displayText}
          <span
            className="ml-1 text-[9px] uppercase px-1 py-0.2 rounded font-sans tracking-wider font-bold"
            style={{ backgroundColor: `${color}35`, color: '#FFFFFF' }}
          >
            {ent.type}
          </span>
        </span>
      );

      cursor = ent.end;
    });

    // Append trailing text
    if (cursor < rawText.length) {
      elements.push(
        <span key={`text-end-${cursor}`}>
          {rawText.substring(cursor)}
        </span>
      );
    }

    return (
      <pre className={`font-mono text-xs sm:text-sm text-gray-200 leading-relaxed ${wordWrap ? 'whitespace-pre-wrap' : 'whitespace-pre'}`}>
        {elements}
      </pre>
    );
  };

  // CSV Table Grid Renderer
  const renderCsvTableDiff = () => {
    const rawLines = rawText.split('\n').filter(line => line.trim().length > 0);
    const sanitizedLines = sanitizedText.split('\n').filter(line => line.trim().length > 0);

    if (rawLines.length === 0) return null;

    const headers = rawLines[0].split(',');
    const rows = rawLines.slice(1);

    return (
      <div className="w-full overflow-x-auto rounded-xl border border-[#1F2937] bg-[#090d16] p-4">
        <table className="w-full border-collapse text-xs font-mono">
          <thead>
            <tr className="border-b border-[#1F2937] bg-[#111827]">
              <th className="p-2.5 text-left text-gray-500 font-semibold w-12">#</th>
              {headers.map((h, i) => (
                <th key={`th-${i}`} className="p-2.5 text-left text-sky-400 font-bold uppercase tracking-wider">
                  {h.trim()}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1F2937]/60">
            {rows.map((row, rIdx) => {
              const rawCells = row.split(',');
              const sanitizedRow = sanitizedLines[rIdx + 1] || '';
              const sanitizedCells = sanitizedRow.split(',');

              return (
                <tr key={`tr-${rIdx}`} className="hover:bg-[#111827]/60 transition-colors">
                  <td className="p-2.5 text-gray-600 font-mono text-[11px]">{rIdx + 1}</td>
                  {rawCells.map((rawCell, cIdx) => {
                    const sanitizedCell = sanitizedCells[cIdx] || rawCell;
                    const isRedacted = rawCell.trim() !== sanitizedCell.trim();
                    const displayedRaw = concealCredentials ? '••••••••' : rawCell.trim();

                    return (
                      <td key={`td-${rIdx}-${cIdx}`} className="p-2.5 text-gray-300 align-top">
                        {isRedacted ? (
                          <div className="space-y-1">
                            <div className="line-through text-red-400/70 text-[11px] select-all">
                              {displayedRaw}
                            </div>
                            <div className="text-emerald-400 font-bold bg-emerald-950/40 border border-emerald-500/30 px-1.5 py-0.5 rounded inline-block select-all">
                              {sanitizedCell.trim()}
                            </div>
                          </div>
                        ) : (
                          <span>{rawCell.trim()}</span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  };

  const lineCountOriginal = rawText ? rawText.split('\n').length : 0;
  const lineCountSanitized = sanitizedText ? sanitizedText.split('\n').length : 0;
  const charCountOriginal = rawText.length;
  const charCountSanitized = sanitizedText.length;

  return (
    <div className={`flex-1 max-w-[1720px] w-full mx-auto p-3 sm:p-4 lg:p-6 flex flex-col gap-3 ${isFullscreen ? 'fixed inset-0 z-40 bg-[#0B0F19] p-4 max-w-none' : ''}`}>
      
      {/* Studio Workbench Header Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider font-mono">
            WORKBENCH VIEW:
          </span>
          {isCsvFormat && (
            <div className="inline-flex rounded-lg bg-[#111827] border border-[#1F2937] p-0.5">
              <button
                onClick={() => setIsTableDiff(false)}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium cursor-pointer ${
                  !isTableDiff ? 'bg-sky-600/30 text-sky-300 border border-sky-500/30' : 'text-gray-400 hover:text-white'
                }`}
              >
                <Code2 className="w-3.5 h-3.5" />
                <span>Code Diff</span>
              </button>
              <button
                onClick={() => setIsTableDiff(true)}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium cursor-pointer ${
                  isTableDiff ? 'bg-sky-600/30 text-sky-300 border border-sky-500/30' : 'text-gray-400 hover:text-white'
                }`}
              >
                <TableIcon className="w-3.5 h-3.5" />
                <span>CSV Table Grid</span>
              </button>
            </div>
          )}
        </div>

        {/* View Controls Toolbar */}
        <div className="flex items-center flex-wrap gap-1.5 text-xs">
          
          {/* Shoulder Surfing / Conceal Credentials Shield Toggle */}
          <button
            onClick={onToggleConcealCredentials}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-md border text-xs font-medium transition-all cursor-pointer ${
              concealCredentials
                ? 'bg-amber-950/40 border-amber-500/50 text-amber-300 shadow-sm'
                : 'bg-[#111827] border-[#1F2937] text-gray-400 hover:text-gray-200'
            }`}
            title="Conceal/Hide credential details (Aadhaar, Credit Card, PAN, Phones) to protect against screen-sharing & shoulder-surfing"
          >
            {concealCredentials ? (
              <>
                <EyeOff className="w-3.5 h-3.5 text-amber-400" />
                <span className="font-semibold">Credentials Hidden (Active)</span>
              </>
            ) : (
              <>
                <Eye className="w-3.5 h-3.5 text-gray-400" />
                <span>Show Credentials</span>
              </>
            )}
          </button>

          {/* Line Numbers Toggle */}
          <button
            onClick={() => setShowLineNumbers(!showLineNumbers)}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-md border text-xs font-mono transition-colors cursor-pointer ${
              showLineNumbers
                ? 'bg-sky-950/40 border-sky-500/40 text-sky-300'
                : 'bg-[#111827] border-[#1F2937] text-gray-400 hover:text-gray-200'
            }`}
            title="Toggle Line Numbers"
          >
            <Hash className="w-3 h-3" />
            <span>Line #</span>
          </button>

          {/* Word Wrap Toggle */}
          <button
            onClick={() => setWordWrap(!wordWrap)}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-md border text-xs font-mono transition-colors cursor-pointer ${
              wordWrap
                ? 'bg-sky-950/40 border-sky-500/40 text-sky-300'
                : 'bg-[#111827] border-[#1F2937] text-gray-400 hover:text-gray-200'
            }`}
            title="Toggle Word Wrap"
          >
            <WrapText className="w-3 h-3" />
            <span>Wrap</span>
          </button>

          {/* Sync Scroll Toggle */}
          <button
            onClick={() => setSyncScroll(!syncScroll)}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-md border text-xs font-mono transition-colors cursor-pointer ${
              syncScroll
                ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300'
                : 'bg-[#111827] border-[#1F2937] text-gray-400 hover:text-gray-200'
            }`}
            title={syncScroll ? 'Synchronized Scroll Enabled' : 'Synchronized Scroll Unlinked'}
          >
            {syncScroll ? <Link2 className="w-3 h-3 text-emerald-400" /> : <Unlink className="w-3 h-3" />}
            <span>Sync Scroll</span>
          </button>

          {/* Fullscreen Zen Mode Toggle */}
          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#111827] border border-[#1F2937] text-gray-400 hover:text-white transition-colors cursor-pointer"
            title={isFullscreen ? 'Exit Zen Mode' : 'Enter Zen Fullscreen'}
          >
            {isFullscreen ? <Minimize2 className="w-3 h-3" /> : <Maximize2 className="w-3 h-3" />}
            <span className="hidden sm:inline">{isFullscreen ? 'Exit Zen' : 'Zen'}</span>
          </button>
        </div>
      </div>

      {/* Main Diff Content */}
      {isTableDiff ? (
        renderCsvTableDiff()
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 flex-1 min-h-[580px]">
          
          {/* ================= LEFT PANE: RAW INPUT & INSPECTOR ================= */}
          <div
            className={`flex flex-col rounded-xl bg-[#111827] border transition-all ${
              isDragging ? 'border-sky-500 ring-2 ring-sky-500/30' : 'border-[#1F2937]'
            } overflow-hidden shadow-2xl flex-1`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            {/* Left Header */}
            <div className="flex items-center justify-between px-4 py-3 bg-[#0d131f] border-b border-[#1F2937]">
              <div className="flex items-center gap-2">
                <span className="flex h-2 w-2 rounded-full bg-sky-400"></span>
                <span className="text-xs font-bold uppercase tracking-wider text-gray-200 font-sans">
                  Original Input & Live Inspector
                </span>
                {concealCredentials && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-950/80 text-amber-300 border border-amber-800/60 font-mono flex items-center gap-1">
                    <Lock className="w-2.5 h-2.5" />
                    <span>Credentials Hidden</span>
                  </span>
                )}
                <span className="text-[11px] font-mono text-gray-500">
                  ({lineCountOriginal} lines | {charCountOriginal} chars)
                </span>
              </div>

              {/* View Mode Toggle: Interactive Inspector vs Raw Text Editor */}
              <div className="flex items-center bg-[#0B0F19] rounded-lg p-0.5 border border-[#1F2937]">
                <button
                  onClick={() => setViewMode('inspect')}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium transition-colors cursor-pointer ${
                    viewMode === 'inspect'
                      ? 'bg-sky-600/30 text-sky-300 border border-sky-500/30'
                      : 'text-gray-400 hover:text-gray-200'
                  }`}
                  title="Live Entity Highlight Inspector with hover metadata tooltips"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Inspect</span>
                </button>
                <button
                  onClick={() => setViewMode('edit')}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium transition-colors cursor-pointer ${
                    viewMode === 'edit'
                      ? 'bg-sky-600/30 text-sky-300 border border-sky-500/30'
                      : 'text-gray-400 hover:text-gray-200'
                  }`}
                  title="Direct Textarea Editor for typing, editing, or pasting"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit / Paste</span>
                </button>
              </div>
            </div>

            {/* Left Body with Optional Line Numbers */}
            <div
              ref={leftPaneRef}
              onScroll={() => handleScroll(leftPaneRef, rightPaneRef)}
              className="flex-1 overflow-y-auto max-h-[700px] min-h-[420px] bg-[#0B0F19]/60 relative flex"
            >
              {/* Line Numbers Gutter */}
              {showLineNumbers && rawText && (
                <div className="select-none py-4 px-2.5 text-right font-mono text-xs text-gray-600 border-r border-[#1F2937] bg-[#090d16]/80 shrink-0 space-y-0.5">
                  {rawText.split('\n').map((_, i) => (
                    <div key={`line-left-${i}`} className="leading-relaxed">
                      {i + 1}
                    </div>
                  ))}
                </div>
              )}

              {/* Text Area / Highlighted View */}
              <div className="flex-1 p-4 overflow-x-auto">
                {isDragging ? (
                  <div className="flex flex-col items-center justify-center h-full min-h-[360px] border-2 border-dashed border-sky-500/60 rounded-xl bg-sky-950/20 text-sky-300">
                    <UploadCloud className="w-12 h-12 text-sky-400 mb-2 animate-bounce" />
                    <p className="font-semibold text-sm">Drop .txt or .csv file here</p>
                    <p className="text-xs text-sky-400/70">Processed 100% offline via FileReader API</p>
                  </div>
                ) : viewMode === 'inspect' ? (
                  renderHighlightedContent()
                ) : (
                  <textarea
                    value={rawText}
                    onChange={(e) => onRawTextChange(e.target.value)}
                    placeholder="Paste logs, database dumps, CSV rows, or customer support transcripts here..."
                    className={`w-full h-full min-h-[380px] bg-transparent text-gray-200 font-mono text-xs sm:text-sm leading-relaxed resize-none outline-none selection:bg-sky-500/30 ${
                      wordWrap ? 'whitespace-pre-wrap' : 'whitespace-pre'
                    }`}
                    spellCheck={false}
                  />
                )}
              </div>
            </div>

            {/* Left Footer Help */}
            <div className="px-4 py-2 bg-[#0d131f] border-t border-[#1F2937] flex items-center justify-between text-[11px] text-gray-500">
              <span>
                {concealCredentials ? 'Credentials hidden for shoulder-surfing protection. Click any badge to peek.' : 'Hover over highlighted spans to view checksum & category metadata'}
              </span>
              <span className="font-mono text-sky-400/80">
                {entities.length} detected entities
              </span>
            </div>
          </div>

          {/* ================= RIGHT PANE: SANITIZED OUTPUT ================= */}
          <div className="flex flex-col rounded-xl bg-[#111827] border border-[#1F2937] overflow-hidden shadow-2xl flex-1">
            {/* Right Header */}
            <div className="flex items-center justify-between px-4 py-3 bg-[#0d131f] border-b border-[#1F2937]">
              <div className="flex items-center gap-2">
                <span className="flex h-2 w-2 rounded-full bg-emerald-400"></span>
                <span className="text-xs font-bold uppercase tracking-wider text-gray-200 font-sans">
                  Sanitized Output
                </span>
                <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full bg-emerald-950/80 text-emerald-300 border border-emerald-800/60 font-mono">
                  {activeMode}
                </span>
                <span className="text-[11px] font-mono text-gray-500 hidden sm:inline">
                  ({lineCountSanitized} lines | {charCountSanitized} chars)
                </span>
              </div>

              {/* Quick Copy Button */}
              <button
                onClick={onCopySanitized}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#0B0F19] hover:bg-[#1a2336] border border-[#1F2937] text-gray-300 hover:text-white text-xs font-medium transition-colors cursor-pointer"
                title="Quick copy sanitized text"
              >
                {isCopied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-400 font-semibold text-[11px]">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-gray-400" />
                    <span className="text-[11px]">Copy</span>
                  </>
                )}
              </button>
            </div>

            {/* Right Body with Optional Line Numbers */}
            <div
              ref={rightPaneRef}
              onScroll={() => handleScroll(rightPaneRef, leftPaneRef)}
              className="flex-1 overflow-y-auto max-h-[700px] min-h-[420px] bg-[#0B0F19]/90 flex"
            >
              {/* Line Numbers Gutter */}
              {showLineNumbers && sanitizedText && (
                <div className="select-none py-4 px-2.5 text-right font-mono text-xs text-gray-600 border-r border-[#1F2937] bg-[#090d16]/80 shrink-0 space-y-0.5">
                  {sanitizedText.split('\n').map((_, i) => (
                    <div key={`line-right-${i}`} className="leading-relaxed">
                      {i + 1}
                    </div>
                  ))}
                </div>
              )}

              {/* Sanitized Text Stream */}
              <div className="flex-1 p-4 overflow-x-auto">
                {sanitizedText ? (
                  <pre className={`font-mono text-xs sm:text-sm text-emerald-200/90 leading-relaxed select-all ${
                    wordWrap ? 'whitespace-pre-wrap' : 'whitespace-pre'
                  }`}>
                    {sanitizedText}
                  </pre>
                ) : (
                  <div className="flex flex-col items-center justify-center h-full min-h-[380px] text-gray-600 py-16 px-4 text-center">
                    <FileCode className="w-12 h-12 text-gray-700 mb-3" />
                    <p className="text-sm font-medium text-gray-500">Awaiting sanitized data...</p>
                    <p className="text-xs text-gray-600 mt-1">
                      Redacted content will render instantaneously here as you type or switch modes.
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Right Footer */}
            <div className="px-4 py-2 bg-[#0d131f] border-t border-[#1F2937] flex items-center justify-between text-[11px] text-gray-500">
              <span className="flex items-center gap-1.5 text-emerald-400/90 font-medium">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>Zero PII Leakage Guarantee</span>
              </span>
              <span className="font-mono text-gray-400 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-sky-400" />
                <span>Instantaneous &lt;50ms Update</span>
              </span>
            </div>
          </div>

        </div>
      )}

      {/* Floating Tooltip Inspector Overlay on Hover */}
      {activeTooltip && (
        <div
          className="fixed z-50 pointer-events-none transform -translate-x-1/2 -translate-y-full -mt-2 bg-[#111827] border border-[#374151] rounded-lg p-2.5 shadow-2xl text-xs text-gray-200 font-sans min-w-[220px] max-w-[320px] backdrop-blur-md"
          style={{
            left: `${activeTooltip.x}px`,
            top: `${activeTooltip.y}px`,
            boxShadow: `0 10px 25px -5px rgba(0, 0, 0, 0.7), 0 0 15px ${ENTITY_COLORS[activeTooltip.entity.type]}30`,
          }}
        >
          <div className="flex items-center justify-between gap-2 border-b border-[#1F2937] pb-1.5 mb-1.5">
            <div className="flex items-center gap-1.5">
              <span
                className="w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: ENTITY_COLORS[activeTooltip.entity.type] }}
              />
              <span className="font-bold text-white text-[12px]">
                {ENTITY_LABELS[activeTooltip.entity.type] || activeTooltip.entity.type}
              </span>
            </div>
            <span
              className="text-[10px] px-1.5 py-0.5 rounded font-mono font-bold"
              style={{
                backgroundColor: `${ENTITY_COLORS[activeTooltip.entity.type]}25`,
                color: ENTITY_COLORS[activeTooltip.entity.type],
              }}
            >
              {activeTooltip.entity.type}
            </span>
          </div>

          <div className="space-y-1 text-[11px]">
            <div className="flex justify-between gap-2 text-gray-400">
              <span>Match:</span>
              <span className="font-mono text-gray-200 truncate max-w-[150px]">
                {(concealCredentials && !revealedSpans[activeTooltip.spanKey])
                  ? concealValue(activeTooltip.entity.raw, activeTooltip.entity.type)
                  : activeTooltip.entity.raw}
              </span>
            </div>

            {activeTooltip.entity.meta?.status && (
              <div className="flex justify-between gap-2 text-gray-400">
                <span>Verification:</span>
                <span className="text-emerald-400 font-semibold flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                  {activeTooltip.entity.meta.status}
                </span>
              </div>
            )}

            {activeTooltip.entity.meta?.brand && (
              <div className="flex justify-between gap-2 text-gray-400">
                <span>Card Brand:</span>
                <span className="font-medium text-emerald-300">
                  {activeTooltip.entity.meta.brand}
                </span>
              </div>
            )}

            {activeTooltip.entity.meta?.entityCategory && (
              <div className="flex justify-between gap-2 text-gray-400">
                <span>Entity Class:</span>
                <span className="font-medium text-pink-300">
                  {activeTooltip.entity.meta.entityCategory}
                </span>
              </div>
            )}

            {activeTooltip.entity.meta?.checksumAlgorithm && (
              <div className="flex justify-between gap-2 text-gray-400">
                <span>Algorithm:</span>
                <span className="font-mono text-sky-300">
                  {activeTooltip.entity.meta.checksumAlgorithm}
                </span>
              </div>
            )}

            <div className="flex justify-between gap-2 text-gray-500 pt-1 border-t border-[#1F2937]/50 text-[10px]">
              <span>Span Position:</span>
              <span className="font-mono">
                [{activeTooltip.entity.start}..{activeTooltip.entity.end}] ({activeTooltip.entity.raw.length} chars)
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

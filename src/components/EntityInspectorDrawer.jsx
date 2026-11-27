import React, { useState } from 'react';
import { 
  X, 
  Search, 
  Layers, 
  CheckCircle2, 
  Copy, 
  Check, 
  Filter, 
  ChevronRight,
  Database,
  Download,
  Hash,
  Eye,
  EyeOff
} from 'lucide-react';
import { ENTITY_COLORS, ENTITY_LABELS } from '../engine/detector';
import { REDACTION_MODES } from '../engine/redactor';
import { concealValue } from './DiffViewer';

export default function EntityInspectorDrawer({
  isOpen,
  onClose,
  entities,
  replacements,
  pseudonymMap,
  activeMode,
  concealCredentials = true,
}) {
  const [activeTab, setActiveTab] = useState('entities'); // 'entities' | 'pseudonyms'
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [copiedId, setCopiedId] = useState(null);
  const [revealedEntities, setRevealedEntities] = useState({});

  if (!isOpen) return null;

  const handleCopy = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const toggleRevealItem = (id) => {
    setRevealedEntities(prev => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  // Filter entities
  const filteredEntities = entities.filter((ent) => {
    const matchesCategory = selectedCategory === 'ALL' || ent.type === selectedCategory;
    const matchesQuery = !searchQuery || 
      ent.raw.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ent.type.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (ent.meta?.brand && ent.meta.brand.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesQuery;
  });

  // Calculate occurrences for pseudonym map
  const pseudonymList = Object.entries(pseudonymMap || {}).map(([rawKey, token]) => {
    const matchCount = entities.filter(e => {
      const cleanRaw = e.type === 'EMAIL' ? e.raw.toLowerCase() : e.raw.replace(/[\s-]/g, '');
      const cleanKey = rawKey.includes('@') ? rawKey : rawKey.replace(/[\s-]/g, '');
      return cleanRaw === cleanKey;
    }).length || 1;

    const prefix = token.split('_')[0];
    return {
      rawKey,
      token,
      prefix,
      count: matchCount,
    };
  });

  const handleExportPseudonymMap = () => {
    const blob = new Blob([JSON.stringify(pseudonymMap, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `pii_pseudonym_session_map_${Date.now()}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-full max-w-xl bg-[#111827] border-l border-[#1F2937] shadow-2xl flex flex-col animate-in slide-in-from-right duration-250 backdrop-blur-xl">
      {/* Drawer Header */}
      <div className="p-4 bg-[#0d131f] border-b border-[#1F2937] flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-sky-500/10 border border-sky-500/30 text-sky-400">
            <Database className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              Entity Catalog & Session Inspector
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-sky-950 text-sky-300 border border-sky-800">
                {entities.length} Detected
              </span>
            </h3>
            <p className="text-[11px] text-gray-400">
              Live inspection of identified tokens, checksum verification, and replacements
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

      {/* Tabs */}
      <div className="flex items-center gap-2 px-4 pt-3 bg-[#0d131f] border-b border-[#1F2937]">
        <button
          onClick={() => setActiveTab('entities')}
          className={`flex items-center gap-1.5 px-3 py-1.5 border-b-2 text-xs font-semibold transition-all cursor-pointer ${
            activeTab === 'entities'
              ? 'border-sky-500 text-sky-400 bg-sky-500/10 rounded-t-lg'
              : 'border-transparent text-gray-400 hover:text-gray-200'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>Detected Entities ({entities.length})</span>
        </button>

        {activeMode === REDACTION_MODES.PSEUDONYMIZE && (
          <button
            onClick={() => setActiveTab('pseudonyms')}
            className={`flex items-center gap-1.5 px-3 py-1.5 border-b-2 text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'pseudonyms'
                ? 'border-indigo-500 text-indigo-400 bg-indigo-500/10 rounded-t-lg'
                : 'border-transparent text-gray-400 hover:text-gray-200'
            }`}
          >
            <Hash className="w-3.5 h-3.5" />
            <span>Pseudonym Map ({pseudonymList.length})</span>
          </button>
        )}
      </div>

      {/* Drawer Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {activeTab === 'entities' && (
          <>
            {/* Search and Category Filter */}
            <div className="flex items-center gap-2 mb-3">
              <div className="flex-1 flex items-center gap-2 bg-[#0B0F19] border border-[#1F2937] rounded-lg px-2.5 py-1.5">
                <Search className="w-3.5 h-3.5 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter entities..."
                  className="bg-transparent text-xs text-gray-200 outline-none w-full placeholder:text-gray-500"
                />
              </div>

              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="bg-[#0B0F19] border border-[#1F2937] text-gray-300 text-xs rounded-lg px-2 py-1.5 outline-none cursor-pointer"
              >
                <option value="ALL">All Categories</option>
                <option value="EMAIL">Email</option>
                <option value="PHONE">Phone</option>
                <option value="IP">IP Address</option>
                <option value="PAN">PAN Card</option>
                <option value="AADHAAR">Aadhaar</option>
                <option value="CREDIT_CARD">Credit Card</option>
              </select>
            </div>

            {/* Entity Items */}
            {filteredEntities.length === 0 ? (
              <div className="text-center py-12 text-gray-500 text-xs">
                No entities match the current query.
              </div>
            ) : (
              <div className="space-y-2">
                {filteredEntities.map((ent, idx) => {
                  const rep = replacements.find(r => r.start === ent.start);
                  const color = ENTITY_COLORS[ent.type] || '#38BDF8';
                  const label = ENTITY_LABELS[ent.type] || ent.type;
                  const itemKey = `ent-${idx}`;
                  const isRevealed = revealedEntities[itemKey];

                  const displayedRaw = (concealCredentials && !isRevealed)
                    ? concealValue(ent.raw, ent.type)
                    : ent.raw;

                  return (
                    <div
                      key={`ent-inspect-${idx}`}
                      className="p-3 rounded-xl bg-[#0B0F19] border border-[#1F2937] hover:border-gray-600 transition-all space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <span
                            className="w-2 h-2 rounded-full"
                            style={{ backgroundColor: color }}
                          />
                          <span
                            className="text-[10px] font-bold uppercase font-mono px-1.5 py-0.5 rounded"
                            style={{
                              backgroundColor: `${color}20`,
                              color: color,
                              border: `1px solid ${color}40`,
                            }}
                          >
                            {ent.type}
                          </span>
                          <span className="text-xs text-gray-300 font-medium">{label}</span>
                        </div>

                        <span className="text-[10px] font-mono text-gray-500">
                          [{ent.start}..{ent.end}]
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-xs font-mono pt-1">
                        <div className="p-2 rounded-lg bg-[#111827] border border-[#1F2937]/70 relative">
                          <div className="flex items-center justify-between text-[10px] text-gray-500 mb-0.5 font-sans">
                            <span>Raw Value</span>
                            {concealCredentials && (
                              <button
                                onClick={() => toggleRevealItem(itemKey)}
                                className="text-gray-400 hover:text-white cursor-pointer"
                                title={isRevealed ? 'Hide credential' : 'Peek credential'}
                              >
                                {isRevealed ? <EyeOff className="w-3 h-3 text-amber-400" /> : <Eye className="w-3 h-3" />}
                              </button>
                            )}
                          </div>
                          <div className="text-gray-200 truncate select-all">{displayedRaw}</div>
                        </div>

                        <div className="p-2 rounded-lg bg-[#111827] border border-[#1F2937]/70">
                          <div className="text-[10px] text-gray-500 mb-0.5 font-sans">Redacted Value</div>
                          <div className="text-emerald-400 truncate font-semibold select-all">
                            {rep ? rep.replacement : '—'}
                          </div>
                        </div>
                      </div>

                      {/* Metadata badges */}
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[#1F2937]/50 text-[11px] text-gray-400">
                        <div className="flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                          <span>
                            {ent.meta?.status || ent.meta?.brand || ent.meta?.entityCategory || 'Pattern Verified'}
                          </span>
                        </div>

                        <button
                          onClick={() => handleCopy(rep ? rep.replacement : ent.raw, `rep-${idx}`)}
                          className="flex items-center gap-1 text-[10px] text-gray-400 hover:text-white px-1.5 py-0.5 rounded hover:bg-[#1F2937] transition-colors cursor-pointer"
                        >
                          {copiedId === `rep-${idx}` ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-400" />
                              <span className="text-emerald-400">Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              <span>Copy Token</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}

        {activeTab === 'pseudonyms' && (
          <div className="space-y-3">
            <div className="p-3 rounded-xl bg-indigo-950/30 border border-indigo-500/30 text-xs text-indigo-300 flex items-center justify-between">
              <div>
                <span className="font-bold text-white">Consistent Session Dictionary</span>
                <p className="text-[11px] text-indigo-300/80">
                  {pseudonymList.length} unique keys mapped to persistent tokens. Identical entries across files share tokens.
                </p>
              </div>
              <button
                onClick={handleExportPseudonymMap}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-indigo-600/30 hover:bg-indigo-600/50 border border-indigo-500/40 text-white text-xs font-medium cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-indigo-300" />
                <span>Export Map</span>
              </button>
            </div>

            <div className="space-y-2">
              {pseudonymList.map((item, idx) => (
                <div
                  key={`pseudo-${idx}`}
                  className="p-3 rounded-xl bg-[#0B0F19] border border-[#1F2937] flex items-center justify-between gap-2"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-bold text-sky-400">
                        {item.token}
                      </span>
                      <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-[#111827] text-gray-400 border border-[#1F2937]">
                        {item.count} {item.count === 1 ? 'occurrence' : 'occurrences'}
                      </span>
                    </div>
                    <div className="text-[11px] font-mono text-gray-400 truncate max-w-sm">
                      Raw Key: {concealCredentials ? '••••••••' : item.rawKey}
                    </div>
                  </div>

                  <button
                    onClick={() => handleCopy(item.token, `token-${idx}`)}
                    className="p-1.5 rounded hover:bg-[#1F2937] text-gray-400 hover:text-white transition-colors cursor-pointer"
                    title="Copy pseudonym token"
                  >
                    {copiedId === `token-${idx}` ? (
                      <Check className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Drawer Footer */}
      <div className="p-3 bg-[#0d131f] border-t border-[#1F2937] flex items-center justify-between text-[11px] text-gray-500 font-mono">
        <span>PII Shield Local Memory Inspector</span>
        <button
          onClick={onClose}
          className="px-3 py-1 rounded bg-[#1F2937] text-gray-300 hover:text-white text-xs cursor-pointer"
        >
          Close
        </button>
      </div>
    </div>
  );
}

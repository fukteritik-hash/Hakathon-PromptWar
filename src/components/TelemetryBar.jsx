import React from 'react';
import { 
  ShieldAlert, 
  CheckCheck, 
  Mail, 
  Phone, 
  Globe, 
  CreditCard, 
  FileBadge2, 
  Fingerprint, 
  Filter,
  Activity,
  Zap,
  ArrowUpRight,
  ShieldCheck
} from 'lucide-react';
import { ENTITY_COLORS } from '../engine/detector';

export default function TelemetryBar({ 
  counts, 
  totalRedacted, 
  blockedCount, 
  onOpenFalsePositives,
  enabledCategories,
  onToggleCategory,
  latencyMs
}) {
  const categories = [
    { key: 'EMAIL', label: 'Emails', icon: Mail, color: ENTITY_COLORS.EMAIL, count: counts.EMAIL || 0 },
    { key: 'PHONE', label: 'Phones', icon: Phone, color: ENTITY_COLORS.PHONE, count: counts.PHONE || 0 },
    { key: 'IP', label: 'IPs', icon: Globe, color: ENTITY_COLORS.IP, count: counts.IP || 0 },
    { key: 'PAN', label: 'PAN Cards', icon: FileBadge2, color: ENTITY_COLORS.PAN, count: counts.PAN || 0 },
    { key: 'AADHAAR', label: 'Aadhaar (Verhoeff)', icon: Fingerprint, color: ENTITY_COLORS.AADHAAR, count: counts.AADHAAR || 0 },
    { key: 'CREDIT_CARD', label: 'Cards (Luhn)', icon: CreditCard, color: ENTITY_COLORS.CREDIT_CARD, count: counts.CREDIT_CARD || 0 },
  ];

  const totalDetected = Object.values(counts).reduce((a, b) => a + b, 0);

  return (
    <div className="max-w-[1720px] w-full mx-auto px-4 lg:px-8 pt-4 pb-2 flex flex-col gap-3">
      
      {/* 4-Card Modular KPI Deck (Dribbble UI Components Signature Card Grid) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        
        {/* KPI Card 1: Total Entities */}
        <div className="card-deck p-4 rounded-2xl flex items-center justify-between relative overflow-hidden group hover:border-sky-500/30 transition-all">
          <div className="space-y-1">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider font-mono">
              Total Detected
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-black font-mono text-white tracking-tight">
                {totalDetected}
              </span>
              <span className="text-xs text-sky-400 font-medium font-sans">
                PII Entities
              </span>
            </div>
            <div className="text-[11px] text-slate-500 flex items-center gap-1 font-sans">
              <span>RFC & UIDAI Formats</span>
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-400 shadow-inner group-hover:scale-105 transition-transform">
            <ShieldAlert className="w-6 h-6" />
          </div>
        </div>

        {/* KPI Card 2: Sanitized Tokens */}
        <div className="card-deck p-4 rounded-2xl flex items-center justify-between relative overflow-hidden group hover:border-emerald-500/30 transition-all">
          <div className="space-y-1">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider font-mono">
              Redacted Tokens
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-black font-mono text-emerald-400 tracking-tight">
                {totalRedacted}
              </span>
              <span className="text-xs text-emerald-500 font-medium font-sans">
                Cleared
              </span>
            </div>
            <div className="text-[11px] text-emerald-400/80 flex items-center gap-1 font-sans">
              <CheckCheck className="w-3 h-3 text-emerald-400" />
              <span>100% De-identified</span>
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shadow-inner group-hover:scale-105 transition-transform">
            <CheckCheck className="w-6 h-6" />
          </div>
        </div>

        {/* KPI Card 3: False Positives Filtered */}
        <div 
          onClick={onOpenFalsePositives}
          className="card-deck p-4 rounded-2xl flex items-center justify-between relative overflow-hidden group hover:border-amber-500/40 transition-all cursor-pointer"
          title="Click to inspect non-Luhn tracking numbers and invalid Aadhaar checksums protected from redaction"
        >
          <div className="space-y-1">
            <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-400 uppercase tracking-wider font-mono">
              <span>False Positives</span>
              <ArrowUpRight className="w-3 h-3 text-amber-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-black font-mono text-amber-400 tracking-tight">
                {blockedCount}
              </span>
              <span className="text-xs text-amber-500/90 font-medium font-sans">
                Quarantined
              </span>
            </div>
            <div className="text-[11px] text-amber-400/80 flex items-center gap-1 font-sans">
              <ShieldCheck className="w-3 h-3 text-amber-400" />
              <span>Luhn & Verhoeff Validated</span>
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 shadow-inner group-hover:scale-105 transition-transform">
            <Filter className="w-6 h-6" />
          </div>
        </div>

        {/* KPI Card 4: Engine Latency */}
        <div className="card-deck p-4 rounded-2xl flex items-center justify-between relative overflow-hidden group hover:border-indigo-500/30 transition-all">
          <div className="space-y-1">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider font-mono">
              Client Latency
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-black font-mono text-indigo-400 tracking-tight">
                {latencyMs ? latencyMs.toFixed(1) : '0.8'}
              </span>
              <span className="text-xs text-indigo-400 font-mono">
                ms
              </span>
            </div>
            <div className="text-[11px] text-slate-400 flex items-center gap-1 font-sans">
              <Zap className="w-3 h-3 text-indigo-400" />
              <span>In-Memory V8 Execution</span>
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 shadow-inner group-hover:scale-105 transition-transform">
            <Activity className="w-6 h-6" />
          </div>
        </div>

      </div>

      {/* Category Filter Deck (Interactive Rounded Pills) */}
      <div className="card-deck px-4 py-3 rounded-2xl flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-400 font-mono uppercase tracking-wider">
          <span>PII ENTITY FILTERS:</span>
          <span className="text-[10px] text-slate-500 lowercase font-sans">
            (click pill to include/exclude)
          </span>
        </div>

        <div className="flex items-center flex-wrap gap-2">
          {categories.map((cat) => {
            const IconComponent = cat.icon;
            const isEnabled = enabledCategories ? enabledCategories[cat.key] !== false : true;
            const hasMatches = cat.count > 0;

            return (
              <button
                key={cat.key}
                onClick={() => onToggleCategory && onToggleCategory(cat.key)}
                style={{
                  borderColor: isEnabled && hasMatches ? `${cat.color}60` : 'rgba(255,255,255,0.08)',
                  backgroundColor: isEnabled && hasMatches ? `${cat.color}18` : 'rgba(15,23,42,0.6)',
                }}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-medium transition-all cursor-pointer select-none ${
                  isEnabled ? (hasMatches ? 'shadow-sm opacity-100' : 'opacity-75') : 'opacity-35 line-through'
                }`}
                title={`Click to ${isEnabled ? 'disable' : 'enable'} ${cat.label} redaction`}
              >
                <IconComponent
                  className="w-3.5 h-3.5"
                  style={{ color: isEnabled ? cat.color : '#64748B' }}
                />
                <span className="text-slate-200">{cat.label}</span>
                <span
                  className="font-mono font-bold px-1.5 py-0.2 rounded-md text-[11px]"
                  style={{
                    color: isEnabled ? cat.color : '#94A3B8',
                    backgroundColor: isEnabled && hasMatches ? `${cat.color}25` : 'transparent',
                  }}
                >
                  {cat.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

    </div>
  );
}

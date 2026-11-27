import React from 'react';
import { 
  Shield, 
  Lock, 
  FileText, 
  ShieldCheck, 
  Layers, 
  Eye, 
  EyeOff, 
  Sparkles,
  Cpu
} from 'lucide-react';

export default function Header({ 
  onOpenPromptLog, 
  onOpenFalsePositives, 
  onOpenEntityInspector,
  blockedCount,
  entityCount,
  concealCredentials,
  onToggleConcealCredentials
}) {
  return (
    <header className="border-b border-white/[0.08] bg-[#080C14]/90 backdrop-blur-xl sticky top-0 z-30 px-4 lg:px-8 py-3">
      <div className="max-w-[1720px] mx-auto flex flex-wrap items-center justify-between gap-4">
        
        {/* Brand & Identity (Dribbble UI Component Card Style) */}
        <div className="flex items-center gap-3.5">
          <div className="relative flex items-center justify-center w-11 h-11 rounded-2xl bg-gradient-to-tr from-sky-500/20 via-indigo-500/15 to-emerald-500/10 border border-white/10 text-sky-400 shadow-xl shadow-sky-500/10">
            <Shield className="w-5 h-5 text-sky-400" />
            <span className="absolute -top-1 -right-1 flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500 border-2 border-[#080C14]"></span>
            </span>
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold tracking-tight text-white flex items-center gap-2">
                PII SHIELD
                <span className="text-[10px] tracking-wider uppercase font-semibold px-2 py-0.5 rounded-full bg-gradient-to-r from-sky-500/20 to-indigo-500/20 text-sky-300 border border-sky-500/30 font-mono">
                  STUDIO v1.0
                </span>
              </h1>
            </div>
            <p className="text-xs text-slate-400 hidden sm:flex items-center gap-1.5 mt-0.5">
              <span>Client-Side Zero-Server Sanitization</span>
              <span className="text-slate-600">•</span>
              <span className="text-emerald-400 font-medium">Verhoeff & Luhn Validated</span>
            </p>
          </div>
        </div>

        {/* Action & Trust Controls Deck */}
        <div className="flex items-center flex-wrap gap-2.5">
          
          {/* Shoulder-Surfing Screen Shield Toggle */}
          <button
            onClick={onToggleConcealCredentials}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-medium transition-all cursor-pointer shadow-sm ${
              concealCredentials
                ? 'bg-amber-950/40 border-amber-500/40 text-amber-300 hover:bg-amber-900/40'
                : 'bg-slate-900/80 border-white/10 text-slate-400 hover:text-white'
            }`}
            title="Toggle Screen-Share & Shoulder-Surfing Protection to mask sensitive IDs"
          >
            {concealCredentials ? (
              <>
                <EyeOff className="w-3.5 h-3.5 text-amber-400" />
                <span className="font-semibold">Screen-Share Shield: ON</span>
              </>
            ) : (
              <>
                <Eye className="w-3.5 h-3.5 text-slate-400" />
                <span>Screen-Share Shield: OFF</span>
              </>
            )}
          </button>

          {/* 100% Offline / Client-Side Verified Badge */}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-950/40 border border-emerald-500/30 text-emerald-300 text-xs font-medium shadow-sm">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="font-semibold hidden sm:inline">100% Client-Side Verified</span>
            <span className="font-semibold sm:hidden">Offline Verified</span>
          </div>

          {/* Zero External Network Calls Chip */}
          <div className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900/80 border border-white/10 text-slate-300 text-xs font-mono">
            <Lock className="w-3.5 h-3.5 text-sky-400" />
            <span>0 Network Calls</span>
          </div>

          {/* Entity Catalog Drawer Toggle */}
          <button
            onClick={onOpenEntityInspector}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-white/10 text-slate-200 text-xs font-medium transition-all cursor-pointer"
            title="Inspect detected entity catalog"
          >
            <Layers className="w-3.5 h-3.5 text-sky-400" />
            <span className="hidden sm:inline">Entity Catalog</span>
            <span className="font-mono text-sky-400 font-bold px-1.5 py-0.2 bg-sky-500/10 rounded-md text-[11px]">
              {entityCount}
            </span>
          </button>

          {/* Judge & Architecture Dossier Button */}
          <button
            onClick={onOpenPromptLog}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-sky-600/20 via-indigo-600/20 to-purple-600/20 hover:from-sky-600/30 hover:to-indigo-600/30 border border-sky-500/40 text-sky-200 text-xs font-medium transition-all shadow-md shadow-sky-950/50 cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5 text-sky-400" />
            <span className="font-semibold">Judge Dossier</span>
          </button>
        </div>

      </div>
    </header>
  );
}

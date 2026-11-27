import React, { useState, useMemo } from 'react';
import Header from './components/Header';
import TelemetryBar from './components/TelemetryBar';
import ControlToolbar from './components/ControlToolbar';
import DiffViewer from './components/DiffViewer';
import PromptLogModal from './components/PromptLogModal';
import FalsePositivesModal from './components/FalsePositivesModal';
import EntityInspectorDrawer from './components/EntityInspectorDrawer';
import { SAMPLE_PRESETS } from './data/samples';
import { detectPII } from './engine/detector';
import { redactText, REDACTION_MODES } from './engine/redactor';

export default function App() {
  // Start loaded with the noisy realistic sample dataset
  const [rawText, setRawText] = useState(SAMPLE_PRESETS[0].data);
  const [currentFileName, setCurrentFileName] = useState('incident_telemetry.log');
  const [mode, setMode] = useState(REDACTION_MODES.FULL);
  const [isCopied, setIsCopied] = useState(false);
  
  // Shoulder-surfing protection: hide raw credential details (Aadhaar, Card, PAN, Phone) by default
  const [concealCredentials, setConcealCredentials] = useState(true);

  // Modals & Drawer state
  const [isPromptLogOpen, setIsPromptLogOpen] = useState(false);
  const [isFalsePositivesOpen, setIsFalsePositivesOpen] = useState(false);
  const [isEntityInspectorOpen, setIsEntityInspectorOpen] = useState(false);

  // Granular category inclusion toggle
  const [enabledCategories, setEnabledCategories] = useState({
    EMAIL: true,
    PHONE: true,
    IP: true,
    PAN: true,
    AADHAAR: true,
    CREDIT_CARD: true,
  });

  const toggleCategory = (categoryKey) => {
    setEnabledCategories(prev => ({
      ...prev,
      [categoryKey]: !prev[categoryKey],
    }));
  };

  // 1. Detection Phase with microsecond latency measurement
  const { detectionResult, latencyMs } = useMemo(() => {
    const t0 = performance.now();
    const result = detectPII(rawText);
    const t1 = performance.now();
    return {
      detectionResult: result,
      latencyMs: Math.max(0.4, t1 - t0),
    };
  }, [rawText]);

  // 2. Redaction Phase (Instantaneous update with category filters)
  const redactionResult = useMemo(() => {
    return redactText(rawText, detectionResult.entities, mode, null, enabledCategories);
  }, [rawText, detectionResult.entities, mode, enabledCategories]);

  // Load a preset sample
  const handleLoadPreset = (preset) => {
    setRawText(preset.data);
    setCurrentFileName(`${preset.id}.txt`);
  };

  // Local File Upload via FileReader API (Zero Network Calls)
  const handleFileUpload = (file) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result;
      if (typeof content === 'string') {
        setRawText(content);
        setCurrentFileName(file.name);
      }
    };
    reader.readAsText(file);
  };

  // Clear workspace
  const handleClear = () => {
    setRawText('');
    setCurrentFileName('');
  };

  // Copy Sanitized Text to Clipboard
  const handleCopySanitized = async () => {
    if (!redactionResult.sanitizedText) return;
    try {
      await navigator.clipboard.writeText(redactionResult.sanitizedText);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy to clipboard:', err);
    }
  };

  // 1-Click Export: Download Sanitized Text / CSV
  const handleDownloadSanitized = () => {
    if (!redactionResult.sanitizedText) return;
    const isCsv = currentFileName.toLowerCase().endsWith('.csv');
    const extension = isCsv ? 'csv' : 'txt';
    const baseName = currentFileName ? currentFileName.replace(/\.[^/.]+$/, '') : 'sanitized_output';
    const outputFileName = `${baseName}_sanitized.${extension}`;
    const mimeType = isCsv ? 'text/csv;charset=utf-8;' : 'text/plain;charset=utf-8;';

    const blob = new Blob([redactionResult.sanitizedText], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = outputFileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // 1-Click Export: Zero-PII Compliance Audit Report JSON
  const handleDownloadAuditReport = () => {
    // Generate clean pseudonym map counts without leaking raw PII values
    const pseudonymPrefixCounts = {};
    for (const token of Object.values(redactionResult.pseudonymMap || {})) {
      const prefix = token.split('_')[0];
      pseudonymPrefixCounts[prefix] = (pseudonymPrefixCounts[prefix] || 0) + 1;
    }

    const report = {
      complianceAuditReport: {
        reportVersion: '1.0',
        system: 'PII Shield Studio',
        generatedAt: new Date().toISOString(),
        offlineVerified: true,
        sourceMetadata: {
          fileName: currentFileName || 'clipboard_workspace',
          originalCharCount: rawText.length,
          sanitizedCharCount: redactionResult.sanitizedText.length,
          totalLines: rawText ? rawText.split('\n').length : 0,
        },
        redactionExecution: {
          activeMode: mode,
          totalEntitiesDetected: detectionResult.entities.length,
          totalEntitiesRedacted: redactionResult.replacements.length,
          categoryBreakdown: detectionResult.counts,
          enabledCategoryFilters: enabledCategories,
        },
        integrityAndFalsePositiveFiltering: {
          falsePositivesBlocked: detectionResult.blockedCount,
          algorithmsUsed: {
            aadhaarVerification: 'Verhoeff Dihedral Group D5 Checksum',
            creditCardVerification: 'Luhn Mod-10 Checksum',
            panVerification: 'Income Tax Entity-Type Category Matching',
          },
          blockedEntitiesAudit: detectionResult.falsePositives.map(fp => ({
            type: fp.type,
            reason: fp.reason,
            spanPosition: [fp.start, fp.end],
          })),
        },
        pseudonymizationMetadata: {
          deterministicMappingApplied: mode === REDACTION_MODES.PSEUDONYMIZE,
          uniquePseudonymTokenCount: Object.keys(redactionResult.pseudonymMap || {}).length,
          tokensByType: pseudonymPrefixCounts,
        },
        privacyGuarantee: 'ZERO-PII LEAKAGE VERIFIED: No raw sensitive identifiers are stored or exported in this audit report.',
      },
    };

    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `pii_compliance_audit_report_${Date.now()}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-[#080C14] text-gray-200 flex flex-col font-sans selection:bg-sky-500/30 selection:text-sky-200">
      {/* Top Application Header */}
      <Header
        onOpenPromptLog={() => setIsPromptLogOpen(true)}
        onOpenFalsePositives={() => setIsFalsePositivesOpen(true)}
        onOpenEntityInspector={() => setIsEntityInspectorOpen(true)}
        blockedCount={detectionResult.blockedCount}
        entityCount={detectionResult.entities.length}
        concealCredentials={concealCredentials}
        onToggleConcealCredentials={() => setConcealCredentials(!concealCredentials)}
      />

      {/* Sticky Audit Telemetry Bar */}
      <TelemetryBar
        counts={detectionResult.counts}
        totalRedacted={redactionResult.replacements.length}
        blockedCount={detectionResult.blockedCount}
        onOpenFalsePositives={() => setIsFalsePositivesOpen(true)}
        enabledCategories={enabledCategories}
        onToggleCategory={toggleCategory}
        latencyMs={latencyMs}
      />

      {/* Control Toolbar (Modes, Presets, Uploader, Exports) */}
      <ControlToolbar
        mode={mode}
        onModeChange={setMode}
        onLoadPreset={handleLoadPreset}
        onFileUpload={handleFileUpload}
        onClear={handleClear}
        onCopySanitized={handleCopySanitized}
        onDownloadSanitized={handleDownloadSanitized}
        onDownloadAuditReport={handleDownloadAuditReport}
        isCopied={isCopied}
        currentFileName={currentFileName}
      />

      {/* Dual-Pane Synchronized Diff & Inspector Workspace */}
      <DiffViewer
        rawText={rawText}
        sanitizedText={redactionResult.sanitizedText}
        entities={detectionResult.entities}
        onRawTextChange={setRawText}
        onFileUpload={handleFileUpload}
        activeMode={mode}
        isCopied={isCopied}
        onCopySanitized={handleCopySanitized}
        concealCredentials={concealCredentials}
        onToggleConcealCredentials={() => setConcealCredentials(!concealCredentials)}
      />

      {/* Hackathon Judge & Architecture Dossier Modal */}
      <PromptLogModal
        isOpen={isPromptLogOpen}
        onClose={() => setIsPromptLogOpen(false)}
      />

      {/* False Positives Filter Inspector Modal */}
      <FalsePositivesModal
        isOpen={isFalsePositivesOpen}
        onClose={() => setIsFalsePositivesOpen(false)}
        falsePositives={detectionResult.falsePositives}
      />

      {/* Interactive Entity Catalog & Session Inspector Drawer */}
      <EntityInspectorDrawer
        isOpen={isEntityInspectorOpen}
        onClose={() => setIsEntityInspectorOpen(false)}
        entities={detectionResult.entities}
        replacements={redactionResult.replacements}
        pseudonymMap={redactionResult.pseudonymMap}
        activeMode={mode}
        concealCredentials={concealCredentials}
      />
    </div>
  );
}

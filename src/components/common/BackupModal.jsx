import React, { useState, useRef } from 'react';
import { useFinance } from '../../context/FinanceContext';
import { exportBackupJSON, exportToCSV } from '../../utils/finance';
import {
  Download,
  Upload,
  FileSpreadsheet,
  FileJson,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  X,
  HardDrive,
} from 'lucide-react';

export default function BackupModal() {
  const {
    isBackupModalOpen,
    setIsBackupModalOpen,
    transactions,
    budgets,
    currency,
    lang,
    importValidatedBackup,
    t,
  } = useFinance();

  const fileInputRef = useRef(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [parsedData, setParsedData] = useState(null);
  const [error, setError] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  if (!isBackupModalOpen) return null;

  const handleFileSelect = (e) => {
    setError('');
    setParsedData(null);
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith('.json')) {
      setError(
        lang === 'am'
          ? 'እባክዎ ትክክለኛ የ.json ፋይል ይምረጡ'
          : 'Please select a valid .json backup file'
      );
      return;
    }

    setSelectedFile(file);
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target.result);
        setParsedData(json);
      } catch {
        setError(
          lang === 'am'
            ? 'የፋይሉ አጻጻፍ ተበላሽቷል ወይም ትክክለኛ JSON አይደለም'
            : 'File syntax is corrupted or not valid JSON'
        );
      }
    };
    reader.readAsText(file);
  };

  const handleApplyImport = async () => {
    if (!parsedData) return;
    setIsProcessing(true);
    setError('');

    try {
      await importValidatedBackup(parsedData);
      setIsBackupModalOpen(false);
    } catch (err) {
      setError(err.message || t.invalidBackupError);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto glass-modal-backdrop flex items-center justify-center p-4 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="backup-modal-title"
    >
      <div
        className="glass-modal tech-border-glow rounded-3xl max-w-lg w-full p-6 sm:p-7 relative animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => setIsBackupModalOpen(false)}
          className="absolute right-4 top-4 p-2 text-slate-500 hover:text-[#0b1d45] rounded-xl glass-pill transition-colors"
          aria-label="Close"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="p-3 bg-[#0b1d45] text-white rounded-2xl shadow-sm">
            <HardDrive className="w-5 h-5" />
          </div>
          <div>
            <h3 id="backup-modal-title" className="text-base font-bold text-[#0b1d45]">
              {t.backupModalTitle}
            </h3>
            <p className="text-xs text-slate-500">{t.backupModalDesc}</p>
          </div>
        </div>

        {/* Error notification */}
        {error && (
          <div
            role="alert"
            className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-start gap-2"
          >
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
            <span>{error}</span>
          </div>
        )}

        <div className="space-y-4 text-xs">
          {/* Export Section */}
          <div className="p-4 rounded-2xl bg-blue-950/[0.03] border border-blue-900/15 space-y-2.5">
            <h4 className="font-bold text-[#1e3a8a] uppercase tracking-wider text-[11px] flex items-center gap-1.5">
              <Download className="w-3.5 h-3.5 text-[#1e3a8a]" />
              <span>{t.exportSection}</span>
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => exportBackupJSON(transactions, budgets, currency, lang)}
                className="w-full inline-flex items-center justify-center gap-2 p-2.5 glass-pill rounded-xl font-semibold text-[#0b1d45] hover:bg-blue-950/5 transition-all"
              >
                <FileJson className="w-4 h-4 text-[#1e3a8a]" />
                <span>{t.exportJsonBtn}</span>
              </button>

              <button
                type="button"
                onClick={() => exportToCSV(transactions, lang)}
                className="w-full inline-flex items-center justify-center gap-2 p-2.5 glass-pill rounded-xl font-semibold text-[#0b1d45] hover:text-emerald-700 transition-all"
              >
                <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                <span>{t.exportCsvBtn}</span>
              </button>
            </div>
          </div>

          {/* Import Section */}
          <div className="p-4 rounded-2xl bg-blue-950/[0.03] border border-blue-900/15 space-y-2.5">
            <h4 className="font-bold text-[#1e3a8a] uppercase tracking-wider text-[11px] flex items-center gap-1.5">
              <Upload className="w-3.5 h-3.5 text-[#1e3a8a]" />
              <span>{t.importSection}</span>
            </h4>

            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleFileSelect}
              className="hidden"
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full p-4 border-2 border-dashed border-blue-900/25 hover:border-[#1e3a8a] bg-white hover:bg-blue-50/50 rounded-2xl text-center cursor-pointer transition-all"
            >
              <Upload className="w-5 h-5 text-[#1e3a8a] mx-auto mb-1" />
              <span className="font-semibold text-[#0b1d45] block">
                {selectedFile ? selectedFile.name : t.selectBackupFile}
              </span>
              <span className="text-[11px] text-slate-500">
                {lang === 'am' ? 'የPocketPulse v2 JSON ቅጂ ፋይል' : 'PocketPulse v2 schema backup file'}
              </span>
            </button>

            {/* Preview of validated parsed data */}
            {parsedData && (
              <div className="p-3.5 bg-blue-50 border border-blue-200 rounded-2xl text-[#0b1d45] space-y-1.5">
                <div className="flex items-center gap-1.5 font-bold">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>
                    {lang === 'am' ? 'ፋይሉ ተመርምሯል፡' : 'Backup File Inspected:'}
                  </span>
                </div>
                <div className="text-[11px] text-slate-600 grid grid-cols-2 gap-1.5 pt-1">
                  <span>
                    {lang === 'am' ? 'የግብይቶች ብዛት:' : 'Transactions:'}{' '}
                    <strong className="text-[#0b1d45] font-tech">{parsedData.transactions?.length || 0}</strong>
                  </span>
                  <span>
                    {lang === 'am' ? 'የበጀቶች ብዛት:' : 'Budgets:'}{' '}
                    <strong className="text-[#0b1d45] font-tech">{parsedData.budgets?.length || 0}</strong>
                  </span>
                  <span>
                    {lang === 'am' ? 'የገንዘብ ምልክት:' : 'Currency:'}{' '}
                    <strong className="text-[#0b1d45] font-tech">{parsedData.currency || 'ETB'}</strong>
                  </span>
                  <span>
                    {lang === 'am' ? 'የቅጂ ቀን:' : 'Exported:'}{' '}
                    <strong className="text-[#0b1d45] font-tech">{(parsedData.exportDate || '').split('T')[0] || 'N/A'}</strong>
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleApplyImport}
                  disabled={isProcessing}
                  className="w-full mt-2.5 py-2.5 bg-[#0b1d45] hover:bg-[#143273] text-white rounded-xl font-bold text-xs shadow-sm border border-[#0b1d45] active:scale-95 transition-all"
                >
                  {isProcessing
                    ? lang === 'am'
                      ? 'እየተረጋገጠ ነው...'
                      : 'Validating & Applying...'
                    : t.validateAndApplyBtn}
                </button>
              </div>
            )}
          </div>

          {/* Privacy Note */}
          <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-2xl text-amber-900 text-[11px] leading-relaxed flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <span>{t.backupNotice}</span>
          </div>
        </div>

        <div className="pt-4 border-t border-blue-900/10 flex justify-end mt-4">
          <button
            type="button"
            onClick={() => setIsBackupModalOpen(false)}
            className="px-4 py-2 glass-pill text-slate-600 hover:text-[#0b1d45] text-xs font-semibold rounded-xl transition-all"
          >
            {t.cancelBtn}
          </button>
        </div>
      </div>
    </div>
  );
}

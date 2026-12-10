import React from 'react';
import { useFinance } from '../../context/FinanceContext';
import { exportToCSV } from '../../utils/finance';
import { ShieldCheck, FileSpreadsheet, HardDrive } from 'lucide-react';

export default function Footer() {
  const {
    transactions,
    lang,
    t,
    setIsDisclaimerOpen,
    setIsBackupModalOpen,
  } = useFinance();

  return (
    <footer className="mt-12 glass-footer py-8 text-xs text-blue-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-xl bg-white text-[#0b1d45] flex items-center justify-center font-bold text-xs shadow-md border border-white">
              P
            </div>
            <span className="font-extrabold text-white">{t.appName}</span>
            <span className="text-white/30">|</span>
            <span className="px-2.5 py-0.5 rounded-full bg-white/10 border border-white/20 text-[10px] font-semibold text-white backdrop-blur-xs">
              {t.editionTag}
            </span>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <button
              type="button"
              onClick={() => setIsBackupModalOpen(true)}
              className="glass-pill-navy px-3 py-1.5 rounded-xl text-white transition-colors flex items-center gap-1.5"
            >
              <HardDrive className="w-3.5 h-3.5 text-blue-200" />
              <span>{t.backup}</span>
            </button>

            <button
              type="button"
              onClick={() => exportToCSV(transactions, lang)}
              className="glass-pill-navy px-3 py-1.5 rounded-xl text-white transition-colors flex items-center gap-1.5"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-blue-200" />
              <span>{t.exportCsvBtn}</span>
            </button>

            <button
              type="button"
              onClick={() => setIsDisclaimerOpen(true)}
              className="glass-pill-navy px-3 py-1.5 rounded-xl text-white transition-colors flex items-center gap-1.5"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-blue-200" />
              <span>{t.demoNotice}</span>
            </button>
          </div>
        </div>

        <div className="pt-4 border-t border-white/15 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] text-blue-200">
          <p>
            {lang === 'am'
              ? 'ደህንነቱ የተጠበቀ የግል የፋይናንስ መከታተያ። ምንም አይነት የባንክ ቁጥር ወይም የይለፍ ቃል አይጠይቅም።'
              : 'Secure personal finance tracking for Ethiopian households. No bank credentials or financial connections.'}
          </p>
          <p>
            {lang === 'am'
              ? 'በአማርኛ እና በእንግሊዝኛ የተሟላ ተደራሽነት ያለው ዘመናዊ ዲዛይን።'
              : 'Full bilingual accessibility in Amharic & English with Ge’ez typography.'}
          </p>
        </div>
      </div>
    </footer>
  );
}

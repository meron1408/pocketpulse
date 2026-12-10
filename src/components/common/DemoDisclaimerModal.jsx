import React from 'react';
import { useFinance } from '../../context/FinanceContext';
import { ShieldCheck, HardDrive, Lock, BookOpen, X, RefreshCw, Trash2, UserPlus } from 'lucide-react';

export default function DemoDisclaimerModal() {
  const {
    isDisclaimerOpen,
    setIsDisclaimerOpen,
    resetToSampleData,
    clearAllTransactions,
    openAuthModal,
    isDemoMode,
    lang,
    t,
  } = useFinance();

  if (!isDisclaimerOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto glass-modal-backdrop flex items-center justify-center p-4 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="disclaimer-modal-title"
    >
      <div
        className="glass-modal rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl relative animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => setIsDisclaimerOpen(false)}
          className="absolute right-4 top-4 p-2 text-slate-500 hover:text-[#0b1d45] rounded-xl glass-pill transition-colors"
          aria-label={t.cancelBtn}
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="p-3 bg-[#0b1d45] text-white rounded-2xl shadow-sm">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h3 id="disclaimer-modal-title" className="text-base font-bold text-[#0b1d45]">
              {lang === 'am' ? 'የመረጃ ደህንነት እና የግላዊነት ማሳሰቢያ' : 'Security & Privacy Architecture'}
            </h3>
            <p className="text-xs text-slate-500 font-medium">
              {t.appName} — {t.editionTag}
            </p>
          </div>
        </div>

        <div className="space-y-3 text-xs text-slate-600 leading-relaxed">
          <div className="p-4 rounded-2xl bg-blue-950/[0.03] border border-blue-900/15 space-y-3">
            <div className="flex items-start gap-2.5">
              <HardDrive className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <strong className="text-[#0b1d45] font-bold">
                  {lang === 'am' ? 'የሙከራ ሁነታ (Demo Mode):' : 'Demo Mode:'}{' '}
                </strong>
                {lang === 'am'
                  ? 'ያለ ምዝገባ የሚጠቀሙት የሙከራ መረጃ በዚህ ብሮውዘር LocalStorage ውስጥ ብቻ ይቀመጣል። ምንም አይነት መረጃ ወደ ውጭ አይተላለፍም። የብሮውዘር ዳታ ካጸዱ መረጃው ሊጠፋ ስለሚችል የJSON ቅጂ መያዝ ይመረጣል።'
                  : 'In Demo Mode, transactions and budgets are kept purely inside your browser Local Storage. Clearing site data will wipe demo records; export regular JSON backups to save your data.'}
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Lock className="w-4 h-4 text-[#1e3a8a] shrink-0 mt-0.5" />
              <div>
                <strong className="text-[#0b1d45] font-bold">
                  {lang === 'am' ? 'የተጠቃሚ መለያ እና ደህንነት:' : 'Secure Account Isolation:'}{' '}
                </strong>
                {lang === 'am'
                  ? 'ሲመዘገቡ ወይም ሲገቡ መረጃዎ ደህንነቱ በተጠበቀ የNode.js እና SQLite አገልጋይ ላይ ይቀመጣል። የይለፍ ቃሎች በScrypt ሃሽ ተደርገው የሚቀመጡ ሲሆን ክፍለ-ጊዜዎች በHttpOnly ኩኪዎች ይጠበቃሉ። ማንም ሌላ ተጠቃሚ የእርስዎን መረጃ ማየት አይችልም።'
                  : 'When signed in, records are stored securely in an isolated SQLite database via Node.js backend. Passwords are never stored in plain text and session tokens are strictly handled via secure httpOnly cookies.'}
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <BookOpen className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <strong className="text-[#0b1d45] font-bold">
                  {lang === 'am' ? 'የባንክ ግንኙነት የለም:' : 'No Bank Connections:'}{' '}
                </strong>
                {lang === 'am'
                  ? 'ይህ መተግበሪያ ከባንኮች ወይም ከቴሌብር ጋር የቀጥታ ግንኙነት የለውም፤ ሚስጥራዊ የባንክ ቁጥሮችን አይጠይቅም። የግል የገንዘብ እንቅስቃሴን በራስዎ ለማቀድ የተዘጋጀ ነው።'
                  : 'This application does not connect to bank accounts or payment gateways and will never request banking credentials. It is a dedicated personal budgeting ledger.'}
              </div>
            </div>
          </div>

          <div className="pt-2">
            <h4 className="font-bold text-[#0b1d45] mb-2">
              {lang === 'am' ? 'የመረጃ አማራጮች:' : 'Data Management:'}
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {isDemoMode ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      resetToSampleData();
                      setIsDisclaimerOpen(false);
                    }}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 glass-pill text-[#1e3a8a] hover:text-[#0b1d45] rounded-xl font-bold transition-all"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>{t.loadSampleData}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      openAuthModal('register');
                      setIsDisclaimerOpen(false);
                    }}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 glass-pill text-emerald-700 hover:text-emerald-800 rounded-xl font-bold transition-all"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>{t.signUp}</span>
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    clearAllTransactions();
                    setIsDisclaimerOpen(false);
                  }}
                  className="col-span-2 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 bg-rose-50 border border-rose-200 text-rose-700 hover:bg-rose-100 rounded-xl font-bold transition-all"
                >
                  <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                  <span>{t.clearAllDataBtn}</span>
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="pt-4 mt-4 border-t border-blue-900/10 flex justify-end">
          <button
            type="button"
            onClick={() => setIsDisclaimerOpen(false)}
            className="px-5 py-2.5 bg-[#0b1d45] hover:bg-[#143273] text-white text-xs font-bold rounded-xl shadow-sm border border-[#0b1d45] transition-all active:scale-95"
          >
            {lang === 'am' ? 'ተረድቻለሁ' : 'Understood'}
          </button>
        </div>
      </div>
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { useFinance } from '../../context/FinanceContext';
import { Lock, Mail, User, KeyRound, AlertCircle, X } from 'lucide-react';

export default function AuthModal() {
  const {
    isAuthModalOpen,
    setIsAuthModalOpen,
    authMode,
    setAuthMode,
    login,
    register,
    t,
  } = useFinance();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isAuthModalOpen) {
        setIsAuthModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isAuthModalOpen, setIsAuthModalOpen]);

  if (!isAuthModalOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      if (authMode === 'login') {
        await login(email, password);
      } else if (authMode === 'register') {
        if (!name.trim()) throw new Error(t.validationTitleRequired);
        if (password.length < 8) throw new Error(t.passwordPlaceholder);
        await register(name, email, password);
      }
    } catch (err) {
      setError(err.message || 'Operation failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto glass-modal-backdrop flex items-center justify-center p-4 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div
        className="glass-modal tech-border-glow rounded-3xl max-w-md w-full p-6 sm:p-7 relative animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => setIsAuthModalOpen(false)}
          className="absolute right-4 top-4 p-2 text-slate-500 hover:text-[#0b1d45] rounded-xl glass-pill transition-colors"
          aria-label="Close"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 mb-5">
          <div className="p-3 bg-[#0b1d45] text-white rounded-2xl shadow-sm">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <h3 id="auth-modal-title" className="text-base font-bold text-[#0b1d45]">
              {authMode === 'register' ? t.authModalTitleRegister : t.authModalTitleLogin}
            </h3>
            <p className="text-xs text-slate-500">
              {authMode === 'register' ? t.authModalDescRegister : t.authModalDescLogin}
            </p>
          </div>
        </div>

        {/* Tab switchers if login or register */}
        {(authMode === 'login' || authMode === 'register') && (
          <div className="grid grid-cols-2 gap-2 bg-blue-950/5 border border-blue-900/15 p-1 rounded-2xl mb-4 text-xs font-semibold">
            <button
              type="button"
              onClick={() => {
                setAuthMode('login');
                setError('');
              }}
              className={`py-2 rounded-xl transition-all border ${
                authMode === 'login'
                  ? 'bg-[#0b1d45] text-white border-[#0b1d45] shadow-sm'
                  : 'border-transparent text-slate-600 hover:text-[#0b1d45]'
              }`}
            >
              {t.switchTabLogin}
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMode('register');
                setError('');
              }}
              className={`py-2 rounded-xl transition-all border ${
                authMode === 'register'
                  ? 'bg-[#0b1d45] text-white border-[#0b1d45] shadow-sm'
                  : 'border-transparent text-slate-600 hover:text-[#0b1d45]'
              }`}
            >
              {t.switchTabRegister}
            </button>
          </div>
        )}

        {/* Error Alert */}
        {error && (
          <div
            role="alert"
            className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-start gap-2"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {/* Full Name field (Register only) */}
          {authMode === 'register' && (
            <div>
              <label className="block text-xs font-semibold text-[#0b1d45] mb-1">
                {t.fullNameLabel} <span className="text-rose-600">*</span>
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t.fullNamePlaceholder}
                  className="w-full pl-9 pr-3 py-2 text-xs glass-input rounded-xl focus:ring-2 focus:ring-[#1e3a8a] text-[#0b1d45] font-medium"
                />
              </div>
            </div>
          )}

          {/* Email field */}
          <div>
            <label className="block text-xs font-semibold text-[#0b1d45] mb-1">
              {t.emailLabel} <span className="text-rose-600">*</span>
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="auth-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t.emailPlaceholder}
                className="w-full pl-9 pr-3 py-2 text-xs glass-input rounded-xl focus:ring-2 focus:ring-[#1e3a8a] text-[#0b1d45] font-medium"
              />
            </div>
          </div>

          {/* Password field (Login, Register) */}
          {(authMode === 'login' || authMode === 'register') && (
            <div>
              <label className="block text-xs font-semibold text-[#0b1d45] mb-1">
                {t.passwordLabel} <span className="text-rose-600">*</span>
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="auth-password"
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t.passwordPlaceholder}
                  className="w-full pl-9 pr-3 py-2 text-xs glass-input rounded-xl focus:ring-2 focus:ring-[#1e3a8a] text-[#0b1d45] font-medium"
                />
              </div>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-2.5 text-xs font-bold text-white bg-[#0b1d45] hover:bg-[#143273] disabled:opacity-50 rounded-xl shadow-sm border border-[#0b1d45] active:scale-95 transition-all flex items-center justify-center gap-1.5 mt-2"
          >
            {isSubmitting ? (
              <span>እባክዎ ይጠብቁ... / Please wait...</span>
            ) : authMode === 'register' ? (
              t.registerSubmitBtn
            ) : (
              t.loginSubmitBtn
            )}
          </button>

        </form>
      </div>
    </div>
  );
}

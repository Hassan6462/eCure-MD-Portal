import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Stethoscope,
  Lock,
  Mail,
  ShieldCheck,
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  CheckCircle2,
  KeyRound,
  HelpCircle,
  ChevronDown,
  Building2,
  Palette
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

export const LoginPage: React.FC = () => {
  const { login, isLoading } = useAuth();
  const { theme, setTheme, availableThemes } = useTheme();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [showHelp, setShowHelp] = useState(false);
  const [showThemePicker, setShowThemePicker] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    if (!email) {
      setErrorMessage('Please enter your authorized corporate email address.');
      return;
    }
    if (!password) {
      setErrorMessage('Please enter your account password.');
      return;
    }

    const res = await login(email, password);
    if (!res.success) {
      setErrorMessage(res.error || 'Authentication failed. Please verify credentials.');
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 md:p-8"
      style={{ backgroundColor: 'var(--bg-canvas)' }}
    >
      <div
        className="w-full max-w-5xl rounded-3xl border shadow-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)'
        }}
      >
        {/* Left Side: Medical Hero Visual */}
        <div className="lg:col-span-5 relative hidden lg:flex flex-col justify-between p-8 text-white bg-slate-900 overflow-hidden">
          <img
            src="/src/assets/images/medical_billing_hero_1790934818896.jpg"
            alt="Medical Revenue Operations"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/70 to-slate-950/40" />

          {/* Top Wordmark */}
          <div className="relative z-10 flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-sky-500 flex items-center justify-center shadow-lg shadow-sky-500/30">
              <Stethoscope className="w-6 h-6 text-white" />
            </div>
            <div>
              <span className="font-bold text-lg tracking-tight block">eCure</span>
              <span className="text-xs text-sky-300">Medical Billing Company</span>
            </div>
          </div>

          {/* Middle Value Proposition */}
          <div className="relative z-10 my-auto py-8">
            <div className="inline-flex items-center gap-2 text-xs font-semibold px-2.5 py-1 rounded-md bg-white/10 text-sky-200 backdrop-blur-md mb-4 border border-white/10">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>HIPAA Compliant · Level 4 EDI</span>
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-white mb-3 text-balance leading-snug">
              Precision Medical Billing & Operations Portal
            </h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              Workstation-locked attendance, active screen tracking, automated payroll disbursals, team governance, practice allocation, and clinical claim management.
            </p>
          </div>

          {/* Bottom Security Assurance */}
          <div className="relative z-10 pt-4 border-t border-white/10 text-[11px] text-slate-400 font-mono">
            <span>256-Bit SSL/TLS Encryption · Multi-Factor Enforced</span>
          </div>
        </div>

        {/* Right Side: Production Login Form */}
        <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-6">
              <div className="lg:hidden flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-sky-600 flex items-center justify-center text-white">
                  <Stethoscope className="w-4 h-4" />
                </div>
                <span className="font-bold text-base">eCure Medical Billing</span>
              </div>
              <div className="flex items-center gap-3">
                {/* Theme Selector on Login */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setShowThemePicker(!showThemePicker)}
                    className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl border text-xs hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                    style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
                    title="Change Portal Theme"
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full border border-black/10 shrink-0"
                      style={{ backgroundColor: availableThemes.find((t) => t.id === theme)?.color || '#0284c7' }}
                    />
                    <span className="text-[11px] font-medium">{availableThemes.find((t) => t.id === theme)?.name}</span>
                    <ChevronDown className="w-3 h-3 text-slate-400" />
                  </button>

                  {showThemePicker && (
                    <div
                      className="absolute right-0 mt-1.5 w-44 rounded-xl border shadow-xl py-1.5 z-50 animate-in fade-in"
                      style={{ backgroundColor: 'var(--bg-surface-elevated)', borderColor: 'var(--border-subtle)' }}
                    >
                      {availableThemes.map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => {
                            setTheme(t.id);
                            setShowThemePicker(false);
                          }}
                          className={`w-full flex items-center justify-between px-3 py-1.5 text-xs hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer ${
                            theme === t.id ? 'font-semibold text-sky-600 dark:text-sky-400' : 'text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <span className="w-2.5 h-2.5 rounded-full border border-black/10" style={{ backgroundColor: t.color }} />
                            <span>{t.name}</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="text-[11px] font-mono text-slate-500">
                  PORTAL ACCESS v3.4
                </div>
              </div>
            </div>

            <div className="mb-6">
              <h1 className="text-xl md:text-2xl font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>
                Sign In to Clinical Workspace
              </h1>
              <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
                Enter your authorized hospital or billing staff credentials.
              </p>
            </div>

            {/* Restricted Access Notice */}
            <div
              className="p-3 rounded-xl border mb-6 text-xs flex items-start gap-2.5"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-secondary)'
              }}
            >
              <Lock className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0 mt-0.5" />
              <div className="leading-relaxed text-[11px]">
                <strong className="text-slate-900 dark:text-slate-100">Restricted Access:</strong> Staff accounts are provisioned exclusively by enterprise administration. All authentication attempts and screen sessions are audited for regulatory compliance.
              </div>
            </div>

            {/* Error Message */}
            {errorMessage && (
              <div className="mb-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Login Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>
                  Work Email Address
                </label>
                <div
                  className="flex items-center rounded-xl border px-3 py-2.5 focus-within:ring-2 focus-within:ring-sky-500 transition-all text-xs"
                  style={{
                    backgroundColor: 'var(--bg-surface-elevated)',
                    borderColor: 'var(--border-subtle)'
                  }}
                >
                  <Mail className="w-4 h-4 text-slate-400 mr-2.5 shrink-0" />
                  <input
                    type="email"
                    placeholder="e.g. employee@ecurebilling.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    autoComplete="email"
                    className="w-full bg-transparent outline-none text-xs"
                    style={{ color: 'var(--text-primary)' }}
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowHelp(!showHelp)}
                    className="text-[11px] text-sky-600 dark:text-sky-400 hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <HelpCircle className="w-3 h-3" />
                    <span>Login Help</span>
                  </button>
                </div>
                <div
                  className="flex items-center rounded-xl border px-3 py-2.5 focus-within:ring-2 focus-within:ring-sky-500 transition-all text-xs"
                  style={{
                    backgroundColor: 'var(--bg-surface-elevated)',
                    borderColor: 'var(--border-subtle)'
                  }}
                >
                  <KeyRound className="w-4 h-4 text-slate-400 mr-2.5 shrink-0" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter security key or password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    autoComplete="current-password"
                    className="w-full bg-transparent outline-none text-xs"
                    style={{ color: 'var(--text-primary)' }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors ml-2"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs pt-1">
                <label className="flex items-center gap-2 cursor-pointer select-none text-slate-600 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="rounded text-sky-600 focus:ring-sky-500 border-slate-300 dark:border-slate-700"
                  />
                  <span>Remember this workstation</span>
                </label>

                <span className="text-[11px] text-slate-400">
                  Session timeout: 30m
                </span>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-2.5 px-4 rounded-xl text-xs font-semibold text-white shadow-sm flex items-center justify-center gap-2 transition-all hover:opacity-95 active:scale-[0.99] disabled:opacity-50 cursor-pointer"
                style={{ backgroundColor: 'var(--accent-primary)' }}
              >
                {isLoading ? (
                  <span>Authenticating Secure Session...</span>
                ) : (
                  <>
                    <span>Verify Credentials & Enter Workspace</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            {/* Collapsible Staff Login Help / Directory Info */}
            {showHelp && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="mt-4 p-4 rounded-2xl border text-xs space-y-2.5"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-subtle)'
                }}
              >
                <div className="flex items-center justify-between font-bold text-slate-800 dark:text-slate-200">
                  <div className="flex items-center gap-1.5">
                    <Building2 className="w-4 h-4 text-sky-500" />
                    <span>Authorized Staff Access Assistance</span>
                  </div>
                  <button
                    onClick={() => setShowHelp(false)}
                    className="text-slate-400 hover:text-slate-600 text-[10px]"
                  >
                    Close
                  </button>
                </div>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  Enterprise staff accounts are provisioned exclusively by executive management. If you need credentials assistance, contact your practice administrator or the internal security desk below.
                </p>
                <div className="text-[10px] text-slate-400 pt-2 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
                  <span>HIPAA Compliance Desk: compliance@ecurebilling.com</span>
                  <span>Ext: #4010</span>
                </div>
              </motion.div>
            )}
          </div>

          {/* Footer Security Note */}
          <div className="mt-8 pt-4 border-t text-center text-[11px] text-slate-400" style={{ borderColor: 'var(--border-subtle)' }}>
            Protected Health Information (PHI) portal. Unauthorized access is subject to criminal prosecution under 42 U.S.C. § 1320d-6.
          </div>
        </div>
      </div>
    </div>
  );
};

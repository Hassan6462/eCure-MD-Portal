import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import {
  getActiveSupabaseConfig,
  saveCustomSupabaseConfig,
  clearCustomSupabaseConfig,
  SUPABASE_SQL_SCHEMA
} from '../../lib/supabase';
import migrationSqlRaw from '../../../supabase/migration.sql?raw';
import { useToast } from '../../context/ToastContext';
import { Database, Check, Copy, ShieldAlert, CheckCircle2, AlertCircle, Download, FileCode } from 'lucide-react';

interface SupabaseSchemaModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SupabaseSchemaModal: React.FC<SupabaseSchemaModalProps> = ({
  isOpen,
  onClose
}) => {
  const { toast } = useToast();
  const config = getActiveSupabaseConfig();

  const [customUrl, setCustomUrl] = useState(config.url || '');
  const [customKey, setCustomKey] = useState(config.anonKey || '');
  const [copied, setCopied] = useState(false);

  const activeSqlScript = migrationSqlRaw || SUPABASE_SQL_SCHEMA;

  const handleCopySchema = () => {
    navigator.clipboard.writeText(activeSqlScript);
    setCopied(true);
    toast.success('SQL Copied to Clipboard', 'Paste this into your Supabase SQL Editor and click Run.');
    setTimeout(() => setCopied(false), 3000);
  };

  const handleDownloadSql = () => {
    const blob = new Blob([activeSqlScript], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'migration.sql';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success('Migration Downloaded', 'Saved as supabase/migration.sql');
  };

  const handleSaveConnection = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      saveCustomSupabaseConfig(customUrl, customKey);
      toast.success('Connection Saved', 'Supabase client re-initialized with new credentials.');
      onClose();
    } catch (err: any) {
      toast.error('Configuration Error', err.message);
    }
  };

  const handleClear = () => {
    clearCustomSupabaseConfig();
    setCustomUrl('');
    setCustomKey('');
    toast.info('Custom Keys Cleared', 'Reset to environment variables.');
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Supabase Database & Migration Center"
      subtitle="Complete PostgreSQL schema with tables, RLS on every table, helper functions, and triggers"
      maxWidth="3xl"
    >
      <div className="space-y-5 text-xs">
        {/* Status Card */}
        <div
          className="p-4 rounded-xl border flex items-center justify-between"
          style={{
            backgroundColor: config.isConfigured ? 'rgba(16, 185, 129, 0.08)' : 'rgba(245, 158, 11, 0.08)',
            borderColor: config.isConfigured ? 'rgba(16, 185, 129, 0.3)' : 'rgba(245, 158, 11, 0.3)'
          }}
        >
          <div className="flex items-center gap-3">
            <Database className={`w-5 h-5 ${config.isConfigured ? 'text-emerald-500' : 'text-amber-500'}`} />
            <div>
              <p className="font-bold text-sm">
                {config.isConfigured ? 'Supabase Live Connected' : 'Mock Storage & Client Ready'}
              </p>
              <p className="text-slate-500 mt-0.5 font-mono text-[11px]">
                {config.isConfigured
                  ? `Connected to: ${config.url}`
                  : 'Operating in client-side high-fidelity storage mode. Run the SQL script below in Supabase SQL editor to deploy.'}
              </p>
            </div>
          </div>
          <span
            className={`font-mono text-[10px] font-bold px-2.5 py-1 rounded-full ${
              config.isConfigured
                ? 'bg-emerald-500 text-white'
                : 'bg-amber-500 text-white'
            }`}
          >
            {config.isConfigured ? 'CONNECTED' : 'LOCAL DEV READY'}
          </span>
        </div>

        {/* Security Rule Banner */}
        <div
          className="p-3.5 rounded-xl border flex items-start gap-2.5 text-slate-700 dark:text-slate-300"
          style={{
            backgroundColor: 'var(--bg-canvas)',
            borderColor: 'var(--border-subtle)'
          }}
        >
          <ShieldAlert className="w-4 h-4 text-sky-500 shrink-0 mt-0.5" />
          <div className="leading-relaxed text-[11px]">
            <strong>Security Rule:</strong> Read from <code className="font-mono">VITE_SUPABASE_URL</code> and <code className="font-mono">VITE_SUPABASE_ANON_KEY</code>. As per architecture security guidelines, the <code className="font-mono">service_role</code> key is <strong>never</strong> exposed in client-side frontend code; server-side operations are handled by the Supabase Edge Function <code className="font-mono">create-user</code>.
          </div>
        </div>

        {/* Schema Copy & Download Section */}
        <div>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-2">
            <div>
              <h4 className="font-semibold text-slate-900 dark:text-slate-100 text-sm flex items-center gap-2">
                <FileCode className="w-4 h-4 text-sky-500" />
                <span>eCure Master SQL Migration Script (`supabase/migration.sql`)</span>
              </h4>
              <p className="text-slate-400 text-[11px] mt-0.5">
                Includes all 14 tables, enums, foreign keys, indexes, RLS policies, <code className="font-mono">get_my_role()</code>, <code className="font-mono">register_workstation()</code>, <code className="font-mono">mark_attendance()</code>, and <code className="font-mono">generate_payroll()</code>.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleDownloadSql}
                className="px-3 py-1.5 rounded-xl text-xs font-semibold border flex items-center gap-1.5 transition-transform active:scale-95 cursor-pointer text-slate-700 dark:text-slate-200"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-subtle)'
                }}
              >
                <Download className="w-3.5 h-3.5 text-sky-500" />
                <span>Download .sql</span>
              </button>

              <button
                type="button"
                onClick={handleCopySchema}
                className="px-3 py-1.5 rounded-xl text-xs font-semibold text-white flex items-center gap-1.5 transition-transform active:scale-95 cursor-pointer shadow-sm"
                style={{ backgroundColor: 'var(--accent-primary)' }}
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied!' : 'Copy to Clipboard'}</span>
              </button>
            </div>
          </div>

          <pre
            className="p-3.5 rounded-xl border font-mono text-[10px] overflow-x-auto max-h-56 text-slate-700 dark:text-slate-300 select-all"
            style={{
              backgroundColor: 'var(--bg-canvas)',
              borderColor: 'var(--border-subtle)'
            }}
          >
            {activeSqlScript.slice(0, 3000)}
            {activeSqlScript.length > 3000 && `\n\n-- ... [${activeSqlScript.length} total bytes. Click "Copy to Clipboard" or "Download .sql" for the full migration]`}
          </pre>
        </div>

        {/* Custom Credentials Configuration */}
        <form onSubmit={handleSaveConnection} className="pt-2 border-t space-y-3" style={{ borderColor: 'var(--border-subtle)' }}>
          <h4 className="font-semibold text-slate-900 dark:text-slate-100">
            Connect Custom Supabase Credentials (Optional)
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-medium mb-1 text-slate-500">Supabase Project URL</label>
              <input
                type="text"
                placeholder="https://your-project.supabase.co"
                value={customUrl}
                onChange={(e) => setCustomUrl(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border outline-none font-mono text-xs"
                style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
              />
            </div>

            <div>
              <label className="block font-medium mb-1 text-slate-500">Anon Public API Key</label>
              <input
                type="text"
                placeholder="eyJh..."
                value={customKey}
                onChange={(e) => setCustomKey(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border outline-none font-mono text-xs"
                style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
              />
            </div>
          </div>

          <div className="flex justify-between items-center pt-2">
            {config.source === 'storage' && (
              <button
                type="button"
                onClick={handleClear}
                className="text-rose-600 hover:underline text-xs"
              >
                Clear Custom Storage Keys
              </button>
            )}
            <div className="flex gap-2 ml-auto">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl border text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                Close
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl text-xs font-semibold text-white shadow-sm cursor-pointer"
                style={{ backgroundColor: 'var(--accent-primary)' }}
              >
                Connect & Test
              </button>
            </div>
          </div>
        </form>
      </div>
    </Modal>
  );
};

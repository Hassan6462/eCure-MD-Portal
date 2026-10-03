import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { useAuth } from '../../context/AuthContext';
import { forcePasswordChangeSchema } from '../../lib/validations';
import { Lock, KeyRound, ShieldAlert, Check } from 'lucide-react';

export const ForcePasswordChangeModal: React.FC = () => {
  const { user, completeForcedPasswordChange } = useAuth();
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  if (!user || !user.must_change_password) {
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const validation = forcePasswordChangeSchema.safeParse({ newPassword, confirmPassword });
    if (!validation.success) {
      setErrorMsg(validation.error.issues[0]?.message || 'Invalid password');
      return;
    }

    await completeForcedPasswordChange(newPassword);
  };

  return (
    <Modal
      isOpen={true}
      onClose={() => {}} // Non-dismissible until password changed
      title="Initial Sign-In Password Reset"
      subtitle="For regulatory security compliance, you must set a personalized password."
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4 text-xs">
        <div className="p-3.5 rounded-xl border bg-amber-50/50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-900 text-amber-800 dark:text-amber-200 flex items-start gap-2.5">
          <ShieldAlert className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
          <div className="text-[11px] leading-relaxed">
            Your account was provisioned with a temporary administrative password. Please establish a strong permanent security credential before continuing.
          </div>
        </div>

        {errorMsg && (
          <div className="p-2.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-xs">
            {errorMsg}
          </div>
        )}

        <div>
          <label className="block font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>
            New Permanent Password *
          </label>
          <div
            className="flex items-center rounded-xl border px-3 py-2 focus-within:ring-2 focus-within:ring-sky-500 text-xs"
            style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
          >
            <KeyRound className="w-4 h-4 text-slate-400 mr-2 shrink-0" />
            <input
              type="password"
              placeholder="At least 8 chars, 1 uppercase, 1 number, 1 symbol"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
              className="w-full bg-transparent outline-none text-xs"
            />
          </div>
        </div>

        <div>
          <label className="block font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>
            Confirm Permanent Password *
          </label>
          <div
            className="flex items-center rounded-xl border px-3 py-2 focus-within:ring-2 focus-within:ring-sky-500 text-xs"
            style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
          >
            <Lock className="w-4 h-4 text-slate-400 mr-2 shrink-0" />
            <input
              type="password"
              placeholder="Re-type new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              className="w-full bg-transparent outline-none text-xs"
            />
          </div>
        </div>

        <div className="pt-3 border-t flex justify-end" style={{ borderColor: 'var(--border-subtle)' }}>
          <button
            type="submit"
            className="w-full py-2.5 rounded-xl text-xs font-semibold text-white shadow-sm flex items-center justify-center gap-2 cursor-pointer transition-transform active:scale-95"
            style={{ backgroundColor: 'var(--accent-primary)' }}
          >
            <Check className="w-4 h-4" />
            <span>Set Password & Enter Portal</span>
          </button>
        </div>
      </form>
    </Modal>
  );
};

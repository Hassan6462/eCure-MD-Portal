import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { useAuth } from '../../context/AuthContext';
import { forcePasswordChangeSchema } from '../../lib/validations';
import { Lock, KeyRound, Check } from 'lucide-react';

interface ChangePasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ChangePasswordModal: React.FC<ChangePasswordModalProps> = ({ isOpen, onClose }) => {
  const { completeForcedPasswordChange } = useAuth();
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const validation = forcePasswordChangeSchema.safeParse({ newPassword, confirmPassword });
    if (!validation.success) {
      setErrorMsg(validation.error.issues[0]?.message || 'Invalid password');
      return;
    }

    await completeForcedPasswordChange(newPassword);
    setNewPassword('');
    setConfirmPassword('');
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Change Security Password"
      subtitle="Must be at least 8 characters with uppercase, number and symbol"
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4 text-xs">
        {errorMsg && (
          <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs">
            {errorMsg}
          </div>
        )}

        <div>
          <label className="block font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>
            New Password *
          </label>
          <div
            className="flex items-center rounded-xl border px-3 py-2 text-xs"
            style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
          >
            <KeyRound className="w-4 h-4 text-slate-400 mr-2 shrink-0" />
            <input
              type="password"
              placeholder="Enter new strong password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
              className="w-full bg-transparent outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>
            Confirm New Password *
          </label>
          <div
            className="flex items-center rounded-xl border px-3 py-2 text-xs"
            style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
          >
            <Lock className="w-4 h-4 text-slate-400 mr-2 shrink-0" />
            <input
              type="password"
              placeholder="Confirm new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              className="w-full bg-transparent outline-none"
            />
          </div>
        </div>

        <div className="pt-3 border-t flex justify-end gap-3" style={{ borderColor: 'var(--border-subtle)' }}>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-2 rounded-xl text-xs font-semibold text-white shadow-sm cursor-pointer"
            style={{ backgroundColor: 'var(--accent-primary)' }}
          >
            Update Password
          </button>
        </div>
      </form>
    </Modal>
  );
};

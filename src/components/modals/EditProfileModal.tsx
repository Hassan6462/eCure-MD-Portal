import React, { useState, useRef } from 'react';
import { Modal } from '../common/Modal';
import { useAuth } from '../../context/AuthContext';
import { Camera, Phone, User, Check, AlertCircle, Upload } from 'lucide-react';

interface EditProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const EditProfileModal: React.FC<EditProfileModalProps> = ({ isOpen, onClose }) => {
  const { user, updateUserProfile } = useAuth();

  const [fullName, setFullName] = useState(user?.full_name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatar_url || '');
  const [errorMsg, setErrorMsg] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setErrorMsg('Please select a valid image file (PNG, JPG, WebP).');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg('Image file size must be under 5MB.');
      return;
    }

    setErrorMsg('');
    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        setAvatarUrl(event.target.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) {
      setErrorMsg('Full name cannot be empty.');
      return;
    }

    setIsSaving(true);
    try {
      await updateUserProfile({
        full_name: fullName.trim(),
        phone: phone.trim(),
        avatar_url: avatarUrl
      });
      onClose();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to update profile.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Edit Profile Information"
      subtitle="Update your profile photo, contact phone number, and personal details"
      maxWidth="md"
    >
      <form onSubmit={handleSave} className="space-y-5 text-xs">
        {errorMsg && (
          <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Profile Picture Upload Section */}
        <div className="flex flex-col sm:flex-row items-center gap-5 p-4 rounded-2xl border" style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}>
          <div className="relative group shrink-0">
            <img
              src={avatarUrl || '/src/assets/images/avatar_superadmin_1790934834073.jpg'}
              alt={fullName}
              className="w-20 h-20 rounded-full object-cover border-2 shadow-md"
              style={{ borderColor: 'var(--accent-primary)' }}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="absolute inset-0 rounded-full bg-black/40 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
              title="Upload new picture"
            >
              <Camera className="w-6 h-6" />
            </button>
          </div>

          <div className="space-y-1.5 text-center sm:text-left">
            <h4 className="font-semibold text-xs" style={{ color: 'var(--text-primary)' }}>Profile Photo</h4>
            <p className="text-[11px] text-slate-500">Upload a professional headshot. Visible across teams and corporate roster.</p>
            <div className="flex items-center gap-2 pt-1 justify-center sm:justify-start">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              >
                <Upload className="w-3.5 h-3.5 text-sky-500" />
                <span>Choose Photo</span>
              </button>
              {avatarUrl && (
                <button
                  type="button"
                  onClick={() => setAvatarUrl('')}
                  className="text-[11px] text-slate-400 hover:text-rose-500 transition-colors"
                >
                  Reset
                </button>
              )}
            </div>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/*"
              className="hidden"
            />
          </div>
        </div>

        {/* Full Name */}
        <div>
          <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>
            Full Name *
          </label>
          <div
            className="flex items-center rounded-xl border px-3 py-2.5 text-xs"
            style={{ backgroundColor: 'var(--bg-surface-elevated)', borderColor: 'var(--border-subtle)' }}
          >
            <User className="w-4 h-4 text-slate-400 mr-2.5 shrink-0" />
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
              placeholder="e.g. Dr. John Doe"
              className="w-full bg-transparent outline-none"
              style={{ color: 'var(--text-primary)' }}
            />
          </div>
        </div>

        {/* Contact Number */}
        <div>
          <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>
            Contact Phone Number *
          </label>
          <div
            className="flex items-center rounded-xl border px-3 py-2.5 text-xs"
            style={{ backgroundColor: 'var(--bg-surface-elevated)', borderColor: 'var(--border-subtle)' }}
          >
            <Phone className="w-4 h-4 text-slate-400 mr-2.5 shrink-0" />
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+1 (555) 000-0000"
              className="w-full bg-transparent outline-none"
              style={{ color: 'var(--text-primary)' }}
            />
          </div>
          <span className="text-[10px] text-slate-400 mt-1 block">Used for internal team collaboration and shift communications.</span>
        </div>

        {/* Readonly Corporate Details */}
        <div className="grid grid-cols-2 gap-3 p-3 rounded-xl border text-[11px]" style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}>
          <div>
            <span className="text-slate-400 block font-mono">Employee ID</span>
            <span className="font-semibold text-slate-700 dark:text-slate-200">{user?.employee_code}</span>
          </div>
          <div>
            <span className="text-slate-400 block font-mono">Assigned Role</span>
            <span className="font-semibold uppercase text-sky-600 dark:text-sky-400">{user?.role}</span>
          </div>
          <div>
            <span className="text-slate-400 block font-mono">Corporate Email</span>
            <span className="font-semibold text-slate-700 dark:text-slate-200 truncate block">{user?.email}</span>
          </div>
          <div>
            <span className="text-slate-400 block font-mono">Department</span>
            <span className="font-semibold text-slate-700 dark:text-slate-200 truncate block">{user?.department}</span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-2.5 pt-3 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSaving}
            className="px-5 py-2 rounded-xl text-xs font-semibold text-white shadow-sm flex items-center gap-2 hover:opacity-95 active:scale-95 transition-all cursor-pointer disabled:opacity-50"
            style={{ backgroundColor: 'var(--accent-primary)' }}
          >
            <Check className="w-4 h-4" />
            <span>{isSaving ? 'Saving Profile...' : 'Save Profile Changes'}</span>
          </button>
        </div>
      </form>
    </Modal>
  );
};

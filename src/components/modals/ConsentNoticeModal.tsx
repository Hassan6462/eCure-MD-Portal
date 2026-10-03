import React from 'react';
import { Modal } from '../common/Modal';
import { useAuth } from '../../context/AuthContext';
import { ShieldCheck, MonitorCheck, AlertCircle, Check } from 'lucide-react';

export const ConsentNoticeModal: React.FC = () => {
  const { user, acceptTrackingConsent } = useAuth();

  // If user has not accepted consent, this modal cannot be closed without accepting
  if (!user || user.consent_accepted_at) {
    return null;
  }

  return (
    <Modal
      isOpen={true}
      onClose={() => {}} // Non-dismissible until accepted
      title="Compliance Notice: Portal Active Time Tracking"
      subtitle="Mandatory employee acknowledgement for healthcare billing operations"
      maxWidth="lg"
    >
      <div className="space-y-4 text-xs">
        <div className="p-4 rounded-xl border flex items-start gap-3 bg-sky-50/50 dark:bg-sky-950/20 border-sky-200 dark:border-sky-900">
          <MonitorCheck className="w-5 h-5 text-sky-600 dark:text-sky-400 shrink-0 mt-0.5" />
          <div className="leading-relaxed">
            <p className="font-semibold text-sky-900 dark:text-sky-200 text-sm mb-1">
              Active Portal Worktime Transparency
            </p>
            <p className="text-slate-600 dark:text-slate-300 text-xs">
              To verify biller productivity and billing compliance, eCure records only the time you are actively engaged with the billing portal on your designated office workstation.
            </p>
          </div>
        </div>

        <div className="space-y-2 text-slate-600 dark:text-slate-300">
          <p className="font-semibold text-slate-900 dark:text-slate-100">What is recorded:</p>
          <ul className="list-disc pl-5 space-y-1">
            <li>Portal browser tab active & visible duration (via Page Visibility API).</li>
            <li>Tracking automatically pauses if no mouse or keyboard activity occurs for 5 minutes.</li>
            <li>Office desktop workstation hardware token validation.</li>
          </ul>

          <p className="font-semibold text-slate-900 dark:text-slate-100 pt-2">What is NEVER recorded:</p>
          <ul className="list-disc pl-5 space-y-1 text-slate-500">
            <li>No personal device tracking or external website tracking.</li>
            <li>No keystroke logging or personal screen recording.</li>
            <li>No access outside of active portal operating sessions.</li>
          </ul>
        </div>

        <div className="pt-4 border-t flex justify-end" style={{ borderColor: 'var(--border-subtle)' }}>
          <button
            onClick={() => acceptTrackingConsent()}
            className="w-full sm:w-auto px-6 py-2.5 rounded-xl text-xs font-semibold text-white shadow-sm flex items-center justify-center gap-2 cursor-pointer transition-transform active:scale-95"
            style={{ backgroundColor: 'var(--accent-primary)' }}
          >
            <Check className="w-4 h-4" />
            <span>I Understand & Acknowledge Tracking Policy</span>
          </button>
        </div>
      </div>
    </Modal>
  );
};

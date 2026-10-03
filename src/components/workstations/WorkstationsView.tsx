import React, { useState } from 'react';
import { useOperations } from '../../context/OperationsContext';
import { useAuth } from '../../context/AuthContext';
import { formatDateTime } from '../../lib/formatters';
import {
  MonitorCheck,
  Plus,
  ShieldCheck,
  AlertTriangle,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Laptop,
  Users
} from 'lucide-react';
import { Modal } from '../common/Modal';

export const WorkstationsView: React.FC = () => {
  const {
    workstations,
    currentWorkstation,
    registerThisComputer,
    revokeWorkstation,
    reactivateWorkstation
  } = useOperations();
  const { allProfiles, role } = useAuth();

  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [label, setLabel] = useState('');
  const [assignedUserId, setAssignedUserId] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!label.trim()) return;

    setIsSubmitting(true);
    setErrorMessage('');
    const res = await registerThisComputer(
      label.trim(),
      assignedUserId ? assignedUserId : null
    );

    if (res.success) {
      setLabel('');
      setAssignedUserId('');
      setIsRegisterOpen(false);
    } else {
      setErrorMessage(res.error || 'Registration failed');
    }
    setIsSubmitting(false);
  };

  const activeEmployees = allProfiles.filter((p) => p.status === 'active');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>
            Office Workstation Management
          </h1>
          <p className="text-xs mt-1 text-slate-500">
            Workstation-locked attendance enforcement. Administrative registration of office hardware desktop terminals.
          </p>
        </div>

        <button
          onClick={() => setIsRegisterOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold text-white shadow-sm transition-transform active:scale-95 cursor-pointer"
          style={{ backgroundColor: 'var(--accent-primary)' }}
        >
          <MonitorCheck className="w-4 h-4" />
          <span>Register THIS Computer as an Office Workstation</span>
        </button>
      </div>

      {/* Current Computer Status Card */}
      <div
        className="p-5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        style={{
          backgroundColor: currentWorkstation ? 'rgba(16, 185, 129, 0.05)' : 'rgba(245, 158, 11, 0.05)',
          borderColor: currentWorkstation ? 'rgba(16, 185, 129, 0.25)' : 'rgba(245, 158, 11, 0.25)'
        }}
      >
        <div className="flex items-center gap-3.5">
          <div
            className={`w-11 h-11 rounded-xl flex items-center justify-center font-bold text-white shadow-sm shrink-0 ${
              currentWorkstation ? 'bg-emerald-600' : 'bg-amber-600'
            }`}
          >
            <Laptop className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm" style={{ color: 'var(--text-primary)' }}>
                {currentWorkstation
                  ? `THIS Computer: ${currentWorkstation.label}`
                  : 'THIS Computer is NOT Registered'}
              </span>
              <span
                className={`font-mono text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  currentWorkstation
                    ? 'bg-emerald-500 text-white'
                    : 'bg-amber-500 text-white'
                }`}
              >
                {currentWorkstation ? 'OFFICE WORKSTATION ACTIVE' : 'UNREGISTERED'}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1 font-mono">
              {currentWorkstation
                ? `Token Hash: ${currentWorkstation.token_hash.slice(0, 16)}... · Assigned to: ${
                    currentWorkstation.assigned_user_name || 'Shared by any authorized staff member'
                  }`
                : 'Attendance can only be marked from authorized office computers. Click "Register THIS Computer" above to authorize.'}
            </p>
          </div>
        </div>

        {currentWorkstation && (
          <div className="text-left sm:text-right font-mono text-xs text-slate-400">
            Registered: {formatDateTime(currentWorkstation.registered_at)}
          </div>
        )}
      </div>

      {/* Workstations Ledger Table */}
      <div
        className="rounded-2xl border overflow-hidden"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)'
        }}
      >
        <div className="px-6 py-4 border-b flex items-center justify-between" style={{ borderColor: 'var(--border-subtle)' }}>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            <h2 className="text-sm font-semibold tracking-tight" style={{ color: 'var(--text-primary)' }}>
              Authorized Office Desktop Registry ({workstations.length})
            </h2>
          </div>
          <span className="text-xs text-slate-400 font-mono">
            IP verification disabled · SHA-256 Hardware Token Enforced
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead
              className="border-b text-slate-400 font-medium"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-subtle)'
              }}
            >
              <tr>
                <th className="py-3 px-6">Terminal Label</th>
                <th className="py-3 px-6 font-mono">Token Hash (SHA-256)</th>
                <th className="py-3 px-6">Authorized Employee</th>
                <th className="py-3 px-6 font-mono">Registered At</th>
                <th className="py-3 px-6">Status</th>
                <th className="py-3 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
              {workstations.map((ws) => (
                <tr
                  key={ws.id}
                  className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <td className="py-3.5 px-6 font-semibold" style={{ color: 'var(--text-primary)' }}>
                    <div className="flex items-center gap-2">
                      <Laptop className="w-4 h-4 text-sky-500 shrink-0" />
                      <span>{ws.label}</span>
                    </div>
                  </td>
                  <td className="py-3.5 px-6 font-mono text-slate-400 text-[11px]">
                    {ws.token_hash.slice(0, 18)}...
                  </td>
                  <td className="py-3.5 px-6">
                    {ws.assigned_user_id ? (
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        {ws.assigned_user_name || 'Dedicated Employee'}
                      </span>
                    ) : (
                      <span className="text-slate-500 italic">
                        Shared by any authorized employee
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-6 font-mono text-slate-500">
                    {formatDateTime(ws.registered_at)}
                  </td>
                  <td className="py-3.5 px-6">
                    <span
                      className={`inline-flex items-center gap-1.5 font-medium ${
                        ws.status === 'active'
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          ws.status === 'active' ? 'bg-emerald-500' : 'bg-rose-500'
                        }`}
                      />
                      <span className="capitalize font-semibold">{ws.status}</span>
                    </span>
                  </td>
                  <td className="py-3.5 px-6 text-right">
                    {ws.status === 'active' ? (
                      <button
                        onClick={() => revokeWorkstation(ws.id)}
                        className="px-2.5 py-1 rounded-lg border text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 font-semibold transition-colors text-xs"
                        style={{ borderColor: 'var(--border-subtle)' }}
                      >
                        Revoke Access
                      </button>
                    ) : (
                      <button
                        onClick={() => reactivateWorkstation(ws.id)}
                        className="px-2.5 py-1 rounded-lg border text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 font-semibold transition-colors text-xs"
                        style={{ borderColor: 'var(--border-subtle)' }}
                      >
                        Re-activate
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Registration Modal */}
      <Modal
        isOpen={isRegisterOpen}
        onClose={() => setIsRegisterOpen(false)}
        title="Register THIS Computer as an Office Workstation"
        subtitle="Generates an immutable cryptographic token saved to hardware browser storage"
        maxWidth="lg"
      >
        <form onSubmit={handleRegister} className="space-y-4 text-xs">
          <div className="p-3.5 rounded-xl border bg-sky-50/50 dark:bg-sky-950/20 border-sky-200 dark:border-sky-900 text-sky-800 dark:text-sky-200 text-xs flex items-start gap-2.5">
            <MonitorCheck className="w-5 h-5 text-sky-600 shrink-0 mt-0.5" />
            <div className="leading-relaxed text-[11px]">
              Clicking register will generate a secure hardware device token using <code className="font-mono">crypto.randomUUID()</code> and save it in this browser's <code className="font-mono">localStorage</code> and <code className="font-mono">IndexedDB</code>. The token is never exposed to employees; only its SHA-256 hash is transmitted to the server.
            </div>
          </div>

          {errorMessage && (
            <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs">
              {errorMessage}
            </div>
          )}

          <div>
            <label className="block font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>
              Workstation Desktop Label *
            </label>
            <input
              type="text"
              placeholder="e.g. Office Bay 3 - Desk 4 (Dell OptiPlex)"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              required
              className="w-full px-3 py-2 rounded-xl border outline-none font-medium"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)'
              }}
            />
          </div>

          <div>
            <label className="block font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>
              Assign to Specific Employee (Optional)
            </label>
            <select
              value={assignedUserId}
              onChange={(e) => setAssignedUserId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border outline-none font-medium"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)'
              }}
            >
              <option value="">Shared Terminal (Any Authorized Employee May Use It)</option>
              {activeEmployees.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  Dedicated: {emp.full_name} ({emp.employee_code} - {emp.department})
                </option>
              ))}
            </select>
            <p className="text-[10px] text-slate-400 mt-1">
              If left as shared, any employee who logs in on this physical PC can record their attendance.
            </p>
          </div>

          <div className="pt-3 border-t flex justify-end gap-3" style={{ borderColor: 'var(--border-subtle)' }}>
            <button
              type="button"
              onClick={() => setIsRegisterOpen(false)}
              className="px-4 py-2 rounded-xl border text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 rounded-xl text-xs font-semibold text-white shadow-sm flex items-center gap-2 cursor-pointer transition-transform active:scale-95 disabled:opacity-50"
              style={{ backgroundColor: 'var(--accent-primary)' }}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{isSubmitting ? 'Registering...' : 'Authorize THIS Computer'}</span>
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

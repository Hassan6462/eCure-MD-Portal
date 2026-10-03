import React, { useState } from 'react';
import { useOperations } from '../../context/OperationsContext';
import { useAuth } from '../../context/AuthContext';
import { formatDate, formatCurrency } from '../../lib/formatters';
import { leaveRequestSchema } from '../../lib/validations';
import { LeaveRequest } from '../../types';
import {
  Calendar,
  Plus,
  CheckCircle2,
  XCircle,
  Clock,
  AlertCircle,
  FileText
} from 'lucide-react';
import { Modal } from '../common/Modal';

export const LeavesView: React.FC = () => {
  const { leaveRequests, submitLeaveRequest, decideLeaveRequest, settings } = useOperations();
  const { user, role } = useAuth();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [reason, setReason] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const myLeaves = leaveRequests.filter((l) => l.user_id === user?.id);
  const displayLeaves = role === 'employee' ? myLeaves : leaveRequests;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const validation = leaveRequestSchema.safeParse({ fromDate, toDate, reason });
    if (!validation.success) {
      setErrorMsg(validation.error.issues[0]?.message || 'Invalid input');
      return;
    }

    await submitLeaveRequest(fromDate, toDate, reason);
    setFromDate('');
    setToDate('');
    setReason('');
    setIsModalOpen(false);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'approved':
        return (
          <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-600 dark:text-emerald-400">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <span>Approved</span>
          </span>
        );
      case 'rejected':
        return (
          <span className="inline-flex items-center gap-1.5 font-semibold text-rose-600 dark:text-rose-400">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
            <span>Rejected</span>
          </span>
        );
      case 'pending':
      default:
        return (
          <span className="inline-flex items-center gap-1.5 font-semibold text-amber-600 dark:text-amber-400">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
            <span>Pending Review</span>
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>
            Leave Requests & Quota Management
          </h1>
          <p className="text-xs mt-1 text-slate-500">
            Company policy allows <strong className="text-slate-800 dark:text-slate-200">{settings.leaves_per_month} paid leave days</strong> per month. Unapproved excess leaves incur a {formatCurrency(settings.leave_deduction_per_day)}/day deduction.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold text-white shadow-sm transition-transform active:scale-95 cursor-pointer"
          style={{ backgroundColor: 'var(--accent-primary)' }}
        >
          <Plus className="w-4 h-4" />
          <span>Submit Leave Request</span>
        </button>
      </div>

      {/* Leave Ledger */}
      <div
        className="rounded-2xl border overflow-hidden"
        style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
      >
        <div className="px-6 py-4 border-b flex items-center justify-between" style={{ borderColor: 'var(--border-subtle)' }}>
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-sky-500" />
            <h2 className="text-sm font-semibold tracking-tight" style={{ color: 'var(--text-primary)' }}>
              {role === 'employee' ? 'My Leave Applications' : 'All Employee Leave Applications'} ({displayLeaves.length})
            </h2>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead
              className="border-b text-slate-400 font-medium"
              style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
            >
              <tr>
                <th className="py-3 px-6">Staff Member</th>
                <th className="py-3 px-6 font-mono">Date Range</th>
                <th className="py-3 px-6">Reason</th>
                <th className="py-3 px-6">Status</th>
                <th className="py-3 px-6">Decided By</th>
                {role !== 'employee' && <th className="py-3 px-6 text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
              {displayLeaves.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">
                    No leave requests on file.
                  </td>
                </tr>
              ) : (
                displayLeaves.map((req) => (
                  <tr key={req.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="py-3.5 px-6 font-semibold" style={{ color: 'var(--text-primary)' }}>
                      <div>{req.user_name || user?.full_name}</div>
                      <div className="text-[11px] text-slate-400 font-mono">{req.employee_code || user?.employee_code}</div>
                    </td>
                    <td className="py-3.5 px-6 font-mono text-slate-700 dark:text-slate-300 font-medium">
                      {formatDate(req.from_date)} – {formatDate(req.to_date)}
                    </td>
                    <td className="py-3.5 px-6 text-slate-600 dark:text-slate-400 max-w-sm">
                      {req.reason}
                    </td>
                    <td className="py-3.5 px-6">
                      {getStatusBadge(req.status)}
                    </td>
                    <td className="py-3.5 px-6 text-slate-500 font-mono text-xs">
                      {req.decided_by_name || 'Pending'}
                    </td>
                    {role !== 'employee' && (
                      <td className="py-3.5 px-6 text-right">
                        {req.status === 'pending' ? (
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => decideLeaveRequest(req.id, 'approved')}
                              className="px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 font-semibold border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100 transition-colors"
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => decideLeaveRequest(req.id, 'rejected')}
                              className="px-2.5 py-1 rounded-lg bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 font-semibold border border-rose-200 dark:border-rose-900 hover:bg-rose-100 transition-colors"
                            >
                              Reject
                            </button>
                          </div>
                        ) : (
                          <span className="text-slate-400 italic text-xs">Resolved</span>
                        )}
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Submit Leave Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Submit Leave Request"
        subtitle="Requires manager review and compliance approval"
        maxWidth="md"
      >
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          {errorMsg && (
            <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs">
              {errorMsg}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>
                Start Date *
              </label>
              <input
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                required
                className="w-full px-3 py-2 rounded-xl border outline-none font-mono"
                style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
              />
            </div>

            <div>
              <label className="block font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>
                End Date *
              </label>
              <input
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                required
                className="w-full px-3 py-2 rounded-xl border outline-none font-mono"
                style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>
              Reason for Absence *
            </label>
            <textarea
              rows={3}
              placeholder="e.g. Attending annual clinical coding symposium; scheduled medical procedure."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              required
              className="w-full p-3 rounded-xl border outline-none text-xs"
              style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
            />
          </div>

          <div className="pt-3 border-t flex justify-end gap-3" style={{ borderColor: 'var(--border-subtle)' }}>
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 rounded-xl border text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl text-xs font-semibold text-white shadow-sm cursor-pointer"
              style={{ backgroundColor: 'var(--accent-primary)' }}
            >
              Submit Application
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

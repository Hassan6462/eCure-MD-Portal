import React, { useState } from 'react';
import { useOperations } from '../../context/OperationsContext';
import { useAuth } from '../../context/AuthContext';
import { formatCurrency, formatDateTime } from '../../lib/formatters';
import {
  FileText,
  Upload,
  Calendar,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Download,
  DollarSign
} from 'lucide-react';
import { Modal } from '../common/Modal';

export const MonthlyReportsView: React.FC = () => {
  const { monthlyReports, submitMonthlyReport, settings } = useOperations();
  const { user, role, allProfiles } = useAuth();

  const [isSubmitOpen, setIsSubmitOpen] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState('2026-09');
  const [income, setIncome] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [notes, setNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isUploading, setIsUploading] = useState(false);

  const activeEmployees = allProfiles.filter((p) => p.role === 'employee' && p.status === 'active');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    if (selected.size > 2 * 1024 * 1024) {
      setErrorMsg('File exceeds 2 MB limit. Please compress or select a smaller report.');
      return;
    }
    setFile(selected);
    setErrorMsg('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      setErrorMsg('Please select a report document (.xlsx, .pdf, or .csv).');
      return;
    }
    if (!income || Number(income) <= 0) {
      setErrorMsg('Please enter valid total billed revenue.');
      return;
    }

    setIsUploading(true);
    await submitMonthlyReport(selectedMonth, Number(income), file, notes);
    setIsUploading(false);
    setFile(null);
    setIncome('');
    setNotes('');
    setIsSubmitOpen(false);
  };

  const currentMonthStr = selectedMonth;
  const monthSubmissions = monthlyReports.filter((r) => r.month === currentMonthStr);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>
            Monthly Billed Revenue Reports
          </h1>
          <p className="text-xs mt-1 text-slate-500">
            Reconciliation reports open from the 1st of each month. Submission deadline: <strong className="text-slate-800 dark:text-slate-200">Day {settings.report_deadline_day}</strong> of each month.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
            <Calendar className="w-4 h-4 text-slate-400" />
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="bg-transparent outline-none font-mono font-semibold"
            >
              <option value="2026-10">October 2026</option>
              <option value="2026-09">September 2026</option>
              <option value="2026-08">August 2026</option>
            </select>
          </div>

          <button
            onClick={() => setIsSubmitOpen(true)}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold text-white shadow-sm cursor-pointer transition-transform active:scale-95"
            style={{ backgroundColor: 'var(--accent-primary)' }}
          >
            <Upload className="w-4 h-4" />
            <span>Upload Monthly Reconciliation</span>
          </button>
        </div>
      </div>

      {/* Admin Roster of Submissions */}
      <div
        className="rounded-2xl border overflow-hidden"
        style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
      >
        <div className="px-6 py-4 border-b flex items-center justify-between" style={{ borderColor: 'var(--border-subtle)' }}>
          <h2 className="text-sm font-semibold tracking-tight" style={{ color: 'var(--text-primary)' }}>
            Staff Reconciliation Status ({selectedMonth})
          </h2>
          <span className="text-xs font-mono text-slate-400">
            {monthSubmissions.length} of {activeEmployees.length} Submitted
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead
              className="border-b text-slate-400 font-medium font-mono"
              style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
            >
              <tr>
                <th className="py-3 px-6">Billing Specialist</th>
                <th className="py-3 px-6 font-mono">Employee Code</th>
                <th className="py-3 px-6">Status</th>
                <th className="py-3 px-6 text-right font-mono">Billed Collections</th>
                <th className="py-3 px-6 font-mono">Submitted At</th>
                <th className="py-3 px-6 text-right">Report Document</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
              {activeEmployees.map((emp) => {
                const sub = monthSubmissions.find((r) => r.user_id === emp.id);
                return (
                  <tr key={emp.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="py-3.5 px-6 font-semibold" style={{ color: 'var(--text-primary)' }}>
                      {emp.full_name}
                    </td>
                    <td className="py-3.5 px-6 font-mono text-sky-600 dark:text-sky-400 font-bold">
                      {emp.employee_code}
                    </td>
                    <td className="py-3.5 px-6">
                      {sub ? (
                        sub.is_late ? (
                          <span className="inline-flex items-center gap-1.5 text-amber-600 font-semibold font-mono">
                            <AlertTriangle className="w-3.5 h-3.5" />
                            <span>Submitted Late</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-emerald-600 font-semibold font-mono">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>On-Time</span>
                          </span>
                        )
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-slate-400 font-mono italic">
                          <Clock className="w-3.5 h-3.5" />
                          <span>Pending Submission</span>
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-6 text-right font-mono font-bold" style={{ color: 'var(--text-primary)' }}>
                      {sub ? formatCurrency(sub.total_income) : '—'}
                    </td>
                    <td className="py-3.5 px-6 font-mono text-slate-400">
                      {sub ? formatDateTime(sub.submitted_at) : '—'}
                    </td>
                    <td className="py-3.5 px-6 text-right">
                      {sub ? (
                        <a
                          href="#"
                          onClick={(e) => { e.preventDefault(); alert(`Downloading encrypted file: ${sub.file_name || 'report.xlsx'}`); }}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-sky-600 dark:text-sky-400 hover:bg-sky-50 dark:hover:bg-sky-950/40 font-semibold transition-colors text-xs"
                          style={{ borderColor: 'var(--border-subtle)' }}
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>{sub.file_name || 'Download'}</span>
                        </a>
                      ) : (
                        <span className="text-slate-400 text-xs">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Upload Report Modal */}
      <Modal
        isOpen={isSubmitOpen}
        onClose={() => setIsSubmitOpen(false)}
        title="Upload Monthly Billed Revenue Report"
        subtitle="Private storage bucket upload with automated deadline check"
        maxWidth="md"
      >
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          {errorMsg && (
            <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs">
              {errorMsg}
            </div>
          )}

          <div>
            <label className="block font-semibold mb-1">Reconciliation Month *</label>
            <input
              type="text"
              value={selectedMonth}
              disabled
              className="w-full px-3 py-2 rounded-xl border outline-none font-mono bg-slate-100 dark:bg-slate-800 text-slate-500"
              style={{ borderColor: 'var(--border-subtle)' }}
            />
          </div>

          <div>
            <label className="block font-semibold mb-1">Total Verified Billed Income ($ USD) *</label>
            <input
              type="number"
              step="100"
              min="0"
              placeholder="e.g. 148500.00"
              value={income}
              onChange={(e) => setIncome(e.target.value)}
              required
              className="w-full px-3 py-2 rounded-xl border outline-none font-mono"
              style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
            />
          </div>

          <div>
            <label className="block font-semibold mb-1">Upload Report Spreadsheet / PDF (Max 2 MB) *</label>
            <div
              className="p-4 rounded-xl border border-dashed flex flex-col items-center justify-center text-center cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <Upload className="w-6 h-6 text-slate-400 mb-2" />
              <label className="cursor-pointer">
                <span className="text-sky-600 dark:text-sky-400 font-semibold hover:underline">Choose a file</span>
                <span className="text-slate-400"> (PDF, XLSX, CSV, PNG, JPG)</span>
                <input
                  type="file"
                  accept=".pdf,.xlsx,.csv,.png,.jpg,.jpeg"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
              {file && (
                <p className="mt-2 text-xs font-mono font-bold text-emerald-600">
                  Selected: {file.name} ({(file.size / 1024).toFixed(0)} KB)
                </p>
              )}
            </div>
          </div>

          <div>
            <label className="block font-semibold mb-1">Reconciliation Summary Notes</label>
            <textarea
              rows={2}
              placeholder="e.g. Cleared backlogged cardiology appeals with Mutual of Omaha."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full p-3 rounded-xl border outline-none text-xs"
              style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
            />
          </div>

          <div className="pt-3 border-t flex justify-end gap-3" style={{ borderColor: 'var(--border-subtle)' }}>
            <button
              type="button"
              onClick={() => setIsSubmitOpen(false)}
              className="px-4 py-2 rounded-xl border text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isUploading}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-white shadow-sm cursor-pointer disabled:opacity-50"
              style={{ backgroundColor: 'var(--accent-primary)' }}
            >
              {isUploading ? 'Uploading...' : 'Submit Reconciliation'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

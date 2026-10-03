import React, { useState } from 'react';
import { useOperations } from '../../context/OperationsContext';
import { useAuth } from '../../context/AuthContext';
import { formatDate, formatDateTime } from '../../lib/formatters';
import { Attendance, AttendanceStatus, AttendanceAttempt } from '../../types';
import {
  Calendar,
  Search,
  Filter,
  Download,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Edit2
} from 'lucide-react';
import { Modal } from '../common/Modal';

export const AttendanceAdminView: React.FC = () => {
  const {
    attendanceRecords,
    attendanceAttempts,
    overrideAttendance,
    settings
  } = useOperations();
  const { allProfiles } = useAuth();

  const [activeTab, setActiveTab] = useState<'roster' | 'attempts'>('roster');
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().slice(0, 10));
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Override Modal state
  const [overrideRecord, setOverrideRecord] = useState<Attendance | null>(null);
  const [newStatus, setNewStatus] = useState<AttendanceStatus>('present');
  const [overrideReason, setOverrideReason] = useState<string>('');

  // Filtered records
  const filteredRecords = attendanceRecords.filter((rec) => {
    if (selectedDate && rec.date !== selectedDate) return false;
    if (statusFilter !== 'all' && rec.status !== statusFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = (rec.user_name || '').toLowerCase().includes(q);
      const matchCode = (rec.employee_code || '').toLowerCase().includes(q);
      if (!matchName && !matchCode) return false;
    }
    return true;
  });

  const handleOpenOverride = (rec: Attendance) => {
    setOverrideRecord(rec);
    setNewStatus(rec.status);
    setOverrideReason('');
  };

  const handleSaveOverride = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!overrideRecord || !overrideReason.trim()) return;

    await overrideAttendance(overrideRecord.id, newStatus, overrideReason.trim());
    setOverrideRecord(null);
  };

  const handleExportCSV = () => {
    const headers = ['Date,Employee Name,Employee Code,Check In Time,Status,Late Minutes,Workstation,Override Reason'];
    const rows = filteredRecords.map((r) =>
      `"${r.date}","${r.user_name || ''}","${r.employee_code || ''}","${r.check_in_at}","${r.status}","${r.late_minutes}","${r.workstation_label || ''}","${r.override_reason || ''}"`
    );
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers, ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `eCure_Attendance_${selectedDate}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Today metrics
  const todayRecs = attendanceRecords.filter((a) => a.date === selectedDate);
  const presentCount = todayRecs.filter((a) => a.status === 'present').length;
  const lateCount = todayRecs.filter((a) => a.status === 'late').length;
  const halfDayCount = todayRecs.filter((a) => a.status === 'half_day').length;
  const absentCount = todayRecs.filter((a) => a.status === 'absent').length;

  return (
    <div className="space-y-6">
      {/* Header & Export */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>
            Enterprise Attendance Administration
          </h1>
          <p className="text-xs mt-1 text-slate-500">
            Workstation attendance verification, punctuality tracking, and compliance override management.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)'
            }}
          >
            <Download className="w-3.5 h-3.5 text-slate-400" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* KPI Cards for Selected Date */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl border" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
          <span className="text-xs font-semibold text-slate-400 block">On-Time Present</span>
          <span className="text-2xl font-bold font-mono text-emerald-600 dark:text-emerald-400 mt-1 block">
            {presentCount}
          </span>
        </div>

        <div className="p-4 rounded-2xl border" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
          <span className="text-xs font-semibold text-slate-400 block">Late Arrivals</span>
          <span className="text-2xl font-bold font-mono text-amber-600 dark:text-amber-400 mt-1 block">
            {lateCount}
          </span>
        </div>

        <div className="p-4 rounded-2xl border" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
          <span className="text-xs font-semibold text-slate-400 block">Half Days</span>
          <span className="text-2xl font-bold font-mono text-purple-600 dark:text-purple-400 mt-1 block">
            {halfDayCount}
          </span>
        </div>

        <div className="p-4 rounded-2xl border" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
          <span className="text-xs font-semibold text-slate-400 block">Absents</span>
          <span className="text-2xl font-bold font-mono text-rose-600 dark:text-rose-400 mt-1 block">
            {absentCount}
          </span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b pb-2" style={{ borderColor: 'var(--border-subtle)' }}>
        <button
          onClick={() => setActiveTab('roster')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
            activeTab === 'roster'
              ? 'bg-sky-500 text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          Attendance Daily Ledger ({filteredRecords.length})
        </button>

        <button
          onClick={() => setActiveTab('attempts')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 ${
            activeTab === 'attempts'
              ? 'bg-rose-500 text-white shadow-xs'
              : 'text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40'
          }`}
        >
          <AlertTriangle className="w-3.5 h-3.5" />
          <span>Failed Attempts & Rejections ({attendanceAttempts.length})</span>
        </button>
      </div>

      {activeTab === 'roster' && (
        <div className="space-y-4">
          {/* Filter Bar */}
          <div
            className="p-4 rounded-2xl border grid grid-cols-1 sm:grid-cols-12 gap-3 items-center text-xs"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
          >
            <div className="sm:col-span-3">
              <label className="block text-[11px] font-semibold text-slate-400 mb-1 font-mono">Date</label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border outline-none font-mono"
                style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
              />
            </div>

            <div className="sm:col-span-3">
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">Status Filter</label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border outline-none"
                style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
              >
                <option value="all">All Statuses</option>
                <option value="present">Present (On-Time)</option>
                <option value="late">Late Arrival</option>
                <option value="half_day">Half Day</option>
                <option value="absent">Absent</option>
                <option value="leave">Approved Leave</option>
              </select>
            </div>

            <div className="sm:col-span-6">
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">Search Staff</label>
              <div
                className="flex items-center rounded-xl border px-3 py-2"
                style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
              >
                <Search className="w-4 h-4 text-slate-400 mr-2 shrink-0" />
                <input
                  type="text"
                  placeholder="Search by staff name or employee code (e.g. EC-108)..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-transparent outline-none"
                />
              </div>
            </div>
          </div>

          {/* Table */}
          <div
            className="rounded-2xl border overflow-hidden"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead
                  className="border-b text-slate-400 font-medium"
                  style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
                >
                  <tr>
                    <th className="py-3 px-6">Employee</th>
                    <th className="py-3 px-6 font-mono">Code</th>
                    <th className="py-3 px-6 font-mono">Date</th>
                    <th className="py-3 px-6 font-mono">Check-In Time</th>
                    <th className="py-3 px-6">Status</th>
                    <th className="py-3 px-6">Terminal</th>
                    <th className="py-3 px-6">Compliance Override</th>
                    <th className="py-3 px-6 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                  {filteredRecords.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-8 text-center text-slate-400">
                        No attendance records found for {selectedDate}.
                      </td>
                    </tr>
                  ) : (
                    filteredRecords.map((r) => (
                      <tr key={r.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                        <td className="py-3.5 px-6 font-semibold" style={{ color: 'var(--text-primary)' }}>
                          {r.user_name || 'Staff Member'}
                        </td>
                        <td className="py-3.5 px-6 font-mono text-sky-600 dark:text-sky-400 font-bold">
                          {r.employee_code || 'EC-???'}
                        </td>
                        <td className="py-3.5 px-6 font-mono text-slate-500">
                          {r.date}
                        </td>
                        <td className="py-3.5 px-6 font-mono text-slate-500">
                          {new Date(r.check_in_at).toLocaleTimeString()}
                        </td>
                        <td className="py-3.5 px-6">
                          <span className="font-semibold capitalize text-xs">
                            {r.status} {r.late_minutes > 0 ? `(+${r.late_minutes}m)` : ''}
                          </span>
                        </td>
                        <td className="py-3.5 px-6 text-slate-500">
                          {r.workstation_label || 'Office Terminal'}
                        </td>
                        <td className="py-3.5 px-6 text-xs">
                          {r.admin_override ? (
                            <span className="text-amber-600 font-semibold">Overridden: {r.override_reason}</span>
                          ) : (
                            <span className="text-slate-400">Standard</span>
                          )}
                        </td>
                        <td className="py-3.5 px-6 text-right">
                          <button
                            onClick={() => handleOpenOverride(r)}
                            className="px-2.5 py-1 rounded-lg border text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors font-medium flex items-center gap-1.5 ml-auto"
                            style={{ borderColor: 'var(--border-subtle)' }}
                          >
                            <Edit2 className="w-3.5 h-3.5 text-slate-400" />
                            <span>Override</span>
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Attempts Tab */}
      {activeTab === 'attempts' && (
        <div
          className="rounded-2xl border overflow-hidden"
          style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
        >
          <div className="px-6 py-4 border-b flex items-center justify-between" style={{ borderColor: 'var(--border-subtle)' }}>
            <div>
              <h2 className="text-sm font-semibold tracking-tight" style={{ color: 'var(--text-primary)' }}>
                Immutable Check-in Attempts & Rejection Log
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Audit trail of mobile device blocks, invalid workstation tokens, and duplicate attempts.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead
                className="border-b text-slate-400 font-medium"
                style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
              >
                <tr>
                  <th className="py-3 px-6 font-mono">Attempt Timestamp</th>
                  <th className="py-3 px-6">Employee</th>
                  <th className="py-3 px-6 font-mono">IP Address</th>
                  <th className="py-3 px-6">Outcome</th>
                  <th className="py-3 px-6">Failure Reason / Security Rule</th>
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                {attendanceAttempts.map((att) => (
                  <tr key={att.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="py-3.5 px-6 font-mono text-slate-500">
                      {formatDateTime(att.attempted_at)}
                    </td>
                    <td className="py-3.5 px-6 font-semibold" style={{ color: 'var(--text-primary)' }}>
                      {att.user_name || 'Anonymous User'}
                    </td>
                    <td className="py-3.5 px-6 font-mono text-slate-400">
                      {att.ip || 'Local/Internal'}
                    </td>
                    <td className="py-3.5 px-6">
                      <span
                        className={`inline-flex items-center gap-1.5 font-bold font-mono text-[11px] ${
                          att.success ? 'text-emerald-600' : 'text-rose-600'
                        }`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${att.success ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                        <span>{att.success ? 'SUCCESS' : 'REJECTED'}</span>
                      </span>
                    </td>
                    <td className="py-3.5 px-6 text-slate-600 dark:text-slate-300">
                      {att.failure_reason || 'Workstation verified; successful punch recorded.'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Manual Override Modal */}
      <Modal
        isOpen={!!overrideRecord}
        onClose={() => setOverrideRecord(null)}
        title="Administrative Attendance Override"
        subtitle={`Employee: ${overrideRecord?.user_name} (${overrideRecord?.employee_code}) · Date: ${overrideRecord?.date}`}
        maxWidth="md"
      >
        <form onSubmit={handleSaveOverride} className="space-y-4 text-xs">
          <div className="p-3.5 rounded-xl border bg-amber-50/50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-900 text-amber-800 dark:text-amber-200 flex items-start gap-2.5">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="leading-relaxed text-[11px]">
              Compliance Policy: Manual overrides bypass hardware workstation checks. An explicit justification is mandatory and will be permanently recorded in the HIPAA security audit log.
            </div>
          </div>

          <div>
            <label className="block font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>
              Adjusted Attendance Status *
            </label>
            <select
              value={newStatus}
              onChange={(e) => setNewStatus(e.target.value as AttendanceStatus)}
              className="w-full px-3 py-2 rounded-xl border outline-none font-medium"
              style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
            >
              <option value="present">Present (On-Time)</option>
              <option value="late">Late Arrival</option>
              <option value="half_day">Half Day (0.5 Day Deduction)</option>
              <option value="absent">Absent</option>
              <option value="leave">Approved Leave</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>
              Mandatory Compliance Justification *
            </label>
            <textarea
              rows={3}
              placeholder="e.g. Approved emergency clinic coverage at offsite hospital; verbal manager clearance."
              value={overrideReason}
              onChange={(e) => setOverrideReason(e.target.value)}
              required
              className="w-full p-3 rounded-xl border outline-none text-xs"
              style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
            />
          </div>

          <div className="pt-3 border-t flex justify-end gap-3" style={{ borderColor: 'var(--border-subtle)' }}>
            <button
              type="button"
              onClick={() => setOverrideRecord(null)}
              className="px-4 py-2 rounded-xl border text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl text-xs font-semibold text-white shadow-sm cursor-pointer"
              style={{ backgroundColor: 'var(--accent-primary)' }}
            >
              Confirm Override & Log Audit
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

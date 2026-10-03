import React from 'react';
import {
  CalendarCheck,
  Clock,
  DollarSign,
  FileSpreadsheet,
  Building2,
  Users,
  Crown,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  ShieldCheck,
  Megaphone,
  MessageSquare,
  Sparkles,
  ExternalLink,
  Laptop
} from 'lucide-react';
import { useOperations } from '../../context/OperationsContext';
import { useAuth } from '../../context/AuthContext';
import { formatCurrency, formatDate, formatDateTime } from '../../lib/formatters';

interface EmployeeDashboardProps {
  onNavigate: (tab: string) => void;
}

export const EmployeeDashboard: React.FC<EmployeeDashboardProps> = ({ onNavigate }) => {
  const {
    todayAttendance,
    screenTimeToday,
    settings,
    payrollRecords,
    teams,
    practices,
    monthlyReports,
    announcements,
    currentWorkstation
  } = useOperations();
  const { user, allProfiles } = useAuth();

  // Find user's latest payroll record
  const myPayrolls = payrollRecords.filter((p) => p.user_id === user?.id);
  const latestPayroll = myPayrolls[0];

  // Find user's team
  const myTeam = teams.find((t) => (t.member_ids || []).includes(user?.id || ''));
  const teamLead = myTeam ? allProfiles.find((p) => p.id === myTeam.lead_id) : null;
  const myPractices = practices.filter((p) => myTeam?.assigned_practice_ids?.includes(p.id));

  // Find user's latest monthly report
  const myReports = monthlyReports.filter((r) => r.user_id === user?.id);
  const currentMonth = new Date().toISOString().slice(0, 7);
  const latestReport = myReports.find((r) => r.month === '2026-09') || myReports[0];

  // Screen time computation
  const activeSeconds = screenTimeToday?.active_seconds || 0;
  const activeMinutes = Math.floor(activeSeconds / 60);
  const targetMinutes = settings.min_daily_screen_minutes || 360;
  const progressPct = Math.min(100, Math.round((activeMinutes / targetMinutes) * 100));

  const isSalarySent = latestPayroll?.payment_status === 'sent';

  return (
    <div className="space-y-6">
      {/* Top Welcome Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl md:text-2xl font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>
              Medical Billing Specialist Workspace
            </h1>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-sky-50 dark:bg-sky-950/40 text-sky-600 dark:text-sky-400 font-semibold border border-sky-200 dark:border-sky-800">
              {user?.employee_code || 'BILLER'}
            </span>
          </div>
          <p className="text-xs mt-1 text-slate-500">
            Welcome back, {user?.full_name}. Here is your operations status, team allocation, and remuneration overview.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onNavigate('attendance_employee')}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-white shadow-sm transition-transform active:scale-95 cursor-pointer"
            style={{ backgroundColor: 'var(--accent-primary)' }}
          >
            <CalendarCheck className="w-4 h-4" />
            <span>Mark Attendance</span>
          </button>
        </div>
      </div>

      {/* SALARY SENT PROMINENT BANNER (WHEN ADMIN HAS DISBURSED SALARY) */}
      {isSalarySent ? (
        <div
          className="p-5 rounded-2xl border flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm"
          style={{
            backgroundColor: 'rgba(16, 185, 129, 0.08)',
            borderColor: 'rgba(16, 185, 129, 0.3)'
          }}
        >
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500 text-white flex items-center justify-center shrink-0 shadow-md shadow-emerald-500/20">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-emerald-800 dark:text-emerald-200">
                  Salary Has Been Sent by Admin
                </span>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-600 text-white">
                  DISBURSED
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                Your <strong className="font-semibold text-slate-900 dark:text-slate-100">{latestPayroll?.month}</strong> net remuneration of{' '}
                <strong className="font-bold text-emerald-700 dark:text-emerald-300 text-sm">
                  {formatCurrency(latestPayroll?.net)}
                </strong>{' '}
                was finalized and sent via {latestPayroll?.payment_method || 'Direct Deposit'}.
              </p>
              <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono text-slate-500 mt-1.5">
                <span>Ref: <strong className="text-slate-700 dark:text-slate-200">{latestPayroll?.transaction_reference || 'ACH-2026-90412'}</strong></span>
                <span>•</span>
                <span>Disbursed: {formatDateTime(latestPayroll?.disbursed_at || latestPayroll?.generated_at)}</span>
                {latestPayroll?.disbursed_by_name && (
                  <>
                    <span>•</span>
                    <span>By: {latestPayroll.disbursed_by_name}</span>
                  </>
                )}
              </div>
            </div>
          </div>

          <button
            onClick={() => onNavigate('payroll')}
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center gap-1.5 shrink-0 shadow-xs cursor-pointer transition-colors"
          >
            <DollarSign className="w-3.5 h-3.5" />
            <span>View Salary Paystub</span>
          </button>
        </div>
      ) : (
        <div
          className="p-4 rounded-2xl border flex items-center justify-between gap-4"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)'
          }}
        >
          <div className="flex items-center gap-3">
            <DollarSign className="w-5 h-5 text-amber-500 shrink-0" />
            <div>
              <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                Monthly Payroll Status: Pending Admin Disbursement
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Finalized salary slips are released by administration following attendance and revenue report reconciliation.
              </p>
            </div>
          </div>

          <button
            onClick={() => onNavigate('payroll')}
            className="text-xs font-semibold text-sky-600 dark:text-sky-400 hover:underline flex items-center gap-1 cursor-pointer shrink-0"
          >
            <span>View Historical Slips</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Primary 3-Column Highlights */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Card 1: Today's Workstation Attendance */}
        <div
          className="p-5 rounded-2xl border flex flex-col justify-between shadow-xs"
          style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
        >
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-medium text-slate-400">Office Attendance</span>
              <CalendarCheck className="w-4 h-4 text-sky-500" />
            </div>

            {todayAttendance ? (
              <div>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-xl font-bold font-mono capitalize" style={{ color: 'var(--text-primary)' }}>
                    {todayAttendance.status}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  Checked in at {new Date(todayAttendance.check_in_at).toLocaleTimeString()}
                </p>
                {todayAttendance.late_minutes > 0 && (
                  <p className="text-[11px] font-mono text-amber-600 dark:text-amber-400 mt-1">
                    Late Arrival: {todayAttendance.late_minutes} minutes
                  </p>
                )}
                <div className="mt-3 p-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-[11px] font-mono text-slate-500">
                  Workstation: {todayAttendance.workstation_label || 'Office Bay Desk'}
                </div>
              </div>
            ) : (
              <div>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                  <span className="text-lg font-bold text-slate-700 dark:text-slate-300">
                    Not Checked In Yet
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  Shift starts at {settings.shift_start} with {settings.grace_minutes} min grace period.
                </p>
                <div className="mt-3">
                  <button
                    onClick={() => onNavigate('attendance_employee')}
                    className="w-full py-2 rounded-xl text-xs font-semibold text-white bg-sky-500 hover:bg-sky-600 transition-colors cursor-pointer"
                  >
                    Check In Now
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="pt-3 mt-3 border-t flex items-center justify-between text-[11px] text-slate-400 font-mono" style={{ borderColor: 'var(--border-subtle)' }}>
            <span>Hardware Token Locked</span>
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
          </div>
        </div>

        {/* Card 2: Active Screen Time Tracker */}
        <div
          className="p-5 rounded-2xl border flex flex-col justify-between shadow-xs"
          style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
        >
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-medium text-slate-400">Today's Active Time</span>
              <Clock className="w-4 h-4 text-emerald-500" />
            </div>

            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold font-mono" style={{ color: 'var(--text-primary)' }}>
                {Math.floor(activeMinutes / 60)}h {activeMinutes % 60}m
              </span>
              <span className="text-xs text-slate-400 font-mono">
                / {Math.floor(targetMinutes / 60)}h Quota
              </span>
            </div>

            <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden mt-3 mb-2">
              <div
                className={`h-full transition-all duration-500 ${
                  progressPct >= 100 ? 'bg-emerald-500' : progressPct > 50 ? 'bg-sky-500' : 'bg-amber-500'
                }`}
                style={{ width: `${progressPct}%` }}
              />
            </div>

            <p className="text-[11px] text-slate-500">
              {progressPct >= 100
                ? 'Daily screen time target achieved. No shortfall deduction.'
                : `${progressPct}% complete. Shortfall penalty: $${settings.screen_shortfall_deduction.toFixed(2)}/day.`}
            </p>
          </div>

          <div className="pt-3 mt-3 border-t flex items-center justify-between text-[11px] text-slate-400 font-mono" style={{ borderColor: 'var(--border-subtle)' }}>
            <span>Heartbeat Active</span>
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
          </div>
        </div>

        {/* Card 3: Monthly Revenue Billing Report */}
        <div
          className="p-5 rounded-2xl border flex flex-col justify-between shadow-xs"
          style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
        >
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-medium text-slate-400">Monthly Revenue Report</span>
              <FileSpreadsheet className="w-4 h-4 text-indigo-500" />
            </div>

            {latestReport ? (
              <div>
                <p className="text-xs text-slate-400 uppercase font-mono">Month: {latestReport.month}</p>
                <p className="text-2xl font-bold font-mono mt-1 text-emerald-600 dark:text-emerald-400">
                  {formatCurrency(latestReport.total_income)}
                </p>
                <p className="text-[11px] text-slate-500 mt-1 truncate">
                  Submitted {formatDate(latestReport.submitted_at)} ({latestReport.file_name || 'report.pdf'})
                </p>
              </div>
            ) : (
              <div>
                <p className="text-base font-bold text-slate-700 dark:text-slate-300">
                  Report Pending
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Upload your monthly billing revenue summary before the {settings.report_deadline_day}th.
                </p>
              </div>
            )}
          </div>

          <div className="pt-3 mt-3 border-t flex items-center justify-between text-xs" style={{ borderColor: 'var(--border-subtle)' }}>
            <button
              onClick={() => onNavigate('reports')}
              className="text-sky-600 dark:text-sky-400 font-semibold hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>Upload / View Reports</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* TEAM & PRACTICE ALLOCATION SECTION */}
      <div
        className="p-6 rounded-2xl border shadow-xs"
        style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div>
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-sky-500" />
              <h2 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>
                My Operational Team & Assigned Practices
              </h2>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Client medical practices, specialized billing software (EHRs), and Team Leadership.
            </p>
          </div>

          {myTeam && (
            <span className="text-xs font-mono font-semibold px-3 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 self-start sm:self-auto">
              {myTeam.department}
            </span>
          )}
        </div>

        {myTeam ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Team Info & Lead */}
            <div className="lg:col-span-4 p-4 rounded-xl border flex flex-col justify-between" style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}>
              <div>
                <p className="font-bold text-sm mb-1" style={{ color: 'var(--text-primary)' }}>
                  {myTeam.name}
                </p>
                <p className="text-xs text-slate-500 leading-relaxed mb-4">
                  {myTeam.description || 'Specialized clinical billing operations unit.'}
                </p>

                {/* Team Lead Badge */}
                <div className="p-3 rounded-xl border bg-amber-50/40 dark:bg-amber-950/20 border-amber-200 dark:border-amber-800 flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-amber-500 text-white flex items-center justify-center shrink-0">
                    <Crown className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[10px] font-mono uppercase font-bold text-amber-600 dark:text-amber-400 block">
                      Designated Team Lead
                    </span>
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      {teamLead?.full_name || 'Assigned Lead'}
                    </span>
                    <span className="text-[10px] font-mono text-slate-400 block">
                      {teamLead?.employee_code} · {teamLead?.email}
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-3 mt-4 border-t text-[11px] text-slate-400 font-mono flex items-center justify-between" style={{ borderColor: 'var(--border-subtle)' }}>
                <span>Team Members: {myTeam.member_ids?.length || 1} billers</span>
                <button
                  onClick={() => onNavigate('messaging')}
                  className="text-sky-600 dark:text-sky-400 font-semibold hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Team Chat</span>
                </button>
              </div>
            </div>

            {/* Assigned Medical Practices */}
            <div className="lg:col-span-8 space-y-3">
              <p className="text-xs font-mono font-semibold uppercase text-slate-400">
                Assigned Medical Practices & EHRs ({myPractices.length})
              </p>

              {myPractices.length === 0 ? (
                <div className="p-6 rounded-xl border border-dashed text-center text-xs text-slate-400" style={{ borderColor: 'var(--border-subtle)' }}>
                  No medical practices currently assigned to this unit. Management will allocate accounts shortly.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {myPractices.map((practice) => (
                    <div
                      key={practice.id}
                      className="p-4 rounded-xl border flex flex-col justify-between shadow-2xs"
                      style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <div className="flex items-center gap-2">
                            <Building2 className="w-4 h-4 text-sky-500 shrink-0" />
                            <h4 className="font-bold text-xs" style={{ color: 'var(--text-primary)' }}>
                              {practice.name}
                            </h4>
                          </div>
                        </div>

                        <span className="text-[11px] text-slate-500 block mb-3">
                          {practice.specialty}
                        </span>

                        <div className="space-y-1 text-[11px]">
                          <div className="flex items-center justify-between">
                            <span className="text-slate-400">EHR System:</span>
                            <span className="font-mono font-semibold text-slate-700 dark:text-slate-200">
                              {practice.ehr_system || 'EDI / AthenaHealth'}
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-slate-400">Contact:</span>
                            <span className="font-medium text-slate-600 dark:text-slate-300">
                              {practice.contact_person}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="pt-2.5 mt-3 border-t flex items-center justify-between text-[10px] font-mono text-slate-400" style={{ borderColor: 'var(--border-subtle)' }}>
                        <span>Avg Vol: {formatCurrency(practice.monthly_volume_avg || 250000)}</span>
                        <span className="text-emerald-600 dark:text-emerald-400 font-semibold">Active Account</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="p-6 rounded-xl border border-dashed text-center text-xs text-slate-400" style={{ borderColor: 'var(--border-subtle)' }}>
            You are not currently assigned to a formal billing team. Contact your practice operations manager for team assignment.
          </div>
        )}
      </div>

      {/* Corporate Bulletins Strip */}
      {announcements.length > 0 && (
        <div
          className="p-5 rounded-2xl border"
          style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Megaphone className="w-4 h-4 text-amber-500" />
              <h3 className="font-bold text-xs uppercase font-mono tracking-wider" style={{ color: 'var(--text-primary)' }}>
                Latest Company Bulletin
              </h3>
            </div>
            <button
              onClick={() => onNavigate('announcements')}
              className="text-xs font-semibold text-sky-600 dark:text-sky-400 hover:underline cursor-pointer"
            >
              All Bulletins ({announcements.length})
            </button>
          </div>

          <div className="p-3.5 rounded-xl border bg-slate-50/50 dark:bg-slate-800/40" style={{ borderColor: 'var(--border-subtle)' }}>
            <div className="flex items-center gap-2 mb-1">
              <span className="font-bold text-xs" style={{ color: 'var(--text-primary)' }}>
                {announcements[0]?.title}
              </span>
              <span className="text-[9px] font-mono uppercase px-1.5 py-0.2 rounded bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 font-bold">
                {announcements[0]?.priority}
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {announcements[0]?.body}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

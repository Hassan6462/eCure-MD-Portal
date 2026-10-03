import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useOperations } from '../../context/OperationsContext';
import { useAuth } from '../../context/AuthContext';
import { formatDateTime, formatDate } from '../../lib/formatters';
import { isMobileOrTouchOnly } from '../../lib/workstationSecurity';
import { AttendanceStatus } from '../../types';
import {
  CheckCircle2,
  Clock,
  AlertTriangle,
  MonitorCheck,
  Smartphone,
  Calendar,
  Sparkles,
  ShieldCheck,
  Check
} from 'lucide-react';

export const AttendanceEmployeeView: React.FC = () => {
  const {
    currentWorkstation,
    todayAttendance,
    markAttendance,
    attendanceRecords,
    settings
  } = useOperations();
  const { user } = useAuth();

  const [isMarking, setIsMarking] = useState(false);
  const [successAnimation, setSuccessAnimation] = useState<AttendanceStatus | null>(null);

  const mobileCheck = isMobileOrTouchOnly();

  const handleMarkAttendance = async () => {
    setIsMarking(true);
    const result = await markAttendance();
    if (result.success && result.status) {
      setSuccessAnimation(result.status);
      setTimeout(() => setSuccessAnimation(null), 4000);
    }
    setIsMarking(false);
  };

  // User attendance history
  const myHistory = attendanceRecords.filter((a) => a.user_id === user?.id);

  // Month metrics
  const currentMonthStr = new Date().toISOString().slice(0, 7);
  const thisMonthRecords = myHistory.filter((a) => a.date.startsWith(currentMonthStr));

  const presentCount = thisMonthRecords.filter((a) => a.status === 'present').length;
  const lateCount = thisMonthRecords.filter((a) => a.status === 'late').length;
  const halfDayCount = thisMonthRecords.filter((a) => a.status === 'half_day').length;
  const absentCount = thisMonthRecords.filter((a) => a.status === 'absent').length;
  const leaveCount = thisMonthRecords.filter((a) => a.status === 'leave').length;

  const getStatusBadge = (status: AttendanceStatus, lateMin = 0) => {
    switch (status) {
      case 'present':
        return <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">Present (On-Time)</span>;
      case 'late':
        return <span className="text-xs font-semibold text-amber-600 dark:text-amber-400">Late (+{lateMin} min)</span>;
      case 'half_day':
        return <span className="text-xs font-semibold text-purple-600 dark:text-purple-400">Half Day</span>;
      case 'absent':
        return <span className="text-xs font-semibold text-rose-600 dark:text-rose-400">Marked Absent</span>;
      case 'leave':
        return <span className="text-xs font-semibold text-sky-600 dark:text-sky-400">Approved Leave</span>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl md:text-2xl font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>
          Workstation Attendance Punch Desk
        </h1>
        <p className="text-xs mt-1 text-slate-500">
          One-click server-enforced attendance. Shift scheduled: <span className="font-mono font-semibold">{user?.shift_start || settings.shift_start} EST</span> (Grace: {settings.grace_minutes} mins).
        </p>
      </div>

      {/* Main Check-In Card */}
      <div
        className="p-8 rounded-3xl border shadow-sm flex flex-col items-center justify-center text-center relative overflow-hidden"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)'
        }}
      >
        {/* Workstation Verification Indicator */}
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono font-medium mb-6 border"
          style={{
            backgroundColor: currentWorkstation ? 'rgba(16, 185, 129, 0.08)' : 'rgba(239, 68, 68, 0.08)',
            borderColor: currentWorkstation ? 'rgba(16, 185, 129, 0.25)' : 'rgba(239, 68, 68, 0.25)',
            color: currentWorkstation ? 'var(--status-success)' : 'var(--status-danger)'
          }}
        >
          {currentWorkstation ? (
            <>
              <MonitorCheck className="w-3.5 h-3.5" />
              <span>Office Terminal Verified: {currentWorkstation.label}</span>
            </>
          ) : (
            <>
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>Office Workstation Not Detected</span>
            </>
          )}
        </div>

        {/* Big Action Button or Status Display */}
        {mobileCheck.isMobile ? (
          <div className="max-w-md p-6 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-800 dark:text-rose-200 space-y-2">
            <Smartphone className="w-8 h-8 text-rose-500 mx-auto" />
            <h3 className="font-bold text-sm">Mobile Device Prohibited</h3>
            <p className="text-xs leading-relaxed">
              Attendance can only be marked from an authorized office computer. Mobile phones and touch-only tablets are blocked.
            </p>
          </div>
        ) : !currentWorkstation ? (
          <div className="max-w-md p-6 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 text-amber-800 dark:text-amber-200 space-y-2">
            <AlertTriangle className="w-8 h-8 text-amber-500 mx-auto" />
            <h3 className="font-bold text-sm">Unregistered Terminal</h3>
            <p className="text-xs leading-relaxed">
              Attendance can only be marked from an office computer. Please sign into an authorized office workstation or have an administrator register this terminal.
            </p>
          </div>
        ) : todayAttendance ? (
          <div className="space-y-3 py-4">
            <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-700 flex items-center justify-center text-emerald-600 dark:text-emerald-400 mx-auto">
              <Check className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
              Checked In for Today ({todayAttendance.date})
            </h3>
            <p className="text-xs text-slate-500 font-mono">
              Recorded At: {formatDateTime(todayAttendance.check_in_at)} · Status: <span className="font-bold uppercase text-emerald-600">{todayAttendance.status}</span>
              {todayAttendance.late_minutes > 0 && ` (+${todayAttendance.late_minutes} min late)`}
            </p>
          </div>
        ) : (
          <div className="py-4">
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              disabled={isMarking}
              onClick={handleMarkAttendance}
              className="relative px-10 py-5 rounded-2xl text-base font-bold text-white shadow-xl cursor-pointer transition-all flex items-center justify-center gap-3 mx-auto"
              style={{
                backgroundColor: 'var(--accent-primary)',
                boxShadow: '0 10px 25px -5px rgba(2, 132, 199, 0.4)'
              }}
            >
              <Sparkles className="w-5 h-5 text-sky-200" />
              <span>{isMarking ? 'Verifying Workstation & Punching...' : 'Mark Attendance'}</span>
            </motion.button>
            <p className="text-[11px] text-slate-400 mt-4 font-mono">
              Server timestamp enforced · Company timezone: {settings.timezone}
            </p>
          </div>
        )}

        {/* Instant Success Animation Banner */}
        <AnimatePresence>
          {successAnimation && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mt-4 p-4 rounded-xl bg-emerald-500 text-white font-semibold text-xs flex items-center gap-2 shadow-lg"
            >
              <CheckCircle2 className="w-5 h-5" />
              <span>Attendance recorded successfully as {successAnimation.toUpperCase()}!</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Monthly Counters */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div className="p-4 rounded-2xl border" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
          <span className="text-[11px] font-semibold text-slate-400 block">On-Time Days</span>
          <span className="text-2xl font-bold font-mono text-emerald-600 dark:text-emerald-400 mt-1 block">
            {presentCount}
          </span>
        </div>

        <div className="p-4 rounded-2xl border" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
          <span className="text-[11px] font-semibold text-slate-400 block">Late Marks</span>
          <span className="text-2xl font-bold font-mono text-amber-600 dark:text-amber-400 mt-1 block">
            {lateCount}
          </span>
          <span className="text-[10px] text-slate-400 mt-0.5 block">
            ({settings.late_marks_per_deduction} late = 1 day ded.)
          </span>
        </div>

        <div className="p-4 rounded-2xl border" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
          <span className="text-[11px] font-semibold text-slate-400 block">Half Days</span>
          <span className="text-2xl font-bold font-mono text-purple-600 dark:text-purple-400 mt-1 block">
            {halfDayCount}
          </span>
          <span className="text-[10px] text-slate-400 mt-0.5 block">
            (0.5 day deduction)
          </span>
        </div>

        <div className="p-4 rounded-2xl border" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
          <span className="text-[11px] font-semibold text-slate-400 block">Absents</span>
          <span className="text-2xl font-bold font-mono text-rose-600 dark:text-rose-400 mt-1 block">
            {absentCount}
          </span>
        </div>

        <div className="p-4 rounded-2xl border" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
          <span className="text-[11px] font-semibold text-slate-400 block">Leaves Taken</span>
          <span className="text-2xl font-bold font-mono text-sky-600 dark:text-sky-400 mt-1 block">
            {leaveCount}
          </span>
          <span className="text-[10px] text-slate-400 mt-0.5 block">
            (Allowed: {settings.leaves_per_month}/mo)
          </span>
        </div>
      </div>

      {/* Monthly Attendance Calendar / Log */}
      <div
        className="rounded-2xl border overflow-hidden"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)'
        }}
      >
        <div className="px-6 py-4 border-b flex items-center justify-between" style={{ borderColor: 'var(--border-subtle)' }}>
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-sky-500" />
            <h2 className="text-sm font-semibold tracking-tight" style={{ color: 'var(--text-primary)' }}>
              My Monthly Attendance Log ({currentMonthStr})
            </h2>
          </div>
          <span className="text-xs font-mono text-slate-400">
            {thisMonthRecords.length} records this month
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
                <th className="py-3 px-6 font-mono">Date</th>
                <th className="py-3 px-6 font-mono">Check-In Time</th>
                <th className="py-3 px-6">Recorded Status</th>
                <th className="py-3 px-6">Terminal</th>
                <th className="py-3 px-6">Admin Override</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
              {myHistory.map((rec) => (
                <tr key={rec.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                  <td className="py-3.5 px-6 font-mono font-semibold" style={{ color: 'var(--text-primary)' }}>
                    {formatDate(rec.date)}
                  </td>
                  <td className="py-3.5 px-6 font-mono text-slate-500">
                    {new Date(rec.check_in_at).toLocaleTimeString()}
                  </td>
                  <td className="py-3.5 px-6">
                    {getStatusBadge(rec.status, rec.late_minutes)}
                  </td>
                  <td className="py-3.5 px-6 text-slate-500 text-xs">
                    {rec.workstation_label || 'Office Terminal'}
                  </td>
                  <td className="py-3.5 px-6 text-xs text-slate-400">
                    {rec.admin_override ? (
                      <span className="text-amber-600 font-semibold">Overridden: {rec.override_reason}</span>
                    ) : (
                      '—'
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

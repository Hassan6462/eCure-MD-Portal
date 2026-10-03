import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { useOperations } from '../../context/OperationsContext';
import { companySettingsValidationSchema } from '../../lib/validations';
import { Sliders, CheckCircle2, ShieldCheck } from 'lucide-react';

interface PortalSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PortalSettingsModal: React.FC<PortalSettingsModalProps> = ({ isOpen, onClose }) => {
  const { settings, updateSettings } = useOperations();

  const [companyName, setCompanyName] = useState(settings.company_name);
  const [timezone, setTimezone] = useState(settings.timezone);
  const [shiftStart, setShiftStart] = useState(settings.shift_start);
  const [graceMinutes, setGraceMinutes] = useState(settings.grace_minutes);
  const [halfDayAfter, setHalfDayAfter] = useState(settings.half_day_after_minutes);
  const [absentAfter, setAbsentAfter] = useState(settings.absent_after_minutes);
  const [leavesPerMonth, setLeavesPerMonth] = useState(settings.leaves_per_month);
  const [leaveDeduction, setLeaveDeduction] = useState(settings.leave_deduction_per_day);
  const [lateMarksPerDed, setLateMarksPerDed] = useState(settings.late_marks_per_deduction);
  const [minScreenMins, setMinScreenMins] = useState(settings.min_daily_screen_minutes);
  const [screenDeduction, setScreenDeduction] = useState(settings.screen_shortfall_deduction);
  const [reportDeadlineDay, setReportDeadlineDay] = useState(settings.report_deadline_day);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const val = companySettingsValidationSchema.safeParse({
      company_name: companyName,
      timezone,
      shift_start: shiftStart,
      grace_minutes: Number(graceMinutes),
      half_day_after_minutes: Number(halfDayAfter),
      absent_after_minutes: Number(absentAfter),
      leaves_per_month: Number(leavesPerMonth),
      leave_deduction_per_day: Number(leaveDeduction),
      late_marks_per_deduction: Number(lateMarksPerDed),
      min_daily_screen_minutes: Number(minScreenMins),
      screen_shortfall_deduction: Number(screenDeduction),
      report_deadline_day: Number(reportDeadlineDay)
    });

    if (!val.success) {
      setErrorMsg(val.error.issues[0]?.message || 'Invalid settings values');
      return;
    }

    await updateSettings({
      company_name: companyName.trim(),
      timezone: timezone.trim(),
      shift_start: shiftStart,
      grace_minutes: Number(graceMinutes),
      half_day_after_minutes: Number(halfDayAfter),
      absent_after_minutes: Number(absentAfter),
      leaves_per_month: Number(leavesPerMonth),
      leave_deduction_per_day: Number(leaveDeduction),
      late_marks_per_deduction: Number(lateMarksPerDed),
      min_daily_screen_minutes: Number(minScreenMins),
      screen_shortfall_deduction: Number(screenDeduction),
      report_deadline_day: Number(reportDeadlineDay)
    });

    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Company Operational Rules & Settings"
      subtitle="Single-row corporate configuration stored in company_settings"
      maxWidth="3xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4 text-xs">
        {errorMsg && (
          <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs">
            {errorMsg}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block font-semibold mb-1">Company Name</label>
            <input
              type="text"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              required
              className="w-full px-3 py-2 rounded-xl border outline-none font-semibold text-xs"
              style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
            />
          </div>

          <div>
            <label className="block font-semibold mb-1">Corporate Timezone</label>
            <select
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border outline-none font-mono text-xs"
              style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
            >
              <option value="America/New_York">America/New_York (EST/EDT)</option>
              <option value="America/Chicago">America/Chicago (CST/CDT)</option>
              <option value="America/Denver">America/Denver (MST/MDT)</option>
              <option value="America/Los_Angeles">America/Los_Angeles (PST/PDT)</option>
              <option value="UTC">UTC (Universal Time)</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold mb-1">Standard Shift Start (EST)</label>
            <input
              type="time"
              value={shiftStart.slice(0, 5)}
              onChange={(e) => setShiftStart(`${e.target.value}:00`)}
              className="w-full px-3 py-2 rounded-xl border outline-none font-mono text-xs"
              style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
            />
          </div>
        </div>

        {/* Punctuality and Attendance Thresholds */}
        <div className="pt-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
          <h4 className="font-semibold text-slate-400 uppercase tracking-wider text-[11px] mb-2 font-mono">
            Punctuality & Attendance Thresholds
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-medium mb-1">Grace Period (Minutes)</label>
              <input
                type="number"
                min="0"
                max="60"
                value={graceMinutes}
                onChange={(e) => setGraceMinutes(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border outline-none font-mono"
                style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
              />
              <span className="text-[10px] text-slate-400 mt-0.5 block">Marked "Present" within this window</span>
            </div>

            <div>
              <label className="block font-medium mb-1">Half-Day After (Minutes)</label>
              <input
                type="number"
                min="30"
                max="360"
                value={halfDayAfter}
                onChange={(e) => setHalfDayAfter(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border outline-none font-mono"
                style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
              />
              <span className="text-[10px] text-slate-400 mt-0.5 block">0.5 day deduction</span>
            </div>

            <div>
              <label className="block font-medium mb-1">Absent After (Minutes)</label>
              <input
                type="number"
                min="60"
                max="600"
                value={absentAfter}
                onChange={(e) => setAbsentAfter(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border outline-none font-mono"
                style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
              />
              <span className="text-[10px] text-slate-400 mt-0.5 block">Automatic full-day absence</span>
            </div>
          </div>
        </div>

        {/* Leaves & Payroll Penalties */}
        <div className="pt-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
          <h4 className="font-semibold text-slate-400 uppercase tracking-wider text-[11px] mb-2 font-mono">
            Leaves Quota & Deduction Formulas
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-medium mb-1">Allowed Leaves / Month</label>
              <input
                type="number"
                step="0.5"
                min="0"
                value={leavesPerMonth}
                onChange={(e) => setLeavesPerMonth(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border outline-none font-mono"
                style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
              />
            </div>

            <div>
              <label className="block font-medium mb-1">Leave Deduction / Excess Day ($)</label>
              <input
                type="number"
                min="0"
                step="10"
                value={leaveDeduction}
                onChange={(e) => setLeaveDeduction(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border outline-none font-mono"
                style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
              />
            </div>

            <div>
              <label className="block font-medium mb-1">Late Marks / 1-Day Deduction</label>
              <input
                type="number"
                min="1"
                max="10"
                value={lateMarksPerDed}
                onChange={(e) => setLateMarksPerDed(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border outline-none font-mono"
                style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
              />
              <span className="text-[10px] text-slate-400 mt-0.5 block">Default: every 3 late marks = 1 day pay</span>
            </div>
          </div>
        </div>

        {/* Screen Time & Monthly Report Deadline */}
        <div className="pt-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
          <h4 className="font-semibold text-slate-400 uppercase tracking-wider text-[11px] mb-2 font-mono">
            Screen Time Tracker & Reporting Deadline
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-medium mb-1">Min. Daily Screen Minutes</label>
              <input
                type="number"
                step="30"
                min="60"
                value={minScreenMins}
                onChange={(e) => setMinScreenMins(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border outline-none font-mono"
                style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
              />
              <span className="text-[10px] text-slate-400 mt-0.5 block">{Math.floor(minScreenMins / 60)} hours active time</span>
            </div>

            <div>
              <label className="block font-medium mb-1">Screen Shortfall Penalty ($/day)</label>
              <input
                type="number"
                min="0"
                step="5"
                value={screenDeduction}
                onChange={(e) => setScreenDeduction(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border outline-none font-mono"
                style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
              />
            </div>

            <div>
              <label className="block font-medium mb-1">Monthly Report Deadline (Day)</label>
              <input
                type="number"
                min="1"
                max="28"
                value={reportDeadlineDay}
                onChange={(e) => setReportDeadlineDay(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border outline-none font-mono"
                style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
              />
              <span className="text-[10px] text-slate-400 mt-0.5 block">Day {reportDeadlineDay} of each month</span>
            </div>
          </div>
        </div>

        <div className="pt-4 border-t flex justify-end gap-3" style={{ borderColor: 'var(--border-subtle)' }}>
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
            Save Corporate Settings
          </button>
        </div>
      </form>
    </Modal>
  );
};

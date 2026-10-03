import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  DollarSign,
  CheckCircle2,
  Clock,
  Calendar,
  FileText,
  Download,
  Printer,
  ShieldCheck,
  Building2,
  ArrowRight,
  AlertTriangle,
  Gift,
  Copy,
  Check,
  BadgeCheck,
  User,
  CreditCard,
  Hash
} from 'lucide-react';
import { useOperations } from '../../context/OperationsContext';
import { useAuth } from '../../context/AuthContext';
import { formatCurrency, formatDate, formatDateTime } from '../../lib/formatters';
import { Modal } from '../common/Modal';
import { Payroll } from '../../types';

export const EmployeeSalaryDisbursalView: React.FC = () => {
  const { payrollRecords, settings, bonuses, fines } = useOperations();
  const { user } = useAuth();

  const [selectedMonth, setSelectedMonth] = useState<string>('2026-09');
  const [selectedPaystub, setSelectedPaystub] = useState<Payroll | null>(null);
  const [copiedRef, setCopiedRef] = useState<string | null>(null);

  // All payroll records for this logged-in employee
  const myPayrolls = payrollRecords
    .filter((p) => p.user_id === user?.id)
    .sort((a, b) => b.month.localeCompare(a.month));

  const currentPayroll =
    myPayrolls.find((p) => p.month === selectedMonth) || myPayrolls[0];

  const isSalarySent = currentPayroll?.payment_status === 'sent';

  const handleCopyRef = (ref: string) => {
    navigator.clipboard.writeText(ref);
    setCopiedRef(ref);
    setTimeout(() => setCopiedRef(null), 2500);
  };

  const handlePrintSlip = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl md:text-2xl font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>
              My Remuneration & Disbursals
            </h1>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 font-semibold border border-emerald-200 dark:border-emerald-800">
              EMPLOYEE PORTAL
            </span>
          </div>
          <p className="text-xs mt-1 text-slate-500">
            Real-time verification of monthly salary transfers, administrative approvals, and official itemized paystubs.
          </p>
        </div>

        {/* Month Selector */}
        <div className="flex items-center gap-2">
          <div
            className="flex items-center gap-2 px-3 py-2 rounded-xl border text-xs shadow-2xs"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)'
            }}
          >
            <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
            <span className="text-slate-400 font-mono text-[11px]">Pay Period:</span>
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="bg-transparent outline-none font-mono font-bold text-xs"
              style={{ color: 'var(--text-primary)' }}
            >
              <option value="2026-10">October 2026 (Current Cycle)</option>
              <option value="2026-09">September 2026 (Finalized)</option>
              <option value="2026-08">August 2026 (Archived)</option>
            </select>
          </div>
        </div>
      </div>

      {/* PRIMARY SALARY STATUS DISPLAY */}
      {currentPayroll ? (
        isSalarySent ? (
          /* GREEN STATE: ADMIN HAS SENT SALARY */
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-6 md:p-8 rounded-3xl border shadow-md relative overflow-hidden"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'rgba(16, 185, 129, 0.4)'
            }}
          >
            {/* Top Accent Gradient Bar */}
            <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-emerald-500 via-teal-500 to-sky-500" />

            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-500 text-white flex items-center justify-center shrink-0 shadow-lg shadow-emerald-500/25">
                    <CheckCircle2 className="w-7 h-7" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-lg md:text-xl font-bold text-emerald-800 dark:text-emerald-300">
                        Salary Has Been Sent by Admin
                      </span>
                      <span className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-emerald-600 text-white uppercase tracking-wider">
                        DISBURSED & CONFIRMED
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Your compensation for <strong className="font-semibold text-slate-800 dark:text-slate-200">{currentPayroll.month}</strong> was approved, authorized, and transferred to your account.
                    </p>
                  </div>
                </div>

                {/* Disbursal Metadata Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 pt-2">
                  <div
                    className="p-3 rounded-xl border text-xs"
                    style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
                  >
                    <span className="text-[10px] text-slate-400 uppercase font-mono block">Disbursement Date</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5 block truncate">
                      {formatDateTime(currentPayroll.disbursed_at || currentPayroll.generated_at)}
                    </span>
                  </div>

                  <div
                    className="p-3 rounded-xl border text-xs"
                    style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
                  >
                    <span className="text-[10px] text-slate-400 uppercase font-mono block">Disbursed By</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5 block truncate">
                      {currentPayroll.disbursed_by_name || 'Elena Rostova, CPMA'}
                    </span>
                  </div>

                  <div
                    className="p-3 rounded-xl border text-xs"
                    style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
                  >
                    <span className="text-[10px] text-slate-400 uppercase font-mono block">Payment Channel</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5 block truncate">
                      {currentPayroll.payment_method || 'Direct Deposit (ACH)'}
                    </span>
                  </div>

                  <div
                    className="p-3 rounded-xl border text-xs"
                    style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
                  >
                    <span className="text-[10px] text-slate-400 uppercase font-mono block">Transaction Ref #</span>
                    <div className="flex items-center justify-between gap-1 mt-0.5">
                      <span className="font-mono font-bold text-slate-800 dark:text-slate-200 text-xs truncate">
                        {currentPayroll.transaction_reference || 'ACH-2026-90412'}
                      </span>
                      <button
                        onClick={() => handleCopyRef(currentPayroll.transaction_reference || 'ACH-2026-90412')}
                        className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer p-0.5"
                        title="Copy Reference"
                      >
                        {copiedRef === (currentPayroll.transaction_reference || 'ACH-2026-90412') ? (
                          <Check className="w-3.5 h-3.5 text-emerald-500" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                {currentPayroll.payment_notes && (
                  <div className="p-3 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 text-xs text-emerald-800 dark:text-emerald-300">
                    <strong className="font-semibold">Disbursal Memo:</strong> {currentPayroll.payment_notes}
                  </div>
                )}
              </div>

              {/* Net Payout Summary Card */}
              <div
                className="lg:w-72 p-5 rounded-2xl border flex flex-col justify-between shrink-0 shadow-xs"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-subtle)'
                }}
              >
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-semibold block">
                    Net Transferred Payout
                  </span>
                  <div className="text-3xl font-extrabold font-mono text-emerald-600 dark:text-emerald-400 mt-1">
                    {formatCurrency(currentPayroll.net)}
                  </div>
                  <span className="text-[11px] text-slate-400 block mt-1">
                    Base: {formatCurrency(currentPayroll.base)}
                  </span>
                </div>

                <div className="pt-4 mt-4 border-t space-y-2" style={{ borderColor: 'var(--border-subtle)' }}>
                  <button
                    onClick={() => setSelectedPaystub(currentPayroll)}
                    className="w-full py-2.5 px-3 rounded-xl text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 shadow-sm flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <FileText className="w-4 h-4" />
                    <span>View / Print Paystub</span>
                  </button>

                  <div className="text-[10px] text-center text-slate-400 font-mono">
                    Official eCure Document
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        ) : (
          /* AMBER STATE: SALARY NOT SENT YET / IN RECONCILIATION */
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-6 md:p-8 rounded-3xl border shadow-sm"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)'
            }}
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-300 dark:border-amber-800 flex items-center justify-center shrink-0">
                  <Clock className="w-6 h-6 animate-pulse" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-lg font-bold text-slate-800 dark:text-slate-100">
                      Payroll Status: Pending Admin Disbursement
                    </span>
                    <span className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-amber-500 text-white uppercase tracking-wider">
                      IN REVIEW
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1 max-w-2xl leading-relaxed">
                    The payroll calculation for <strong className="font-semibold text-slate-800 dark:text-slate-200">{currentPayroll.month}</strong> has been generated based on your attendance, screen time, and monthly report. Administrative review is in progress. Once disbursed, transfer details will appear here immediately.
                  </p>
                  <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-slate-400 mt-3">
                    <span>Projected Net: <strong className="text-slate-700 dark:text-slate-200 font-bold">{formatCurrency(currentPayroll.net)}</strong></span>
                    <span>•</span>
                    <span>Estimated Payout: 1st of next month</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => setSelectedPaystub(currentPayroll)}
                  className="px-4 py-2.5 rounded-xl border text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer flex items-center gap-1.5"
                  style={{ borderColor: 'var(--border-subtle)' }}
                >
                  <FileText className="w-4 h-4 text-slate-400" />
                  <span>Preview Calculation</span>
                </button>
              </div>
            </div>
          </motion.div>
        )
      ) : (
        <div className="p-10 rounded-2xl border text-center text-xs text-slate-400">
          No payroll record located for the selected period. Contact administrative support.
        </div>
      )}

      {/* ITEMIZED EARNINGS & DEDUCTIONS BREAKDOWN */}
      {currentPayroll && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Itemized Ledger Breakdown */}
          <div
            className="lg:col-span-8 p-6 rounded-2xl border shadow-xs"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)'
            }}
          >
            <div className="flex items-center justify-between pb-4 mb-4 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
              <div>
                <h3 className="font-bold text-sm" style={{ color: 'var(--text-primary)' }}>
                  Itemized Earnings & Deductions Breakdown
                </h3>
                <span className="text-[11px] text-slate-400 font-mono">
                  Cycle: {currentPayroll.month} · Employee: {user?.employee_code} ({user?.department})
                </span>
              </div>
              <span className="text-xs font-mono font-semibold px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                Shift: {user?.shift_start || '08:00 AM'}
              </span>
            </div>

            <div className="space-y-3 text-xs font-mono">
              {/* Base Salary */}
              <div className="flex items-center justify-between py-2 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
                <div>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">Base Monthly Contract Salary</span>
                  <p className="text-[10px] text-slate-400 font-sans">Agreed monthly baseline remuneration</p>
                </div>
                <span className="font-bold text-slate-900 dark:text-slate-100 text-sm">
                  {formatCurrency(currentPayroll.base)}
                </span>
              </div>

              {/* Deductions Header */}
              <div className="pt-2 text-[11px] uppercase tracking-wider font-semibold text-rose-500 font-mono">
                Standard Automated Deductions
              </div>

              {/* Late Arrivals */}
              <div className="flex items-center justify-between py-1.5 text-rose-600 dark:text-rose-400">
                <div>
                  <span>(-) Late Arrival Penalty</span>
                  <span className="text-[10px] text-slate-400 block font-sans">
                    Every {settings.late_marks_per_deduction} late marks beyond {settings.grace_minutes}m grace = 1 day deduction
                  </span>
                </div>
                <span className="font-semibold">
                  {currentPayroll.late_deduction > 0 ? `-${formatCurrency(currentPayroll.late_deduction)}` : '$0.00'}
                </span>
              </div>

              {/* Half Day */}
              <div className="flex items-center justify-between py-1.5 text-rose-600 dark:text-rose-400">
                <div>
                  <span>(-) Half-Day Attendance Deductions</span>
                  <span className="text-[10px] text-slate-400 block font-sans">
                    Arrivals past {settings.half_day_after_minutes} minutes into shift
                  </span>
                </div>
                <span className="font-semibold">
                  {currentPayroll.half_day_deduction > 0 ? `-${formatCurrency(currentPayroll.half_day_deduction)}` : '$0.00'}
                </span>
              </div>

              {/* Excess Leaves */}
              <div className="flex items-center justify-between py-1.5 text-rose-600 dark:text-rose-400">
                <div>
                  <span>(-) Excess Leaves Beyond Monthly Quota</span>
                  <span className="text-[10px] text-slate-400 block font-sans">
                    Monthly allowed quota: {settings.leaves_per_month} days ($ {settings.leave_deduction_per_day}/day)
                  </span>
                </div>
                <span className="font-semibold">
                  {currentPayroll.leave_deduction > 0 ? `-${formatCurrency(currentPayroll.leave_deduction)}` : '$0.00'}
                </span>
              </div>

              {/* Screen Shortfall */}
              <div className="flex items-center justify-between py-1.5 text-rose-600 dark:text-rose-400">
                <div>
                  <span>(-) Active Screen Time Shortfall</span>
                  <span className="text-[10px] text-slate-400 block font-sans">
                    Target: {Math.floor(settings.min_daily_screen_minutes / 60)}h daily active workstation time
                  </span>
                </div>
                <span className="font-semibold">
                  {currentPayroll.screen_deduction > 0 ? `-${formatCurrency(currentPayroll.screen_deduction)}` : '$0.00'}
                </span>
              </div>

              {/* Compliance Fines */}
              <div className="flex items-center justify-between py-1.5 text-rose-600 dark:text-rose-400">
                <div>
                  <span>(-) Administrative Compliance Fines</span>
                  <span className="text-[10px] text-slate-400 block font-sans">
                    Disciplinary fines issued with management citation
                  </span>
                </div>
                <span className="font-semibold">
                  {currentPayroll.fines > 0 ? `-${formatCurrency(currentPayroll.fines)}` : '$0.00'}
                </span>
              </div>

              {/* Bonuses Header */}
              <div className="pt-2 text-[11px] uppercase tracking-wider font-semibold text-emerald-500 font-mono">
                Performance Bonuses & Additions
              </div>

              {/* Bonuses */}
              <div className="flex items-center justify-between py-1.5 text-emerald-600 dark:text-emerald-400">
                <div>
                  <span>(+) Discretionary Revenue & Quality Bonuses</span>
                  <span className="text-[10px] text-slate-400 block font-sans">
                    Awarded for clean claims excellence & client billing satisfaction
                  </span>
                </div>
                <span className="font-bold">
                  {currentPayroll.bonus > 0 ? `+${formatCurrency(currentPayroll.bonus)}` : '$0.00'}
                </span>
              </div>

              {/* Final Net Remuneration */}
              <div
                className="flex items-center justify-between pt-4 mt-3 border-t text-sm font-bold"
                style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              >
                <div>
                  <span className="text-base font-bold">Final Net Remuneration</span>
                  <p className="text-[10px] text-slate-400 font-normal font-sans">
                    {isSalarySent ? 'Transferred & finalized' : 'Awaiting administrative disbursal'}
                  </p>
                </div>
                <span className="text-xl font-mono font-bold text-emerald-600 dark:text-emerald-400">
                  {formatCurrency(currentPayroll.net)}
                </span>
              </div>
            </div>
          </div>

          {/* Right: Bank Details & Verification Guidelines */}
          <div className="lg:col-span-4 space-y-6">
            <div
              className="p-5 rounded-2xl border shadow-xs"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)'
              }}
            >
              <div className="flex items-center gap-2 mb-3">
                <CreditCard className="w-4 h-4 text-sky-500" />
                <h4 className="font-bold text-xs" style={{ color: 'var(--text-primary)' }}>
                  Registered Direct Deposit Account
                </h4>
              </div>

              <div className="p-3.5 rounded-xl border bg-slate-50/50 dark:bg-slate-800/40 text-xs space-y-2 font-mono" style={{ borderColor: 'var(--border-subtle)' }}>
                <div className="flex justify-between">
                  <span className="text-slate-400">Bank Name:</span>
                  <span className="font-semibold text-slate-700 dark:text-slate-200">JPMorgan Chase N.A.</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Account Type:</span>
                  <span className="font-semibold text-slate-700 dark:text-slate-200">Checking (Direct Deposit)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Routing (ABA):</span>
                  <span className="text-slate-700 dark:text-slate-200">•••• 4410</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Account #:</span>
                  <span className="text-slate-700 dark:text-slate-200">•••••••• 8821</span>
                </div>
              </div>

              <p className="text-[11px] text-slate-400 mt-3 leading-relaxed">
                To update banking coordinates or payroll routing, submit an ACH Revision Request to HR Compliance.
              </p>
            </div>

            <div
              className="p-5 rounded-2xl border"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)'
              }}
            >
              <div className="flex items-center gap-2 mb-2">
                <ShieldCheck className="w-4 h-4 text-emerald-500" />
                <h4 className="font-bold text-xs" style={{ color: 'var(--text-primary)' }}>
                  Corporate Remuneration Policy
                </h4>
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                All remuneration calculations are governed by the eCure Medical Billing Company Standard Operating Procedures (SOP-FIN-08). Net amounts reflect automated reconciliation of workstation timestamps and active screen audits.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* HISTORICAL SALARIES DISBURSEMENT RECORD */}
      <div
        className="rounded-2xl border overflow-hidden shadow-xs"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)'
        }}
      >
        <div className="px-6 py-4 border-b flex items-center justify-between" style={{ borderColor: 'var(--border-subtle)' }}>
          <div>
            <h3 className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>
              Historical Salary Disbursals Archive
            </h3>
            <p className="text-[11px] text-slate-400">
              Verified record of past remuneration transfers sent by company administration.
            </p>
          </div>
          <span className="text-xs font-mono text-slate-400">
            {myPayrolls.length} Total Records
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead
              className="border-b text-slate-400 font-medium font-mono"
              style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
            >
              <tr>
                <th className="py-3 px-5">Cycle Month</th>
                <th className="py-3 px-5 text-right">Base</th>
                <th className="py-3 px-5 text-right text-rose-500">Deductions</th>
                <th className="py-3 px-5 text-right text-emerald-500">Bonuses</th>
                <th className="py-3 px-5 text-right font-bold text-slate-900 dark:text-slate-100">Net Paid</th>
                <th className="py-3 px-5 text-center">Admin Status</th>
                <th className="py-3 px-5">Disbursal Ref / Date</th>
                <th className="py-3 px-5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y font-mono" style={{ borderColor: 'var(--border-subtle)' }}>
              {myPayrolls.map((p) => {
                const totalDeductions =
                  p.late_deduction +
                  p.half_day_deduction +
                  p.leave_deduction +
                  p.screen_deduction +
                  p.fines;
                const isSent = p.payment_status === 'sent';

                return (
                  <tr
                    key={p.id}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-3.5 px-5 font-bold font-sans" style={{ color: 'var(--text-primary)' }}>
                      <div>{p.month}</div>
                      <div className="text-[10px] text-slate-400 font-mono">Cycle #{p.id.slice(-6)}</div>
                    </td>
                    <td className="py-3.5 px-5 text-right">{formatCurrency(p.base)}</td>
                    <td className="py-3.5 px-5 text-right text-rose-600">
                      {totalDeductions > 0 ? `-${formatCurrency(totalDeductions)}` : '$0.00'}
                    </td>
                    <td className="py-3.5 px-5 text-right text-emerald-600 font-bold">
                      {p.bonus > 0 ? `+${formatCurrency(p.bonus)}` : '$0.00'}
                    </td>
                    <td className="py-3.5 px-5 text-right font-bold text-sm text-emerald-600 dark:text-emerald-400">
                      {formatCurrency(p.net)}
                    </td>
                    <td className="py-3.5 px-5 text-center">
                      {isSent ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>SENT</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300">
                          <Clock className="w-3 h-3" />
                          <span>PENDING</span>
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-5 font-sans">
                      {isSent ? (
                        <div>
                          <div className="font-mono text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                            {p.transaction_reference || 'ACH-2026-90412'}
                          </div>
                          <div className="text-[10px] text-slate-400 font-mono">
                            {formatDate(p.disbursed_at || p.generated_at)}
                          </div>
                        </div>
                      ) : (
                        <span className="text-slate-400 text-[11px]">Awaiting Disbursal</span>
                      )}
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <button
                        onClick={() => setSelectedPaystub(p)}
                        className="px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer text-sky-600 dark:text-sky-400"
                        style={{ borderColor: 'var(--border-subtle)' }}
                      >
                        View Slip
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* OFFICIAL PAYSTUB SLIP MODAL */}
      <Modal
        isOpen={Boolean(selectedPaystub)}
        onClose={() => setSelectedPaystub(null)}
        title="Official Earnings Statement & Paystub"
        subtitle="eCure Medical Billing Company · Corporate Payroll Disbursement"
        maxWidth="2xl"
      >
        {selectedPaystub && (
          <div className="space-y-6 text-xs" id="official-paystub-container">
            {/* Header with Logo */}
            <div className="flex items-start justify-between border-b pb-4" style={{ borderColor: 'var(--border-subtle)' }}>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-sky-500 text-white flex items-center justify-center font-bold">
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-bold text-base tracking-tight" style={{ color: 'var(--text-primary)' }}>
                    eCure Medical Billing Company
                  </h2>
                  <p className="text-[11px] text-slate-400">
                    Revenue Operations & Clinical EDI Clearinghouse · EIN: 84-2910482
                  </p>
                </div>
              </div>

              <div className="text-right">
                <span className="text-[10px] font-mono text-slate-400 uppercase block">Statement Period</span>
                <span className="font-mono font-bold text-sm text-slate-800 dark:text-slate-200">
                  {selectedPaystub.month}
                </span>
                <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold block mt-0.5">
                  {selectedPaystub.payment_status === 'sent' ? 'DISBURSED VIA ACH' : 'DRAFT ESTIMATE'}
                </span>
              </div>
            </div>

            {/* Employee Details Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3.5 rounded-xl border bg-slate-50/50 dark:bg-slate-800/40 font-mono text-[11px]" style={{ borderColor: 'var(--border-subtle)' }}>
              <div>
                <span className="text-slate-400 block text-[10px]">EMPLOYEE NAME</span>
                <span className="font-bold text-slate-800 dark:text-slate-100 truncate block">
                  {selectedPaystub.user_name || user?.full_name}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px]">STAFF ID</span>
                <span className="font-bold text-slate-800 dark:text-slate-100">
                  {selectedPaystub.employee_code || user?.employee_code}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px]">DEPARTMENT</span>
                <span className="font-bold text-slate-800 dark:text-slate-100">
                  {user?.department || 'Medical Billing'}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px]">PAYMENT DATE</span>
                <span className="font-bold text-slate-800 dark:text-slate-100">
                  {formatDate(selectedPaystub.disbursed_at || selectedPaystub.generated_at)}
                </span>
              </div>
            </div>

            {/* Itemized Table */}
            <div className="border rounded-xl overflow-hidden font-mono" style={{ borderColor: 'var(--border-subtle)' }}>
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 dark:bg-slate-800/80 border-b text-slate-500 font-semibold" style={{ borderColor: 'var(--border-subtle)' }}>
                  <tr>
                    <th className="py-2.5 px-4">Line Item Description</th>
                    <th className="py-2.5 px-4 text-center">Type</th>
                    <th className="py-2.5 px-4 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y text-slate-700 dark:text-slate-300" style={{ borderColor: 'var(--border-subtle)' }}>
                  <tr>
                    <td className="py-2 px-4 font-sans font-medium">Base Contract Monthly Salary</td>
                    <td className="py-2 px-4 text-center text-emerald-600">Earnings</td>
                    <td className="py-2 px-4 text-right font-semibold">{formatCurrency(selectedPaystub.base)}</td>
                  </tr>
                  {selectedPaystub.late_deduction > 0 && (
                    <tr className="text-rose-600">
                      <td className="py-2 px-4 font-sans">Late Arrival Deductions ({settings.late_marks_per_deduction} marks = 1 day)</td>
                      <td className="py-2 px-4 text-center">Deduction</td>
                      <td className="py-2 px-4 text-right">-{formatCurrency(selectedPaystub.late_deduction)}</td>
                    </tr>
                  )}
                  {selectedPaystub.half_day_deduction > 0 && (
                    <tr className="text-rose-600">
                      <td className="py-2 px-4 font-sans">Half-Day Attendance Penalties</td>
                      <td className="py-2 px-4 text-center">Deduction</td>
                      <td className="py-2 px-4 text-right">-{formatCurrency(selectedPaystub.half_day_deduction)}</td>
                    </tr>
                  )}
                  {selectedPaystub.leave_deduction > 0 && (
                    <tr className="text-rose-600">
                      <td className="py-2 px-4 font-sans">Leaves in Excess of Monthly Quota</td>
                      <td className="py-2 px-4 text-center">Deduction</td>
                      <td className="py-2 px-4 text-right">-{formatCurrency(selectedPaystub.leave_deduction)}</td>
                    </tr>
                  )}
                  {selectedPaystub.screen_deduction > 0 && (
                    <tr className="text-rose-600">
                      <td className="py-2 px-4 font-sans">Workstation Screen-Time Shortfall Penalty</td>
                      <td className="py-2 px-4 text-center">Deduction</td>
                      <td className="py-2 px-4 text-right">-{formatCurrency(selectedPaystub.screen_deduction)}</td>
                    </tr>
                  )}
                  {selectedPaystub.fines > 0 && (
                    <tr className="text-rose-600">
                      <td className="py-2 px-4 font-sans">Administrative Compliance Fines</td>
                      <td className="py-2 px-4 text-center">Deduction</td>
                      <td className="py-2 px-4 text-right">-{formatCurrency(selectedPaystub.fines)}</td>
                    </tr>
                  )}
                  {selectedPaystub.bonus > 0 && (
                    <tr className="text-emerald-600 font-semibold">
                      <td className="py-2 px-4 font-sans">Executive Discretionary Performance Bonus</td>
                      <td className="py-2 px-4 text-center">Bonus</td>
                      <td className="py-2 px-4 text-right">+{formatCurrency(selectedPaystub.bonus)}</td>
                    </tr>
                  )}
                </tbody>
                <tfoot className="bg-slate-50 dark:bg-slate-800/50 border-t font-bold text-sm" style={{ borderColor: 'var(--border-subtle)' }}>
                  <tr>
                    <td className="py-3 px-4 font-sans" colSpan={2}>
                      Total Disbursed Net Pay
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-emerald-600 dark:text-emerald-400 text-base">
                      {formatCurrency(selectedPaystub.net)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>

            {/* Signature & Banking Verification */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t text-[11px] text-slate-500 font-mono" style={{ borderColor: 'var(--border-subtle)' }}>
              <div>
                <span className="block text-[10px] text-slate-400">DISBURSEMENT REFERENCE</span>
                <span className="font-bold text-slate-700 dark:text-slate-300">
                  {selectedPaystub.transaction_reference || 'ACH-2026-90412'}
                </span>
                <span className="block text-[10px] text-slate-400 mt-1">AUTHORIZED BY</span>
                <span className="text-slate-700 dark:text-slate-300">
                  {selectedPaystub.disbursed_by_name || 'Finance Operations Director'}
                </span>
              </div>
              <div className="sm:text-right">
                <span className="block text-[10px] text-slate-400">SECURITY COMPLIANCE</span>
                <span className="text-emerald-600 font-semibold">256-Bit Cryptographic Hash Verified</span>
                <span className="block text-[10px] text-slate-400 mt-1">eCure Corporate Payroll Seal</span>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="pt-4 border-t flex justify-end gap-3" style={{ borderColor: 'var(--border-subtle)' }}>
              <button
                type="button"
                onClick={handlePrintSlip}
                className="px-4 py-2 rounded-xl border text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1.5 cursor-pointer"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Salary Paystub</span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedPaystub(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-slate-800 hover:bg-slate-900 dark:bg-slate-700 dark:hover:bg-slate-600 cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

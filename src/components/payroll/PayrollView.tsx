import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useOperations } from '../../context/OperationsContext';
import { useAuth } from '../../context/AuthContext';
import { formatCurrency, formatDate, formatDateTime } from '../../lib/formatters';
import { bonusFineSchema } from '../../lib/validations';
import { Payroll } from '../../types';
import {
  DollarSign,
  TrendingUp,
  AlertTriangle,
  Gift,
  Plus,
  RotateCcw,
  Calendar,
  CheckCircle2,
  FileText,
  Send,
  Clock,
  ShieldCheck,
  CreditCard,
  Building2,
  Check,
  Search,
  Filter
} from 'lucide-react';
import { Modal } from '../common/Modal';
import { EmployeeSalaryDisbursalView } from './EmployeeSalaryDisbursalView';

export const PayrollView: React.FC = () => {
  const {
    payrollRecords,
    bonuses,
    fines,
    generatePayroll,
    disburseSalary,
    addBonus,
    addFine,
    settings
  } = useOperations();
  const { user, role, allProfiles } = useAuth();

  // If logged in as employee, render dedicated Employee Salary Disbursal screen!
  if (role === 'employee') {
    return <EmployeeSalaryDisbursalView />;
  }

  const [selectedMonth, setSelectedMonth] = useState<string>('2026-09');
  const [isGenerating, setIsGenerating] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Disburse Single Salary Modal State
  const [disburseRecord, setDisburseRecord] = useState<Payroll | null>(null);
  const [paymentMethod, setPaymentMethod] = useState('Direct Deposit (ACH)');
  const [transactionRef, setTransactionRef] = useState('');
  const [paymentNotes, setPaymentNotes] = useState('');
  const [isSubmittingDisburse, setIsSubmittingDisburse] = useState(false);

  // Bulk Disburse Modal State
  const [isBulkDisburseOpen, setIsBulkDisburseOpen] = useState(false);
  const [bulkMethod, setBulkMethod] = useState('Direct Deposit (ACH)');

  // Bonus/Fine Modals
  const [isBonusOpen, setIsBonusOpen] = useState(false);
  const [isFineOpen, setIsFineOpen] = useState(false);
  const [targetUserId, setTargetUserId] = useState('');
  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const activeEmployees = allProfiles.filter((p) => p.status === 'active');

  const handleGenerate = async () => {
    setIsGenerating(true);
    await generatePayroll(selectedMonth);
    setIsGenerating(false);
  };

  const openDisburseModal = (record: Payroll) => {
    setDisburseRecord(record);
    const randomHex = Math.floor(1000 + Math.random() * 9000);
    setTransactionRef(`ACH-${selectedMonth.replace('-', '')}-${randomHex}`);
    setPaymentMethod('Direct Deposit (ACH)');
    setPaymentNotes(`Monthly payroll approved & finalized for ${record.user_name || 'Staff'}.`);
  };

  const handleConfirmDisburse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!disburseRecord) return;
    setIsSubmittingDisburse(true);
    await disburseSalary(
      disburseRecord.id,
      transactionRef.trim() || `ACH-${Date.now().toString().slice(-6)}`,
      paymentMethod,
      paymentNotes
    );
    setIsSubmittingDisburse(false);
    setDisburseRecord(null);
  };

  const handleBulkDisburse = async () => {
    const pendingList = monthPayroll.filter((p) => p.payment_status !== 'sent');
    for (const rec of pendingList) {
      const ref = `ACH-${selectedMonth.replace('-', '')}-${Math.floor(1000 + Math.random() * 9000)}`;
      await disburseSalary(rec.id, ref, bulkMethod, `Automated bulk cycle release for ${selectedMonth}.`);
    }
    setIsBulkDisburseOpen(false);
  };

  const handleAddBonus = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    const val = bonusFineSchema.safeParse({
      userId: targetUserId,
      amount: Number(amount),
      reason,
      month: selectedMonth
    });
    if (!val.success) {
      setErrorMsg(val.error.issues[0]?.message || 'Invalid input');
      return;
    }
    await addBonus(targetUserId, Number(amount), reason, selectedMonth);
    setAmount('');
    setReason('');
    setIsBonusOpen(false);
  };

  const handleAddFine = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    const val = bonusFineSchema.safeParse({
      userId: targetUserId,
      amount: Number(amount),
      reason,
      month: selectedMonth
    });
    if (!val.success) {
      setErrorMsg(val.error.issues[0]?.message || 'Invalid input');
      return;
    }
    await addFine(targetUserId, Number(amount), reason, selectedMonth);
    setAmount('');
    setReason('');
    setIsFineOpen(false);
  };

  // Filter payroll records for selected month
  const monthPayroll = payrollRecords.filter((p) => p.month === selectedMonth);
  const filteredRecords = monthPayroll.filter((p) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      (p.user_name || '').toLowerCase().includes(q) ||
      (p.employee_code || '').toLowerCase().includes(q) ||
      (p.transaction_reference || '').toLowerCase().includes(q)
    );
  });

  const totalBase = monthPayroll.reduce((sum, p) => sum + p.base, 0);
  const totalNet = monthPayroll.reduce((sum, p) => sum + p.net, 0);
  const totalSent = monthPayroll.filter((p) => p.payment_status === 'sent').length;
  const totalPending = monthPayroll.length - totalSent;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl md:text-2xl font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>
              Enterprise Payroll & Remuneration Disbursal
            </h1>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-sky-50 dark:bg-sky-950/40 text-sky-600 dark:text-sky-400 font-semibold border border-sky-200 dark:border-sky-800">
              FINANCIAL GOVERNANCE
            </span>
          </div>
          <p className="text-xs mt-1 text-slate-500">
            Automated deductions engine, bonus/fine allocations, and administrative salary disbursals to staff accounts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
          >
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
            onClick={() => { setIsBonusOpen(true); setTargetUserId(activeEmployees[0]?.id || ''); }}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition-colors cursor-pointer"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <Gift className="w-3.5 h-3.5" />
            <span>Award Bonus</span>
          </button>

          <button
            onClick={() => { setIsFineOpen(true); setTargetUserId(activeEmployees[0]?.id || ''); }}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Apply Fine</span>
          </button>

          {totalPending > 0 && (
            <button
              onClick={() => setIsBulkDisburseOpen(true)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 shadow-sm cursor-pointer transition-colors"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Disburse All ({totalPending})</span>
            </button>
          )}

          <button
            onClick={handleGenerate}
            disabled={isGenerating}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-white shadow-sm cursor-pointer disabled:opacity-50 transition-colors"
            style={{ backgroundColor: 'var(--accent-primary)' }}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{isGenerating ? 'Computing...' : 'Recalculate'}</span>
          </button>
        </div>
      </div>

      {/* KPI Overview Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div
          className="p-4 rounded-2xl border"
          style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
        >
          <span className="text-[10px] font-mono text-slate-400 uppercase block">Total Net Payroll</span>
          <span className="text-xl font-bold font-mono text-emerald-600 dark:text-emerald-400 mt-1 block">
            {formatCurrency(totalNet)}
          </span>
          <span className="text-[11px] text-slate-400 mt-0.5 block">Base: {formatCurrency(totalBase)}</span>
        </div>

        <div
          className="p-4 rounded-2xl border"
          style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
        >
          <span className="text-[10px] font-mono text-slate-400 uppercase block">Salaries Sent (Disbursed)</span>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-xl font-bold font-mono text-emerald-600 dark:text-emerald-400">
              {totalSent} / {monthPayroll.length}
            </span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <span className="text-[11px] text-slate-400 mt-0.5 block">Transfers authorized</span>
        </div>

        <div
          className="p-4 rounded-2xl border"
          style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
        >
          <span className="text-[10px] font-mono text-slate-400 uppercase block">Pending Disbursement</span>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-xl font-bold font-mono text-amber-600 dark:text-amber-400">
              {totalPending}
            </span>
            <Clock className="w-4 h-4 text-amber-500" />
          </div>
          <span className="text-[11px] text-slate-400 mt-0.5 block">Awaiting admin action</span>
        </div>

        <div
          className="p-4 rounded-2xl border"
          style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
        >
          <span className="text-[10px] font-mono text-slate-400 uppercase block">Automated Deduction Rules</span>
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 mt-1 block">
            {settings.late_marks_per_deduction} Late = 1 Day
          </span>
          <span className="text-[11px] text-slate-400 mt-0.5 block">Screen: {Math.floor(settings.min_daily_screen_minutes / 60)}h / day</span>
        </div>
      </div>

      {/* ADMIN TABLE: Payroll Register with Send Salary Action */}
      <div
        className="rounded-2xl border overflow-hidden shadow-xs"
        style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
      >
        <div className="px-6 py-4 border-b flex flex-col sm:flex-row sm:items-center justify-between gap-3" style={{ borderColor: 'var(--border-subtle)' }}>
          <div>
            <h2 className="text-sm font-semibold tracking-tight" style={{ color: 'var(--text-primary)' }}>
              Staff Payroll Register & Disbursal Status ({selectedMonth})
            </h2>
            <p className="text-[11px] text-slate-400">
              Review computed deductions, approve payouts, and send salaries to employee accounts.
            </p>
          </div>

          <div
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs max-w-xs w-full sm:w-auto"
            style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
          >
            <Search className="w-3.5 h-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search staff, ID, ref..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-transparent outline-none w-full text-xs"
              style={{ color: 'var(--text-primary)' }}
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead
              className="border-b text-slate-400 font-medium font-mono"
              style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
            >
              <tr>
                <th className="py-3 px-5">Staff Member</th>
                <th className="py-3 px-5 text-right">Base</th>
                <th className="py-3 px-5 text-right text-rose-500">Late</th>
                <th className="py-3 px-5 text-right text-rose-500">Leaves</th>
                <th className="py-3 px-5 text-right text-rose-500">Screen</th>
                <th className="py-3 px-5 text-right text-rose-500">Fines</th>
                <th className="py-3 px-5 text-right text-emerald-500">Bonus</th>
                <th className="py-3 px-5 text-right text-emerald-600 font-bold">Net Salary</th>
                <th className="py-3 px-5 text-center">Status</th>
                <th className="py-3 px-5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y font-mono" style={{ borderColor: 'var(--border-subtle)' }}>
              {filteredRecords.map((p) => {
                const isSent = p.payment_status === 'sent';

                return (
                  <tr key={p.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="py-3.5 px-5 font-sans font-semibold" style={{ color: 'var(--text-primary)' }}>
                      <div>{p.user_name || 'Staff Member'}</div>
                      <div className="text-[11px] text-slate-400 font-mono">
                        {p.employee_code}
                      </div>
                    </td>
                    <td className="py-3.5 px-5 text-right">{formatCurrency(p.base)}</td>
                    <td className="py-3.5 px-5 text-right text-rose-600">
                      {p.late_deduction > 0 ? `-${formatCurrency(p.late_deduction)}` : '$0'}
                    </td>
                    <td className="py-3.5 px-5 text-right text-rose-600">
                      {p.leave_deduction > 0 ? `-${formatCurrency(p.leave_deduction)}` : '$0'}
                    </td>
                    <td className="py-3.5 px-5 text-right text-rose-600">
                      {p.screen_deduction > 0 ? `-${formatCurrency(p.screen_deduction)}` : '$0'}
                    </td>
                    <td className="py-3.5 px-5 text-right text-rose-600">
                      {p.fines > 0 ? `-${formatCurrency(p.fines)}` : '$0'}
                    </td>
                    <td className="py-3.5 px-5 text-right text-emerald-600 font-bold">
                      {p.bonus > 0 ? `+${formatCurrency(p.bonus)}` : '$0'}
                    </td>
                    <td className="py-3.5 px-5 text-right font-bold text-sm text-emerald-600 dark:text-emerald-400">
                      {formatCurrency(p.net)}
                    </td>
                    <td className="py-3.5 px-5 text-center">
                      {isSent ? (
                        <div className="inline-flex flex-col items-center">
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>SENT</span>
                          </span>
                          <span className="text-[9px] text-slate-400 font-mono mt-0.5">
                            {p.transaction_reference}
                          </span>
                        </div>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300">
                          <Clock className="w-3 h-3" />
                          <span>PENDING</span>
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      {isSent ? (
                        <button
                          onClick={() => openDisburseModal(p)}
                          className="px-2.5 py-1 rounded-lg border text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                          style={{ borderColor: 'var(--border-subtle)' }}
                        >
                          Details / Edit
                        </button>
                      ) : (
                        <button
                          onClick={() => openDisburseModal(p)}
                          className="px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 shadow-xs flex items-center gap-1 ml-auto cursor-pointer transition-colors"
                        >
                          <Send className="w-3 h-3" />
                          <span>Send Salary</span>
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* DISBURSE SALARY MODAL */}
      <Modal
        isOpen={Boolean(disburseRecord)}
        onClose={() => setDisburseRecord(null)}
        title="Disburse Staff Salary"
        subtitle="Confirm remuneration release and record transaction reference"
        maxWidth="md"
      >
        {disburseRecord && (
          <form onSubmit={handleConfirmDisburse} className="space-y-4 text-xs">
            <div
              className="p-3.5 rounded-xl border bg-slate-50/50 dark:bg-slate-800/40 space-y-1.5"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <div className="flex justify-between font-bold text-sm" style={{ color: 'var(--text-primary)' }}>
                <span>{disburseRecord.user_name || 'Staff Member'}</span>
                <span className="text-emerald-600 dark:text-emerald-400 font-mono">
                  {formatCurrency(disburseRecord.net)}
                </span>
              </div>
              <div className="flex justify-between text-slate-500 font-mono text-[11px]">
                <span>Employee Code: {disburseRecord.employee_code}</span>
                <span>Period: {disburseRecord.month}</span>
              </div>
            </div>

            <div>
              <label className="block font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>
                Payment Transfer Method *
              </label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border outline-none font-medium"
                style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
              >
                <option value="Direct Deposit (ACH)">Direct Deposit (Automated Clearing House - ACH)</option>
                <option value="Electronic Funds Transfer (EFT)">Electronic Funds Transfer (EFT)</option>
                <option value="Fedwire Bank Wire Transfer">Fedwire Bank Wire Transfer</option>
                <option value="Corporate Payroll Check">Corporate Payroll Check</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>
                Transaction / Trace Reference Number *
              </label>
              <input
                type="text"
                placeholder="e.g. ACH-202609-9401"
                value={transactionRef}
                onChange={(e) => setTransactionRef(e.target.value)}
                required
                className="w-full px-3 py-2 rounded-xl border outline-none font-mono"
                style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
              />
              <span className="text-[10px] text-slate-400 mt-1 block">
                This transaction reference will be visible on the employee's salary statement screen.
              </span>
            </div>

            <div>
              <label className="block font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>
                Disbursal Memo / Notes
              </label>
              <textarea
                rows={2}
                value={paymentNotes}
                onChange={(e) => setPaymentNotes(e.target.value)}
                placeholder="e.g. Regular monthly cycle remuneration"
                className="w-full px-3 py-2 rounded-xl border outline-none text-xs"
                style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
              />
            </div>

            <div className="pt-3 border-t flex justify-end gap-3" style={{ borderColor: 'var(--border-subtle)' }}>
              <button
                type="button"
                onClick={() => setDisburseRecord(null)}
                className="px-4 py-2 rounded-xl border text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmittingDisburse}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 shadow-sm cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{isSubmittingDisburse ? 'Processing...' : 'Confirm & Send Salary'}</span>
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* BULK DISBURSE MODAL */}
      <Modal
        isOpen={isBulkDisburseOpen}
        onClose={() => setIsBulkDisburseOpen(false)}
        title="Disburse All Pending Salaries"
        subtitle={`Release remuneration for ${totalPending} staff members for ${selectedMonth}`}
        maxWidth="md"
      >
        <div className="space-y-4 text-xs">
          <div className="p-3.5 rounded-xl border bg-amber-50/60 dark:bg-amber-950/30 border-amber-200 dark:border-amber-850 text-amber-800 dark:text-amber-300">
            <p className="font-semibold">Batch Release Verification</p>
            <p className="text-[11px] mt-1 leading-relaxed">
              This will mark all {totalPending} pending payroll statements as <strong>SENT</strong>, generate unique ACH reference numbers, and notify each employee on their portal.
            </p>
          </div>

          <div>
            <label className="block font-semibold mb-1">Batch Payment Channel</label>
            <select
              value={bulkMethod}
              onChange={(e) => setBulkMethod(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border outline-none font-medium"
              style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
            >
              <option value="Direct Deposit (ACH)">Direct Deposit (ACH Automated Batch)</option>
              <option value="Electronic Funds Transfer (EFT)">Electronic Funds Transfer (EFT)</option>
              <option value="Fedwire Bank Wire Transfer">Fedwire Bank Wire Transfer</option>
            </select>
          </div>

          <div className="pt-3 border-t flex justify-end gap-3" style={{ borderColor: 'var(--border-subtle)' }}>
            <button
              type="button"
              onClick={() => setIsBulkDisburseOpen(false)}
              className="px-4 py-2 rounded-xl border text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleBulkDisburse}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 shadow-sm cursor-pointer flex items-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Release All Salaries</span>
            </button>
          </div>
        </div>
      </Modal>

      {/* Bonus Modal */}
      <Modal
        isOpen={isBonusOpen}
        onClose={() => setIsBonusOpen(false)}
        title="Award Discretionary Performance Bonus"
        subtitle="Appended to employee monthly net compensation"
        maxWidth="md"
      >
        <form onSubmit={handleAddBonus} className="space-y-4 text-xs">
          {errorMsg && (
            <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs">
              {errorMsg}
            </div>
          )}

          <div>
            <label className="block font-semibold mb-1">Select Employee *</label>
            <select
              value={targetUserId}
              onChange={(e) => setTargetUserId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border outline-none font-medium"
              style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
            >
              {activeEmployees.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.full_name} ({emp.employee_code} - {emp.department})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-semibold mb-1">Bonus Amount ($ USD) *</label>
            <input
              type="number"
              step="10"
              min="1"
              placeholder="350.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
              className="w-full px-3 py-2 rounded-xl border outline-none font-mono"
              style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
            />
          </div>

          <div>
            <label className="block font-semibold mb-1">Performance Justification *</label>
            <input
              type="text"
              placeholder="e.g. 98.4% Clean Claims Rate on Cardiology portfolio"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              required
              className="w-full px-3 py-2 rounded-xl border outline-none text-xs"
              style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
            />
          </div>

          <div className="pt-3 border-t flex justify-end gap-3" style={{ borderColor: 'var(--border-subtle)' }}>
            <button
              type="button"
              onClick={() => setIsBonusOpen(false)}
              className="px-4 py-2 rounded-xl border text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 shadow-sm cursor-pointer"
            >
              Confirm Bonus
            </button>
          </div>
        </form>
      </Modal>

      {/* Fine Modal */}
      <Modal
        isOpen={isFineOpen}
        onClose={() => setIsFineOpen(false)}
        title="Apply Compliance Fine"
        subtitle="Deducted from employee monthly net compensation with mandatory notification"
        maxWidth="md"
      >
        <form onSubmit={handleAddFine} className="space-y-4 text-xs">
          {errorMsg && (
            <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs">
              {errorMsg}
            </div>
          )}

          <div>
            <label className="block font-semibold mb-1">Select Employee *</label>
            <select
              value={targetUserId}
              onChange={(e) => setTargetUserId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border outline-none font-medium"
              style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
            >
              {activeEmployees.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.full_name} ({emp.employee_code} - {emp.department})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-semibold mb-1">Fine Amount ($ USD) *</label>
            <input
              type="number"
              step="5"
              min="1"
              placeholder="50.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
              className="w-full px-3 py-2 rounded-xl border outline-none font-mono"
              style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
            />
          </div>

          <div>
            <label className="block font-semibold mb-1">Non-Compliance Reason *</label>
            <input
              type="text"
              placeholder="e.g. Delayed transmission of secondary Medicare 837 batch"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              required
              className="w-full px-3 py-2 rounded-xl border outline-none text-xs"
              style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
            />
          </div>

          <div className="pt-3 border-t flex justify-end gap-3" style={{ borderColor: 'var(--border-subtle)' }}>
            <button
              type="button"
              onClick={() => setIsFineOpen(false)}
              className="px-4 py-2 rounded-xl border text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 shadow-sm cursor-pointer"
            >
              Confirm Fine
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

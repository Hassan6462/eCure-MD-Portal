import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Role, UserProfile } from '../../types';
import { formatCurrency, formatDateTime } from '../../lib/formatters';
import { createEmployeeSchema } from '../../lib/validations';
import {
  Users,
  UserPlus,
  Shield,
  ShieldCheck,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  KeyRound,
  RotateCcw,
  Clock,
  Briefcase,
  DollarSign
} from 'lucide-react';
import { Modal } from '../common/Modal';

interface UserManagementViewProps {
  mode?: 'employees' | 'admins';
}

export const UserManagementView: React.FC<UserManagementViewProps> = ({ mode = 'employees' }) => {
  const {
    allProfiles,
    role: currentRole,
    createStaffUser,
    toggleProfileStatus,
    resetUserPassword
  } = useAuth();

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 6;

  // Form State
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [employeeCode, setEmployeeCode] = useState('');
  const [department, setDepartment] = useState('Billing Operations');
  const [baseSalary, setBaseSalary] = useState('48000');
  const [shiftStart, setShiftStart] = useState('08:00');
  const [errorMsg, setErrorMsg] = useState('');
  const [createdCredentials, setCreatedCredentials] = useState<{ email: string; tempPass: string } | null>(null);

  const targetRole: Role = mode === 'admins' ? 'admin' : 'employee';

  const filteredStaff = allProfiles.filter((p) => {
    if (p.role !== targetRole) return false;
    if (departmentFilter !== 'all' && p.department !== departmentFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = p.full_name.toLowerCase().includes(q);
      const matchEmail = p.email.toLowerCase().includes(q);
      const matchCode = p.employee_code.toLowerCase().includes(q);
      if (!matchName && !matchEmail && !matchCode) return false;
    }
    return true;
  });

  const totalPages = Math.ceil(filteredStaff.length / pageSize) || 1;
  const paginatedStaff = filteredStaff.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const validation = createEmployeeSchema.safeParse({
      fullName,
      email,
      employeeCode,
      department,
      baseSalary: Number(baseSalary),
      shiftStart: shiftStart.includes(':') && shiftStart.split(':').length === 2 ? `${shiftStart}:00` : shiftStart
    });

    if (!validation.success) {
      setErrorMsg(validation.error.issues[0]?.message || 'Invalid form input');
      return;
    }

    const res = await createStaffUser({
      fullName: fullName.trim(),
      email: email.trim().toLowerCase(),
      role: targetRole,
      employeeCode: employeeCode.trim().toUpperCase(),
      department: department.trim(),
      baseSalary: Number(baseSalary),
      shiftStart: shiftStart.includes(':') && shiftStart.split(':').length === 2 ? `${shiftStart}:00` : shiftStart
    });

    if (res.success && res.tempPassword) {
      setCreatedCredentials({ email, tempPass: res.tempPassword });
      setFullName('');
      setEmail('');
      setEmployeeCode('');
    } else {
      setErrorMsg(res.error || 'User creation failed');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>
            {mode === 'admins' ? 'Practice Administrators Roster' : 'Billing Specialists & Staff Directory'}
          </h1>
          <p className="text-xs mt-1 text-slate-500">
            {mode === 'admins'
              ? 'Only Superadmins can provision and manage Practice Administrators.'
              : 'Provisioning and governing certified billing specialists and clinical coders.'}
          </p>
        </div>

        {/* Create Button (Superadmin can create admin or employee; Admin can create only employee) */}
        {((mode === 'admins' && currentRole === 'superadmin') ||
          (mode === 'employees' && (currentRole === 'admin' || currentRole === 'superadmin'))) && (
          <button
            onClick={() => { setIsCreateOpen(true); setCreatedCredentials(null); }}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold text-white shadow-sm cursor-pointer transition-transform active:scale-95"
            style={{ backgroundColor: 'var(--accent-primary)' }}
          >
            <UserPlus className="w-4 h-4" />
            <span>Create {mode === 'admins' ? 'Admin Account' : 'Employee'}</span>
          </button>
        )}
      </div>

      {/* Filter and Search Bar */}
      <div
        className="p-4 rounded-2xl border flex flex-col sm:flex-row items-center gap-3 text-xs"
        style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
      >
        <div className="flex-1 relative w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder={`Search ${mode} by name, work email, or employee code...`}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-xl border outline-none"
            style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
          />
        </div>

        <div className="w-full sm:w-64">
          <select
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border outline-none"
            style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
          >
            <option value="all">All Departments</option>
            <option value="Billing Operations">Billing Operations</option>
            <option value="Cardiology & Surgical Coding">Cardiology & Surgical Coding</option>
            <option value="Denials & Payer Adjudication">Denials & Payer Adjudication</option>
            <option value="Executive Governance & Compliance">Executive Governance</option>
          </select>
        </div>
      </div>

      {/* Staff Table */}
      <div
        className="rounded-2xl border overflow-hidden"
        style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead
              className="border-b text-slate-400 font-medium font-mono"
              style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
            >
              <tr>
                <th className="py-3 px-6">Name & ID</th>
                <th className="py-3 px-6">Email Address</th>
                <th className="py-3 px-6">Department</th>
                <th className="py-3 px-6 font-mono text-right">Base Salary</th>
                <th className="py-3 px-6 font-mono text-center">Shift Start</th>
                <th className="py-3 px-6">Status</th>
                <th className="py-3 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
              {paginatedStaff.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400">
                    No {mode} records match the search query.
                  </td>
                </tr>
              ) : (
                paginatedStaff.map((emp) => (
                  <tr key={emp.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="py-3.5 px-6 font-semibold" style={{ color: 'var(--text-primary)' }}>
                      <div className="flex items-center gap-2.5">
                        <img
                          src={emp.avatar_url || (emp.role === 'admin' ? '/src/assets/images/avatar_admin_1790934846759.jpg' : '/src/assets/images/avatar_specialist_1790934863353.jpg')}
                          alt=""
                          className="w-8 h-8 rounded-full object-cover border shrink-0"
                          style={{ borderColor: 'var(--border-subtle)' }}
                        />
                        <div>
                          <div>{emp.full_name}</div>
                          <div className="text-[11px] text-sky-600 dark:text-sky-400 font-mono font-bold">{emp.employee_code}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-6 font-mono text-slate-500">
                      <div>{emp.email}</div>
                      {emp.phone && <div className="text-[10px] text-slate-400 mt-0.5">{emp.phone}</div>}
                    </td>
                    <td className="py-3.5 px-6 text-slate-600 dark:text-slate-300">
                      {emp.department}
                    </td>
                    <td className="py-3.5 px-6 text-right font-mono font-semibold" style={{ color: 'var(--text-primary)' }}>
                      {formatCurrency(emp.base_salary)}
                    </td>
                    <td className="py-3.5 px-6 font-mono text-center text-slate-500">
                      {emp.shift_start.slice(0, 5)} EST
                    </td>
                    <td className="py-3.5 px-6">
                      <span
                        className={`inline-flex items-center gap-1.5 font-semibold text-xs ${
                          emp.status === 'active' ? 'text-emerald-600' : 'text-rose-600'
                        }`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${emp.status === 'active' ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                        <span className="capitalize">{emp.status}</span>
                      </span>
                    </td>
                    <td className="py-3.5 px-6 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => resetUserPassword(emp.id)}
                          className="px-2.5 py-1 rounded-lg border text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex items-center gap-1"
                          style={{ borderColor: 'var(--border-subtle)' }}
                          title="Reset temporary password"
                        >
                          <KeyRound className="w-3.5 h-3.5 text-slate-400" />
                          <span>Reset Pwd</span>
                        </button>

                        <button
                          onClick={() => toggleProfileStatus(emp.id)}
                          className={`px-2.5 py-1 rounded-lg border text-xs font-semibold transition-colors ${
                            emp.status === 'active'
                              ? 'text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40'
                              : 'text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40'
                          }`}
                          style={{ borderColor: 'var(--border-subtle)' }}
                        >
                          {emp.status === 'active' ? 'Disable' : 'Enable'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        <div className="px-6 py-3 border-t flex items-center justify-between text-xs" style={{ borderColor: 'var(--border-subtle)' }}>
          <span className="text-slate-400">
            Page {currentPage} of {totalPages} ({filteredStaff.length} Total)
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="px-3 py-1 rounded-lg border font-semibold disabled:opacity-40"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              Previous
            </button>
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="px-3 py-1 rounded-lg border font-semibold disabled:opacity-40"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Create Staff Modal */}
      <Modal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        title={`Provision New ${mode === 'admins' ? 'Practice Administrator' : 'Billing Specialist'}`}
        subtitle="Server-side role validated provisioning with temporary credentials"
        maxWidth="lg"
      >
        {createdCredentials ? (
          <div className="p-6 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 space-y-4 text-xs">
            <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-200 font-bold text-sm">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              <span>Staff Profile Provisioned Successfully</span>
            </div>
            <p className="text-slate-600 dark:text-slate-300">
              Provide these temporary sign-in credentials to the employee. The portal will automatically force a password change upon their first sign-in:
            </p>
            <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border font-mono space-y-1">
              <div><strong>Email:</strong> {createdCredentials.email}</div>
              <div><strong>Temporary Password:</strong> <span className="font-bold text-sky-600">{createdCredentials.tempPass}</span></div>
            </div>
            <div className="flex justify-end pt-2">
              <button
                onClick={() => setIsCreateOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-white cursor-pointer"
                style={{ backgroundColor: 'var(--accent-primary)' }}
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleCreate} className="space-y-4 text-xs">
            {errorMsg && (
              <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                {errorMsg}
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold mb-1">Full Legal Name *</label>
                <input
                  type="text"
                  placeholder="e.g. David Morrison, CPC"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                  className="w-full px-3 py-2 rounded-xl border outline-none"
                  style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">Corporate Email Address *</label>
                <input
                  type="email"
                  placeholder="e.g. d.morrison@ecurebilling.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full px-3 py-2 rounded-xl border outline-none font-mono"
                  style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold mb-1">Unique Employee Code *</label>
                <input
                  type="text"
                  placeholder="e.g. EC-128"
                  value={employeeCode}
                  onChange={(e) => setEmployeeCode(e.target.value)}
                  required
                  className="w-full px-3 py-2 rounded-xl border outline-none font-mono uppercase"
                  style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">Department *</label>
                <select
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border outline-none font-medium"
                  style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
                >
                  <option value="Billing Operations">Billing Operations</option>
                  <option value="Cardiology & Surgical Coding">Cardiology & Surgical Coding</option>
                  <option value="Denials & Payer Adjudication">Denials & Payer Adjudication</option>
                  <option value="Executive Governance & Compliance">Executive Governance</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold mb-1">Base Annual Salary ($ USD) *</label>
                <input
                  type="number"
                  step="1000"
                  min="20000"
                  placeholder="54000"
                  value={baseSalary}
                  onChange={(e) => setBaseSalary(e.target.value)}
                  required
                  className="w-full px-3 py-2 rounded-xl border outline-none font-mono"
                  style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">Shift Start Time (EST) *</label>
                <input
                  type="time"
                  value={shiftStart}
                  onChange={(e) => setShiftStart(e.target.value)}
                  required
                  className="w-full px-3 py-2 rounded-xl border outline-none font-mono"
                  style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
                />
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 text-[11px] text-slate-500">
              * Temporary password will be generated automatically. Initial login forces password change and tracking consent acknowledgement.
            </div>

            <div className="pt-3 border-t flex justify-end gap-3" style={{ borderColor: 'var(--border-subtle)' }}>
              <button
                type="button"
                onClick={() => setIsCreateOpen(false)}
                className="px-4 py-2 rounded-xl border text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl text-xs font-semibold text-white shadow-sm cursor-pointer"
                style={{ backgroundColor: 'var(--accent-primary)' }}
              >
                Provision Credentials
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};

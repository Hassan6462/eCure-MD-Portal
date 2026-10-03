import React from 'react';
import {
  Building2,
  Users,
  CalendarCheck,
  Clock,
  DollarSign,
  FileSpreadsheet,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  ArrowRight,
  Send,
  Plus
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
import { useOperations } from '../../context/OperationsContext';
import { useAuth } from '../../context/AuthContext';
import { formatCurrency, formatDate } from '../../lib/formatters';

interface AdminDashboardProps {
  onNavigate: (tab: string) => void;
}

const PERFORMANCE_DATA = [
  { day: 'Mon', completed: 42, target: 40 },
  { day: 'Tue', completed: 48, target: 40 },
  { day: 'Wed', completed: 53, target: 45 },
  { day: 'Thu', completed: 49, target: 45 },
  { day: 'Fri', completed: 56, target: 45 }
];

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  onNavigate
}) => {
  const {
    teams,
    practices,
    teamTasks,
    attendanceRecords,
    monthlyReports,
    payrollRecords
  } = useOperations();
  const { allProfiles } = useAuth();

  const activeStaff = allProfiles.filter((p) => p.status === 'active' || p.active).length;
  const today = new Date().toISOString().slice(0, 10);
  const todayAttendance = attendanceRecords.filter((a) => a.date === today);
  const checkedInCount = todayAttendance.length;
  const lateCount = todayAttendance.filter((a) => a.status === 'late').length;

  const totalTasks = teamTasks.length;
  const completedTasks = teamTasks.filter((t) => t.status === 'completed').length;
  const inProgressTasks = teamTasks.filter((t) => t.status === 'in_progress').length;
  const pendingTasks = teamTasks.filter((t) => t.status === 'pending').length;

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>
            Operations & Practice Management Dashboard
          </h1>
          <p className="text-xs mt-1 text-slate-500">
            Real-time staff allocation, daily task execution, attendance verification, and billing reconciliation.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => onNavigate('teams')}
            className="flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)'
            }}
          >
            <Building2 className="w-3.5 h-3.5 text-sky-500" />
            <span>Teams & Practices</span>
          </button>

          <button
            onClick={() => onNavigate('my_team')}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold text-white shadow-sm transition-transform active:scale-95 cursor-pointer"
            style={{ backgroundColor: 'var(--accent-primary)' }}
          >
            <Users className="w-4 h-4" />
            <span>My Team & Daily Tasks</span>
          </button>
        </div>
      </div>

      {/* KPI Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Attendance Today */}
        <div
          className="p-5 rounded-2xl border shadow-2xs"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)'
          }}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Attendance Today</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
              <CalendarCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold font-mono tracking-tight" style={{ color: 'var(--text-primary)' }}>
              {checkedInCount} / {activeStaff}
            </div>
            <div className="mt-1 text-xs text-slate-500 flex items-center gap-2">
              <span className="text-emerald-600 dark:text-emerald-400 font-semibold">{checkedInCount} Present</span>
              {lateCount > 0 && <span className="text-amber-500 font-medium font-mono">({lateCount} Late)</span>}
            </div>
          </div>
        </div>

        {/* Daily Team Tasks Progress */}
        <div
          className="p-5 rounded-2xl border shadow-2xs"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)'
          }}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Daily Team Tasks</span>
            <div className="w-8 h-8 rounded-lg bg-sky-50 dark:bg-sky-950/40 flex items-center justify-center text-sky-600 dark:text-sky-400">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold font-mono tracking-tight" style={{ color: 'var(--text-primary)' }}>
              {completedTasks} / {totalTasks || 1}
            </div>
            <div className="mt-1 text-xs text-slate-500">
              {inProgressTasks} In Progress · {pendingTasks} Pending
            </div>
          </div>
        </div>

        {/* Client Medical Practices */}
        <div
          className="p-5 rounded-2xl border shadow-2xs"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)'
          }}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Contracted Practices</span>
            <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
              <Building2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold font-mono tracking-tight" style={{ color: 'var(--text-primary)' }}>
              {practices.length} Practices
            </div>
            <div className="mt-1 text-xs text-slate-400">
              Allocated across {teams.length} teams
            </div>
          </div>
        </div>

        {/* Monthly Revenue Reconciliation */}
        <div
          className="p-5 rounded-2xl border shadow-2xs"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)'
          }}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Monthly Reports</span>
            <div className="w-8 h-8 rounded-lg bg-purple-50 dark:bg-purple-950/40 flex items-center justify-center text-purple-600 dark:text-purple-400">
              <FileSpreadsheet className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold font-mono tracking-tight" style={{ color: 'var(--text-primary)' }}>
              {monthlyReports.length} Reports
            </div>
            <div className="mt-1 text-xs text-slate-400">
              Submitted for verification
            </div>
          </div>
        </div>
      </div>

      {/* Operations Overview & Teams Workload */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Weekly Task Productivity */}
        <div
          className="lg:col-span-8 p-6 rounded-2xl border flex flex-col justify-between shadow-2xs"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)'
          }}
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-semibold tracking-tight" style={{ color: 'var(--text-primary)' }}>
                Weekly Task Completion Output
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Daily tasks assigned and resolved by specialists across teams
              </p>
            </div>
            <button
              onClick={() => onNavigate('my_team')}
              className="text-xs font-semibold text-sky-600 dark:text-sky-400 hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>Manage Tasks</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={PERFORMANCE_DATA} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-subtle)" />
                <XAxis dataKey="day" stroke="var(--text-muted)" fontSize={11} tickLine={false} />
                <YAxis stroke="var(--text-muted)" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--bg-surface-elevated)',
                    borderColor: 'var(--border-subtle)',
                    borderRadius: '12px',
                    fontSize: '12px'
                  }}
                />
                <Bar dataKey="completed" fill="#0284c7" radius={[6, 6, 0, 0]} name="Completed Tasks" />
                <Bar dataKey="target" fill="#e2e8f0" radius={[6, 6, 0, 0]} name="Daily Target" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Quick Operations Actions Panel */}
        <div
          className="lg:col-span-4 p-6 rounded-2xl border flex flex-col justify-between shadow-2xs"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)'
          }}
        >
          <div>
            <h2 className="text-sm font-semibold tracking-tight mb-1" style={{ color: 'var(--text-primary)' }}>
              Quick Operations Actions
            </h2>
            <p className="text-xs text-slate-400 mb-4">
              Dispatch tasks, review attendance, and allocate practices.
            </p>

            <div className="space-y-2.5">
              <button
                onClick={() => onNavigate('my_team')}
                className="w-full p-3 rounded-xl border flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors text-left cursor-pointer"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-sky-50 dark:bg-sky-950/40 flex items-center justify-center text-sky-600 dark:text-sky-400 shrink-0">
                    <FileSpreadsheet className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs font-bold block" style={{ color: 'var(--text-primary)' }}>
                      Upload Task Sheet (Excel)
                    </span>
                    <span className="text-[11px] text-slate-400">
                      Import daily workloads via spreadsheet
                    </span>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400" />
              </button>

              <button
                onClick={() => onNavigate('attendance_admin')}
                className="w-full p-3 rounded-xl border flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors text-left cursor-pointer"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
                    <CalendarCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs font-bold block" style={{ color: 'var(--text-primary)' }}>
                      Verify Attendance Roster
                    </span>
                    <span className="text-[11px] text-slate-400">
                      Review workstation arrivals & overrides
                    </span>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400" />
              </button>

              <button
                onClick={() => onNavigate('payroll')}
                className="w-full p-3 rounded-xl border flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors text-left cursor-pointer"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shrink-0">
                    <DollarSign className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs font-bold block" style={{ color: 'var(--text-primary)' }}>
                      Payroll & Send Salary
                    </span>
                    <span className="text-[11px] text-slate-400">
                      Disburse finalized compensation
                    </span>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400" />
              </button>
            </div>
          </div>

          <div className="pt-3 mt-4 border-t text-[11px] text-slate-400 flex items-center justify-between font-mono" style={{ borderColor: 'var(--border-subtle)' }}>
            <span>Portal Security Active</span>
            <span className="text-emerald-500 font-bold">100% ONLINE</span>
          </div>
        </div>
      </div>

      {/* Teams Roster Preview */}
      <div
        className="rounded-2xl border overflow-hidden shadow-2xs"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)'
        }}
      >
        <div
          className="px-6 py-4 border-b flex items-center justify-between"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div>
            <h2 className="text-sm font-semibold tracking-tight" style={{ color: 'var(--text-primary)' }}>
              Operational Teams & Assigned Leads
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Active billing teams, assigned practices, and leadership overview
            </p>
          </div>
          <button
            onClick={() => onNavigate('teams')}
            className="text-xs text-sky-600 dark:text-sky-400 font-semibold hover:underline flex items-center gap-1 cursor-pointer"
          >
            <span>View All Teams</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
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
                <th className="py-3 px-6">Team Name</th>
                <th className="py-3 px-6">Department</th>
                <th className="py-3 px-6">Designated Lead</th>
                <th className="py-3 px-6 text-center font-mono">Members</th>
                <th className="py-3 px-6 text-center font-mono">Practices</th>
                <th className="py-3 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
              {teams.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-xs text-slate-400">
                    No teams established yet. Click &quot;View All Teams&quot; to form a team.
                  </td>
                </tr>
              ) : (
                teams.map((team) => {
                  const leadUser = allProfiles.find((p) => p.id === team.lead_id);
                  return (
                    <tr
                      key={team.id}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                    >
                      <td className="py-3.5 px-6 font-semibold" style={{ color: 'var(--text-primary)' }}>
                        {team.name}
                      </td>
                      <td className="py-3.5 px-6 text-slate-500">
                        {team.department}
                      </td>
                      <td className="py-3.5 px-6">
                        <div className="flex items-center gap-2">
                          <img
                            src={leadUser?.avatar_url || '/src/assets/images/avatar_specialist_1790934863353.jpg'}
                            alt=""
                            className="w-6 h-6 rounded-full object-cover"
                          />
                          <span className="font-medium text-slate-700 dark:text-slate-200">
                            {leadUser?.full_name || 'Designated Lead'}
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 px-6 text-center font-mono text-slate-600 dark:text-slate-300">
                        {team.member_ids?.length || 1}
                      </td>
                      <td className="py-3.5 px-6 text-center font-mono text-slate-600 dark:text-slate-300">
                        {team.assigned_practice_ids?.length || 0}
                      </td>
                      <td className="py-3.5 px-6 text-right">
                        <button
                          onClick={() => onNavigate('my_team')}
                          className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-sky-50 dark:bg-sky-950/40 text-sky-600 dark:text-sky-400 hover:bg-sky-100 transition-colors cursor-pointer"
                        >
                          View Tasks
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

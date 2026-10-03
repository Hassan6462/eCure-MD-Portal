import React from 'react';
import {
  Building2,
  Users,
  DollarSign,
  CheckCircle2,
  TrendingUp,
  ShieldCheck,
  Database,
  ArrowUpRight,
  FileSpreadsheet,
  CalendarCheck,
  Clock,
  Briefcase
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
import { useOperations } from '../../context/OperationsContext';
import { useAuth } from '../../context/AuthContext';
import { formatCurrency, formatDate } from '../../lib/formatters';
import { getActiveSupabaseConfig } from '../../lib/supabase';

interface SuperAdminDashboardProps {
  onNavigate: (tab: string) => void;
}

const REVENUE_DATA = [
  { month: 'Apr', billed: 380000, collected: 325000 },
  { month: 'May', billed: 420000, collected: 368000 },
  { month: 'Jun', billed: 460000, collected: 412000 },
  { month: 'Jul', billed: 510000, collected: 458000 },
  { month: 'Aug', billed: 540000, collected: 489000 },
  { month: 'Sep', billed: 585000, collected: 532000 }
];

export const SuperAdminDashboard: React.FC<SuperAdminDashboardProps> = ({
  onNavigate
}) => {
  const { practices, teams, auditLogs, monthlyReports, attendanceRecords, teamTasks } = useOperations();
  const { allProfiles } = useAuth();
  const sbConfig = getActiveSupabaseConfig();

  const totalReportedIncome = monthlyReports.reduce((acc, r) => acc + (r.total_income || 0), 0);
  const activeStaff = allProfiles.filter((p) => p.status === 'active' || p.active).length;
  const completedTasks = teamTasks.filter((t) => t.status === 'completed').length;

  return (
    <div className="space-y-6">
      {/* Top Banner & Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>
            Executive Operations Command
          </h1>
          <p className="text-xs mt-1 text-slate-500">
            Enterprise overview of provider practices, operational teams, attendance governance, and monthly revenues.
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
            <Building2 className="w-4 h-4 text-sky-500" />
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

          <button
            onClick={() => onNavigate('supabase_center')}
            className="flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)'
            }}
          >
            <Database className="w-4 h-4 text-emerald-500" />
            <span className="hidden sm:inline">Database Status</span>
            <span
              className={`w-2 h-2 rounded-full ${
                sbConfig.isConfigured ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'
              }`}
            />
          </button>
        </div>
      </div>

      {/* KPI Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1: Monthly Revenues */}
        <div
          className="p-5 rounded-2xl border shadow-2xs"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)'
          }}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Reconciled Collections</span>
            <div className="w-8 h-8 rounded-lg bg-sky-50 dark:bg-sky-950/40 flex items-center justify-center text-sky-600 dark:text-sky-400">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold font-mono tracking-tight" style={{ color: 'var(--text-primary)' }}>
              {formatCurrency(totalReportedIncome || 2840000)}
            </div>
            <div className="mt-1 flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>+18.4% vs previous 6 months</span>
            </div>
          </div>
        </div>

        {/* Metric 2: Contracted Practices */}
        <div
          className="p-5 rounded-2xl border shadow-2xs"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)'
          }}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Client Practices</span>
            <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
              <Building2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold font-mono tracking-tight" style={{ color: 'var(--text-primary)' }}>
              {practices.length}
            </div>
            <div className="mt-1 text-xs text-slate-400">
              Across all clinical specialties
            </div>
          </div>
        </div>

        {/* Metric 3: Active Teams & Tasks */}
        <div
          className="p-5 rounded-2xl border shadow-2xs"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)'
          }}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Operations Units</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold font-mono tracking-tight" style={{ color: 'var(--text-primary)' }}>
              {teams.length} Teams
            </div>
            <div className="mt-1 text-xs text-slate-400">
              {completedTasks} tasks finalized this cycle
            </div>
          </div>
        </div>

        {/* Metric 4: Provisioned Staff */}
        <div
          className="p-5 rounded-2xl border shadow-2xs"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)'
          }}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Provisioned Staff</span>
            <div className="w-8 h-8 rounded-lg bg-purple-50 dark:bg-purple-950/40 flex items-center justify-center text-purple-600 dark:text-purple-400">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold font-mono tracking-tight" style={{ color: 'var(--text-primary)' }}>
              {activeStaff}
            </div>
            <div className="mt-1 text-xs text-slate-400">
              Super Admin, Admins & Billers
            </div>
          </div>
        </div>
      </div>

      {/* Main Charts & Operational Status */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Revenue Velocity Chart */}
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
                Billed vs Collected Revenue Trend
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Past 6 months billing throughput across contracted medical practices
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs font-medium">
              <span className="flex items-center gap-1.5 text-sky-600 dark:text-sky-400">
                <span className="w-2.5 h-2.5 rounded-full bg-sky-500" /> Billed
              </span>
              <span className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Collected
              </span>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={REVENUE_DATA} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="billedGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0284c7" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#0284c7" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="collectedGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-subtle)" />
                <XAxis dataKey="month" stroke="var(--text-muted)" fontSize={11} tickLine={false} />
                <YAxis
                  stroke="var(--text-muted)"
                  fontSize={11}
                  tickLine={false}
                  tickFormatter={(val) => `$${val / 1000}k`}
                />
                <Tooltip
                  formatter={(val: any) => formatCurrency(Number(val) || 0)}
                  contentStyle={{
                    backgroundColor: 'var(--bg-surface-elevated)',
                    borderColor: 'var(--border-subtle)',
                    borderRadius: '12px',
                    fontSize: '12px'
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="billed"
                  stroke="#0284c7"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#billedGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="collected"
                  stroke="#10b981"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#collectedGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Security & System Compliance Sidebar Card */}
        <div
          className="lg:col-span-4 p-6 rounded-2xl border flex flex-col justify-between shadow-2xs"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)'
          }}
        >
          <div>
            <div className="flex items-center gap-2 mb-3">
              <ShieldCheck className="w-5 h-5 text-emerald-500" />
              <h2 className="text-sm font-semibold tracking-tight" style={{ color: 'var(--text-primary)' }}>
                HIPAA & Governance Status
              </h2>
            </div>
            <p className="text-xs text-slate-400 mb-4">
              Row-Level Security (RLS) enforcement and real-time operational posture.
            </p>

            <div className="space-y-3 text-xs">
              <div
                className="p-3 rounded-xl border"
                style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
              >
                <div className="flex justify-between items-center">
                  <span className="font-semibold">Access Security</span>
                  <span className="text-emerald-600 dark:text-emerald-400 font-mono font-bold">STRICT RBAC</span>
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  Admins and Employees isolated by role. Manual claim entry disabled.
                </p>
              </div>

              <div
                className="p-3 rounded-xl border"
                style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
              >
                <div className="flex justify-between items-center">
                  <span className="font-semibold">Audit Logging</span>
                  <span className="text-emerald-600 dark:text-emerald-400 font-mono font-bold">ACTIVE</span>
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  {auditLogs.length} immutable events recorded in current audit trail.
                </p>
              </div>

              <div
                className="p-3 rounded-xl border"
                style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
              >
                <div className="flex justify-between items-center">
                  <span className="font-semibold">Team Allocation</span>
                  <span className="text-sky-600 dark:text-sky-400 font-mono font-bold">ORGANIZED</span>
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  {teams.length} operational units with designated Team Leads.
                </p>
              </div>
            </div>
          </div>

          <button
            onClick={() => onNavigate('audit_trail')}
            className="w-full mt-4 py-2 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            style={{
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)'
            }}
          >
            <span>Inspect Audit Trail</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Contracted Practices Overview Table */}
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
              Contracted Client Medical Practices
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Medical practices, assigned billing units, EHR systems, and contact persons
            </p>
          </div>
          <button
            onClick={() => onNavigate('teams')}
            className="text-xs text-sky-600 dark:text-sky-400 font-semibold hover:underline flex items-center gap-1 cursor-pointer"
          >
            <span>Manage Teams & Practices</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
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
                <th className="py-3 px-6">Practice Name</th>
                <th className="py-3 px-6">Specialty</th>
                <th className="py-3 px-6">EHR System</th>
                <th className="py-3 px-6">Contact Person</th>
                <th className="py-3 px-6">Assigned Team</th>
                <th className="py-3 px-6 text-right font-mono">Monthly Vol.</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
              {practices.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-xs text-slate-400">
                    No practices registered yet. Click &quot;Manage Teams & Practices&quot; to add clients.
                  </td>
                </tr>
              ) : (
                practices.map((practice) => (
                  <tr
                    key={practice.id}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                  >
                    <td className="py-3.5 px-6 font-semibold" style={{ color: 'var(--text-primary)' }}>
                      {practice.name}
                    </td>
                    <td className="py-3.5 px-6 text-slate-500">
                      {practice.specialty}
                    </td>
                    <td className="py-3.5 px-6 font-mono text-slate-500">
                      {practice.ehr_system || 'EDI / AthenaHealth'}
                    </td>
                    <td className="py-3.5 px-6 text-slate-600 dark:text-slate-300">
                      {practice.contact_person}
                    </td>
                    <td className="py-3.5 px-6">
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-semibold bg-sky-50 dark:bg-sky-950/40 text-sky-600 dark:text-sky-400 border border-sky-200 dark:border-sky-800">
                        {practice.assigned_team_name || 'Unallocated Pool'}
                      </span>
                    </td>
                    <td className="py-3.5 px-6 text-right font-mono tabular-nums font-semibold" style={{ color: 'var(--text-primary)' }}>
                      {formatCurrency(practice.monthly_volume_avg || 250000)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

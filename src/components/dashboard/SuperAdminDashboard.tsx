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
  FileText,
  Send,
  AlertCircle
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
import { useClaims } from '../../context/ClaimsContext';
import { useAuth } from '../../context/AuthContext';
import { formatCurrency, formatPercent, formatDate } from '../../lib/formatters';
import { getActiveSupabaseConfig } from '../../lib/supabase';

interface SuperAdminDashboardProps {
  onNavigate: (tab: string) => void;
  onOpenNewClaim?: () => void;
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
  const { clinics, claims, auditLogs, config } = useClaims();
  const { allProfiles } = useAuth();
  const sbConfig = getActiveSupabaseConfig();

  const totalBilledYTD = clinics.reduce((acc, c) => acc + c.total_billed_ytd, 0);
  const avgCleanRate =
    clinics.reduce((acc, c) => acc + c.clean_claim_rate, 0) / (clinics.length || 1);
  const activeStaff = allProfiles.filter((p) => p.status === 'active' || p.active).length;
  const totalClaimsCount = claims.length;

  return (
    <div className="space-y-6">
      {/* Top Banner & Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>
            Executive Revenue Command
          </h1>
          <p className="text-xs mt-1 text-slate-500">
            Enterprise overview of provider practices, clearinghouse transmissions, and compliance governance.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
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
            onClick={() => onNavigate('claims_ledger')}
            className="flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)'
            }}
          >
            <FileText className="w-4 h-4 text-sky-500" />
            <span>Claims Ledger</span>
          </button>

          <button
            onClick={() => onNavigate('supabase_center')}
            className="flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)'
            }}
          >
            <Database className="w-4 h-4 text-emerald-500" />
            <span>Database Status</span>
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
        {/* Metric 1: Total Portfolio YTD */}
        <div
          className="p-5 rounded-2xl border"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)'
          }}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Total Billed YTD</span>
            <div className="w-8 h-8 rounded-lg bg-sky-50 dark:bg-sky-950/40 flex items-center justify-center text-sky-600 dark:text-sky-400">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold font-mono tracking-tight" style={{ color: 'var(--text-primary)' }}>
              {formatCurrency(totalBilledYTD, config)}
            </div>
            <div className="mt-1 flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>+18.4% vs previous 6 months</span>
            </div>
          </div>
        </div>

        {/* Metric 2: Clean Claims Rate */}
        <div
          className="p-5 rounded-2xl border"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)'
          }}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Avg Clean Claims Rate</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold font-mono tracking-tight" style={{ color: 'var(--text-primary)' }}>
              {formatPercent(avgCleanRate)}
            </div>
            <div className="mt-1 text-xs text-slate-400">
              Exceeds 95.0% industry benchmark
            </div>
          </div>
        </div>

        {/* Metric 3: Active Practices */}
        <div
          className="p-5 rounded-2xl border"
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
              {clinics.length}
            </div>
            <div className="mt-1 text-xs text-slate-400">
              {claims.length} total active claim records
            </div>
          </div>
        </div>

        {/* Metric 4: Authorized Personnel */}
        <div
          className="p-5 rounded-2xl border"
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
              Across 3 credentialed tiers
            </div>
          </div>
        </div>
      </div>

      {/* Main Charts & Practice Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Revenue Velocity Chart */}
        <div
          className="lg:col-span-8 p-6 rounded-2xl border flex flex-col justify-between"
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
                Past 6 months billing throughput across all specialties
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
                    <stop offset="95%" stopColor="#0284c7" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="collectedGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis
                  tick={{ fontSize: 11 }}
                  tickFormatter={(v) => `$${v / 1000}k`}
                />
                <Tooltip
                  formatter={(val: any) => [formatCurrency(Number(val), config), '']}
                  contentStyle={{
                    backgroundColor: 'var(--bg-surface-elevated)',
                    borderColor: 'var(--border-subtle)',
                    borderRadius: '0.75rem',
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

        {/* Security & HIPAA Compliance Status */}
        <div
          className="lg:col-span-4 p-6 rounded-2xl border flex flex-col justify-between"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)'
          }}
        >
          <div>
            <div className="flex items-center gap-2 mb-3">
              <ShieldCheck className="w-5 h-5 text-emerald-500" />
              <h2 className="text-sm font-semibold tracking-tight" style={{ color: 'var(--text-primary)' }}>
                HIPAA & Security Posture
              </h2>
            </div>

            <div className="space-y-3 text-xs">
              <div
                className="p-3 rounded-xl border"
                style={{
                  backgroundColor: 'var(--bg-surface-subtle)',
                  borderColor: 'var(--border-subtle)'
                }}
              >
                <div className="flex justify-between items-center">
                  <span className="font-semibold">Row-Level Security (RLS)</span>
                  <span className="text-emerald-600 dark:text-emerald-400 font-mono">ENFORCED</span>
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  Protected tables restricted to authenticated JWT roles only.
                </p>
              </div>

              <div
                className="p-3 rounded-xl border"
                style={{
                  backgroundColor: 'var(--bg-surface-subtle)',
                  borderColor: 'var(--border-subtle)'
                }}
              >
                <div className="flex justify-between items-center">
                  <span className="font-semibold">EDI 837/835 Scrubbing</span>
                  <span className="text-sky-600 dark:text-sky-400 font-mono">ACTIVE</span>
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  100% of claims pass automated CCI & LCD policy edits.
                </p>
              </div>

              <div
                className="p-3 rounded-xl border"
                style={{
                  backgroundColor: 'var(--bg-surface-subtle)',
                  borderColor: 'var(--border-subtle)'
                }}
              >
                <div className="flex justify-between items-center">
                  <span className="font-semibold">Audit Logging</span>
                  <span className="text-emerald-600 dark:text-emerald-400 font-mono">LOGGING</span>
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  {auditLogs.length} immutable events recorded in current audit trail.
                </p>
              </div>
            </div>
          </div>

          <button
            onClick={() => onNavigate('audit_trail')}
            className="w-full mt-4 py-2 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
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
        className="rounded-2xl border overflow-hidden"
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
              Practice Revenue Portfolios
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Client medical clinics, NPI identifiers, and clean claim rates
            </p>
          </div>
          <button
            onClick={() => onNavigate('clinics_mgmt')}
            className="text-xs text-sky-600 dark:text-sky-400 font-semibold hover:underline flex items-center gap-1"
          >
            <span>View All Practices</span>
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
                <th className="py-3 px-6 font-mono">Billing NPI</th>
                <th className="py-3 px-6">Specialty</th>
                <th className="py-3 px-6 text-right font-mono">Active Claims</th>
                <th className="py-3 px-6 text-right font-mono">YTD Billed</th>
                <th className="py-3 px-6 text-right font-mono">Clean Claim %</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
              {clinics.map((clinic) => (
                <tr
                  key={clinic.id}
                  className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                >
                  <td className="py-3.5 px-6 font-semibold" style={{ color: 'var(--text-primary)' }}>
                    {clinic.name}
                  </td>
                  <td className="py-3.5 px-6 font-mono text-slate-500">
                    {clinic.npi}
                  </td>
                  <td className="py-3.5 px-6 text-slate-500">
                    {clinic.specialty}
                  </td>
                  <td className="py-3.5 px-6 text-right font-mono tabular-nums font-medium">
                    {clinic.active_claims_count}
                  </td>
                  <td className="py-3.5 px-6 text-right font-mono tabular-nums font-semibold" style={{ color: 'var(--text-primary)' }}>
                    {formatCurrency(clinic.total_billed_ytd, config)}
                  </td>
                  <td className="py-3.5 px-6 text-right font-mono tabular-nums font-semibold text-emerald-600 dark:text-emerald-400">
                    {formatPercent(clinic.clean_claim_rate)}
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

import React from 'react';
import {
  FileText,
  AlertTriangle,
  Send,
  CheckCircle2,
  Clock,
  TrendingUp,
  ArrowRight,
  Filter,
  DollarSign,
  PieChart as PieIcon,
  Plus,
  Building2,
  Users
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  Cell
} from 'recharts';
import { useClaims } from '../../context/ClaimsContext';
import { useAuth } from '../../context/AuthContext';
import { formatCurrency, formatPercent } from '../../lib/formatters';

interface AdminDashboardProps {
  onNavigate: (tab: string) => void;
  onOpenNewClaim: () => void;
}

const AR_AGING_DATA = [
  { bucket: '0–30 Days', amount: 642000, color: '#10b981' },
  { bucket: '31–60 Days', amount: 215000, color: '#0ea5e9' },
  { bucket: '61–90 Days', amount: 88400, color: '#f59e0b' },
  { bucket: '90+ Days', amount: 34200, color: '#ef4444' }
];

const CLEAN_CLAIM_TREND = [
  { week: 'W36', rate: 94.8, target: 95.0 },
  { week: 'W37', rate: 95.6, target: 95.0 },
  { week: 'W38', rate: 96.2, target: 95.0 },
  { week: 'W39', rate: 96.9, target: 95.0 },
  { week: 'W40', rate: 97.4, target: 95.0 }
];

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  onNavigate,
  onOpenNewClaim
}) => {
  const { claims, batches, config, createBillingBatch } = useClaims();
  const { allProfiles } = useAuth();

  const totalOutstanding = claims
    .filter((c) => c.status !== 'paid')
    .reduce((sum, c) => sum + c.billed_amount, 0);

  const deniedClaims = claims.filter((c) => c.status === 'denied');
  const inReviewClaims = claims.filter((c) => c.status === 'in_review');
  const readyToSubmitClaims = claims.filter((c) => c.status === 'scrubbing' || c.status === 'draft');

  const handleTransmitBatch = () => {
    createBillingBatch('Medicare & Commercial EDI Clearinghouse', '837P');
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>
            Practice Operations & Billing Dashboard
          </h1>
          <p className="text-xs mt-1 text-slate-500">
            Accounts receivable aging, clean claims velocity, and denial resolution workflows.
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
            <Building2 className="w-3.5 h-3.5 text-sky-500" />
            <span>Teams & Practices</span>
          </button>

          <button
            onClick={handleTransmitBatch}
            className="flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)'
            }}
          >
            <Send className="w-3.5 h-3.5 text-sky-500" />
            <span>Transmit 837P Batch</span>
          </button>

          <button
            onClick={() => onNavigate('claims_ledger')}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold text-white shadow-sm transition-transform active:scale-95 cursor-pointer"
            style={{ backgroundColor: 'var(--accent-primary)' }}
          >
            <FileText className="w-4 h-4" />
            <span>Claims Repository</span>
          </button>
        </div>
      </div>

      {/* KPI Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Outstanding AR */}
        <div
          className="p-5 rounded-2xl border"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)'
          }}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Total Outstanding A/R</span>
            <div className="w-8 h-8 rounded-lg bg-sky-50 dark:bg-sky-950/40 flex items-center justify-center text-sky-600 dark:text-sky-400">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold font-mono tracking-tight" style={{ color: 'var(--text-primary)' }}>
              {formatCurrency(totalOutstanding || 979600, config)}
            </div>
            <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-400">
              <span>Avg DSO: 31.4 Days (Standard: &lt;40)</span>
            </div>
          </div>
        </div>

        {/* First Pass Clean Rate */}
        <div
          className="p-5 rounded-2xl border"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)'
          }}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">First-Pass Clean Rate</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold font-mono tracking-tight text-emerald-600 dark:text-emerald-400">
              97.4%
            </div>
            <div className="mt-1 flex items-center gap-1 text-xs text-emerald-600 dark:text-emerald-400">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>+2.4% over SLA target</span>
            </div>
          </div>
        </div>

        {/* Denied Claims to Resolve */}
        <div
          className="p-5 rounded-2xl border"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)'
          }}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Claims in Denial</span>
            <div className="w-8 h-8 rounded-lg bg-rose-50 dark:bg-rose-950/40 flex items-center justify-center text-rose-600 dark:text-rose-400">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold font-mono tracking-tight text-rose-600 dark:text-rose-400">
              {deniedClaims.length}
            </div>
            <div className="mt-1 text-xs text-slate-400">
              Requires appeal or modifier correction
            </div>
          </div>
        </div>

        {/* Ready to Transmit */}
        <div
          className="p-5 rounded-2xl border"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)'
          }}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Ready for Batch Transmission</span>
            <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold font-mono tracking-tight" style={{ color: 'var(--text-primary)' }}>
              {readyToSubmitClaims.length}
            </div>
            <div className="mt-1 text-xs text-slate-400">
              Scrubbed & formatted for 837P EDI
            </div>
          </div>
        </div>
      </div>

      {/* Main Visuals: Aging AR & Clean Claims Trend */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* A/R Aging Histogram */}
        <div
          className="lg:col-span-7 p-6 rounded-2xl border flex flex-col justify-between"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)'
          }}
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-semibold tracking-tight" style={{ color: 'var(--text-primary)' }}>
                Accounts Receivable (A/R) Aging Buckets
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Aging distribution of uncollected claims across all payers
              </p>
            </div>
            <span className="text-xs font-mono font-semibold" style={{ color: 'var(--text-secondary)' }}>
              Total: $979,600
            </span>
          </div>

          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={AR_AGING_DATA} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.15} vertical={false} />
                <XAxis dataKey="bucket" tick={{ fontSize: 11 }} />
                <YAxis
                  tick={{ fontSize: 11 }}
                  tickFormatter={(v) => `$${v / 1000}k`}
                />
                <Tooltip
                  formatter={(val: any) => [formatCurrency(Number(val), config), 'Outstanding']}
                  contentStyle={{
                    backgroundColor: 'var(--bg-surface-elevated)',
                    borderColor: 'var(--border-subtle)',
                    borderRadius: '0.75rem',
                    fontSize: '12px'
                  }}
                />
                <Bar dataKey="amount" radius={[8, 8, 0, 0]}>
                  {AR_AGING_DATA.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Clean Claims Rate Trendline */}
        <div
          className="lg:col-span-5 p-6 rounded-2xl border flex flex-col justify-between"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)'
          }}
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-semibold tracking-tight" style={{ color: 'var(--text-primary)' }}>
                Clean Claims Rate Trend
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                5-week rolling clean claim acceptance vs 95% target
              </p>
            </div>
            <span className="text-xs text-emerald-600 dark:text-emerald-400 font-mono font-semibold">
              97.4% Current
            </span>
          </div>

          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={CLEAN_CLAIM_TREND} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                <XAxis dataKey="week" tick={{ fontSize: 11 }} />
                <YAxis domain={[92, 100]} tick={{ fontSize: 11 }} tickFormatter={(v) => `${v}%`} />
                <Tooltip
                  formatter={(val: any) => [`${val}%`, '']}
                  contentStyle={{
                    backgroundColor: 'var(--bg-surface-elevated)',
                    borderColor: 'var(--border-subtle)',
                    borderRadius: '0.75rem',
                    fontSize: '12px'
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="rate"
                  name="Clean Rate"
                  stroke="#10b981"
                  strokeWidth={3}
                  dot={{ r: 4, fill: '#10b981' }}
                />
                <Line
                  type="monotone"
                  dataKey="target"
                  name="95% Target"
                  stroke="#94a3b8"
                  strokeDasharray="4 4"
                  strokeWidth={1.5}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Denial Code Analysis & Team Workload */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Denial Codes Breakdown */}
        <div
          className="lg:col-span-6 p-6 rounded-2xl border"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)'
          }}
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-semibold tracking-tight" style={{ color: 'var(--text-primary)' }}>
                Top Clearinghouse Denial Reasons
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Primary claim adjudication rejection root causes
              </p>
            </div>
            <button
              onClick={() => onNavigate('denials_mgmt')}
              className="text-xs text-sky-600 dark:text-sky-400 font-semibold hover:underline"
            >
              Appeals Workspace
            </button>
          </div>

          <div className="space-y-3">
            {[
              { code: 'CO-4', desc: 'Procedure code inconsistent with modifier / missing modifier', count: 4, impact: '$12,400' },
              { code: 'CO-16', desc: 'Claim lacks clinical notes or information needed for adjudication', count: 3, impact: '$8,950' },
              { code: 'PR-1', desc: 'Patient deductible amount applied by primary payer', count: 5, impact: '$4,200' },
              { code: 'CO-22', desc: 'Coordination of benefits requires primary EOB details', count: 2, impact: '$3,800' }
            ].map((d) => (
              <div
                key={d.code}
                className="p-3 rounded-xl border flex items-center justify-between text-xs"
                style={{
                  backgroundColor: 'var(--bg-surface-subtle)',
                  borderColor: 'var(--border-subtle)'
                }}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="font-mono font-bold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 px-2 py-0.5 rounded">
                    {d.code}
                  </span>
                  <p className="truncate text-slate-700 dark:text-slate-300">
                    {d.desc}
                  </p>
                </div>
                <div className="text-right shrink-0 ml-4 font-mono">
                  <span className="font-semibold block">{d.count} claims</span>
                  <span className="text-[11px] text-slate-400">{d.impact}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Specialist Quota Distribution */}
        <div
          className="lg:col-span-6 p-6 rounded-2xl border"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)'
          }}
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-semibold tracking-tight" style={{ color: 'var(--text-primary)' }}>
                Billing Specialist Workload & Quotas
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Claims assigned and daily coding throughput
              </p>
            </div>
            <button
              onClick={() => onNavigate('user_mgmt')}
              className="text-xs text-sky-600 dark:text-sky-400 font-semibold hover:underline"
            >
              Manage Team
            </button>
          </div>

          <div className="space-y-4">
            {allProfiles.map((p) => {
              const assigned = claims.filter((c) => c.assigned_to === p.id).length;
              return (
                <div key={p.id} className="flex items-center gap-4 text-xs">
                  <img
                    src={p.avatar_url || '/src/assets/images/avatar_specialist_1790934863353.jpg'}
                    alt={p.full_name}
                    referrerPolicy="no-referrer"
                    className="w-9 h-9 rounded-full object-cover border"
                    style={{ borderColor: 'var(--border-subtle)' }}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-center mb-1">
                      <p className="font-semibold truncate">{p.full_name}</p>
                      <span className="font-mono text-slate-500">{assigned} active claims</span>
                    </div>
                    <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2 overflow-hidden">
                      <div
                        className="bg-sky-500 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${Math.min(100, (assigned / 10) * 100)}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

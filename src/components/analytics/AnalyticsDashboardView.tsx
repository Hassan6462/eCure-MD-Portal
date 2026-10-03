import React, { useState } from 'react';
import { useOperations } from '../../context/OperationsContext';
import { useAuth } from '../../context/AuthContext';
import { formatCurrency, formatPercent } from '../../lib/formatters';
import {
  TrendingUp,
  DollarSign,
  Users,
  Clock,
  Download,
  Printer,
  Calendar,
  Award,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';

export const AnalyticsDashboardView: React.FC = () => {
  const { monthlyReports, attendanceRecords, screenTimeToday, settings } = useOperations();
  const { allProfiles, role, user } = useAuth();

  const [dateRange, setDateRange] = useState('6m');
  const [revenueTarget, setRevenueTarget] = useState(600000);

  // Revenue per employee data
  const revenueByEmployee = [
    { name: 'Jordan Tyler (Cardiology)', code: 'EC-108', revenue: 148500, cleanRate: 98.4, screenHours: 6.8 },
    { name: 'Samantha Hayes (Orthopedics)', code: 'EC-115', revenue: 132000, cleanRate: 96.8, screenHours: 6.2 },
    { name: 'David Kim (Oncology)', code: 'EC-122', revenue: 164000, cleanRate: 98.9, screenHours: 7.1 },
    { name: 'Arthur Sterling (Specialty)', code: 'EC-001', revenue: 112000, cleanRate: 97.5, screenHours: 6.0 }
  ];

  const totalMonthlyRevenue = revenueByEmployee.reduce((acc, e) => acc + e.revenue, 0);
  const targetProgress = Math.min(100, Math.round((totalMonthlyRevenue / revenueTarget) * 100));

  // Punctuality trendline
  const punctualityTrend = [
    { week: 'Week 1', onTimeRate: 96.2, lateArrivals: 3 },
    { week: 'Week 2', onTimeRate: 95.8, lateArrivals: 4 },
    { week: 'Week 3', onTimeRate: 97.5, lateArrivals: 2 },
    { week: 'Week 4', onTimeRate: 98.1, lateArrivals: 1 }
  ];

  const handleExportCSV = () => {
    const headers = ['Staff Member,Employee Code,Monthly Billed Collections,Clean Claims %,Active Worktime (h)'];
    const rows = revenueByEmployee.map((e) =>
      `"${e.name}","${e.code}","${e.revenue}","${e.cleanRate}%","${e.screenHours}"`
    );
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers, ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `eCure_Executive_Analytics_Report_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>
            Enterprise Performance Analytics & Revenue Intelligence
          </h1>
          <p className="text-xs mt-1 text-slate-500">
            Cross-departmental productivity, billing yield, punctuality trends, and active screen compliance.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
          >
            <Download className="w-3.5 h-3.5 text-slate-400" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={handlePrint}
            className="flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
          >
            <Printer className="w-3.5 h-3.5 text-slate-400" />
            <span>Print Report</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl border" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Total Billed Yield</span>
            <DollarSign className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-bold font-mono tracking-tight mt-2" style={{ color: 'var(--text-primary)' }}>
            {formatCurrency(totalMonthlyRevenue)}
          </div>
          <div className="mt-1 flex items-center gap-1.5 text-xs text-emerald-600 font-semibold font-mono">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>+14.2% vs previous cycle</span>
          </div>
        </div>

        <div className="p-5 rounded-2xl border" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Revenue Target Progress</span>
            <Award className="w-4 h-4 text-sky-500" />
          </div>
          <div className="text-2xl font-bold font-mono tracking-tight mt-2" style={{ color: 'var(--text-primary)' }}>
            {targetProgress}%
          </div>
          <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2 mt-2 overflow-hidden">
            <div className="bg-sky-500 h-2 rounded-full" style={{ width: `${targetProgress}%` }} />
          </div>
          <span className="text-[10px] text-slate-400 mt-1 block font-mono">
            Target: {formatCurrency(revenueTarget)}
          </span>
        </div>

        <div className="p-5 rounded-2xl border" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Corporate On-Time Rate</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-bold font-mono text-emerald-600 dark:text-emerald-400 mt-2">
            97.8%
          </div>
          <span className="text-xs text-slate-400 mt-1 block">
            Exceeds 95% punctuality SLA
          </span>
        </div>

        <div className="p-5 rounded-2xl border" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Active Screen Compliance</span>
            <Clock className="w-4 h-4 text-purple-500" />
          </div>
          <div className="text-2xl font-bold font-mono text-purple-600 dark:text-purple-400 mt-2">
            6.5h Avg
          </div>
          <span className="text-xs text-slate-400 mt-1 block">
            Standard: {Math.floor(settings.min_daily_screen_minutes / 60)}h/day
          </span>
        </div>
      </div>

      {/* Main Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Revenue by Specialist Bar Chart */}
        <div
          className="lg:col-span-7 p-6 rounded-2xl border flex flex-col justify-between"
          style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-semibold tracking-tight" style={{ color: 'var(--text-primary)' }}>
                Monthly Collections by Billing Specialist
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Billed revenues reported for {settings.company_name} portfolios
              </p>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={revenueByEmployee} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.15} vertical={false} />
                <XAxis dataKey="code" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `$${v / 1000}k`} />
                <Tooltip
                  formatter={(val: any) => [formatCurrency(Number(val)), 'Yield']}
                  contentStyle={{
                    backgroundColor: 'var(--bg-surface-elevated)',
                    borderColor: 'var(--border-subtle)',
                    borderRadius: '0.75rem',
                    fontSize: '12px'
                  }}
                />
                <Bar dataKey="revenue" fill="#0284c7" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Punctuality Trend Line */}
        <div
          className="lg:col-span-5 p-6 rounded-2xl border flex flex-col justify-between"
          style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-semibold tracking-tight" style={{ color: 'var(--text-primary)' }}>
                Corporate Punctuality Rate Trend
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Weekly arrival adherence on office workstations
              </p>
            </div>
            <span className="text-xs font-mono font-bold text-emerald-600">98.1% W4</span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={punctualityTrend} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                <XAxis dataKey="week" tick={{ fontSize: 11 }} />
                <YAxis domain={[90, 100]} tick={{ fontSize: 11 }} tickFormatter={(v) => `${v}%`} />
                <Tooltip
                  formatter={(val: any) => [`${val}%`, 'On-Time']}
                  contentStyle={{
                    backgroundColor: 'var(--bg-surface-elevated)',
                    borderColor: 'var(--border-subtle)',
                    borderRadius: '0.75rem',
                    fontSize: '12px'
                  }}
                />
                <Line type="monotone" dataKey="onTimeRate" stroke="#10b981" strokeWidth={3} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Leaderboard Table */}
      <div
        className="rounded-2xl border overflow-hidden"
        style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
      >
        <div className="px-6 py-4 border-b flex items-center justify-between" style={{ borderColor: 'var(--border-subtle)' }}>
          <div className="flex items-center gap-2">
            <Award className="w-4 h-4 text-amber-500" />
            <h2 className="text-sm font-semibold tracking-tight" style={{ color: 'var(--text-primary)' }}>
              Top Billing Performers Leaderboard
            </h2>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead
              className="border-b text-slate-400 font-medium font-mono"
              style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
            >
              <tr>
                <th className="py-3 px-6">Rank & Biller</th>
                <th className="py-3 px-6 font-mono">Employee Code</th>
                <th className="py-3 px-6 text-right font-mono">Total Billed Yield</th>
                <th className="py-3 px-6 text-right font-mono">Clean Claim Rate</th>
                <th className="py-3 px-6 text-right font-mono">Screen Compliance</th>
                <th className="py-3 px-6">Performance Status</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
              {revenueByEmployee.map((e, idx) => (
                <tr key={e.code} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                  <td className="py-3.5 px-6 font-semibold" style={{ color: 'var(--text-primary)' }}>
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-slate-100 dark:bg-slate-800 font-mono text-center leading-5 text-[11px] font-bold">
                        {idx + 1}
                      </span>
                      <span>{e.name}</span>
                    </div>
                  </td>
                  <td className="py-3.5 px-6 font-mono text-sky-600 dark:text-sky-400 font-bold">
                    {e.code}
                  </td>
                  <td className="py-3.5 px-6 text-right font-mono font-bold" style={{ color: 'var(--text-primary)' }}>
                    {formatCurrency(e.revenue)}
                  </td>
                  <td className="py-3.5 px-6 text-right font-mono text-emerald-600 font-bold">
                    {formatPercent(e.cleanRate)}
                  </td>
                  <td className="py-3.5 px-6 text-right font-mono">
                    {e.screenHours}h / day
                  </td>
                  <td className="py-3.5 px-6">
                    <span className="inline-flex items-center gap-1.5 text-emerald-600 font-semibold text-xs">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Exceeding Benchmark</span>
                    </span>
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

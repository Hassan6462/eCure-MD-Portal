import React, { useState, useMemo } from 'react';
import {
  FileText,
  Filter,
  Download,
  Plus,
  Search,
  CheckCircle2,
  AlertTriangle,
  Send,
  Eye,
  Building2,
  ArrowUpDown
} from 'lucide-react';
import { useClaims } from '../../context/ClaimsContext';
import { useAuth } from '../../context/AuthContext';
import { ClaimStatusBadge } from '../common/ClaimStatusBadge';
import { formatCurrency, formatDate } from '../../lib/formatters';
import { Claim, ClaimStatus } from '../../types';

interface ClaimsLedgerProps {
  onOpenNewClaim: () => void;
  onSelectClaim: (claim: Claim) => void;
  initialFilter?: string;
}

export const ClaimsLedger: React.FC<ClaimsLedgerProps> = ({
  onOpenNewClaim,
  onSelectClaim,
  initialFilter = 'all'
}) => {
  const { claims, clinics, config, submitClaim, scrubClaim } = useClaims();
  const { role } = useAuth();

  const [statusFilter, setStatusFilter] = useState<string>(initialFilter);
  const [clinicFilter, setClinicFilter] = useState<string>('all');
  const [payerFilter, setPayerFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortField, setSortField] = useState<'claim_number' | 'billed_amount' | 'date_of_service'>('date_of_service');
  const [sortAsc, setSortAsc] = useState<boolean>(false);

  // Filtered and sorted claims
  const filteredClaims = useMemo(() => {
    return claims.filter((claim) => {
      // Status filter
      if (statusFilter !== 'all' && claim.status !== statusFilter) return false;

      // Clinic filter
      if (clinicFilter !== 'all' && claim.clinic_id !== clinicFilter) return false;

      // Payer filter
      if (payerFilter !== 'all' && !claim.payer_name.toLowerCase().includes(payerFilter.toLowerCase())) return false;

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesPatient = claim.patient_name.toLowerCase().includes(q);
        const matchesClaimNum = claim.claim_number.toLowerCase().includes(q);
        const matchesPatientId = claim.patient_id.toLowerCase().includes(q);
        const matchesCPT = (claim.cpt_codes || []).some((c: any) =>
          (c?.code || c?.cpt_code || (typeof c === 'string' ? c : '')).toLowerCase().includes(q) ||
          (c?.description || '').toLowerCase().includes(q)
        );
        const matchesICD = (claim.icd10_codes || []).some((icd: any) =>
          (typeof icd === 'string' ? icd : icd?.code || '').toLowerCase().includes(q)
        );
        if (!matchesPatient && !matchesClaimNum && !matchesPatientId && !matchesCPT && !matchesICD) {
          return false;
        }
      }

      return true;
    }).sort((a, b) => {
      let valA: any = a[sortField];
      let valB: any = b[sortField];
      if (sortField === 'billed_amount') {
        return sortAsc ? valA - valB : valB - valA;
      }
      return sortAsc
        ? String(valA).localeCompare(String(valB))
        : String(valB).localeCompare(String(valA));
    });
  }, [claims, statusFilter, clinicFilter, payerFilter, searchQuery, sortField, sortAsc]);

  const totalBilled = filteredClaims.reduce((sum, c) => sum + c.billed_amount, 0);

  const handleExportCSV = () => {
    const headers = ['Claim Number,Patient Name,DOB,Payer,Clinic,DOS,Billed Amount,Status,Assigned To'];
    const rows = filteredClaims.map((c) =>
      `"${c.claim_number}","${c.patient_name}","${c.patient_dob}","${c.payer_name}","${c.clinic_name}","${c.date_of_service}","${c.billed_amount}","${c.status}","${c.assigned_to_name || ''}"`
    );
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers, ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `AegisMed_Claims_Ledger_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const statusTabs: { id: string; label: string }[] = [
    { id: 'all', label: 'All Claims' },
    { id: 'draft', label: 'Draft / Unscrubbed' },
    { id: 'scrubbing', label: 'Ready to Transmit' },
    { id: 'submitted', label: 'Submitted' },
    { id: 'in_review', label: 'In Review' },
    { id: 'paid', label: 'Paid' },
    { id: 'denied', label: 'Denied' },
    { id: 'appealed', label: 'Appealed' }
  ];

  return (
    <div className="space-y-6">
      {/* Header & Main Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>
            Claims Master Ledger
          </h1>
          <p className="text-xs mt-1 text-slate-500">
            Real-time CMS-1500 clinical claims repository with clearinghouse adjudication status.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)'
            }}
          >
            <Download className="w-3.5 h-3.5 text-slate-400" />
            <span>Export CSV</span>
          </button>

          {role === 'employee' && (
            <button
              onClick={onOpenNewClaim}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold text-white shadow-sm transition-transform active:scale-95 cursor-pointer"
              style={{ backgroundColor: 'var(--accent-primary)' }}
            >
              <Plus className="w-4 h-4" />
              <span>New Claim Entry</span>
            </button>
          )}
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div
        className="p-4 rounded-2xl border space-y-4"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)'
        }}
      >
        {/* Interactive Segmented Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar text-xs">
          {statusTabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3 py-1.5 rounded-lg font-medium whitespace-nowrap transition-colors cursor-pointer ${
                statusFilter === tab.id
                  ? 'bg-sky-500 text-white font-semibold shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Secondary Filter Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
          {/* Search Input */}
          <div className="sm:col-span-6 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by patient name, claim #, CPT (e.g. 99214), or Dx..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-xl border text-xs outline-none focus:ring-2 focus:ring-sky-500"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)'
              }}
            />
          </div>

          {/* Practice Filter */}
          <div className="sm:col-span-3">
            <select
              value={clinicFilter}
              onChange={(e) => setClinicFilter(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border text-xs outline-none"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)'
              }}
            >
              <option value="all">All Medical Practices</option>
              {clinics.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Payer Filter */}
          <div className="sm:col-span-3">
            <select
              value={payerFilter}
              onChange={(e) => setPayerFilter(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border text-xs outline-none"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-subtle)'
              }}
            >
              <option value="all">All Payers</option>
              <option value="Medicare">Medicare</option>
              <option value="Blue Cross">Blue Cross Blue Shield</option>
              <option value="Aetna">Aetna</option>
              <option value="UnitedHealthcare">UnitedHealthcare</option>
              <option value="Cigna">Cigna</option>
              <option value="Humana">Humana</option>
            </select>
          </div>
        </div>

        {/* Ledger Summary Stats */}
        <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t font-mono" style={{ borderColor: 'var(--border-subtle)' }}>
          <span>Showing {filteredClaims.length} of {claims.length} claims</span>
          <span className="font-semibold text-slate-900 dark:text-slate-100">
            Subtotal: {formatCurrency(totalBilled, config)}
          </span>
        </div>
      </div>

      {/* Main Claims Table */}
      <div
        className="rounded-2xl border overflow-hidden"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)'
        }}
      >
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
                <th
                  onClick={() => {
                    setSortField('claim_number');
                    setSortAsc(!sortAsc);
                  }}
                  className="py-3 px-5 font-mono cursor-pointer hover:text-slate-700 dark:hover:text-slate-200"
                >
                  <div className="flex items-center gap-1">
                    <span>Claim #</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th className="py-3 px-5">Patient Name</th>
                <th className="py-3 px-5">Practice / Clinic</th>
                <th className="py-3 px-5">Primary Payer</th>
                <th
                  onClick={() => {
                    setSortField('date_of_service');
                    setSortAsc(!sortAsc);
                  }}
                  className="py-3 px-5 font-mono cursor-pointer hover:text-slate-700 dark:hover:text-slate-200"
                >
                  <div className="flex items-center gap-1">
                    <span>DOS</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th className="py-3 px-5">Codes (CPT / Dx)</th>
                <th
                  onClick={() => {
                    setSortField('billed_amount');
                    setSortAsc(!sortAsc);
                  }}
                  className="py-3 px-5 text-right font-mono cursor-pointer hover:text-slate-700 dark:hover:text-slate-200"
                >
                  <div className="flex items-center justify-end gap-1">
                    <span>Billed</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th className="py-3 px-5">Status</th>
                <th className="py-3 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
              {filteredClaims.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-slate-400">
                    No claims match your active filters or search term.
                  </td>
                </tr>
              ) : (
                filteredClaims.map((claim) => (
                  <tr
                    key={claim.id}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-3 px-5 font-mono font-medium text-sky-600 dark:text-sky-400">
                      {claim.claim_number}
                    </td>
                    <td className="py-3 px-5">
                      <div className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                        {claim.patient_name}
                      </div>
                      <div className="text-[11px] text-slate-400 font-mono">
                        DOB: {formatDate(claim.patient_dob)}
                      </div>
                    </td>
                    <td className="py-3 px-5 text-slate-600 dark:text-slate-300 max-w-[160px] truncate">
                      {claim.clinic_name}
                    </td>
                    <td className="py-3 px-5 text-slate-600 dark:text-slate-300">
                      {claim.payer_name}
                    </td>
                    <td className="py-3 px-5 font-mono text-slate-500">
                      {formatDate(claim.date_of_service)}
                    </td>
                    <td className="py-3 px-5">
                      <div className="font-mono text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                        {(claim.cpt_codes || []).map((c: any) => c?.code || c?.cpt_code || (typeof c === 'string' ? c : '99213')).join(', ') || '99213'}
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono truncate max-w-[120px]">
                        {(claim.icd10_codes || []).map((icd: any) => typeof icd === 'string' ? icd : icd?.code || 'I10').join(', ') || 'I10'}
                      </div>
                    </td>
                    <td className="py-3 px-5 text-right font-mono tabular-nums font-semibold" style={{ color: 'var(--text-primary)' }}>
                      {formatCurrency(claim.billed_amount, config)}
                    </td>
                    <td className="py-3 px-5">
                      <ClaimStatusBadge status={claim.status} />
                    </td>
                    <td className="py-3 px-5 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => onSelectClaim(claim)}
                          className="p-1.5 rounded-lg border text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                          style={{ borderColor: 'var(--border-subtle)' }}
                          title="Inspect Claim"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        {claim.status === 'draft' && (
                          <button
                            onClick={() => scrubClaim(claim.id)}
                            className="px-2 py-1 rounded-lg bg-sky-50 dark:bg-sky-950/40 text-sky-600 dark:text-sky-400 font-semibold border border-sky-200 dark:border-sky-800 hover:bg-sky-100 transition-colors text-[11px]"
                          >
                            Scrub
                          </button>
                        )}
                        {claim.status === 'scrubbing' && (
                          <button
                            onClick={() => submitClaim(claim.id)}
                            className="px-2 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 font-semibold border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100 transition-colors text-[11px]"
                          >
                            Submit
                          </button>
                        )}
                      </div>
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

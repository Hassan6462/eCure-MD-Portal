import React, { useState } from 'react';
import { useClaims } from '../../context/ClaimsContext';
import { formatCurrency, formatDateTime } from '../../lib/formatters';
import { Send, CheckCircle2, AlertCircle, FileCheck, ArrowUpRight } from 'lucide-react';

export const BatchesView: React.FC = () => {
  const { batches, createBillingBatch, config } = useClaims();
  const [isTransmitting, setIsTransmitting] = useState(false);

  const handleTransmit = async (type: '837P' | '837I' | '835_ERA') => {
    setIsTransmitting(true);
    await createBillingBatch('Medicare & Commercial Clearinghouse', type);
    setIsTransmitting(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>
            EDI 837/835 Clearinghouse Batches
          </h1>
          <p className="text-xs mt-1 text-slate-500">
            Electronic claims transmission batches and 835 Electronic Remittance Advice (ERA) automated deposits.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => handleTransmit('837P')}
            disabled={isTransmitting}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold text-white shadow-sm transition-transform active:scale-95 cursor-pointer disabled:opacity-50"
            style={{ backgroundColor: 'var(--accent-primary)' }}
          >
            <Send className="w-4 h-4" />
            <span>Transmit Professional 837P Batch</span>
          </button>
        </div>
      </div>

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
                <th className="py-3 px-6 font-mono">Batch Number</th>
                <th className="py-3 px-6">EDI Standard</th>
                <th className="py-3 px-6">Payer Clearinghouse</th>
                <th className="py-3 px-6 text-center font-mono">Claims Count</th>
                <th className="py-3 px-6 text-right font-mono">Gross Dollar Volume</th>
                <th className="py-3 px-6">Transmission Status</th>
                <th className="py-3 px-6 font-mono">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
              {batches.map((b) => (
                <tr
                  key={b.id}
                  className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <td className="py-3.5 px-6 font-mono font-semibold text-sky-600 dark:text-sky-400">
                    {b.batch_number}
                  </td>
                  <td className="py-3.5 px-6 font-mono font-bold">
                    <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800">
                      {b.edi_type}
                    </span>
                  </td>
                  <td className="py-3.5 px-6 text-slate-600 dark:text-slate-300">
                    {b.clearinghouse || b.payer_group}
                  </td>
                  <td className="py-3.5 px-6 text-center font-mono tabular-nums font-semibold">
                    {b.total_claims ?? b.claims_count ?? 0} ({b.accepted_count ?? b.claims_count ?? 0} accepted)
                  </td>
                  <td className="py-3.5 px-6 text-right font-mono tabular-nums font-bold" style={{ color: 'var(--text-primary)' }}>
                    {formatCurrency(b.total_amount ?? b.total_billed ?? 0, config)}
                  </td>
                  <td className="py-3.5 px-6">
                    <span className="inline-flex items-center gap-1.5 font-medium text-emerald-600 dark:text-emerald-400">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      <span className="capitalize">{b.status}</span>
                    </span>
                  </td>
                  <td className="py-3.5 px-6 font-mono text-slate-400">
                    {formatDateTime(b.created_at)}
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

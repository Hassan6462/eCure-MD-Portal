import React, { useState } from 'react';
import { useOperations } from '../../context/OperationsContext';
import { formatDateTime } from '../../lib/formatters';
import { ShieldCheck, Search, Filter } from 'lucide-react';

export const AuditLogsView: React.FC = () => {
  const { auditLogs } = useOperations();
  const [search, setSearch] = useState('');

  const filteredLogs = auditLogs.filter((log) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      (log.actor_name || '').toLowerCase().includes(q) ||
      (log.action || '').toLowerCase().includes(q) ||
      (log.target_id || log.target || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>
            HIPAA Security & Operational Audit Trail
          </h1>
          <p className="text-xs mt-1 text-slate-500">
            Immutable log of all claim modifications, EDI transmissions, credential changes, and access events.
          </p>
        </div>

        <div className="w-full sm:w-64">
          <input
            type="text"
            placeholder="Search audit trail..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border text-xs outline-none"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)'
            }}
          />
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
                <th className="py-3 px-6 font-mono">Timestamp</th>
                <th className="py-3 px-6">Actor</th>
                <th className="py-3 px-6">Role</th>
                <th className="py-3 px-6 font-mono">Action</th>
                <th className="py-3 px-6">Target Entity</th>
                <th className="py-3 px-6 font-mono">IP Address</th>
                <th className="py-3 px-6">Audit Payload</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
              {filteredLogs.map((log) => (
                <tr
                  key={log.id}
                  className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <td className="py-3.5 px-6 font-mono text-slate-500">
                    {formatDateTime(log.timestamp || log.created_at)}
                  </td>
                  <td className="py-3.5 px-6 font-semibold" style={{ color: 'var(--text-primary)' }}>
                    {log.actor_name}
                  </td>
                  <td className="py-3.5 px-6">
                    <span className="font-mono text-[10px] uppercase font-bold text-sky-600 dark:text-sky-400">
                      {log.actor_role}
                    </span>
                  </td>
                  <td className="py-3.5 px-6 font-mono font-bold text-slate-700 dark:text-slate-300">
                    {log.action}
                  </td>
                  <td className="py-3.5 px-6 text-slate-600 dark:text-slate-400">
                    {log.target_entity || log.target}: <span className="font-mono font-medium">{log.target_id || log.id}</span>
                  </td>
                  <td className="py-3.5 px-6 font-mono text-slate-400">
                    {log.ip_address || '127.0.0.1'}
                  </td>
                  <td className="py-3.5 px-6 font-mono text-[11px] text-slate-400 max-w-xs truncate">
                    {log.details ? JSON.stringify(log.details) : '—'}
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

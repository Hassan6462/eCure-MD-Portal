import React, { useState } from 'react';
import { useOperations } from '../../context/OperationsContext';
import { useAuth } from '../../context/AuthContext';
import { formatDateTime } from '../../lib/formatters';
import { PriorityLevel } from '../../types';
import { Radio, Plus, AlertTriangle, Bell, Megaphone } from 'lucide-react';
import { Modal } from '../common/Modal';

export const AnnouncementsView: React.FC = () => {
  const { announcements, createAnnouncement } = useOperations();
  const { role, user } = useAuth();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [priority, setPriority] = useState<PriorityLevel>('normal');

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;

    await createAnnouncement(title, body, priority);
    setTitle('');
    setBody('');
    setPriority('normal');
    setIsModalOpen(false);
  };

  const getPriorityBadge = (p: PriorityLevel) => {
    switch (p) {
      case 'urgent':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold font-mono bg-rose-50 dark:bg-rose-950/40 text-rose-600 border border-rose-200 dark:border-rose-900">URGENT</span>;
      case 'high':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold font-mono bg-amber-50 dark:bg-amber-950/40 text-amber-600 border border-amber-200 dark:border-amber-900">HIGH PRIORITY</span>;
      case 'normal':
      default:
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold font-mono bg-sky-50 dark:bg-sky-950/40 text-sky-600 border border-sky-200 dark:border-sky-900">GENERAL</span>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>
            Corporate Broadcast Announcements
          </h1>
          <p className="text-xs mt-1 text-slate-500">
            Official company notifications, regulatory policy updates, and clinical schedule notices.
          </p>
        </div>

        {role !== 'employee' && (
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold text-white shadow-sm cursor-pointer transition-transform active:scale-95"
            style={{ backgroundColor: 'var(--accent-primary)' }}
          >
            <Plus className="w-4 h-4" />
            <span>Post Announcement</span>
          </button>
        )}
      </div>

      <div className="space-y-4">
        {announcements.map((anc) => (
          <div
            key={anc.id}
            className="p-6 rounded-2xl border space-y-3"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <Megaphone className="w-5 h-5 text-sky-500 shrink-0" />
                <h3 className="font-bold text-sm tracking-tight" style={{ color: 'var(--text-primary)' }}>
                  {anc.title}
                </h3>
              </div>
              <div className="flex items-center gap-2">
                {getPriorityBadge(anc.priority)}
                <span className="text-[11px] font-mono text-slate-400">
                  {formatDateTime(anc.created_at)}
                </span>
              </div>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
              {anc.body}
            </p>

            <div className="pt-2 border-t text-[11px] text-slate-400 font-mono" style={{ borderColor: 'var(--border-subtle)' }}>
              Posted by {anc.created_by_name || 'Administration'}
            </div>
          </div>
        ))}
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Post Corporate Broadcast Announcement"
        subtitle="Dispatches real-time alert to all employee portals"
        maxWidth="md"
      >
        <form onSubmit={handleCreate} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold mb-1">Announcement Headline *</label>
            <input
              type="text"
              placeholder="e.g. CMS 2027 E/M Coding Guideline Review"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="w-full px-3 py-2 rounded-xl border outline-none"
              style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
            />
          </div>

          <div>
            <label className="block font-semibold mb-1">Priority Level *</label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as PriorityLevel)}
              className="w-full px-3 py-2 rounded-xl border outline-none font-medium"
              style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
            >
              <option value="normal">Normal / General Notice</option>
              <option value="high">High Priority</option>
              <option value="urgent">Urgent Compliance Directive</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold mb-1">Full Announcement Body *</label>
            <textarea
              rows={4}
              placeholder="Enter announcement details, directives, or operational guidelines..."
              value={body}
              onChange={(e) => setBody(e.target.value)}
              required
              className="w-full p-3 rounded-xl border outline-none text-xs"
              style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
            />
          </div>

          <div className="pt-3 border-t flex justify-end gap-3" style={{ borderColor: 'var(--border-subtle)' }}>
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 rounded-xl border text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl text-xs font-semibold text-white shadow-sm cursor-pointer"
              style={{ backgroundColor: 'var(--accent-primary)' }}
            >
              Publish Broadcast
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

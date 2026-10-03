import React from 'react';
import { useOperations } from '../../context/OperationsContext';
import { useAuth } from '../../context/AuthContext';
import { Clock, PauseCircle, PlayCircle, ShieldCheck } from 'lucide-react';

export const ScreenTimeTrackerBar: React.FC = () => {
  const { screenTimeToday, isScreenTrackingPaused, settings } = useOperations();
  const { user } = useAuth();

  if (!user || user.role !== 'employee') return null;

  const activeSeconds = screenTimeToday?.active_seconds || 0;
  const activeMinutes = Math.floor(activeSeconds / 60);
  const hours = Math.floor(activeMinutes / 60);
  const minutes = activeMinutes % 60;

  const targetMinutes = settings.min_daily_screen_minutes || 360; // 6 hours
  const progressPercent = Math.min(100, Math.round((activeMinutes / targetMinutes) * 100));
  const isGoalReached = activeMinutes >= targetMinutes;

  return (
    <div
      className="px-4 py-2 rounded-xl border flex items-center justify-between text-xs backdrop-blur-md shadow-xs"
      style={{
        backgroundColor: 'var(--bg-surface-elevated)',
        borderColor: 'var(--border-subtle)'
      }}
    >
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1.5 font-mono">
          <Clock className="w-4 h-4 text-sky-500" />
          <span className="font-bold text-sm" style={{ color: 'var(--text-primary)' }}>
            {hours}h {minutes}m
          </span>
          <span className="text-slate-400 text-[11px]">/ {Math.floor(targetMinutes / 60)}h Target</span>
        </div>

        {isScreenTrackingPaused ? (
          <span className="inline-flex items-center gap-1 text-[11px] font-mono text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 px-2 py-0.5 rounded-full border border-amber-200 dark:border-amber-800">
            <PauseCircle className="w-3 h-3" />
            <span>Paused (Idle &gt;5m or Tab Hidden)</span>
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 text-[11px] font-mono text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800">
            <PlayCircle className="w-3 h-3 text-emerald-500 animate-pulse" />
            <span>Tracking Active Time</span>
          </span>
        )}
      </div>

      <div className="flex items-center gap-3 w-48 hidden sm:flex">
        <div className="flex-1 bg-slate-200 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
          <div
            className={`h-2 rounded-full transition-all duration-500 ${
              isGoalReached ? 'bg-emerald-500' : 'bg-sky-500'
            }`}
            style={{ width: `${progressPercent}%` }}
          />
        </div>
        <span className="font-mono text-[11px] font-bold text-slate-500 shrink-0">
          {progressPercent}%
        </span>
      </div>
    </div>
  );
};

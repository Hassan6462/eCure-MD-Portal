import React, { useState, useRef, useEffect } from 'react';
import {
  Menu,
  Bell,
  Search,
  Check,
  LogOut,
  ChevronDown,
  Clock,
  Palette,
  Shield,
  Sliders,
  Database,
  MonitorCheck,
  AlertTriangle,
  KeyRound,
  FileCode,
  User,
  Phone
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useOperations } from '../../context/OperationsContext';
import { Role } from '../../types';
import { formatDateTime } from '../../lib/formatters';

interface TopBarProps {
  currentTab: string;
  onOpenMobileMenu: () => void;
  onOpenSettings: () => void;
  onOpenSupabase: () => void;
  onOpenPasswordChange: () => void;
  onOpenEditProfile: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  currentTab,
  onOpenMobileMenu,
  onOpenSettings,
  onOpenSupabase,
  onOpenPasswordChange,
  onOpenEditProfile,
  searchQuery,
  onSearchChange
}) => {
  const { user, role, logout, switchRole, updateUserProfile, notifications, markNotificationAsRead, clearAllNotifications } = useAuth();
  const { theme, setTheme, availableThemes } = useTheme();
  const { settings, currentWorkstation } = useOperations();

  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [themeMenuOpen, setThemeMenuOpen] = useState(false);

  const userMenuRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const themeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (themeRef.current && !themeRef.current.contains(e.target as Node)) {
        setThemeMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const unreadNotifications = notifications.filter((n) => !n.read);

  const getBreadcrumbTitle = () => {
    switch (currentTab) {
      case 'superadmin_overview': return 'Executive Command';
      case 'admin_dashboard': return 'Operations Dashboard';
      case 'employee_workspace': return 'Specialist Workspace';
      case 'admin_management': return 'Admins Management';
      case 'user_mgmt': return 'Staff Directory';
      case 'workstations': return 'Office Workstations';
      case 'attendance_admin': return 'Attendance Administration';
      case 'attendance_employee': return 'Mark Workstation Attendance';
      case 'screentime_admin': return 'Active Screen Analytics';
      case 'payroll': return 'Payroll & Salary Ledger';
      case 'leaves': return 'Leave Requests & Approvals';
      case 'reports': return 'Monthly Revenue Reports';
      case 'analytics': return 'Performance Analytics';
      case 'messaging': return 'Team Realtime Chat';
      case 'announcements': return 'Corporate Announcements';
      case 'security_audit': return 'Security & RLS Audit';
      case 'portal_config': return 'Company Settings';
      default: return 'Portal Console';
    }
  };

  return (
    <header
      className="sticky top-0 z-30 h-16 px-4 md:px-6 flex items-center justify-between border-b backdrop-blur-md"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-subtle)'
      }}
    >
      {/* Zone 1: Brand & Breadcrumb */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={onOpenMobileMenu}
          className="md:hidden p-2 rounded-lg text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 text-xs md:text-sm truncate">
          <span className="font-bold tracking-tight hidden sm:inline text-slate-900 dark:text-slate-100">
            eCure Medical
          </span>
          <span className="text-slate-400 hidden sm:inline" aria-hidden="true">/</span>
          <span className="font-medium truncate text-sm" style={{ color: 'var(--text-primary)' }}>
            {getBreadcrumbTitle()}
          </span>
        </div>
      </div>

      {/* Zone 2: Workstation Status Indicator & Time */}
      <div className="hidden lg:flex items-center gap-4 text-xs font-mono">
        <div className="flex items-center gap-1.5 text-slate-500">
          <Clock className="w-3.5 h-3.5 text-slate-400" />
          <span>Shift {settings.shift_start.slice(0, 5)} EST</span>
          <span>·</span>
          <span>{settings.timezone.split('/')[1] || settings.timezone}</span>
        </div>

        <div
          className="px-2.5 py-1 rounded-full border text-[11px] flex items-center gap-1.5 font-bold"
          style={{
            backgroundColor: currentWorkstation ? 'rgba(16, 185, 129, 0.08)' : 'rgba(245, 158, 11, 0.08)',
            borderColor: currentWorkstation ? 'rgba(16, 185, 129, 0.25)' : 'rgba(245, 158, 11, 0.25)',
            color: currentWorkstation ? 'var(--status-success)' : 'var(--status-warning)'
          }}
        >
          <MonitorCheck className="w-3.5 h-3.5" />
          <span>{currentWorkstation ? currentWorkstation.label.slice(0, 22) : 'Unregistered Terminal'}</span>
        </div>
      </div>

      {/* Zone 3: Operations & User Actions */}
      <div className="flex items-center gap-2 md:gap-3">
        {/* Supabase Schema Modal Shortcut - Restricted to Superadmin only */}
        {role === 'superadmin' && (
          <button
            onClick={onOpenSupabase}
            className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
            title="Supabase Schema & Migration"
          >
            <Database className="w-3.5 h-3.5 text-emerald-500" />
            <span className="hidden md:inline">SQL Migration</span>
          </button>
        )}

        {/* Interactive Theme Switcher */}
        <div className="relative" ref={themeRef}>
          <button
            onClick={() => setThemeMenuOpen(!themeMenuOpen)}
            className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl border text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)'
            }}
            title="Switch Workspace Theme"
          >
            <span
              className="w-3 h-3 rounded-full border border-black/10 shrink-0 shadow-xs"
              style={{ backgroundColor: availableThemes.find((t) => t.id === theme)?.color || '#0284c7' }}
            />
            <span className="hidden sm:inline text-xs font-medium">
              {availableThemes.find((t) => t.id === theme)?.name || 'Theme'}
            </span>
            <ChevronDown className="w-3 h-3 text-slate-400" />
          </button>

          {themeMenuOpen && (
            <div
              className="absolute right-0 mt-2 w-56 rounded-2xl border shadow-2xl py-2 z-50 animate-in fade-in zoom-in-95"
              style={{ backgroundColor: 'var(--bg-surface-elevated)', borderColor: 'var(--border-subtle)' }}
            >
              <div className="px-3.5 py-1.5 border-b mb-1 text-[11px] font-semibold text-slate-400 uppercase tracking-wider font-mono">
                Select Portal Theme
              </div>
              {availableThemes.map((t) => (
                <button
                  key={t.id}
                  onClick={() => {
                    setTheme(t.id);
                    if (user) {
                      updateUserProfile({ theme: t.id });
                    }
                    setThemeMenuOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 text-xs transition-colors hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer ${
                    theme === t.id ? 'font-semibold text-sky-600 dark:text-sky-400 bg-sky-50/50 dark:bg-sky-950/20' : 'text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-black/10 shrink-0 shadow-xs"
                      style={{ backgroundColor: t.color }}
                    />
                    <div className="text-left">
                      <div className="font-medium text-xs leading-tight">{t.name}</div>
                      <div className="text-[10px] text-slate-400 leading-tight mt-0.5">{t.description}</div>
                    </div>
                  </div>
                  {theme === t.id && <Check className="w-4 h-4 text-sky-500 shrink-0 ml-2" />}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Notifications Bell */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setNotifOpen(!notifOpen)}
            className="p-2 rounded-lg border text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors relative"
            style={{ borderColor: 'var(--border-subtle)' }}
            aria-label="Notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadNotifications.length > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center animate-pulse">
                {unreadNotifications.length}
              </span>
            )}
          </button>

          {notifOpen && (
            <div
              className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl border shadow-xl z-50 overflow-hidden"
              style={{ backgroundColor: 'var(--bg-surface-elevated)', borderColor: 'var(--border-subtle)' }}
            >
              <div className="px-4 py-3 border-b flex items-center justify-between" style={{ borderColor: 'var(--border-subtle)' }}>
                <span className="text-xs font-semibold">Corporate Alerts</span>
                {unreadNotifications.length > 0 && (
                  <button onClick={clearAllNotifications} className="text-[11px] text-sky-600 dark:text-sky-400 hover:underline">
                    Mark all read
                  </button>
                )}
              </div>

              <div className="max-h-80 overflow-y-auto divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                {notifications.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-400">
                    No new corporate notifications.
                  </div>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      onClick={() => markNotificationAsRead(n.id)}
                      className={`p-3 text-xs transition-colors cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/60 ${
                        !n.read ? 'bg-sky-50/50 dark:bg-sky-950/20' : ''
                      }`}
                    >
                      <p className="font-semibold text-xs leading-snug">{n.text}</p>
                      <p className="text-[10px] mt-1 font-mono text-slate-400">
                        {formatDateTime(n.created_at)}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Account Menu */}
        <div className="relative" ref={userMenuRef}>
          <button
            onClick={() => setUserMenuOpen(!userMenuOpen)}
            className="flex items-center gap-2 p-1.5 rounded-xl border hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <img
              src={user?.avatar_url || '/src/assets/images/avatar_superadmin_1790934834073.jpg'}
              alt={user?.full_name || 'User'}
              referrerPolicy="no-referrer"
              className="w-7 h-7 rounded-full object-cover border"
              style={{ borderColor: 'var(--border-subtle)' }}
            />
            <span className="hidden md:inline text-xs font-semibold max-w-[120px] truncate">
              {user?.full_name}
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>

          {userMenuOpen && (
            <div
              className="absolute right-0 mt-2 w-64 rounded-2xl border shadow-2xl py-2 z-50 animate-in fade-in zoom-in-95"
              style={{ backgroundColor: 'var(--bg-surface-elevated)', borderColor: 'var(--border-subtle)' }}
            >
              <div className="px-4 py-3 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
                <p className="text-xs font-bold truncate">{user?.full_name}</p>
                <p className="text-[11px] text-slate-500 truncate mt-0.5">{user?.email}</p>
                {user?.phone && (
                  <p className="text-[10px] font-mono text-slate-400 flex items-center gap-1 mt-0.5">
                    <Phone className="w-3 h-3 text-slate-400 shrink-0" />
                    <span>{user.phone}</span>
                  </p>
                )}
                <div className="mt-1.5 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span className="text-[11px] font-mono uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    Role: {role} ({user?.employee_code})
                  </span>
                </div>
              </div>

              {/* Super Admin Role Preview (Restricted) */}
              {role === 'superadmin' && (
                <div className="p-2 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
                  <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider px-2 py-1 font-mono">
                    Super Admin View-As Mode:
                  </p>
                  <div className="grid grid-cols-3 gap-1">
                    {(['superadmin', 'admin', 'employee'] as Role[]).map((r) => (
                      <button
                        key={r}
                        onClick={() => {
                          switchRole(r);
                          setUserMenuOpen(false);
                        }}
                        className={`text-[11px] py-1.5 px-2 rounded-lg font-medium capitalize text-center transition-colors cursor-pointer ${
                          role === r
                            ? 'bg-sky-500 text-white font-semibold'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                        }`}
                      >
                        {r === 'superadmin' ? 'Executive' : r}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="p-1">
                <button
                  onClick={() => { onOpenEditProfile(); setUserMenuOpen(false); }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-left font-medium text-slate-800 dark:text-slate-200 cursor-pointer"
                >
                  <User className="w-4 h-4 text-sky-500" />
                  <span>Edit Profile & Phone</span>
                </button>
                {role === 'superadmin' && (
                  <>
                    <button
                      onClick={() => { onOpenSettings(); setUserMenuOpen(false); }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-xs rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-left cursor-pointer"
                    >
                      <Sliders className="w-4 h-4 text-slate-400" />
                      <span>Company Operational Settings</span>
                    </button>

                    <button
                      onClick={() => { onOpenSupabase(); setUserMenuOpen(false); }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-xs rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-left cursor-pointer"
                    >
                      <Database className="w-4 h-4 text-slate-400" />
                      <span>Master SQL Migration</span>
                    </button>
                  </>
                )}

                <button
                  onClick={() => { onOpenPasswordChange(); setUserMenuOpen(false); }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-left"
                >
                  <KeyRound className="w-4 h-4 text-slate-400" />
                  <span>Change Password</span>
                </button>
              </div>

              <div className="p-1 border-t mt-1" style={{ borderColor: 'var(--border-subtle)' }}>
                <button
                  onClick={() => { setUserMenuOpen(false); logout(); }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-rose-600 dark:text-rose-400 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors text-left"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out of Portal</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

import React from 'react';
import {
  LayoutDashboard,
  Users,
  MonitorCheck,
  CalendarCheck,
  Clock,
  DollarSign,
  FileSpreadsheet,
  MessageSquare,
  Megaphone,
  BarChart3,
  ShieldCheck,
  Sliders,
  ChevronLeft,
  ChevronRight,
  Stethoscope,
  Briefcase,
  UserCheck,
  Building2
} from 'lucide-react';
import { Role } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { useOperations } from '../../context/OperationsContext';

interface SidebarProps {
  currentTab: string;
  onSelectTab: (tab: string) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

interface NavItem {
  id: string;
  label: string;
  icon: React.ElementType;
  badge?: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  onSelectTab,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile
}) => {
  const { user, role } = useAuth();
  const { leaveRequests, workstations, teams } = useOperations();

  const pendingLeavesCount = leaveRequests.filter((l) => l.status === 'pending').length;
  const activeWorkstationsCount = workstations.filter((w) => w.status === 'active').length;

  const getNavItems = (): NavItem[] => {
    switch (role) {
      case 'superadmin':
        return [
          { id: 'superadmin_overview', label: 'Executive Overview', icon: LayoutDashboard },
          { id: 'teams', label: 'Teams & Practices', icon: Building2, badge: teams.length },
          { id: 'admin_management', label: 'Admins Directory', icon: UserCheck },
          { id: 'user_mgmt', label: 'Staff Directory', icon: Users },
          { id: 'workstations', label: 'Office Workstations', icon: MonitorCheck, badge: activeWorkstationsCount },
          { id: 'attendance_admin', label: 'Attendance Roster', icon: CalendarCheck },
          { id: 'screentime_admin', label: 'Active Screen Time', icon: Clock },
          { id: 'payroll', label: 'Payroll & Net Salary', icon: DollarSign },
          { id: 'leaves', label: 'Leave Quotas & Approvals', icon: Briefcase, badge: pendingLeavesCount },
          { id: 'reports', label: 'Monthly Revenue Reports', icon: FileSpreadsheet },
          { id: 'analytics', label: 'Executive Analytics', icon: BarChart3 },
          { id: 'messaging', label: 'Team Messaging', icon: MessageSquare },
          { id: 'announcements', label: 'Announcements', icon: Megaphone },
          { id: 'security_audit', label: 'Security & RLS Audit', icon: ShieldCheck },
          { id: 'portal_config', label: 'Company Settings', icon: Sliders }
        ];

      case 'admin':
        return [
          { id: 'admin_dashboard', label: 'Operations Dashboard', icon: LayoutDashboard },
          { id: 'teams', label: 'Teams & Practices', icon: Building2, badge: teams.length },
          { id: 'user_mgmt', label: 'Employee Provisioning', icon: Users },
          { id: 'workstations', label: 'Workstations Registry', icon: MonitorCheck, badge: activeWorkstationsCount },
          { id: 'attendance_admin', label: 'Attendance & Overrides', icon: CalendarCheck },
          { id: 'screentime_admin', label: 'Active Screen Time', icon: Clock },
          { id: 'leaves', label: 'Leave Approvals', icon: Briefcase, badge: pendingLeavesCount },
          { id: 'payroll', label: 'Payroll & Send Salary', icon: DollarSign },
          { id: 'reports', label: 'Monthly Reports', icon: FileSpreadsheet },
          { id: 'analytics', label: 'Performance Analytics', icon: BarChart3 },
          { id: 'messaging', label: 'Team Chat', icon: MessageSquare },
          { id: 'announcements', label: 'Announcements', icon: Megaphone },
          { id: 'security_audit', label: 'Audit Trail', icon: ShieldCheck }
        ];

      case 'employee':
      default:
        return [
          { id: 'employee_workspace', label: 'Specialist Workspace', icon: LayoutDashboard },
          { id: 'payroll', label: 'Salary & Disbursals', icon: DollarSign },
          { id: 'attendance_employee', label: 'Mark Attendance', icon: CalendarCheck },
          { id: 'leaves', label: 'My Leave Requests', icon: Briefcase },
          { id: 'reports', label: 'Upload Monthly Report', icon: FileSpreadsheet },
          { id: 'messaging', label: 'Team Chat & Files', icon: MessageSquare },
          { id: 'announcements', label: 'Announcements', icon: Megaphone }
        ];
    }
  };

  const navItems = getNavItems();

  const handleItemClick = (id: string) => {
    onSelectTab(id);
    onCloseMobile();
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 md:hidden backdrop-blur-xs"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`fixed md:sticky top-0 left-0 z-40 h-screen transition-all duration-200 ease-in-out border-r flex flex-col justify-between shrink-0 ${
          collapsed ? 'w-20' : 'w-64'
        } ${mobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}
        style={{
          backgroundColor: 'var(--sidebar-bg)',
          borderColor: 'var(--sidebar-border)'
        }}
      >
        {/* Brand Area */}
        <div
          className="h-16 px-4 flex items-center justify-between border-b shrink-0"
          style={{ borderColor: 'var(--sidebar-border)' }}
        >
          <div className="flex items-center gap-3 overflow-hidden">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center font-bold text-white shrink-0 shadow-sm"
              style={{ backgroundColor: 'var(--accent-primary)' }}
            >
              <Stethoscope className="w-5 h-5 text-white" />
            </div>
            {!collapsed && (
              <div className="truncate">
                <span className="font-bold text-sm tracking-tight block truncate text-slate-900 dark:text-slate-100">
                  eCure
                </span>
                <span className="text-[10px] block truncate font-mono text-slate-400">
                  Medical Billing Co.
                </span>
              </div>
            )}
          </div>

          <button
            onClick={onToggleCollapse}
            className="hidden md:flex p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title={collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
            aria-label={collapsed ? 'Expand' : 'Collapse'}
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Navigation Links */}
        <div className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          <div className="px-2 pb-2">
            {!collapsed && (
              <p
                className="text-[10px] font-semibold uppercase tracking-wider px-1 mb-1 font-mono text-slate-400"
              >
                {role === 'superadmin' ? 'Executive Governance' : role === 'admin' ? 'Practice Operations' : 'Employee Desk'}
              </p>
            )}
          </div>

          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleItemClick(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-all group relative ${
                  isActive
                    ? 'font-semibold shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                }`}
                style={
                  isActive
                    ? {
                        backgroundColor: 'var(--sidebar-active)',
                        color: 'var(--sidebar-active-text)'
                      }
                    : {}
                }
                title={collapsed ? item.label : undefined}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 transition-colors ${
                    isActive ? 'text-inherit' : 'text-slate-400 group-hover:text-slate-700 dark:group-hover:text-slate-200'
                  }`}
                />
                {!collapsed && (
                  <span className="truncate flex-1 text-left">{item.label}</span>
                )}
                {!collapsed && item.badge !== undefined && item.badge > 0 && (
                  <span
                    className="text-[10px] font-semibold tabular-nums px-1.5 py-0.5 rounded-md font-mono"
                    style={{
                      backgroundColor: isActive ? 'var(--accent-subtle)' : 'var(--border-subtle)',
                      color: isActive ? 'var(--accent-primary)' : 'var(--text-secondary)'
                    }}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* User Card */}
        <div
          className="p-3 border-t shrink-0"
          style={{ borderColor: 'var(--sidebar-border)' }}
        >
          <div
            className={`flex items-center gap-3 p-2 rounded-xl ${
              collapsed ? 'justify-center' : ''
            }`}
            style={{ backgroundColor: 'var(--bg-surface-subtle)' }}
          >
            <div className="relative shrink-0">
              <img
                src={user?.avatar_url || '/src/assets/images/avatar_superadmin_1790934834073.jpg'}
                alt={user?.full_name || 'User'}
                referrerPolicy="no-referrer"
                className="w-9 h-9 rounded-full object-cover border"
                style={{ borderColor: 'var(--border-subtle)' }}
              />
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-white dark:border-slate-900" />
            </div>

            {!collapsed && (
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold truncate leading-tight">{user?.full_name}</p>
                <p className="text-[10px] truncate uppercase tracking-wider font-mono text-slate-400 mt-0.5">
                  {role} · {user?.employee_code}
                </p>
              </div>
            )}
          </div>
        </div>
      </aside>
    </>
  );
};

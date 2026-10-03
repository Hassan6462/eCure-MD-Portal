import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';

// Dashboards
import { SuperAdminDashboard } from '../dashboard/SuperAdminDashboard';
import { AdminDashboard } from '../dashboard/AdminDashboard';
import { EmployeeDashboard } from '../dashboard/EmployeeDashboard';

// Workstations & Attendance
import { WorkstationsView } from '../workstations/WorkstationsView';
import { AttendanceAdminView } from '../attendance/AttendanceAdminView';
import { AttendanceEmployeeView } from '../attendance/AttendanceEmployeeView';

// Screen Time, Leaves, Payroll, Reports
import { ScreenTimeAdminView } from '../screentime/ScreenTimeAdminView';
import { ScreenTimeTrackerBar } from '../screentime/ScreenTimeTrackerBar';
import { LeavesView } from '../leaves/LeavesView';
import { PayrollView } from '../payroll/PayrollView';
import { MonthlyReportsView } from '../reports/MonthlyReportsView';

// Communication & Security
import { MessagingView } from '../chat/MessagingView';
import { AnnouncementsView } from '../announcements/AnnouncementsView';
import { SecurityAuditView } from '../security/SecurityAuditView';
import { AnalyticsDashboardView } from '../analytics/AnalyticsDashboardView';
import { UserManagementView } from '../users/UserManagementView';
import { TeamsManagementView } from '../teams/TeamsManagementView';
import { MyTeamView } from '../teams/MyTeamView';

// Audit Logs
import { AuditLogsView } from '../audit/AuditLogsView';

// Modals
import { PortalSettingsModal } from '../settings/PortalSettingsModal';
import { SupabaseSchemaModal } from '../settings/SupabaseSchemaModal';
import { ForcePasswordChangeModal } from '../modals/ForcePasswordChangeModal';
import { ChangePasswordModal } from '../modals/ChangePasswordModal';
import { ConsentNoticeModal } from '../modals/ConsentNoticeModal';
import { EditProfileModal } from '../modals/EditProfileModal';

export const Layout: React.FC = () => {
  const { role, user } = useAuth();

  // Navigation state defaults based on role
  const getDefaultTab = () => {
    switch (role) {
      case 'superadmin':
        return 'superadmin_overview';
      case 'admin':
        return 'admin_dashboard';
      case 'employee':
      default:
        return 'employee_workspace';
    }
  };

  const [currentTab, setCurrentTab] = useState<string>(getDefaultTab());
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Modals
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isSupabaseOpen, setIsSupabaseOpen] = useState(false);
  const [isPasswordChangeOpen, setIsPasswordChangeOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  // Sync default tab if role changes via switchRole
  React.useEffect(() => {
    setCurrentTab(getDefaultTab());
  }, [role]);

  const renderActiveView = () => {
    switch (currentTab) {
      // 1. Dashboards
      case 'superadmin_overview':
        return <SuperAdminDashboard onNavigate={setCurrentTab} />;

      case 'admin_dashboard':
        return <AdminDashboard onNavigate={setCurrentTab} />;

      case 'employee_workspace':
        return <EmployeeDashboard onNavigate={setCurrentTab} />;

      // 2. Teams & Daily Tasks
      case 'my_team':
        return <MyTeamView />;

      case 'teams':
      case 'clinics_mgmt':
        return <TeamsManagementView />;

      // 3. Staff Directory & Administration
      case 'admin_management':
        return <UserManagementView mode="admins" />;

      case 'user_mgmt':
        return <UserManagementView mode="employees" />;

      // 4. Workstations & Attendance
      case 'workstations':
        return <WorkstationsView />;

      case 'attendance_admin':
        return <AttendanceAdminView />;

      case 'attendance_employee':
        return <AttendanceEmployeeView />;

      // 5. Screen Time, Leaves, Payroll, Reports
      case 'screentime_admin':
        return <ScreenTimeAdminView />;

      case 'leaves':
        return <LeavesView />;

      case 'payroll':
        return <PayrollView />;

      case 'reports':
        return <MonthlyReportsView />;

      // 6. Analytics & Communication
      case 'analytics':
        return <AnalyticsDashboardView />;

      case 'messaging':
        return <MessagingView />;

      case 'announcements':
        return <AnnouncementsView />;

      // 7. Security Audit & Configuration
      case 'security_audit':
        return <SecurityAuditView />;

      case 'audit_trail':
        return <AuditLogsView />;

      case 'portal_config':
        if (role !== 'superadmin') {
          return <EmployeeDashboard onNavigate={setCurrentTab} />;
        }
        return (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-xl md:text-2xl font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>
                  Company & Regulatory Settings
                </h1>
                <p className="text-xs mt-1 text-slate-500">
                  Global parameters for shift hours, attendance penalties, screen quotas, and operational rules.
                </p>
              </div>
              <button
                onClick={() => setIsSettingsOpen(true)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-white shadow-sm cursor-pointer transition-transform active:scale-95"
                style={{ backgroundColor: 'var(--accent-primary)' }}
              >
                Edit Company Settings
              </button>
            </div>
            <PortalSettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
          </div>
        );

      case 'supabase_center':
        if (role !== 'superadmin') {
          return <EmployeeDashboard onNavigate={setCurrentTab} />;
        }
        return (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-xl md:text-2xl font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>
                  Supabase Database & Edge Functions
                </h1>
                <p className="text-xs mt-1 text-slate-500">
                  PostgreSQL schema, Row-Level Security (RLS) rules, Edge Functions, and connection management.
                </p>
              </div>
              <button
                onClick={() => setIsSupabaseOpen(true)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-white shadow-sm cursor-pointer"
                style={{ backgroundColor: 'var(--accent-primary)' }}
              >
                Open Schema Manager
              </button>
            </div>
            <SecurityAuditView />
          </div>
        );

      default:
        if (role === 'superadmin') return <SuperAdminDashboard onNavigate={setCurrentTab} />;
        if (role === 'admin') return <AdminDashboard onNavigate={setCurrentTab} />;
        return <EmployeeDashboard onNavigate={setCurrentTab} />;
    }
  };

  return (
    <div className="min-h-screen flex flex-row" style={{ backgroundColor: 'var(--bg-canvas)' }}>
      {/* Sidebar Navigation */}
      <Sidebar
        currentTab={currentTab}
        onSelectTab={setCurrentTab}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      {/* Main Viewport */}
      <div className="flex-1 flex flex-col min-w-0">
        <TopBar
          currentTab={currentTab}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onOpenSettings={() => setIsSettingsOpen(true)}
          onOpenSupabase={() => setIsSupabaseOpen(true)}
          onOpenPasswordChange={() => setIsPasswordChangeOpen(true)}
          onOpenEditProfile={() => setIsProfileOpen(true)}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
        />

        {/* Content Viewport */}
        <main className="flex-1 p-4 md:p-8 max-w-7xl w-full mx-auto space-y-6">
          {/* Employee Screen Time Tracker Widget Bar */}
          {role === 'employee' && (
            <div className="mb-2">
              <ScreenTimeTrackerBar />
            </div>
          )}

          <AnimatePresence mode="wait">
            <motion.div
              key={`${currentTab}_${role}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.15, ease: 'easeOut' }}
            >
              {renderActiveView()}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Modals & Dialogs */}
      {role === 'superadmin' && (
        <>
          <PortalSettingsModal
            isOpen={isSettingsOpen}
            onClose={() => setIsSettingsOpen(false)}
          />

          <SupabaseSchemaModal
            isOpen={isSupabaseOpen}
            onClose={() => setIsSupabaseOpen(false)}
          />
        </>
      )}

      <ChangePasswordModal
        isOpen={isPasswordChangeOpen}
        onClose={() => setIsPasswordChangeOpen(false)}
      />

      <EditProfileModal
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
      />

      <ForcePasswordChangeModal />
      <ConsentNoticeModal />
    </div>
  );
};

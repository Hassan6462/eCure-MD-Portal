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

// Claims & Clinics
import { ClaimsLedger } from '../claims/ClaimsLedger';
import { ClinicManagement } from '../clinics/ClinicManagement';
import { BatchesView } from '../batches/BatchesView';
import { AuditLogsView } from '../audit/AuditLogsView';

// Modals
import { NewClaimModal } from '../claims/NewClaimModal';
import { ClaimDetailModal } from '../claims/ClaimDetailModal';
import { PortalSettingsModal } from '../settings/PortalSettingsModal';
import { SupabaseSchemaModal } from '../settings/SupabaseSchemaModal';
import { ForcePasswordChangeModal } from '../modals/ForcePasswordChangeModal';
import { ChangePasswordModal } from '../modals/ChangePasswordModal';
import { ConsentNoticeModal } from '../modals/ConsentNoticeModal';
import { Claim } from '../../types';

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
  const [isNewClaimOpen, setIsNewClaimOpen] = useState(false);
  const [selectedClaim, setSelectedClaim] = useState<Claim | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isSupabaseOpen, setIsSupabaseOpen] = useState(false);
  const [isPasswordChangeOpen, setIsPasswordChangeOpen] = useState(false);

  // Sync default tab if role changes via switchRole
  React.useEffect(() => {
    setCurrentTab(getDefaultTab());
  }, [role]);

  const renderActiveView = () => {
    switch (currentTab) {
      // 1. Dashboards
      case 'superadmin_overview':
        return (
          <SuperAdminDashboard
            onNavigate={setCurrentTab}
            onOpenNewClaim={() => setIsNewClaimOpen(true)}
          />
        );

      case 'admin_dashboard':
        return (
          <AdminDashboard
            onNavigate={setCurrentTab}
            onOpenNewClaim={() => setIsNewClaimOpen(true)}
          />
        );

      case 'employee_workspace':
        return (
          <EmployeeDashboard
            onNavigate={setCurrentTab}
          />
        );

      // 2. Teams & Practice Management (Admin & SuperAdmin)
      case 'teams':
        return <TeamsManagementView />;

      // 3. Staff Management
      case 'admin_management':
        return <UserManagementView mode="admins" />;

      case 'user_mgmt':
        return <UserManagementView mode="employees" />;

      // 3. Workstations & Attendance
      case 'workstations':
        return <WorkstationsView />;

      case 'attendance_admin':
        return <AttendanceAdminView />;

      case 'attendance_employee':
        return <AttendanceEmployeeView />;

      // 4. Screen Time, Leaves, Payroll, Reports
      case 'screentime_admin':
        return <ScreenTimeAdminView />;

      case 'leaves':
        return <LeavesView />;

      case 'payroll':
        return <PayrollView />;

      case 'reports':
        return <MonthlyReportsView />;

      // 5. Analytics & Communication
      case 'analytics':
        return <AnalyticsDashboardView />;

      case 'messaging':
        return <MessagingView />;

      case 'announcements':
        return <AnnouncementsView />;

      // 6. Security Audit & Configuration
      case 'security_audit':
        return <SecurityAuditView />;

      case 'portal_config':
        return (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-xl md:text-2xl font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>
                  Company & Regulatory Settings
                </h1>
                <p className="text-xs mt-1 text-slate-500">
                  Global parameters for shift hours, attendance penalties, screen quotas, and clearinghouse rules.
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

      // 7. Clinical Claims Ledger
      case 'claims_ledger':
      case 'my_claims':
        return (
          <ClaimsLedger
            onOpenNewClaim={() => setIsNewClaimOpen(true)}
            onSelectClaim={(c) => setSelectedClaim(c)}
            initialFilter="all"
          />
        );

      case 'coding_center':
        return (
          <ClaimsLedger
            onOpenNewClaim={() => setIsNewClaimOpen(true)}
            onSelectClaim={(c) => setSelectedClaim(c)}
            initialFilter="draft"
          />
        );

      case 'denials_mgmt':
        return (
          <ClaimsLedger
            onOpenNewClaim={() => setIsNewClaimOpen(true)}
            onSelectClaim={(c) => setSelectedClaim(c)}
            initialFilter="denied"
          />
        );

      case 'clinics_mgmt':
        return <ClinicManagement />;

      case 'batches_mgmt':
        return <BatchesView />;

      case 'audit_trail':
        return <AuditLogsView />;

      case 'supabase_center':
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
        return (
          <ClaimsLedger
            onOpenNewClaim={() => setIsNewClaimOpen(true)}
            onSelectClaim={(c) => setSelectedClaim(c)}
          />
        );
    }
  };

  return (
    <div className="min-h-screen flex flex-row" style={{ backgroundColor: 'var(--bg-canvas)' }}>
      {/* Sidebar */}
      <Sidebar
        currentTab={currentTab}
        onSelectTab={setCurrentTab}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      {/* Main View Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <TopBar
          currentTab={currentTab}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onOpenSettings={() => setIsSettingsOpen(true)}
          onOpenSupabase={() => setIsSupabaseOpen(true)}
          onOpenPasswordChange={() => setIsPasswordChangeOpen(true)}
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
      <NewClaimModal
        isOpen={isNewClaimOpen}
        onClose={() => setIsNewClaimOpen(false)}
      />

      <ClaimDetailModal
        claim={selectedClaim}
        isOpen={!!selectedClaim}
        onClose={() => setSelectedClaim(null)}
      />

      <PortalSettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
      />

      <SupabaseSchemaModal
        isOpen={isSupabaseOpen}
        onClose={() => setIsSupabaseOpen(false)}
      />

      <ChangePasswordModal
        isOpen={isPasswordChangeOpen}
        onClose={() => setIsPasswordChangeOpen(false)}
      />

      <ForcePasswordChangeModal />
      <ConsentNoticeModal />
    </div>
  );
};

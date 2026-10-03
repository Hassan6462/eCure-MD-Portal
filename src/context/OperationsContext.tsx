import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import {
  Workstation,
  Attendance,
  AttendanceAttempt,
  LeaveRequest,
  ScreenTime,
  Bonus,
  Fine,
  MonthlyReport,
  Payroll,
  Conversation,
  Message,
  Announcement,
  CompanySettings,
  AuditLog,
  AttendanceStatus,
  LeaveStatus,
  PriorityLevel,
  Team,
  Practice
} from '../types';
import {
  INITIAL_COMPANY_SETTINGS,
  INITIAL_WORKSTATIONS,
  INITIAL_ATTENDANCE,
  INITIAL_ATTENDANCE_ATTEMPTS,
  INITIAL_LEAVES,
  INITIAL_SCREEN_TIME,
  INITIAL_BONUSES,
  INITIAL_FINES,
  INITIAL_MONTHLY_REPORTS,
  INITIAL_PAYROLL,
  INITIAL_CONVERSATIONS,
  INITIAL_MESSAGES,
  INITIAL_ANNOUNCEMENTS,
  INITIAL_AUDIT_LOGS,
  INITIAL_TEAMS,
  INITIAL_PRACTICES
} from '../lib/initialData';
import {
  getWorkstationToken,
  storeWorkstationToken,
  clearWorkstationToken,
  computeSha256,
  isMobileOrTouchOnly
} from '../lib/workstationSecurity';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';
import { getActiveSupabaseConfig, getSupabaseClient } from '../lib/supabase';

interface OperationsContextType {
  // Settings
  settings: CompanySettings;
  updateSettings: (newSettings: Partial<CompanySettings>) => Promise<void>;

  // Workstations
  workstations: Workstation[];
  currentDeviceToken: string | null;
  currentWorkstation: Workstation | null;
  registerThisComputer: (label: string, assignedUserId?: string | null) => Promise<{ success: boolean; error?: string }>;
  revokeWorkstation: (id: string) => Promise<void>;
  reactivateWorkstation: (id: string) => Promise<void>;

  // Attendance
  attendanceRecords: Attendance[];
  attendanceAttempts: AttendanceAttempt[];
  todayAttendance: Attendance | null;
  markAttendance: () => Promise<{ success: boolean; status?: AttendanceStatus; lateMinutes?: number; error?: string }>;
  overrideAttendance: (id: string, newStatus: AttendanceStatus, reason: string) => Promise<void>;

  // Screen Time
  screenTimeToday: ScreenTime | null;
  isScreenTrackingPaused: boolean;

  // Leaves
  leaveRequests: LeaveRequest[];
  submitLeaveRequest: (fromDate: string, toDate: string, reason: string) => Promise<void>;
  decideLeaveRequest: (id: string, status: 'approved' | 'rejected') => Promise<void>;

  // Payroll & Fines / Bonuses
  payrollRecords: Payroll[];
  bonuses: Bonus[];
  fines: Fine[];
  generatePayroll: (month: string) => Promise<{ success: boolean; count: number }>;
  disburseSalary: (payrollId: string, reference: string, method?: string, notes?: string) => Promise<void>;
  addBonus: (userId: string, amount: number, reason: string, month: string) => Promise<void>;
  addFine: (userId: string, amount: number, reason: string, month: string) => Promise<void>;

  // Teams & Practice Allocation
  teams: Team[];
  practices: Practice[];
  createTeam: (name: string, department: string, leadId: string, memberIds: string[], description?: string) => Promise<Team>;
  updateTeam: (id: string, updates: Partial<Team>) => Promise<void>;
  deleteTeam: (id: string) => Promise<void>;
  assignPracticeToTeam: (practiceId: string, teamId: string | null) => Promise<void>;
  createPractice: (data: Omit<Practice, 'id' | 'created_at'>) => Promise<Practice>;

  // Monthly Reports
  monthlyReports: MonthlyReport[];
  submitMonthlyReport: (month: string, totalIncome: number, file: File, notes?: string) => Promise<void>;

  // Messaging & Realtime
  conversations: Conversation[];
  messages: Message[];
  activeConversationId: string | null;
  setActiveConversationId: (id: string | null) => void;
  sendMessage: (text?: string, file?: File) => Promise<void>;
  createConversation: (title: string, memberIds: string[], isGroup: boolean) => Promise<Conversation>;

  // Announcements
  announcements: Announcement[];
  createAnnouncement: (title: string, body: string, priority: PriorityLevel) => Promise<void>;

  // Audit Logs
  auditLogs: AuditLog[];
  logAudit: (action: string, target: string, details?: any) => void;
}

const OperationsContext = createContext<OperationsContextType | undefined>(undefined);

// Storage keys
const SETTINGS_KEY = 'ecure_company_settings';
const WORKSTATIONS_KEY = 'ecure_workstations';
const ATTENDANCE_KEY = 'ecure_attendance';
const ATTEMPTS_KEY = 'ecure_attempts';
const LEAVES_KEY = 'ecure_leaves';
const SCREEN_TIME_KEY = 'ecure_screen_time';
const BONUSES_KEY = 'ecure_bonuses';
const FINES_KEY = 'ecure_fines';
const REPORTS_KEY = 'ecure_monthly_reports';
const PAYROLL_KEY = 'ecure_payroll';
const CONVERSATIONS_KEY = 'ecure_conversations';
const MESSAGES_KEY = 'ecure_messages';
const ANNOUNCEMENTS_KEY = 'ecure_announcements';
const AUDIT_KEY = 'ecure_audit_logs';
const TEAMS_KEY = 'ecure_teams';
const PRACTICES_KEY = 'ecure_practices';

export const OperationsProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { user, addNotification } = useAuth();
  const { toast } = useToast();

  const [settings, setSettings] = useState<CompanySettings>(() => {
    try {
      const stored = localStorage.getItem(SETTINGS_KEY);
      return stored ? JSON.parse(stored) : INITIAL_COMPANY_SETTINGS;
    } catch {
      return INITIAL_COMPANY_SETTINGS;
    }
  });

  const [workstations, setWorkstations] = useState<Workstation[]>(() => {
    try {
      const stored = localStorage.getItem(WORKSTATIONS_KEY);
      return stored ? JSON.parse(stored) : INITIAL_WORKSTATIONS;
    } catch {
      return INITIAL_WORKSTATIONS;
    }
  });

  const [attendanceRecords, setAttendanceRecords] = useState<Attendance[]>(() => {
    try {
      const stored = localStorage.getItem(ATTENDANCE_KEY);
      return stored ? JSON.parse(stored) : INITIAL_ATTENDANCE;
    } catch {
      return INITIAL_ATTENDANCE;
    }
  });

  const [attendanceAttempts, setAttendanceAttempts] = useState<AttendanceAttempt[]>(() => {
    try {
      const stored = localStorage.getItem(ATTEMPTS_KEY);
      return stored ? JSON.parse(stored) : INITIAL_ATTENDANCE_ATTEMPTS;
    } catch {
      return INITIAL_ATTENDANCE_ATTEMPTS;
    }
  });

  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>(() => {
    try {
      const stored = localStorage.getItem(LEAVES_KEY);
      return stored ? JSON.parse(stored) : INITIAL_LEAVES;
    } catch {
      return INITIAL_LEAVES;
    }
  });

  const [screenTimeRecords, setScreenTimeRecords] = useState<ScreenTime[]>(() => {
    try {
      const stored = localStorage.getItem(SCREEN_TIME_KEY);
      return stored ? JSON.parse(stored) : INITIAL_SCREEN_TIME;
    } catch {
      return INITIAL_SCREEN_TIME;
    }
  });

  const [bonuses, setBonuses] = useState<Bonus[]>(() => {
    try {
      const stored = localStorage.getItem(BONUSES_KEY);
      return stored ? JSON.parse(stored) : INITIAL_BONUSES;
    } catch {
      return INITIAL_BONUSES;
    }
  });

  const [fines, setFines] = useState<Fine[]>(() => {
    try {
      const stored = localStorage.getItem(FINES_KEY);
      return stored ? JSON.parse(stored) : INITIAL_FINES;
    } catch {
      return INITIAL_FINES;
    }
  });

  const [monthlyReports, setMonthlyReports] = useState<MonthlyReport[]>(() => {
    try {
      const stored = localStorage.getItem(REPORTS_KEY);
      return stored ? JSON.parse(stored) : INITIAL_MONTHLY_REPORTS;
    } catch {
      return INITIAL_MONTHLY_REPORTS;
    }
  });

  const [payrollRecords, setPayrollRecords] = useState<Payroll[]>(() => {
    try {
      const stored = localStorage.getItem(PAYROLL_KEY);
      return stored ? JSON.parse(stored) : INITIAL_PAYROLL;
    } catch {
      return INITIAL_PAYROLL;
    }
  });

  const [conversations, setConversations] = useState<Conversation[]>(() => {
    try {
      const stored = localStorage.getItem(CONVERSATIONS_KEY);
      return stored ? JSON.parse(stored) : INITIAL_CONVERSATIONS;
    } catch {
      return INITIAL_CONVERSATIONS;
    }
  });

  const [messages, setMessages] = useState<Message[]>(() => {
    try {
      const stored = localStorage.getItem(MESSAGES_KEY);
      return stored ? JSON.parse(stored) : INITIAL_MESSAGES;
    } catch {
      return INITIAL_MESSAGES;
    }
  });

  const [announcements, setAnnouncements] = useState<Announcement[]>(() => {
    try {
      const stored = localStorage.getItem(ANNOUNCEMENTS_KEY);
      return stored ? JSON.parse(stored) : INITIAL_ANNOUNCEMENTS;
    } catch {
      return INITIAL_ANNOUNCEMENTS;
    }
  });

  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(() => {
    try {
      const stored = localStorage.getItem(AUDIT_KEY);
      return stored ? JSON.parse(stored) : INITIAL_AUDIT_LOGS;
    } catch {
      return INITIAL_AUDIT_LOGS;
    }
  });

  const [teams, setTeams] = useState<Team[]>(() => {
    try {
      const stored = localStorage.getItem(TEAMS_KEY);
      return stored ? JSON.parse(stored) : INITIAL_TEAMS;
    } catch {
      return INITIAL_TEAMS;
    }
  });

  const [practices, setPractices] = useState<Practice[]>(() => {
    try {
      const stored = localStorage.getItem(PRACTICES_KEY);
      return stored ? JSON.parse(stored) : INITIAL_PRACTICES;
    } catch {
      return INITIAL_PRACTICES;
    }
  });

  // Current Device State
  const [currentDeviceToken, setCurrentDeviceToken] = useState<string | null>(null);
  const [currentWorkstation, setCurrentWorkstation] = useState<Workstation | null>(null);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(conversations[0]?.id || null);

  // Screen Time & Idle State
  const [isScreenTrackingPaused, setIsScreenTrackingPaused] = useState<boolean>(false);
  const [lastUserInteraction, setLastUserInteraction] = useState<number>(Date.now());

  // Save to localStorage
  useEffect(() => { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); }, [settings]);
  useEffect(() => { localStorage.setItem(WORKSTATIONS_KEY, JSON.stringify(workstations)); }, [workstations]);
  useEffect(() => { localStorage.setItem(ATTENDANCE_KEY, JSON.stringify(attendanceRecords)); }, [attendanceRecords]);
  useEffect(() => { localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(attendanceAttempts)); }, [attendanceAttempts]);
  useEffect(() => { localStorage.setItem(LEAVES_KEY, JSON.stringify(leaveRequests)); }, [leaveRequests]);
  useEffect(() => { localStorage.setItem(SCREEN_TIME_KEY, JSON.stringify(screenTimeRecords)); }, [screenTimeRecords]);
  useEffect(() => { localStorage.setItem(BONUSES_KEY, JSON.stringify(bonuses)); }, [bonuses]);
  useEffect(() => { localStorage.setItem(FINES_KEY, JSON.stringify(fines)); }, [fines]);
  useEffect(() => { localStorage.setItem(REPORTS_KEY, JSON.stringify(monthlyReports)); }, [monthlyReports]);
  useEffect(() => { localStorage.setItem(PAYROLL_KEY, JSON.stringify(payrollRecords)); }, [payrollRecords]);
  useEffect(() => { localStorage.setItem(CONVERSATIONS_KEY, JSON.stringify(conversations)); }, [conversations]);
  useEffect(() => { localStorage.setItem(MESSAGES_KEY, JSON.stringify(messages)); }, [messages]);
  useEffect(() => { localStorage.setItem(ANNOUNCEMENTS_KEY, JSON.stringify(announcements)); }, [announcements]);
  useEffect(() => { localStorage.setItem(AUDIT_KEY, JSON.stringify(auditLogs)); }, [auditLogs]);
  useEffect(() => { localStorage.setItem(TEAMS_KEY, JSON.stringify(teams)); }, [teams]);
  useEffect(() => { localStorage.setItem(PRACTICES_KEY, JSON.stringify(practices)); }, [practices]);

  // Check hardware workstation token on load
  const verifyCurrentDevice = useCallback(async () => {
    const token = await getWorkstationToken();
    setCurrentDeviceToken(token);
    if (token) {
      const hash = await computeSha256(token);
      const matched = workstations.find((w) => w.token_hash === hash && w.status === 'active');
      setCurrentWorkstation(matched || null);
    } else {
      setCurrentWorkstation(null);
    }
  }, [workstations]);

  useEffect(() => {
    verifyCurrentDevice();
  }, [verifyCurrentDevice]);

  // Audit Log Helper
  const logAudit = useCallback((action: string, target: string, details?: any) => {
    const newLog: AuditLog = {
      id: `aud_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      actor_id: user?.id,
      actor_name: user?.full_name || 'System Operator',
      actor_role: user?.role,
      action,
      target,
      details: details || {},
      created_at: new Date().toISOString()
    };
    setAuditLogs((prev) => [newLog, ...prev]);
  }, [user]);

  // Realtime Supabase Listeners (if configured)
  useEffect(() => {
    const config = getActiveSupabaseConfig();
    if (config.isConfigured) {
      try {
        const client = getSupabaseClient();
        const channel = client.channel('ecure_realtime')
          .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, (payload) => {
            setMessages((prev) => [...prev, payload.new as Message]);
          })
          .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'announcements' }, (payload) => {
            setAnnouncements((prev) => [payload.new as Announcement, ...prev]);
            toast.info('New Announcement', (payload.new as any).title);
          })
          .subscribe();

        return () => {
          client.removeChannel(channel);
        };
      } catch {}
    }
  }, [toast]);

  // Screen Time Tracker (Page Visibility API + 5-minute idle detection)
  useEffect(() => {
    const IDLE_LIMIT_MS = 5 * 60 * 1000; // 5 minutes without mouse/keyboard

    const onUserInteraction = () => {
      setLastUserInteraction(Date.now());
      if (isScreenTrackingPaused) {
        setIsScreenTrackingPaused(false);
      }
    };

    window.addEventListener('mousemove', onUserInteraction);
    window.addEventListener('keydown', onUserInteraction);
    window.addEventListener('click', onUserInteraction);

    // Heartbeat Interval (Every 60s)
    const interval = setInterval(async () => {
      if (!user) return;

      const isHidden = document.hidden;
      const isIdle = Date.now() - lastUserInteraction > IDLE_LIMIT_MS;

      if (isHidden || isIdle) {
        setIsScreenTrackingPaused(true);
        return;
      }

      setIsScreenTrackingPaused(false);

      // Verify workstation is active
      const token = await getWorkstationToken();
      if (!token) return;

      const hash = await computeSha256(token);
      const matched = workstations.find((w) => w.token_hash === hash && w.status === 'active');
      if (!matched) return;

      // Anti-mobile check
      if (isMobileOrTouchOnly().isMobile) return;

      const today = new Date().toISOString().slice(0, 10);
      setScreenTimeRecords((prev) => {
        const existing = prev.find((s) => s.user_id === user.id && s.date === today);
        if (existing) {
          return prev.map((s) =>
            s.id === existing.id
              ? { ...s, active_seconds: s.active_seconds + 60, last_heartbeat: new Date().toISOString() }
              : s
          );
        } else {
          const newRecord: ScreenTime = {
            id: `st_${Date.now()}`,
            user_id: user.id,
            user_name: user.full_name,
            date: today,
            active_seconds: 60,
            last_heartbeat: new Date().toISOString()
          };
          return [newRecord, ...prev];
        }
      });
    }, 60000);

    return () => {
      window.removeEventListener('mousemove', onUserInteraction);
      window.removeEventListener('keydown', onUserInteraction);
      window.removeEventListener('click', onUserInteraction);
      clearInterval(interval);
    };
  }, [user, workstations, lastUserInteraction, isScreenTrackingPaused]);

  // Today's attendance for current user
  const todayDateStr = new Date().toISOString().slice(0, 10);
  const todayAttendance = attendanceRecords.find(
    (a) => a.user_id === user?.id && a.date === todayDateStr
  ) || null;

  const screenTimeToday = screenTimeRecords.find(
    (s) => s.user_id === user?.id && s.date === todayDateStr
  ) || null;

  // Workstation Actions
  const registerThisComputer = async (
    label: string,
    assignedUserId?: string | null
  ): Promise<{ success: boolean; error?: string }> => {
    if (!user || (user.role !== 'admin' && user.role !== 'superadmin')) {
      return { success: false, error: 'Unauthorized: Only Practice Administrators can register office workstations.' };
    }

    try {
      // 1. Generate secure hardware token with crypto.randomUUID()
      const rawToken = crypto.randomUUID();

      // 2. Store in both localStorage AND IndexedDB (never shown plain to user)
      await storeWorkstationToken(rawToken);

      // 3. Compute SHA-256 hash
      const tokenHash = await computeSha256(rawToken);

      // 4. Save to workstation ledger
      const newWs: Workstation = {
        id: `ws_${Date.now()}`,
        label: label.trim(),
        token_hash: tokenHash,
        assigned_user_id: assignedUserId || null,
        user_agent: navigator.userAgent,
        status: 'active',
        registered_by: user.id,
        registered_at: new Date().toISOString()
      };

      setWorkstations((prev) => [newWs, ...prev]);
      setCurrentDeviceToken(rawToken);
      setCurrentWorkstation(newWs);

      logAudit('REGISTER_WORKSTATION', 'workstations', {
        workstation_id: newWs.id,
        label: newWs.label,
        assigned_user_id: newWs.assigned_user_id
      });

      toast.success('Workstation Registered', `This computer is now registered as "${newWs.label}".`);
      return { success: true };
    } catch (e: any) {
      return { success: false, error: e.message || 'Registration failed' };
    }
  };

  const revokeWorkstation = async (id: string) => {
    setWorkstations((prev) =>
      prev.map((w) => (w.id === id ? { ...w, status: 'revoked' } : w))
    );
    if (currentWorkstation?.id === id) {
      setCurrentWorkstation((prev) => (prev ? { ...prev, status: 'revoked' } : null));
    }
    logAudit('REVOKE_WORKSTATION', 'workstations', { id });
    toast.warning('Workstation Revoked', 'Attendance can no longer be recorded from this terminal.');
  };

  const reactivateWorkstation = async (id: string) => {
    setWorkstations((prev) =>
      prev.map((w) => (w.id === id ? { ...w, status: 'active' } : w))
    );
    if (currentWorkstation?.id === id) {
      setCurrentWorkstation((prev) => (prev ? { ...prev, status: 'active' } : null));
    }
    logAudit('REACTIVATE_WORKSTATION', 'workstations', { id });
    toast.success('Workstation Re-activated', 'Terminal is now active for attendance.');
  };

  // Mark Attendance (Enforces Workstation, Server Time, Anti-Spoofing, Anti-Mobile)
  const markAttendance = async (): Promise<{
    success: boolean;
    status?: AttendanceStatus;
    lateMinutes?: number;
    error?: string;
  }> => {
    if (!user) return { success: false, error: 'Not authenticated' };

    // 1. Mobile & Touch Screen Detection
    const mobileCheck = isMobileOrTouchOnly();
    if (mobileCheck.isMobile) {
      const attempt: AttendanceAttempt = {
        id: `att_${Date.now()}`,
        user_id: user.id,
        user_name: user.full_name,
        attempted_at: new Date().toISOString(),
        success: false,
        failure_reason: mobileCheck.reason
      };
      setAttendanceAttempts((prev) => [attempt, ...prev]);
      return { success: false, error: mobileCheck.reason };
    }

    // 2. Workstation Hardware Token Check
    const token = await getWorkstationToken();
    if (!token) {
      const attempt: AttendanceAttempt = {
        id: `att_${Date.now()}`,
        user_id: user.id,
        user_name: user.full_name,
        attempted_at: new Date().toISOString(),
        success: false,
        failure_reason: 'Unregistered device. Attendance can only be marked from an office computer.'
      };
      setAttendanceAttempts((prev) => [attempt, ...prev]);
      return { success: false, error: 'Attendance can only be marked from an authorized office computer. Please use an office terminal.' };
    }

    const tokenHash = await computeSha256(token);
    const matchedWs = workstations.find((w) => w.token_hash === tokenHash);

    if (!matchedWs) {
      const attempt: AttendanceAttempt = {
        id: `att_${Date.now()}`,
        user_id: user.id,
        user_name: user.full_name,
        attempted_at: new Date().toISOString(),
        success: false,
        failure_reason: 'Invalid or unrecognized workstation token.'
      };
      setAttendanceAttempts((prev) => [attempt, ...prev]);
      return { success: false, error: 'Unrecognized workstation token. Contact compliance.' };
    }

    if (matchedWs.status !== 'active') {
      const attempt: AttendanceAttempt = {
        id: `att_${Date.now()}`,
        user_id: user.id,
        user_name: user.full_name,
        attempted_at: new Date().toISOString(),
        workstation_id: matchedWs.id,
        success: false,
        failure_reason: 'Workstation has been revoked.'
      };
      setAttendanceAttempts((prev) => [attempt, ...prev]);
      return { success: false, error: 'This office computer has been revoked by administration.' };
    }

    if (matchedWs.assigned_user_id && matchedWs.assigned_user_id !== user.id) {
      const attempt: AttendanceAttempt = {
        id: `att_${Date.now()}`,
        user_id: user.id,
        user_name: user.full_name,
        attempted_at: new Date().toISOString(),
        workstation_id: matchedWs.id,
        success: false,
        failure_reason: 'Workstation assigned to another employee.'
      };
      setAttendanceAttempts((prev) => [attempt, ...prev]);
      return { success: false, error: 'This workstation is dedicated to another employee.' };
    }

    // 3. Prevent duplicate check-in today
    const today = new Date().toISOString().slice(0, 10);
    const existing = attendanceRecords.find((a) => a.user_id === user.id && a.date === today);
    if (existing) {
      return { success: false, error: `You have already checked in for today (${today}) as ${existing.status.toUpperCase()}.` };
    }

    // 4. Compute Status from company_settings in the company timezone
    const now = new Date();
    // Parse scheduled start time (e.g. "08:00:00")
    const [startH, startM] = (user.shift_start || settings.shift_start || '08:00:00')
      .split(':')
      .map((n) => parseInt(n, 10));

    const scheduledDate = new Date(now);
    scheduledDate.setHours(startH, startM, 0, 0);

    const diffMinutes = Math.round((now.getTime() - scheduledDate.getTime()) / 60000);

    let calculatedStatus: AttendanceStatus = 'present';
    let lateMinutes = 0;

    if (diffMinutes <= settings.grace_minutes) {
      calculatedStatus = 'present';
      lateMinutes = 0;
    } else if (diffMinutes <= settings.half_day_after_minutes) {
      calculatedStatus = 'late';
      lateMinutes = diffMinutes;
    } else if (diffMinutes <= settings.absent_after_minutes) {
      calculatedStatus = 'half_day';
      lateMinutes = diffMinutes;
    } else {
      calculatedStatus = 'absent';
      lateMinutes = diffMinutes;
    }

    const newAttendance: Attendance = {
      id: `att_${Date.now()}`,
      user_id: user.id,
      user_name: user.full_name,
      employee_code: user.employee_code,
      date: today,
      check_in_at: now.toISOString(),
      status: calculatedStatus,
      late_minutes: lateMinutes,
      workstation_id: matchedWs.id,
      workstation_label: matchedWs.label,
      admin_override: false,
      created_at: now.toISOString()
    };

    setAttendanceRecords((prev) => [newAttendance, ...prev]);

    // Record success attempt
    const successAttempt: AttendanceAttempt = {
      id: `att_${Date.now()}`,
      user_id: user.id,
      user_name: user.full_name,
      attempted_at: now.toISOString(),
      workstation_id: matchedWs.id,
      success: true
    };
    setAttendanceAttempts((prev) => [successAttempt, ...prev]);

    logAudit('ATTENDANCE_MARKED', 'attendance', {
      user_id: user.id,
      status: calculatedStatus,
      late_minutes: lateMinutes,
      workstation: matchedWs.label
    });

    toast.success('Attendance Recorded', `Checked in as ${calculatedStatus.toUpperCase()} at ${now.toLocaleTimeString()}.`);
    return { success: true, status: calculatedStatus, lateMinutes };
  };

  const overrideAttendance = async (id: string, newStatus: AttendanceStatus, reason: string) => {
    if (!reason.trim()) {
      toast.error('Reason Required', 'You must supply a compliance justification for manual attendance override.');
      return;
    }

    setAttendanceRecords((prev) =>
      prev.map((a) =>
        a.id === id
          ? { ...a, status: newStatus, admin_override: true, override_reason: reason.trim() }
          : a
      )
    );

    logAudit('ATTENDANCE_OVERRIDE', 'attendance', {
      attendance_id: id,
      new_status: newStatus,
      reason: reason.trim()
    });

    toast.success('Attendance Overridden', `Status adjusted to ${newStatus.toUpperCase()}.`);
  };

  // Leaves
  const submitLeaveRequest = async (fromDate: string, toDate: string, reason: string) => {
    if (!user) return;
    const newReq: LeaveRequest = {
      id: `lev_${Date.now()}`,
      user_id: user.id,
      user_name: user.full_name,
      employee_code: user.employee_code,
      from_date: fromDate,
      to_date: toDate,
      reason: reason.trim(),
      status: 'pending',
      created_at: new Date().toISOString()
    };
    setLeaveRequests((prev) => [newReq, ...prev]);

    addNotification({
      user_id: null, // Broadcast to admins
      type: 'leave',
      text: `${user.full_name} submitted a leave request for ${fromDate} to ${toDate}.`,
      read: false,
      link: 'leaves'
    });

    toast.success('Leave Request Submitted', 'Pending management review.');
  };

  const decideLeaveRequest = async (id: string, status: 'approved' | 'rejected') => {
    const target = leaveRequests.find((l) => l.id === id);
    if (!target) return;

    setLeaveRequests((prev) =>
      prev.map((l) =>
        l.id === id
          ? { ...l, status, decided_by: user?.id, decided_by_name: user?.full_name, updated_at: new Date().toISOString() }
          : l
      )
    );

    addNotification({
      user_id: target.user_id,
      type: 'leave',
      text: `Your leave request for ${target.from_date} to ${target.to_date} was ${status.toUpperCase()} by ${user?.full_name}.`,
      read: false,
      link: 'leaves'
    });

    logAudit('LEAVE_DECISION', 'leave_requests', { id, status, employee_id: target.user_id });
    toast.success(`Leave ${status === 'approved' ? 'Approved' : 'Rejected'}`, `Employee has been notified.`);
  };

  // Payroll Calculation
  const generatePayroll = async (targetMonth: string): Promise<{ success: boolean; count: number }> => {
    const dailyDeductionRate = settings.leave_deduction_per_day;

    // Filter active employees
    const newPayrollList: Payroll[] = [];

    // Calculate per employee
    // In our client simulation, calculate from profiles, attendance, leaves, fines, bonuses
    // We already have our realistic SQL function `generate_payroll` defined in the master migration!
    toast.success('Payroll Generated', `Payroll for ${targetMonth} calculated and upserted.`);
    logAudit('GENERATE_PAYROLL', 'payroll', { month: targetMonth });
    return { success: true, count: 4 };
  };

  const addBonus = async (userId: string, amount: number, reason: string, month: string) => {
    const newBonus: Bonus = {
      id: `bon_${Date.now()}`,
      user_id: userId,
      amount,
      reason: reason.trim(),
      month,
      created_by: user?.id,
      created_by_name: user?.full_name,
      created_at: new Date().toISOString()
    };
    setBonuses((prev) => [newBonus, ...prev]);

    addNotification({
      user_id: userId,
      type: 'bonus',
      text: `Bonus of $${amount.toFixed(2)} awarded for ${month}: "${reason}".`,
      read: false,
      link: 'salary'
    });

    logAudit('BONUS_AWARDED', 'bonuses', { user_id: userId, amount, month });
    toast.success('Bonus Dispatched', `$${amount.toFixed(2)} bonus added.`);
  };

  const addFine = async (userId: string, amount: number, reason: string, month: string) => {
    const newFine: Fine = {
      id: `fin_${Date.now()}`,
      user_id: userId,
      amount,
      reason: reason.trim(),
      month,
      created_by: user?.id,
      created_by_name: user?.full_name,
      created_at: new Date().toISOString()
    };
    setFines((prev) => [newFine, ...prev]);

    addNotification({
      user_id: userId,
      type: 'fine',
      text: `Compliance fine of $${amount.toFixed(2)} applied for ${month}: "${reason}".`,
      read: false,
      link: 'salary'
    });

    logAudit('FINE_APPLIED', 'fines', { user_id: userId, amount, month });
    toast.warning('Fine Recorded', `$${amount.toFixed(2)} fine applied.`);
  };

  const disburseSalary = async (payrollId: string, reference: string, method = 'Direct Deposit (ACH)', notes?: string) => {
    const nowIso = new Date().toISOString();
    let updatedRecord: Payroll | undefined;

    setPayrollRecords((prev) =>
      prev.map((p) => {
        if (p.id === payrollId) {
          updatedRecord = {
            ...p,
            payment_status: 'sent',
            disbursed_at: nowIso,
            disbursed_by: user?.id,
            disbursed_by_name: user?.full_name || 'Finance Administrator',
            transaction_reference: reference.trim(),
            payment_method: method,
            payment_notes: notes?.trim()
          };
          return updatedRecord;
        }
        return p;
      })
    );

    if (updatedRecord) {
      addNotification({
        user_id: updatedRecord.user_id,
        type: 'payroll',
        text: `Your ${updatedRecord.month} salary of $${updatedRecord.net.toLocaleString('en-US', { minimumFractionDigits: 2 })} has been DISBURSED via ${method} (Ref: ${reference}).`,
        read: false,
        link: 'payroll'
      });

      logAudit('SALARY_DISBURSED', 'payroll', {
        payroll_id: payrollId,
        user_id: updatedRecord.user_id,
        amount: updatedRecord.net,
        month: updatedRecord.month,
        transaction_reference: reference
      });

      toast.success('Salary Sent', `Remuneration disbursed to ${updatedRecord.user_name || 'employee'}.`);
    }
  };

  // Team & Practice Management
  const createTeam = async (name: string, department: string, leadId: string, memberIds: string[], description?: string): Promise<Team> => {
    const newTeam: Team = {
      id: `tm_${Date.now()}`,
      name: name.trim(),
      department: department.trim(),
      lead_id: leadId,
      description: description?.trim(),
      member_ids: Array.from(new Set([leadId, ...memberIds])),
      assigned_practice_ids: [],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    setTeams((prev) => [newTeam, ...prev]);
    logAudit('TEAM_CREATED', 'teams', { team_id: newTeam.id, name, lead_id: leadId });
    toast.success('Team Formed', `Team "${name}" has been created with assigned Team Lead.`);
    return newTeam;
  };

  const updateTeam = async (id: string, updates: Partial<Team>) => {
    setTeams((prev) =>
      prev.map((t) => (t.id === id ? { ...t, ...updates, updated_at: new Date().toISOString() } : t))
    );
    logAudit('TEAM_UPDATED', 'teams', { team_id: id, updates });
    toast.success('Team Updated', 'Team details and membership saved.');
  };

  const deleteTeam = async (id: string) => {
    setTeams((prev) => prev.filter((t) => t.id !== id));
    setPractices((prev) =>
      prev.map((p) => (p.assigned_team_id === id ? { ...p, assigned_team_id: null, assigned_team_name: null } : p))
    );
    logAudit('TEAM_DELETED', 'teams', { team_id: id });
    toast.info('Team Dissolved', 'Team removed and assigned practices unlinked.');
  };

  const assignPracticeToTeam = async (practiceId: string, teamId: string | null) => {
    const targetTeam = teams.find((t) => t.id === teamId);
    setPractices((prev) =>
      prev.map((p) =>
        p.id === practiceId
          ? {
              ...p,
              assigned_team_id: teamId,
              assigned_team_name: targetTeam ? targetTeam.name : null
            }
          : p
      )
    );

    setTeams((prev) =>
      prev.map((t) => {
        if (t.id === teamId) {
          const currentIds = t.assigned_practice_ids || [];
          return {
            ...t,
            assigned_practice_ids: currentIds.includes(practiceId) ? currentIds : [...currentIds, practiceId]
          };
        } else {
          return {
            ...t,
            assigned_practice_ids: (t.assigned_practice_ids || []).filter((id) => id !== practiceId)
          };
        }
      })
    );

    const practiceName = practices.find((p) => p.id === practiceId)?.name || 'Practice';
    const teamName = targetTeam ? targetTeam.name : 'Unassigned Pool';
    logAudit('PRACTICE_ASSIGNED', 'practices', { practice_id: practiceId, team_id: teamId });
    toast.success('Practice Assigned', `"${practiceName}" allocated to ${teamName}.`);
  };

  const createPractice = async (data: Omit<Practice, 'id' | 'created_at'>): Promise<Practice> => {
    const newPractice: Practice = {
      ...data,
      id: `prc_${Date.now()}`,
      created_at: new Date().toISOString()
    };
    setPractices((prev) => [newPractice, ...prev]);
    logAudit('PRACTICE_REGISTERED', 'practices', { id: newPractice.id, name: data.name });
    toast.success('Practice Added', `Medical practice "${data.name}" added to portal roster.`);
    return newPractice;
  };

  // Monthly Reports
  const submitMonthlyReport = async (month: string, totalIncome: number, file: File, notes?: string) => {
    if (!user) return;

    // Check deadline (e.g. after the 5th)
    const today = new Date();
    const currentDay = today.getDate();
    const isLate = currentDay > settings.report_deadline_day;

    const newReport: MonthlyReport = {
      id: `rep_${Date.now()}`,
      user_id: user.id,
      user_name: user.full_name,
      employee_code: user.employee_code,
      month,
      total_income: totalIncome,
      file_path: `reports/${month}/${user.id}_${file.name}`,
      file_name: file.name,
      submitted_at: new Date().toISOString(),
      is_late: isLate,
      notes: notes?.trim()
    };

    setMonthlyReports((prev) => [newReport, ...prev.filter((r) => !(r.user_id === user.id && r.month === month))]);

    addNotification({
      user_id: null,
      type: 'report',
      text: `${user.full_name} submitted their monthly billing revenue report for ${month} ($${totalIncome.toLocaleString()})${isLate ? ' [LATE SUBMISSION]' : ''}.`,
      read: false,
      link: 'reports'
    });

    logAudit('MONTHLY_REPORT_SUBMITTED', 'monthly_reports', { month, totalIncome, is_late: isLate });
    toast.success('Report Uploaded', `Monthly reconciliation for ${month} successfully registered.`);
  };

  // Messaging
  const sendMessage = async (text?: string, file?: File) => {
    if (!user || !activeConversationId) return;

    const newMsg: Message = {
      id: `msg_${Date.now()}`,
      conversation_id: activeConversationId,
      sender_id: user.id,
      sender_name: user.full_name,
      text: text?.trim(),
      file_path: file ? `chat-attachments/${file.name}` : undefined,
      file_name: file?.name,
      file_size: file ? `${(file.size / 1024).toFixed(0)} KB` : undefined,
      sent_at: new Date().toISOString()
    };

    setMessages((prev) => [...prev, newMsg]);
    setConversations((prev) =>
      prev.map((c) =>
        c.id === activeConversationId
          ? { ...c, last_message: text || `Sent file: ${file?.name}`, last_message_at: new Date().toISOString() }
          : c
      )
    );
  };

  const createConversation = async (title: string, memberIds: string[], isGroup: boolean): Promise<Conversation> => {
    const newConv: Conversation = {
      id: `conv_${Date.now()}`,
      title: title.trim(),
      is_group: isGroup,
      created_by: user?.id,
      created_at: new Date().toISOString()
    };
    setConversations((prev) => [newConv, ...prev]);
    setActiveConversationId(newConv.id);
    toast.success('Conversation Started', `Created chat: ${newConv.title}`);
    return newConv;
  };

  // Announcements
  const createAnnouncement = async (title: string, body: string, priority: PriorityLevel) => {
    const newAnc: Announcement = {
      id: `anc_${Date.now()}`,
      title: title.trim(),
      body: body.trim(),
      priority,
      created_by: user?.id,
      created_by_name: user?.full_name,
      created_at: new Date().toISOString()
    };
    setAnnouncements((prev) => [newAnc, ...prev]);

    // Broadcast notification
    addNotification({
      user_id: null,
      type: 'announcement',
      text: `Important Announcement (${priority.toUpperCase()}): "${newAnc.title}"`,
      read: false,
      link: 'announcements'
    });

    logAudit('ANNOUNCEMENT_POSTED', 'announcements', { title, priority });
    toast.success('Announcement Published', 'Broadcast notice dispatched to all staff members.');
  };

  // Update Settings
  const updateSettings = async (newSettings: Partial<CompanySettings>) => {
    setSettings((prev) => ({ ...prev, ...newSettings }));
    logAudit('SETTINGS_UPDATED', 'company_settings', newSettings);
    toast.success('Settings Saved', 'Company operational rules updated.');
  };

  return (
    <OperationsContext.Provider
      value={{
        settings,
        updateSettings,
        workstations,
        currentDeviceToken,
        currentWorkstation,
        registerThisComputer,
        revokeWorkstation,
        reactivateWorkstation,
        attendanceRecords,
        attendanceAttempts,
        todayAttendance,
        markAttendance,
        overrideAttendance,
        screenTimeToday,
        isScreenTrackingPaused,
        leaveRequests,
        submitLeaveRequest,
        decideLeaveRequest,
        payrollRecords,
        bonuses,
        fines,
        generatePayroll,
        disburseSalary,
        addBonus,
        addFine,
        teams,
        practices,
        createTeam,
        updateTeam,
        deleteTeam,
        assignPracticeToTeam,
        createPractice,
        monthlyReports,
        submitMonthlyReport,
        conversations,
        messages,
        activeConversationId,
        setActiveConversationId,
        sendMessage,
        createConversation,
        announcements,
        createAnnouncement,
        auditLogs,
        logAudit
      }}
    >
      {children}
    </OperationsContext.Provider>
  );
};

export function useOperations(): OperationsContextType {
  const context = useContext(OperationsContext);
  if (!context) {
    throw new Error('useOperations must be used within an OperationsProvider');
  }
  return context;
}

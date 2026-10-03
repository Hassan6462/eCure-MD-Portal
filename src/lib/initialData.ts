import {
  UserProfile,
  CompanySettings,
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
  AppNotification,
  AuditLog,
  Claim,
  Clinic,
  BillingBatch,
  PortalConfig,
  Team,
  Practice,
  TeamTask
} from '../types';

export const INITIAL_COMPANY_SETTINGS: CompanySettings = {
  id: 1,
  company_name: 'eCure Medical Billing Company',
  timezone: 'America/New_York',
  shift_start: '08:00:00',
  grace_minutes: 15,
  half_day_after_minutes: 120,
  absent_after_minutes: 240,
  leaves_per_month: 1.5,
  leave_deduction_per_day: 150.00,
  late_marks_per_deduction: 3,
  min_daily_screen_minutes: 360, // 6 hours
  screen_shortfall_deduction: 25.00,
  report_deadline_day: 5,
  allowed_ips: []
};

export const INITIAL_PROFILES: UserProfile[] = [
  {
    id: 'usr_superadmin_01',
    email: 'admin@ecurebilling.com',
    full_name: 'Hassan Mughal',
    role: 'superadmin',
    employee_code: 'EC-001',
    department: 'Executive Governance & Operations',
    base_salary: 110000.00,
    shift_start: '08:00:00',
    status: 'active',
    theme: 'light',
    must_change_password: false,
    password: 'Admin@2026!',
    team_id: 'tm_01',
    team_name: 'Cardiology & Clinical Operations',
    consent_accepted_at: '2025-01-10T08:00:00Z',
    avatar_url: '/src/assets/images/avatar_superadmin_1790934834073.jpg',
    phone: '+1 (555) 392-1001',
    created_at: '2025-01-10T08:00:00Z'
  },
  {
    id: 'usr_admin_02',
    email: 'ops@ecurebilling.com',
    full_name: 'Operations Administrator',
    role: 'admin',
    employee_code: 'EC-002',
    department: 'Revenue Cycle Practice Operations',
    base_salary: 82000.00,
    shift_start: '08:00:00',
    status: 'active',
    theme: 'light',
    must_change_password: false,
    password: 'Admin@2026!',
    team_id: 'tm_01',
    team_name: 'Cardiology & Clinical Operations',
    consent_accepted_at: '2025-02-01T09:00:00Z',
    avatar_url: '/src/assets/images/avatar_admin_1790934846759.jpg',
    phone: '+1 (555) 392-1014',
    created_at: '2025-02-01T09:00:00Z'
  },
  {
    id: 'usr_employee_03',
    email: 'billing@ecurebilling.com',
    full_name: 'Medical Billing Specialist',
    role: 'employee',
    employee_code: 'EC-101',
    department: 'Cardiology & Clinical Coding',
    base_salary: 54000.00,
    shift_start: '08:00:00',
    status: 'active',
    theme: 'light',
    must_change_password: false,
    password: 'Admin@2026!',
    team_id: 'tm_01',
    team_name: 'Cardiology & Clinical Operations',
    consent_accepted_at: '2025-04-15T10:00:00Z',
    avatar_url: '/src/assets/images/avatar_specialist_1790934863353.jpg',
    phone: '+1 (555) 392-1108',
    created_at: '2025-04-15T10:00:00Z'
  },
  {
    id: 'usr_employee_04',
    email: 'specialist@ecurebilling.com',
    full_name: 'Sarah Jenkins',
    role: 'employee',
    employee_code: 'EC-102',
    department: 'Cardiology & Clinical Coding',
    base_salary: 52000.00,
    shift_start: '08:00:00',
    status: 'active',
    theme: 'light',
    must_change_password: false,
    password: 'Admin@2026!',
    team_id: 'tm_01',
    team_name: 'Cardiology & Clinical Operations',
    consent_accepted_at: '2025-05-10T08:00:00Z',
    avatar_url: '/src/assets/images/avatar_specialist_1790934863353.jpg',
    phone: '+1 (555) 392-1122',
    created_at: '2025-05-10T08:00:00Z'
  },
  {
    id: 'usr_employee_05',
    email: 'associate@ecurebilling.com',
    full_name: 'David Kim',
    role: 'employee',
    employee_code: 'EC-103',
    department: 'Pediatrics & Outpatient Review',
    base_salary: 49000.00,
    shift_start: '08:00:00',
    status: 'active',
    theme: 'light',
    must_change_password: false,
    password: 'Admin@2026!',
    team_id: 'tm_01',
    team_name: 'Cardiology & Clinical Operations',
    consent_accepted_at: '2025-06-01T08:00:00Z',
    avatar_url: '/src/assets/images/avatar_admin_1790934846759.jpg',
    phone: '+1 (555) 392-1133',
    created_at: '2025-06-01T08:00:00Z'
  }
];

export const INITIAL_WORKSTATIONS: Workstation[] = [
  {
    id: 'ws_desk_01',
    label: 'Office Bay 1 - Terminal A (Dell OptiPlex 7090)',
    token_hash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855', // SHA-256 placeholder
    assigned_user_id: null, // Shared office computer
    assigned_user_name: 'Shared Office Terminal',
    user_agent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130.0.0.0 Safari/537.36',
    status: 'active',
    registered_by: 'usr_admin_02',
    registered_at: '2026-09-01T08:00:00Z'
  },
  {
    id: 'ws_desk_02',
    label: 'Office Bay 2 - Dedicated Jordan Tyler (HP EliteDesk)',
    token_hash: 'a591a6d40bf420404a011733cfb7b190d62c65bf0bcda32b57b277d9ad9f146e',
    assigned_user_id: 'usr_employee_03',
    assigned_user_name: 'Jordan Tyler, CPC',
    user_agent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130.0.0.0 Safari/537.36',
    status: 'active',
    registered_by: 'usr_admin_02',
    registered_at: '2026-09-01T08:30:00Z'
  }
];

export const INITIAL_ATTENDANCE: Attendance[] = [
  {
    id: 'att_01',
    user_id: 'usr_employee_03',
    user_name: 'Jordan Tyler, CPC',
    employee_code: 'EC-108',
    date: '2026-10-02',
    check_in_at: '2026-10-02T08:06:14Z',
    status: 'present',
    late_minutes: 0,
    workstation_id: 'ws_desk_02',
    workstation_label: 'Office Bay 2 - Dedicated Jordan Tyler',
    admin_override: false,
    created_at: '2026-10-02T08:06:14Z'
  },
  {
    id: 'att_02',
    user_id: 'usr_employee_04',
    user_name: 'Samantha Hayes, CPB',
    employee_code: 'EC-115',
    date: '2026-10-02',
    check_in_at: '2026-10-02T08:24:00Z',
    status: 'late',
    late_minutes: 24,
    workstation_id: 'ws_desk_01',
    workstation_label: 'Office Bay 1 - Terminal A',
    admin_override: false,
    created_at: '2026-10-02T08:24:00Z'
  },
  {
    id: 'att_03',
    user_id: 'usr_employee_03',
    user_name: 'Jordan Tyler, CPC',
    employee_code: 'EC-108',
    date: '2026-10-01',
    check_in_at: '2026-10-01T08:02:30Z',
    status: 'present',
    late_minutes: 0,
    workstation_id: 'ws_desk_02',
    admin_override: false,
    created_at: '2026-10-01T08:02:30Z'
  },
  {
    id: 'att_04',
    user_id: 'usr_employee_03',
    user_name: 'Jordan Tyler, CPC',
    employee_code: 'EC-108',
    date: '2026-09-30',
    check_in_at: '2026-09-30T08:22:15Z',
    status: 'late',
    late_minutes: 22,
    workstation_id: 'ws_desk_02',
    admin_override: false,
    created_at: '2026-09-30T08:22:15Z'
  },
  {
    id: 'att_05',
    user_id: 'usr_employee_03',
    user_name: 'Jordan Tyler, CPC',
    employee_code: 'EC-108',
    date: '2026-09-29',
    check_in_at: '2026-09-29T10:15:00Z',
    status: 'half_day',
    late_minutes: 135,
    workstation_id: 'ws_desk_02',
    admin_override: false,
    created_at: '2026-09-29T10:15:00Z'
  }
];

export const INITIAL_ATTENDANCE_ATTEMPTS: AttendanceAttempt[] = [
  {
    id: 'att_att_01',
    user_id: 'usr_employee_03',
    user_name: 'Jordan Tyler, CPC',
    attempted_at: '2026-10-02T08:06:14Z',
    workstation_id: 'ws_desk_02',
    success: true
  },
  {
    id: 'att_att_02',
    user_id: 'usr_employee_04',
    user_name: 'Samantha Hayes, CPB',
    attempted_at: '2026-10-02T08:01:00Z',
    ip: '172.56.21.90',
    success: false,
    failure_reason: 'Mobile or tablet device detected. Office desktop required.'
  },
  {
    id: 'att_att_03',
    user_id: 'usr_employee_04',
    user_name: 'Samantha Hayes, CPB',
    attempted_at: '2026-10-02T08:24:00Z',
    workstation_id: 'ws_desk_01',
    success: true
  }
];

export const INITIAL_LEAVES: LeaveRequest[] = [
  {
    id: 'lev_01',
    user_id: 'usr_employee_03',
    user_name: 'Jordan Tyler, CPC',
    employee_code: 'EC-108',
    from_date: '2026-10-15',
    to_date: '2026-10-16',
    reason: 'AAPCs National Clinical Coding Regional Symposium attendance.',
    status: 'approved',
    decided_by: 'usr_admin_02',
    decided_by_name: 'Elena Rostova',
    created_at: '2026-09-28T11:00:00Z'
  },
  {
    id: 'lev_02',
    user_id: 'usr_employee_04',
    user_name: 'Samantha Hayes, CPB',
    employee_code: 'EC-115',
    from_date: '2026-10-22',
    to_date: '2026-10-23',
    reason: 'Personal medical appointment and post-op recovery.',
    status: 'pending',
    created_at: '2026-10-01T15:30:00Z'
  }
];

export const INITIAL_SCREEN_TIME: ScreenTime[] = [
  {
    id: 'st_01',
    user_id: 'usr_employee_03',
    user_name: 'Jordan Tyler, CPC',
    date: '2026-10-02',
    active_seconds: 14200, // ~3.9 hours so far today
    last_heartbeat: new Date().toISOString()
  },
  {
    id: 'st_02',
    user_id: 'usr_employee_04',
    user_name: 'Samantha Hayes, CPB',
    date: '2026-10-02',
    active_seconds: 11800,
    last_heartbeat: new Date().toISOString()
  },
  {
    id: 'st_03',
    user_id: 'usr_employee_03',
    user_name: 'Jordan Tyler, CPC',
    date: '2026-10-01',
    active_seconds: 24600, // 6.8 hours (exceeded 6h minimum)
    last_heartbeat: '2026-10-01T17:00:00Z'
  }
];

export const INITIAL_BONUSES: Bonus[] = [
  {
    id: 'bon_01',
    user_id: 'usr_employee_03',
    user_name: 'Jordan Tyler, CPC',
    amount: 350.00,
    reason: 'Quarterly clean claims accuracy reached 98.4% without any EDI clearinghouse rejections.',
    month: '2026-09',
    created_by: 'usr_admin_02',
    created_by_name: 'Elena Rostova',
    created_at: '2026-09-30T16:00:00Z'
  }
];

export const INITIAL_FINES: Fine[] = [
  {
    id: 'fin_01',
    user_id: 'usr_employee_04',
    user_name: 'Samantha Hayes, CPB',
    amount: 50.00,
    reason: 'Unexcused delayed submission of secondary Medicare crossover batch.',
    month: '2026-09',
    created_by: 'usr_admin_02',
    created_by_name: 'Elena Rostova',
    created_at: '2026-09-25T11:00:00Z'
  }
];

export const INITIAL_MONTHLY_REPORTS: MonthlyReport[] = [
  {
    id: 'rep_01',
    user_id: 'usr_employee_03',
    user_name: 'Jordan Tyler, CPC',
    employee_code: 'EC-108',
    month: '2026-09',
    total_income: 148500.00,
    file_path: 'reports/2026-09/jordan_tyler_revenue_report.xlsx',
    file_name: 'jordan_tyler_revenue_report.xlsx',
    submitted_at: '2026-10-02T09:15:00Z',
    is_late: false,
    notes: 'Covered MetroHealth cardiology volume; all 837P files adjudicated.'
  }
];

export const INITIAL_PAYROLL: Payroll[] = [
  {
    id: 'pay_01',
    user_id: 'usr_employee_03',
    user_name: 'Jordan Tyler, CPC',
    employee_code: 'EC-108',
    month: '2026-09',
    base: 4500.00,
    late_deduction: 75.00,
    half_day_deduction: 75.00,
    leave_deduction: 0.00,
    screen_deduction: 0.00,
    fines: 0.00,
    bonus: 350.00,
    net: 4700.00,
    generated_at: '2026-09-30T23:59:00Z',
    payment_status: 'sent',
    disbursed_at: '2026-10-01T14:30:00Z',
    disbursed_by: 'usr_admin_02',
    disbursed_by_name: 'Elena Rostova, CPMA',
    transaction_reference: 'ACH-2026-90412',
    payment_method: 'Direct Deposit (ACH)',
    payment_notes: 'September 2026 net remuneration transferred to Chase Checking'
  },
  {
    id: 'pay_02',
    user_id: 'usr_employee_04',
    user_name: 'Samantha Hayes, CPB',
    employee_code: 'EC-115',
    month: '2026-09',
    base: 4333.33,
    late_deduction: 0.00,
    half_day_deduction: 0.00,
    leave_deduction: 0.00,
    screen_deduction: 25.00,
    fines: 50.00,
    bonus: 0.00,
    net: 4258.33,
    generated_at: '2026-09-30T23:59:00Z',
    payment_status: 'sent',
    disbursed_at: '2026-10-01T14:32:00Z',
    disbursed_by: 'usr_admin_02',
    disbursed_by_name: 'Elena Rostova, CPMA',
    transaction_reference: 'ACH-2026-90415',
    payment_method: 'Direct Deposit (ACH)',
    payment_notes: 'September 2026 salary disbursed with clean claim bonus adjustment'
  }
];

export const INITIAL_PRACTICES: Practice[] = [
  {
    id: 'prc_01',
    name: 'MetroHealth Comprehensive Cardiology',
    specialty: 'Cardiovascular Disease & Electrophysiology',
    ehr_system: 'AthenaHealth / AthenaCollector',
    contact_person: 'Dr. Gregory Vance, MD, FACC',
    email: 'billing@metrocardiohealth.com',
    phone: '+1 (555) 849-2041',
    address: '450 Lexington Ave, Suite 900, New York, NY 10017',
    assigned_team_id: 'tm_01',
    assigned_team_name: 'Cardiology & Interventional Revenue Team',
    monthly_volume_avg: 485000.00,
    status: 'active',
    created_at: '2025-01-15T10:00:00Z'
  },
  {
    id: 'prc_02',
    name: 'Summit Orthopedics & Sports Medicine Institute',
    specialty: 'Orthopedic Surgery & Physical Medicine',
    ehr_system: 'Kareo / Tebra Clinical',
    contact_person: 'Rachel Thorne, Practice Director',
    email: 'operations@summitortho.org',
    phone: '+1 (555) 723-9082',
    address: '1200 Highland Parkway, Suite 300, White Plains, NY 10604',
    assigned_team_id: 'tm_02',
    assigned_team_name: 'Surgical & Specialty Adjudication Team',
    monthly_volume_avg: 790000.00,
    status: 'active',
    created_at: '2025-02-01T11:00:00Z'
  },
  {
    id: 'prc_03',
    name: 'Hudson Valley Pediatrics & Adolescent Medicine',
    specialty: 'Pediatrics & Neonatal Care',
    ehr_system: 'Epic Systems / Resolute Billing',
    contact_person: 'Dr. Sarah Lin, MD, FAAP',
    email: 'contact@hudsonvalleypeds.com',
    phone: '+1 (555) 349-1120',
    address: '88 River Street, Yonkers, NY 10701',
    assigned_team_id: 'tm_01',
    assigned_team_name: 'Cardiology & Interventional Revenue Team',
    monthly_volume_avg: 245000.00,
    status: 'active',
    created_at: '2025-03-10T09:30:00Z'
  },
  {
    id: 'prc_04',
    name: 'Tri-State Oncology & Infusion Center',
    specialty: 'Medical Oncology & Hematology',
    ehr_system: 'AdvancedMD / EHR PM',
    contact_person: 'Mark Campbell, Operations Officer',
    email: 'billing@tristateoncology.com',
    phone: '+1 (555) 612-4490',
    address: '220 Central Park South, New York, NY 10019',
    assigned_team_id: 'tm_02',
    assigned_team_name: 'Surgical & Specialty Adjudication Team',
    monthly_volume_avg: 920000.00,
    status: 'active',
    created_at: '2025-04-12T08:00:00Z'
  }
];

export const INITIAL_TEAMS: Team[] = [
  {
    id: 'tm_01',
    name: 'Cardiology & Clinical Operations Team',
    department: 'Cardiology & General Medicine',
    lead_id: 'usr_employee_03',
    lead_name: 'Medical Billing Specialist',
    lead_email: 'billing@ecurebilling.com',
    lead_code: 'EC-101',
    description: 'Handles high-volume diagnostics, daily charge reconciliation, provider reporting, and clearinghouse ERA allocations.',
    member_ids: ['usr_employee_03', 'usr_employee_04', 'usr_employee_05'],
    assigned_practice_ids: ['prc_01', 'prc_03'],
    created_at: '2025-02-15T10:00:00Z'
  },
  {
    id: 'tm_02',
    name: 'Surgical & Specialty Adjudication Team',
    department: 'Surgical & Oncology Specialties',
    lead_id: 'usr_employee_04',
    lead_name: 'Sarah Jenkins',
    lead_email: 'specialist@ecurebilling.com',
    lead_code: 'EC-102',
    description: 'Responsible for complex operative reporting, modifier verification, infusion protocols, and pre-auth compliance.',
    member_ids: ['usr_employee_04', 'usr_employee_05'],
    assigned_practice_ids: ['prc_02', 'prc_04'],
    created_at: '2025-03-01T11:00:00Z'
  }
];

export const INITIAL_TEAM_TASKS: TeamTask[] = [
  {
    id: 'tsk_01',
    team_id: 'tm_01',
    task_title: 'Reconcile Outpatient Charge Slips & Modifiers',
    description: 'Verify modifier -25 and -59 for daily clinic charge capture submissions.',
    assigned_to: 'usr_employee_03',
    assigned_to_name: 'Medical Billing Specialist',
    assigned_by: 'usr_admin_02',
    assigned_by_name: 'Operations Administrator',
    due_date: '2026-10-03',
    priority: 'high',
    status: 'in_progress',
    created_at: '2026-10-02T08:00:00Z'
  },
  {
    id: 'tsk_02',
    team_id: 'tm_01',
    task_title: 'Daily AthenaHealth Remittance Balancing',
    description: 'Match ERA deposits against clinical billing ledger and flag shortfalls.',
    assigned_to: 'usr_employee_04',
    assigned_to_name: 'Sarah Jenkins',
    assigned_by: 'usr_employee_03',
    assigned_by_name: 'Medical Billing Specialist',
    due_date: '2026-10-03',
    priority: 'urgent',
    status: 'pending',
    created_at: '2026-10-02T09:00:00Z'
  },
  {
    id: 'tsk_03',
    team_id: 'tm_01',
    task_title: 'Pediatric Encounter Review & Vaccine VFC Codes',
    description: 'Review pediatric immunization encounter sheets for Hudson Valley clinic.',
    assigned_to: 'usr_employee_05',
    assigned_to_name: 'David Kim',
    assigned_by: 'usr_employee_03',
    assigned_by_name: 'Medical Billing Specialist',
    due_date: '2026-10-03',
    priority: 'normal',
    status: 'completed',
    completed_at: '2026-10-02T15:30:00Z',
    created_at: '2026-10-02T08:30:00Z'
  },
  {
    id: 'tsk_04',
    team_id: 'tm_02',
    task_title: 'Operative Meniscectomy Documentation Audit',
    description: 'Examine orthopedic surgeon notes for detailed anatomical justification.',
    assigned_to: 'usr_employee_04',
    assigned_to_name: 'Sarah Jenkins',
    assigned_by: 'usr_admin_02',
    assigned_by_name: 'Operations Administrator',
    due_date: '2026-10-04',
    priority: 'high',
    status: 'pending',
    created_at: '2026-10-02T10:00:00Z'
  }
];

export const INITIAL_ANNOUNCEMENTS: Announcement[] = [
  {
    id: 'anc_01',
    title: 'CMS 2027 E/M Coding Guideline Review & Workshop',
    body: 'Mandatory clinical webinar for all coding staff on October 18th regarding revised Medicare evaluation and management documentation rules. Attendance will be marked from office workstations.',
    priority: 'high',
    created_by: 'usr_superadmin_01',
    created_by_name: 'Arthur Sterling, CHC',
    created_at: '2026-10-01T10:00:00Z'
  },
  {
    id: 'anc_02',
    title: 'Monthly Revenue Reports Deadline: 5th of Each Month',
    body: 'Please ensure all monthly billing reconciliations and total income figures are uploaded via the Reports module before the 5th to avoid late submission penalties.',
    priority: 'normal',
    created_by: 'usr_admin_02',
    created_by_name: 'Elena Rostova, CPMA',
    created_at: '2026-10-01T08:00:00Z'
  }
];

export const INITIAL_CONVERSATIONS: Conversation[] = [
  {
    id: 'conv_01',
    title: 'Clinical Operations & Billing Desk (Team)',
    is_group: true,
    created_by: 'usr_admin_02',
    created_at: '2026-09-01T08:00:00Z',
    last_message: 'Remember to verify modifier -59 on all knee arthroscopy claims.',
    last_message_at: '2026-10-02T10:30:00Z'
  },
  {
    id: 'conv_02',
    title: 'Elena Rostova (Direct)',
    is_group: false,
    created_by: 'usr_admin_02',
    created_at: '2026-09-15T09:00:00Z',
    last_message: 'Approved your leave request for AAPC symposium.',
    last_message_at: '2026-10-01T16:20:00Z'
  }
];

export const INITIAL_MESSAGES: Message[] = [
  {
    id: 'msg_01',
    conversation_id: 'conv_01',
    sender_id: 'usr_admin_02',
    sender_name: 'Elena Rostova, CPMA',
    text: 'Good morning team. Today Medicare 835 remittances for September week 4 have posted.',
    sent_at: '2026-10-02T08:30:00Z'
  },
  {
    id: 'msg_02',
    conversation_id: 'conv_01',
    sender_id: 'usr_employee_03',
    sender_name: 'Jordan Tyler, CPC',
    text: 'Understood. Reviewing the cardiology accounts right now.',
    sent_at: '2026-10-02T08:35:00Z'
  }
];

export const INITIAL_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'notif_01',
    user_id: 'usr_employee_03',
    type: 'payroll',
    text: 'Your September payroll breakdown has been finalized. Net: $4,700.00 (Includes $350 Clean Claim Bonus).',
    read: false,
    link: 'salary',
    created_at: '2026-10-01T08:00:00Z'
  },
  {
    id: 'notif_02',
    user_id: 'usr_employee_03',
    type: 'leave',
    text: 'Your leave request for Oct 15–16 has been APPROVED by Elena Rostova.',
    read: false,
    link: 'leaves',
    created_at: '2026-09-29T14:00:00Z'
  },
  {
    id: 'notif_03',
    user_id: null, // Broadcast
    type: 'announcement',
    text: 'New announcement posted: CMS 2027 E/M Coding Guideline Review & Workshop.',
    read: true,
    link: 'announcements',
    created_at: '2026-10-01T10:00:00Z'
  }
];

export const INITIAL_AUDIT_LOGS: AuditLog[] = [
  {
    id: 'aud_01',
    actor_id: 'usr_admin_02',
    actor_name: 'Elena Rostova',
    actor_role: 'admin',
    action: 'REGISTER_WORKSTATION',
    target: 'workstations',
    details: { label: 'Office Bay 2 - Dedicated Jordan Tyler', workstation_id: 'ws_desk_02' },
    created_at: '2026-09-01T08:30:00Z'
  },
  {
    id: 'aud_02',
    actor_id: 'usr_employee_03',
    actor_name: 'Jordan Tyler',
    actor_role: 'employee',
    action: 'ATTENDANCE_MARKED',
    target: 'attendance',
    details: { status: 'present', workstation: 'ws_desk_02', time: '08:06:14 EST' },
    created_at: '2026-10-02T08:06:14Z'
  },
  {
    id: 'aud_03',
    actor_id: 'usr_superadmin_01',
    actor_name: 'Arthur Sterling',
    actor_role: 'superadmin',
    action: 'COMPANY_SETTINGS_UPDATED',
    target: 'company_settings',
    details: { grace_minutes: 15, late_marks_per_deduction: 3 },
    created_at: '2026-09-15T12:00:00Z'
  }
];

export const INITIAL_CONFIG: PortalConfig = {
  company_name: 'eCure Medical Billing Company',
  currency: 'USD',
  currency_symbol: '$',
  working_days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
  timezone: 'America/New_York',
  clearinghouse_partner: 'Change Healthcare (Optum / RelayHealth)',
  npi_registry_mode: 'live',
  scrubber_rules_version: 'v2026.4.1 (CMS-1500 & NCCI Edits)'
};

export const INITIAL_CLINICS: Clinic[] = [
  {
    id: 'cln_01',
    name: 'MetroHealth Comprehensive Cardiology',
    npi: '1942385901',
    tax_id: '84-1928374',
    specialty: 'Cardiovascular Disease & Interventional',
    contact_person: 'Dr. Gregory Vance, MD, FACC',
    email: 'billing@metrocardiohealth.com',
    phone: '+1 (555) 849-2041',
    address: '450 Lexington Ave, Suite 900, New York, NY 10017',
    active_claims_count: 38,
    total_billed_ytd: 482500.00,
    clean_claim_rate: 96.4,
    created_at: '2025-01-15T10:00:00Z'
  },
  {
    id: 'cln_02',
    name: 'Summit Orthopedics & Sports Medicine Institute',
    npi: '1839201948',
    tax_id: '92-8374619',
    specialty: 'Orthopedic Surgery & Physical Therapy',
    contact_person: 'Rachel Thorne, Practice Director',
    email: 'operations@summitortho.org',
    phone: '+1 (555) 723-9082',
    address: '1200 Highland Parkway, Suite 300, White Plains, NY 10604',
    active_claims_count: 64,
    total_billed_ytd: 791400.00,
    clean_claim_rate: 94.8,
    created_at: '2025-02-01T11:00:00Z'
  },
  {
    id: 'cln_03',
    name: 'Hudson Valley Pediatrics & Adolescent Medicine',
    npi: '1492049182',
    tax_id: '13-9482710',
    specialty: 'Pediatrics & Developmental Medicine',
    contact_person: 'Dr. Sarah Lin, MD, FAAP',
    email: 'contact@hudsonvalleypeds.com',
    phone: '+1 (555) 349-1120',
    address: '88 River Street, Yonkers, NY 10701',
    active_claims_count: 22,
    total_billed_ytd: 245800.00,
    clean_claim_rate: 98.1,
    created_at: '2025-03-10T09:30:00Z'
  }
];

export const INITIAL_CLAIMS: Claim[] = [
  {
    id: 'clm_901',
    claim_number: 'CLM-2026-90184',
    clinic_id: 'cln_01',
    clinic_name: 'MetroHealth Comprehensive Cardiology',
    patient_name: 'Eleanor Vance',
    patient_id: 'PT-8941',
    patient_dob: '1962-04-18',
    insured_id: 'BCBS-NY-994821',
    payer_name: 'Blue Cross Blue Shield of New York',
    payer_id: 'BCBS01',
    provider_name: 'Dr. Gregory Vance, MD',
    provider_npi: '1942385901',
    date_of_service: '2026-09-24',
    billed_amount: 1450.00,
    allowed_amount: 1120.00,
    paid_amount: 896.00,
    patient_responsibility: 224.00,
    status: 'paid',
    assigned_to: 'usr_employee_03',
    assigned_to_name: 'Jordan Tyler, CPC',
    items: [
      {
        id: 'itm_01',
        cpt_code: '93000',
        description: 'Electrocardiogram, routine ECG with at least 12 leads',
        icd10_codes: ['I10', 'I48.91'],
        units: 1,
        charge_per_unit: 250.00,
        total_charge: 250.00
      },
      {
        id: 'itm_02',
        cpt_code: '93306',
        description: 'Echocardiography, transthoracic, real-time with image documentation (2D)',
        icd10_codes: ['I48.91', 'I50.9'],
        units: 1,
        charge_per_unit: 1200.00,
        total_charge: 1200.00
      }
    ],
    created_at: '2026-09-25T14:30:00Z',
    updated_at: '2026-09-30T10:15:00Z'
  },
  {
    id: 'clm_902',
    claim_number: 'CLM-2026-90219',
    clinic_id: 'cln_02',
    clinic_name: 'Summit Orthopedics & Sports Medicine Institute',
    patient_name: 'Marcus Brody',
    patient_id: 'PT-7712',
    patient_dob: '1985-11-03',
    insured_id: 'AETNA-881920',
    payer_name: 'Aetna Health National',
    payer_id: 'AET01',
    provider_name: 'Dr. David Keller, MD',
    provider_npi: '1839201948',
    date_of_service: '2026-09-28',
    billed_amount: 2800.00,
    status: 'denied',
    denial_code: 'CO-16',
    denial_reason: 'Claim lacks information which is needed for adjudication. Operative surgical report required.',
    appeal_status: 'Appealed - Records Attached',
    appeal_deadline: '2026-10-28',
    assigned_to: 'usr_employee_04',
    assigned_to_name: 'Samantha Hayes, CPB',
    items: [
      {
        id: 'itm_03',
        cpt_code: '29881',
        description: 'Arthroscopy, knee, surgical; with meniscectomy (medial or lateral)',
        modifiers: ['RT'],
        icd10_codes: ['M23.22'],
        units: 1,
        charge_per_unit: 2800.00,
        total_charge: 2800.00
      }
    ],
    created_at: '2026-09-29T09:00:00Z',
    updated_at: '2026-10-01T15:45:00Z'
  },
  {
    id: 'clm_903',
    claim_number: 'CLM-2026-90342',
    clinic_id: 'cln_03',
    clinic_name: 'Hudson Valley Pediatrics & Adolescent Medicine',
    patient_name: 'Chloe Gallagher',
    patient_id: 'PT-9930',
    patient_dob: '2018-06-22',
    insured_id: 'UHC-COMM-78912',
    payer_name: 'UnitedHealthcare Commercial',
    payer_id: 'UHC01',
    provider_name: 'Dr. Sarah Lin, MD',
    provider_npi: '1492049182',
    date_of_service: '2026-10-01',
    billed_amount: 385.00,
    status: 'draft',
    assigned_to: 'usr_employee_03',
    assigned_to_name: 'Jordan Tyler, CPC',
    items: [
      {
        id: 'itm_04',
        cpt_code: '99214',
        description: 'Office or other outpatient visit, 30-39 minutes moderate MDM',
        icd10_codes: ['J02.9'],
        units: 1,
        charge_per_unit: 215.00,
        total_charge: 215.00
      },
      {
        id: 'itm_05',
        cpt_code: '87880',
        description: 'Infectious agent antigen detection, Strep A rapid test',
        icd10_codes: ['J02.9'],
        units: 1,
        charge_per_unit: 170.00,
        total_charge: 170.00
      }
    ],
    created_at: '2026-10-01T16:00:00Z',
    updated_at: '2026-10-01T16:00:00Z'
  }
];

export const INITIAL_BATCHES: BillingBatch[] = [
  {
    id: 'btc_01',
    batch_number: 'EDI-837P-2026-0929',
    payer_group: 'Medicare Part B / CMS',
    claims_count: 48,
    total_billed: 89400.00,
    created_at: '2026-09-29T18:00:00Z',
    status: 'acknowledged',
    edi_type: '837P'
  },
  {
    id: 'btc_02',
    batch_number: 'EDI-837P-2026-1001',
    payer_group: 'Commercial Payers (BCBS / Aetna / UHC)',
    claims_count: 32,
    total_billed: 64150.00,
    created_at: '2026-10-01T17:30:00Z',
    status: 'transmitted',
    edi_type: '837P'
  }
];


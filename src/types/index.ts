export type Role = 'superadmin' | 'admin' | 'employee';
export type Theme = 'light' | 'dark' | 'ocean' | 'emerald';
export type UserStatus = 'active' | 'disabled';
export type AttendanceStatus = 'present' | 'late' | 'half_day' | 'absent' | 'leave';
export type WorkstationStatus = 'active' | 'revoked';
export type LeaveStatus = 'pending' | 'approved' | 'rejected';
export type PriorityLevel = 'low' | 'normal' | 'high' | 'urgent';

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  role: Role;
  employee_code: string;
  department: string;
  base_salary: number;
  shift_start: string; // e.g. "08:00:00"
  status: UserStatus;
  theme: Theme;
  must_change_password: boolean;
  password?: string;
  consent_accepted_at?: string | null;
  created_by?: string;
  avatar_url?: string;
  phone?: string;
  team_id?: string;
  team_name?: string;
  active?: boolean;
  claims_processed_count?: number;
  last_login_at?: string;
  created_at: string;
  updated_at?: string;
}

export interface TeamTask {
  id: string;
  team_id: string;
  task_title: string;
  description?: string;
  assigned_to: string;
  assigned_to_name?: string;
  assigned_by: string;
  assigned_by_name?: string;
  due_date?: string;
  priority: 'low' | 'normal' | 'high' | 'urgent';
  status: 'pending' | 'in_progress' | 'completed';
  file_attachment_name?: string;
  created_at: string;
  completed_at?: string | null;
}

export interface CompanySettings {
  id?: number;
  company_name: string;
  timezone: string;
  shift_start: string;
  grace_minutes: number;
  half_day_after_minutes: number;
  absent_after_minutes: number;
  leaves_per_month: number;
  leave_deduction_per_day: number;
  late_marks_per_deduction: number;
  min_daily_screen_minutes: number;
  screen_shortfall_deduction: number;
  report_deadline_day: number;
  allowed_ips: string[];
}

export interface Workstation {
  id: string;
  label: string;
  token_hash: string;
  assigned_user_id?: string | null; // null = any employee may use it
  assigned_user_name?: string | null;
  user_agent?: string;
  status: WorkstationStatus;
  registered_by?: string;
  registered_at: string;
}

export interface Attendance {
  id: string;
  user_id: string;
  user_name?: string;
  employee_code?: string;
  date: string; // YYYY-MM-DD
  check_in_at: string;
  check_out_at?: string;
  total_hours?: number;
  status: AttendanceStatus;
  late_minutes: number;
  workstation_id?: string;
  workstation_label?: string;
  ip?: string;
  admin_override: boolean;
  override_reason?: string;
  created_at: string;
}

export interface AttendanceAttempt {
  id: string;
  user_id?: string;
  user_name?: string;
  attempted_at: string;
  ip?: string;
  workstation_id?: string;
  success: boolean;
  failure_reason?: string;
}

export interface LeaveRequest {
  id: string;
  user_id: string;
  user_name?: string;
  employee_code?: string;
  from_date: string;
  to_date: string;
  reason: string;
  status: LeaveStatus;
  decided_by?: string;
  decided_by_name?: string;
  created_at: string;
  updated_at?: string;
}

export interface ScreenTime {
  id: string;
  user_id: string;
  user_name?: string;
  date: string; // YYYY-MM-DD
  active_seconds: number;
  last_heartbeat: string;
}

export interface Bonus {
  id: string;
  user_id: string;
  user_name?: string;
  amount: number;
  reason: string;
  month: string; // YYYY-MM
  created_by?: string;
  created_by_name?: string;
  created_at: string;
}

export interface Fine {
  id: string;
  user_id: string;
  user_name?: string;
  amount: number;
  reason: string;
  month: string; // YYYY-MM
  created_by?: string;
  created_by_name?: string;
  created_at: string;
}

export interface MonthlyReport {
  id: string;
  user_id: string;
  user_name?: string;
  employee_code?: string;
  month: string; // YYYY-MM
  total_income: number;
  file_path: string;
  file_name?: string;
  submitted_at: string;
  is_late: boolean;
  notes?: string;
}

export type PaymentStatus = 'pending' | 'sent' | 'processing';

export interface Payroll {
  id: string;
  user_id: string;
  user_name?: string;
  employee_code?: string;
  month: string; // YYYY-MM
  base: number;
  late_deduction: number;
  half_day_deduction: number;
  leave_deduction: number;
  screen_deduction: number;
  fines: number;
  bonus: number;
  net: number;
  generated_at: string;
  payment_status?: PaymentStatus;
  disbursed_at?: string;
  disbursed_by?: string;
  disbursed_by_name?: string;
  transaction_reference?: string;
  payment_method?: string;
  payment_notes?: string;
}

export interface Practice {
  id: string;
  name: string;
  specialty: string;
  ehr_system?: string;
  contact_person: string;
  email: string;
  phone: string;
  address?: string;
  assigned_team_id?: string | null;
  assigned_team_name?: string | null;
  monthly_volume_avg?: number;
  status: 'active' | 'onboarding' | 'paused';
  created_at: string;
}

export interface Team {
  id: string;
  name: string;
  department: string;
  lead_id: string;
  lead_name?: string;
  lead_email?: string;
  lead_code?: string;
  description?: string;
  member_ids: string[];
  members?: UserProfile[];
  assigned_practice_ids: string[];
  assigned_practices?: Practice[];
  created_at: string;
  updated_at?: string;
}

export interface Conversation {
  id: string;
  title?: string;
  is_group: boolean;
  created_by?: string;
  created_at: string;
  members?: UserProfile[];
  last_message?: string;
  last_message_at?: string;
}

export interface ConversationMember {
  id: string;
  conversation_id: string;
  user_id: string;
  joined_at: string;
}

export interface Message {
  id: string;
  conversation_id: string;
  sender_id: string;
  sender_name?: string;
  text?: string;
  file_path?: string;
  file_name?: string;
  file_size?: string;
  sent_at: string;
}

export interface MessageRead {
  id: string;
  message_id: string;
  user_id: string;
  read_at: string;
}

export interface Announcement {
  id: string;
  title: string;
  body: string;
  priority: PriorityLevel;
  created_by?: string;
  created_by_name?: string;
  created_at: string;
}

export interface AppNotification {
  id: string;
  user_id?: string | null; // null for broadcast
  type: string;
  text: string;
  read: boolean;
  link?: string;
  created_at: string;
}

export interface AuditLog {
  id: string;
  actor_id?: string;
  actor_name?: string;
  actor_role?: Role;
  action: string;
  target: string;
  target_id?: string;
  target_entity?: string;
  ip_address?: string;
  timestamp?: string;
  details?: Record<string, any>;
  created_at: string;
}

export type ClaimStatus =
  | 'draft'
  | 'scrubbing'
  | 'submitted'
  | 'in_review'
  | 'paid'
  | 'denied'
  | 'appealed';

export type DenialReasonCode =
  | 'CO-16' // Lacks info / needs medical records
  | 'CO-18' // Exact duplicate claim
  | 'CO-27' // Coverage terminated prior to service
  | 'CO-45' // Charges exceed fee schedule
  | 'CO-97' // Bundled service
  | 'CO-197' // Pre-certification / auth missing
  | 'OA-23' // Prior payer paid
  | 'PR-1'  // Deductible amount
  | 'PR-2'; // Coinsurance amount

export interface ClaimItem {
  id: string;
  cpt_code: string;
  description: string;
  modifiers?: string[];
  icd10_codes: string[];
  units: number;
  charge_per_unit: number;
  total_charge: number;
}

export interface ClaimDocument {
  id: string;
  name: string;
  file_path?: string;
  url?: string;
  size?: string;
  uploaded_at: string;
  size_kb?: number;
}

export interface Claim {
  id: string;
  claim_number: string;
  clinic_id: string;
  clinic_name: string;
  patient_name: string;
  patient_id: string;
  patient_dob: string;
  insured_id: string;
  payer_name: string;
  payer_id: string;
  provider_name: string;
  provider_npi: string;
  date_of_service: string;
  submission_date?: string;
  billed_amount: number;
  allowed_amount?: number;
  paid_amount?: number;
  patient_responsibility?: number;
  status: ClaimStatus;
  denial_code?: DenialReasonCode;
  denial_reason?: string;
  denial_description?: string;
  appeal_status?: string;
  appeal_deadline?: string;
  assigned_to?: string;
  assigned_to_name?: string;
  items?: ClaimItem[];
  cpt_codes?: any[];
  icd10_codes?: any[];
  notes?: string;
  documents?: ClaimDocument[];
  validation_issues?: string[];
  created_at: string;
  updated_at: string;
}

export interface Clinic {
  id: string;
  name: string;
  npi: string;
  tax_id: string;
  specialty: string;
  contact_person: string;
  email: string;
  phone: string;
  address: string;
  city?: string;
  state?: string;
  zip?: string;
  active_claims_count: number;
  total_billed_ytd: number;
  clean_claim_rate: number;
  created_at: string;
}

export interface BillingBatch {
  id: string;
  batch_number: string;
  payer_group: string;
  claims_count?: number;
  total_claims?: number;
  accepted_count?: number;
  rejected_count?: number;
  total_billed?: number;
  total_amount?: number;
  clearinghouse?: string;
  created_at: string;
  status: 'pending' | 'transmitted' | 'acknowledged' | 'rejected' | 'accepted';
  edi_type: '837P' | '837I' | '835_ERA';
}

export interface PortalConfig {
  company_name: string;
  currency: string;
  currency_symbol: string;
  working_days: string[];
  timezone: string;
  clearinghouse_partner: string;
  clearinghouse_name?: string;
  npi_registry_mode: 'live' | 'sandbox';
  scrubber_rules_version: string;
}


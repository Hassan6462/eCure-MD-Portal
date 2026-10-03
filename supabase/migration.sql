-- ==============================================================================
-- eCure Medical Billing Company - Master Production Migration
-- Tables, Foreign Keys, Indexes, RLS, Helper Functions, Triggers & pg_cron Jobs
-- Paste directly into Supabase SQL Editor
-- ==============================================================================

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
-- Note: Enable pg_cron via Supabase Dashboard -> Database -> Extensions if not already enabled.
-- CREATE EXTENSION IF NOT EXISTS "pg_cron";

-- 2. ENUMS
DO $$ BEGIN
  CREATE TYPE user_role AS ENUM ('superadmin', 'admin', 'employee');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE user_status AS ENUM ('active', 'disabled');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE attendance_status AS ENUM ('present', 'late', 'half_day', 'absent', 'leave');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE workstation_status AS ENUM ('active', 'revoked');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE leave_status AS ENUM ('pending', 'approved', 'rejected');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE priority_level AS ENUM ('low', 'normal', 'high', 'urgent');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- 3. TABLES DEFINITION

-- 3.1 PROFILES (1-to-1 with auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  role user_role DEFAULT 'employee'::user_role NOT NULL,
  employee_code TEXT UNIQUE NOT NULL,
  department TEXT NOT NULL DEFAULT 'Billing Operations',
  base_salary NUMERIC(12, 2) NOT NULL DEFAULT 45000.00,
  shift_start TIME NOT NULL DEFAULT '08:00:00',
  status user_status DEFAULT 'active'::user_status NOT NULL,
  theme TEXT NOT NULL DEFAULT 'light',
  must_change_password BOOLEAN NOT NULL DEFAULT true,
  consent_accepted_at TIMESTAMPTZ,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 3.2 COMPANY SETTINGS (Single row system configuration)
CREATE TABLE IF NOT EXISTS public.company_settings (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  company_name TEXT NOT NULL DEFAULT 'eCure Medical Billing Company',
  timezone TEXT NOT NULL DEFAULT 'America/New_York',
  shift_start TIME NOT NULL DEFAULT '08:00:00',
  grace_minutes INTEGER NOT NULL DEFAULT 15,
  half_day_after_minutes INTEGER NOT NULL DEFAULT 120,
  absent_after_minutes INTEGER NOT NULL DEFAULT 240,
  leaves_per_month NUMERIC(4, 1) NOT NULL DEFAULT 1.5,
  leave_deduction_per_day NUMERIC(10, 2) NOT NULL DEFAULT 150.00,
  late_marks_per_deduction INTEGER NOT NULL DEFAULT 3,
  min_daily_screen_minutes INTEGER NOT NULL DEFAULT 360,
  screen_shortfall_deduction NUMERIC(10, 2) NOT NULL DEFAULT 25.00,
  report_deadline_day INTEGER NOT NULL DEFAULT 5,
  allowed_ips TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- Seed initial single row
INSERT INTO public.company_settings (id, company_name, timezone)
VALUES (1, 'eCure Medical Billing Company', 'America/New_York')
ON CONFLICT (id) DO UPDATE SET
  company_name = EXCLUDED.company_name,
  timezone = EXCLUDED.timezone;

-- 3.3 WORKSTATIONS (Admin-registered office desktop devices)
CREATE TABLE IF NOT EXISTS public.workstations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  label TEXT NOT NULL,
  token_hash TEXT UNIQUE NOT NULL,
  assigned_user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL, -- NULL = shared by any authorized employee
  user_agent TEXT,
  status workstation_status NOT NULL DEFAULT 'active'::workstation_status,
  registered_by UUID REFERENCES public.profiles(id),
  registered_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 3.4 ATTENDANCE
CREATE TABLE IF NOT EXISTS public.attendance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  check_in_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  status attendance_status NOT NULL DEFAULT 'present'::attendance_status,
  late_minutes INTEGER NOT NULL DEFAULT 0,
  workstation_id UUID REFERENCES public.workstations(id),
  ip TEXT,
  admin_override BOOLEAN NOT NULL DEFAULT false,
  override_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  CONSTRAINT uq_user_attendance_date UNIQUE (user_id, date)
);

-- 3.5 ATTENDANCE ATTEMPTS (Immutable audit of all check-in attempts)
CREATE TABLE IF NOT EXISTS public.attendance_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  attempted_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  ip TEXT,
  workstation_id UUID REFERENCES public.workstations(id),
  success BOOLEAN NOT NULL,
  failure_reason TEXT
);

-- 3.6 LEAVE REQUESTS
CREATE TABLE IF NOT EXISTS public.leave_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  from_date DATE NOT NULL,
  to_date DATE NOT NULL,
  reason TEXT NOT NULL,
  status leave_status NOT NULL DEFAULT 'pending'::leave_status,
  decided_by UUID REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  CONSTRAINT check_dates CHECK (to_date >= from_date)
);

-- 3.7 SCREEN TIME (Open-portal active tracker)
CREATE TABLE IF NOT EXISTS public.screen_time (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  active_seconds INTEGER NOT NULL DEFAULT 0,
  last_heartbeat TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  CONSTRAINT uq_user_screen_date UNIQUE (user_id, date)
);

-- 3.8 BONUSES
CREATE TABLE IF NOT EXISTS public.bonuses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  amount NUMERIC(10, 2) NOT NULL CHECK (amount > 0),
  reason TEXT NOT NULL,
  month TEXT NOT NULL, -- Format YYYY-MM
  created_by UUID REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 3.9 FINES
CREATE TABLE IF NOT EXISTS public.fines (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  amount NUMERIC(10, 2) NOT NULL CHECK (amount > 0),
  reason TEXT NOT NULL,
  month TEXT NOT NULL, -- Format YYYY-MM
  created_by UUID REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 3.10 MONTHLY REPORTS
CREATE TABLE IF NOT EXISTS public.monthly_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  month TEXT NOT NULL, -- Format YYYY-MM
  total_income NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
  file_path TEXT NOT NULL,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  is_late BOOLEAN NOT NULL DEFAULT false,
  notes TEXT,
  CONSTRAINT uq_user_report_month UNIQUE (user_id, month)
);

-- 3.11 PAYROLL
CREATE TABLE IF NOT EXISTS public.payroll (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  month TEXT NOT NULL, -- Format YYYY-MM
  base NUMERIC(12, 2) NOT NULL,
  late_deduction NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
  half_day_deduction NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
  leave_deduction NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
  screen_deduction NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
  fines NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
  bonus NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
  net NUMERIC(12, 2) NOT NULL,
  generated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  CONSTRAINT uq_user_payroll_month UNIQUE (user_id, month)
);

-- 3.12 CONVERSATIONS, MEMBERS, MESSAGES & READS
CREATE TABLE IF NOT EXISTS public.conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT,
  is_group BOOLEAN NOT NULL DEFAULT false,
  created_by UUID REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE TABLE IF NOT EXISTS public.conversation_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  joined_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  CONSTRAINT uq_conversation_member UNIQUE (conversation_id, user_id)
);

CREATE TABLE IF NOT EXISTS public.messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  text TEXT,
  file_path TEXT,
  sent_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE TABLE IF NOT EXISTS public.message_reads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  message_id UUID NOT NULL REFERENCES public.messages(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  read_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  CONSTRAINT uq_message_read UNIQUE (message_id, user_id)
);

-- 3.13 ANNOUNCEMENTS
CREATE TABLE IF NOT EXISTS public.announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  priority priority_level NOT NULL DEFAULT 'normal'::priority_level,
  created_by UUID REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 3.14 NOTIFICATIONS
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE, -- NULL indicates broadcast to all active staff
  type TEXT NOT NULL DEFAULT 'info',
  text TEXT NOT NULL,
  read BOOLEAN NOT NULL DEFAULT false,
  link TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 3.15 AUDIT LOGS
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  target TEXT NOT NULL,
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 4. PERFORMANCE & LOOKUP INDEXES
CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);
CREATE INDEX IF NOT EXISTS idx_profiles_status ON public.profiles(status);
CREATE INDEX IF NOT EXISTS idx_workstations_token_hash ON public.workstations(token_hash);
CREATE INDEX IF NOT EXISTS idx_attendance_user_date ON public.attendance(user_id, date);
CREATE INDEX IF NOT EXISTS idx_attendance_date ON public.attendance(date);
CREATE INDEX IF NOT EXISTS idx_screen_time_user_date ON public.screen_time(user_id, date);
CREATE INDEX IF NOT EXISTS idx_payroll_user_month ON public.payroll(user_id, month);
CREATE INDEX IF NOT EXISTS idx_messages_conversation ON public.messages(conversation_id, sent_at);
CREATE INDEX IF NOT EXISTS idx_notifications_user_read ON public.notifications(user_id, read);
CREATE INDEX IF NOT EXISTS idx_audit_logs_actor ON public.audit_logs(actor_id, created_at DESC);

-- 5. HELPER FUNCTION: get_my_role()
CREATE OR REPLACE FUNCTION public.get_my_role()
RETURNS user_role
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, auth
AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$;

-- 6. ENABLE ROW LEVEL SECURITY (RLS) ON EVERY TABLE
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.company_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workstations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leave_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.screen_time ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bonuses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fines ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.monthly_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payroll ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversation_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.message_reads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- 7. RLS POLICIES

-- 7.1 PROFILES
-- Anyone authenticated can view profiles (to display team members, assignees, senders)
CREATE POLICY "profiles_select_all_authenticated" ON public.profiles
  FOR SELECT TO authenticated USING (true);

-- User can update their own theme and consent_accepted_at or password change flag
CREATE POLICY "profiles_update_own" ON public.profiles
  FOR UPDATE TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (
    auth.uid() = id
    AND (public.get_my_role() IN ('admin', 'superadmin') OR role = (SELECT p.role FROM public.profiles p WHERE p.id = auth.uid()))
  );

-- Admins and Superadmins can update staff status, shift, salary, etc.
CREATE POLICY "profiles_admin_update" ON public.profiles
  FOR UPDATE TO authenticated
  USING (public.get_my_role() IN ('admin', 'superadmin'));

-- Only superadmin can create admins; only admins/superadmins can insert employees (handled via Edge Function or DB policy)
CREATE POLICY "profiles_admin_insert" ON public.profiles
  FOR INSERT TO authenticated
  WITH CHECK (
    public.get_my_role() = 'superadmin' OR
    (public.get_my_role() = 'admin' AND role = 'employee')
  );

-- 7.2 COMPANY SETTINGS
CREATE POLICY "company_settings_select" ON public.company_settings
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "company_settings_admin_modify" ON public.company_settings
  FOR ALL TO authenticated
  USING (public.get_my_role() IN ('admin', 'superadmin'))
  WITH CHECK (public.get_my_role() IN ('admin', 'superadmin'));

-- 7.3 WORKSTATIONS
-- Employees can view workstations (to know office computer name)
CREATE POLICY "workstations_select" ON public.workstations
  FOR SELECT TO authenticated USING (true);

-- Employees NEVER directly insert/update/delete workstations (admin only)
CREATE POLICY "workstations_admin_all" ON public.workstations
  FOR ALL TO authenticated
  USING (public.get_my_role() IN ('admin', 'superadmin'))
  WITH CHECK (public.get_my_role() IN ('admin', 'superadmin'));

-- 7.4 ATTENDANCE
-- Employees can SELECT only their own attendance; Admins can select all
CREATE POLICY "attendance_select" ON public.attendance
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR public.get_my_role() IN ('admin', 'superadmin'));

-- Employees can NEVER directly insert/update/delete attendance (marked via mark_attendance SECURITY DEFINER function)
CREATE POLICY "attendance_admin_modify" ON public.attendance
  FOR ALL TO authenticated
  USING (public.get_my_role() IN ('admin', 'superadmin'))
  WITH CHECK (public.get_my_role() IN ('admin', 'superadmin'));

-- 7.5 ATTENDANCE ATTEMPTS
CREATE POLICY "attendance_attempts_select" ON public.attendance_attempts
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR public.get_my_role() IN ('admin', 'superadmin'));

-- 7.6 LEAVE REQUESTS
CREATE POLICY "leaves_select" ON public.leave_requests
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR public.get_my_role() IN ('admin', 'superadmin'));

CREATE POLICY "leaves_employee_insert" ON public.leave_requests
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "leaves_admin_update" ON public.leave_requests
  FOR UPDATE TO authenticated
  USING (public.get_my_role() IN ('admin', 'superadmin'));

-- 7.7 SCREEN TIME
-- Employees can SELECT only their own screen_time; Admins can select all
CREATE POLICY "screen_time_select" ON public.screen_time
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR public.get_my_role() IN ('admin', 'superadmin'));

-- Employees can NEVER directly insert/update/delete screen_time (only via heartbeat SECURITY DEFINER)
CREATE POLICY "screen_time_admin_all" ON public.screen_time
  FOR ALL TO authenticated
  USING (public.get_my_role() IN ('admin', 'superadmin'))
  WITH CHECK (public.get_my_role() IN ('admin', 'superadmin'));

-- 7.8 BONUSES & FINES
-- Employees can SELECT only their own bonuses/fines
CREATE POLICY "bonuses_select" ON public.bonuses
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR public.get_my_role() IN ('admin', 'superadmin'));

CREATE POLICY "bonuses_admin_all" ON public.bonuses
  FOR ALL TO authenticated
  USING (public.get_my_role() IN ('admin', 'superadmin'))
  WITH CHECK (public.get_my_role() IN ('admin', 'superadmin'));

CREATE POLICY "fines_select" ON public.fines
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR public.get_my_role() IN ('admin', 'superadmin'));

CREATE POLICY "fines_admin_all" ON public.fines
  FOR ALL TO authenticated
  USING (public.get_my_role() IN ('admin', 'superadmin'))
  WITH CHECK (public.get_my_role() IN ('admin', 'superadmin'));

-- 7.9 MONTHLY REPORTS
CREATE POLICY "reports_select" ON public.monthly_reports
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR public.get_my_role() IN ('admin', 'superadmin'));

CREATE POLICY "reports_employee_insert" ON public.monthly_reports
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "reports_admin_update" ON public.monthly_reports
  FOR UPDATE TO authenticated
  USING (public.get_my_role() IN ('admin', 'superadmin'));

-- 7.10 PAYROLL
-- Employees can SELECT only their own payroll; Admins can select all
CREATE POLICY "payroll_select" ON public.payroll
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR public.get_my_role() IN ('admin', 'superadmin'));

-- Employees can NEVER directly insert/update/delete payroll
CREATE POLICY "payroll_admin_all" ON public.payroll
  FOR ALL TO authenticated
  USING (public.get_my_role() IN ('admin', 'superadmin'))
  WITH CHECK (public.get_my_role() IN ('admin', 'superadmin'));

-- 7.11 CONVERSATIONS & MESSAGING
CREATE POLICY "conversations_select" ON public.conversations
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.conversation_members cm
      WHERE cm.conversation_id = id AND cm.user_id = auth.uid()
    ) OR public.get_my_role() IN ('admin', 'superadmin')
  );

CREATE POLICY "conversation_members_select" ON public.conversation_members
  FOR SELECT TO authenticated
  USING (
    user_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM public.conversation_members cm
      WHERE cm.conversation_id = conversation_id AND cm.user_id = auth.uid()
    ) OR public.get_my_role() IN ('admin', 'superadmin')
  );

CREATE POLICY "messages_select" ON public.messages
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.conversation_members cm
      WHERE cm.conversation_id = conversation_id AND cm.user_id = auth.uid()
    ) OR public.get_my_role() IN ('admin', 'superadmin')
  );

CREATE POLICY "messages_insert" ON public.messages
  FOR INSERT TO authenticated
  WITH CHECK (
    sender_id = auth.uid() AND
    EXISTS (
      SELECT 1 FROM public.conversation_members cm
      WHERE cm.conversation_id = conversation_id AND cm.user_id = auth.uid()
    )
  );

CREATE POLICY "message_reads_all" ON public.message_reads
  FOR ALL TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- 7.12 ANNOUNCEMENTS
CREATE POLICY "announcements_select" ON public.announcements
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "announcements_admin_all" ON public.announcements
  FOR ALL TO authenticated
  USING (public.get_my_role() IN ('admin', 'superadmin'))
  WITH CHECK (public.get_my_role() IN ('admin', 'superadmin'));

-- 7.13 NOTIFICATIONS
-- Employees can SELECT only their own notifications or broadcast notifications (user_id IS NULL)
CREATE POLICY "notifications_select" ON public.notifications
  FOR SELECT TO authenticated
  USING (user_id IS NULL OR user_id = auth.uid() OR public.get_my_role() IN ('admin', 'superadmin'));

CREATE POLICY "notifications_update" ON public.notifications
  FOR UPDATE TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- 7.14 AUDIT LOGS
CREATE POLICY "audit_logs_select" ON public.audit_logs
  FOR SELECT TO authenticated
  USING (public.get_my_role() IN ('admin', 'superadmin'));

-- 8. SECURITY DEFINER FUNCTIONS

-- 8.1 REGISTER WORKSTATION (Admin Only)
CREATE OR REPLACE FUNCTION public.register_workstation(
  p_token_hash TEXT,
  p_label TEXT,
  p_assigned_user_id UUID DEFAULT NULL,
  p_user_agent TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  v_role user_role;
  v_new_id UUID;
BEGIN
  SELECT role INTO v_role FROM public.profiles WHERE id = auth.uid();
  IF v_role NOT IN ('admin', 'superadmin') THEN
    RAISE EXCEPTION 'Access denied: Only administrators can register office workstations.';
  END IF;

  INSERT INTO public.workstations (
    label,
    token_hash,
    assigned_user_id,
    user_agent,
    status,
    registered_by
  ) VALUES (
    p_label,
    p_token_hash,
    p_assigned_user_id,
    p_user_agent,
    'active',
    auth.uid()
  )
  RETURNING id INTO v_new_id;

  INSERT INTO public.audit_logs (actor_id, action, target, details)
  VALUES (
    auth.uid(),
    'REGISTER_WORKSTATION',
    'workstations',
    jsonb_build_object('workstation_id', v_new_id, 'label', p_label, 'assigned_user_id', p_assigned_user_id)
  );

  RETURN jsonb_build_object('success', true, 'workstation_id', v_new_id);
END;
$$;

-- 8.2 MARK ATTENDANCE (Server Time, Anti-Spoofing, Workstation-Locked)
CREATE OR REPLACE FUNCTION public.mark_attendance(
  p_token_hash TEXT,
  p_ip TEXT DEFAULT NULL,
  p_user_agent TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  v_user_id UUID;
  v_ws RECORD;
  v_settings RECORD;
  v_today DATE;
  v_now_tz TIMESTAMP;
  v_shift_time TIME;
  v_scheduled_start TIMESTAMP;
  v_minutes_diff NUMERIC;
  v_status attendance_status;
  v_late_minutes INTEGER := 0;
  v_existing_id UUID;
BEGIN
  v_user_id := auth.uid();
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required.';
  END IF;

  -- 1. Mobile Detection Rejection
  IF p_user_agent IS NOT NULL AND (
    p_user_agent ~* 'Mobile|Android|iPhone|iPad|webOS|BlackBerry|IEMobile|Opera Mini'
  ) THEN
    INSERT INTO public.attendance_attempts (user_id, ip, success, failure_reason)
    VALUES (v_user_id, p_ip, false, 'Mobile or tablet device detected. Office desktop required.');
    RAISE EXCEPTION 'Attendance can only be marked from an authorized office desktop computer.';
  END IF;

  -- 2. Validate Workstation
  SELECT * INTO v_ws FROM public.workstations WHERE token_hash = p_token_hash;
  IF v_ws IS NULL THEN
    INSERT INTO public.attendance_attempts (user_id, ip, success, failure_reason)
    VALUES (v_user_id, p_ip, false, 'Invalid or unrecognized workstation token.');
    RAISE EXCEPTION 'Unrecognized device. Attendance must be marked from a registered office computer.';
  END IF;

  IF v_ws.status != 'active' THEN
    INSERT INTO public.attendance_attempts (user_id, ip, workstation_id, success, failure_reason)
    VALUES (v_user_id, p_ip, v_ws.id, false, 'Workstation has been revoked.');
    RAISE EXCEPTION 'This workstation has been revoked. Contact compliance.';
  END IF;

  IF v_ws.assigned_user_id IS NOT NULL AND v_ws.assigned_user_id != v_user_id THEN
    INSERT INTO public.attendance_attempts (user_id, ip, workstation_id, success, failure_reason)
    VALUES (v_user_id, p_ip, v_ws.id, false, 'Workstation assigned to another employee.');
    RAISE EXCEPTION 'This workstation is assigned to another team member.';
  END IF;

  -- 3. Load Company Settings and Timezone
  SELECT * INTO v_settings FROM public.company_settings WHERE id = 1;

  -- Compute current date and time in the company timezone
  v_now_tz := timezone(v_settings.timezone, now());
  v_today := v_now_tz::date;

  -- 4. Check If Already Checked In Today
  SELECT id INTO v_existing_id FROM public.attendance
  WHERE user_id = v_user_id AND date = v_today;

  IF v_existing_id IS NOT NULL THEN
    INSERT INTO public.attendance_attempts (user_id, ip, workstation_id, success, failure_reason)
    VALUES (v_user_id, p_ip, v_ws.id, false, 'Already checked in today.');
    RAISE EXCEPTION 'You have already checked in for today (%s).', v_today;
  END IF;

  -- 5. Calculate Status & Late Minutes
  -- Use profile shift_start if set, else company_settings shift_start
  SELECT COALESCE(shift_start, v_settings.shift_start) INTO v_shift_time
  FROM public.profiles WHERE id = v_user_id;

  v_scheduled_start := (v_today || ' ' || v_shift_time)::timestamp;
  v_minutes_diff := EXTRACT(EPOCH FROM (v_now_tz - v_scheduled_start)) / 60.0;

  IF v_minutes_diff <= v_settings.grace_minutes THEN
    v_status := 'present';
    v_late_minutes := 0;
  ELSIF v_minutes_diff <= v_settings.half_day_after_minutes THEN
    v_status := 'late';
    v_late_minutes := ROUND(v_minutes_diff);
  ELSIF v_minutes_diff <= v_settings.absent_after_minutes THEN
    v_status := 'half_day';
    v_late_minutes := ROUND(v_minutes_diff);
  ELSE
    v_status := 'absent';
    v_late_minutes := ROUND(v_minutes_diff);
  END IF;

  -- 6. Insert Attendance Record
  INSERT INTO public.attendance (
    user_id,
    date,
    check_in_at,
    status,
    late_minutes,
    workstation_id,
    ip
  ) VALUES (
    v_user_id,
    v_today,
    now(),
    v_status,
    v_late_minutes,
    v_ws.id,
    p_ip
  );

  -- 7. Log Success Attempt
  INSERT INTO public.attendance_attempts (user_id, ip, workstation_id, success, failure_reason)
  VALUES (v_user_id, p_ip, v_ws.id, true, NULL);

  RETURN jsonb_build_object(
    'success', true,
    'date', v_today,
    'status', v_status,
    'late_minutes', v_late_minutes,
    'workstation_label', v_ws.label
  );
END;
$$;

-- 8.3 HEARTBEAT (Portal Active Screen Time Tracker)
CREATE OR REPLACE FUNCTION public.heartbeat(
  p_token_hash TEXT,
  p_user_agent TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  v_user_id UUID;
  v_ws RECORD;
  v_settings RECORD;
  v_today DATE;
  v_now TIMESTAMPTZ := now();
  v_curr RECORD;
  v_seconds_to_add INTEGER := 60;
  v_elapsed_seconds NUMERIC;
BEGIN
  v_user_id := auth.uid();
  IF v_user_id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'reason', 'Not authenticated');
  END IF;

  -- Mobile rejection
  IF p_user_agent IS NOT NULL AND (
    p_user_agent ~* 'Mobile|Android|iPhone|iPad|webOS|BlackBerry|IEMobile|Opera Mini'
  ) THEN
    RETURN jsonb_build_object('success', false, 'reason', 'Mobile tracking disallowed');
  END IF;

  -- Validate active workstation
  SELECT * INTO v_ws FROM public.workstations WHERE token_hash = p_token_hash AND status = 'active';
  IF v_ws IS NULL THEN
    RETURN jsonb_build_object('success', false, 'reason', 'Invalid workstation');
  END IF;

  SELECT * INTO v_settings FROM public.company_settings WHERE id = 1;
  v_today := timezone(v_settings.timezone, now())::date;

  SELECT * INTO v_curr FROM public.screen_time
  WHERE user_id = v_user_id AND date = v_today;

  IF v_curr IS NULL THEN
    INSERT INTO public.screen_time (user_id, date, active_seconds, last_heartbeat)
    VALUES (v_user_id, v_today, 60, v_now);
  ELSE
    -- Anti-spam clamp: maximum 70 seconds added per call
    v_elapsed_seconds := EXTRACT(EPOCH FROM (v_now - v_curr.last_heartbeat));
    IF v_elapsed_seconds < 0 THEN
      v_elapsed_seconds := 60;
    END IF;
    v_seconds_to_add := LEAST(ROUND(v_elapsed_seconds), 70);

    UPDATE public.screen_time
    SET
      active_seconds = active_seconds + v_seconds_to_add,
      last_heartbeat = v_now
    WHERE id = v_curr.id;
  END IF;

  RETURN jsonb_build_object('success', true, 'date', v_today, 'added_seconds', v_seconds_to_add);
END;
$$;

-- 8.4 GENERATE PAYROLL (SQL Function with deductions, fines, bonuses & net salary)
CREATE OR REPLACE FUNCTION public.generate_payroll(
  p_month TEXT -- Format: YYYY-MM
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  v_settings RECORD;
  v_prof RECORD;
  v_count INTEGER := 0;
  v_start_date DATE;
  v_end_date DATE;
  v_late_count INTEGER;
  v_half_day_count INTEGER;
  v_leave_days NUMERIC;
  v_daily_rate NUMERIC;
  v_late_ded NUMERIC;
  v_half_day_ded NUMERIC;
  v_leave_ded NUMERIC;
  v_screen_ded NUMERIC;
  v_fines_total NUMERIC;
  v_bonus_total NUMERIC;
  v_net_total NUMERIC;
  v_screen_shortfall_days INTEGER;
BEGIN
  SELECT * INTO v_settings FROM public.company_settings WHERE id = 1;

  -- Determine month date boundaries
  v_start_date := (p_month || '-01')::date;
  v_end_date := (v_start_date + INTERVAL '1 month - 1 day')::date;

  FOR v_prof IN SELECT * FROM public.profiles WHERE status = 'active' LOOP
    v_daily_rate := ROUND(v_prof.base_salary / 30.0, 2);

    -- 1. Count Late attendances
    SELECT COUNT(*) INTO v_late_count FROM public.attendance
    WHERE user_id = v_prof.id AND date >= v_start_date AND date <= v_end_date AND status = 'late';

    v_late_ded := FLOOR(v_late_count / COALESCE(v_settings.late_marks_per_deduction, 3)) * v_daily_rate;

    -- 2. Count Half Day attendances (0.5 day deduction per mark)
    SELECT COUNT(*) INTO v_half_day_count FROM public.attendance
    WHERE user_id = v_prof.id AND date >= v_start_date AND date <= v_end_date AND status = 'half_day';

    v_half_day_ded := v_half_day_count * (v_daily_rate * 0.5);

    -- 3. Leaves beyond monthly limit
    SELECT COALESCE(SUM((to_date - from_date) + 1), 0) INTO v_leave_days
    FROM public.leave_requests
    WHERE user_id = v_prof.id
      AND status = 'approved'
      AND from_date >= v_start_date
      AND to_date <= v_end_date;

    IF v_leave_days > v_settings.leaves_per_month THEN
      v_leave_ded := (v_leave_days - v_settings.leaves_per_month) * COALESCE(v_settings.leave_deduction_per_day, v_daily_rate);
    ELSE
      v_leave_ded := 0.00;
    END IF;

    -- 4. Screen-time shortfall deduction
    SELECT COUNT(*) INTO v_screen_shortfall_days
    FROM public.screen_time
    WHERE user_id = v_prof.id
      AND date >= v_start_date
      AND date <= v_end_date
      AND active_seconds < (v_settings.min_daily_screen_minutes * 60);

    v_screen_ded := v_screen_shortfall_days * v_settings.screen_shortfall_deduction;

    -- 5. Fines for the month
    SELECT COALESCE(SUM(amount), 0.00) INTO v_fines_total
    FROM public.fines
    WHERE user_id = v_prof.id AND month = p_month;

    -- 6. Bonuses for the month
    SELECT COALESCE(SUM(amount), 0.00) INTO v_bonus_total
    FROM public.bonuses
    WHERE user_id = v_prof.id AND month = p_month;

    -- 7. Net computation
    v_net_total := v_prof.base_salary - (v_late_ded + v_half_day_ded + v_leave_ded + v_screen_ded + v_fines_total) + v_bonus_total;
    IF v_net_total < 0 THEN
      v_net_total := 0.00;
    END IF;

    -- Upsert payroll
    INSERT INTO public.payroll (
      user_id,
      month,
      base,
      late_deduction,
      half_day_deduction,
      leave_deduction,
      screen_deduction,
      fines,
      bonus,
      net,
      generated_at
    ) VALUES (
      v_prof.id,
      p_month,
      v_prof.base_salary,
      v_late_ded,
      v_half_day_ded,
      v_leave_ded,
      v_screen_ded,
      v_fines_total,
      v_bonus_total,
      v_net_total,
      now()
    )
    ON CONFLICT (user_id, month) DO UPDATE SET
      base = EXCLUDED.base,
      late_deduction = EXCLUDED.late_deduction,
      half_day_deduction = EXCLUDED.half_day_deduction,
      leave_deduction = EXCLUDED.leave_deduction,
      screen_deduction = EXCLUDED.screen_deduction,
      fines = EXCLUDED.fines,
      bonus = EXCLUDED.bonus,
      net = EXCLUDED.net,
      generated_at = now();

    v_count := v_count + 1;
  END LOOP;

  INSERT INTO public.audit_logs (actor_id, action, target, details)
  VALUES (
    auth.uid(),
    'GENERATE_PAYROLL',
    'payroll',
    jsonb_build_object('month', p_month, 'employees_processed', v_count)
  );

  RETURN jsonb_build_object('success', true, 'month', p_month, 'processed', v_count);
END;
$$;

-- 9. AUDIT LOGGING TRIGGERS FOR SENSITIVE TABLES

-- Trigger Function
CREATE OR REPLACE FUNCTION public.log_profile_changes()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
BEGIN
  IF TG_OP = 'UPDATE' THEN
    IF OLD.status != NEW.status OR OLD.base_salary != NEW.base_salary OR OLD.role != NEW.role THEN
      INSERT INTO public.audit_logs (actor_id, action, target, details)
      VALUES (
        auth.uid(),
        'PROFILE_MODIFIED',
        'profiles',
        jsonb_build_object(
          'user_id', NEW.id,
          'old_status', OLD.status, 'new_status', NEW.status,
          'old_salary', OLD.base_salary, 'new_salary', NEW.base_salary,
          'old_role', OLD.role, 'new_role', NEW.role
        )
      );
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_audit_profile_changes ON public.profiles;
CREATE TRIGGER trg_audit_profile_changes
  AFTER UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.log_profile_changes();

-- 10. REALTIME PUBLICATION SETUP
DO $$ BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.messages;
  ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;
  ALTER PUBLICATION supabase_realtime ADD TABLE public.attendance;
  ALTER PUBLICATION supabase_realtime ADD TABLE public.announcements;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- 11. PG_CRON SCHEDULED JOBS (Run on Supabase project with pg_cron enabled)
-- Note: pg_cron operates in UTC timezone.
-- e.g. 23:55 on last day of each month (28-31) runs payroll generation:
-- SELECT cron.schedule(
--   'monthly-payroll-calculation',
--   '55 23 28-31 * *',
--   $$ SELECT public.generate_payroll(to_char(now(), 'YYYY-MM')); $$
-- );
--
-- e.g. 08:00 UTC on 1st of every month sends broadcast notification to submit monthly report:
-- SELECT cron.schedule(
--   'monthly-report-reminder',
--   '0 8 1 * *',
--   $$
--     INSERT INTO public.notifications (user_id, type, text, link)
--     VALUES (NULL, 'report', 'Reminder: Monthly revenue reports are now open. Please submit your report before the deadline.', '/reports');
--   $$
-- );

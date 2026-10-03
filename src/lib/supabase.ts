import { createClient, SupabaseClient } from '@supabase/supabase-js';

// Environment variables
const ENV_SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || '';
const ENV_SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

// Local storage keys for in-app configuration if env vars are missing
const STORAGE_URL_KEY = 'aegismed_supabase_url';
const STORAGE_ANON_KEY = 'aegismed_supabase_anon_key';

export function getActiveSupabaseConfig(): { url: string; anonKey: string; isConfigured: boolean; source: 'env' | 'storage' | 'none' } {
  if (ENV_SUPABASE_URL && ENV_SUPABASE_ANON_KEY && !ENV_SUPABASE_URL.includes('your-project')) {
    return {
      url: ENV_SUPABASE_URL,
      anonKey: ENV_SUPABASE_ANON_KEY,
      isConfigured: true,
      source: 'env'
    };
  }

  const storedUrl = typeof window !== 'undefined' ? localStorage.getItem(STORAGE_URL_KEY) : null;
  const storedKey = typeof window !== 'undefined' ? localStorage.getItem(STORAGE_ANON_KEY) : null;

  if (storedUrl && storedKey && storedUrl.startsWith('https://')) {
    return {
      url: storedUrl,
      anonKey: storedKey,
      isConfigured: true,
      source: 'storage'
    };
  }

  return {
    url: ENV_SUPABASE_URL || 'https://placeholder.supabase.co',
    anonKey: ENV_SUPABASE_ANON_KEY || 'placeholder-anon-key',
    isConfigured: false,
    source: 'none'
  };
}

let supabaseInstance: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient {
  const config = getActiveSupabaseConfig();
  if (!supabaseInstance || (supabaseInstance as any)?._customUrl !== config.url) {
    supabaseInstance = createClient(config.url, config.anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true
      }
    });
    (supabaseInstance as any)._customUrl = config.url;
  }
  return supabaseInstance;
}

export const supabase = getSupabaseClient();

export function saveCustomSupabaseConfig(url: string, anonKey: string): boolean {
  if (!url || !anonKey) return false;
  if (!url.startsWith('https://') || !url.includes('.supabase.co')) {
    throw new Error('Supabase URL must start with https:// and end with .supabase.co');
  }
  localStorage.setItem(STORAGE_URL_KEY, url.trim());
  localStorage.setItem(STORAGE_ANON_KEY, anonKey.trim());
  supabaseInstance = null; // force re-instantiation
  return true;
}

export function clearCustomSupabaseConfig(): void {
  localStorage.removeItem(STORAGE_URL_KEY);
  localStorage.removeItem(STORAGE_ANON_KEY);
  supabaseInstance = null;
}

export const SUPABASE_SQL_SCHEMA = `-- AegisMed Medical Billing Portal - Complete Supabase PostgreSQL Schema
-- Run this in your Supabase SQL Editor (SQL Editor -> New Query -> Run)

-- 1. Create Enums
CREATE TYPE user_role AS ENUM ('superadmin', 'admin', 'employee');
CREATE TYPE user_theme AS ENUM ('light', 'dark', 'ocean', 'emerald');
CREATE TYPE claim_status AS ENUM ('draft', 'scrubbing', 'submitted', 'in_review', 'paid', 'denied', 'appealed');

-- 2. Create Profiles Table (Linked to auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  role user_role DEFAULT 'employee'::user_role NOT NULL,
  theme user_theme DEFAULT 'light'::user_theme NOT NULL,
  avatar_url TEXT,
  phone TEXT,
  department TEXT,
  active BOOLEAN DEFAULT true NOT NULL,
  claims_processed_count INTEGER DEFAULT 0 NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  last_login_at TIMESTAMPTZ
);

-- 3. Create Clinics Table
CREATE TABLE IF NOT EXISTS public.clinics (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  npi TEXT NOT NULL UNIQUE,
  tax_id TEXT NOT NULL,
  specialty TEXT NOT NULL,
  contact_person TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  address TEXT NOT NULL,
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  zip TEXT NOT NULL,
  active_claims_count INTEGER DEFAULT 0 NOT NULL,
  total_billed_ytd NUMERIC(12, 2) DEFAULT 0.00 NOT NULL,
  clean_claim_rate NUMERIC(5, 2) DEFAULT 95.00 NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 4. Create Claims Table
CREATE TABLE IF NOT EXISTS public.claims (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  claim_number TEXT UNIQUE NOT NULL,
  patient_id TEXT NOT NULL,
  patient_name TEXT NOT NULL,
  patient_dob DATE NOT NULL,
  insured_id TEXT NOT NULL,
  clinic_id UUID REFERENCES public.clinics(id) ON DELETE RESTRICT,
  clinic_name TEXT NOT NULL,
  provider_name TEXT NOT NULL,
  provider_npi TEXT NOT NULL,
  payer_name TEXT NOT NULL,
  payer_id TEXT NOT NULL,
  date_of_service DATE NOT NULL,
  submission_date TIMESTAMPTZ,
  status claim_status DEFAULT 'draft'::claim_status NOT NULL,
  billed_amount NUMERIC(10, 2) NOT NULL,
  allowed_amount NUMERIC(10, 2),
  paid_amount NUMERIC(10, 2),
  patient_responsibility NUMERIC(10, 2),
  icd10_codes TEXT[] NOT NULL DEFAULT '{}',
  cpt_codes JSONB NOT NULL DEFAULT '[]'::jsonb,
  assigned_to UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  assigned_to_name TEXT,
  denial_code TEXT,
  denial_description TEXT,
  appeal_status TEXT,
  appeal_deadline DATE,
  notes TEXT,
  documents JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 5. Create Billing Batches Table
CREATE TABLE IF NOT EXISTS public.billing_batches (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  batch_number TEXT UNIQUE NOT NULL,
  payer_group TEXT NOT NULL,
  total_claims INTEGER NOT NULL,
  total_amount NUMERIC(12, 2) NOT NULL,
  accepted_count INTEGER DEFAULT 0 NOT NULL,
  rejected_count INTEGER DEFAULT 0 NOT NULL,
  status TEXT DEFAULT 'transmitting' NOT NULL,
  edi_type TEXT NOT NULL,
  clearinghouse TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 6. Create Audit Logs Table
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  actor_id TEXT NOT NULL,
  actor_name TEXT NOT NULL,
  actor_role TEXT NOT NULL,
  action TEXT NOT NULL,
  target_entity TEXT NOT NULL,
  target_id TEXT NOT NULL,
  ip_address TEXT,
  timestamp TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  details JSONB DEFAULT '{}'::jsonb
);

-- 7. Create Notifications Table
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT DEFAULT 'info' NOT NULL,
  read BOOLEAN DEFAULT false NOT NULL,
  link TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 8. Enable Row Level Security (RLS)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clinics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.claims ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.billing_batches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- 9. Create RLS Policies
-- Profiles: Users can view all active profiles, and update their own theme/settings
CREATE POLICY "Authenticated users can read profiles" ON public.profiles
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE TO authenticated USING (auth.uid() = id);

-- Claims: Authenticated users can view and process claims
CREATE POLICY "Authenticated users can read claims" ON public.claims
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Staff can insert claims" ON public.claims
  FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Staff can update claims" ON public.claims
  FOR UPDATE TO authenticated USING (true);

-- Enable Realtime
ALTER PUBLICATION supabase_realtime ADD TABLE public.claims;
ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;
`;

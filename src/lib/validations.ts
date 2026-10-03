import { z } from 'zod';

export const passwordPolicySchema = z
  .string()
  .min(8, 'Password must be at least 8 characters long')
  .regex(/[A-Z]/, 'Password must include at least one uppercase letter')
  .regex(/[a-z]/, 'Password must include at least one lowercase letter')
  .regex(/[0-9]/, 'Password must include at least one number')
  .regex(/[^A-Za-z0-9]/, 'Password must include at least one special character');

export const createEmployeeSchema = z.object({
  fullName: z.string().min(2, 'Full name must be at least 2 characters').max(100),
  email: z.string().email('Please enter a valid work email address'),
  employeeCode: z
    .string()
    .min(3, 'Employee code must be at least 3 characters')
    .regex(/^[A-Za-z0-9-]+$/, 'Employee code must contain only letters, numbers, and hyphens'),
  department: z.string().min(2, 'Department is required'),
  baseSalary: z.coerce.number().positive('Base salary must be a positive number'),
  shiftStart: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)(:([0-5]\d))?$/, 'Shift start must be HH:MM format')
});

export const forcePasswordChangeSchema = z
  .object({
    newPassword: passwordPolicySchema,
    confirmPassword: z.string()
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword']
  });

export const leaveRequestSchema = z
  .object({
    fromDate: z.string().min(1, 'Start date is required'),
    toDate: z.string().min(1, 'End date is required'),
    reason: z.string().min(10, 'Please provide at least 10 characters explaining the leave request')
  })
  .refine((data) => data.toDate >= data.fromDate, {
    message: 'End date cannot be prior to start date',
    path: ['toDate']
  });

export const bonusFineSchema = z.object({
  userId: z.string().min(1, 'Please select a staff member'),
  amount: z.coerce.number().positive('Amount must be greater than zero'),
  reason: z.string().min(5, 'Reason must be at least 5 characters'),
  month: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Month must be in YYYY-MM format')
});

export const monthlyReportSubmissionSchema = z.object({
  month: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Month must be in YYYY-MM format'),
  totalIncome: z.coerce.number().nonnegative('Total income cannot be negative'),
  notes: z.string().optional()
});

export const companySettingsValidationSchema = z.object({
  company_name: z.string().min(2, 'Company name is required'),
  timezone: z.string().min(2, 'Timezone is required'),
  shift_start: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)(:([0-5]\d))?$/, 'Must be HH:MM format'),
  grace_minutes: z.coerce.number().min(0).max(60),
  half_day_after_minutes: z.coerce.number().min(30).max(360),
  absent_after_minutes: z.coerce.number().min(60).max(600),
  leaves_per_month: z.coerce.number().min(0).max(31),
  leave_deduction_per_day: z.coerce.number().nonnegative(),
  late_marks_per_deduction: z.coerce.number().min(1).max(10),
  min_daily_screen_minutes: z.coerce.number().min(60).max(720),
  screen_shortfall_deduction: z.coerce.number().nonnegative(),
  report_deadline_day: z.coerce.number().min(1).max(28)
});

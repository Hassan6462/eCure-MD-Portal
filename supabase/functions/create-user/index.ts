// supabase/functions/create-user/index.ts
// Supabase Edge Function: Server-side secure user creation
// Enforces: Superadmin can create Admins; Admin can create Employees. Rejects all else.

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req: Request) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: "Missing Authorization header" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const supabaseServiceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY") ?? "";

    // 1. Create client to verify caller identity using their JWT
    const userClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });

    const { data: { user: callerUser }, error: userError } = await userClient.auth.getUser();
    if (userError || !callerUser) {
      return new Response(
        JSON.stringify({ error: "Unauthorized: Invalid caller token" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // 2. Admin client with service_role to check caller's role and create new user
    const adminClient = createClient(supabaseUrl, supabaseServiceRoleKey);

    const { data: callerProfile, error: profileErr } = await adminClient
      .from("profiles")
      .select("id, full_name, role, status")
      .eq("id", callerUser.id)
      .single();

    if (profileErr || !callerProfile || callerProfile.status !== "active") {
      return new Response(
        JSON.stringify({ error: "Forbidden: Caller profile is not active" }),
        { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const callerRole = callerProfile.role;

    // Parse request body
    const body = await req.json();
    const {
      email,
      fullName,
      targetRole,
      employeeCode,
      department,
      baseSalary,
      shiftStart,
      tempPassword,
    } = body;

    // 3. Strict Server-Side Role Hierarchy Enforcement:
    // superadmin -> can create 'admin' or 'employee'
    // admin -> can create ONLY 'employee'
    // employee / anyone else -> REJECT
    if (callerRole === "superadmin") {
      if (targetRole !== "admin" && targetRole !== "employee") {
        return new Response(
          JSON.stringify({ error: "Invalid target role requested" }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
    } else if (callerRole === "admin") {
      if (targetRole !== "employee") {
        return new Response(
          JSON.stringify({ error: "Admins are strictly permitted to create Employee accounts only." }),
          { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
    } else {
      return new Response(
        JSON.stringify({ error: "Permission denied. Insufficient role privileges." }),
        { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (!email || !fullName || !employeeCode) {
      return new Response(
        JSON.stringify({ error: "Missing required fields: email, fullName, employeeCode" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Default temporary password if not provided
    const passwordToSet = tempPassword || `eCure#${Math.floor(100000 + Math.random() * 900000)}`;

    // 4. Create user in Supabase Auth
    const { data: createdAuth, error: createAuthError } = await adminClient.auth.admin.createUser({
      email: email.trim().toLowerCase(),
      password: passwordToSet,
      email_confirm: true, // auto-confirm email for internal enterprise staff
      user_metadata: {
        full_name: fullName.trim(),
        role: targetRole,
      },
    });

    if (createAuthError || !createdAuth.user) {
      return new Response(
        JSON.stringify({ error: createAuthError?.message || "Failed to create user in Auth" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const newUserId = createdAuth.user.id;

    // 5. Insert row into public.profiles
    const { error: insertProfileError } = await adminClient.from("profiles").insert({
      id: newUserId,
      email: email.trim().toLowerCase(),
      full_name: fullName.trim(),
      role: targetRole,
      employee_code: employeeCode.trim().toUpperCase(),
      department: department || "Billing Operations",
      base_salary: baseSalary || 45000.0,
      shift_start: shiftStart || "08:00:00",
      status: "active",
      theme: "light",
      must_change_password: true, // Forces password change on first sign-in
      created_by: callerUser.id,
    });

    if (insertProfileError) {
      // Rollback Auth user if profile insert failed
      await adminClient.auth.admin.deleteUser(newUserId);
      return new Response(
        JSON.stringify({ error: `Profile creation failed: ${insertProfileError.message}` }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // 6. Record in immutable audit_logs
    await adminClient.from("audit_logs").insert({
      actor_id: callerUser.id,
      action: "USER_PROVISIONED",
      target: "profiles",
      details: {
        new_user_id: newUserId,
        email: email,
        full_name: fullName,
        assigned_role: targetRole,
        employee_code: employeeCode,
        created_by_role: callerRole,
      },
    });

    return new Response(
      JSON.stringify({
        success: true,
        user_id: newUserId,
        email: email,
        temporary_password: passwordToSet,
        role: targetRole,
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err: any) {
    return new Response(
      JSON.stringify({ error: err.message || "Internal server error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

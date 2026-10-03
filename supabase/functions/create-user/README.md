# Deploying the `create-user` Edge Function

This Supabase Edge Function securely handles staff account creation server-side. It verifies caller authentication and enforces strict role hierarchy:
- **Superadmin** can create **Admin** or **Employee** accounts.
- **Admin** can create **Employee** accounts only.
- Employees or unauthorized callers are strictly rejected with 403 Forbidden.
- The service_role key is safely used on the server to provision `auth.users` with a temporary password, write the corresponding record to `profiles`, and record the event in `audit_logs`.

---

## Prerequisites
1. [Supabase CLI](https://supabase.com/docs/guides/cli) installed on your development machine:
   ```bash
   npm install -g supabase
   ```
2. Log in to your Supabase CLI account:
   ```bash
   supabase login
   ```
3. Link your local project to your remote Supabase project:
   ```bash
   supabase link --project-ref <your-project-id>
   ```

---

## Deployment Steps

1. **Deploy the Function**:
   From your project root, execute:
   ```bash
   supabase functions deploy create-user --no-verify-jwt
   ```
   *(Note: The function performs its own JWT and permission checks inside `index.ts`, or you can omit `--no-verify-jwt` if using standard gateway verification).*

2. **Set Secrets (if not already configured by Supabase)**:
   Ensure `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` are accessible to the function. Supabase automatically injects these into Edge Functions in most hosted environments. If needed, manually set them:
   ```bash
   supabase secrets set SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here
   ```

3. **Verify the Function Endpoint**:
   Your function will be live at:
   ```
   https://<your-project-id>.supabase.co/functions/v1/create-user
   ```

4. **Testing Call via cURL**:
   ```bash
   curl -i --location --request POST 'https://<your-project-id>.supabase.co/functions/v1/create-user' \
     --header 'Authorization: Bearer <ADMIN_OR_SUPERADMIN_JWT_TOKEN>' \
     --header 'Content-Type: application/json' \
     --data '{
       "email": "jane.coder@ecurebilling.com",
       "fullName": "Jane Coder, CPC",
       "targetRole": "employee",
       "employeeCode": "EC-120",
       "department": "Cardiology Coding",
       "baseSalary": 52000,
       "shiftStart": "08:00:00",
       "tempPassword": "TempPassword123!"
     }'
   ```

# BRCSA — Supabase Testing Setup Guide

## Architecture

Both apps share one Supabase project as the single source of truth.

```
Frontend (secretaries)   ──► Supabase (profiles table) ◄── Admin console
```

---

## Step 1 — One required Supabase dashboard setting

**You must do this or login will say "Email not confirmed".**

Go to your Supabase project:
**Authentication → Settings → Email Auth**
→ Turn OFF **"Confirm email"**

This lets users sign in immediately after signup without clicking a
confirmation link. Essential for local testing.

---

## Step 2 — Apply the SQL migrations

Open your Supabase project → **SQL Editor** and run both files in order:

1. Paste and run: `supabase/migrations/20260917000000_brcsa_schema.sql`
2. Paste and run: `supabase/migrations/20260918000000_admin_rls_and_superadmin.sql`

Both files are idempotent — safe to run multiple times.

---

## Step 3 — Create the admin account

1. Run the admin app: `cd admin && npm run dev` → http://localhost:5174
2. Go to `/signup`
3. Enter your name, email, a password (min 8 characters), and a profile picture
4. Click **Create account** — you land directly in the console ✓

That's it. No OTP, no email rate limits, no approval needed.

---

## Step 4 — Add moderators (optional)

Inside the admin console → **Administrators** page:
1. Click **Add moderator**
2. Enter their name and email
3. They sign up at `/signup` using that email → get access immediately

---

## Step 5 — Secretary registration and approval

**Secretary signs up (frontend):**
1. Run: `cd frontend && npm run dev` → http://localhost:5173
2. Go to `/register`, fill in the form, submit
3. Supabase creates their account with `status = pending`

**Admin approves (admin console):**
1. Go to **Secretary Requests** in the console
2. Click **Approve secretary** → their status becomes `approved`

**Secretary signs in:**
1. Go to `/login` on the frontend
2. Email + password → redirected to `/categories`

---

## Running both apps

```bash
# Terminal 1 — Frontend (secretaries)
cd frontend && npm run dev      # http://localhost:5173

# Terminal 2 — Admin console
cd admin && npm run dev         # http://localhost:5174
```

---

## Troubleshooting

| Problem | Fix |
|---|---|
| "Email not confirmed" on login | Turn off "Confirm email" in Supabase Auth Settings |
| "Invalid login credentials" | Check email/password are correct |
| Profile not found after signup | Re-run migration 2 in SQL Editor |
| Secretary not appearing in admin | Make sure migration 2 RLS policies were applied |

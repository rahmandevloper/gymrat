# IRON REP FITNESS — Full-Stack Gym & Membership Platform

A premium dark-luxury, high-contrast gym and fitness web application built with **Next.js 14 (App Router)**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, **Supabase** (PostgreSQL + Auth + Google OAuth + RLS), and **Razorpay** (server-verified payments + webhooks).

> **Note:** Demo brand details, pricing (`₹999` / `₹1,999` / `₹2,999`), trainer bios, stats, and testimonials are clearly editable through the **Admin Dashboard** once connected to your Supabase project. **Zero fake login, zero fake Google OAuth, zero fake payment success.**

---

## Architecture Overview

- **Public Storefront (`/`):** Full-screen parallax Hero, About Us + 01–04 Transformation Methodology + animated stats, 8 Programs with modal details, Trainers showcase, Membership Plans (`STARTER`, `PRO`, `ELITE`), live Class Schedule & booking, filterable Gallery with lightbox, Demo Testimonials, Contact Form (stored in Supabase) with Google Maps / WhatsApp / Instagram, Footer, Privacy, Terms, custom 404, SEO sitemap & robots.
- **Authentication (`/login`, `/register`, `/forgot-password`, `/reset-password`, `/auth/callback`):** Real Supabase Auth with Email/Password + email verification, Forgot/Reset Password, and real **Google OAuth** PKCE flow.
- **Razorpay Checkout (`/checkout`):** Server-side order creation (`/api/razorpay/create-order`) fetching authoritative pricing from PostgreSQL, official Razorpay Checkout modal (UPI, Cards, Net Banking), HMAC-SHA256 verification + Razorpay API double-check (`/api/razorpay/verify`), webhook handler (`/api/razorpay/webhook`), idempotent membership activation RPC (`confirm_razorpay_payment`), unique Membership ID generation (`IRF-YYYY-XXXXXX`), and printable receipt.
- **Member Dashboard (`/dashboard`):** Protected portal showing active Membership card, unique ID, validity dates, upcoming booked classes with cancellation, payment history with printable invoices, profile update, password change, and logout.
- **Admin Dashboard (`/admin`):** Server- and middleware-protected (`role = 'admin'`) panel with Analytics KPIs, Member search, Plan CRUD & activation toggles, Payment status filtering & transaction IDs, Class scheduling, Trainer management, Enquiry resolution workflow, and full Website CMS (Hero, About, Stats, Contact, Gallery, Testimonials).

---

## Setup Guide

### 1. Install Prerequisites & Dependencies
Make sure **Node.js 18.17+ (20 LTS recommended)** is installed.

```bash
cd D:\antigravity\gym
npm install
```

### 2. Configure Supabase Database & Security
1. Create a free project at [https://supabase.com](https://supabase.com).
2. Open **SQL Editor** in your Supabase dashboard.
3. Run the full migration: `supabase/migrations/0001_initial_schema.sql`
4. Run the editable demo seed: `supabase/seed.sql`
5. In **Authentication → URL Configuration**:
   - **Site URL:** `http://localhost:3000` (or your production domain)
   - **Redirect URLs:** add `http://localhost:3000/auth/callback` (and `https://your-domain.com/auth/callback`)

### 3. Enable Real Google OAuth (Gmail Login)
1. In **Google Cloud Console**, create OAuth 2.0 Client ID (Web application).
2. Add Authorized Redirect URI: `https://<YOUR-PROJECT-REF>.supabase.co/auth/v1/callback`
3. In **Supabase → Authentication → Providers → Google**, toggle ON and paste your Google Client ID & Secret.

### 4. Configure Environment Variables
Copy `.env.example` to `.env.local` and fill in your real keys:

```bash
copy .env.example .env.local
```

Required variables:
- `NEXT_PUBLIC_SITE_URL`
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` *(server-only — NEVER prefix with `NEXT_PUBLIC_`)*
- `NEXT_PUBLIC_RAZORPAY_KEY_ID` *(start with `rzp_test_...`)*
- `RAZORPAY_KEY_SECRET` *(server-only)*
- `RAZORPAY_WEBHOOK_SECRET` *(server-only)*

### 5. Promote Your First Admin Account
Register your normal account via `/register` or Google Login, then run in **Supabase SQL Editor**:

```sql
UPDATE public.profiles
SET role = 'admin'
WHERE email = 'your-admin-email@example.com';
```

### 6. Configure Razorpay Webhook (Recommended)
In **Razorpay Dashboard → Settings → Webhooks**, point to:
`https://your-domain.com/api/razorpay/webhook`
Select events: `payment.captured` and `payment.failed`, and save the secret as `RAZORPAY_WEBHOOK_SECRET`.

### 7. Run Locally
```bash
npm run dev
```
Visit `http://localhost:3000`.

---

## Security Highlights
- **Row Level Security (RLS)** enabled on all 12 PostgreSQL tables.
- **`protect_profile_role()` trigger** blocks non-admin privilege escalation on `profiles`.
- **`confirm_razorpay_payment()`** revoked from `anon`, `authenticated`, and `public` — executable strictly by server-side `service_role` AFTER HMAC-SHA256 signature verification + Razorpay API check.
- **Unique constraints** on `razorpay_order_id` and `razorpay_payment_id` prevent duplicate payment processing.
- **Atomic `SELECT ... FOR UPDATE` RPCs** (`book_class`, `cancel_class_booking`) prevent duplicate reservations and overbooking race conditions.
- **No secrets in frontend code** — service-role and Razorpay secrets live strictly in server route handlers.

---

## Pre-Launch Verification Checklist
- [ ] Email/password registration sends verification email & creates `profiles` row.
- [ ] Google OAuth logs in and lands on `/dashboard`.
- [ ] Forgot/Reset password email flow succeeds.
- [ ] Razorpay Test Mode checkout completes, verifies signature, generates `IRF-YYYY-XXXXXX`, and shows receipt.
- [ ] Failed/cancelled payment logs `failed` without activating membership.
- [ ] Class booking decrements available seats; duplicate booking and full class booking are blocked.
- [ ] Non-admin users visiting `/admin` or calling `/api/admin/*` are blocked (redirect / 403).
- [ ] Admin can edit Hero/About/Stats/Contact, manage plans, classes, trainers, gallery, testimonials, and resolve enquiries.
- [ ] Verified responsive layout across desktop, tablet, and mobile viewports.

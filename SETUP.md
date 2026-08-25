# JobFit AI - Setup Guide

## Prerequisites
- Node.js 18+ installed
- A Supabase account (free tier)

## 1. Create Supabase Project

1. Go to [supabase.com](https://supabase.com) and sign up
2. Create a new project
3. Note your **Project URL** and **Service Role Key** (Settings → API)

## 2. Setup Database

1. In Supabase dashboard, go to SQL Editor
2. Paste the contents of `database/schema.sql`
3. Run the query

## 3. Disable Email Confirmation (Required)

1. In Supabase dashboard, go to **Authentication → Providers → Email**
2. Turn off **Confirm email**
3. This allows users to sign up and log in immediately without email verification

> Email confirmation is disabled due to Supabase free-tier SMTP rate limits. To re-enable, connect a free SMTP provider (e.g. Resend's free tier) in Supabase Auth settings and turn confirmation back on.

## 4. Configure Environment

### Frontend
```bash
cd frontend
cp .env.example .env
```
Edit `.env` with your Supabase URL and anon key.

### Backend
```bash
cd backend
cp .env.example .env
```
Edit `.env` with your Supabase URL and **service role key**.

## 5. Install & Run

```bash
# From project root
npm install
npm run dev
```

Or run separately:
```bash
# Terminal 1 - Frontend
cd frontend && npm run dev

# Terminal 2 - Backend
cd backend && npm run dev
```

## 6. Access

- Frontend: http://localhost:5173
- Backend: http://localhost:3001

## 7. Initial Job Sync

The backend automatically syncs jobs from Arbeitnow on startup.
You can also trigger manually:
```bash
curl -X POST http://localhost:3001/api/jobs/sync
```

## First Time User Flow

1. Sign up with email/password
2. Complete your profile (target role, skills, experience)
3. View scored job matches on Dashboard and Jobs pages

## Authentication

This app uses real Supabase email/password authentication.

**Important: Email confirmation is disabled.** This is because Supabase's free tier only allows a few auth emails per hour without custom SMTP configured, which would block real testing and usage at this stage. To re-enable, connect a free SMTP provider (e.g. Resend's free tier) in Supabase Auth settings and turn confirmation back on.

To disable email confirmation in Supabase:
1. Go to your Supabase project dashboard
2. Navigate to **Authentication → Providers → Email**
3. Turn off **Confirm email**

All API routes (except `/api/health`, `/api/auth/*`, `/api/jobs`, and `/api/jobs/sync`) require a valid Supabase JWT in the `Authorization: Bearer <token>` header.

## Demo Login (Development Only)

A demo login option is available for quick testing. When enabled, a "DEV ONLY" button appears on the sign-in page that logs in as **MR.TRUSTK** — a pre-seeded test account with sample profile, applications, and job data.

**Demo login (MR.TRUSTK) is for development testing only. Set ENABLE_DEMO_LOGIN=false before any real deployment, and remove this feature entirely once all modules are complete and real user testing begins.**

To enable/disable:
1. In `backend/.env`, set `ENABLE_DEMO_LOGIN=true` (or `false`)
2. Restart the backend

The demo account is completely isolated — its profile, applications, and data never mix with real user data. All demo code lives in `backend/src/services/demoLogin.js` and is clearly marked for deletion.

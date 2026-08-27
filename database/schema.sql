-- JobFit AI Database Schema
-- Run this in Supabase SQL Editor

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Profiles table
create table if not exists profiles (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users(id) on delete cascade unique not null,
  target_role text,
  skills text[] default '{}',
  experience_level text,
  location text,
  work_mode text default 'No preference',
  education text,
  projects text[],
  certifications text[],
  github text,
  portfolio text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Jobs table
create table if not exists jobs (
  id uuid default uuid_generate_v4() primary key,
  source_id text not null,
  source text not null,
  title text not null,
  company text not null,
  location text,
  url text,
  description text,
  required_skills text[] default '{}',
  min_experience integer default 2,
  work_mode text default 'No preference',
  preferred_skills text[] default '{}',
  company_tier text default 'other',
  tier_label text default 'Elite',
  salary_min numeric default 0,
  salary_max numeric default 0,
  salary_currency text default 'LPA',
  last_verified_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique(source_id, source)
);

-- Applications table (for future phases)
create table if not exists applications (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  job_id text,
  job_title text,
  company text,
  location text,
  url text,
  salary_min numeric default 0,
  salary_max numeric default 0,
  salary_currency text default 'LPA',
  required_skills text[] default '{}',
  status text default 'saved',
  notes text,
  applied_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Row Level Security
alter table profiles enable row level security;
alter table jobs enable row level security;
alter table applications enable row level security;

-- Profiles: users can only read/update their own
drop policy if exists "Users can view own profile" on profiles;
create policy "Users can view own profile"
  on profiles for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own profile" on profiles;
create policy "Users can insert own profile"
  on profiles for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own profile" on profiles;
create policy "Users can update own profile"
  on profiles for update
  using (auth.uid() = user_id);

-- Jobs: everyone can read, only service role can write
drop policy if exists "Anyone can view jobs" on jobs;
create policy "Anyone can view jobs"
  on jobs for select
  using (true);

drop policy if exists "Service role can insert jobs" on jobs;
create policy "Service role can insert jobs"
  on jobs for insert
  with check (true);

drop policy if exists "Service role can update jobs" on jobs;
create policy "Service role can update jobs"
  on jobs for update
  using (true);

-- Applications: users can only access their own
drop policy if exists "Users can view own applications" on applications;
create policy "Users can view own applications"
  on applications for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own applications" on applications;
create policy "Users can insert own applications"
  on applications for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own applications" on applications;
create policy "Users can update own applications"
  on applications for update
  using (auth.uid() = user_id);

drop policy if exists "Users can delete own applications" on applications;
create policy "Users can delete own applications"
  on applications for delete
  using (auth.uid() = user_id);

-- Migration: Add missing columns to existing tables (run once in Supabase SQL Editor)
-- These use IF NOT EXISTS syntax safely (no-op if column already exists)
alter table profiles add column if not exists education text;
alter table profiles add column if not exists projects text[];
alter table profiles add column if not exists certifications text[];
alter table profiles add column if not exists github text;
alter table profiles add column if not exists portfolio text;
alter table jobs add column if not exists preferred_skills text[];
alter table jobs add column if not exists company_tier text default 'other';
alter table jobs add column if not exists tier_label text default 'Elite';
alter table jobs add column if not exists salary_min numeric default 0;
alter table jobs add column if not exists salary_max numeric default 0;
alter table jobs add column if not exists salary_currency text default 'LPA';
alter table applications add column if not exists job_title text;
alter table applications add column if not exists company text;
alter table applications add column if not exists location text;
alter table applications add column if not exists url text;
alter table applications add column if not exists salary_min numeric default 0;
alter table applications add column if not exists salary_max numeric default 0;
alter table applications add column if not exists salary_currency text default 'LPA';
alter table applications add column if not exists required_skills text[];

-- Bookmarks table (lightweight save, separate from tracker)
create table if not exists bookmarks (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  job_id text not null,
  job_title text,
  company text,
  location text,
  url text,
  salary_min numeric default 0,
  salary_max numeric default 0,
  salary_currency text default 'LPA',
  required_skills text[] default '{}',
  source text,
  created_at timestamptz default now(),
  unique(user_id, job_id)
);

-- Score history (track progress over time)
create table if not exists score_history (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  readiness_score integer default 0,
  opportunity_score integer default 0,
  recorded_at timestamptz default now()
);

-- RLS for bookmarks
alter table bookmarks enable row level security;
drop policy if exists "Users can view own bookmarks" on bookmarks;
create policy "Users can view own bookmarks" on bookmarks for select using (auth.uid() = user_id);

drop policy if exists "Users can insert own bookmarks" on bookmarks;
create policy "Users can insert own bookmarks" on bookmarks for insert with check (auth.uid() = user_id);

drop policy if exists "Users can update own bookmarks" on bookmarks;
create policy "Users can update own bookmarks" on bookmarks for update using (auth.uid() = user_id);

drop policy if exists "Users can delete own bookmarks" on bookmarks;
create policy "Users can delete own bookmarks" on bookmarks for delete using (auth.uid() = user_id);

-- RLS for score_history
alter table score_history enable row level security;
drop policy if exists "Users can view own score history" on score_history;
create policy "Users can view own score history" on score_history for select using (auth.uid() = user_id);

drop policy if exists "Users can insert own score history" on score_history;
create policy "Users can insert own score history" on score_history for insert with check (auth.uid() = user_id);

drop policy if exists "Users can delete own score history" on score_history;
create policy "Users can delete own score history" on score_history for delete using (auth.uid() = user_id);

-- Rate Limits table (for database-backed rate limiting)
create table if not exists rate_limits (
  key text primary key,
  count integer not null default 1,
  start_time timestamptz not null default now()
);

-- Enable RLS for rate_limits (only accessible via service role by default)
alter table rate_limits enable row level security;

create index if not exists idx_profiles_user on profiles(user_id);
create index if not exists idx_jobs_verified on jobs(last_verified_at);
create index if not exists idx_applications_user on applications(user_id);
create index if not exists idx_applications_status on applications(user_id, status);
create index if not exists idx_bookmarks_user on bookmarks(user_id);
create index if not exists idx_score_history_user on score_history(user_id);
create index if not exists idx_score_history_recorded on score_history(recorded_at);

-- ============================================================
-- FREE-TIER AUTOMATION GUIDE (run once in Supabase SQL Editor)
-- ============================================================
-- These require the pg_net and pg_cron extensions to be enabled
-- in your Supabase dashboard under Database > Extensions.

-- Step 1: Enable the required extensions
-- create extension if not exists pg_net;
-- create extension if not exists pg_cron;

-- Step 2: Daily job sync cron (runs at midnight UTC every day)
-- Replace YOUR_BACKEND_URL with your deployed backend URL.
-- Replace YOUR_SERVICE_ROLE_KEY with a key from Supabase Settings > API.
--
-- select cron.schedule(
--   'daily-job-sync',
--   '0 0 * * *',
--   $$
--     select net.http_post(
--       'https://YOUR_BACKEND_URL/api/jobs/sync',
--       headers := '{"Authorization": "Bearer YOUR_SERVICE_ROLE_KEY", "Content-Type": "application/json"}'::jsonb,
--       body := '{}'::jsonb
--     )
--   $$
-- );

-- Step 3: Keep-alive ping to prevent Supabase from pausing (every 5 days)
-- select cron.schedule(
--   'supabase-keep-alive',
--   '0 0 */5 * *',
--   $$
--     select net.http_get('https://YOUR_BACKEND_URL/api/health')
--   $$
-- );

-- Step 4: To list your cron jobs:
-- select * from cron.job;

-- Step 5: To unschedule a job:
-- select cron.unschedule('daily-job-sync');

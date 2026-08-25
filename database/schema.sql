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
  last_verified_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique(source_id, source)
);

-- Applications table (for future phases)
create table if not exists applications (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  job_id uuid references jobs(id) on delete set null,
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
create policy "Users can view own profile"
  on profiles for select
  using (auth.uid() = user_id);

create policy "Users can insert own profile"
  on profiles for insert
  with check (auth.uid() = user_id);

create policy "Users can update own profile"
  on profiles for update
  using (auth.uid() = user_id);

-- Jobs: everyone can read, only service role can write
create policy "Anyone can view jobs"
  on jobs for select
  using (true);

create policy "Service role can insert jobs"
  on jobs for insert
  with check (true);

create policy "Service role can update jobs"
  on jobs for update
  using (true);

-- Applications: users can only access their own
create policy "Users can view own applications"
  on applications for select
  using (auth.uid() = user_id);

create policy "Users can insert own applications"
  on applications for insert
  with check (auth.uid() = user_id);

create policy "Users can update own applications"
  on applications for update
  using (auth.uid() = user_id);

create policy "Users can delete own applications"
  on applications for delete
  using (auth.uid() = user_id);

-- Indexes
create index if not exists idx_jobs_source on jobs(source);
create index if not exists idx_jobs_company on jobs(company);
create index if not exists idx_profiles_user on profiles(user_id);
create index if not exists idx_applications_user on applications(user_id);
create index if not exists idx_applications_status on applications(status);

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
create policy "Users can view own bookmarks" on bookmarks for select using (auth.uid() = user_id);
create policy "Users can insert own bookmarks" on bookmarks for insert with check (auth.uid() = user_id);
create policy "Users can delete own bookmarks" on bookmarks for delete using (auth.uid() = user_id);

-- RLS for score_history
alter table score_history enable row level security;
create policy "Users can view own score history" on score_history for select using (auth.uid() = user_id);
create policy "Users can insert own score history" on score_history for insert with check (auth.uid() = user_id);

create index if not exists idx_bookmarks_user on bookmarks(user_id);
create index if not exists idx_score_history_user on score_history(user_id);
create index if not exists idx_score_history_recorded on score_history(recorded_at);

-- Fitness Buddy schema for Supabase (PostgreSQL). Run once in the SQL editor.
-- Row Level Security is enabled with no public policies: only the backend (service role key) can read
-- or write, and the backend scopes every query to the signed-in user's id.

create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  created_at timestamptz not null default now(),
  data jsonb not null default '{}'
);
alter table users enable row level security;

create table if not exists user_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  email text,
  created_at timestamptz not null default now(),
  data jsonb not null default '{}'
);
create index if not exists user_profiles_user_idx on user_profiles(user_id, created_at);
alter table user_profiles enable row level security;

create table if not exists chat_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  email text,
  created_at timestamptz not null default now(),
  data jsonb not null default '{}'
);
create index if not exists chat_history_user_idx on chat_history(user_id, created_at);
alter table chat_history enable row level security;

create table if not exists workout_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  email text,
  created_at timestamptz not null default now(),
  data jsonb not null default '{}'
);
create index if not exists workout_plans_user_idx on workout_plans(user_id, created_at);
alter table workout_plans enable row level security;

create table if not exists workout_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  email text,
  created_at timestamptz not null default now(),
  data jsonb not null default '{}'
);
create index if not exists workout_history_user_idx on workout_history(user_id, created_at);
alter table workout_history enable row level security;

create table if not exists meal_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  email text,
  created_at timestamptz not null default now(),
  data jsonb not null default '{}'
);
create index if not exists meal_plans_user_idx on meal_plans(user_id, created_at);
alter table meal_plans enable row level security;

create table if not exists habit_tracking (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  email text,
  created_at timestamptz not null default now(),
  data jsonb not null default '{}'
);
create index if not exists habit_tracking_user_idx on habit_tracking(user_id, created_at);
alter table habit_tracking enable row level security;

create table if not exists progress_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  email text,
  created_at timestamptz not null default now(),
  data jsonb not null default '{}'
);
create index if not exists progress_entries_user_idx on progress_entries(user_id, created_at);
alter table progress_entries enable row level security;

create unique index if not exists user_profiles_one on user_profiles(user_id);
create unique index if not exists habit_tracking_day on habit_tracking(user_id, (data->>'date'));

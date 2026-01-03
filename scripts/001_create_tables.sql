-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Create profiles table (extends auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  is_admin boolean default false,
  subscription_tier text default 'free' check (subscription_tier in ('free', 'basic', 'premium', 'unlimited')),
  subscription_status text default 'inactive' check (subscription_status in ('active', 'inactive', 'canceled', 'past_due')),
  stripe_customer_id text,
  stripe_subscription_id text,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Create accents table
create table if not exists public.accents (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  region text not null,
  language text not null,
  description text,
  flag_emoji text,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Create content_types enum
create type content_type as enum ('article', 'video', 'podcast', 'exercise');

-- Create content table
create table if not exists public.content (
  id uuid primary key default uuid_generate_v4(),
  title text not null,
  description text,
  content_type content_type not null,
  accent_id uuid references public.accents(id) on delete cascade,
  difficulty_level text check (difficulty_level in ('beginner', 'intermediate', 'advanced')),
  duration_minutes integer,
  thumbnail_url text,
  content_url text,
  transcript text,
  is_premium boolean default false,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Create badges table
create table if not exists public.badges (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  description text,
  icon_url text,
  requirement_type text check (requirement_type in ('time_spent', 'content_completed', 'streak', 'accent_mastery')),
  requirement_value integer,
  created_at timestamp with time zone default now()
);

-- Create user_progress table
create table if not exists public.user_progress (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade,
  content_id uuid references public.content(id) on delete cascade,
  progress_percentage integer default 0 check (progress_percentage >= 0 and progress_percentage <= 100),
  completed boolean default false,
  time_spent_minutes integer default 0,
  last_accessed timestamp with time zone default now(),
  created_at timestamp with time zone default now(),
  unique(user_id, content_id)
);

-- Create user_badges table
create table if not exists public.user_badges (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade,
  badge_id uuid references public.badges(id) on delete cascade,
  earned_at timestamp with time zone default now(),
  unique(user_id, badge_id)
);

-- Create user_stats table
create table if not exists public.user_stats (
  user_id uuid primary key references auth.users(id) on delete cascade,
  total_time_spent_minutes integer default 0,
  current_streak_days integer default 0,
  longest_streak_days integer default 0,
  last_activity_date date,
  total_content_completed integer default 0,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Enable Row Level Security
alter table public.profiles enable row level security;
alter table public.accents enable row level security;
alter table public.content enable row level security;
alter table public.badges enable row level security;
alter table public.user_progress enable row level security;
alter table public.user_badges enable row level security;
alter table public.user_stats enable row level security;

-- RLS Policies for profiles
create policy "Users can view their own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can update their own profile"
  on public.profiles for update
  using (auth.uid() = id);

create policy "Admins can view all profiles"
  on public.profiles for select
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and is_admin = true
    )
  );

create policy "Admins can update all profiles"
  on public.profiles for update
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and is_admin = true
    )
  );

-- RLS Policies for accents (public read, admin write)
create policy "Anyone can view accents"
  on public.accents for select
  using (true);

create policy "Admins can insert accents"
  on public.accents for insert
  with check (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and is_admin = true
    )
  );

create policy "Admins can update accents"
  on public.accents for update
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and is_admin = true
    )
  );

create policy "Admins can delete accents"
  on public.accents for delete
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and is_admin = true
    )
  );

-- RLS Policies for content
create policy "Users can view free content or premium if subscribed"
  on public.content for select
  using (
    is_premium = false
    or exists (
      select 1 from public.profiles
      where id = auth.uid()
      and subscription_tier in ('basic', 'premium', 'unlimited')
      and subscription_status = 'active'
    )
  );

create policy "Admins can manage content"
  on public.content for all
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and is_admin = true
    )
  );

-- RLS Policies for badges (public read, admin write)
create policy "Anyone can view badges"
  on public.badges for select
  using (true);

create policy "Admins can manage badges"
  on public.badges for all
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and is_admin = true
    )
  );

-- RLS Policies for user_progress
create policy "Users can view their own progress"
  on public.user_progress for select
  using (auth.uid() = user_id);

create policy "Users can insert their own progress"
  on public.user_progress for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own progress"
  on public.user_progress for update
  using (auth.uid() = user_id);

create policy "Admins can view all progress"
  on public.user_progress for select
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and is_admin = true
    )
  );

-- RLS Policies for user_badges
create policy "Users can view their own badges"
  on public.user_badges for select
  using (auth.uid() = user_id);

create policy "Users can insert their own badges"
  on public.user_badges for insert
  with check (auth.uid() = user_id);

create policy "Admins can manage all user badges"
  on public.user_badges for all
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and is_admin = true
    )
  );

-- RLS Policies for user_stats
create policy "Users can view their own stats"
  on public.user_stats for select
  using (auth.uid() = user_id);

create policy "Users can update their own stats"
  on public.user_stats for update
  using (auth.uid() = user_id);

create policy "Users can insert their own stats"
  on public.user_stats for insert
  with check (auth.uid() = user_id);

create policy "Admins can view all stats"
  on public.user_stats for select
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and is_admin = true
    )
  );

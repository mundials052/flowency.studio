-- Add XP and level system to profiles
alter table public.profiles add column if not exists xp integer default 0;
alter table public.profiles add column if not exists level integer default 1;
alter table public.profiles add column if not exists avatar_url text;
alter table public.profiles add column if not exists bio text;
alter table public.profiles add column if not exists role text default 'student' check (role in ('student', 'admin', 'head_admin'));

-- Update is_admin to be computed from role
update public.profiles set role = 'head_admin' where is_admin = true;
update public.profiles set role = 'student' where is_admin = false or is_admin is null;

-- Create quests/tasks table
create table if not exists public.quests (
  id uuid primary key default uuid_generate_v4(),
  title text not null,
  description text,
  quest_type text check (quest_type in ('daily', 'weekly', 'achievement', 'special')),
  difficulty text check (difficulty in ('easy', 'medium', 'hard')),
  xp_reward integer not null,
  requirement_type text not null,
  requirement_value integer not null,
  icon text,
  is_active boolean default true,
  created_at timestamp with time zone default now()
);

-- Create user_quests table (tracks quest progress)
create table if not exists public.user_quests (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade,
  quest_id uuid references public.quests(id) on delete cascade,
  progress integer default 0,
  completed boolean default false,
  claimed boolean default false,
  completed_at timestamp with time zone,
  created_at timestamp with time zone default now(),
  unique(user_id, quest_id)
);

-- Create favorites table
create table if not exists public.favorites (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade,
  content_id uuid references public.content(id) on delete cascade,
  created_at timestamp with time zone default now(),
  unique(user_id, content_id)
);

-- Create leaderboard view (materialized for performance)
create or replace view public.leaderboard as
select 
  p.id,
  p.full_name,
  p.avatar_url,
  p.xp,
  p.level,
  p.subscription_tier,
  p.role,
  us.total_content_completed,
  us.current_streak_days,
  row_number() over (order by p.xp desc, p.level desc) as rank
from public.profiles p
left join public.user_stats us on p.id = us.user_id
where p.role in ('student', 'admin', 'head_admin')
order by p.xp desc, p.level desc
limit 100;

-- Add RLS policies for new tables
alter table public.quests enable row level security;
alter table public.user_quests enable row level security;
alter table public.favorites enable row level security;

-- Quests policies (everyone can read, admins can write)
create policy "Anyone can view active quests"
  on public.quests for select
  using (is_active = true or exists (
    select 1 from public.profiles
    where id = auth.uid() and role in ('admin', 'head_admin')
  ));

create policy "Admins can manage quests"
  on public.quests for all
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role in ('admin', 'head_admin')
    )
  );

-- User quests policies
create policy "Users can view their own quests"
  on public.user_quests for select
  using (auth.uid() = user_id);

create policy "Users can insert their own quests"
  on public.user_quests for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own quests"
  on public.user_quests for update
  using (auth.uid() = user_id);

-- Favorites policies
create policy "Users can view their own favorites"
  on public.favorites for select
  using (auth.uid() = user_id);

create policy "Users can insert their own favorites"
  on public.favorites for insert
  with check (auth.uid() = user_id);

create policy "Users can delete their own favorites"
  on public.favorites for delete
  using (auth.uid() = user_id);

-- Drop existing policies that cause infinite recursion
drop policy if exists "Admins can view all profiles" on public.profiles;
drop policy if exists "Admins can update all profiles" on public.profiles;
drop policy if exists "Admins can insert accents" on public.accents;
drop policy if exists "Admins can update accents" on public.accents;
drop policy if exists "Admins can delete accents" on public.accents;
drop policy if exists "Admins can manage content" on public.content;
drop policy if exists "Admins can manage badges" on public.badges;
drop policy if exists "Admins can view all progress" on public.user_progress;
drop policy if exists "Admins can manage all user badges" on public.user_badges;
drop policy if exists "Admins can view all stats" on public.user_stats;

-- Use auth.jwt() to check admin status without recursion
-- Create function to check if user is admin using JWT claims
create or replace function public.is_admin()
returns boolean as $$
begin
  return coalesce(
    (select is_admin from public.profiles where id = auth.uid() limit 1),
    false
  );
end;
$$ language plpgsql security definer stable;

-- Grant execute permission to authenticated users
grant execute on function public.is_admin() to authenticated;

-- Recreate admin policies using security definer function
create policy "Admins can view all profiles"
  on public.profiles for select
  using (public.is_admin());

create policy "Admins can update all profiles"
  on public.profiles for update
  using (public.is_admin());

create policy "Admins can insert accents"
  on public.accents for insert
  with check (public.is_admin());

create policy "Admins can update accents"
  on public.accents for update
  using (public.is_admin());

create policy "Admins can delete accents"
  on public.accents for delete
  using (public.is_admin());

create policy "Admins can manage content"
  on public.content for all
  using (public.is_admin());

create policy "Admins can manage badges"
  on public.badges for all
  using (public.is_admin());

create policy "Admins can view all progress"
  on public.user_progress for select
  using (public.is_admin());

create policy "Admins can manage all user badges"
  on public.user_badges for all
  using (public.is_admin());

create policy "Admins can view all stats"
  on public.user_stats for select
  using (public.is_admin());

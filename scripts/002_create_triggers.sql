-- Function to auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, is_admin)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', null),
    coalesce((new.raw_user_meta_data ->> 'is_admin')::boolean, false)
  );
  
  -- Also create initial stats entry
  insert into public.user_stats (user_id)
  values (new.id);
  
  return new;
end;
$$;

-- Trigger to create profile on user creation
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();

-- Function to update updated_at timestamp
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Triggers for updated_at
create trigger set_updated_at_profiles
  before update on public.profiles
  for each row
  execute function public.handle_updated_at();

create trigger set_updated_at_accents
  before update on public.accents
  for each row
  execute function public.handle_updated_at();

create trigger set_updated_at_content
  before update on public.content
  for each row
  execute function public.handle_updated_at();

create trigger set_updated_at_user_stats
  before update on public.user_stats
  for each row
  execute function public.handle_updated_at();

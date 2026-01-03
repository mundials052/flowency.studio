-- Create admin accounts
-- These users need to sign up first through the normal process, then this script upgrades them to admin

-- Function to safely create admin accounts
create or replace function create_admin_user(
  user_email text,
  user_password text,
  user_name text,
  user_role text
) returns void as $$
declare
  user_id uuid;
begin
  -- Check if user already exists in profiles
  select id into user_id from public.profiles where email = user_email;
  
  if user_id is null then
    -- User doesn't exist, they need to sign up first
    raise notice 'User % does not exist. Please sign up first at /auth/signup', user_email;
  else
    -- Update existing user to admin
    update public.profiles set 
      role = user_role,
      is_admin = true,
      full_name = user_name
    where id = user_id;
    
    raise notice 'User % upgraded to %', user_email, user_role;
  end if;
end;
$$ language plpgsql;

-- To use this script:
-- 1. First, have each admin sign up at /auth/signup with their email and password
-- 2. Then run these commands to upgrade them to admin:

-- Uncomment and run these after the users have signed up:
-- select create_admin_user('rchjoseane@gmail.com', 'aisha523', 'Aisha Head Admin', 'head_admin');
-- select create_admin_user('guilherme.mattos20072@gmail.com', 'mattos1459', 'Mattos Admin', 'admin');
-- select create_admin_user('admin@marcos.com', 'marcos523', 'Marcos Admin', 'admin');

-- Or if you want to directly update existing users who already signed up:
do $$
begin
  -- Update rchjoseane@gmail.com to head_admin
  if exists (select 1 from public.profiles where email = 'rchjoseane@gmail.com') then
    update public.profiles set 
      role = 'head_admin',
      is_admin = true,
      full_name = 'Aisha Head Admin'
    where email = 'rchjoseane@gmail.com';
    raise notice 'Updated rchjoseane@gmail.com to head_admin';
  else
    raise notice 'User rchjoseane@gmail.com not found. Please sign up first.';
  end if;

  -- Update guilherme.mattos20072@gmail.com to admin
  if exists (select 1 from public.profiles where email = 'guilherme.mattos20072@gmail.com') then
    update public.profiles set 
      role = 'admin',
      is_admin = true,
      full_name = 'Mattos Admin'
    where email = 'guilherme.mattos20072@gmail.com';
    raise notice 'Updated guilherme.mattos20072@gmail.comm to admin';
  else
    raise notice 'User guilherme.mattos20072@gmail.com not found. Please sign up first.';
  end if;

  -- Update teste_11@hotmail.com to admin
  if exists (select 1 from public.profiles where email = 'teste_11@hotmail.com') then
    update public.profiles set 
      role = 'admin',
      is_admin = true,
      full_name = 'Marcos Admin'
    where email = 'teste_11@hotmail.com';
    raise notice 'Updated teste_11@hotmail.com to admin';
  else
    raise notice 'User teste_11@hotmail.com not found. Please sign up first.';
  end if;
end $$;

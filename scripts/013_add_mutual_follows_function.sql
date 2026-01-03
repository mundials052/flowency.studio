-- Function to get mutual follows
CREATE OR REPLACE FUNCTION get_mutual_follows(user_id uuid)
RETURNS TABLE (
  id uuid,
  full_name text,
  email text,
  avatar_url text
) AS $$
BEGIN
  RETURN QUERY
  SELECT DISTINCT p.id, p.full_name, p.email, p.avatar_url
  FROM public.profiles p
  INNER JOIN public.user_follows f1 ON f1.following_id = p.id AND f1.follower_id = user_id
  INNER JOIN public.user_follows f2 ON f2.follower_id = p.id AND f2.following_id = user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

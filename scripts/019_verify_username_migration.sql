-- Verificar se a coluna username existe e tem dados
SELECT 
  id,
  username,
  full_name,
  email
FROM profiles 
WHERE username IS NOT NULL AND username != ''
LIMIT 10;

-- Verificar se as colunas de redes sociais existem
SELECT 
  column_name, 
  data_type 
FROM information_schema.columns 
WHERE table_name = 'profiles' 
  AND column_name IN ('instagram_url', 'tiktok_url', 'other_social_url', 'other_social_icon_url');
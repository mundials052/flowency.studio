-- Verificar se os dados do perfil estão corretos e acessíveis

-- Verificar o perfil específico que está causando problema
SELECT 
  id,
  username,
  full_name,
  email,
  avatar_url,
  bio,
  instagram_url,
  tiktok_url,
  other_social_url,
  other_social_icon_url
FROM profiles 
WHERE username = 'mattos';

-- Verificar se há algum problema com os dados de configurações do site
SELECT * FROM site_settings 
WHERE setting_key IN ('site_name', 'logo_url', 'favicon_url', 'instagram_icon_url', 'tiktok_icon_url', 'default_social_icon_url');

-- Verificar se o usuário existe e tem dados válidos
SELECT 
  id,
  username,
  full_name,
  email,
  created_at,
  updated_at
FROM profiles 
WHERE username IS NOT NULL AND username != ''
ORDER BY created_at DESC
LIMIT 10;
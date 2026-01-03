-- Verificar se um usuário específico tem username configurado
-- Substitua 'mattos' pelo username real que você está tentando acessar
SELECT 
  id,
  username,
  full_name,
  email
FROM profiles 
WHERE username = 'mattos' OR email LIKE '%mattos%';

-- Verificar todos os usernames que contêm 'mattos'
SELECT 
  id,
  username,
  full_name,
  email
FROM profiles 
WHERE username ILIKE '%mattos%';
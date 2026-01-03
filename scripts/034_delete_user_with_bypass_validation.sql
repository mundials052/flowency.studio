-- Script para excluir uma conta de usuário contornando todas as validações

-- Este script deve ser usado com CUIDADO EXTREMO
-- Ele removerá todos os dados associados a um usuário, contornando todas as validações

-- Primeiro, vamos desativar todos os triggers relacionados a perfis e seguidores
DO $$
BEGIN
  -- Desativar o trigger update_follow_counts
  IF EXISTS (
    SELECT 1 FROM pg_trigger 
    WHERE tgname = 'update_follow_counts' 
    AND tgrelid = 'public.user_follows'::regclass
  ) THEN
    ALTER TABLE user_follows DISABLE TRIGGER update_follow_counts;
    RAISE NOTICE 'Trigger update_follow_counts desativado temporariamente';
  END IF;
  
  -- Desativar triggers na tabela profiles que possam causar problemas
  -- Primeiro vamos verificar quais triggers existem
  IF EXISTS (
    SELECT 1 FROM pg_trigger 
    WHERE tgname = 'update_profile_timestamp' 
    AND tgrelid = 'public.profiles'::regclass
  ) THEN
    ALTER TABLE profiles DISABLE TRIGGER update_profile_timestamp;
    RAISE NOTICE 'Trigger update_profile_timestamp desativado temporariamente';
  END IF;
END $$;

-- PARTE 1: Excluir usando o ID do usuário
-- Substitua 'user_id_aqui' pelo ID real do usuário
DO $$
DECLARE
  user_to_delete UUID := 'user_id_aqui'; -- Substitua este valor pelo ID real do usuário
  user_exists BOOLEAN;
  follower_ids UUID[];
BEGIN
  -- Verificar se o usuário existe
  SELECT EXISTS(SELECT 1 FROM profiles WHERE id = user_to_delete) INTO user_exists;
  
  IF NOT user_exists THEN
    RAISE NOTICE 'Nenhum usuário encontrado com o ID %.', user_to_delete;
  ELSE
    -- Obter os IDs dos seguidores deste usuário para atualizar seus contadores depois
    SELECT ARRAY(SELECT follower_id FROM user_follows WHERE following_id = user_to_delete) INTO follower_ids;
    
    -- Excluir dados dependentes primeiro (em ordem correta para evitar erros de chave estrangeira)
    DELETE FROM user_quests WHERE user_id = user_to_delete;
    DELETE FROM user_retrospectives WHERE user_id = user_to_delete;
    DELETE FROM user_progress WHERE user_id = user_to_delete;
    DELETE FROM user_badges WHERE user_id = user_to_delete;
    DELETE FROM user_stats WHERE user_id = user_to_delete;
    DELETE FROM user_preferences WHERE user_id = user_to_delete;
    
    -- Excluir curtidas e comentários em posts
    DELETE FROM post_likes WHERE user_id = user_to_delete;
    DELETE FROM post_comments WHERE user_id = user_to_delete;
    
    -- Excluir posts do usuário
    DELETE FROM user_posts WHERE user_id = user_to_delete;
    
    -- Excluir favoritos
    DELETE FROM user_favorites WHERE user_id = user_to_delete;
    DELETE FROM favorites WHERE user_id = user_to_delete;
    
    -- Atualizar manualmente os contadores de seguidores para os usuários que seguiam este usuário
    -- Usando uma atualização que não aciona triggers de validação
    IF follower_ids IS NOT NULL AND array_length(follower_ids, 1) > 0 THEN
      -- Atualizar usando uma abordagem que evita chamadas à função de validação
      UPDATE profiles 
      SET followers_count = profiles.followers_count - 1
      FROM (SELECT UNNEST(follower_ids) AS fid) AS follower_list
      WHERE profiles.id = follower_list.fid
      AND profiles.followers_count > 0;
    END IF;
    
    -- Atualizar o contador de seguindo para o próprio usuário (se necessário)
    UPDATE profiles 
    SET following_count = 0
    WHERE id = user_to_delete;
    
    -- Agora excluir as relações de seguir (o trigger está desativado)
    DELETE FROM user_follows WHERE follower_id = user_to_delete OR following_id = user_to_delete;
    
    -- Finalmente, excluir o perfil
    DELETE FROM profiles WHERE id = user_to_delete;
    
    RAISE NOTICE 'Usuário com ID % e todos os dados associados foram excluídos com sucesso.', user_to_delete;
  END IF;
END $$;

-- PARTE 2: Excluir usando o email do usuário
-- Substitua 'email@exemplo.com' pelo email real do usuário
DO $$
DECLARE
  target_user_email TEXT := 'email@exemplo.com'; -- Substitua este valor pelo email real do usuário
  user_to_delete_from_email UUID;
  user_exists BOOLEAN;
  follower_ids UUID[];
BEGIN
  -- Obter o ID do usuário pelo email
  SELECT id INTO user_to_delete_from_email FROM profiles WHERE email = target_user_email;
  
  IF user_to_delete_from_email IS NULL THEN
    RAISE NOTICE 'Nenhum usuário encontrado com o email %.', target_user_email;
  ELSE
    -- Verificar se o usuário existe
    SELECT EXISTS(SELECT 1 FROM profiles WHERE id = user_to_delete_from_email) INTO user_exists;
    
    IF NOT user_exists THEN
      RAISE NOTICE 'Nenhum usuário encontrado com o email % (ID: %).', target_user_email, user_to_delete_from_email;
    ELSE
      -- Obter os IDs dos seguidores deste usuário para atualizar seus contadores depois
      SELECT ARRAY(SELECT follower_id FROM user_follows WHERE following_id = user_to_delete_from_email) INTO follower_ids;
      
      -- Excluir dados dependentes primeiro (em ordem correta para evitar erros de chave estrangeira)
      DELETE FROM user_quests WHERE user_id = user_to_delete_from_email;
      DELETE FROM user_retrospectives WHERE user_id = user_to_delete_from_email;
      DELETE FROM user_progress WHERE user_id = user_to_delete_from_email;
      DELETE FROM user_badges WHERE user_id = user_to_delete_from_email;
      DELETE FROM user_stats WHERE user_id = user_to_delete_from_email;
      DELETE FROM user_preferences WHERE user_id = user_to_delete_from_email;
      
      -- Excluir curtidas e comentários em posts
      DELETE FROM post_likes WHERE user_id = user_to_delete_from_email;
      DELETE FROM post_comments WHERE user_id = user_to_delete_from_email;
      
      -- Excluir posts do usuário
      DELETE FROM user_posts WHERE user_id = user_to_delete_from_email;
      
      -- Excluir favoritos
      DELETE FROM user_favorites WHERE user_id = user_to_delete_from_email;
      DELETE FROM favorites WHERE user_id = user_to_delete_from_email;
      
      -- Atualizar manualmente os contadores de seguidores para os usuários que seguiam este usuário
      -- Usando uma atualização que não aciona triggers de validação
      IF follower_ids IS NOT NULL AND array_length(follower_ids, 1) > 0 THEN
        -- Atualizar usando uma abordagem que evita chamadas à função de validação
        UPDATE profiles 
        SET followers_count = profiles.followers_count - 1
        FROM (SELECT UNNEST(follower_ids) AS fid) AS follower_list
        WHERE profiles.id = follower_list.fid
        AND profiles.followers_count > 0;
      END IF;
      
      -- Atualizar o contador de seguindo para o próprio usuário (se necessário)
      UPDATE profiles 
      SET following_count = 0
      WHERE id = user_to_delete_from_email;
      
      -- Agora excluir as relações de seguir (o trigger está desativado)
      DELETE FROM user_follows WHERE follower_id = user_to_delete_from_email OR following_id = user_to_delete_from_email;
      
      -- Finalmente, excluir o perfil
      DELETE FROM profiles WHERE id = user_to_delete_from_email;
      
      RAISE NOTICE 'Usuário com email % (ID: %) e todos os dados associados foram excluídos com sucesso.', target_user_email, user_to_delete_from_email;
    END IF;
  END IF;
END $$;

-- Reativar os triggers
DO $$
BEGIN
  -- Reativar o trigger update_follow_counts
  IF EXISTS (
    SELECT 1 FROM pg_trigger 
    WHERE tgname = 'update_follow_counts' 
    AND tgrelid = 'public.user_follows'::regclass
  ) THEN
    ALTER TABLE user_follows ENABLE TRIGGER update_follow_counts;
    RAISE NOTICE 'Trigger update_follow_counts reativado';
  END IF;
  
  -- Reativar triggers na tabela profiles
  IF EXISTS (
    SELECT 1 FROM pg_trigger 
    WHERE tgname = 'update_profile_timestamp' 
    AND tgrelid = 'public.profiles'::regclass
  ) THEN
    ALTER TABLE profiles ENABLE TRIGGER update_profile_timestamp;
    RAISE NOTICE 'Trigger update_profile_timestamp reativado';
  END IF;
END $$;

/*
Instruções de uso:

PARA EXCLUIR POR ID:
1. Substitua 'user_id_aqui' pelo ID real do usuário (ex: 'aa8bede1-c027-421c-ab04-d8bfc11ed3ef')
2. Execute apenas a primeira parte do script

PARA EXCLUIR POR EMAIL:
1. Substitua 'email@exemplo.com' pelo email real do usuário (ex: 'guilherme.mattos20072@gmail.com')
2. Execute apenas a segunda parte do script

AVISO: Este script exclui todos os dados associados ao usuário, incluindo:
- Perfil
- Posts
- Comentários
- Curtidas
- Seguidores/Seguindo
- Estatísticas
- Conquistas/Badges
- Favoritos
- Preferências
- Progressos
- Retrospectivas
- Missões

USE COM EXTREMO CUIDADO!
*/
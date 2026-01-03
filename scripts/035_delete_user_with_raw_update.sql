-- Script para excluir uma conta de usuário com atualização direta no banco

-- Este script deve ser usado com CUIDADO EXTREMO
-- Ele removerá todos os dados associados a um usuário com atualizações diretas

-- PARTE 1: Excluir usando o ID do usuário
-- Substitua 'user_id_aqui' pelo ID real do usuário
DO $$
DECLARE
  user_to_delete UUID := 'user_id_aqui'; -- Substitua este valor pelo ID real do usuário
  user_exists BOOLEAN;
  follower_count INTEGER;
BEGIN
  -- Verificar se o usuário existe
  SELECT EXISTS(SELECT 1 FROM profiles WHERE id = user_to_delete) INTO user_exists;
  
  IF NOT user_exists THEN
    RAISE NOTICE 'Nenhum usuário encontrado com o ID %.', user_to_delete;
  ELSE
    -- Contar quantos seguidores este usuário tinha
    SELECT COUNT(*) INTO follower_count FROM user_follows WHERE following_id = user_to_delete;
    
    -- Se tinha seguidores, atualizar manualmente os contadores de forma segura
    IF follower_count > 0 THEN
      -- Atualizar os contadores de seguidores de forma direta, sem acionar triggers
      -- Primeiro, vamos desativar temporariamente o trigger de atualização de timestamp
      ALTER TABLE profiles DISABLE TRIGGER IF EXISTS update_profile_timestamp;
      
      -- Atualizar os contadores de seguidores para os usuários que seguiam este
      UPDATE profiles 
      SET followers_count = (
        SELECT GREATEST(0, p.followers_count - 1)
        FROM profiles p 
        WHERE p.id = profiles.id
      )
      WHERE id IN (
        SELECT follower_id 
        FROM user_follows 
        WHERE following_id = user_to_delete
      );
      
      -- Reativar o trigger de timestamp
      ALTER TABLE profiles ENABLE TRIGGER IF EXISTS update_profile_timestamp;
    END IF;
    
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
    
    -- Desativar temporariamente o trigger de follow counts
    ALTER TABLE user_follows DISABLE TRIGGER IF EXISTS update_follow_counts;
    
    -- Excluir as relações de seguir
    DELETE FROM user_follows WHERE follower_id = user_to_delete OR following_id = user_to_delete;
    
    -- Reativar o trigger de follow counts
    ALTER TABLE user_follows ENABLE TRIGGER IF EXISTS update_follow_counts;
    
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
  follower_count INTEGER;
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
      -- Contar quantos seguidores este usuário tinha
      SELECT COUNT(*) INTO follower_count FROM user_follows WHERE following_id = user_to_delete_from_email;
      
      -- Se tinha seguidores, atualizar manualmente os contadores de forma segura
      IF follower_count > 0 THEN
        -- Atualizar os contadores de seguidores de forma direta, sem acionar triggers
        -- Primeiro, vamos desativar temporariamente o trigger de atualização de timestamp
        ALTER TABLE profiles DISABLE TRIGGER IF EXISTS update_profile_timestamp;
        
        -- Atualizar os contadores de seguidores para os usuários que seguiam este
        UPDATE profiles 
        SET followers_count = (
          SELECT GREATEST(0, p.followers_count - 1)
          FROM profiles p 
          WHERE p.id = profiles.id
        )
        WHERE id IN (
          SELECT follower_id 
          FROM user_follows 
          WHERE following_id = user_to_delete_from_email
        );
        
        -- Reativar o trigger de timestamp
        ALTER TABLE profiles ENABLE TRIGGER IF EXISTS update_profile_timestamp;
      END IF;
      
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
      
      -- Desativar temporariamente o trigger de follow counts
      ALTER TABLE user_follows DISABLE TRIGGER IF EXISTS update_follow_counts;
      
      -- Excluir as relações de seguir
      DELETE FROM user_follows WHERE follower_id = user_to_delete_from_email OR following_id = user_to_delete_from_email;
      
      -- Reativar o trigger de follow counts
      ALTER TABLE user_follows ENABLE TRIGGER IF EXISTS update_follow_counts;
      
      -- Finalmente, excluir o perfil
      DELETE FROM profiles WHERE id = user_to_delete_from_email;
      
      RAISE NOTICE 'Usuário com email % (ID: %) e todos os dados associados foram excluídos com sucesso.', target_user_email, user_to_delete_from_email;
    END IF;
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
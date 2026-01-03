-- Script corrigido para excluir uma conta de usuário e todos os dados associados

-- Este script deve ser usado com CUIDADO EXTREMO
-- Ele removerá todos os dados associados a um usuário de forma segura

-- PARTE 1: Excluir usando o ID do usuário
-- Substitua 'user_id_aqui' pelo ID real do usuário
DO $$
DECLARE
  target_user_id UUID := 'user_id_aqui'; -- Substitua este valor pelo ID real do usuário
  user_exists BOOLEAN;
BEGIN
  -- Verificar se o usuário existe
  SELECT EXISTS(SELECT 1 FROM profiles WHERE id = target_user_id) INTO user_exists;
  
  IF NOT user_exists THEN
    RAISE NOTICE 'Nenhum usuário encontrado com o ID %.', target_user_id;
  ELSE
    -- Excluir dados dependentes primeiro (em ordem correta para evitar erros de chave estrangeira)
    DELETE FROM user_quests WHERE user_id = target_user_id;
    DELETE FROM user_retrospectives WHERE user_id = target_user_id;
    DELETE FROM user_progress WHERE user_id = target_user_id;
    DELETE FROM user_badges WHERE user_id = target_user_id;
    DELETE FROM user_stats WHERE user_id = target_user_id;
    DELETE FROM user_preferences WHERE user_id = target_user_id;
    
    -- Excluir relações de seguidores/seguindo
    DELETE FROM user_follows WHERE follower_id = target_user_id OR following_id = target_user_id;
    
    -- Excluir curtidas e comentários em posts
    DELETE FROM post_likes WHERE user_id = target_user_id;
    DELETE FROM post_comments WHERE user_id = target_user_id;
    
    -- Excluir posts do usuário
    DELETE FROM user_posts WHERE user_id = target_user_id;
    
    -- Excluir favoritos
    DELETE FROM user_favorites WHERE user_id = target_user_id;
    DELETE FROM favorites WHERE user_id = target_user_id;
    
    -- Finalmente, excluir o perfil
    DELETE FROM profiles WHERE id = target_user_id;
    
    RAISE NOTICE 'Usuário com ID % e todos os dados associados foram excluídos com sucesso.', target_user_id;
  END IF;
END $$;

-- PARTE 2: Excluir usando o email do usuário
-- Substitua 'email@exemplo.com' pelo email real do usuário
DO $$
DECLARE
  target_user_email TEXT := 'email@exemplo.com'; -- Substitua este valor pelo email real do usuário
  target_user_id UUID;
  user_exists BOOLEAN;
BEGIN
  -- Obter o ID do usuário pelo email
  SELECT id INTO target_user_id FROM profiles WHERE email = target_user_email;
  
  IF target_user_id IS NULL THEN
    RAISE NOTICE 'Nenhum usuário encontrado com o email %.', target_user_email;
  ELSE
    -- Verificar se o usuário existe
    SELECT EXISTS(SELECT 1 FROM profiles WHERE id = target_user_id) INTO user_exists;
    
    IF NOT user_exists THEN
      RAISE NOTICE 'Nenhum usuário encontrado com o email % (ID: %).', target_user_email, target_user_id;
    ELSE
      -- Excluir dados dependentes primeiro (em ordem correta para evitar erros de chave estrangeira)
      DELETE FROM user_quests WHERE user_id = target_user_id;
      DELETE FROM user_retrospectives WHERE user_id = target_user_id;
      DELETE FROM user_progress WHERE user_id = target_user_id;
      DELETE FROM user_badges WHERE user_id = target_user_id;
      DELETE FROM user_stats WHERE user_id = target_user_id;
      DELETE FROM user_preferences WHERE user_id = target_user_id;
      
      -- Excluir relações de seguidores/seguindo
      DELETE FROM user_follows WHERE follower_id = target_user_id OR following_id = target_user_id;
      
      -- Excluir curtidas e comentários em posts
      DELETE FROM post_likes WHERE user_id = target_user_id;
      DELETE FROM post_comments WHERE user_id = target_user_id;
      
      -- Excluir posts do usuário
      DELETE FROM user_posts WHERE user_id = target_user_id;
      
      -- Excluir favoritos
      DELETE FROM user_favorites WHERE user_id = target_user_id;
      DELETE FROM favorites WHERE user_id = target_user_id;
      
      -- Finalmente, excluir o perfil
      DELETE FROM profiles WHERE id = target_user_id;
      
      RAISE NOTICE 'Usuário com email % (ID: %) e todos os dados associados foram excluídos com sucesso.', target_user_email, target_user_id;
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

AVISO: Este script exclui todos os dados associados ao usuário de forma segura, incluindo:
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
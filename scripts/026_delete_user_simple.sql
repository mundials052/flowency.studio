-- Script simples para excluir um usuário pelo ID ou email

-- PARA EXCLUIR POR ID:
-- Atualize o UUID abaixo com o ID do usuário que deseja excluir
DO $$
DECLARE
  user_to_delete UUID := 'COLOQUE_O_ID_AQUI'; -- Ex: 'aa8bede1-c027-421c-ab04-d8bfc11ed3ef'
BEGIN
  -- Excluir todos os dados associados ao usuário
  DELETE FROM user_quests WHERE user_id = user_to_delete;
  DELETE FROM user_retrospectives WHERE user_id = user_to_delete;
  DELETE FROM user_progress WHERE user_id = user_to_delete;
  DELETE FROM user_badges WHERE user_id = user_to_delete;
  DELETE FROM user_stats WHERE user_id = user_to_delete;
  DELETE FROM user_preferences WHERE user_id = user_to_delete;
  DELETE FROM user_follows WHERE follower_id = user_to_delete OR following_id = user_to_delete;
  DELETE FROM post_likes WHERE user_id = user_to_delete;
  DELETE FROM post_comments WHERE user_id = user_to_delete;
  DELETE FROM user_posts WHERE user_id = user_to_delete;
  DELETE FROM user_favorites WHERE user_id = user_to_delete;
  DELETE FROM favorites WHERE user_id = user_to_delete;
  DELETE FROM profiles WHERE id = user_to_delete;
  
  RAISE NOTICE 'Usuário com ID % excluído com sucesso.', user_to_delete;
END $$;

-- PARA EXCLUIR POR EMAIL:
-- Atualize o email abaixo com o email do usuário que deseja excluir
DO $$
DECLARE
  target_user_email TEXT := 'COLOQUE_O_EMAIL_AQUI'; -- Ex: 'guilherme.mattos20072@gmail.com'
  user_to_delete_from_email UUID;
BEGIN
  -- Obter o ID do usuário pelo email
  SELECT id INTO user_to_delete_from_email FROM profiles WHERE email = target_user_email;
  
  IF user_to_delete_from_email IS NULL THEN
    RAISE NOTICE 'Nenhum usuário encontrado com o email %.', target_user_email;
  ELSE
    -- Excluir todos os dados associados ao usuário
    DELETE FROM user_quests WHERE user_id = user_to_delete_from_email;
    DELETE FROM user_retrospectives WHERE user_id = user_to_delete_from_email;
    DELETE FROM user_progress WHERE user_id = user_to_delete_from_email;
    DELETE FROM user_badges WHERE user_id = user_to_delete_from_email;
    DELETE FROM user_stats WHERE user_id = user_to_delete_from_email;
    DELETE FROM user_preferences WHERE user_id = user_to_delete_from_email;
    DELETE FROM user_follows WHERE follower_id = user_to_delete_from_email OR following_id = user_to_delete_from_email;
    DELETE FROM post_likes WHERE user_id = user_to_delete_from_email;
    DELETE FROM post_comments WHERE user_id = user_to_delete_from_email;
    DELETE FROM user_posts WHERE user_id = user_to_delete_from_email;
    DELETE FROM user_favorites WHERE user_id = user_to_delete_from_email;
    DELETE FROM favorites WHERE user_id = user_to_delete_from_email;
    DELETE FROM profiles WHERE id = user_to_delete_from_email;
    
    RAISE NOTICE 'Usuário com email % (ID: %) excluído com sucesso.', target_user_email, user_to_delete_from_email;
  END IF;
END $$;
-- Seed sample quests
insert into public.quests (title, description, quest_type, difficulty, xp_reward, requirement_type, requirement_value, icon) values
('Primeiro Passo', 'Complete seu primeiro conteúdo', 'achievement', 'easy', 50, 'content_completed', 1, '🎯'),
('Maratonista', 'Assista 5 vídeos em um dia', 'daily', 'medium', 100, 'videos_watched', 5, '🎬'),
('Leitor Dedicado', 'Leia 10 artigos esta semana', 'weekly', 'medium', 200, 'articles_read', 10, '📚'),
('Ouvinte Atento', 'Escute 3 podcasts', 'achievement', 'easy', 75, 'podcasts_listened', 3, '🎧'),
('Sequência de Fogo', 'Mantenha uma sequência de 7 dias', 'achievement', 'hard', 300, 'streak_days', 7, '🔥'),
('Explorador de Sotaques', 'Estude conteúdo de 3 sotaques diferentes', 'weekly', 'medium', 150, 'unique_accents', 3, '🌍'),
('Mestre do Tempo', 'Passe 60 minutos estudando', 'daily', 'easy', 80, 'time_spent_minutes', 60, '⏰'),
('Colecionador', 'Ganhe 5 badges diferentes', 'achievement', 'hard', 250, 'badges_earned', 5, '🏆'),
('Super Estudante', 'Complete 20 conteúdos no total', 'achievement', 'hard', 500, 'content_completed', 20, '⭐'),
('Velocista', 'Complete 3 conteúdos em um dia', 'daily', 'hard', 150, 'content_completed', 3, '⚡');

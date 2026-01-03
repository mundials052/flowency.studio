-- Seed accents
insert into public.accents (name, region, language, description, flag_emoji) values
  ('British - Received Pronunciation', 'London, England', 'English', 'The traditional standard British accent, often heard in BBC broadcasts', '🇬🇧'),
  ('American - General', 'Midwest, USA', 'English', 'The most neutral American accent, common in news broadcasting', '🇺🇸'),
  ('Australian', 'Sydney, Australia', 'English', 'The general Australian accent with its distinctive vowel sounds', '🇦🇺'),
  ('Irish - Dublin', 'Dublin, Ireland', 'English', 'The charming Dublin accent with its melodic intonation', '🇮🇪'),
  ('Scottish - Glasgow', 'Glasgow, Scotland', 'English', 'The distinctive Glaswegian accent of Scotland', '🏴󠁧󠁢󠁳󠁣󠁴󠁿'),
  ('Portuguese - Lisbon', 'Lisbon, Portugal', 'Portuguese', 'The European Portuguese accent from the capital', '🇵🇹'),
  ('Portuguese - Rio', 'Rio de Janeiro, Brazil', 'Portuguese', 'The melodic Carioca accent from Rio', '🇧🇷'),
  ('Spanish - Castilian', 'Madrid, Spain', 'Spanish', 'The standard Spanish from Spain with the distinctive "th" sound', '🇪🇸'),
  ('Spanish - Mexican', 'Mexico City, Mexico', 'Spanish', 'The clear and widely-understood Mexican Spanish', '🇲🇽'),
  ('French - Parisian', 'Paris, France', 'French', 'The standard Parisian French accent', '🇫🇷');

-- Get accent IDs for content seeding
do $$
declare
  british_id uuid;
  american_id uuid;
  australian_id uuid;
  lisbon_id uuid;
  rio_id uuid;
begin
  select id into british_id from public.accents where name = 'British - Received Pronunciation' limit 1;
  select id into american_id from public.accents where name = 'American - General' limit 1;
  select id into australian_id from public.accents where name = 'Australian' limit 1;
  select id into lisbon_id from public.accents where name = 'Portuguese - Lisbon' limit 1;
  select id into rio_id from public.accents where name = 'Portuguese - Rio' limit 1;

  -- Seed content
  insert into public.content (title, description, content_type, accent_id, difficulty_level, duration_minutes, is_premium, thumbnail_url) values
    ('Introduction to British Pronunciation', 'Learn the basics of Received Pronunciation', 'video', british_id, 'beginner', 15, false, '/placeholder.svg?height=200&width=300'),
    ('American Accent Fundamentals', 'Master the General American accent', 'video', american_id, 'beginner', 20, false, '/placeholder.svg?height=200&width=300'),
    ('Australian Slang and Expressions', 'Dive into authentic Australian vocabulary', 'article', australian_id, 'intermediate', 10, true, '/placeholder.svg?height=200&width=300'),
    ('BBC News Reading Practice', 'Practice with real BBC news articles', 'article', british_id, 'advanced', 25, true, '/placeholder.svg?height=200&width=300'),
    ('Hollywood Movie Analysis', 'Analyze American accents in popular films', 'video', american_id, 'intermediate', 30, true, '/placeholder.svg?height=200&width=300'),
    ('Portuguese Pronunciation Guide', 'European Portuguese sounds and phonetics', 'video', lisbon_id, 'beginner', 18, false, '/placeholder.svg?height=200&width=300'),
    ('Brazilian Portuguese Podcast', 'Immerse yourself in Carioca Portuguese', 'podcast', rio_id, 'intermediate', 45, true, '/placeholder.svg?height=200&width=300'),
    ('Advanced British Literature', 'Read and analyze classic British texts', 'article', british_id, 'advanced', 40, true, '/placeholder.svg?height=200&width=300'),
    ('American Interview Preparation', 'Prepare for job interviews with American English', 'exercise', american_id, 'intermediate', 35, true, '/placeholder.svg?height=200&width=300'),
    ('Australian Culture Exploration', 'Learn about Australian culture through content', 'video', australian_id, 'beginner', 22, false, '/placeholder.svg?height=200&width=300');

  -- Seed badges
  insert into public.badges (name, description, icon_url, requirement_type, requirement_value) values
    ('First Steps', 'Complete your first lesson', '🎯', 'content_completed', 1),
    ('Dedicated Learner', 'Complete 10 lessons', '📚', 'content_completed', 10),
    ('Accent Master', 'Complete 50 lessons', '🏆', 'content_completed', 50),
    ('5-Day Streak', 'Maintain a 5-day learning streak', '🔥', 'streak', 5),
    ('30-Day Streak', 'Maintain a 30-day learning streak', '💪', 'streak', 30),
    ('Time Invested', 'Spend 10 hours learning', '⏰', 'time_spent', 600),
    ('Marathon Learner', 'Spend 100 hours learning', '🎓', 'time_spent', 6000),
    ('British Expert', 'Master British accents', '🇬🇧', 'accent_mastery', 1),
    ('American Expert', 'Master American accents', '🇺🇸', 'accent_mastery', 1),
    ('Polyglot Path', 'Study 5 different accents', '🌍', 'accent_mastery', 5);
end $$;

-- PASSO 1: Criar novas tabelas primeiro
CREATE TABLE IF NOT EXISTS public.platforms (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  name text NOT NULL,
  icon_url text,
  platform_type text CHECK (platform_type IN ('streaming', 'youtube', 'podcast', 'music', 'other')),
  created_at timestamp with time zone DEFAULT now()
);

-- PASSO 2: Adicionar colunas NULLABLE primeiro
ALTER TABLE public.content
ADD COLUMN IF NOT EXISTS external_url text,
ADD COLUMN IF NOT EXISTS creator_name text,
ADD COLUMN IF NOT EXISTS platform_id uuid REFERENCES public.platforms(id),
ADD COLUMN IF NOT EXISTS content_category text,
ADD COLUMN IF NOT EXISTS language text,
ADD COLUMN IF NOT EXISTS country text,
ADD COLUMN IF NOT EXISTS is_child_safe boolean DEFAULT true,
ADD COLUMN IF NOT EXISTS available_platforms uuid[],
ADD COLUMN IF NOT EXISTS cultural_note text;

-- PASSO 3: Preencher valores padrão para colunas existentes
UPDATE public.content
SET external_url = 'https://flowency.studio/content/' || id::text
WHERE external_url IS NULL;

UPDATE public.content
SET language = 'English'
WHERE language IS NULL;

-- PASSO 4: Agora alterar para NOT NULL
ALTER TABLE public.content
ALTER COLUMN external_url SET NOT NULL,
ALTER COLUMN language SET NOT NULL;

-- PASSO 5: Remover content_type enum e usar texto livre
ALTER TABLE public.content ALTER COLUMN content_type TYPE text;

-- PASSO 6: Adicionar campos de gamificação aos perfis
ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS bio text,
ADD COLUMN IF NOT EXISTS avatar_url text,
ADD COLUMN IF NOT EXISTS custom_location text,
ADD COLUMN IF NOT EXISTS xp integer DEFAULT 0,
ADD COLUMN IF NOT EXISTS level integer DEFAULT 1;

-- PASSO 7: Criar tabela de preferências do usuário
CREATE TABLE IF NOT EXISTS public.user_preferences (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  preferred_platforms uuid[],
  child_safe_mode boolean DEFAULT false,
  preferred_languages text[],
  preferred_countries text[],
  preferred_accents uuid[],
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- PASSO 8: Criar tabela de favoritos
CREATE TABLE IF NOT EXISTS public.user_favorites (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  content_id uuid REFERENCES public.content(id) ON DELETE CASCADE,
  created_at timestamp with time zone DEFAULT now(),
  UNIQUE(user_id, content_id)
);

-- PASSO 9: Criar tabela de feed/posts de usuários
CREATE TABLE IF NOT EXISTS public.user_posts (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  content text NOT NULL,
  media_urls text[],
  likes_count integer DEFAULT 0,
  comments_count integer DEFAULT 0,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- PASSO 10: Criar tabela de likes em posts
CREATE TABLE IF NOT EXISTS public.post_likes (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  post_id uuid REFERENCES public.user_posts(id) ON DELETE CASCADE,
  created_at timestamp with time zone DEFAULT now(),
  UNIQUE(user_id, post_id)
);

-- PASSO 11: Criar tabela de comentários
CREATE TABLE IF NOT EXISTS public.post_comments (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  post_id uuid REFERENCES public.user_posts(id) ON DELETE CASCADE,
  content text NOT NULL,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- PASSO 12: Criar tabela de moderação/denúncias
CREATE TABLE IF NOT EXISTS public.content_reports (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  content_id uuid REFERENCES public.content(id) ON DELETE CASCADE,
  report_type text CHECK (report_type IN ('broken_link', 'offensive', 'incorrect_description', 'copyright')),
  description text,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'reviewed', 'resolved', 'dismissed')),
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- PASSO 13: Adicionar métricas qualitativas ao user_stats
ALTER TABLE public.user_stats
ADD COLUMN IF NOT EXISTS diversity_score integer DEFAULT 0,
ADD COLUMN IF NOT EXISTS consistency_score integer DEFAULT 0,
ADD COLUMN IF NOT EXISTS exploration_score integer DEFAULT 0,
ADD COLUMN IF NOT EXISTS languages_explored text[],
ADD COLUMN IF NOT EXISTS countries_explored text[],
ADD COLUMN IF NOT EXISTS accents_explored uuid[];

-- PASSO 14: Enable RLS for new tables
ALTER TABLE public.platforms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.post_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.post_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.content_reports ENABLE ROW LEVEL SECURITY;

-- PASSO 15: RLS Policies for platforms
CREATE POLICY "Anyone can view platforms"
  ON public.platforms FOR SELECT
  USING (true);

CREATE POLICY "Admins can manage platforms"
  ON public.platforms FOR ALL
  USING (is_admin());

-- PASSO 16: RLS Policies for user_preferences
CREATE POLICY "Users can view own preferences"
  ON public.user_preferences FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update own preferences"
  ON public.user_preferences FOR ALL
  USING (auth.uid() = user_id);

-- PASSO 17: RLS Policies for user_favorites
CREATE POLICY "Users can view own favorites"
  ON public.user_favorites FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own favorites"
  ON public.user_favorites FOR ALL
  USING (auth.uid() = user_id);

-- PASSO 18: RLS Policies for user_posts
CREATE POLICY "Anyone can view posts"
  ON public.user_posts FOR SELECT
  USING (true);

CREATE POLICY "Users can create own posts"
  ON public.user_posts FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own posts"
  ON public.user_posts FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own posts"
  ON public.user_posts FOR DELETE
  USING (auth.uid() = user_id);

-- PASSO 19: RLS Policies for post_likes
CREATE POLICY "Anyone can view likes"
  ON public.post_likes FOR SELECT
  USING (true);

CREATE POLICY "Users can manage own likes"
  ON public.post_likes FOR ALL
  USING (auth.uid() = user_id);

-- PASSO 20: RLS Policies for post_comments
CREATE POLICY "Anyone can view comments"
  ON public.post_comments FOR SELECT
  USING (true);

CREATE POLICY "Users can create comments"
  ON public.post_comments FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own comments"
  ON public.post_comments FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own comments"
  ON public.post_comments FOR DELETE
  USING (auth.uid() = user_id);

-- PASSO 21: RLS Policies for content_reports
CREATE POLICY "Users can view own reports"
  ON public.content_reports FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create reports"
  ON public.content_reports FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can view all reports"
  ON public.content_reports FOR SELECT
  USING (is_admin());

CREATE POLICY "Admins can update reports"
  ON public.content_reports FOR UPDATE
  USING (is_admin());

-- PASSO 22: Inserir plataformas populares
INSERT INTO public.platforms (name, icon_url, platform_type) VALUES
('Netflix', null, 'streaming'),
('YouTube', null, 'youtube'),
('Disney+', null, 'streaming'),
('Amazon Prime', null, 'streaming'),
('Spotify', null, 'music'),
('Apple Music', null, 'music'),
('HBO Max', null, 'streaming'),
('Paramount+', null, 'streaming'),
('Apple TV+', null, 'streaming')
ON CONFLICT DO NOTHING;

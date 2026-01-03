-- Tabela de seguidores/seguindo
CREATE TABLE IF NOT EXISTS public.user_follows (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  follower_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  following_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamp with time zone DEFAULT now(),
  UNIQUE(follower_id, following_id),
  CHECK (follower_id != following_id)
);

-- Adicionar campos ao perfil
ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS profile_header_url text,
ADD COLUMN IF NOT EXISTS profile_link text,
ADD COLUMN IF NOT EXISTS profile_link_icon text DEFAULT '🔗',
ADD COLUMN IF NOT EXISTS preferred_platforms uuid[],
ADD COLUMN IF NOT EXISTS followers_count integer DEFAULT 0,
ADD COLUMN IF NOT EXISTS following_count integer DEFAULT 0,
ADD COLUMN IF NOT EXISTS text_selection_color text DEFAULT '#7fd9cb';

-- Tabela de retrospectivas geradas
CREATE TABLE IF NOT EXISTS public.user_retrospectives (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  period_type text CHECK (period_type IN ('weekly', 'monthly', 'annual')),
  period_start timestamp with time zone NOT NULL,
  period_end timestamp with time zone NOT NULL,
  data jsonb NOT NULL, -- Contém estatísticas do período
  image_url text, -- URL da imagem gerada
  created_at timestamp with time zone DEFAULT now()
);

-- RLS para user_follows
ALTER TABLE public.user_follows ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view follows"
  ON public.user_follows FOR SELECT
  USING (true);

CREATE POLICY "Users can manage own follows"
  ON public.user_follows FOR ALL
  USING (auth.uid() = follower_id);

-- RLS para retrospectives
ALTER TABLE public.user_retrospectives ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own retrospectives"
  ON public.user_retrospectives FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own retrospectives"
  ON public.user_retrospectives FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Triggers para atualizar contadores de seguidores
CREATE OR REPLACE FUNCTION update_follow_counts()
RETURNS TRIGGER AS $$
BEGIN
  IF (TG_OP = 'INSERT') THEN
    UPDATE public.profiles SET followers_count = followers_count + 1 WHERE id = NEW.following_id;
    UPDATE public.profiles SET following_count = following_count + 1 WHERE id = NEW.follower_id;
  ELSIF (TG_OP = 'DELETE') THEN
    UPDATE public.profiles SET followers_count = GREATEST(followers_count - 1, 0) WHERE id = OLD.following_id;
    UPDATE public.profiles SET following_count = GREATEST(following_count - 1, 0) WHERE id = OLD.follower_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER follow_counts_trigger
AFTER INSERT OR DELETE ON public.user_follows
FOR EACH ROW EXECUTE FUNCTION update_follow_counts();

-- Atualizar políticas de profiles para permitir visualização pública
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;

CREATE POLICY "Anyone can view profiles"
  ON public.profiles FOR SELECT
  USING (true);

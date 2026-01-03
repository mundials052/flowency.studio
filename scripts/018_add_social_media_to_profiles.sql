-- Adiciona campos de redes sociais à tabela de perfis

-- Adiciona colunas para redes sociais
DO $$
BEGIN
  -- Adiciona colunas para redes sociais se não existirem
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'instagram_url') THEN
    ALTER TABLE public.profiles ADD COLUMN instagram_url TEXT;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'tiktok_url') THEN
    ALTER TABLE public.profiles ADD COLUMN tiktok_url TEXT;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'other_social_url') THEN
    ALTER TABLE public.profiles ADD COLUMN other_social_url TEXT;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'other_social_icon_url') THEN
    ALTER TABLE public.profiles ADD COLUMN other_social_icon_url TEXT;
  END IF;

  -- Adiciona uma função e trigger para atualizar o timestamp
  CREATE OR REPLACE FUNCTION update_updated_at_column()
  RETURNS TRIGGER AS $function$
  BEGIN
    NEW.updated_at = now();
    RETURN NEW;
  END;
  $function$ LANGUAGE plpgsql;

  -- Cria o trigger para atualizar o timestamp se não existir
  IF NOT EXISTS (SELECT 1 FROM information_schema.triggers WHERE trigger_name = 'update_profiles_updated_at') THEN
    CREATE TRIGGER update_profiles_updated_at
      BEFORE UPDATE ON public.profiles
      FOR EACH ROW
      EXECUTE FUNCTION update_updated_at_column();
  END IF;
END $$;
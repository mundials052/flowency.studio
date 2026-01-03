-- Corrige a política de RLS para permitir visualização pública de configurações do site

-- Primeiro, vamos verificar se já existe alguma política para leitura pública
-- Se não existir, vamos criar uma nova política que permite visualização pública de configurações do site
DO $$
BEGIN
  -- Verificar se já existe uma política com esse nome
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'site_settings' 
    AND policyname = 'Anyone can view site settings'
  ) THEN
    CREATE POLICY "Anyone can view site settings"
      ON public.site_settings FOR SELECT
      USING (true);
  END IF;
END $$;
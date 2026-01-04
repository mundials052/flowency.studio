-- Adiciona tabela de configurações do site de forma segura

-- Criar tabela de configurações do site se não existir
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'site_settings') THEN
    CREATE TABLE public.site_settings (
      id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
      setting_key text NOT NULL UNIQUE,
      setting_value text,
      description text,
      updated_at timestamp with time zone DEFAULT now()
    );
    
    -- Habilitar RLS
    ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
    
    -- Criar política para administração
    CREATE POLICY "Admins can manage site settings" ON public.site_settings FOR ALL
      USING (
        EXISTS (
          SELECT 1 FROM public.profiles
          WHERE id = auth.uid() AND role IN ('admin', 'head_admin')
        )
      );
    
    -- Inserir configurações padrão
    INSERT INTO public.site_settings (setting_key, setting_value, description)
    SELECT 'site_name', 'Flowency Studio', 'Nome do site exibido no cabeçalho'
    WHERE NOT EXISTS (SELECT 1 FROM public.site_settings WHERE setting_key = 'site_name');

    INSERT INTO public.site_settings (setting_key, setting_value, description)
    SELECT 'site_description', 'Domine sotaques regionais autênticos com nossa plataforma premium de imersão linguística', 'Descrição do site'
    WHERE NOT EXISTS (SELECT 1 FROM public.site_settings WHERE setting_key = 'site_description');

    INSERT INTO public.site_settings (setting_key, setting_value, description)
    SELECT 'logo_url', '', 'URL da logo do site'
    WHERE NOT EXISTS (SELECT 1 FROM public.site_settings WHERE setting_key = 'logo_url');

    INSERT INTO public.site_settings (setting_key, setting_value, description)
    SELECT 'favicon_url', '', 'URL do favicon do site'
    WHERE NOT EXISTS (SELECT 1 FROM public.site_settings WHERE setting_key = 'favicon_url');

    INSERT INTO public.site_settings (setting_key, setting_value, description)
    SELECT 'site_header', '', 'Imagem de cabeçalho do site'
    WHERE NOT EXISTS (SELECT 1 FROM public.site_settings WHERE setting_key = 'site_header');
    
    -- Criar função para atualizar timestamps
    CREATE OR REPLACE FUNCTION update_updated_at_column()
    RETURNS TRIGGER AS $$
    BEGIN
        NEW.updated_at = now();
        RETURN NEW;
    END;
    $$ language 'plpgsql';

    -- Criar trigger para atualizar o timestamp
    CREATE TRIGGER update_site_settings_updated_at 
      BEFORE UPDATE ON public.site_settings 
      FOR EACH ROW 
      EXECUTE FUNCTION update_updated_at_column();
      
    RAISE NOTICE 'Tabela site_settings criada com sucesso';
  ELSE
    RAISE NOTICE 'Tabela site_settings já existe, pulando criação';
  END IF;
END $$;
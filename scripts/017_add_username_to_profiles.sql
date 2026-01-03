-- Adiciona campo de username único à tabela de perfis

-- Adiciona coluna username à tabela profiles se não existir
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'username') THEN
    ALTER TABLE public.profiles ADD COLUMN username TEXT UNIQUE;
  END IF;
END $$;

-- Adiciona restrição de unicidade e não nulo se ainda não existir
DO $$
BEGIN
  -- Adiciona restrição para evitar usernames nulos
  IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_name = 'profiles_username_not_null') THEN
    ALTER TABLE public.profiles ALTER COLUMN username SET NOT NULL;
  END IF;
  
  -- Adiciona uma função e trigger para validar o username
  CREATE OR REPLACE FUNCTION validate_username()
  RETURNS TRIGGER AS $function$
  BEGIN
    -- Verifica se o username não contém espaços
    IF NEW.username ~ ' ' THEN
      RAISE EXCEPTION 'Username cannot contain spaces';
    END IF;
    
    -- Verifica se o username tem no máximo 20 caracteres
    IF LENGTH(NEW.username) > 20 THEN
      RAISE EXCEPTION 'Username cannot exceed 20 characters';
    END IF;
    
    -- Verifica se o username contém apenas caracteres alfanuméricos e underscore
    IF NEW.username !~ '^[a-zA-Z0-9_]+$' THEN
      RAISE EXCEPTION 'Username can only contain letters, numbers, and underscores';
    END IF;
    
    RETURN NEW;
  END;
  $function$ LANGUAGE plpgsql;

  -- Cria o trigger para validar o username
  IF NOT EXISTS (SELECT 1 FROM information_schema.triggers WHERE trigger_name = 'validate_username_trigger') THEN
    CREATE TRIGGER validate_username_trigger
      BEFORE INSERT OR UPDATE ON public.profiles
      FOR EACH ROW
      EXECUTE FUNCTION validate_username();
  END IF;
END $$;
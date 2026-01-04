-- Primeiro, migrar os dados existentes para os novos valores
-- Manter 'free' usuários como 'basic' (plano gratuito)
UPDATE public.profiles
SET subscription_tier = 'basic'
WHERE subscription_tier = 'free';

-- Migrar 'basic' antigo para 'basic' novo (mantém)
-- Já está correto, não precisa atualizar

-- Migrar 'premium' para 'accentia'
UPDATE public.profiles
SET subscription_tier = 'accentia'
WHERE subscription_tier = 'premium';

-- Migrar 'unlimited' para 'master'
UPDATE public.profiles
SET subscription_tier = 'master'
WHERE subscription_tier = 'unlimited';

-- Agora remover a constraint antiga e adicionar a nova
ALTER TABLE public.profiles 
DROP CONSTRAINT IF EXISTS profiles_subscription_tier_check;

-- Adicionar nova constraint com os valores corretos
ALTER TABLE public.profiles
ADD CONSTRAINT profiles_subscription_tier_check 
CHECK (subscription_tier IN ('free', 'basic', 'accentia', 'master'));

-- Atualizar as políticas RLS que referenciam os tiers antigos
DROP POLICY IF EXISTS "Users can view free content or premium if subscribed" ON public.content;

CREATE POLICY "Users can view free content or premium if subscribed"
  ON public.content FOR SELECT
  USING (
    is_premium = false
    OR EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid()
      AND subscription_tier IN ('basic', 'accentia', 'master')
      AND subscription_status = 'active'
    )
  );

-- Mensagem de confirmação
DO $$
BEGIN
  RAISE NOTICE 'Migration completed successfully! All subscription tiers have been updated.';
END $$;

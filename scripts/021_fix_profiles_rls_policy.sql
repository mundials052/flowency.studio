-- Corrige a política de RLS para permitir visualização pública de perfis

-- Primeiro, vamos remover a política existente de visualização pública
DROP POLICY IF EXISTS "Anyone can view profiles" ON public.profiles;

-- Agora vamos criar uma nova política que permite visualização pública de perfis
CREATE POLICY "Anyone can view profiles"
  ON public.profiles FOR SELECT
  USING (true);

-- Também vamos garantir que a política de visualização de próprio perfil continue funcionando
-- Esta política permite que usuários vejam seu próprio perfil com mais detalhes
CREATE POLICY "Users can view their own profile"
  ON public.profiles FOR SELECT
  USING (id = auth.uid());

-- Garantir que admins possam ver todos os perfis
CREATE POLICY "Admins can view all profiles"
  ON public.profiles FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role IN ('admin', 'head_admin')
    )
  );
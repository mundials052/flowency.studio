-- Verificar quais triggers existem nas tabelas relevantes

-- Verificar triggers na tabela user_follows
SELECT 
    trigger_name,
    event_manipulation,
    action_statement,
    action_timing
FROM information_schema.triggers 
WHERE event_object_table = 'user_follows';

-- Verificar triggers na tabela profiles
SELECT 
    trigger_name,
    event_manipulation,
    action_statement,
    action_timing
FROM information_schema.triggers 
WHERE event_object_table = 'profiles';

-- Verificar funções de trigger que podem estar relacionadas a validação de username
SELECT 
    proname as function_name,
    probin as function_body
FROM pg_proc 
WHERE proname LIKE '%username%' OR proname LIKE '%follow%';
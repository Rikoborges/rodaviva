$content = @'
# Roda

Album digital de recordacoes do grupo. Site privado, feito sob medida.

## Stack

- HTML + CSS + JavaScript puro (vanilla)
- Supabase (Postgres + Auth + Storage + RLS + Edge Functions)
- Legenda automatica via Gemini API (Google AI Studio)
- Deploy: Vercel

## Setup local

1. Criar projeto no Supabase (supabase.com, free tier).
2. Rodar o schema do banco (tabelas, RPCs, RLS) no SQL Editor do painel.
3. Criar o bucket de storage fotos (publico) com as politicas de SELECT, INSERT e DELETE.
4. Copiar js/config.example.js para js/config.js e preencher com a URL e a anon key do projeto.
5. Ativar "Allow anonymous sign-ins" em Authentication > Sign In / Providers.
6. Fazer o deploy da Edge Function gerar-legenda e configurar o segredo GEMINI_API_KEY.
7. Rodar localmente com um servidor estatico, por exemplo: npx serve .

## Estrutura

patypimenta/
- index.html - hero + timeline
- login.html - login do admin
- convite.html - entrada do convidado
- upload.html - selecao de foto + revisao de legenda
- admin.html - painel de geracao de convites
- css/ - variables, base, header, footer, hero, timeline, upload, admin
- js/ - logica de cada tela + supabase client
- images/ - fotos do hero
- supabase/schema.sql - tabelas, RPCs, RLS
- supabase/functions/gerar-legenda - funcao que chama a API do Gemini

## Seguranca

- Toda regra de acesso e validada no banco via RLS, nunca so no frontend.
- A chave usada no config.js e a chave publica (anon), protegida pelas politicas RLS.
- Chaves de API sensiveis (Gemini) ficam so como segredo no Supabase, nunca no frontend.
'@
Set-Content -Path 'README.md' -Value $content -Encoding UTF8
Write-Host 'README.md criado'
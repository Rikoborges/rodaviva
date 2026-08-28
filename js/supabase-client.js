const { SUPABASE_URL, SUPABASE_ANON_KEY } = window.RODA_CONFIG || {};

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  console.error(
    "Roda: config.js não encontrado ou incompleto. Copie js/config.example.js para js/config.js e preencha."
  );
}

const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
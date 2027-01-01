import { createClient } from '@supabase/supabase-js';

// Fallback credentials — used when env vars are not injected (local dev without .env)
const fallbackUrl = 'https://ecjzeuxvliblpfqzrikv.supabase.co';
const fallbackKey = 'sb_publishable_J9MT0Xdge7ZR_v-nnATE8A_Y6OY8vEq';

const rawUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim();
const rawKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim();

// Accept both JWT anon keys (eyJ...) and the newer publishable key format (sb_publishable_...)
const isValidSupabaseUrl = Boolean(rawUrl && /^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(rawUrl));
const isValidKey = Boolean(
  rawKey && (
    rawKey.startsWith('eyJ') ||
    rawKey.startsWith('sb_publishable_') ||
    rawKey.startsWith('sb_secret_')
  )
);

const supabaseUrl = isValidSupabaseUrl ? rawUrl! : fallbackUrl;
const supabaseAnonKey = isValidKey ? rawKey! : fallbackKey;

if (!isValidSupabaseUrl || !isValidKey) {
  console.warn(
    '[Supabase] Missing or invalid env vars — using fallback credentials.\n' +
    'Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in GitHub Secrets for production.'
  );
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    // Persist sessions across page reloads using localStorage
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: false,
  },
  global: {
    headers: {
      // Identify admin requests for easier Supabase logs filtering
      'x-client-info': 'enkaprime-admin',
    },
  },
});

export default supabase;

import { createClient } from '@supabase/supabase-js';

const fallbackUrl = 'https://ecjzeuxvliblpfqzrikv.supabase.co';
const fallbackKey = 'sb_publishable_J9MT0Xdge7ZR_v-nnATE8A_Y6OY8vEq';

const rawUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim();
const rawKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim();

const isValidSupabaseUrl = Boolean(rawUrl && /^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(rawUrl));
const isValidPublishableKey = Boolean(rawKey && (rawKey.startsWith('eyJ') || rawKey.startsWith('sb_publishable_')));

const supabaseUrl = isValidSupabaseUrl ? rawUrl! : fallbackUrl;
const supabaseAnonKey = isValidPublishableKey ? rawKey! : fallbackKey;

if (!isValidSupabaseUrl || !isValidPublishableKey) {
  console.warn('Missing or invalid Supabase env vars — using fallback client configuration');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
export default supabase;

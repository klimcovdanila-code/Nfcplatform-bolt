import { createClient, type SupabaseClient } from '@supabase/supabase-js';

// A publishable key is intentionally safe to ship in browser code. It has the
// same low-privilege access as the anon role; database access is still
// controlled by the project's grants and Row Level Security policies.
const DEFAULT_SUPABASE_URL = 'https://eqplaboklydtfusjdrta.supabase.co';
const DEFAULT_SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_zPhHNIDL8YkcNrXAOBEC2w_oFdc8I0u';

const url =
  (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() ||
  DEFAULT_SUPABASE_URL;

// Support the current Supabase variable name and the previous anon-key name.
// Ignore the old .env.example placeholder if it was copied into a local .env.
const configuredKeyCandidates = [
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined,
  import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined,
];

const configuredKey = configuredKeyCandidates
  .map((key) => key?.trim())
  .find((key) => key && !/^(вставьте|paste_|your_|placeholder)/i.test(key));

const publishableKey = configuredKey || DEFAULT_SUPABASE_PUBLISHABLE_KEY;

export const isSupabaseConfigured = Boolean(url && publishableKey);

export const supabase: SupabaseClient = createClient(url, publishableKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

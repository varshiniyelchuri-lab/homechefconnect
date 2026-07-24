import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Auth provider selector: 'custom' (default) | 'supabase'
export const AUTH_PROVIDER = (import.meta.env.VITE_AUTH_PROVIDER || 'custom').toLowerCase();

export const usingSupabase = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY && AUTH_PROVIDER === 'supabase');

export const supabase = usingSupabase
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

// Note: create a .env.local with VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
// Restart dev server after adding env vars.

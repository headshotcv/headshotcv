export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
/** Google must also be enabled in Supabase: the button stays hidden until then. */
export const googleEnabled = !isSupabaseConfigured || process.env.NEXT_PUBLIC_GOOGLE_AUTH === "true";
export const LOCAL_SESSION_COOKIE = "hf_local_session";
export const allowDevUnlock = process.env.NEXT_PUBLIC_ALLOW_DEV_UNLOCK === "true" && !isSupabaseConfigured;

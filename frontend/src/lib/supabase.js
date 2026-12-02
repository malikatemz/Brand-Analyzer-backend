import { createClient as createSupabaseClient } from "@supabase/supabase-js";

let client;

// Browser Supabase client (singleton). Used as `createClient()` by the login
// and callback pages, and as `supabase` by the home page.
export function createClient() {
  if (!client) {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !anonKey) {
      throw new Error(
        "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY"
      );
    }
    client = createSupabaseClient(url, anonKey);
  }
  return client;
}

export const supabase = new Proxy(
  {},
  { get: (_, prop) => createClient()[prop] }
);

import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { cookies } from 'next/headers';

export function authConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  const owner = process.env.APP_OWNER_USER_ID?.trim().toLowerCase();
  if (!url || !key || !owner || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(owner)) return null;
  return { url, key, owner };
}

export async function createSupabaseClient() {
  const config = authConfig();
  if (!config) return null;
  const store = await cookies();
  return createServerClient(config.url, config.key, {
    cookieOptions: { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/' },
    cookies: {
      getAll: () => store.getAll(),
      setAll(cookiesToSet: { name: string; value: string; options: CookieOptions }[]) {
        // A server action can mutate cookies; Server Components cannot.
        // Middleware refreshes them before Server Components render.
        try {
          cookiesToSet.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {}
      },
    },
  });
}

export async function verifiedOwner() {
  const config = authConfig();
  if (!config) return null;
  try {
    const supabase = await createSupabaseClient();
    if (!supabase) return null;
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user || data.user.id.toLowerCase() !== config.owner) return null;
    return data.user;
  } catch {
    return null;
  }
}

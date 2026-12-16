import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { createServerClient, parseCookieHeader } from '@supabase/ssr';
import type { AstroCookies } from 'astro';
import type { Database } from './database.types';

const SUPABASE_URL = import.meta.env.PUBLIC_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.PUBLIC_SUPABASE_ANON_KEY;

export const STORAGE_BUCKET = 'project-images';

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

export type TypedClient = SupabaseClient<Database>;

let publicClient: TypedClient | null = null;

/**
 * Cliente público (anon) para lecturas del sitio. Sin sesión: RLS solo
 * devuelve proyectos publicados.
 */
export function getPublicClient(): TypedClient | null {
  if (!isSupabaseConfigured) return null;
  publicClient ??= createClient<Database>(SUPABASE_URL!, SUPABASE_ANON_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return publicClient;
}

/**
 * Cliente con la sesión del usuario (cookies). Se usa en el panel y en los
 * endpoints administrativos. RLS restringe la escritura a administradores.
 */
export function getServerClient(request: Request, cookies: AstroCookies): TypedClient | null {
  if (!isSupabaseConfigured) return null;
  return createServerClient<Database>(SUPABASE_URL!, SUPABASE_ANON_KEY!, {
    cookies: {
      getAll() {
        return parseCookieHeader(request.headers.get('Cookie') ?? '').map((c) => ({
          name: c.name,
          value: c.value ?? '',
        }));
      },
      setAll(cookiesToSet) {
        for (const { name, value, options } of cookiesToSet) {
          cookies.set(name, value, {
            ...options,
            path: '/',
            sameSite: 'lax',
            secure: import.meta.env.PROD,
          });
        }
      },
    },
  });
}

/**
 * Cliente con service role. SOLO servidor. Únicamente para registrar
 * consultas del formulario (función submit_inquiry).
 */
export function getServiceClient(): TypedClient | null {
  const key = import.meta.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!SUPABASE_URL || !key) return null;
  return createClient<Database>(SUPABASE_URL, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

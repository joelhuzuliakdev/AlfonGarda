import { defineMiddleware } from 'astro:middleware';
import { getServerClient } from '@/lib/supabase';
import { NO_STORE } from '@/lib/utils';

/**
 * Protección del panel:
 *  - /admin/*      → requiere sesión de un usuario presente en public.admins
 *  - /api/admin/*  → idem, responde 401 en JSON
 *  - /admin/login  → público (si ya hay sesión válida, redirige al dashboard)
 * La autorización real de cada operación la garantiza además RLS en Supabase.
 */
export const onRequest = defineMiddleware(async (context, next) => {
  context.locals.user = null;
  context.locals.supabase = null;

  const path = context.url.pathname.replace(/\/$/, '') || '/';
  const isAdminPage = path === '/admin' || path.startsWith('/admin/');
  const isAdminApi = path.startsWith('/api/admin/');

  if (!isAdminPage && !isAdminApi) return next();
  // Durante el build no hay request real: las rutas admin son siempre SSR.
  if (context.isPrerendered) return next();

  const isLogin = path === '/admin/login';
  const deny = (status: number, error: string) =>
    isAdminApi
      ? new Response(JSON.stringify({ error }), {
          status,
          headers: { 'Content-Type': 'application/json', 'Cache-Control': NO_STORE },
        })
      : context.redirect(
          `/admin/login?error=${error}${path !== '/admin' ? `&next=${encodeURIComponent(path)}` : ''}`,
        );

  const supabase = getServerClient(context.request, context.cookies);
  if (!supabase) {
    if (isLogin) return withAdminHeaders(await next());
    return deny(503, 'config');
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  let isAdmin = false;
  if (user) {
    const { data, error } = await supabase.rpc('is_admin');
    isAdmin = !error && data === true;
  }

  if (isLogin) {
    if (user && isAdmin) return context.redirect('/admin');
    return withAdminHeaders(await next());
  }

  if (!user) return deny(401, 'session');
  if (!isAdmin) {
    await supabase.auth.signOut();
    return deny(403, 'unauthorized');
  }

  context.locals.user = user;
  context.locals.supabase = supabase;
  return withAdminHeaders(await next());
});

function withAdminHeaders(response: Response): Response {
  try {
    response.headers.set('Cache-Control', NO_STORE);
    response.headers.set('X-Robots-Tag', 'noindex, nofollow');
  } catch {
    // Respuestas con headers inmutables (p. ej. redirecciones): se ignoran.
  }
  return response;
}

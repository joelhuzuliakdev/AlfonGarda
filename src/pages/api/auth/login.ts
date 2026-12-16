import type { APIRoute } from 'astro';
import { getServerClient } from '@/lib/supabase';
import { safeAdminPath } from '@/lib/admin';

export const prerender = false;

export const POST: APIRoute = async (context) => {
  const supabase = getServerClient(context.request, context.cookies);
  if (!supabase) return context.redirect('/admin/login?error=config', 303);

  const form = await context.request.formData();
  const email = String(form.get('email') ?? '').trim().slice(0, 160);
  const password = String(form.get('password') ?? '').slice(0, 200);
  const next = safeAdminPath(form.get('next'), '/admin');

  if (!email || !password) return context.redirect('/admin/login?error=credentials', 303);

  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return context.redirect('/admin/login?error=credentials', 303);

  const { data: isAdmin } = await supabase.rpc('is_admin');
  if (isAdmin !== true) {
    await supabase.auth.signOut();
    return context.redirect('/admin/login?error=unauthorized', 303);
  }

  return context.redirect(next === '/admin/login' ? '/admin' : next, 303);
};

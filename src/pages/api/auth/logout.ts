import type { APIRoute } from 'astro';
import { getServerClient } from '@/lib/supabase';

export const prerender = false;

export const POST: APIRoute = async (context) => {
  const supabase = getServerClient(context.request, context.cookies);
  if (supabase) await supabase.auth.signOut();
  return context.redirect('/admin/login?ok=logged-out', 303);
};

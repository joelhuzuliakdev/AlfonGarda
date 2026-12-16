import type { APIRoute } from 'astro';
import { back, requireClient, safeAdminPath } from '@/lib/admin';
import { isUuid } from '@/lib/validations';

export const prerender = false;

export const POST: APIRoute = async (context) => {
  const client = requireClient(context);
  const form = await context.request.formData();
  const id = form.get('id');
  const returnTo = safeAdminPath(form.get('back'), '/admin/consultas');
  if (!isUuid(id)) return back(context, returnTo, { error: 'not-found' });

  if (form.get('_action') === 'delete') {
    const { error } = await client.from('inquiries').delete().eq('id', id);
    return back(context, returnTo, error ? { error: 'server' } : { ok: 'inquiry-deleted' });
  }

  const status = form.get('status');
  if (status !== 'new' && status !== 'read' && status !== 'archived') return back(context, returnTo, { error: 'validation' });
  const { error } = await client.from('inquiries').update({ status }).eq('id', id);
  return back(context, returnTo, error ? { error: 'server' } : { ok: 'inquiry-updated' });
};

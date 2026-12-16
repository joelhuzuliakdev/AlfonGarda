import type { APIRoute } from 'astro';
import { back, removeProjectFiles, requireClient, safeAdminPath } from '@/lib/admin';
import { isUuid } from '@/lib/validations';

export const prerender = false;

/** Acciones rápidas sobre proyectos: publicar/despublicar y eliminar. */
export const POST: APIRoute = async (context) => {
  const client = requireClient(context);
  const form = await context.request.formData();
  const action = form.get('_action');
  const id = form.get('id');
  const returnTo = safeAdminPath(form.get('back'));

  if (!isUuid(id)) return back(context, '/admin/proyectos', { error: 'not-found' });

  if (action === 'status') {
    const status = form.get('status') === 'published' ? 'published' : 'draft';
    if (status === 'published') {
      const { data } = await client.from('projects').select('cover_image').eq('id', id).maybeSingle();
      if (!data) return back(context, returnTo, { error: 'not-found' });
      if (!data.cover_image) return back(context, returnTo, { error: 'publish-requirements' });
    }
    const { error } = await client.from('projects').update({ status }).eq('id', id);
    if (error) return back(context, returnTo, { error: 'server' });
    return back(context, returnTo, { ok: status === 'published' ? 'published' : 'unpublished' });
  }

  if (action === 'delete') {
    await removeProjectFiles(client, id);
    const { error } = await client.from('projects').delete().eq('id', id);
    if (error) return back(context, '/admin/proyectos', { error: 'server' });
    return back(context, '/admin/proyectos', { ok: 'deleted' });
  }

  return back(context, returnTo, { error: 'server' });
};

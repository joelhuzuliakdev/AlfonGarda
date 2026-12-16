import type { APIRoute } from 'astro';
import { back, requireClient } from '@/lib/admin';
import { SLUG_RE } from '@/lib/validations';
import { slugify } from '@/lib/utils';

export const prerender = false;
const BACK = '/admin/categorias';

export const POST: APIRoute = async (context) => {
  const client = requireClient(context);
  const form = await context.request.formData();
  const action = form.get('_action');
  const original = String(form.get('original_slug') ?? '');

  if (action === 'delete') {
    if (!SLUG_RE.test(original)) return back(context, BACK, { error: 'not-found' });
    const { error } = await client.from('categories').delete().eq('slug', original);
    if (error) return back(context, BACK, { error: 'category-in-use' });
    return back(context, BACK, { ok: 'category-deleted' });
  }

  const name = String(form.get('name') ?? '').trim().slice(0, 60);
  const slug = slugify(String(form.get('slug') ?? '') || name).slice(0, 60);
  const order = Number(form.get('display_order') ?? 0);
  if (name.length < 2 || !SLUG_RE.test(slug) || !Number.isInteger(order)) {
    return back(context, BACK, { error: 'validation' });
  }

  const payload = { name, slug, display_order: order };
  const { error } = original
    ? await client.from('categories').update(payload).eq('slug', original)
    : await client.from('categories').insert(payload);

  if (error) {
    return back(context, BACK, { error: error.code === '23505' ? 'Ya existe una categoría con ese identificador.' : 'server' });
  }
  return back(context, BACK, { ok: 'category-saved' });
};

import type { APIRoute } from 'astro';
import { back, json, requireClient, safeAdminPath } from '@/lib/admin';
import { STORAGE_BUCKET } from '@/lib/supabase';
import { isUuid, isValidImageKind } from '@/lib/validations';

export const prerender = false;

export const POST: APIRoute = async (context) => {
  const client = requireClient(context);
  const isJson = (context.request.headers.get('content-type') ?? '').includes('application/json');

  /* ── Registro tras la subida directa a Storage (JSON) ─────────────── */
  if (isJson) {
    const body = (await context.request.json().catch(() => null)) as Record<string, unknown> | null;
    if (!body || body._action !== 'register') return json({ error: 'Solicitud inválida.' }, 400);
    const { project_id, storage_path, width, height, kind } = body;

    if (!isUuid(project_id)) return json({ error: 'Proyecto inválido.' }, 400);
    if (
      typeof storage_path !== 'string' ||
      !storage_path.startsWith(`projects/${project_id}/`) ||
      !/^[\w\-/]+\.(webp|avif|jpe?g|png)$/i.test(storage_path) ||
      storage_path.includes('..')
    )
      return json({ error: 'Ruta de archivo inválida.' }, 400);
    if (!isValidImageKind(kind)) return json({ error: 'Tipo de imagen inválido.' }, 400);
    const w = Number(width);
    const h = Number(height);
    if (!Number.isInteger(w) || !Number.isInteger(h) || w <= 0 || h <= 0 || w > 10000 || h > 10000)
      return json({ error: 'Dimensiones inválidas.' }, 400);

    const { data: project } = await client
      .from('projects')
      .select('id,title,cover_image')
      .eq('id', project_id)
      .maybeSingle();
    if (!project) return json({ error: 'Proyecto no encontrado.' }, 404);

    // La URL pública se calcula en el servidor (no se confía en el cliente)
    const { data: pub } = client.storage.from(STORAGE_BUCKET).getPublicUrl(storage_path);

    const { data: last } = await client
      .from('project_images')
      .select('display_order')
      .eq('project_id', project_id)
      .order('display_order', { ascending: false })
      .limit(1)
      .maybeSingle();

    const { data: image, error } = await client
      .from('project_images')
      .insert({
        project_id,
        storage_path,
        image_url: pub.publicUrl,
        kind,
        width: w,
        height: h,
        alt_text: null,
        display_order: (last?.display_order ?? -1) + 1,
      })
      .select('id,image_url')
      .single();
    if (error) {
      console.error('[admin] Error registrando imagen', error);
      return json({ error: 'No se pudo registrar la imagen.' }, 500);
    }

    // La primera fotografía se usa como portada automáticamente
    if (!project.cover_image && kind !== 'plan') {
      await client
        .from('projects')
        .update({ cover_image: image.image_url, cover_width: w, cover_height: h, cover_alt: null })
        .eq('id', project_id);
    }
    return json({ ok: true, id: image.id });
  }

  /* ── Acciones de formulario ───────────────────────────────────────── */
  const form = await context.request.formData();
  const action = form.get('_action');
  const id = form.get('id');
  const returnTo = safeAdminPath(form.get('back'));
  if (!isUuid(id)) return back(context, returnTo, { error: 'not-found' });

  const { data: image } = await client.from('project_images').select('*').eq('id', id).maybeSingle();
  if (!image) return back(context, returnTo, { error: 'not-found' });

  switch (action) {
    case 'update': {
      const alt = String(form.get('alt_text') ?? '').trim().slice(0, 200) || null;
      const kind = form.get('kind');
      if (!isValidImageKind(kind)) return back(context, returnTo, { error: 'validation' });
      const { error } = await client.from('project_images').update({ alt_text: alt, kind }).eq('id', id);
      if (error) return back(context, returnTo, { error: 'server' });
      // Mantiene sincronizado el texto alternativo de la portada
      await client.from('projects').update({ cover_alt: alt }).eq('id', image.project_id).eq('cover_image', image.image_url);
      return back(context, returnTo, { ok: 'image-saved' });
    }

    case 'cover': {
      const { error } = await client
        .from('projects')
        .update({
          cover_image: image.image_url,
          cover_alt: image.alt_text,
          cover_width: image.width,
          cover_height: image.height,
        })
        .eq('id', image.project_id);
      if (error) return back(context, returnTo, { error: 'server' });
      return back(context, returnTo, { ok: 'cover-set' });
    }

    case 'move': {
      const direction = form.get('direction') === 'up' ? -1 : 1;
      const { data: siblings } = await client
        .from('project_images')
        .select('id,display_order')
        .eq('project_id', image.project_id)
        .order('display_order', { ascending: true })
        .order('created_at', { ascending: true });
      const ordered = (siblings ?? []).map((s) => s.id);
      const from = ordered.indexOf(image.id);
      const to = from + direction;
      if (from < 0 || to < 0 || to >= ordered.length) return back(context, returnTo);
      [ordered[from], ordered[to]] = [ordered[to], ordered[from]];
      const updates = ordered
        .map((imgId, index) => ({ imgId, index }))
        .filter(({ imgId, index }) => siblings!.find((s) => s.id === imgId)!.display_order !== index);
      const results = await Promise.all(
        updates.map(({ imgId, index }) => client.from('project_images').update({ display_order: index }).eq('id', imgId)),
      );
      if (results.some((r) => r.error)) return back(context, returnTo, { error: 'server' });
      return back(context, returnTo, { ok: 'reordered' });
    }

    case 'delete': {
      const { error } = await client.from('project_images').delete().eq('id', id);
      if (error) return back(context, returnTo, { error: 'server' });
      await client.storage.from(STORAGE_BUCKET).remove([image.storage_path]);
      return back(context, returnTo, { ok: 'image-deleted' });
    }
  }

  return back(context, returnTo, { error: 'server' });
};

import type { TypedClient } from './supabase';
import { validateProject, type FieldErrors, type ProjectInput } from './validations';
import { slugify } from './utils';

export interface SaveResult {
  ok: boolean;
  id?: string;
  values: ProjectInput;
  errors: FieldErrors;
  /** código de flash */
  code?: string;
}

/**
 * Crea o actualiza un proyecto a partir del formulario del panel.
 * Valida en el servidor, verifica slug único y requisitos de publicación.
 */
export async function saveProjectFromForm(client: TypedClient, form: FormData, id?: string): Promise<SaveResult> {
  if (!form.get('slug') && form.get('title')) form.set('slug', slugify(String(form.get('title'))));
  const { ok, data, errors } = validateProject(form);
  if (!ok) return { ok: false, values: data, errors, code: 'validation' };

  // Publicar requiere imagen de portada
  if (data.status === 'published') {
    if (!id) {
      data.status = 'draft';
    } else {
      const { data: current } = await client.from('projects').select('cover_image').eq('id', id).maybeSingle();
      if (!current?.cover_image) {
        return { ok: false, values: { ...data, status: 'draft' }, errors: {}, code: 'publish-requirements' };
      }
    }
  }

  const payload = { ...data };
  const query = id
    ? client.from('projects').update(payload).eq('id', id).select('id').single()
    : client.from('projects').insert(payload).select('id').single();
  const { data: row, error } = await query;

  if (error) {
    if (error.code === '23505') {
      return { ok: false, values: data, errors: { slug: 'Ya existe un proyecto con esta URL.' }, code: 'slug-taken' };
    }
    if (error.code === '23503') {
      return { ok: false, values: data, errors: { category: 'La categoría seleccionada no existe.' }, code: 'validation' };
    }
    console.error('[admin] Error guardando proyecto', error);
    return { ok: false, values: data, errors: {}, code: 'server' };
  }

  return { ok: true, id: row.id, values: data, errors: {} };
}

export function emptyProject(): ProjectInput {
  return {
    title: '',
    slug: '',
    summary: null,
    description: null,
    process: null,
    features: [],
    category: null,
    location: null,
    year: null,
    area: null,
    featured: false,
    status: 'draft',
    meta_title: null,
    meta_description: null,
  };
}

import type { APIContext } from 'astro';
import type { TypedClient } from './supabase';
import { STORAGE_BUCKET } from './supabase';

/** Redirige de vuelta con un mensaje (flash) en la URL. */
export function back(
  context: APIContext,
  path: string,
  flash: { ok?: string; error?: string; fields?: Record<string, string> } = {},
): Response {
  const url = new URL(path, context.url);
  if (flash.ok) url.searchParams.set('ok', flash.ok);
  if (flash.error) url.searchParams.set('error', flash.error);
  if (flash.fields && Object.keys(flash.fields).length)
    url.searchParams.set('fields', Object.keys(flash.fields).join(','));
  return context.redirect(`${url.pathname}${url.search}${url.hash}`, 303);
}

export function requireClient(context: APIContext): TypedClient {
  const client = context.locals.supabase;
  if (!client) throw new Error('Cliente de Supabase no disponible (middleware).');
  return client;
}

export function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'private, no-store' },
  });
}

/** Ruta segura para volver dentro del panel. */
export function safeAdminPath(value: FormDataEntryValue | null, fallback = '/admin/proyectos'): string {
  return typeof value === 'string' && /^\/admin(\/[\w\-/]*)?(\?[\w=&%-]*)?(#[\w-]+)?$/.test(value) ? value : fallback;
}

/** Elimina todos los archivos de un proyecto en Storage. */
export async function removeProjectFiles(client: TypedClient, projectId: string): Promise<void> {
  const prefix = `projects/${projectId}`;
  const { data } = await client.storage.from(STORAGE_BUCKET).list(prefix, { limit: 1000 });
  const paths = (data ?? []).map((f) => `${prefix}/${f.name}`);
  if (paths.length) await client.storage.from(STORAGE_BUCKET).remove(paths);
}

/** Mensajes legibles para los códigos de flash. */
export const flashMessages: Record<string, string> = {
  created: 'Proyecto creado. Ahora podés cargar sus fotografías.',
  saved: 'Cambios guardados.',
  published: 'Proyecto publicado. Ya está visible en la web.',
  unpublished: 'Proyecto despublicado. Ya no es visible en la web.',
  deleted: 'Proyecto eliminado.',
  'image-deleted': 'Imagen eliminada.',
  'image-saved': 'Imagen actualizada.',
  'cover-set': 'Portada actualizada.',
  reordered: 'Orden actualizado.',
  'category-saved': 'Categoría guardada.',
  'category-deleted': 'Categoría eliminada. Los proyectos asociados quedaron sin categoría.',
  'inquiry-updated': 'Consulta actualizada.',
  'inquiry-deleted': 'Consulta eliminada.',
  validation: 'Revisá los campos marcados.',
  'slug-taken': 'Ya existe un proyecto con esa URL (slug). Elegí otra.',
  'publish-requirements': 'Para publicar, el proyecto necesita una imagen de portada.',
  'not-found': 'No se encontró el elemento solicitado.',
  'category-in-use': 'No se pudo eliminar la categoría.',
  server: 'Ocurrió un error inesperado. Intentá nuevamente.',
  credentials: 'Email o contraseña incorrectos.',
  unauthorized: 'Este usuario no tiene permisos de administración.',
  session: 'Iniciá sesión para continuar.',
  config: 'Supabase no está configurado. Revisá las variables de entorno.',
  'logged-out': 'Sesión cerrada correctamente.',
};

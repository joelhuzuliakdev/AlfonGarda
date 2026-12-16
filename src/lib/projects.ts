import { getPublicClient, type TypedClient } from './supabase';
import type { CategoryRow, ProjectImageRow, ProjectRow } from './database.types';

export type ProjectCardData = Pick<
  ProjectRow,
  | 'id'
  | 'title'
  | 'slug'
  | 'summary'
  | 'category'
  | 'location'
  | 'year'
  | 'cover_image'
  | 'cover_alt'
  | 'cover_width'
  | 'cover_height'
  | 'featured'
  | 'published_at'
  | 'updated_at'
>;

export interface ProjectDetail extends ProjectRow {
  images: ProjectImageRow[];
}

const CARD_COLUMNS =
  'id,title,slug,summary,category,location,year,cover_image,cover_alt,cover_width,cover_height,featured,published_at,updated_at';

function logError(context: string, error: unknown) {
  console.error(`[projects] ${context}:`, error);
}

export async function getCategories(client: TypedClient | null = getPublicClient()): Promise<CategoryRow[]> {
  if (!client) return [];
  const { data, error } = await client
    .from('categories')
    .select('*')
    .order('display_order', { ascending: true })
    .order('name', { ascending: true });
  if (error) {
    logError('getCategories', error);
    return [];
  }
  return data ?? [];
}

export async function getPublishedProjects(options: { category?: string | null; limit?: number } = {}): Promise<ProjectCardData[]> {
  const client = getPublicClient();
  if (!client) return [];
  let query = client
    .from('projects')
    .select(CARD_COLUMNS)
    .eq('status', 'published')
    .order('featured', { ascending: false })
    .order('year', { ascending: false, nullsFirst: false })
    .order('published_at', { ascending: false });
  if (options.category) query = query.eq('category', options.category);
  if (options.limit) query = query.limit(options.limit);
  const { data, error } = await query;
  if (error) {
    logError('getPublishedProjects', error);
    return [];
  }
  return (data ?? []) as ProjectCardData[];
}

export async function getFeaturedProject(): Promise<ProjectCardData | null> {
  const client = getPublicClient();
  if (!client) return null;
  const { data, error } = await client
    .from('projects')
    .select(CARD_COLUMNS)
    .eq('status', 'published')
    .eq('featured', true)
    .not('cover_image', 'is', null)
    .order('published_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) {
    logError('getFeaturedProject', error);
    return null;
  }
  return (data as ProjectCardData | null) ?? null;
}

/** Proyecto con sus imágenes. Con el cliente público solo devuelve publicados. */
export async function getProjectBySlug(
  slug: string,
  client: TypedClient | null = getPublicClient(),
): Promise<ProjectDetail | null> {
  if (!client) return null;
  const { data, error } = await client
    .from('projects')
    .select('*, images:project_images(*)')
    .eq('slug', slug)
    .order('display_order', { referencedTable: 'project_images', ascending: true })
    .maybeSingle();
  if (error) {
    logError('getProjectBySlug', error);
    return null;
  }
  return (data as ProjectDetail | null) ?? null;
}

export async function getProjectById(id: string, client: TypedClient): Promise<ProjectDetail | null> {
  const { data, error } = await client
    .from('projects')
    .select('*, images:project_images(*)')
    .eq('id', id)
    .order('display_order', { referencedTable: 'project_images', ascending: true })
    .maybeSingle();
  if (error) {
    logError('getProjectById', error);
    return null;
  }
  return (data as ProjectDetail | null) ?? null;
}

export async function getRelatedProjects(project: ProjectRow, limit = 2): Promise<ProjectCardData[]> {
  const client = getPublicClient();
  if (!client) return [];
  let query = client
    .from('projects')
    .select(CARD_COLUMNS)
    .eq('status', 'published')
    .neq('id', project.id)
    .order('published_at', { ascending: false })
    .limit(limit);
  if (project.category) query = query.eq('category', project.category);
  const { data, error } = await query;
  if (error) {
    logError('getRelatedProjects', error);
    return [];
  }
  return (data ?? []) as ProjectCardData[];
}

/** Para el sitemap */
export async function getPublishedSlugs(): Promise<{ slug: string; updated_at: string }[]> {
  const client = getPublicClient();
  if (!client) return [];
  const { data, error } = await client
    .from('projects')
    .select('slug,updated_at')
    .eq('status', 'published')
    .order('published_at', { ascending: false });
  if (error) {
    logError('getPublishedSlugs', error);
    return [];
  }
  return data ?? [];
}

export function categoryName(categories: CategoryRow[], slug: string | null): string | null {
  if (!slug) return null;
  return categories.find((c) => c.slug === slug)?.name ?? null;
}

export const imageKindLabel: Record<ProjectImageRow['kind'], string> = {
  photo: 'Fotografía',
  render: 'Render',
  plan: 'Plano',
};

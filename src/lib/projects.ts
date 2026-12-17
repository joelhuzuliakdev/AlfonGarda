import { getPublicClient, type TypedClient } from './supabase';
import type { CategoryRow, ProjectImageRow, ProjectRow } from './database.types';
import { localProjects, type LocalProject } from '@/data/proyectos';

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

async function dbGetCategories(client: TypedClient | null): Promise<CategoryRow[]> {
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

async function dbGetPublishedProjects(): Promise<ProjectCardData[]> {
  const client = getPublicClient();
  if (!client) return [];
  const { data, error } = await client
    .from('projects')
    .select(CARD_COLUMNS)
    .eq('status', 'published')
    .order('featured', { ascending: false })
    .order('year', { ascending: false, nullsFirst: false })
    .order('published_at', { ascending: false });
  if (error) {
    logError('getPublishedProjects', error);
    return [];
  }
  return (data ?? []) as ProjectCardData[];
}

async function dbGetFeaturedProject(): Promise<ProjectCardData | null> {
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
async function dbGetProjectBySlug(slug: string, client: TypedClient | null): Promise<ProjectDetail | null> {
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

export function categoryName(categories: CategoryRow[], slug: string | null): string | null {
  if (!slug) return null;
  return categories.find((c) => c.slug === slug)?.name ?? null;
}

export const imageKindLabel: Record<ProjectImageRow['kind'], string> = {
  photo: 'Fotografía',
  render: 'Render',
  plan: 'Plano',
};

/* ════════════════════════════════════════════════════════════════════════
    Proyectos locales (src/data/proyectos.ts) + Supabase
   ════════════════════════════════════════════════════════════════════════ */

export const DEFAULT_CATEGORIES: CategoryRow[] = [
  ['residencial', 'Arquitectura residencial'],
  ['comercial', 'Arquitectura comercial'],
  ['interiores', 'Diseño de interiores'],
  ['remodelaciones', 'Remodelaciones'],
  ['ampliaciones', 'Ampliaciones'],
  ['otros', 'Otros proyectos'],
].map(([slug, name], i) => ({ slug, name, display_order: i + 1, created_at: '2026-01-01T00:00:00Z' }));

function localToDetail(p: LocalProject): ProjectDetail {
  const id = `local-${p.slug}`;
  const iso = new Date(`${p.date}T12:00:00Z`).toISOString();
  const cover = p.images[0];
  return {
    id,
    title: p.title,
    slug: p.slug,
    summary: p.summary,
    description: p.description,
    process: p.process,
    features: p.features,
    category: p.category,
    location: p.location,
    year: p.year,
    area: p.area,
    cover_image: cover?.src ?? null,
    cover_alt: cover?.alt ?? null,
    cover_width: cover?.width ?? null,
    cover_height: cover?.height ?? null,
    status: p.published ? 'published' : 'draft',
    featured: p.featured,
    meta_title: p.metaTitle ?? null,
    meta_description: p.metaDescription ?? null,
    published_at: iso,
    created_at: iso,
    updated_at: iso,
    images: p.images.map((img, i) => ({
      id: `${id}-${i}`,
      project_id: id,
      image_url: img.src,
      storage_path: img.src,
      alt_text: img.alt,
      kind: img.kind ?? 'photo',
      width: img.width ?? null,
      height: img.height ?? null,
      display_order: i,
      created_at: iso,
    })),
  };
}

const publishedLocal = (): ProjectDetail[] => localProjects.filter((p) => p.published).map(localToDetail);

function sortCards<T extends ProjectCardData>(list: T[]): T[] {
  return [...list].sort(
    (a, b) =>
      Number(b.featured) - Number(a.featured) ||
      (b.year ?? -Infinity) - (a.year ?? -Infinity) ||
      (b.published_at ?? '').localeCompare(a.published_at ?? ''),
  );
}

/** Une Supabase + locales (si coincide la URL, gana Supabase). */
async function allPublished(): Promise<ProjectCardData[]> {
  const db = await dbGetPublishedProjects();
  const slugs = new Set(db.map((p) => p.slug));
  return sortCards([...db, ...publishedLocal().filter((p) => !slugs.has(p.slug))]);
}

export async function getCategories(client: TypedClient | null = getPublicClient()): Promise<CategoryRow[]> {
  const db = await dbGetCategories(client);
  return db.length ? db : DEFAULT_CATEGORIES;
}

export async function getPublishedProjects(options: { category?: string | null; limit?: number } = {}): Promise<ProjectCardData[]> {
  let list = await allPublished();
  if (options.category) list = list.filter((p) => p.category === options.category);
  return options.limit ? list.slice(0, options.limit) : list;
}

export async function getFeaturedProject(): Promise<ProjectCardData | null> {
  const db = await dbGetFeaturedProject();
  if (db) return db;
  return publishedLocal().find((p) => p.featured && p.cover_image) ?? null;
}

/** Proyecto con sus imágenes. Primero Supabase, después los locales publicados. */
export async function getProjectBySlug(
  slug: string,
  client: TypedClient | null = getPublicClient(),
): Promise<ProjectDetail | null> {
  const db = await dbGetProjectBySlug(slug, client);
  if (db) return db;
  return publishedLocal().find((p) => p.slug === slug) ?? null;
}

export async function getRelatedProjects(project: ProjectRow, limit = 2): Promise<ProjectCardData[]> {
  const others = (await allPublished()).filter((p) => p.slug !== project.slug);
  const same = others.filter((p) => project.category && p.category === project.category);
  return [...same, ...others.filter((p) => !same.includes(p))].slice(0, limit);
}

/** Para el sitemap */
export async function getPublishedSlugs(): Promise<{ slug: string; updated_at: string }[]> {
  return (await allPublished()).map((p) => ({ slug: p.slug, updated_at: p.updated_at }));
}
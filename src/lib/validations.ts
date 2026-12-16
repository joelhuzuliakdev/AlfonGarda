/**
 * Validaciones compartidas entre formularios (frontend) y endpoints (servidor).
 * Sin dependencias externas.
 */
import { projectTypes } from '@/config/content';

export type FieldErrors = Record<string, string>;

export interface ValidationResult<T> {
  ok: boolean;
  data: T;
  errors: FieldErrors;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const SLUG_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;

function str(form: FormData, key: string, max: number): string {
  const v = form.get(key);
  return typeof v === 'string' ? v.trim().slice(0, max) : '';
}

/* ─── Formulario de contacto ─────────────────────────────────────────── */

export interface InquiryInput {
  name: string;
  email: string;
  phone: string;
  project_type: string;
  project_location: string;
  budget: string;
  message: string;
  source_page: string;
  project_slug: string;
}

export function validateInquiry(form: FormData): ValidationResult<InquiryInput> {
  const data: InquiryInput = {
    name: str(form, 'name', 120),
    email: str(form, 'email', 160).toLowerCase(),
    phone: str(form, 'phone', 40),
    project_type: str(form, 'project_type', 40),
    project_location: str(form, 'project_location', 120),
    budget: str(form, 'budget', 80),
    message: str(form, 'message', 4000),
    source_page: str(form, 'source_page', 200),
    project_slug: str(form, 'project_slug', 100),
  };
  const errors: FieldErrors = {};
  if (data.name.length < 2) errors.name = 'Ingresá tu nombre y apellido.';
  if (!EMAIL_RE.test(data.email)) errors.email = 'Ingresá un correo electrónico válido.';
  if (data.phone && !/^[+\d\s()-]{6,40}$/.test(data.phone))
    errors.phone = 'Ingresá un teléfono válido (solo números, espacios, + o -).';
  if (!(projectTypes as readonly string[]).includes(data.project_type))
    errors.project_type = 'Seleccioná el tipo de proyecto.';
  if (data.message.length < 10) errors.message = 'Contanos un poco más sobre tu consulta (mínimo 10 caracteres).';
  if (data.project_slug && !SLUG_RE.test(data.project_slug)) data.project_slug = '';
  return { ok: Object.keys(errors).length === 0, data, errors };
}

/* ─── Proyecto (panel) ───────────────────────────────────────────────── */

export interface ProjectInput {
  title: string;
  slug: string;
  summary: string | null;
  description: string | null;
  process: string | null;
  features: string[];
  category: string | null;
  location: string | null;
  year: number | null;
  area: number | null;
  featured: boolean;
  status: 'draft' | 'published';
  meta_title: string | null;
  meta_description: string | null;
}

const orNull = (v: string) => (v === '' ? null : v);

export function validateProject(form: FormData): ValidationResult<ProjectInput> {
  const errors: FieldErrors = {};
  const yearRaw = str(form, 'year', 4);
  const areaRaw = str(form, 'area', 14).replace(',', '.');
  const year = yearRaw ? Number(yearRaw) : null;
  const area = areaRaw ? Number(areaRaw) : null;
  const intent = str(form, 'intent', 20);

  const data: ProjectInput = {
    title: str(form, 'title', 140),
    slug: str(form, 'slug', 100).toLowerCase(),
    summary: orNull(str(form, 'summary', 320)),
    description: orNull(str(form, 'description', 8000)),
    process: orNull(str(form, 'process', 8000)),
    features: str(form, 'features', 4000)
      .split('\n')
      .map((l) => l.replace(/^[-•*]\s*/, '').trim())
      .filter(Boolean)
      .slice(0, 20)
      .map((l) => l.slice(0, 200)),
    category: orNull(str(form, 'category', 60)),
    location: orNull(str(form, 'location', 120)),
    year,
    area,
    featured: form.get('featured') === 'on',
    status: intent === 'publish' ? 'published' : intent === 'draft' ? 'draft' : str(form, 'status', 10) === 'published' ? 'published' : 'draft',
    meta_title: orNull(str(form, 'meta_title', 70)),
    meta_description: orNull(str(form, 'meta_description', 170)),
  };

  if (data.title.length < 2) errors.title = 'El nombre debe tener al menos 2 caracteres.';
  if (!SLUG_RE.test(data.slug))
    errors.slug = 'Usá solo minúsculas, números y guiones (ej: casa-del-lago).';
  if (year !== null && (!Number.isInteger(year) || year < 1950 || year > 2100))
    errors.year = 'Ingresá un año válido (ej: 2024).';
  if (area !== null && (!Number.isFinite(area) || area <= 0 || area > 99999999))
    errors.area = 'Ingresá una superficie válida en m² (ej: 180).';
  if (data.category && !SLUG_RE.test(data.category)) errors.category = 'Categoría inválida.';

  return { ok: Object.keys(errors).length === 0, data, errors };
}

/* ─── Imágenes ───────────────────────────────────────────────────────── */

export const IMAGE_RULES = {
  maxBytes: 10 * 1024 * 1024,
  acceptedTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif'],
  maxDimension: 2400,
  quality: 0.82,
} as const;

export function isValidImageKind(v: unknown): v is 'photo' | 'render' | 'plan' {
  return v === 'photo' || v === 'render' || v === 'plan';
}

export function isUuid(v: unknown): v is string {
  return typeof v === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
}

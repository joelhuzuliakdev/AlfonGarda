export function slugify(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/ñ/g, 'n')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 100)
    .replace(/-+$/g, '');
}

export function formatArea(area: number | null): string | null {
  if (area == null) return null;
  return `${new Intl.NumberFormat('es-AR', { maximumFractionDigits: 2 }).format(area)} m²`;
}

export function formatDate(iso: string | null, withTime = false): string {
  if (!iso) return '—';
  return new Intl.DateTimeFormat('es-AR', {
    dateStyle: 'medium',
    ...(withTime ? { timeStyle: 'short' } : {}),
    timeZone: 'America/Argentina/Cordoba',
  }).format(new Date(iso));
}

/** Caché en el CDN de Vercel: el contenido nuevo aparece en ~1 minuto sin redeploy. */
export const PUBLIC_CACHE = 'public, max-age=0, s-maxage=60, stale-while-revalidate=600';
export const NO_STORE = 'private, no-store';

export function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

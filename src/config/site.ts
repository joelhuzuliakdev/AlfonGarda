/**
 * ════════════════════════════════════════════════════════════════════════
 *  CONFIGURACIÓN CENTRAL DEL SITIO — ALFON GARDA
 * ════════════════════════════════════════════════════════════════════════
 *  Todos los datos de contacto, SEO y textos institucionales viven aquí.
 *  Los componentes leen SIEMPRE de este archivo: no dupliques datos.
 *
 *  Los datos de contacto pueden definirse aquí o mediante variables de
 *  entorno en Vercel (tienen prioridad las variables de entorno).
 *  Si un dato es `null`, el botón o enlace correspondiente NO se muestra:
 *  así nunca quedan enlaces sin destino ni datos inventados.
 * ════════════════════════════════════════════════════════════════════════
 */

const env = import.meta.env;
const clean = (v: string | undefined | null) => (v && v.trim() !== '' ? v.trim() : null);

export const site = {
  name: 'Alfonsina Garda',
  displayName: 'Arq. Alfonsina Garda',
  shortName: 'Alfon Garda',
  brand: 'ARQ. ALFONSINA GARDA',
  initials: 'AG',
  profession: 'Arquitecta',
  tagline: 'Arquitectura y diseño',
  url: (clean(env.PUBLIC_SITE_URL) ?? 'https://alfongarda.com.ar').replace(/\/$/, ''),
  language: 'es-AR',
  locale: 'es_AR',

  location: {
    city: 'Córdoba',
    region: 'Córdoba',
    country: 'Argentina',
    countryCode: 'AR',
    label: 'Córdoba, Argentina',
    areaServed: ['Provincia de Córdoba', 'Argentina'],
  },

  contact: {
    /** Formato internacional, solo dígitos (+54 9 3572 584117) */
    whatsapp: clean(env.PUBLIC_WHATSAPP_NUMBER) ?? '5493572584117',
    /** Usuario de Instagram sin "@" */
    instagram: clean(env.PUBLIC_INSTAGRAM_USER) ?? 'alfonsinag_studio',
    /** Correo profesional */
    email: clean(env.PUBLIC_CONTACT_EMAIL) ?? 'alfonsina.garda.arq@gmail.com',
    whatsappMessage:
      'Hola Alfon, estuve viendo tu página web y me gustaría realizar una consulta sobre un proyecto de arquitectura.',
    whatsappProjectMessage: (projectTitle: string) =>
      `Hola Alfon, estuve viendo el proyecto "${projectTitle}" en tu página web y me gustaría realizar una consulta.`,
  },

  /** Otros perfiles profesionales (LinkedIn, Behance, Houzz…). Solo URLs reales. */
  profiles: [] as { label: string; url: string }[],

  seo: {
    defaultTitle: 'Arq. Alfonsina Garda · Arquitecta en Córdoba, Argentina',
    titleTemplate: '%s · Arq. Alfonsina Garda',
    defaultDescription:
      'Arq. Alfonsina Garda, arquitecta en Córdoba, Argentina. Proyectos de arquitectura residencial, comercial, diseño de interiores, remodelaciones y ampliaciones.',
    ogImage: '/og-default.png',
    themeColor: '#F8F1EB',
  },

  analytics: {
    ga4Id: clean(env.PUBLIC_GA4_ID),
    searchConsoleVerification: clean(env.PUBLIC_GSC_VERIFICATION),
  },

  /** PDF del portfolio para descargar (p. ej. '/portfolio-alfonsina-garda.pdf' en /public). null = sin botón. */
  portfolioPdf: null as string | null,

  /** Portada: la imagen se usa si no hay un proyecto destacado publicado. */
  hero: {
    image: {
      src: '/images/portada.webp',
      alt: 'Proyecto de la Arq. Alfonsina Garda en Córdoba',
      width: 1600,
      height: 2000,
    } as null | { src: string; alt: string; width: number; height: number },
    title: 'Arquitectura que transforma ideas en espacios.',
    description:
      'Cada proyecto es una oportunidad para crear espacios que conecten funcionalidad, estética y personalidad.',
  },

  nav: [
    { label: 'Inicio', href: '/' },
    { label: 'Proyectos', href: '/proyectos' },
    { label: 'Sobre mí', href: '/sobre-mi' },
    { label: 'Servicios', href: '/servicios' },
    { label: 'Contacto', href: '/contacto' },
  ],
} as const;

/* ─── Enlaces derivados (no editar) ──────────────────────────────────── */

export function whatsappUrl(message: string = site.contact.whatsappMessage): string | null {
  if (!site.contact.whatsapp) return null;
  const number = site.contact.whatsapp.replace(/\D/g, '');
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

export const instagramUrl = site.contact.instagram
  ? `https://www.instagram.com/${site.contact.instagram.replace(/^@/, '')}/`
  : null;

export const emailUrl = site.contact.email ? `mailto:${site.contact.email}` : null;

export const sameAs: string[] = [instagramUrl, ...site.profiles.map((p) => p.url)].filter(
  (v): v is string => Boolean(v),
);

export function absoluteUrl(path = '/'): string {
  if (/^https?:\/\//.test(path)) return path;
  return `${site.url}${path.startsWith('/') ? '' : '/'}${path}`.replace(/(?<!:)\/+$/, '') || site.url;
}
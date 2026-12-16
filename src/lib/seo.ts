import { site, absoluteUrl, sameAs } from '@/config/site';
import type { ProjectRow, ProjectImageRow } from './database.types';

export interface Breadcrumb {
  name: string;
  path: string;
}

type JsonLd = Record<string, unknown>;

const PERSON_ID = `${site.url}/#person`;
const BUSINESS_ID = `${site.url}/#business`;
const WEBSITE_ID = `${site.url}/#website`;

export function truncate(text: string, max: number): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(' ') > 40 ? cut.lastIndexOf(' ') : cut.length).replace(/[,.;:\s]+$/, '')}…`;
}

export function formatTitle(title?: string | null): string {
  if (!title) return site.seo.defaultTitle;
  if (title.includes(site.name)) return title;
  return site.seo.titleTemplate.replace('%s', title);
}

function address(): JsonLd {
  return {
    '@type': 'PostalAddress',
    addressLocality: site.location.city,
    addressRegion: site.location.region,
    addressCountry: site.location.countryCode,
  };
}

export function personSchema(): JsonLd {
  return {
    '@type': 'Person',
    '@id': PERSON_ID,
    name: site.name,
    alternateName: [site.displayName, site.shortName],
    honorificPrefix: 'Arq.',
    alumniOf: {
      '@type': 'CollegeOrUniversity',
      name: 'Facultad de Arquitectura, Urbanismo y Diseño — Universidad Nacional de Córdoba',
    },
    jobTitle: site.profession,
    url: site.url,
    address: address(),
    worksFor: { '@id': BUSINESS_ID },
    ...(sameAs.length ? { sameAs } : {}),
    ...(site.contact.email ? { email: site.contact.email } : {}),
  };
}

export function businessSchema(): JsonLd {
  return {
    '@type': 'ProfessionalService',
    '@id': BUSINESS_ID,
    name: `${site.displayName} · ${site.tagline}`,
    description: site.seo.defaultDescription,
    url: site.url,
    image: absoluteUrl(site.seo.ogImage),
    logo: absoluteUrl('/favicon.svg'),
    address: address(),
    areaServed: site.location.areaServed.map((name) => ({ '@type': 'Place', name })),
    founder: { '@id': PERSON_ID },
    knowsAbout: [
      'Arquitectura residencial',
      'Arquitectura comercial',
      'Diseño de interiores',
      'Remodelaciones',
      'Ampliaciones',
    ],
    ...(site.contact.whatsapp ? { telephone: `+${site.contact.whatsapp.replace(/\D/g, '')}` } : {}),
    ...(site.contact.email ? { email: site.contact.email } : {}),
    ...(sameAs.length ? { sameAs } : {}),
  };
}

export function websiteSchema(): JsonLd {
  return {
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    name: site.brand,
    url: site.url,
    inLanguage: site.language,
    publisher: { '@id': PERSON_ID },
  };
}

export function webPageSchema(opts: {
  path: string;
  title: string;
  description: string;
  type?: 'WebPage' | 'AboutPage' | 'ContactPage' | 'CollectionPage';
}): JsonLd {
  const url = absoluteUrl(opts.path);
  return {
    '@type': opts.type ?? 'WebPage',
    '@id': `${url}#webpage`,
    url,
    name: opts.title,
    description: opts.description,
    inLanguage: site.language,
    isPartOf: { '@id': WEBSITE_ID },
    about: { '@id': BUSINESS_ID },
  };
}

export function breadcrumbSchema(items: Breadcrumb[]): JsonLd {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function projectSchema(
  project: ProjectRow,
  images: ProjectImageRow[],
  categoryName: string | null,
): JsonLd {
  const url = absoluteUrl(`/proyectos/${project.slug}`);
  const imageUrls = [project.cover_image, ...images.map((i) => i.image_url)].filter(
    (v, i, arr): v is string => Boolean(v) && arr.indexOf(v) === i,
  );
  return {
    '@type': 'CreativeWork',
    '@id': `${url}#project`,
    name: project.title,
    url,
    description: project.meta_description || project.summary || undefined,
    ...(imageUrls.length ? { image: imageUrls } : {}),
    ...(project.year ? { dateCreated: String(project.year) } : {}),
    ...(categoryName ? { genre: categoryName } : {}),
    ...(project.location ? { locationCreated: { '@type': 'Place', name: project.location } } : {}),
    creator: { '@id': PERSON_ID },
    inLanguage: site.language,
    datePublished: project.published_at ?? undefined,
    dateModified: project.updated_at,
  };
}

/** Une varios nodos en un único bloque @graph */
export function graph(nodes: JsonLd[]): string {
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': nodes }).replace(/</g, '\\u003c');
}

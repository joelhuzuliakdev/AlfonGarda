// @ts-check
import { defineConfig } from 'astro/config';
import vercel from '@astrojs/vercel';
import tailwindcss from '@tailwindcss/vite';

// Dominio público del sitio (usado en canonical, sitemap y Open Graph).
// Configurable con la variable de entorno PUBLIC_SITE_URL en Vercel.
const SITE_URL = process.env.PUBLIC_SITE_URL || 'https://alfongarda.com.ar';

export default defineConfig({
  site: SITE_URL,
  // Estático por defecto. Las páginas que leen Supabase declaran `prerender = false`
  // y se renderizan en el servidor (SSR) con caché en el CDN de Vercel.
  output: 'static',
  adapter: vercel({
    imageService: false,
  }),
  trailingSlash: 'never',
  redirects: {
    '/portfolio': '/proyectos',
    '/obras': '/proyectos',
    '/about': '/sobre-mi',
    '/contact': '/contacto',
    '/services': '/servicios',
  },
  security: { checkOrigin: true },
  prefetch: { prefetchAll: false, defaultStrategy: 'hover' },
  vite: {
    plugins: [tailwindcss()],
  },
});

# ALFON GARDA · Arquitectura y diseño

Sitio web profesional y portfolio administrable de **Alfon Garda**, arquitecta en Río Segundo, Córdoba, Argentina.

**Stack:** Astro 7 · Tailwind CSS 4 · TypeScript · Supabase (PostgreSQL, Auth, Storage, RLS) · Tabler Icons · Vercel.

---

## 1. Puesta en marcha local

```bash
npm install
cp .env.example .env     # completar las variables
npm run dev              # http://localhost:4321
```

Sin variables de Supabase el sitio público funciona igual (muestra estados vacíos elegantes) y el panel avisa que falta configuración.

| Comando | Acción |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run check` | Verificación de tipos (TypeScript + Astro) |
| `npm run build` | Verificación de tipos + build de producción |
| `npm run preview` | Previsualizar el build |

## 2. Configurar Supabase (una sola vez)

1. Crear un proyecto en [supabase.com](https://supabase.com) (región sugerida: São Paulo).
2. **SQL Editor** → ejecutar en orden los archivos de `supabase/migrations/`:
   `001_create_projects.sql`, `002_create_project_images.sql`, `003_configure_rls.sql`, `004_create_inquiries.sql`.
   (Son idempotentes: se pueden volver a ejecutar sin romper nada.)
3. **Authentication → Users → Add user**: crear el usuario de Alfon con email y contraseña (marcar "Auto confirm").
4. **SQL Editor** → darle permisos de administración:
   ```sql
   insert into public.admins (user_id)
   select id from auth.users where email = 'EMAIL_DE_ALFON'
   on conflict do nothing;
   ```
5. **Authentication → Providers → Email**: desactivar "Allow new users to sign up" (el registro público no es necesario).
6. **Project Settings → API**: copiar `URL`, `anon key` y `service_role key` a las variables de entorno.

Con la CLI de Supabase también se puede usar `supabase db push` (las migraciones están en la carpeta estándar).

## 3. Variables de entorno

Ver `.env.example`. Resumen:

| Variable | Obligatoria | Uso |
|---|---|---|
| `PUBLIC_SITE_URL` | Sí | Dominio final (canonical, sitemap, Open Graph) |
| `PUBLIC_SUPABASE_URL` / `PUBLIC_SUPABASE_ANON_KEY` | Sí | Lectura pública y panel (protegidos por RLS) |
| `SUPABASE_SERVICE_ROLE_KEY` | Sí, para el formulario | Solo servidor: registrar consultas |
| `PUBLIC_WHATSAPP_NUMBER`, `PUBLIC_INSTAGRAM_USER`, `PUBLIC_CONTACT_EMAIL` | Recomendadas | Botones de contacto (si faltan, no se muestran) |
| `RESEND_API_KEY`, `CONTACT_NOTIFY_TO`, `CONTACT_NOTIFY_FROM` | Opcional | Aviso por email de cada consulta |
| `IP_HASH_SALT` | Recomendada | Anonimiza IPs para el límite anti-spam |
| `PUBLIC_GA4_ID`, `PUBLIC_GSC_VERIFICATION` | Opcional | Google Analytics 4 y Search Console |

Los datos de contacto también pueden escribirse directamente en `src/config/site.ts`.

## 4. Despliegue (GitHub + Vercel)

1. Subir el repositorio a GitHub.
2. En Vercel: **Add New Project** → importar el repo (detecta Astro automáticamente).
3. Cargar las variables de entorno (Production y Preview) y desplegar.
4. **Domains**: agregar el dominio propio; HTTPS se configura solo.
5. Actualizar `PUBLIC_SITE_URL` con el dominio definitivo y redeployar.

Publicar contenido **no requiere redeploy**: las páginas con proyectos se renderizan en el servidor con caché en el CDN (`s-maxage=60`), así que un proyecto publicado desde el panel aparece en la web en ~1 minuto.

## 5. Uso del panel (`/admin`)

1. Ingresar en `/admin/login`.
2. **Nuevo proyecto** → completar nombre (la URL se genera sola), categoría, ubicación, año, superficie y textos.
3. **Guardar y cargar fotografías** → arrastrar o seleccionar imágenes (se convierten a WebP y se redimensionan a 2400 px en el navegador). Elegir tipo: fotografía, render o plano.
4. Completar el texto alternativo de cada imagen, ordenarlas y elegir la portada (la primera fotografía se asigna sola).
5. **Vista previa** → revisar cómo se verá.
6. **Guardar y publicar** → aparece en `/proyectos`, en el sitemap y con sus metadatos SEO.

Marcar **"Destacar en la portada"** usa la imagen principal del proyecto en el inicio.
Las consultas del formulario se ven en **Consultas**.

## 6. Contenido provisional

Todo lo que todavía no fue confirmado por la arquitecta se muestra con la marca visible **"Contenido provisional"**:

- `src/config/content.ts` → presentación, filosofía, enfoque, especialidades, formación, experiencia, servicios (`confirmed`) y proceso.
- `src/config/site.ts` → contacto, perfiles, zonas de trabajo.
- Foto profesional: guardar en `public/images/profile/` y completar `about.portrait`.

Para publicar un texto como definitivo, reemplazarlo y cambiar `provisional` a `false` (o `confirmed` a `true` en los servicios). Solo los servicios confirmados se declaran en los datos estructurados.

## 7. Artículos (estrategia de contenidos)

Crear archivos Markdown en `src/content/articulos/` siguiendo `_plantilla.md`. Se publican en `/articulos/<nombre-del-archivo>` y se agregan al sitemap automáticamente (requiere redeploy, ya que son estáticos).

## 8. SEO y Google

- Metadatos únicos, canonical, Open Graph y Twitter Cards en todas las páginas.
- JSON-LD: `WebSite`, `Person`, `ProfessionalService`, `WebPage`, `BreadcrumbList`, `CreativeWork` (proyectos), `ItemList`, `Article`.
- `sitemap.xml` dinámico (incluye proyectos publicados) y `robots.txt` (bloquea `/admin` y `/api`).
- **Search Console**: verificar con la variable `PUBLIC_GSC_VERIFICATION` (método etiqueta HTML) y enviar `https://DOMINIO/sitemap.xml`.
- **Analytics 4**: `PUBLIC_GA4_ID`. Eventos ya preparados: `whatsapp_click`, `email_click`, `instagram_click`, `project_inquiry_click`, `generate_lead`.
- **Google Business Profile**: crearlo con el mismo nombre, zona y datos de contacto que la web, y agregar su URL en `site.profiles`.

El posicionamiento depende también de la competencia, la antigüedad y autoridad del dominio, los contenidos y el trabajo SEO continuo; no se puede garantizar una posición.

## 9. Seguridad

- RLS en todas las tablas: el público solo lee proyectos publicados; escribir requiere estar en `public.admins`.
- Storage: lectura pública, escritura/borrado solo administradores; límite 10 MB y tipos de imagen permitidos.
- Middleware protege `/admin/*` y `/api/admin/*`; protección CSRF por origen (Astro `checkOrigin`).
- Formulario: validación en cliente y servidor, campo trampa, tiempo mínimo, límite por IP anonimizada (3 cada 10 min) y escritura solo vía función con `service_role`.
- Las imágenes de borradores son accesibles solo para quien conozca su URL (rutas con identificadores aleatorios).

## Estructura

```text
src/
├── components/        Componentes públicos (Header, Hero, ProjectCard, ContactForm, Lightbox…)
│   ├── admin/         Componentes del panel (ProjectForm, ImageManager…)
│   ├── seo/           SEO y Analytics
│   └── ui/            Icon (Tabler), Logo, Monogram, Breadcrumbs…
├── config/            site.ts (datos centrales) · content.ts (textos institucionales)
├── content/articulos/ Artículos en Markdown
├── layouts/           Layout.astro · AdminLayout.astro
├── lib/               supabase, projects, seo, validations, admin, notify…
├── pages/             Rutas públicas, /admin y /api
├── styles/global.css  Sistema de diseño (Tailwind 4 @theme)
└── middleware.ts      Protección del panel
supabase/migrations/   Esquema, RLS y Storage
docs/PLANIFICACION.md  Arquitectura, sistema de diseño e información pendiente
```

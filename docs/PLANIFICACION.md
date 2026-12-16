# Planificación técnica — ALFON GARDA

## 1. Análisis de requisitos

La plataforma cumple cuatro funciones: **portfolio**, **presentación personal**, **catálogo de proyectos** y **captación de clientes**. Prioridades: calidad visual → UX → portfolio administrable → SEO local → conversión → rendimiento/seguridad → código mantenible.

Restricciones clave respetadas:
- No se inventan datos personales, títulos, años de experiencia, teléfonos, direcciones, reseñas ni proyectos.
- Ningún botón queda sin destino: los canales sin configurar no se muestran.
- Ninguna funcionalidad es solo visual: formulario, panel, publicación e imágenes están conectados a Supabase.

## 2. Arquitectura técnica

```
Visitante ──► Vercel CDN ──► Astro (SSR, caché s-maxage=60) ──► Supabase (anon + RLS)
                       └──► Páginas estáticas (sobre mí, servicios, 404, artículos)

Alfon ──► /admin (SSR, sesión en cookies) ──► Supabase (sesión de usuario + RLS)
      └─► Navegador: convierte a WebP ──► Supabase Storage (subida directa, RLS)

Formulario ──► /api/contact (validación + anti-spam) ──► submit_inquiry() [service_role]
                                                     └──► Resend (aviso opcional por email)
```

- **Renderizado híbrido**: `output: 'static'` por defecto; las rutas que leen Supabase declaran `prerender = false`. El HTML llega completo al navegador → indexable sin depender de JavaScript.
- **Actualización sin redeploy**: caché en CDN de 60 s con `stale-while-revalidate`.
- **JavaScript mínimo**: sin React ni frameworks de UI. Scripts pequeños solo para menú móvil, aparición al scroll, lightbox, formulario y panel. Transiciones entre páginas con View Transitions nativas de CSS (cero JS).
- **Dependencias**: `astro`, `@astrojs/vercel`, `@supabase/supabase-js`, `@supabase/ssr`, `@tabler/icons` (SVG en línea, solo los usados), fuentes de Fontsource (autoalojadas).

## 3. Base de datos (Supabase)

| Tabla | Propósito |
|---|---|
| `categories` | Categorías administrables (slug PK, `on update cascade`) |
| `projects` | Proyectos: textos, ficha, portada (con dimensiones), estado, destacado, SEO |
| `project_images` | Fotografías, renders y planos con orden, alt y dimensiones |
| `inquiries` | Consultas del formulario |
| `admins` | Usuarios con permiso de escritura |

Campos agregados a la especificación original (todos opcionales): `summary` (descripción breve), `process`, `features[]`, `featured`, `cover_alt/width/height`, `published_at`, `kind`, `storage_path`, `width/height`.

Funciones y triggers: `is_admin()`, `set_updated_at`, `set_published_at`, limpieza de portada al borrar su imagen, `submit_inquiry()` con límite por IP.

Las políticas RLS fueron probadas contra PostgreSQL 16 simulando los roles `anon`, `authenticated` (admin y no admin) y `service_role`.

## 4. Sistema de diseño

**Paleta "Earthy & Tactile"** (definida por la arquitecta)
| Token | Color | Hex | Uso |
|---|---|---|---|
| ivory | Parchment | #F8F1EB | Fondo principal |
| warm | Linen | #F2E8DC | Superficies, secciones alternas |
| sand | Dust Grey | #D1C7BD | Líneas, fondos de imagen |
| stone / olive | Dusty Olive | #787763 | Acento: itálicas destacadas, filetes, bordes, números grandes, ilustración |
| graphite | Stone Brown | #57534A | Texto de lectura (6,9:1) |
| muted | Oliva profundo* | #5F5E4C | Texto secundario chico (5,9:1) |
| ink | Stone Brown profundo* | #33302A | Títulos y botones (11,8:1) |

\* Tonos derivados de la paleta, solo para garantizar legibilidad (contraste WCAG AA). Dusty Olive no se usa para texto chico porque no alcanza el contraste mínimo.

**Tipografía**: Cormorant Garamond (títulos, con itálicas como acento) + Manrope (textos y rótulos). Escala fluida con `clamp()`: display, headline, title, lead, eyebrow.

**Identidad**: logotipo tipográfico "ALFON GARDA" con tracking 0.34em; isotipo **AG** de trazo fino dentro de un cuadrado, con proporciones de planta (favicon y panel).

**Lenguaje visual**: rótulos editoriales numerados ("01 — Proyectos"), líneas finas, grillas asimétricas con desfase vertical, grandes márgenes, sin sombras ni gradientes, hover sutil (zoom 3,5 %, subrayado progresivo). Animaciones con `cubic-bezier(.22,.61,.36,1)`, desactivadas con `prefers-reduced-motion`.

## 5. Panel de administración

- Login con Supabase Auth (email + contraseña) → middleware verifica sesión **y** pertenencia a `admins`.
- Dashboard: totales, publicados, borradores, consultas nuevas, últimos proyectos, accesos rápidos.
- Proyectos: crear (paso 1: datos; paso 2: imágenes), editar, vista previa, publicar/despublicar, eliminar con confirmación (borra también los archivos).
- Imágenes: subida múltiple con arrastrar y soltar, conversión a WebP, tipo (foto/render/plano), alt, orden, portada, eliminación.
- Categorías y consultas (nueva/leída/archivada).
- Publicar exige portada; los formularios conservan lo cargado si hay errores de validación.

## 6. Información pendiente (a pedir a Alfon)

**Contacto y marca**
- [ ] Número de WhatsApp
- [ ] Usuario de Instagram
- [ ] Email profesional
- [ ] Dominio elegido (se usó `alfongarda.com.ar` como valor provisional)
- [ ] Otros perfiles (LinkedIn, Behance, Houzz…) y Google Business Profile
- [ ] Localidades donde efectivamente trabaja

**Sobre mí**
- [ ] Fotografía profesional (vertical, mín. 1600 px)
- [ ] Presentación personal, filosofía y enfoque en sus palabras
- [ ] Formación académica (título, institución, año)
- [ ] Matrícula profesional, si quiere mostrarla
- [ ] Experiencia profesional
- [ ] Especialidades

**Servicios y proceso**
- [ ] Lista definitiva de servicios ofrecidos
- [ ] Metodología real de trabajo

**Proyectos**
- [ ] Fotografías de obra en alta calidad, renders y planos
- [ ] Por proyecto: nombre, categoría, ubicación, año, superficie, descripción, proceso, características
- [ ] Autorización de clientes para publicar obras y ubicaciones

**Servicios externos**
- [ ] Cuenta de Supabase y Vercel (idealmente a nombre de Alfon)
- [ ] Cuenta de Resend + dominio verificado (para avisos por email)
- [ ] IDs de Google Analytics 4 y Search Console

/**
 * PROYECTOS CARGADOS DESDE EL CÓDIGO
 * Sirve para publicar proyectos sin Supabase. Cuando se conecte Supabase,
 * se siguen mostrando junto con los del panel /admin (si coincide la URL, gana el panel).
 *
 * CÓMO AGREGAR UN PROYECTO
 * 1. Fotos en: public/images/projects/<slug>/  (ej. public/images/projects/casa-jc/01.jpg)
 * 2. Copiá el bloque de un proyecto y completalo.
 * 3. En `images`, la PRIMERA foto es la portada. Rutas sin "public".
 * 4. Guardá, commit + push: Vercel publica solo.
 * Categorías válidas: residencial · comercial · interiores · remodelaciones · ampliaciones · otros
 */

export interface LocalProjectImage {
    src: string;
    alt: string;
    kind?: 'photo' | 'render' | 'plan';
    width?: number;
    height?: number;
    }

    export interface LocalProject {
    slug: string;
    title: string;
    category: string | null;
    location: string | null;
    year: number | null;
    area: number | null;
    summary: string | null;
    description: string | null;
    process: string | null;
    features: string[];
    images: LocalProjectImage[];
    featured: boolean;
    published: boolean;
    date: string;
    metaTitle?: string | null;
    metaDescription?: string | null;
    }

    export const localProjects: LocalProject[] = [
    {
        slug: 'casa-jc',
        title: 'Casa JC',
        category: 'residencial',
        location: 'Córdoba, Argentina',
        year: null,
        area: 201.5,
        summary:
        'Vivienda unifamiliar con estudios independientes, desarrollada sobre dos lotes comunicados.',
        description: `Proyecto de vivienda unifamiliar con estudios independientes, desarrollado sobre dos lotes comunicados. La propuesta articula los espacios residenciales y de trabajo mediante una organización funcional que responde a las necesidades de sus usuarios. Superficie cubierta: 201,50 m² vivienda + 56 m² estudios.`,
        process: null,
        features: ['Vivienda y estudios independientes', 'Desarrollada sobre dos lotes comunicados', 'Estudios de 56 m² cubiertos'],
        images: [
            { src: '/images/projects/casaJc/casaJc1.webp', alt: 'Casa JC, fachada principal', width: 1600, height: 1067 },
            { src: '/images/projects/casaJc/casaJc2.webp', alt: 'Casa JC, estudios', kind: 'photo' },
            { src: '/images/projects/casaJc/casaJc3.webp', alt: 'Casa JC, planta general', kind: 'photo' },
            { src: '/images/projects/casaJc/casaJc4.webp', alt: 'Casa JC, planta general', kind: 'photo' },
            { src: '/images/projects/casaJc/casaJc5.webp', alt: 'Casa JC, planta general', kind: 'photo' },
            { src: '/images/projects/casaJc/casaJc6.webp', alt: 'Casa JC, planta general', kind: 'photo' },
            { src: '/images/projects/casaJc/casaJc6.webp', alt: 'Casa JC, planta general', kind: 'plan' },
        ],
        featured: false,
        published: true,
        date: '2026-12-17',
    },
    {
        slug: 'moka',
        title: 'Moka',
        category: 'comercial',
        location: 'Córdoba, Argentina',
        year: null,
        area: null,
        summary:
        'Diseño y desarrollo integral de un espacio gastronómico, desde la propuesta arquitectónica hasta su materialización.',
        description: `Diseño y desarrollo integral de un espacio gastronómico, abordando la transformación del local desde la propuesta arquitectónica hasta su materialización.

        El proyecto incluyó la resolución espacial, selección de materiales, documentación técnica y conducción de obra, integrando estética, funcionalidad e identidad.`,
        process: null,
        features: [
        'Resolución espacial del local',
        'Selección de materiales',
        'Documentación técnica',
        'Conducción de obra',
        ],
        images: [
        { src: '/images/projects/moka/moka1.webp', alt: 'Moka, espacio gastronómico en Córdoba' },
        { src: '/images/projects/moka/moka2.webp', alt: 'Moka, interior del local' },
        { src: '/images/projects/moka/moka3.webp', alt: 'Moka, interior del local' },
        { src: '/images/projects/moka/moka4.webp', alt: 'Moka, detalle de materiales' },
        { src: '/images/projects/moka/moka5.webp', alt: 'Moka, interior del local' },
        { src: '/images/projects/moka/moka6.webp', alt: 'Moka, interior del local' },
        ],
        featured: false,
        published: true,
        date: '2026-12-17',
    },
    {
        slug: 'clinica-dental',
        title: 'Clínica Dental',
        category: 'interiores',
        location: 'Córdoba, Argentina',
        year: null,
        area: null,
        summary:
        'Arquitectura interior para un espacio de atención odontológica, con una estética cálida y contemporánea.',
        description: `Desarrollo de un proyecto de arquitectura interior destinado a la atención odontológica, abordando la organización funcional de los espacios, la selección de materiales y el diseño de mobiliario.

        La propuesta busca integrar los requerimientos específicos de la actividad con una estética cálida y contemporánea, priorizando el confort y la funcionalidad.`,
        process: null,
        features: [
        'Organización funcional de los espacios',
        'Selección de materiales',
        'Diseño de mobiliario',
        ],
        images: [
        { src: '/images/projects/clinicaDental/clinicaDental5.webp', alt: 'Clínica dental, sala de atención' },
        { src: '/images/projects/clinicaDental/clinicaDental2.webp', alt: 'Clínica dental, interior' },
        { src: '/images/projects/clinicaDental/clinicaDental3.webp', alt: 'Clínica dental, mobiliario a medida' },
        { src: '/images/projects/clinicaDental/clinicaDental4.webp', alt: 'Clínica dental, mobiliario a medida' },
        { src: '/images/projects/clinicaDental/clinicaDental1.webp', alt: 'Clínica dental, mobiliario a medida' },
        { src: '/images/projects/clinicaDental/clinicaDental6.webp', alt: 'Clínica dental, mobiliario a medida' },
        { src: '/images/projects/clinicaDental/clinicaDental7.webp', alt: 'Clínica dental, mobiliario a medida' },
        { src: '/images/projects/clinicaDental/clinicaDental8.webp', alt: 'Clínica dental, mobiliario a medida' },
        { src: '/images/projects/clinicaDental/clinicaDental9.webp', alt: 'Clínica dental, mobiliario a medida' },
        { src: '/images/projects/clinicaDental/clinicaDental10.webp', alt: 'Clínica dental, mobiliario a medida' },
        { src: '/images/projects/clinicaDental/plano1.webp', alt: 'Clínica dental, mobiliario a medida', kind: 'plan' },
        { src: '/images/projects/clinicaDental/plano2.webp', alt: 'Clínica dental, mobiliario a medida', kind: 'plan' },
        { src: '/images/projects/clinicaDental/plano3.webp', alt: 'Clínica dental, mobiliario a medida', kind: 'plan' },
        { src: '/images/projects/clinicaDental/plano4.webp', alt: 'Clínica dental, mobiliario a medida', kind: 'plan' },
        { src: '/images/projects/clinicaDental/plano5.webp', alt: 'Clínica dental, mobiliario a medida', kind: 'plan' },
        { src: '/images/projects/clinicaDental/plano6.webp', alt: 'Clínica dental, mobiliario a medida', kind: 'plan' },
        { src: '/images/projects/clinicaDental/plano7.webp', alt: 'Clínica dental, mobiliario a medida', kind: 'plan' },
        { src: '/images/projects/clinicaDental/plano8.webp', alt: 'Clínica dental, mobiliario a medida', kind: 'plan' },
        { src: '/images/projects/clinicaDental/plano9.webp', alt: 'Clínica dental, mobiliario a medida', kind: 'plan' },
        { src: '/images/projects/clinicaDental/plano10.webp', alt: 'Clínica dental, mobiliario a medida', kind: 'plan' },
        { src: '/images/projects/clinicaDental/plano11.webp', alt: 'Clínica dental, mobiliario a medida', kind: 'plan' },
        { src: '/images/projects/clinicaDental/plano12.webp', alt: 'Clínica dental, mobiliario a medida', kind: 'plan' },
        { src: '/images/projects/clinicaDental/plano13.webp', alt: 'Clínica dental, mobiliario a medida', kind: 'plan' },
        ],
        featured: false,
        published: true,
        date: '2026-12-17',
    },
    {
        slug: 'departamentos-gt',
        title: 'Departamentos GT',
        category: 'remodelaciones',
        location: 'Río Segundo, Córdoba',
        year: null,
        area: null,
        summary:
        'Intervención sobre una vivienda existente para crear dos unidades habitacionales independientes.',
        description: `Intervención sobre una vivienda existente en Río Segundo, cuyo estado de deterioro planteaba el desafío de reorganizar y optimizar sus espacios para generar dos unidades habitacionales independientes de dimensiones reducidas.

    La propuesta aborda la subdivisión funcional de la propiedad, buscando aprovechar la estructura existente y adaptar los ambientes a las nuevas necesidades de uso, priorizando la funcionalidad y el aprovechamiento de la superficie disponible.`,
        process: null,
        features: [
        'Dos unidades habitacionales independientes',
        'Aprovechamiento de la estructura existente',
        'Optimización de la superficie disponible',
        ],
        images: [
        { src: '/images/projects/departamentosGt/DepartamentoGtDespues.webp', alt: 'Departamentos GT, vista general' },
        { src: '/images/projects/departamentosGt/DepartamentoGtAntes.webp', alt: 'Departamentos GT, interior' },
        { src: '/images/projects/departamentosGt/DepartamentoGtMaqueta.webp', alt: 'Departamentos GT, interior', kind: 'plan' },
        { src: '/images/projects/departamentosGt/DepartamentoGtMaqueta2.webp', alt: 'Departamentos GT, interior', kind: 'plan' },
        ],
        featured: false,
        published: true,
        date: '2026-12-17',
    },
];
/**
 * ════════════════════════════════════════════════════════════════════════
 *  CONTENIDOS INSTITUCIONALES
 * ════════════════════════════════════════════════════════════════════════
 *  Todo lo marcado con `provisional: true` es contenido de ejemplo que
 *  se muestra con una marca visible "Contenido provisional" hasta que
 *  Alfon confirme la información real. Para publicarlo como definitivo:
 *  reemplazá el texto y cambiá `provisional` a `false`.
 *
 *  IMPORTANTE: no se inventan títulos, formación, años de experiencia,
 *  certificaciones ni servicios.
 * ════════════════════════════════════════════════════════════════════════
 */

export const about = {
  portrait: {
    src: '/images/profile/alfon-garda-arquitecta.webp',
    alt: 'Arq. Alfonsina Garda, arquitecta en Córdoba, Argentina',
    width: 1200,
    height: 1500,
  } as null | { src: string; alt: string; width: number; height: number },
  /** Texto de "Sobre mí" (confirmado por la arquitecta). */
  paragraphs: [
    'Soy arquitecta egresada de la Facultad de Arquitectura, Urbanismo y Diseño de la Universidad Nacional de Córdoba (FAUD UNC).',
    'Entiendo la arquitectura como un proceso creativo y sensible, en el que cada proyecto construye su propia identidad a través del diseño, la materialidad y la relación entre los espacios.',
    'Cuento con experiencia en proyectos de vivienda y espacios comerciales, participando en distintas etapas del proceso arquitectónico: desde el desarrollo de la idea y la documentación técnica hasta la conducción de obra.',
    'Me considero una persona creativa, práctica y resolutiva, comprometida con cada desafío y motivada por seguir explorando nuevas formas de proyectar y habitar.',
  ],
  /** Especialidades confirmadas. */
  specialties: [
    'Diseño arquitectónico',
    'Diseño de interiores',
    'Arquitectura residencial',
    'Arquitectura comercial',
    'Remodelaciones y refuncionalización',
    'Anteproyectos arquitectónicos',
    'Proyecto y documentación técnica',
    'Dirección y conducción de obra',
    'Desarrollo de legajos técnicos',
    'Representación arquitectónica y visualización 3D',
  ],
};

export type IconName =
  | 'compass'
  | 'home'
  | 'building-store'
  | 'armchair'
  | 'hammer'
  | 'helmet'
  | 'message-circle'
  | 'cube'
  | 'file-text';

export interface Service {
  slug: string;
  title: string;
  description: string;
  icon: IconName;
  /** `false` = servicio de ejemplo aún no confirmado por la arquitecta. */
  confirmed: boolean;
}

export const services: Service[] = [
  { slug: 'proyecto-arquitectonico', title: 'Proyecto arquitectónico', icon: 'compass', confirmed: true,
    description: 'Del anteproyecto al proyecto definitivo: ideas, diseño y documentación técnica para construir con claridad y precisión.' },
  { slug: 'arquitectura-residencial', title: 'Arquitectura residencial', icon: 'home', confirmed: true,
    description: 'Viviendas pensadas a medida de quienes las habitan, su forma de vivir, el terreno y el entorno.' },
  { slug: 'arquitectura-comercial', title: 'Arquitectura comercial', icon: 'building-store', confirmed: true,
    description: 'Locales y espacios de trabajo que comunican la identidad de cada marca y funcionan de verdad.' },
  { slug: 'diseno-de-interiores', title: 'Diseño de interiores', icon: 'armchair', confirmed: true,
    description: 'Materiales, iluminación, mobiliario y detalles que dan carácter y calidez a cada ambiente.' },
  { slug: 'remodelaciones-y-refuncionalizacion', title: 'Remodelaciones y refuncionalización', icon: 'hammer', confirmed: true,
    description: 'Nuevas posibilidades para espacios existentes: reorganizar, actualizar y darles un nuevo uso con criterio.' },
  { slug: 'direccion-de-obra', title: 'Dirección y conducción de obra', icon: 'helmet', confirmed: true,
    description: 'Acompañamiento durante la construcción para que lo proyectado se materialice con calidad.' },
  { slug: 'documentacion-tecnica', title: 'Documentación y legajos técnicos', icon: 'file-text', confirmed: true,
    description: 'Planos, detalles y legajos técnicos completos para presentaciones, trámites y ejecución de obra.' },
  { slug: 'visualizacion-3d', title: 'Visualización 3D', icon: 'cube', confirmed: true,
    description: 'Representación arquitectónica y renders para anticipar cómo se verá y se vivirá cada espacio.' },
];

export const process = {
  provisional: true,
  steps: [
    {
      title: 'Primer contacto y asesoramiento',
      text: 'Conversamos sobre tus necesidades, expectativas, tiempos y presupuesto para definir el punto de partida.',
    },
    {
      title: 'Relevamiento y análisis',
      text: 'Estudio del terreno o del espacio existente, normativa aplicable y condicionantes del proyecto.',
    },
    {
      title: 'Desarrollo de la propuesta',
      text: 'Primeras ideas, esquemas y alternativas para encontrar juntos la mejor respuesta.',
    },
    {
      title: 'Diseño y documentación',
      text: 'Proyecto definitivo, planos, detalles y la documentación necesaria para construir.',
    },
    {
      title: 'Seguimiento del proyecto',
      text: 'Acompañamiento durante la ejecución para cuidar cada decisión hasta el final.',
    },
  ],
};

export const projectTypes = [
  'Vivienda nueva',
  'Remodelación',
  'Ampliación',
  'Diseño comercial',
  'Diseño de interiores',
  'Otro',
] as const;


/**
 * Sección visual con fondo de maqueta (inicio).
 * `image`: si Alfonsina tiene una foto real de una maqueta, se usa en lugar
 * del dibujo (guardarla en /public/images/ y completar los datos).
 */
export const modelBanner = {
  eyebrow: 'Del boceto a la obra',
  title: 'Cada espacio empieza como una idea.',
  text: 'Antes de construirse, cada proyecto se piensa en volumen, luz y materia: una maqueta, un plano, una decisión a la vez.',
  cta: { label: 'Ver proyectos', href: '/proyectos' },
  image: null as null | { src: string; alt: string; width: number; height: number },
};
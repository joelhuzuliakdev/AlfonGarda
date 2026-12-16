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

export interface ProvisionalText {
  text: string;
  provisional: boolean;
}

export const about = {
  portrait: null as null | { src: string; alt: string; width: number; height: number },
  intro: {
    provisional: true,
    text: 'Soy Alfon Garda, arquitecta en Río Segundo, Córdoba. Acompaño a personas, familias y empresas a transformar sus ideas en espacios pensados para habitarse.',
  } satisfies ProvisionalText,
  philosophy: {
    provisional: true,
    text: 'Entiendo la arquitectura como una conversación entre quienes habitan, el lugar y la luz. Cada decisión de proyecto busca equilibrio entre funcionalidad, estética y la personalidad de cada cliente.',
  } satisfies ProvisionalText,
  approach: {
    provisional: true,
    text: 'Trabajo con procesos claros, escucha atenta y un seguimiento cercano en cada etapa, desde la primera idea hasta el espacio terminado.',
  } satisfies ProvisionalText,
  /** Formación académica: completar con datos reales. */
  education: [] as { title: string; institution: string; year?: string }[],
  /** Experiencia profesional: completar con datos reales. */
  experience: [] as { role: string; place: string; period?: string }[],
  /** Especialidades confirmadas. */
  specialties: {
    provisional: true,
    items: ['Arquitectura residencial', 'Diseño de interiores', 'Remodelaciones y ampliaciones'],
  },
};

export type IconName =
  | 'compass'
  | 'home'
  | 'building-store'
  | 'armchair'
  | 'hammer'
  | 'helmet'
  | 'message-circle';

export interface Service {
  slug: string;
  title: string;
  description: string;
  icon: IconName;
  /** `false` = servicio de ejemplo aún no confirmado por la arquitecta. */
  confirmed: boolean;
}

export const services: Service[] = [
  {
    slug: 'proyecto-arquitectonico',
    title: 'Proyecto arquitectónico',
    description:
      'Desarrollo integral de la idea: anteproyecto, proyecto y documentación para construir con claridad y precisión.',
    icon: 'compass',
    confirmed: false,
  },
  {
    slug: 'arquitectura-residencial',
    title: 'Arquitectura residencial',
    description:
      'Viviendas pensadas a medida de quienes las habitan, su forma de vivir, el terreno y el entorno.',
    icon: 'home',
    confirmed: false,
  },
  {
    slug: 'arquitectura-comercial',
    title: 'Arquitectura comercial',
    description:
      'Locales, oficinas y espacios de trabajo que comunican la identidad de cada marca y funcionan de verdad.',
    icon: 'building-store',
    confirmed: false,
  },
  {
    slug: 'diseno-de-interiores',
    title: 'Diseño de interiores',
    description:
      'Materiales, iluminación, mobiliario y detalles que dan carácter y calidez a cada ambiente.',
    icon: 'armchair',
    confirmed: false,
  },
  {
    slug: 'remodelaciones-y-ampliaciones',
    title: 'Remodelaciones y ampliaciones',
    description:
      'Nuevas posibilidades para espacios existentes: reorganizar, ampliar y actualizar con criterio.',
    icon: 'hammer',
    confirmed: false,
  },
  {
    slug: 'direccion-de-obra',
    title: 'Dirección y seguimiento de obra',
    description:
      'Acompañamiento durante la construcción para que lo proyectado se materialice con calidad.',
    icon: 'helmet',
    confirmed: false,
  },
  {
    slug: 'asesoramiento',
    title: 'Asesoramiento arquitectónico',
    description:
      'Orientación profesional para tomar buenas decisiones antes de comprar, construir o reformar.',
    icon: 'message-circle',
    confirmed: false,
  },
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


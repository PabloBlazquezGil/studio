import type { Lang } from '@/i18n/routes';

/**
 * Página oculta /surf (y /en/surf): galería solo con el material de surf, pensada para enviar
 * a campamentos y escuelas de surf. No sale en el menú, el pie, el sitemap ni llms.txt, y lleva `noindex`.
 *
 * Las fotos son las mismas de los proyectos de surf (data.ts). Para la cuadrícula se usan copias de 1024 px
 * en public/media/surf/ (unos 90 KB cada una); el visor y la portada en pantallas grandes cargan el original.
 * Para añadir una foto: súbela a archivos.thundershoot.com, crea su copia de 1024 px en public/media/surf/
 * con el mismo nombre terminado en -1024.avif y añádela a `surfPhotos` con su tamaño real.
 */
const WP = 'https://archivos.thundershoot.com';

export type Beach = 'furnas' | 'lanzada' | 'malpica';

export const beaches: Record<Beach, { name: string; project: string }> = {
  furnas: { name: 'Furnas', project: 'surf-playa-de-furnas' },
  lanzada: { name: 'La Lanzada', project: 'surf-la-lanzada' },
  malpica: { name: 'Malpica', project: 'surf-en-malpica' },
};

export interface SurfPhoto {
  /** Ruta del original en archivos.thundershoot.com. */
  file: string;
  beach: Beach;
  width: number;
  height: number;
}

/** Orden de la galería: alterna playas y formatos para que la cuadrícula tenga ritmo. */
export const surfPhotos: SurfPhoto[] = [
  { file: '/2026/05/PBG01744-2.avif', beach: 'furnas', width: 2560, height: 1751 },
  { file: '/2026/05/La-Lanzada-3-2.avif', beach: 'lanzada', width: 1882, height: 2560 },
  { file: '/2026/02/PBG07002_2048px.avif', beach: 'malpica', width: 2048, height: 889 },
  { file: '/2026/05/PBG01768.avif', beach: 'furnas', width: 2560, height: 1429 },
  { file: '/2026/05/La-Lanzada-11-2.avif', beach: 'lanzada', width: 2560, height: 1707 },
  { file: '/2026/02/PBG07176_2048px.avif', beach: 'malpica', width: 2048, height: 1280 },
  { file: '/2026/05/PBG01699.avif', beach: 'furnas', width: 2560, height: 1097 },
  { file: '/2026/05/La-Lanzada-10-2.avif', beach: 'lanzada', width: 1707, height: 2560 },
  { file: '/2026/02/PBG06897_2048px-2.avif', beach: 'malpica', width: 2048, height: 848 },
  { file: '/2026/05/PBG01738.avif', beach: 'furnas', width: 2560, height: 1317 },
  { file: '/2026/05/La-Lanzada-14-2.avif', beach: 'lanzada', width: 2560, height: 1707 },
  { file: '/2026/02/PBG07245_2048px.avif', beach: 'malpica', width: 2048, height: 1518 },
  { file: '/2026/05/PBG01758.avif', beach: 'furnas', width: 2560, height: 1128 },
  { file: '/2026/02/PBG06887_2048px.avif', beach: 'malpica', width: 2048, height: 889 },
  { file: '/2026/05/PBG01742.avif', beach: 'furnas', width: 2560, height: 1219 },
  { file: '/2026/05/PBG01778.avif', beach: 'furnas', width: 2560, height: 1367 },
  { file: '/2026/02/PBG07096_2048px.avif', beach: 'malpica', width: 2048, height: 717 },
  { file: '/2026/05/PBG01773.avif', beach: 'furnas', width: 2560, height: 1429 },
  { file: '/2026/05/PBG01716.avif', beach: 'furnas', width: 2560, height: 1097 },
];

export const surfOriginal = (photo: SurfPhoto) => `${WP}${photo.file}`;
export const surfThumb = (photo: SurfPhoto) =>
  `/media/surf/${photo.file.split('/').pop()!.replace(/\.avif$/, '-1024.avif')}`;
/** `srcset` con la copia de 1024 px y el original. */
export const surfSrcset = (photo: SurfPhoto) => `${surfThumb(photo)} 1024w, ${surfOriginal(photo)} ${photo.width}w`;

const byFile = (file: string) => surfPhotos.find((p) => p.file.endsWith(file))!;

/**
 * Portada. Las fotos se ven siempre enteras (sin recortes): en pantallas anchas, horizontales de formato
 * parecido al de la pantalla; en el móvil, las verticales. El hueco que pueda sobrar se rellena con
 * la misma foto desenfocada.
 */
export const surfHeroWide = [
  byFile('PBG01744-2.avif'),
  byFile('PBG07176_2048px.avif'),
  byFile('La-Lanzada-14-2.avif'),
  byFile('PBG01768.avif'),
];
export const surfHeroTall = [byFile('La-Lanzada-10-2.avif'), byFile('La-Lanzada-3-2.avif')];

/** Fotos de las tarjetas de «Qué hago en tu campamento», en el mismo orden que `offer.items`. */
export const surfOfferPhotos = [
  byFile('PBG07176_2048px.avif'),
  byFile('La-Lanzada-11-2.avif'),
  byFile('PBG01744-2.avif'),
  byFile('PBG07245_2048px.avif'),
];

const es = {
  title: 'Fotógrafo y filmmaker para campamentos de surf',
  description:
    'Foto y vídeo para campamentos y escuelas de surf en Galicia: fotos de cada sesión, vídeo resumen del turno y contenido para redes.',
  ogAlt: 'Surfista entre la espuma de una ola turquesa en la playa de Furnas',
  hero: {
    eyebrow: 'Pablo Blázquez Gil · Foto y vídeo en Galicia',
    heading: ['Foto y vídeo', 'para *campamentos de surf*'],
    lead: 'Que cada alumno se lleve su ola. Fotografío y grabo las sesiones de tu campamento y te entrego fotos y vídeos editados para los surfistas, tu web y tus redes.',
    gallery: 'Ver galería',
    contact: 'Hablemos de tu campamento',
    slideLabel: (n: number, total: number) => `Foto ${n} de ${total}`,
  },
  intro: {
    heading: ['Lo que pasa en el agua', 'dura segundos.', '*Las fotos se quedan.*'],
    facts: [
      { title: 'Toda Galicia', text: 'Voy a tu playa. El desplazamiento va incluido en el presupuesto.' },
      { title: 'Foto y vídeo', text: 'Una sola persona para las fotos de las sesiones y el vídeo del campamento.' },
      { title: 'Entrega editada', text: 'Fotos y vídeos ya editados, listos para compartir con los alumnos y publicar.' },
    ],
  },
  gallery: {
    eyebrow: 'Sesiones en Furnas, La Lanzada y Malpica',
    heading: ['Galería *surf*'],
    all: 'Todas',
    filterLabel: 'Filtrar por playa',
    open: (n: number, beach: string) => `Ver foto ${n} de surf en ${beach} a pantalla completa`,
    alt: (beach: string) => `Surfista en una ola en ${beach}, Galicia`,
    dialog: 'Visor de fotos de surf',
    close: 'Cerrar',
    prev: 'Foto anterior',
    next: 'Foto siguiente',
  },
  offer: {
    eyebrow: 'Qué hago en tu campamento',
    heading: ['Todo lo que tu campamento', 'necesita *contar*'],
    items: [
      {
        title: 'Fotos de cada sesión',
        text: 'Cada alumno en el agua, con su mejor ola. El recuerdo que se llevan a casa y que comparten con su familia.',
      },
      {
        title: 'Vídeo resumen del turno',
        text: 'Un vídeo con música para cerrar cada semana o turno, y para enseñar el campamento en la próxima campaña.',
      },
      {
        title: 'Reels y contenido para redes',
        text: 'Piezas verticales listas para Instagram y TikTok, para que tus redes se muevan durante toda la temporada.',
      },
      {
        title: 'Ambiente del campamento',
        text: 'El campamento fuera del agua: clases en la arena, monitores, el grupo y los momentos entre sesiones.',
      },
    ],
  },
  steps: {
    eyebrow: 'Cómo trabajamos',
    items: [
      { title: 'Me cuentas', text: 'Playa, fechas, turnos y qué necesitas: fotos, vídeo, redes o todo.' },
      { title: 'Voy a la playa', text: 'Fotografío y grabo las sesiones y el día a día del campamento.' },
      { title: 'Te lo entrego editado', text: 'Fotos y vídeos editados, listos para los alumnos, tu web y tus redes.' },
    ],
  },
  cta: {
    eyebrow: 'Temporada de surf',
    heading: ['¿Hablamos de', 'tu *campamento*?'],
    text: 'Cuéntame playa, fechas y número de turnos y te preparo un presupuesto a medida, sin compromiso.',
    button: 'Escríbeme',
    copy: 'Copiar email',
    copied: 'Email copiado',
    portfolio: 'Ver todo mi portfolio',
    subject: 'Campamento de surf: foto y vídeo',
    body: 'Hola Pablo,\n\nTe escribo desde (nombre del campamento o escuela).\n\nPlaya:\nFechas y turnos:\nQué necesitamos (fotos, vídeo, redes):\n\nGracias.',
  },
};

const en: typeof es = {
  title: 'Surf camp photographer and filmmaker',
  description:
    'Photo and video for surf camps and surf schools in Galicia, Spain: photos of every session, a highlight video for each week and content for social media.',
  ogAlt: 'Surfer bursting through the spray of a turquoise wave at Furnas beach',
  hero: {
    eyebrow: 'Pablo Blázquez Gil · Photo and video in Galicia',
    heading: ['Photo and video', 'for *surf camps*'],
    lead: 'Every student takes their wave home. I photograph and film your camp’s sessions and deliver edited photos and videos for your surfers, your website and your socials.',
    gallery: 'See the gallery',
    contact: 'Let’s talk about your camp',
    slideLabel: (n: number, total: number) => `Photo ${n} of ${total}`,
  },
  intro: {
    heading: ['What happens in the water', 'lasts seconds.', '*The photos stay.*'],
    facts: [
      { title: 'All of Galicia', text: 'I come to your beach. Travel is included in the quote.' },
      { title: 'Photo and video', text: 'One person for the session photos and the camp video.' },
      { title: 'Edited delivery', text: 'Photos and videos already edited, ready to share with students and post.' },
    ],
  },
  gallery: {
    eyebrow: 'Sessions at Furnas, La Lanzada and Malpica',
    heading: ['Surf *gallery*'],
    all: 'All',
    filterLabel: 'Filter by beach',
    open: (n: number, beach: string) => `View surf photo ${n} at ${beach} full screen`,
    alt: (beach: string) => `Surfer riding a wave at ${beach}, Galicia`,
    dialog: 'Surf photo viewer',
    close: 'Close',
    prev: 'Previous photo',
    next: 'Next photo',
  },
  offer: {
    eyebrow: 'What I do at your camp',
    heading: ['Everything your camp', 'needs to *show*'],
    items: [
      {
        title: 'Photos of every session',
        text: 'Every student in the water, on their best wave. The memory they take home and share with their family.',
      },
      {
        title: 'Weekly highlight video',
        text: 'A video with music to close each week or session, and to show off the camp in next year’s campaign.',
      },
      {
        title: 'Reels and social content',
        text: 'Vertical pieces ready for Instagram and TikTok, so your socials keep moving all season long.',
      },
      {
        title: 'Camp life',
        text: 'The camp out of the water: lessons on the sand, coaches, the group and the moments between sessions.',
      },
    ],
  },
  steps: {
    eyebrow: 'How we work',
    items: [
      { title: 'Tell me about it', text: 'Beach, dates, sessions and what you need: photos, video, socials or all of it.' },
      { title: 'I come to the beach', text: 'I photograph and film the sessions and everyday camp life.' },
      { title: 'You get it edited', text: 'Edited photos and videos, ready for your students, website and socials.' },
    ],
  },
  cta: {
    eyebrow: 'Surf season',
    heading: ['Shall we talk about', 'your *camp*?'],
    text: 'Tell me the beach, dates and number of sessions and I’ll put together a tailored quote, no strings attached.',
    button: 'Email me',
    copy: 'Copy email',
    copied: 'Email copied',
    portfolio: 'See my full portfolio',
    subject: 'Surf camp: photo and video',
    body: 'Hi Pablo,\n\nI’m writing from (camp or school name).\n\nBeach:\nDates and sessions:\nWhat we need (photos, video, socials):\n\nThanks.',
  },
};

export const surfCopy: Record<Lang, typeof es> = { es, en };

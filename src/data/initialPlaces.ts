import { CancunPlace, CreatorProfile, PlaceCategory } from '../types/cancun';

export const PLACE_CATEGORIES: PlaceCategory[] = [
  'Playas',
  'Cenotes y Naturaleza',
  'Cultura e Historia',
  'Gastronomía',
  'Miradores',
];

export const IMAGE_PRESETS: { label: string; url: string }[] = [
  {
    label: 'Costa y Zona Hotelera',
    url: './src/assets/images/hero_cancun_coast_1796546530508.jpg',
  },
  {
    label: 'Playa Delfines',
    url: './src/assets/images/cancun_playa_delfines_1796546529895.jpg',
  },
  {
    label: 'Cenote de agua cristalina',
    url: './src/assets/images/cancun_cenote_agua_1796546530407.jpg',
  },
  {
    label: 'Muelle en el Caribe',
    url: './src/assets/images/cancun_isla_muelle_1796546530645.jpg',
  },
  {
    label: 'Mercado artesanal del Centro',
    url: './src/assets/images/cancun_mercado_artesanal_1796546531778.jpg',
  },
];

export const INITIAL_PLACES: CancunPlace[] = [
  {
    id: 'playa-delfines',
    name: 'Playa Delfines (El Mirador)',
    zone: 'Blvd. Kukulcán Km 18, Zona Hotelera',
    category: 'Miradores',
    description:
      'Uno de los miradores públicos más emblemáticos de Cancún, con vista panorámica abierta al mar Caribe, arena blanca amplia y acceso libre sin hoteles enfrente.',
    recommendedHours: '07:00 a 10:30 h o al atardecer',
    imageUrl: './src/assets/images/cancun_playa_delfines_1796546529895.jpg',
    createdAt: '2026-11-18T10:00:00.000Z',
    reviews: [
      {
        id: 'rev-1',
        author: 'Valeria Mendoza',
        rating: 5,
        comment:
          'El amanecer desde la plataforma de madera vale completamente madrugar. Hay palapas públicas gratuitas y el azul del agua se ve increíble.',
        date: '24 nov 2026',
      },
      {
        id: 'rev-2',
        author: 'Carlos Pech',
        rating: 4,
        comment:
          'Muy buena playa abierta. El oleaje suele ser fuerte, así que es mejor tener precaución al nadar y respetar las banderas.',
        date: '19 nov 2026',
      },
    ],
  },
  {
    id: 'ruta-cenotes-verde-lucero',
    name: 'Cenote Verde Lucero',
    zone: 'Ruta de los Cenotes Km 17, Puerto Morelos / Cancún',
    category: 'Cenotes y Naturaleza',
    description:
      'Cenote abierto rodeado de selva baja maya con aguas color turquesa profundo, tirolesa natural y zonas tranquilas para nadar y hacer snorkel lejos del bullicio.',
    recommendedHours: '09:00 a 13:00 h',
    imageUrl: './src/assets/images/cancun_cenote_agua_1796546530407.jpg',
    createdAt: '2026-11-20T12:30:00.000Z',
    reviews: [
      {
        id: 'rev-3',
        author: 'Sofía Domínguez',
        rating: 5,
        comment:
          'Agua fresquísima y muy bien cuidado. Recomiendo llevar bloqueador biodegradable o usar camisa UV para proteger el ecosistema.',
        date: '28 nov 2026',
      },
    ],
  },
  {
    id: 'muelle-playa-caracol',
    name: 'Muelle de Playa Caracol',
    zone: 'Blvd. Kukulcán Km 8.5, Punta Cancún',
    category: 'Playas',
    description:
      'Playa de oleaje sumamente suave ideal para caminar por el muelle de madera, observar embarcaciones hacia Isla Mujeres y disfrutar el agua cristalina en calma.',
    recommendedHours: '08:30 a 17:30 h',
    imageUrl: './src/assets/images/cancun_isla_muelle_1796546530645.jpg',
    createdAt: '2026-11-22T15:15:00.000Z',
    reviews: [
      {
        id: 'rev-4',
        author: 'Diego Navarro',
        rating: 5,
        comment:
          'Excelente opción si buscas mar tranquilo sin olas grandes. Desde el muelle se alcanzan a ver peces cerca de los pilotes.',
        date: '01 dic 2026',
      },
      {
        id: 'rev-5',
        author: 'Andrea Kuk',
        rating: 4,
        comment:
          'Muy agradable para ir en familia por la tarde y caminar por la orilla.',
        date: '29 nov 2026',
      },
    ],
  },
  {
    id: 'mercado-28-centro',
    name: 'Mercado 28 y Antojitos del Centro',
    zone: 'Supermanzana 28, Centro de Cancún',
    category: 'Gastronomía',
    description:
      'Punto tradicional del centro de Cancún para recorrer talleres de artesanías mexicanas, probar ceviches frescos, panuchos y comida regional yucateca a precios locales.',
    recommendedHours: '11:00 a 18:00 h',
    imageUrl: './src/assets/images/cancun_mercado_artesanal_1796546531778.jpg',
    createdAt: '2026-11-25T09:45:00.000Z',
    reviews: [
      {
        id: 'rev-6',
        author: 'Mariana Torres',
        rating: 5,
        comment:
          'Gran ambiente en las fondas del patio central. Los salbutes y el agua de chaya con piña son imperdibles.',
        date: '03 dic 2026',
      },
    ],
  },
];

export const CREATORS: CreatorProfile[] = [
  {
    id: 'creator-1',
    initials: 'JM',
    name: 'Equipo Turisteando Online — Diseño & Arquitectura',
    role: 'Experiencia de usuario y curaduría local',
    bio: 'Encargados de estructurar una plataforma clara, accesible y enfocada en destacar tanto los íconos costeros como los rincones cotidianos del centro de Cancún.',
    contribution: 'Diseño visual, paleta caribeña y estructura de navegación',
    favoritePlaceName: 'Playa Delfines (El Mirador)',
  },
  {
    id: 'creator-2',
    initials: 'TO',
    name: 'Equipo Turisteando Online — Desarrollo Web',
    role: 'Ingeniería frontend y sistema de reseñas',
    bio: 'Responsables de construir el flujo interactivo para que cualquier visitante o residente pueda registrar nuevos sitios, filtrar categorías y publicar reseñas en segundos.',
    contribution: 'Lógica de catálogo, filtros dinámicos y almacenamiento',
    favoritePlaceName: 'Cenote Verde Lucero',
  },
  {
    id: 'creator-3',
    initials: 'QR',
    name: 'Comunidad Exploradora Quintana Roo',
    role: 'Contenido local y verificación de rutas',
    bio: 'Colaboradores que documentan horarios recomendados, recomendaciones prácticas de acceso y experiencias reales en playas, cenotes y mercados locales.',
    contribution: 'Guías prácticas, horarios sugeridos y reseñas iniciales',
    favoritePlaceName: 'Mercado 28 y Antojitos del Centro',
  },
];

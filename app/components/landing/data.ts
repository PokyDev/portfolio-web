// Contenido hardcodeado de la landing (specs/Design/landing_page.md §4).
// Debe coincidir con la hoja de vida (public/cv): también alimenta el
// contexto del agente del chat (app/api/chat/contexto.ts).

export interface Seccion {
  id: string;
  label: string;
}

export interface Proyecto {
  slug: string;
  titulo: string;
  descripcion: string;
  /** Destino de la tarjeta: ruta interna (caso de estudio) o URL externa (repo/página) */
  enlace: string;
  /** Texto del enlace, p. ej. "Ver caso de estudio", "Ver repositorio" */
  etiquetaEnlace: string;
  estrellas?: number;
  descargas?: number;
  /** Usuarios activos por mes; hoy hardcodeado, más adelante vía fetch a métricas reales */
  usuariosMensuales?: number;
  /** Miniatura de la tarjeta: ruta dentro de /public (opcional) */
  miniatura?: string;
  /** Ruta al .json de Lottie para el reproductor (opcional; sin esto, la tarjeta no lleva reproductor) */
  animacion?: string;
  tecnologias: string[];
}

export interface RedSocial {
  nombre: string;
  url: string;
}

export const BOT = {
  nombre: "Bot de Pokymon.dev",
  iniciales: "PB",
  estado: "En desarrollo · solo conversa",
  saludo:
    "¡Hola! Soy el agente de Javier. Todavía estoy en desarrollo: puedo conversar y contarte sobre él y sus proyectos, pero no ejecutar acciones en el portafolio.",
} as const;

export const IDENTIDAD = {
  nombre: "Javier Socha",
  alias: "@Pokymon.dev",
  habilidad: "Tecnólogo en Desarrollo de Sistemas Informáticos",
  tagline_principal: {
    init_bold: "Analizo, diseño y construyo",
    content: "soluciones de software",
    bold_content: "confiables y escalables,",
    rest_content: "en base a problemas reales."
  },
  tagline_secundario: {
    init_bold: "Tres pilares:",
    content: "Código legible, documentación clara y arquitectura sólida."
  },
  email: "andressocha.correo@gmail.com",
  foto: "/photos/javier-socha.webp",
} as const;

/** Atributos del enlace al CV (se abre en otra pestaña, sin descargar), compartidos por aside, panel móvil y Contacto. */
export const ENLACE_CV = {
  href: "/cv/cv-javier-socha.pdf",
  target: "_blank",
  rel: "noopener noreferrer",
} as const;

// Ids estables: los consumen las <section> de Landing y el scrollspy del aside.
export const SECCIONES: readonly Seccion[] = [
  { id: "sobre-mi", label: "Sobre mí" },
  { id: "conocimientos", label: "Conocimientos" },
  { id: "proyectos", label: "Proyectos" },
  { id: "contacto", label: "Contacto" },
] as const;

// Referencia estable a nivel de módulo para los dos consumidores del
// scrollspy (Aside en desktop, NavMovil en móvil): si se derivara en cada
// render, el efecto del scrollspy se reinstalaría en cada actualización.
export const IDS_SECCIONES: readonly string[] = SECCIONES.map(
  (seccion) => seccion.id,
);

export const REDES: readonly RedSocial[] = [
  { nombre: "GitHub", url: "https://github.com/PokyDev" },
  { nombre: "WhatsApp", url: "https://wa.me/573246571248" },
  { nombre: "npm", url: "https://www.npmjs.com/~poky-dev" },
] as const;

export const SOBRE_MI = [
  "Soy Javier, actualmente curso noveno semestre de Ingeniería de Sistemas en la Institución " +
  "Universitaria Tecnológica de Santander (UTS), en jornada nocturna.",

  "Me percibo como una persona respetuosa, responsable y organizada. Me gusta mantener un " +
  "buen ambiente laboral, trabajar en equipo y proponer soluciones útiles.",

  "En mi tiempo de ocio me dedico a crear proyectos personales, a entenderme mejor a mí " +
  "mismo y a compartir con mi familia.",

  "No cuento con experiencia laboral pero a lo largo del tiempo que he invertido en el desarrollo de software " +
  "he acumulado variedad de proyectos donde he podido poner en práctica mi conocimiento.",
  
] as const;

export interface Conocimiento {
  nombre: string;
  detalle: string;
}

export const CONOCIMIENTOS = {
  problemas: {
    intro:
      "Con el tiempo comprendí que, para brindar una solución óptima, primero hay que entender a " +
      "fondo el problema. Por eso mantengo este flujo de trabajo:",
    pasos: [
      "Definir de manera clara el problema",
      "Redactar criterios de calidad",
      "Tomar decisiones de arquitectura",
      "Diseñar el sistema",
    ],
  },
  lenguajes: [
    {
      nivel: "Alto nivel",
      items: [
        { nombre: "JavaScript", detalle: "DOM, eventos, Fetch API, animaciones web y React." },
        {
          nombre: "Python",
          detalle: "Pandas (minería de datos) y FastAPI (APIs REST y agentes de IA).",
        },
        {
          nombre: "TypeScript",
          detalle:
            "Frontend con React y Next.js (tipado estático de componentes y estados) y APIs con Fastify.",
        },
      ],
    },
    {
      nivel: "Bajo nivel",
      items: [
        {
          nombre: "Rust",
          detalle:
            "Lógica nativa en aplicaciones de escritorio. Lo prefiero por su rendimiento y su bajo consumo de recursos.",
        },
      ],
    },
  ],
  herramientas: [
    {
      nombre: "GitHub",
      detalle:
        "Control de versiones con Git, revisión mediante pull requests y CI/CD con GitHub Actions.",
    },
    {
      nombre: "AWS",
      detalle:
        "Creación de instancias desde cero, implementación de balanceadores de carga y despliegue de aplicaciones.",
    },
    { nombre: "Vercel", detalle: "Despliegue de páginas estáticas y dinámicas." },
    {
      nombre: "Docker",
      detalle:
        "Entornos de desarrollo local y dockerización de aplicaciones completas para ejecutarlas en cualquier equipo.",
    },
    {
      nombre: "Nginx y Apache2",
      detalle: "Servidores web HTTP y proxy inverso (intermediario).",
    },
    {
      nombre: "Node.js",
      detalle: "Entorno que uso con frecuencia para ejecutar JavaScript y TypeScript fuera del navegador.",
    },
  ],
  enfoque:
    "Aplico lo que aprendo en proyectos propios, uso la IA de forma responsable como apoyo al " +
    "desarrollo y me mantengo al día revisando nuevas herramientas.",
} as const;

// Explicación breve de cada tecnología usada en PROYECTOS: el
// visitante del portafolio no siempre sabe qué es "Fastify" o "Prisma". Se
// muestra como tooltip sobre el chip (componente Tecnologia.tsx).
export const DESCRIPCIONES_TECNOLOGIAS: Readonly<Record<string, string>> = {
  "Next.js":
    "Framework de React para construir sitios web rápidos, con buen SEO y renderizado optimizado.",
  React: "Librería de JavaScript para construir interfaces de usuario interactivas.",
  "Tauri V2":
    "Framework para construir aplicaciones de escritorio ligeras con un frontend web y un núcleo en Rust, en vez de empaquetar un navegador completo.",
  Rust:
    "Lenguaje de programación de bajo nivel enfocado en rendimiento y seguridad de memoria, usado aquí para el núcleo de la aplicación de escritorio.",
  "Xterm.js":
    "Librería que renderiza una terminal interactiva completa dentro de una interfaz web, usada por ejemplo para exponer una consola SSH en vivo.",
  TypeScript:
    "JavaScript con tipado estático: ayuda a prevenir errores antes de que lleguen a producción.",
  Fastify:
    "Framework de Node.js para el servidor: procesa la lógica de negocio y las peticiones del sitio.",
  "Node.js":
    "Entorno que permite ejecutar JavaScript fuera del navegador, típicamente en el servidor.",
  PostgreSQL:
    "Base de datos relacional donde se guarda la información de forma segura y organizada.",
  Prisma:
    "Herramienta (ORM) que conecta el código de la aplicación con la base de datos.",
  Nginx:
    "Servidor que enruta el tráfico web y protege los servicios internos del sitio.",
  Cloudinary:
    "Servicio en la nube para alojar, optimizar y transformar imágenes y videos automáticamente.",
  Neon:
    "Servicio de base de datos PostgreSQL en la nube (con capa gratuita) que escala automáticamente sin necesidad de administrar un servidor propio.",
  Vercel:
    "Plataforma en la nube para desplegar sitios web, con builds automáticos e infraestructura distribuida globalmente.",
  "AWS EC2":
    "Servicio de Amazon Web Services que provee servidores virtuales en la nube para alojar aplicaciones.",
  Docker:
    "Herramienta que empaqueta una aplicación con todo lo que necesita para ejecutarla igual en cualquier equipo.",
  "Drizzle ORM":
    "Herramienta (ORM) ligera que conecta el código TypeScript con la base de datos usando consultas tipadas.",
  Kotlin: "Lenguaje de programación moderno, recomendado por Google para crear aplicaciones Android.",
  "Jetpack Compose":
    "Herramientas de Android para construir interfaces nativas de forma declarativa.",
  "Media3 ExoPlayer":
    "Reproductor multimedia de Android, usado aquí para la música y los videoclips.",
  Room: "Base de datos local de Android, que permite guardar información en el teléfono.",
  Hilt: "Librería de Android que organiza y conecta las partes internas de la aplicación.",
  WorkManager:
    "Componente de Android para tareas en segundo plano, como las descargas.",
} as const;

export const PROYECTOS: readonly Proyecto[] = [
  {
    slug: "deploy-monitor",
    titulo: "DeployMonitor",
    descripcion:
      "Aplicación de escritorio para Windows que administra instancias en la nube por SSH. " +
      "Se conecta con llaves privadas .pem que se gestionan en local y nunca llegan a la interfaz, " +
      "incluye una terminal interactiva propia y un editor para crear, modificar y ejecutar scripts " +
      "sobre las instancias, con salida en tiempo real e historial de ejecuciones.",
    enlace: "https://github.com/PokyDev/DeployMonitor",
    etiquetaEnlace: "Ver repositorio",
    estrellas: 1,
    miniatura: "/miniature-icons/deploy_monitor_miniature.svg",
    animacion: "/video/deploy_monitor.json",
    tecnologias: ["Tauri V2", "React", "TypeScript", "Rust", "Xterm.js"],
  },
  {
    slug: "coragem",
    titulo: "Coragem | Catálogo digital",
    descripcion:
      "Tienda web de bisutería con un catálogo público que se puede buscar por nombre y filtrar por " +
      "categoría. Tiene un panel privado para que la propietaria gestione productos, inventario y una " +
      "galería interna de imágenes sin necesitar conocimientos técnicos. Resolvió la falta de un " +
      "catálogo donde mostrar los productos de forma profesional.",
    enlace: "https://coragem.shop/",
    etiquetaEnlace: "Visitar tienda",
    miniatura: "/miniature-icons/coragem_miniature.svg",
    tecnologias: ["Next.js", "TypeScript", "Node.js", "Fastify", "Prisma", "PostgreSQL", "Neon", "Cloudinary", "AWS EC2", "Nginx", "Vercel"],
  },
  {
    slug: "liro",
    titulo: "Liro Music",
    descripcion:
      "Aplicación Android gratuita y de código abierto, pensada como un \"Spotify personal\". Permite " +
      "buscar y escuchar canciones, ver sus videoclips, seguir la música en segundo plano, descargarla " +
      "para oírla sin internet y recibir recomendaciones según los gustos de cada persona. " +
      "Está en versión alpha.",
    enlace: "https://github.com/PokyDev/liro",
    etiquetaEnlace: "Ver repositorio",
    miniatura: "/miniature-icons/liro_miniature.svg",
    tecnologias: ["Kotlin", "Jetpack Compose", "Media3 ExoPlayer", "Room", "Hilt", "WorkManager"],
  },
  {
    slug: "sampl",
    titulo: "Sampl POS",
    descripcion:
      "SaaS personal en desarrollo: un punto de venta multiempresa para restaurantes que buscan " +
      "optimizar sus procesos. Está pensado para reunir en un solo lugar la gestión de menú, " +
      "inventario y personal, junto con funciones de fidelización de clientes.",
    enlace: "https://sampl.company/",
    etiquetaEnlace: "Visitar sitio web",
    miniatura: "/miniature-icons/sampl_miniature.svg",
    tecnologias: ["Next.js", "TypeScript", "Node.js", "Fastify", "Drizzle ORM", "PostgreSQL", "Docker", "Nginx", "Vercel"],
  },
] as const;

// The homepage's words, in English and Spanish.
//
// English lives at "/", Spanish at "/es" (src/app/es/page.tsx). Both pages
// render the same components (components/home-light) with one of these
// dictionaries, so the two can't drift apart in layout or in what they claim:
// a sentence added here has to be added in both languages or the build fails
// (HomeCopy is the English shape, and Spanish must match it).
//
// Rules for every word here, in both languages: no invented customers,
// reviews or results; every figure is sample data for a fictional business
// and says so; prices and allowances come from lib/plans and the entitlement
// table, never from here; and the product story is only what the product
// does: it builds the campaign in the owner's own Meta ad account, launches
// only after the owner approves, reads results from Meta daily, says which ad
// is working, and proposes the next test for approval.
//
// Spanish is neutral Latin American, addressing the owner as "tú".

export const LOCALES = ["en", "es"] as const;
export type Locale = (typeof LOCALES)[number];

/** Remembers the visitor's choice so "/" opens in Spanish next time (src/proxy.ts). */
export const LANG_COOKIE = "mairo_lang";

export type DemoGoal = "sales" | "leads";

const en = {
  lang: "en",
  nav: {
    main: "Main",
    how: "How it works",
    pricing: "Pricing",
    signIn: "Sign in",
    cta: "Get started",
    // The switch shows the other language, in that language.
    switchTo: { locale: "es", href: "/es", short: "ES", label: "Español", aria: "Ver esta página en español" },
  },
  hero: {
    eyebrow: "AI ad manager for Facebook & Instagram",
    title: "Run Facebook and Instagram ads without agency fees.",
    sub: "Tell MAIRO what you want to sell and what you want to spend. It builds your campaign and launches it after you approve.",
    primary: "Get started",
    secondary: "See it in action",
    note: "Uses your own Meta ad account. Meta bills your ad spend directly.",
  },
  demo: {
    label: "Interactive demo · Sample campaign",
    figure: "A sample campaign: MAIRO turns a goal into a Facebook ad and stops at ready for your approval.",
    chooseGoal: "Choose a goal for the sample campaign",
    goal: "Goal",
    sponsored: "Sponsored",
    building: "Building your ad…",
    ready: "Ready for your approval",
    objective: "Objective",
    budget: "$20 a day",
    replay: "Replay",
    sample: "Sample",
    goals: {
      sales: {
        label: "Get more sales",
        ask: "Promote my new collection",
        brand: "Lumen Skin",
        text: "Our new hydrating collection is here. All-day moisture, made in small batches.",
        site: "LUMENSKIN.COM",
        headline: "Skin that drinks it in",
        cta: "Shop now",
        objective: "Sales",
        alt: "Sample ad photo: an amber serum bottle and a pump bottle on a stone plinth against a blush backdrop",
      },
      leads: {
        label: "Get more leads",
        ask: "Get more quote requests",
        brand: "Harbour Plumbing",
        text: "Leak under the sink? We can be there today.",
        site: "QUICK FORM",
        headline: "Fixed today. Free quote.",
        cta: "Get quote",
        objective: "Leads",
        alt: "Sample ad photo: chrome drain pipes and shut-off valves under a sink",
      },
    } as Record<DemoGoal, { label: string; ask: string; brand: string; text: string; site: string; headline: string; cta: string; objective: string; alt: string }>,
  },
  how: {
    title: "How it works",
    steps: [
      { title: "Connect Meta", text: "Sign in with Facebook and pick your ad account. Your ads run there." },
      { title: "Choose your goal and budget", text: "Sales or leads, and what you want to spend a day. MAIRO writes the campaign and makes the ad." },
      { title: "Review and approve", text: "See the exact ad, budget and audience. Nothing launches until you approve it." },
    ],
    account: "Meta ad account",
    connected: "Connected",
    approve: "Approve",
  },
  after: {
    title: "What happens after you launch",
    body: "MAIRO reads your results from Meta every day: what each sale costs, which ad is working, and the next test worth running. Nothing changes until you approve it.",
    sample: "Sample results · fictional brand",
    period: "Last 7 days",
    figures: [
      { label: "Spent", value: "$140" },
      { label: "Purchases", value: "11" },
      { label: "Cost per purchase", value: "$12.73" },
      { label: "Revenue", value: "$612" },
    ],
    best: "Working best",
    bestText: "The serum close-up brought 8 of the 11 purchases.",
    next: "Next test MAIRO proposes",
    nextText: "The same serum in a 6-second video, against this ad.",
    approve: "Approve",
    notNow: "Not now",
    note: "Figures come from your Meta ad account. MAIRO waits for Meta's learning period to end before judging an ad. Sample figures are not a promise.",
  },
  start: {
    title: "Get started",
    body: "Create your account for free, and choose a plan when you’re ready to launch.",
    most: "Most businesses",
    perMonth: "/ month",
    cta: "Get started",
    compare: "Compare plans",
    haveAccount: "Already have an account?",
    signIn: "Sign in",
  },
  /** Shown on the Spanish page only: what is (and isn't) translated yet. */
  englishNote: null as string | null,
};

export type HomeCopy = typeof en;

const es: HomeCopy = {
  lang: "es",
  nav: {
    main: "Principal",
    how: "Cómo funciona",
    pricing: "Precios",
    signIn: "Entrar",
    cta: "Empezar",
    switchTo: { locale: "en", href: "/", short: "EN", label: "English", aria: "View this page in English" },
  },
  hero: {
    eyebrow: "Gestor de anuncios con IA para Facebook e Instagram",
    title: "Anuncios en Facebook e Instagram sin pagar una agencia.",
    sub: "Dile a MAIRO qué quieres vender y cuánto quieres gastar. Crea tu campaña y la lanza cuando tú la apruebas.",
    primary: "Empezar",
    secondary: "Verlo en acción",
    note: "Usa tu propia cuenta publicitaria de Meta. Meta te cobra la inversión publicitaria directamente.",
  },
  demo: {
    label: "Demo interactiva · Campaña de muestra",
    figure: "Una campaña de muestra: MAIRO convierte un objetivo en un anuncio de Facebook y se detiene cuando está listo para tu aprobación.",
    chooseGoal: "Elige un objetivo para la campaña de muestra",
    goal: "Objetivo",
    sponsored: "Publicidad",
    building: "Creando tu anuncio…",
    ready: "Listo para tu aprobación",
    objective: "Objetivo",
    budget: "$20 al día",
    replay: "Repetir",
    sample: "Muestra",
    goals: {
      sales: {
        label: "Más ventas",
        ask: "Promocionar mi nueva colección",
        brand: "Lumen Skin",
        text: "Llegó nuestra nueva colección hidratante. Humectación todo el día, hecha en pequeños lotes.",
        site: "LUMENSKIN.COM",
        headline: "Una piel que lo absorbe todo",
        cta: "Comprar",
        objective: "Ventas",
        alt: "Foto de anuncio de muestra: un frasco de sérum ámbar y un frasco dosificador sobre una base de piedra con fondo rosado",
      },
      leads: {
        label: "Más clientes potenciales",
        ask: "Recibir más solicitudes de presupuesto",
        brand: "Harbour Plumbing",
        text: "¿Una fuga bajo el fregadero? Podemos ir hoy mismo.",
        site: "FORMULARIO RÁPIDO",
        headline: "Reparado hoy. Presupuesto gratis.",
        cta: "Pedir presupuesto",
        objective: "Clientes potenciales",
        alt: "Foto de anuncio de muestra: tuberías cromadas y llaves de paso bajo un fregadero",
      },
    },
  },
  how: {
    title: "Cómo funciona",
    steps: [
      { title: "Conecta Meta", text: "Inicia sesión con Facebook y elige tu cuenta publicitaria. Tus anuncios se publican ahí." },
      { title: "Elige tu objetivo y presupuesto", text: "Ventas o clientes potenciales, y cuánto quieres gastar al día. MAIRO escribe la campaña y crea el anuncio." },
      { title: "Revisa y aprueba", text: "Ve el anuncio, el presupuesto y el público exactos. Nada se lanza hasta que lo apruebes." },
    ],
    account: "Cuenta publicitaria de Meta",
    connected: "Conectada",
    approve: "Aprobar",
  },
  after: {
    title: "Qué pasa después de lanzar",
    body: "MAIRO lee tus resultados de Meta cada día: cuánto cuesta cada venta, qué anuncio funciona y cuál es la siguiente prueba que vale la pena. Nada cambia hasta que lo apruebes.",
    sample: "Resultados de muestra · marca ficticia",
    period: "Últimos 7 días",
    figures: [
      { label: "Gastado", value: "$140" },
      { label: "Compras", value: "11" },
      { label: "Costo por compra", value: "$12.73" },
      { label: "Ingresos", value: "$612" },
    ],
    best: "El que mejor funciona",
    bestText: "El primer plano del sérum trajo 8 de las 11 compras.",
    next: "Siguiente prueba que propone MAIRO",
    nextText: "El mismo sérum en un video de 6 segundos, frente a este anuncio.",
    approve: "Aprobar",
    notNow: "Ahora no",
    note: "Las cifras vienen de tu cuenta publicitaria de Meta. MAIRO espera a que termine el periodo de aprendizaje de Meta antes de juzgar un anuncio. Las cifras de muestra no son una promesa.",
  },
  start: {
    title: "Empezar",
    body: "Crea tu cuenta gratis y elige un plan cuando estés listo para lanzar.",
    most: "La mayoría de los negocios",
    perMonth: "/ mes",
    cta: "Empezar",
    compare: "Comparar planes",
    haveAccount: "¿Ya tienes una cuenta?",
    signIn: "Entrar",
  },
  englishNote: "Por ahora, las páginas siguientes (la cuenta, la conexión con Meta y el panel) están en inglés.",
};

export const HOME_COPY: Record<Locale, HomeCopy> = { en, es };

/** The plans' words, from the same entitlements the server enforces (console-home.tsx). */
export const PLAN_TEXT: Record<Locale, {
  start: (trialDays: number) => string;
  guidance: Record<string, string> | null;
  rows: {
    accounts: (n: number) => [string, string];
    credits: (n: number) => [string, string];
    changes: (autopilot: boolean) => [string, string];
  };
}> = {
  en: {
    start: (d) => (d ? `${d}-day free trial, then monthly` : "Billed monthly from the day you start"),
    guidance: null,
    rows: {
      accounts: (n) => ["Meta ad accounts", n === 1 ? "1" : `Up to ${n}`],
      credits: (n) => ["AI creative credits a month", String(n)],
      changes: (a) => ["Changes to your ads", a ? "You approve, or Autopilot acts inside your limits" : "You approve each one"],
    },
  },
  es: {
    start: (d) => (d ? `${d} días de prueba gratis, luego mensual` : "Se cobra cada mes desde el día en que empiezas"),
    // By tier, so a plan added later shows its English line rather than a wrong one.
    guidance: {
      PRO: "Para un negocio que maneja sus propios anuncios de Facebook e Instagram",
      SCALE_V2: "Para marcas que anuncian cada mes, o para más de un negocio",
    },
    rows: {
      accounts: (n) => ["Cuentas publicitarias de Meta", n === 1 ? "1" : `Hasta ${n}`],
      credits: (n) => ["Créditos creativos de IA al mes", String(n)],
      changes: (a) => ["Cambios en tus anuncios", a ? "Tú apruebas, o el piloto automático actúa dentro de tus límites" : "Tú apruebas cada uno"],
    },
  },
};

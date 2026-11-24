// The homepage's words, in English and Spanish.
//
// English lives at "/", Spanish at "/es" (src/app/es/page.tsx). Both pages
// render the same components from components/cinematic/home with one of these
// dictionaries, so the two can't drift apart in layout or in what they claim:
// a sentence added here has to be added in both languages or the build fails
// (HomeCopy is the English shape, and Spanish must match it).
//
// The same rules as the English page apply to the Spanish one: no invented
// customers, reviews or results; every figure is sample data for a fictional
// business and says so; prices and allowances come from lib/plans and the
// entitlement table, never from here. Brand names (MAIRO, Meta, Facebook,
// Instagram, the fictional brands) stay as they are.
//
// Spanish is neutral Latin American, addressing the owner as "tú".

export const LOCALES = ["en", "es"] as const;
export type Locale = (typeof LOCALES)[number];

/** Remembers the visitor's choice so "/" opens in Spanish next time (src/proxy.ts). */
export const LANG_COOKIE = "mairo_lang";

const en = {
  lang: "en",
  nav: {
    main: "Main",
    how: "How it works",
    pricing: "Pricing",
    signIn: "Sign in",
    cta: "See my first ad",
    // The switch shows the other language, in that language.
    switchTo: { locale: "es", href: "/es", short: "ES", label: "Español", aria: "Ver esta página en español" },
  },
  start: {
    label: "See my first ad",
    inputLabel: "Your business website",
    placeholder: "yourbusiness.com",
    note: "Start with your website. Free, no card, nothing launched. No website?",
    describe: "Describe your business instead",
  },
  hero: {
    label: "AI advertising for Facebook & Instagram",
    title: "Your AI advertising department.",
    titleSoft: "Without the agency fees.",
    body: "Connect your Meta ad account, tell MAIRO your goal and budget, and approve the strategy. MAIRO makes the ads, runs the campaigns you approve, and learns from every result.",
  },
  heroAd: {
    figure: "A sample ad MAIRO made for a fictional brand, and the three steps of working with MAIRO on it",
    sponsored: "Sponsored",
    sample: "Sample",
    imageAlt: "Sample ad picture: skincare bottles on a blush backdrop",
    shopNow: "Shop now",
    caption: "Skin that drinks it in. Lightweight hydration that lasts all day — made in small batches in Austin.",
    stepsLabel: "Working with MAIRO on this ad",
    states: [
      { key: "make", step: "MAIRO makes the ad", title: "Made from lumenskin.com", detail: "Picture, headline and copy for the Instagram feed, at 4:5." },
      { key: "approve", step: "You approve it", title: "Waiting for your approval", detail: "$20 a day · your Meta ad account · nothing runs until you say yes." },
      { key: "learn", step: "MAIRO reads the result", title: "First 7 days: 11 purchases at $12.73 each", detail: "Next test: the same serum in a 6-second video, against this ad." },
    ],
    footnote: "Sample campaign for Lumen Skin, a fictional brand. The figures show the layout — not a result or a promise.",
  },
  work: {
    label: "The work · sample ads for fictional brands",
    title: ["Different ideas,", "not one ad four ways"],
    body: "MAIRO changes the idea, not just the colour: the offer, the problem, the product or the outcome — each in the format it’ll run in, with the reason it might work.",
    sample: "Sample",
    sponsored: "Sponsored",
    items: {
      online: { headline: "The gift that gets used every morning", idea: "Offer first", why: "Leads with the gift box, because a ready-to-give set is the reason to buy now." },
      local: { headline: "Leak under the sink? Fixed today.", idea: "Problem first", why: "Opens on the problem customers call about most, then answers it in four words." },
      fitness: { headline: "Everything you need. Nothing you don't.", idea: "Show the product", why: "Shows exactly what arrives, so people who are comparing don't have to guess." },
      furniture: { headline: "Picture it in your living room", idea: "Picture the outcome", why: "A real room, in afternoon light, so people imagine it in theirs before they see a price." },
    },
    /** Picture descriptions for screen readers; null keeps the photo's own (English) one. */
    alts: null as Record<string, string> | null,
  },
  how: {
    label: "How it works",
    title: "Three things",
    example: "Example",
    steps: [
      { title: "Analyze", text: "MAIRO reads your website and what you tell it: what you sell, who buys it, what makes you different." },
      { title: "Create", text: "It writes the campaign and makes the ads — pictures, headlines, copy — for you to approve or change." },
      { title: "Track", text: "It runs them on Facebook and Instagram, reads the results from Meta and tells you what's working." },
    ],
    readout: [
      { title: "Reading lumenskin.com", rows: [["Sells", "Skincare · 12 products"], ["Best seller", "Hydrating serum"], ["Customers", "Women 25–45, Austin"], ["Different", "Small-batch, local"]] },
      { title: "Making your ads", rows: [["Headline", "Skin that drinks it in."], ["Picture", "Serum on a pale pink set"], ["Placements", "Instagram feed · Stories"], ["Status", "Waiting for your approval"]] },
      { title: "Last 30 days", rows: [["Spent", "$600"], ["Purchases", "42"], ["Revenue (Meta)", "$2,310"], ["Tracking", "Working"]] },
    ] as { title: string; rows: [string, string][] }[],
  },
  ask: {
    label: "One AI · one conversation",
    title: "Say what you want",
    body: "One MAIRO that knows your business, remembers what you told it and reads your real results. It does the work, and asks before anything spends.",
    points: ["Remembers your area, budget and rules", "Answers from your Meta figures — and says what it doesn't know", "Prepares the change; you approve it"],
    example: "Example · fictional business",
    you: "I want more customers.",
    thinking: "MAIRO is thinking",
    answer: "Your cost per lead rose from $21 to $26 over the last two weeks, mostly on “Spring cleanups”. People are clicking less — the same ad has run for five weeks.",
    unknown: "I can’t see your bookings yet, so I’m judging by leads, not jobs won.",
    prepared: "Prepared for your approval",
    change: "A fresh ad for “Spring cleanups”",
    changeDetail: "Runs beside the current one for a fair test · within your 20-mile area · no extra spend",
    approve: "Approve",
    show: "Show me the ad",
    chips: ["Tracking: working", "Budget: $40/day of $60 max", "Autopilot: paused"],
    input: "Ask MAIRO anything…",
  },
  example: {
    label: "Example · fictional business",
    title: ["One sentence in,", "a campaign out"],
    youType: "You type",
    prompt: "“Promote our new hydrating serum to women 25–45 near Austin. $20 a day.”",
    brand: "Lumen Skin — a fictional brand.",
    makes: "MAIRO makes",
    placement: "Instagram feed",
    imageAlt: "Example ad picture: two serum bottles on a pale pink set",
    headline: "Skin that drinks it in.",
    text: "Lightweight hydration that lasts all day. Made in small batches in Austin.",
    waiting: "Waiting for your approval",
    after: "After 30 days",
    figures: [
      { label: "Spent", value: "$600" },
      { label: "Purchases", value: "42" },
      { label: "Revenue", value: "$2,310" },
      { label: "Return on ad spend", value: "3.85×" },
    ],
    footnote: "Sample figures for a fictional brand, to show the layout — not a result or a promise. Your own numbers come from your Meta ad account.",
  },
  control: {
    title: "MAIRO runs your ads, you stay in control",
    lines: [
      { t: "You approve every dollar", s: "Nothing launches or spends more without your yes." },
      { t: "Your own Meta account", s: "Campaigns run in your ad account. You can see and stop everything." },
      { t: "Inside your limits", s: "Daily maximum, your area, your rules — checked before every change." },
      { t: "Pause any time", s: "One tap stops Autopilot. MAIRO keeps watching and recommending." },
    ],
  },
  versus: {
    label: "MAIRO or an agency",
    title: "The work of an ad team, without handing over the keys",
    caption: "How MAIRO compares with a typical agency",
    question: "Question",
    agency: "A typical agency",
    rows: [
      ["Who makes the ads", "An account team, on their schedule", "MAIRO, from your website and your results — ready in minutes"],
      ["What you pay", "Often a monthly retainer, sometimes a share of your ad spend", "One flat MAIRO plan. Your ad spend goes to Meta, never through MAIRO"],
      ["Whose ad account", "Sometimes theirs", "Always yours — you can see and stop everything in Ads Manager"],
      ["What needs your yes", "Varies by agency", "Every launch, every new ad and every budget increase"],
      ["How it improves", "Monthly reports and calls", "MAIRO reads your results every day and proposes the next test for you to approve"],
    ] as [string, string, string][],
    footnote: "Agencies differ; this describes how the work is commonly set up, not any particular one.",
  },
  pricing: {
    label: "Pricing",
    title: "Two plans",
    body: "Seeing your first ad is free. The subscription is MAIRO’s fee for making and running your campaigns. Your ad spend is separate: you set it, and Meta charges it to your own ad account.",
    most: "Most businesses",
    perMonth: "/ month",
    plusSpend: "+ your Meta ad spend, paid to Meta",
    cta: "See my first ad",
    detailsLabel: "Plan details",
    compare: "Compare everything in each plan",
    chips: ["You approve every launch", "Your own Meta ad account", "Cancel any time"],
  },
  faq: {
    title: "Before you start",
    items: [
      { q: "Who pays for the ads?", a: "You do, directly to Meta. Ad spend is charged to your own Meta ad account at the budget you approve. MAIRO's subscription is separate and covers making and running your campaigns — MAIRO never takes a cut of your ad spend." },
      { q: "What access does MAIRO get to my Meta account?", a: "You sign in with Facebook and choose the ad account and Page MAIRO may use. Campaigns are created in your account, where you can see, pause or stop them in Ads Manager. You can disconnect MAIRO at any time." },
      { q: "Does anything go live without my approval?", a: "No launch, new ad or budget increase happens without your yes, and MAIRO shows the exact ad, budget, schedule and destination first. On Scale you can let Autopilot make smaller changes inside limits you set; it never raises your total budget." },
      { q: "What do I need to get started?", a: "Just your website to see your first ad. To run it: a free account, a MAIRO plan, and a Meta ad account with a payment method and a Facebook Page. Online stores also need purchase tracking — MAIRO checks it before a sales campaign launches." },
    ],
  },
  closing: { title: ["Start with", "your website"] },
  builtFor: { label: "Built for", items: { "local-services": "Local services", appointments: "Appointments", "online-stores": "Online stores" } as Record<string, string> },
  mobileCta: "See my first ad",
  /** Shown above the footer on the Spanish page only: what is (and isn't) translated yet. */
  englishNote: null as string | null,
};

export type HomeCopy = typeof en;

const es: HomeCopy = {
  lang: "es",
  nav: {
    main: "Principal",
    how: "Cómo funciona",
    pricing: "Precios",
    signIn: "Iniciar sesión",
    cta: "Ver mi primer anuncio",
    switchTo: { locale: "en", href: "/", short: "EN", label: "English", aria: "View this page in English" },
  },
  start: {
    label: "Ver mi primer anuncio",
    inputLabel: "El sitio web de tu negocio",
    placeholder: "tunegocio.com",
    note: "Empieza con tu sitio web. Gratis, sin tarjeta y sin publicar nada. ¿No tienes sitio web?",
    describe: "Describe tu negocio",
  },
  hero: {
    label: "Publicidad con IA para Facebook e Instagram",
    title: "Tu departamento de publicidad con IA.",
    titleSoft: "Sin pagar una agencia.",
    body: "Conecta tu cuenta publicitaria de Meta, dile a MAIRO tu objetivo y tu presupuesto, y aprueba la estrategia. MAIRO crea los anuncios, lanza las campañas que apruebas y aprende de cada resultado.",
  },
  heroAd: {
    figure: "Un anuncio de muestra que MAIRO hizo para una marca ficticia, y los tres pasos de trabajar con MAIRO en él",
    sponsored: "Publicidad",
    sample: "Muestra",
    imageAlt: "Imagen de anuncio de muestra: un frasco de sérum ámbar y un frasco dosificador esmerilado sobre un fondo rosado",
    shopNow: "Comprar",
    caption: "Una piel que lo absorbe todo. Hidratación ligera que dura todo el día, hecha en pequeños lotes en Austin.",
    stepsLabel: "Trabajar con MAIRO en este anuncio",
    states: [
      { key: "make", step: "MAIRO crea el anuncio", title: "Hecho a partir de lumenskin.com", detail: "Imagen, título y texto para el feed de Instagram, en formato 4:5." },
      { key: "approve", step: "Tú lo apruebas", title: "Esperando tu aprobación", detail: "$20 al día · tu cuenta publicitaria de Meta · nada se publica hasta que digas que sí." },
      { key: "learn", step: "MAIRO lee el resultado", title: "Primeros 7 días: 11 compras a $12.73 cada una", detail: "Siguiente prueba: el mismo sérum en un video de 6 segundos, frente a este anuncio." },
    ],
    footnote: "Campaña de muestra para Lumen Skin, una marca ficticia. Las cifras muestran el diseño, no un resultado ni una promesa.",
  },
  work: {
    label: "El trabajo · anuncios de muestra para marcas ficticias",
    title: ["Ideas distintas,", "no un anuncio de cuatro maneras"],
    body: "MAIRO cambia la idea, no solo el color: la oferta, el problema, el producto o el resultado. Cada uno en el formato en que se publicará y con la razón por la que podría funcionar.",
    sample: "Muestra",
    sponsored: "Publicidad",
    items: {
      online: { headline: "El regalo que se usa cada mañana", idea: "Primero la oferta", why: "Empieza con la caja de regalo, porque un set listo para regalar es la razón para comprar ahora." },
      local: { headline: "¿Una fuga bajo el fregadero? Reparada hoy.", idea: "Primero el problema", why: "Abre con el problema por el que más llaman los clientes y lo resuelve en pocas palabras." },
      fitness: { headline: "Todo lo que necesitas. Nada que no.", idea: "Mostrar el producto", why: "Muestra exactamente lo que llega, para que quien está comparando no tenga que adivinar." },
      furniture: { headline: "Imagínalo en tu sala", idea: "Imaginar el resultado", why: "Una sala real, con luz de la tarde, para que la gente lo imagine en la suya antes de ver el precio." },
    },
    alts: {
      online: "Dos tazas de cerámica esmaltada, salvia y crema, un tazón óxido y una caja de regalo de cartón sobre una mesa de nogal.",
      local: "Tuberías cromadas y llaves de paso bajo un fregadero, con una llave inglesa y un trapo en el fondo del mueble.",
      fitness: "Dos mancuernas hexagonales negras y una botella de agua de acero azul sobre un piso de gimnasio de goma oscura.",
      furniture: "Un sofá de dos plazas verde salvia con un cojín óxido y una mesita redonda, con sol de la tarde entrando por la ventana.",
    },
  },
  how: {
    label: "Cómo funciona",
    title: "Tres pasos",
    example: "Ejemplo",
    steps: [
      { title: "Analiza", text: "MAIRO lee tu sitio web y lo que le cuentas: qué vendes, quién te compra y qué te hace diferente." },
      { title: "Crea", text: "Escribe la campaña y crea los anuncios (imágenes, títulos y textos) para que los apruebes o los cambies." },
      { title: "Mide", text: "Los publica en Facebook e Instagram, lee los resultados de Meta y te dice qué está funcionando." },
    ],
    readout: [
      { title: "Leyendo lumenskin.com", rows: [["Vende", "Cuidado de la piel · 12 productos"], ["Más vendido", "Sérum hidratante"], ["Clientes", "Mujeres de 25 a 45, Austin"], ["Diferencia", "Pequeños lotes, local"]] },
      { title: "Creando tus anuncios", rows: [["Título", "Una piel que lo absorbe todo."], ["Imagen", "Sérum sobre fondo rosa pálido"], ["Ubicaciones", "Feed de Instagram · Historias"], ["Estado", "Esperando tu aprobación"]] },
      { title: "Últimos 30 días", rows: [["Gastado", "$600"], ["Compras", "42"], ["Ingresos (Meta)", "$2,310"], ["Medición", "Funcionando"]] },
    ],
  },
  ask: {
    label: "Una IA · una conversación",
    title: "Di lo que quieres",
    body: "Un solo MAIRO que conoce tu negocio, recuerda lo que le dijiste y lee tus resultados reales. Hace el trabajo y te pregunta antes de gastar.",
    points: ["Recuerda tu zona, tu presupuesto y tus reglas", "Responde con tus cifras de Meta y te dice lo que no sabe", "Prepara el cambio; tú lo apruebas"],
    example: "Ejemplo · negocio ficticio",
    you: "Quiero más clientes.",
    thinking: "MAIRO está pensando",
    answer: "Tu costo por cliente potencial subió de $21 a $26 en las últimas dos semanas, sobre todo en “Limpiezas de primavera”. La gente hace menos clic: el mismo anuncio lleva cinco semanas publicado.",
    unknown: "Todavía no veo tus reservas, así que lo juzgo por clientes potenciales, no por trabajos cerrados.",
    prepared: "Preparado para tu aprobación",
    change: "Un anuncio nuevo para “Limpiezas de primavera”",
    changeDetail: "Se publica junto al actual para una prueba justa · dentro de tu zona de 20 millas · sin gasto extra",
    approve: "Aprobar",
    show: "Ver el anuncio",
    chips: ["Medición: funcionando", "Presupuesto: $40/día de $60 máx.", "Piloto automático: en pausa"],
    input: "Pregúntale a MAIRO lo que quieras…",
  },
  example: {
    label: "Ejemplo · negocio ficticio",
    title: ["Una frase entra,", "sale una campaña"],
    youType: "Tú escribes",
    prompt: "“Promociona nuestro nuevo sérum hidratante para mujeres de 25 a 45 cerca de Austin. $20 al día.”",
    brand: "Lumen Skin, una marca ficticia.",
    makes: "MAIRO crea",
    placement: "Feed de Instagram",
    imageAlt: "Imagen de anuncio de ejemplo: dos frascos de sérum sobre un fondo rosa pálido",
    headline: "Una piel que lo absorbe todo.",
    text: "Hidratación ligera que dura todo el día. Hecha en pequeños lotes en Austin.",
    waiting: "Esperando tu aprobación",
    after: "Después de 30 días",
    figures: [
      { label: "Gastado", value: "$600" },
      { label: "Compras", value: "42" },
      { label: "Ingresos", value: "$2,310" },
      { label: "Retorno de la inversión publicitaria", value: "3.85×" },
    ],
    footnote: "Cifras de muestra para una marca ficticia, para mostrar el diseño; no son un resultado ni una promesa. Tus propios números vienen de tu cuenta publicitaria de Meta.",
  },
  control: {
    title: "MAIRO maneja tus anuncios, tú mantienes el control",
    lines: [
      { t: "Tú apruebas cada dólar", s: "Nada se lanza ni gasta más sin tu sí." },
      { t: "Tu propia cuenta de Meta", s: "Las campañas se publican en tu cuenta publicitaria. Puedes verlo y detenerlo todo." },
      { t: "Dentro de tus límites", s: "Máximo diario, tu zona, tus reglas: se revisan antes de cada cambio." },
      { t: "Pausa cuando quieras", s: "Un toque detiene el piloto automático. MAIRO sigue observando y recomendando." },
    ],
  },
  versus: {
    label: "MAIRO o una agencia",
    title: "El trabajo de un equipo de publicidad, sin entregar las llaves",
    caption: "Cómo se compara MAIRO con una agencia típica",
    question: "Pregunta",
    agency: "Una agencia típica",
    rows: [
      ["Quién crea los anuncios", "Un equipo de cuentas, a su ritmo", "MAIRO, a partir de tu sitio web y tus resultados, listo en minutos"],
      ["Qué pagas", "A menudo una cuota mensual, a veces un porcentaje de tu inversión publicitaria", "Un solo plan fijo de MAIRO. Tu inversión publicitaria va a Meta, nunca a través de MAIRO"],
      ["De quién es la cuenta publicitaria", "A veces de ellos", "Siempre tuya: puedes verlo y detenerlo todo en el Administrador de anuncios"],
      ["Qué necesita tu sí", "Depende de la agencia", "Cada lanzamiento, cada anuncio nuevo y cada aumento de presupuesto"],
      ["Cómo mejora", "Informes y llamadas mensuales", "MAIRO lee tus resultados cada día y te propone la siguiente prueba para que la apruebes"],
    ],
    footnote: "Cada agencia es distinta; esto describe cómo se organiza el trabajo normalmente, no una agencia en particular.",
  },
  pricing: {
    label: "Precios",
    title: "Dos planes",
    body: "Ver tu primer anuncio es gratis. La suscripción es la tarifa de MAIRO por crear y manejar tus campañas. Tu inversión publicitaria va aparte: tú la decides y Meta la cobra a tu propia cuenta publicitaria.",
    most: "La mayoría de los negocios",
    perMonth: "/ mes",
    plusSpend: "+ tu inversión publicitaria en Meta, pagada a Meta",
    cta: "Ver mi primer anuncio",
    detailsLabel: "Detalles de los planes",
    compare: "Compara todo lo que incluye cada plan",
    chips: ["Tú apruebas cada lanzamiento", "Tu propia cuenta publicitaria de Meta", "Cancela cuando quieras"],
  },
  faq: {
    title: "Antes de empezar",
    items: [
      { q: "¿Quién paga los anuncios?", a: "Tú, directamente a Meta. La inversión publicitaria se cobra a tu propia cuenta publicitaria de Meta, con el presupuesto que apruebes. La suscripción de MAIRO va aparte y cubre crear y manejar tus campañas. MAIRO nunca se queda con una parte de tu inversión publicitaria." },
      { q: "¿Qué acceso tiene MAIRO a mi cuenta de Meta?", a: "Inicias sesión con Facebook y eliges la cuenta publicitaria y la página que MAIRO puede usar. Las campañas se crean en tu cuenta, donde puedes verlas, pausarlas o detenerlas en el Administrador de anuncios. Puedes desconectar MAIRO cuando quieras." },
      { q: "¿Se publica algo sin mi aprobación?", a: "Ningún lanzamiento, anuncio nuevo ni aumento de presupuesto ocurre sin tu sí, y MAIRO te muestra antes el anuncio, el presupuesto, el calendario y el destino exactos. En el plan Scale puedes dejar que el piloto automático haga cambios pequeños dentro de los límites que tú pongas; nunca sube tu presupuesto total." },
      { q: "¿Qué necesito para empezar?", a: "Solo tu sitio web para ver tu primer anuncio. Para publicarlo: una cuenta gratis, un plan de MAIRO y una cuenta publicitaria de Meta con un método de pago y una página de Facebook. Las tiendas en línea también necesitan la medición de compras; MAIRO la revisa antes de lanzar una campaña de ventas." },
    ],
  },
  closing: { title: ["Empieza con", "tu sitio web"] },
  builtFor: { label: "Hecho para", items: { "local-services": "Servicios locales", appointments: "Citas", "online-stores": "Tiendas en línea" } },
  mobileCta: "Ver mi primer anuncio",
  englishNote: "Por ahora, las páginas siguientes (tu primer anuncio, la cuenta y el panel) están en inglés.",
};

export const HOME_COPY: Record<Locale, HomeCopy> = { en, es };

/** The two plans' words, from the same entitlements the server enforces (console-home.tsx). */
export const PLAN_TEXT: Record<Locale, {
  start: (trialDays: number) => string;
  guidance: Record<string, string> | null;
  rows: {
    accounts: (n: number) => [string, string];
    credits: (n: number) => [string, string];
    changes: (autopilot: boolean) => [string, string];
    members: (n: number) => [string, string];
    campaigns: (n: number) => [string, string];
  };
}> = {
  en: {
    start: (d) => (d ? `${d}-day free trial, then monthly` : "Billed monthly from the day you start"),
    guidance: null,
    rows: {
      accounts: (n) => ["Meta ad accounts", n === 1 ? "1" : `Up to ${n}`],
      credits: (n) => ["AI creative credits a month", String(n)],
      changes: (a) => ["Changes to your ads", a ? "You approve them, or let Autopilot act inside your limits" : "MAIRO recommends; you approve each one"],
      members: (n) => ["Team members", n === 1 ? "Just you" : "Your team, with approval permissions"],
      campaigns: (n) => ["Campaigns", Number.isFinite(n) ? `Up to ${n}` : "Unlimited"],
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
      changes: (a) => ["Cambios en tus anuncios", a ? "Tú los apruebas, o dejas que el piloto automático actúe dentro de tus límites" : "MAIRO recomienda; tú apruebas cada uno"],
      members: (n) => ["Miembros del equipo", n === 1 ? "Solo tú" : "Tu equipo, con permisos de aprobación"],
      campaigns: (n) => ["Campañas", Number.isFinite(n) ? `Hasta ${n}` : "Ilimitadas"],
    },
  },
};

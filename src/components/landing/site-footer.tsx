import Link from "next/link";
import { Wordmark } from "@/components/wordmark";
import { LEGAL } from "@/lib/legal";
import type { Locale } from "@/lib/i18n/home";

// The public footer (v3 "Signal"): quiet, on the same near-black as the
// homepage, every link one tap away and every link to something that exists.
// Anchors point at the homepage's own sections (#how, #demo, #after) and the
// pricing page's (#faq, #integrations).

// The Spanish homepage's footer: the same links, labelled in Spanish (the
// pages they open are in English for now). Keyed by the English label.
const ES: Record<string, string> = {
  Product: "Producto",
  "How it works": "Cómo funciona",
  "Interactive demo": "Demo interactiva",
  "After you launch": "Después de lanzar",
  Pricing: "Precios",
  Resources: "Recursos",
  "See your free plan": "Ver tu plan gratis",
  "Free advertising tools": "Herramientas de publicidad gratis",
  "Help center": "Centro de ayuda",
  FAQ: "Preguntas frecuentes",
  Integrations: "Integraciones",
  "Built for": "Hecho para",
  "Local services": "Servicios locales",
  Appointments: "Citas",
  "Online stores": "Tiendas en línea",
  Company: "Empresa",
  "Sign in": "Iniciar sesión",
  Privacy: "Privacidad",
  Terms: "Términos",
  "Data deletion": "Eliminación de datos",
};

export function SiteFooter({ toolsLive = false, locale = "en", light = false }: { toolsLive?: boolean; locale?: Locale; light?: boolean }) {
  // The light homepage's footer: same links, on warm white.
  const c = light
    ? { foot: "border-[color:var(--lh-line)] bg-[color:var(--lh-bg)]", muted: "text-[color:var(--lh-ink-3)]", faint: "text-[color:var(--lh-ink-3)]", link: "text-[color:var(--lh-ink-2)]", hover: "hover:text-[color:var(--lh-ink)]", label: "lh-label" }
    : { foot: "border-[color:var(--v3-line)] bg-[color:var(--v3-ink)]", muted: "text-[color:var(--v3-text-3)]", faint: "text-white/35", link: "text-white/60", hover: "hover:text-white", label: "v3-label" };
  const say = (s: string) => (locale === "es" ? ES[s] ?? s : s);
  const columns: { h: string; l: [string, string][] }[] = [
    {
      h: "Product",
      l: [
        ["How it works", "/#how"],
        ["Interactive demo", "/#demo"],
        ["After you launch", "/#after"],
        ["Pricing", "/pricing"],
      ],
    },
    {
      h: "Resources",
      l: [
        ["See your free plan", "/preview"],
        ...(toolsLive ? ([["Free advertising tools", "/tools"]] as [string, string][]) : []),
        ["Help center", "/help"],
        ["FAQ", "/pricing#faq"],
        ["Integrations", "/pricing#integrations"],
      ],
    },
    {
      h: "Built for",
      l: [
        ["Local services", "/solutions/local-services"],
        ["Appointments", "/solutions/appointments"],
        ["Online stores", "/solutions/online-stores"],
      ],
    },
    { h: "Company", l: [["Sign in", "/sign-in"], ["Privacy", "/privacy"], ["Terms", "/terms"], ["Data deletion", "/data-deletion"]] },
  ];
  return (
    <footer className={`relative border-t ${c.foot}`}>
      <div className="mx-auto grid w-full max-w-[1320px] grid-cols-2 gap-10 px-5 py-16 sm:grid-cols-5 sm:px-10 lg:px-16">
        <div className="col-span-2 sm:col-span-1">
          <Wordmark href={null} light={light} className="text-[15px]" />
          <p className={`mt-4 max-w-[240px] text-[13px] leading-relaxed ${c.muted}`}>{locale === "es" ? "Una IA que maneja tus anuncios de Facebook e Instagram, con tu aprobación." : "One AI that runs your Facebook & Instagram ads, with your approval."}</p>
          <p className={`mt-4 text-[12.5px] ${c.muted}`}>
            {locale === "es" ? "Soporte" : "Support"}: <a href={`mailto:${LEGAL.contactEmail}`} className={`underline underline-offset-4 ${c.hover}`}>{LEGAL.contactEmail}</a>
          </p>
          <p className={`mt-4 text-[12px] leading-relaxed ${c.faint}`}>
            {LEGAL.productName} {locale === "es" ? "es operado por" : "is operated by"} {LEGAL.companyName}
            {LEGAL.companyAddress ? `, ${LEGAL.companyAddress}` : ""}
            <br />© {new Date().getFullYear()} {LEGAL.companyName}
          </p>
        </div>
        {columns.map((col) => (
          <div key={col.h}>
            <p className={c.label}>{say(col.h)}</p>
            {/* Each link a full 44px row on a phone; the desktop list stays tight. */}
            <ul className={`mt-2 text-[13.5px] ${c.link} sm:mt-4 sm:space-y-2.5`}>
              {col.l.map(([label, href]) => (
                <li key={label}>
                  <Link href={href} className={`flex min-h-11 items-center transition ${c.hover} sm:pointer-fine:inline sm:pointer-fine:min-h-0`}>{say(label)}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </footer>
  );
}

import type { Metadata } from "next";
import { ConsoleHome } from "@/components/landing/console-home";
import { SITE_NAME, siteUrl } from "@/lib/site";

// The homepage in Spanish: the same page as "/", every word from
// lib/i18n/home.ts. Reached from the language button in the header; a visitor
// who chose Spanish is sent here from "/" on later visits (src/proxy.ts).

const TITLE = "MAIRO — Tu departamento de publicidad con IA para Facebook e Instagram";
const DESCRIPTION =
  "MAIRO crea tus anuncios de Facebook e Instagram, lanza solo las campañas que apruebas en tu propia cuenta de Meta y aprende de cada resultado. Ve tu primer anuncio gratis.";

// openGraph and twitter replace the layout's whole objects, so each is complete here.
export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: "/es", languages: { en: "/", es: "/es", "x-default": "/" } },
  openGraph: { type: "website", siteName: SITE_NAME, title: TITLE, description: DESCRIPTION, url: `${siteUrl()}/es`, locale: "es_US", alternateLocale: ["en_US"] },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
};

export default function Page() {
  return <ConsoleHome locale="es" />;
}

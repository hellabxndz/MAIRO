import type { Metadata } from "next";
import { ConsoleHome } from "@/components/landing/console-home";

// The Spanish version is at /es; search engines are told the two are the same page.
export const metadata: Metadata = {
  alternates: { canonical: "/", languages: { en: "/", es: "/es", "x-default": "/" } },
};

// The homepage: MAIRO as a complete AI advertising team, shown with MAIRO's
// own interface (see components/landing/console-home.tsx). The page as it was
// before is kept at /landing/classic for comparison — see src/proxy.ts.

export default function Page() {
  return <ConsoleHome />;
}

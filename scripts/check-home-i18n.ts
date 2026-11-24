// Checks the homepage's Spanish version (/es) against the English one (/):
//
//   - Every sentence on the English page has a Spanish one (same shape, no
//     empty strings), and the Spanish words aren't English left in place.
//   - The Spanish page makes the same honest labels: samples say "Muestra",
//     fictional businesses say "ficticio/ficticia", figures aren't promises.
//   - Numbers in the sample figures are the same in both languages.
//   - Both pages show a language button naming the other language in that
//     language, with hreflang, and tell search engines about each other.
//   - Choosing Spanish is remembered, but crawlers always get English at "/".
//
//   npm run check:home-i18n   (pure; no database, no network)

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { HOME_COPY, PLAN_TEXT } from "@/lib/i18n/home";

let bad = 0;
const ok = (n: string, c: boolean, x = "") => {
  if (!c) {
    bad++;
    console.log(`  FAIL ${n} ${x}`);
  } else console.log(`  ok   ${n}`);
};
const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");

type Leaf = { path: string; en: unknown; es: unknown };
function pairs(en: unknown, es: unknown, path = "", out: Leaf[] = []): Leaf[] {
  if (en && typeof en === "object") {
    for (const k of new Set([...Object.keys(en), ...Object.keys((es as object) ?? {})])) {
      pairs((en as Record<string, unknown>)[k], (es as Record<string, unknown> | null)?.[k], path ? `${path}.${k}` : k, out);
    }
  } else out.push({ path, en, es });
  return out;
}

const { en, es } = HOME_COPY;
const leaves = pairs(en, es).filter((l) => !["lang", "englishNote", "nav.switchTo.locale", "nav.switchTo.href", "nav.switchTo.short", "nav.switchTo.label", "nav.switchTo.aria", "work.alts"].some((p) => l.path === p || l.path.startsWith(`${p}.`)) && !l.path.endsWith(".key"));

console.log("— every sentence has a Spanish one —");
{
  const missing = leaves.filter((l) => typeof l.en === "string" && (typeof l.es !== "string" || !l.es.trim()));
  ok(`all ${leaves.length} English strings have a Spanish one`, missing.length === 0, missing.map((m) => m.path).join(", "));
  // The same text in both is fine for brands, domains, numbers and formats only.
  const same = leaves.filter((l) => typeof l.en === "string" && l.en === l.es && !/^[\d$.,×%\s—–-]*$|^\$|lumenskin\.com|^Feed|^Stories/.test(l.en as string) && !/^\d/.test(l.en as string));
  ok("nothing English is left untranslated", same.length === 0, same.map((m) => `${m.path}=${m.en}`).join(" | "));
  const english = /\b(the|your|and|with|you|without|approve|campaign|business)\b/i;
  const leaks = leaves.filter((l) => typeof l.es === "string" && english.test(l.es) && !/lumenskin|Lumen Skin|MAIRO|Ads Manager/.test(l.es as string));
  ok("no common English words in the Spanish copy", leaks.length === 0, leaks.map((m) => `${m.path}: ${m.es}`).join(" | "));
  ok("Spanish addresses the owner as tú, not usted", leaves.every((l) => typeof l.es !== "string" || !/\busted(es)?\b|\bsu negocio\b/i.test(l.es)));
}

console.log("\n— the same honest labels —");
{
  ok("samples are labelled Muestra", es.heroAd.sample === "Muestra" && es.work.sample === "Muestra");
  ok("examples are labelled as fictional", /ficticio/.test(es.ask.example) && /ficticio/.test(es.example.label) && /ficticias/.test(es.work.label));
  ok("sample figures are not a result or a promise", /no (son )?un resultado ni una promesa/.test(es.example.footnote) && /no un resultado ni una promesa/.test(es.heroAd.footnote));
  ok("the readout cards say Ejemplo", es.how.example === "Ejemplo");
  const nums = (s: string) => (s.match(/\$?\d[\d,.]*/g) ?? []).join(" ");
  ok("the sample figures are the same numbers in both", en.example.figures.every((f, i) => f.value === es.example.figures[i].value) && en.heroAd.states.every((s, i) => nums(s.title + s.detail) === nums(es.heroAd.states[i].title + es.heroAd.states[i].detail)));
  ok("the readouts carry the same figures", en.how.readout.every((r, i) => nums(JSON.stringify(r.rows)) === nums(JSON.stringify(es.how.readout[i].rows))));
  ok("the agency comparison keeps its disclaimer", /no una agencia en particular/.test(es.versus.footnote));
  ok("the Spanish page says the next pages are in English", /en inglés/.test(es.englishNote ?? ""));
  ok("plan rows use the enforced numbers in both", PLAN_TEXT.es.rows.accounts(3)[1] === "Hasta 3" && PLAN_TEXT.en.rows.accounts(3)[1] === "Up to 3" && PLAN_TEXT.es.rows.campaigns(Infinity)[1] === "Ilimitadas");
  ok("a plan without a Spanish line falls back to its own", PLAN_TEXT.es.guidance?.UNKNOWN === undefined && /pt\.guidance\?\.\[p\.tier\] \?\? p\.spendGuidance/.test(read("src/components/landing/console-home.tsx")));
}

console.log("\n— the language button and search engines —");
{
  ok("English page offers “Español”, Spanish page offers “English”", en.nav.switchTo.label === "Español" && en.nav.switchTo.href === "/es" && es.nav.switchTo.label === "English" && es.nav.switchTo.href === "/");
  const sw = read("src/components/cinematic/home/language-switch.tsx");
  ok("the button carries hreflang and lang, and a label in the target language", /hrefLang=\{to\.locale\}/.test(sw) && /lang=\{to\.locale\}/.test(sw) && /aria-label=\{to\.aria\}/.test(sw) && /ver esta página en español/i.test(en.nav.switchTo.aria));
  ok("it's in the header on every screen size (not hidden on phones)", /<LanguageSwitch to=\{t\.switchTo\} \/>/.test(read("src/components/cinematic/home/nav.tsx")) && !/hidden[^"]*"[^>]*>\s*<LanguageSwitch/.test(read("src/components/cinematic/home/nav.tsx")));
  ok("the page root is marked with its language", /<div lang=\{t\.lang\}/.test(read("src/components/landing/console-home.tsx")));
  const esPage = read("src/app/es/page.tsx");
  ok("/es renders the same page in Spanish", /<ConsoleHome locale="es" \/>/.test(esPage));
  ok("each page names the other for search engines (hreflang)", /languages: \{ en: "\/", es: "\/es", "x-default": "\/" \}/.test(esPage) && /languages: \{ en: "\/", es: "\/es", "x-default": "\/" \}/.test(read("src/app/page.tsx")));
  ok("/es is in the sitemap", /path: "\/es"/.test(read("src/lib/site.ts")));
  const proxy = read("src/proxy.ts");
  ok("a visitor who chose Spanish is sent to /es from “/”", /cookies\.get\(LANG_COOKIE\)\?\.value === "es"/.test(proxy) && /to\.pathname = "\/es"/.test(proxy));
  ok("…but never a crawler, and ?lang=en always shows English", /if \(!bot &&/.test(proxy) && /searchParams\.get\("lang"\) !== "en"/.test(proxy));
  ok("choosing English clears the choice", es.nav.switchTo.locale === "en" && /\$\{LANG_COOKIE\}=\$\{to\.locale\}/.test(sw));
}

if (bad) {
  console.log(`\n${bad} check(s) failed.`);
  process.exit(1);
}
console.log("\nAll homepage language checks passed.");

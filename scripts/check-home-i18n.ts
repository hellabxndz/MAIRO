// Checks the homepage (/) and its Spanish version (/es):
//
//   - Every English sentence has a Spanish one (same shape, nothing empty,
//     no English left in place), addressing the owner as tú.
//   - Honest labels in both: the demo is "Interactive demo · Sample campaign",
//     the results are a labelled sample of a fictional brand, not a promise,
//     and the same numbers appear in both languages.
//   - The story is what the product does: launch only after approval, in the
//     owner's own Meta account; results read from Meta; a next test proposed
//     for approval.
//   - The hero: "Get started" opens the existing sign-up; "See it in action"
//     replays the demo; the headline and buttons are plain markup, not part
//     of the animation.
//   - The film: the finished frame is the first paint, it plays once and only
//     when motion is welcome, and it never talks to the server. The goal switch
//     is two real radio buttons (keyboard and touch).
//   - No particle backdrop on the homepage any more.
//   - The language button, hreflang and the remembered choice still work.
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
const skip = ["lang", "englishNote", "nav.switchTo"];
const leaves = pairs(en, es).filter((l) => !skip.some((p) => l.path === p || l.path.startsWith(`${p}.`)));

console.log("— every sentence has a Spanish one —");
{
  const missing = leaves.filter((l) => typeof l.en === "string" && (typeof l.es !== "string" || !l.es.trim()));
  ok(`all ${leaves.length} English strings have a Spanish one`, missing.length === 0, missing.map((m) => m.path).join(", "));
  const keep = /^[\d$.,×%\s—–/-]*$|^\$|LUMENSKIN\.COM|^Lumen Skin$|^Harbour Plumbing$/;
  const same = leaves.filter((l) => typeof l.en === "string" && l.en === l.es && !keep.test(l.en as string));
  ok("nothing English is left untranslated", same.length === 0, same.map((m) => `${m.path}=${m.en}`).join(" | "));
  const english = /\b(the|your|and|with|you|without|approve|campaign|business|sample)\b/i;
  const leaks = leaves.filter((l) => typeof l.es === "string" && english.test(l.es) && !/Lumen Skin|Harbour Plumbing|MAIRO/.test(l.es as string));
  ok("no common English words in the Spanish copy", leaks.length === 0, leaks.map((m) => `${m.path}: ${m.es}`).join(" | "));
  ok("Spanish addresses the owner as tú, not usted", leaves.every((l) => typeof l.es !== "string" || !/\busted(es)?\b|\bsu negocio\b/i.test(l.es)));
}

console.log("\n— the brief's words, and honest labels —");
{
  ok("hero copy as briefed", en.hero.title === "Run Facebook and Instagram ads without agency fees." && en.hero.sub === "Tell MAIRO what you want to sell and what you want to spend. It builds your campaign and launches it after you approve." && en.hero.primary === "Get started" && en.hero.secondary === "See it in action");
  ok("the demo is labelled “Interactive demo · Sample campaign”", en.demo.label === "Interactive demo · Sample campaign" && /Demo interactiva · Campaña de muestra/.test(es.demo.label));
  ok("the demo ends at “Ready for your approval”", en.demo.ready === "Ready for your approval" && es.demo.ready === "Listo para tu aprobación");
  ok("the two goals are “Get more sales” and “Get more leads”", en.demo.goals.sales.label === "Get more sales" && en.demo.goals.leads.label === "Get more leads");
  ok("the sales goal starts from “Promote my new collection”", en.demo.goals.sales.ask === "Promote my new collection");
  ok("switching goals changes the creative's words, headline and objective", (["text", "headline", "cta", "objective", "alt"] as const).every((k) => en.demo.goals.sales[k] !== en.demo.goals.leads[k]));
  ok("results are labelled as a sample of a fictional brand", /Sample results · fictional brand/.test(en.after.sample) && /muestra · marca ficticia/.test(es.after.sample));
  ok("…and not a promise", /not a promise/.test(en.after.note) && /no son una promesa/.test(es.after.note));
  const fig = en.after.figures.map((f) => f.value);
  ok("the sample figures add up ($140 / 11 = $12.73)", fig[0] === "$140" && fig[1] === "11" && fig[2] === "$12.73" && Math.abs(140 / 11 - 12.73) < 0.005);
  ok("the same numbers in both languages", en.after.figures.every((f, i) => f.value === es.after.figures[i].value) && en.demo.budget.replace(/\D/g, "") === es.demo.budget.replace(/\D/g, ""));
  ok("the story: launch after approval, own Meta account, results from Meta, next test for approval", /after you approve/.test(en.hero.sub) && /own Meta ad account/.test(en.hero.note) && /from Meta every day/.test(en.after.body) && /Nothing changes until you approve/.test(en.after.body) && /Nothing launches until you approve/.test(en.how.steps[2].text));
  ok("three steps: connect Meta, goal and budget, review and approve", en.how.steps.map((s) => s.title).join(" | ") === "Connect Meta | Choose your goal and budget | Review and approve");
  ok("no testimonials or customer counts on the page", !/testimonial|customers trust|businesses use|★/i.test(JSON.stringify(en)));
  ok("plan rows use the enforced numbers in both", PLAN_TEXT.es.rows.accounts(3)[1] === "Hasta 3" && PLAN_TEXT.en.rows.accounts(3)[1] === "Up to 3");
  ok("the Spanish page says the next pages are in English", /en inglés/.test(es.englishNote ?? ""));
}

console.log("\n— the hero and the film —");
{
  const page = read("src/components/landing/console-home.tsx");
  const actions = read("src/components/home-light/hero-actions.tsx");
  const film = read("src/components/home-light/hero-film.tsx");
  ok("“Get started” opens the existing sign-up", /href="\/sign-up"/.test(actions) && /cta: "sign_up"/.test(actions));
  ok("“See it in action” goes to the demo and replays it", /href="#demo"/.test(actions) && /dispatchEvent\(new Event\(REPLAY_EVENT\)\)/.test(actions) && /id="demo"/.test(film));
  ok("the headline is plain markup beside the film, not inside it", /<h1 id="hero-title"/.test(page) && !/<h1/.test(film));
  ok("the first paint is the finished frame", /useState\(DONE\)/.test(film));
  ok("it plays once, when in view, and only when motion is welcome", /io\.disconnect\(\);\s*play\(\)/.test(film) && /if \(reducedMotion\(\)\) return;/.test(film));
  ok("6–8 seconds from goal to the hold", (() => { const m = film.match(/\[8, (\d+)\]/); return Boolean(m) && Number(m![1]) >= 6000 && Number(m![1]) <= 8000; })());
  ok("a replay control", /onClick=\{play\}/.test(film) && /\{t\.replay\}/.test(film));
  ok("the goal switch is two real radio buttons", (film.match(/type="radio"/g) ?? []).length === 1 && /GOALS\.map/.test(film) && /<fieldset/.test(film) && /<legend className="sr-only">/.test(film));
  ok("the sample ads use real photographs with recorded public-domain sources", /photo-serum\.jpg/.test(film) && /photo-plumbing\.jpg/.test(film) && /HOMEPAGE_PHOTOS[\s\S]*CC0[\s\S]*rawpixel\.com\/image\/11515788[\s\S]*rawpixel\.com\/image\/3305350/.test(read("src/components/home/showcase-photos.ts")));
  ok("the photo files exist", ["public/showcase/photo-serum.jpg", "public/showcase/photo-plumbing.jpg"].every((f) => read(f).length > 5000));
  ok("both pictures are loaded (the second just after first paint), so the switch is immediate", /setTimeout\(\(\) => setBoth\(true\), 1200\)/.test(film) && /GOALS\.filter\(\(k\) => k === "sales" \|\| both \|\| goal === k\)\.map\(\(k\) => \(\s*<Image/.test(film));
  ok("the demo never talks to the server", !/fetch\(|Action\(|"use server"/.test(film));
  ok("every animation and film transition is declared only when motion is welcome", (() => {
    const css = read("src/app/globals.css");
    const block = css.slice(css.indexOf("/* ---- light homepage"));
    const inWelcome = (at: number) => {
      const media = block.lastIndexOf("@media", at);
      const frames = block.lastIndexOf("@keyframes", at);
      return media > frames && block.startsWith("@media (prefers-reduced-motion: no-preference)", media);
    };
    const anims = [...block.matchAll(/animation: lh-/g)].map((m) => m.index!);
    return anims.length >= 10 && anims.every(inWelcome) && inWelcome(block.indexOf("transition: opacity 520ms"));
  })());
  const backdrop = read("src/components/home-light/backdrop.tsx");
  ok("the futuristic backdrop is decorative only: hidden from screen readers, no canvas or script", (backdrop.match(/aria-hidden/g) ?? []).length >= 3 && !/<canvas|use client|useEffect/.test(backdrop));
  ok("the backdrop sits behind the hero, the film and the features", /<PageBackdrop \/>/.test(page) && /<FilmBackdrop \/>/.test(film) && /<FeaturesBackdrop \/>/.test(read("src/components/home-light/sections.tsx")));
  ok("the headline is centred above the film", /mx-auto flex max-w-\[860px\] flex-col items-center text-center/.test(page) && page.indexOf("<h1") < page.indexOf("<HeroFilm"));
  ok("six features, each one that works today", ["studio", "score", "analyzer", "spend", "tracking", "ask"].every((k) => k in en.features) && /fictional/.test(en.features.note));
  ok("scroll reveals never hide anything without script", /\.lh-armed \[data-lh-reveal\]:not\(\.is-seen\)/.test(read("src/app/globals.css")) && /root\.classList\.add\("lh-armed"\)/.test(read("src/components/home-light/reveal.tsx")));
  ok("no particle backdrop or dark stage on the homepage", !/CinematicBackdrop|cinematic\/home|v3-ink/.test(page));
  ok("light colours only: warm white, silver, graphite, lime", /--lh-bg: #faf8f4/.test(read("src/app/globals.css")) && /--lh-lime: #c4f034/.test(read("src/app/globals.css")) && /color-scheme: light/.test(read("src/app/globals.css")));
}

console.log("\n— the language button and search engines —");
{
  ok("English page offers “Español”, Spanish page offers “English”", en.nav.switchTo.label === "Español" && en.nav.switchTo.href === "/es" && es.nav.switchTo.label === "English" && es.nav.switchTo.href === "/");
  const sw = read("src/components/home-light/language-switch.tsx");
  ok("the button carries hreflang and lang, and a label in the target language", /hrefLang=\{to\.locale\}/.test(sw) && /lang=\{to\.locale\}/.test(sw) && /aria-label=\{to\.aria\}/.test(sw));
  ok("it's in the header on every screen size", /<LanguageSwitch to=\{t\.switchTo\} \/>/.test(read("src/components/home-light/nav.tsx")));
  ok("the page root is marked with its language", /<div lang=\{t\.lang\}/.test(read("src/components/landing/console-home.tsx")));
  const esPage = read("src/app/es/page.tsx");
  ok("/es renders the same page in Spanish", /<ConsoleHome locale="es" \/>/.test(esPage));
  ok("each page names the other for search engines (hreflang)", /languages: \{ en: "\/", es: "\/es", "x-default": "\/" \}/.test(esPage) && /languages: \{ en: "\/", es: "\/es", "x-default": "\/" \}/.test(read("src/app/page.tsx")));
  const proxy = read("src/proxy.ts");
  ok("a visitor who chose Spanish is sent to /es — never a crawler, and ?lang=en wins", /cookies\.get\(LANG_COOKIE\)\?\.value === "es"/.test(proxy) && /if \(!bot &&/.test(proxy) && /searchParams\.get\("lang"\) !== "en"/.test(proxy));
}

if (bad) {
  console.log(`\n${bad} check(s) failed.`);
  process.exit(1);
}
console.log("\nAll homepage checks passed.");

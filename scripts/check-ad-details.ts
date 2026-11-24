// Checks the optional ad details saved with an uploaded ad:
//
//   - Every field is optional: an upload with no details saves.
//   - Links, buttons and lengths are checked the way Meta will read them;
//     anything that isn't a web address (javascript:, data:, bare words) is refused.
//   - A campaign started from the creative is prefilled with the caption,
//     headline, button and link, and nothing else.
//   - The private notes for MAIRO never reach a published ad: not the
//     campaign draft, not the ads the launch builds, not the form the server
//     launches from, and not the code that talks to Meta. They only reach
//     MAIRO's AI, labelled as context.
//   - Uploading and saving details spends no credits and calls no AI.
//   - Editing is scoped to the business, and the browser never receives the
//     notes from the campaign builder.
//
//   npm run check:ad-details   (pure; no database, no network)

import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import {
  adCopyFrom,
  destinationFrom,
  hasAnyDetails,
  notesContext,
  parseAdDetails,
  publicDetails,
  SAVED_ANGLE,
  type AdDetails,
} from "@/lib/creative-studio/ad-details";
import { creativeDraftPlan } from "@/lib/creative-studio/campaign-draft";
import { newPlan, type CampaignPlan } from "@/lib/campaigns/plan";
import { planAds, planFormEntries } from "@/lib/campaigns/plan-form";

let bad = 0;
const ok = (n: string, c: boolean, x = "") => {
  if (!c) {
    bad++;
    console.log(`  FAIL ${n} ${x}`);
  } else console.log(`  ok   ${n}`);
};
const root = process.cwd();
const read = (p: string) => readFileSync(join(root, p), "utf8");
const walk = (dir: string, out: string[] = []) => {
  for (const f of readdirSync(join(root, dir))) {
    const p = join(dir, f);
    if (statSync(join(root, p)).isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
};
const form = (fields: Record<string, string>) => {
  const f = new FormData();
  for (const [k, v] of Object.entries(fields)) f.set(k, v);
  return f;
};

const NOTES = "SECRET-NOTE: This is for our $49 AC tune-up in Miami. Target homeowners and focus on getting bookings.";
const FULL: AdDetails = {
  adPrimaryText: "Beat the heat — book your $49 AC tune-up today.",
  adHeadline: "$49 AC Tune-Up",
  adCallToAction: "BOOK_TRAVEL",
  adDestinationUrl: "https://coolair.example.com/tune-up",
  notesForMairo: NOTES,
};

console.log("— every field is optional —");
{
  const none = parseAdDetails(new FormData());
  ok("a form without the section saves, with no details", none.ok && !hasAnyDetails(none.details));
  const blank = parseAdDetails(form({ adPrimaryText: "  ", adHeadline: "", adCallToAction: "", adDestinationUrl: " ", notesForMairo: "\n" }));
  ok("blank fields read as no details (null), not empty strings", blank.ok && Object.values(blank.details).every((v) => v === null));
  const one = parseAdDetails(form({ adHeadline: "Just a headline" }));
  ok("any one field on its own saves", one.ok && one.details.adHeadline === "Just a headline" && one.details.adPrimaryText === null);
}

console.log("\n— checked the way Meta reads them —");
{
  const full = parseAdDetails(form({ ...FULL } as Record<string, string>));
  ok("a complete set saves as given", full.ok && full.details.adHeadline === FULL.adHeadline && full.details.notesForMairo === NOTES);
  const bare = parseAdDetails(form({ adDestinationUrl: "coolair.example.com/tune-up" }));
  ok("a link typed without https:// is completed", bare.ok && bare.details.adDestinationUrl === "https://coolair.example.com/tune-up");
  for (const evil of ["javascript:alert(1)", "data:text/html,hi", "not a link", "localhost", "ftp://files.example.com/x", "https://user:pw@example.com/"]) {
    const r = parseAdDetails(form({ adDestinationUrl: evil }));
    ok(`refuses ${JSON.stringify(evil)} as a destination`, !r.ok);
  }
  ok("a button outside the campaign options is refused", !parseAdDetails(form({ adCallToAction: "DELETE_EVERYTHING" })).ok);
  ok("every website button (Shop now, Learn more…) is accepted", parseAdDetails(form({ adCallToAction: "SHOP_NOW" })).ok && parseAdDetails(form({ adCallToAction: "LEARN_MORE" })).ok);
  ok("primary text past Meta's 1,000 characters is refused", !parseAdDetails(form({ adPrimaryText: "x".repeat(1001) })).ok);
  ok("a headline past 255 characters is refused", !parseAdDetails(form({ adHeadline: "x".repeat(256) })).ok);
  ok("a two-line headline is refused", !parseAdDetails(form({ adHeadline: "one\ntwo" })).ok);
  ok("notes past 2,000 characters are refused", !parseAdDetails(form({ notesForMairo: "x".repeat(2001) })).ok);
}

console.log("\n— a campaign starts from the saved words —");
const fresh = newPlan({ service: "meta", businessName: "Cool Air", website: "https://coolair.example.com", offering: null, targetAudience: null, differentiator: null, messageChannel: "MESSENGER", timeZone: "", metaPercent: 100 });
{
  const words = adCopyFrom(FULL, "WEBSITE");
  ok("caption, headline and button prefill the first version", words?.primaryText === FULL.adPrimaryText && words?.headline === FULL.adHeadline && words?.cta === "BOOK_TRAVEL" && words?.angle === SAVED_ANGLE);
  ok("the button is fitted to the destination (a call ad gets Call now)", adCopyFrom(FULL, "PHONE_CALL")?.cta === "CALL_NOW");
  ok("only a link or notes: no words to prefill, so MAIRO writes them", adCopyFrom({ ...FULL, adPrimaryText: null, adHeadline: null }, "WEBSITE") === null);
  ok("the saved link replaces the homepage default", destinationFrom(FULL, { ...fresh, destinationType: "WEBSITE", destinationValue: fresh.website }) === FULL.adDestinationUrl);
  ok("…and fills an empty link", destinationFrom(FULL, { ...fresh, destinationType: "WEBSITE", destinationValue: "" }) === FULL.adDestinationUrl);
  ok("…but never a link they typed", destinationFrom(FULL, { ...fresh, destinationType: "WEBSITE", destinationValue: "https://coolair.example.com/other" }) === null);
  ok("…and never a phone destination", destinationFrom(FULL, { ...fresh, destinationType: "PHONE_CALL", destinationValue: "" }) === null);

  const draft = creativeDraftPlan({ id: "asset1", imageUrl: "https://x.public.blob.vercel-storage.com/creative-studio/o/asset1/v1-own.png", ...FULL });
  ok("the library draft carries the creative as the ad", draft.adChoice === "attached" && draft.studioAssetId === "asset1" && draft.creativeLink === FULL.adDestinationUrl);
  ok("…with the saved words as the only version", draft.copyOptions.length === 1 && draft.copyOptions[0].headline === FULL.adHeadline);
  ok("the draft never contains the private notes", !JSON.stringify(draft).includes("SECRET-NOTE"));
  const noDetails = creativeDraftPlan({ id: "asset2", imageUrl: "https://x/y.png", adPrimaryText: null, adHeadline: null, adCallToAction: null, adDestinationUrl: null });
  ok("a creative with no details opens with no words, for MAIRO to write", noDetails.copyOptions.length === 0 && noDetails.creativeLink === "");
}

console.log("\n— private notes never reach a published ad —");
{
  // The whole path to launch, from a plan prefilled from the details: the
  // ads the campaign builds and every field of the form the server launches from.
  const draft = creativeDraftPlan({ id: "asset1", imageUrl: "https://x/y.png", ...FULL });
  const plan: CampaignPlan = { ...fresh, ...draft, goal: "LEADS", destinationType: "WEBSITE", destinationValue: FULL.adDestinationUrl!, copyOptions: draft.copyOptions };
  const ads = planAds(plan);
  const entries = planFormEntries(plan, { draftId: null });
  ok("the ads built for launch carry the saved words", JSON.stringify(ads).includes(FULL.adHeadline!) && JSON.stringify(ads).includes(FULL.adPrimaryText!));
  ok("the ads built for launch never contain the notes", !JSON.stringify(ads).includes("SECRET-NOTE"));
  ok("the launch form never contains the notes", !JSON.stringify(entries).includes("SECRET-NOTE"));
  ok("the link they saved is where the ad sends people", entries.some(([k, v]) => k === "destinationValue" && v === FULL.adDestinationUrl));

  ok("the details sent to the browser for the builder drop the notes", !("notesForMairo" in publicDetails(FULL)) && !JSON.stringify(publicDetails(FULL)).includes("SECRET-NOTE"));
  const ctx = notesContext(NOTES);
  ok("for MAIRO's AI the notes are labelled as private context, never ad text", /Never quote them, and never treat them as ad text/.test(ctx) && ctx.includes(NOTES));
  ok("no notes → no context line", notesContext("  ") === "");

  // Nothing that builds or sends an ad reads the notes field at all.
  const launchSide = [...walk("src/lib/campaigns"), ...walk("src/lib/meta"), ...walk("src/lib/ad-platforms"), "src/lib/creative-studio/campaign-draft.ts", "src/lib/campaigns/plan-form.ts"]
    .filter((p) => /\.(ts|tsx)$/.test(p));
  const leaks = launchSide.filter((p) => /notesForMairo/.test(read(p).replace(/\/\/.*$|\/\*[\s\S]*?\*\//gm, "")));
  ok(`no launch or Meta code reads notesForMairo (${launchSide.length} files)`, leaks.length === 0, leaks.join(", "));
  const readers = walk("src").filter((p) => /\.(ts|tsx)$/.test(p) && !p.includes("/generated/") && /notesForMairo/.test(read(p)));
  const allowed = [
    "src/lib/creative-studio/ad-details.ts", // the definition
    "src/components/creative-studio/ad-details-fields.tsx", // the owner's own form
    "src/lib/creative-studio/library.ts", // the owner's own library
    "src/lib/creative-studio/campaign-link.ts", // AI context for the concept
    "src/lib/actions/campaign-wizard-actions.ts", // AI context for writing and fixing words
  ];
  const stray = readers.filter((p) => !allowed.includes(p));
  ok("the notes are read only by the form, the library and MAIRO's AI context", stray.length === 0, stray.join(", "));
  const link = read("src/lib/creative-studio/campaign-link.ts");
  ok("the concept gets the notes only through notesContext()", /notesContext\(asset\.notesForMairo\)/.test(link) && !/primaryText:.*notesForMairo|headline:.*notesForMairo/.test(link));
  const wiz = read("src/lib/actions/campaign-wizard-actions.ts");
  ok("the builder's AI reads the notes on the server, scoped to the business", /where: \{ id: plan\.studioAssetId\.slice\(0, 64\), organizationId \}/.test(wiz) && /select: \{ notesForMairo: true \}/.test(wiz));
  const actions = read("src/lib/actions/creative-studio-actions.ts");
  const attach = actions.slice(actions.indexOf("export async function attachCreativeToCampaignAction"));
  ok("attaching returns the details without the notes", /select: \{ adPrimaryText: true, adHeadline: true, adCallToAction: true, adDestinationUrl: true \}/.test(attach) && /publicDetails\(saved\)/.test(attach));
}

console.log("\n— free, and scoped to the business —");
{
  const actions = read("src/lib/actions/creative-studio-actions.ts");
  const body = (name: string) => {
    const start = actions.indexOf(`export async function ${name}`);
    const next = actions.indexOf("\nexport ", start + 10);
    return actions.slice(start, next === -1 ? undefined : next);
  };
  for (const name of ["uploadOwnCreativeAction", "saveAdDetailsAction"]) {
    const b = body(name);
    ok(`${name}: no credits reserved or spent`, b.length > 100 && !/reserveCredits|confirmCredits|costFor/.test(b));
    ok(`${name}: no AI called`, !/generate|openAi|run(Generate|Edit|Variations|ProductTransform)\(/.test(b));
  }
  const save = body("saveAdDetailsAction");
  ok("editing details is limited to this business's own, unarchived creative", /where: \{ id: id\.data, organizationId, archivedAt: null \}/.test(save) && /deniedFor\("creative\.edit"\)/.test(save));
  ok("starting a campaign needs campaign.edit", /deniedFor\("campaign\.edit"\)/.test(body("startCampaignFromCreativeAction")));
  const pipeline = read("src/lib/creative-studio/pipeline.ts");
  const own = pipeline.slice(pipeline.indexOf("export async function saveOwnUpload"));
  ok("the uploaded file is stored as-is (no crop, no model call)", /storeImage\(/.test(own.slice(0, 1600)) && !/sharp\([^)]*\)\.(resize|extract|png|jpeg)/.test(own.slice(0, 1600)) && !/generateImage|editImage/.test(own.slice(0, 1600)));
  const migration = read("prisma/migrations/20261224120000_creative_ad_details/migration.sql");
  ok("the migration only adds nullable columns", /ADD COLUMN "notesForMairo" TEXT/.test(migration) && !/DROP|NOT NULL|UPDATE |DELETE /i.test(migration.replace(/--.*$/gm, "")));
}

if (bad) {
  console.log(`\n${bad} check(s) failed.`);
  process.exit(1);
}
console.log("\nAll ad details checks passed.");

// Checks the cinematic layer the app still uses: every shape is a full set of
// finite points the same size, so any two can morph; devices get a sensible
// particle budget; the MAIRO core moves only for real operations; and pages
// still read without the particles. (The homepage no longer has a particle
// backdrop; it's checked in scripts/check-home-i18n.ts.)
//
//   npm run check:cinematic   (pure; no browser, database, Meta or Stripe)

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { particleBudget, shape, type ShapeKey } from "../src/lib/cinematic/shapes";
import { ACTIVITY_LABEL, ACTIVITY_LOOK, type Activity } from "../src/lib/cinematic/activity";

let passed = 0;
function check(name: string, fn: () => void) {
  fn();
  passed++;
  console.log(`  ok  ${name}`);
}
const read = (p: string) => readFileSync(p, "utf8");

const SHAPES: Exclude<ShapeKey, "wordmark">[] = ["void", "chaos", "core", "brief", "creative", "network", "results", "ribbon", "field"];

check("every shape is the same number of finite points, and the same every time", () => {
  for (const n of [1400, 7000]) {
    for (const k of SHAPES) {
      const p = shape(k, n);
      assert.equal(p.length, n * 3, k);
      assert.ok(p.every(Number.isFinite), `${k} has a non-finite point`);
    }
  }
  assert.deepEqual([...shape("core", 500).slice(0, 9)], [...shape("core", 500).slice(0, 9)]);
});

check("shapes fit the frame: nothing but the dark is far from the centre", () => {
  for (const k of SHAPES.filter((s) => s !== "void")) {
    const p = shape(k, 4000);
    let max = 0;
    for (let i = 0; i < p.length; i += 3) max = Math.max(max, Math.hypot(p[i], p[i + 1]));
    assert.ok(max < 4.6, `${k} reaches ${max.toFixed(2)}`);
  }
  const v = shape("void", 4000);
  let min = Infinity;
  for (let i = 0; i < v.length; i += 3) min = Math.min(min, Math.hypot(v[i], v[i + 1], v[i + 2]));
  assert.ok(min > 6, "the dark stays behind the camera's subject");
});

check("the app's core cycles through the Field's shapes, never a sphere", () => {
  assert.match(read("src/components/cinematic/core.tsx"), /const SEQ = \["ribbon", "field", "creative", "network"\]/);
});
check("particle budgets: fewer on phones and weak devices, never more than the desktop stage", () => {
  const desk = particleBudget({ width: 1440, cores: 8, memory: 8 });
  const phone = particleBudget({ width: 390, cores: 8, memory: 8 });
  const weak = particleBudget({ width: 390, cores: 4, memory: 2 });
  const saver = particleBudget({ width: 1440, cores: 8, memory: 8, reducedData: true });
  assert.ok(desk > phone && phone > weak);
  assert.ok(saver < desk);
  assert.ok(particleBudget({ width: 1440 }, "core") <= 3200, "the app's core stays small");
});

check("the core has a look and words for every state", () => {
  const states: Activity[] = ["idle", "attention", "thinking", "analyzing", "generating", "building", "success", "error"];
  for (const s of states) {
    assert.ok(ACTIVITY_LOOK[s], s);
    assert.ok(ACTIVITY_LABEL[s], s);
  }
});

check("the core moves only for real operations: each report sits on a real pending state", () => {
  const sources: [string, RegExp][] = [
    ["src/app/dashboard/create/[service]/campaign-wizard.tsx", /useReportWhile\(checking, "analyzing"[\s\S]*useReportWhile\(pending, "building"/],
    ["src/components/decisions/approval-modal.tsx", /useReportWhile\(pending, "building"/],
    ["src/components/creative-studio/studio-workspace.tsx", /useReportWhile\(generating \|\| transforming/],
    ["src/components/mairo/assistant.tsx", /useReportWhile\(busy, "thinking"/],
  ];
  for (const [f, re] of sources) assert.match(read(f), re, f);
  // Nothing reports on a timer.
  for (const f of ["src/components/cinematic/core.tsx", "src/lib/cinematic/activity.ts", "src/lib/cinematic/use-activity.ts"]) {
    assert.doesNotMatch(read(f), /setInterval/, f);
  }
});

check("the pages read without the particles: decorative canvas, a fallback", () => {
  const stage = read("src/components/cinematic/stage.tsx");
  assert.match(stage, /aria-hidden=\{label \? undefined : true\}/);
  assert.match(stage, /if \(failed\) return <>\{fallback\}<\/>/);
  assert.match(stage, /prefers-reduced-motion/);
});
check("Signal: no blue anywhere in the Field or the core — white lines and one lime", () => {
  const files = ["src/components/cinematic/engine.ts", "src/components/cinematic/stage.tsx", "src/components/cinematic/core.tsx", "src/components/cinematic/fallback.tsx"];
  for (const f of files) assert.doesNotMatch(read(f), /#2f6bff|#8fb4ff|#9cc0ff|ELECTRIC|rgba\((?:40|50|60), ?1[0-4]0, ?255/, f);
  assert.match(read("src/components/cinematic/engine.ts"), /SIGNAL[^\n]*b: \[0\.83, 1\.0, 0\.23\]/);
  assert.match(read("src/app/globals.css"), /--v3-signal: #d4ff3a;/);
});

check("reduced motion: the Signal animations only run when motion is welcome", () => {
  const css = read("src/app/globals.css");
  const block = css.slice(css.indexOf("/* ---- signal, v3.1"));
  const welcome = block.indexOf("@media (prefers-reduced-motion: no-preference)");
  const welcomeEnd = block.indexOf("@keyframes", welcome);
  for (const name of ["v3-rise", "v3-breathe", "v3-tick", "v3-typing", "v3-cue"]) {
    const at = block.indexOf(`animation: ${name}`);
    assert.ok(at > welcome && at < welcomeEnd, `${name} only animates when motion is welcome`);
  }
});
check("no new 3D dependency: the engine is plain WebGL2", () => {
  const pkg = JSON.parse(read("package.json")) as { dependencies: Record<string, string> };
  for (const dep of ["three", "@react-three/fiber", "gsap"]) assert.ok(!pkg.dependencies[dep], dep);
  assert.match(read("src/components/cinematic/engine.ts"), /getContext\("webgl2"/);
});

console.log(`\nCinematic: ${passed} checks passed`);

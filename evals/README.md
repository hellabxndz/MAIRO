# MAIRO intelligence evaluation

Runs MAIRO's real production logic for simulated businesses and writes a founder's report.

```bash
npm run eval:mairo                                   # every scenario in evals/scenarios/
npm run eval:mairo -- junk-removal hvac              # only these
EVAL_SIMULATE_FOR="junk-removal roofing" npm run eval:mairo   # 30-day simulation for these
EVAL_SIMULATE="A:manual C:autopilot" npm run eval:mairo -- junk-removal
```

- **New niche, goal, budget or close rate:** copy a file in `evals/scenarios/` and edit it.
- **Real AI:** set `ANTHROPIC_API_KEY` in the environment first (in a cloud session: the environment's settings → environment variable, then a new session). Without it every AI step records MAIRO's exact prompt and shows MAIRO's own fallback, clearly labelled. With it, each AI scenario also runs twice for a consistency check.
- **Output:** `evals/runs/<timestamp>/report.md`, `report.html`, and the raw JSON per business.
- **Grades:** `evals/assessment.md` is the evaluator's judgement for the baseline run; update it when you re-grade.

Safe by construction: local database only (refuses a hosted one), Meta is a recording stand-in, emails and texts are captured in-process, nothing is published, spent or sent.

Baseline: `evals/runs/baseline-2026-12-15/` (no AI key available — AI steps not executed).
Re-test after fixing the lead-form build and lead counting: `evals/runs/after-fixes-2026-12-15/` (its own `assessment.md` compares the two).
After lead optimization, owner economics, industry playbooks, alerts and template fixes: `evals/runs/improved-2026-12-15/` — **68/100** (baseline 32), every business simulated in four set-ups; its `assessment.md` lists what still stands between it and 80 (the AI can't be graded without `ANTHROPIC_API_KEY`; calls/website/shop campaigns without a pixel still buy clicks; Meta acceptance unverified).
Lead campaigns on Meta's instant form (the four lead-form businesses): `evals/runs/instant-forms-2026-12-15/` — `OUTCOME_LEADS` / `LEAD_GENERATION` on a form MAIRO creates on the Page; overall still 68 (Meta configuration 65 → 70).
Call ads (HVAC): `evals/runs/call-ads-2026-12-15/` — `OUTCOME_LEADS` / `PHONE_CALL` / `QUALITY_CALL`, calls counted as results; overall 68 (Meta configuration 70 → 75).
Website businesses without tracking (med spa, clothing shop): `evals/runs/website-tracking-2026-12-15/` — the med spa's plan uses a form; the shop's campaign is held and rebuilt as `OUTCOME_SALES` / Purchase the day tracking works; overall 69 (Meta configuration 75 → 85).

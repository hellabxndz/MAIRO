#!/usr/bin/env bash
# MAIRO evaluation: runs MAIRO's real production logic for simulated
# businesses and writes the raw outputs and a founder's report.
#
#   npm run eval:mairo                         # every scenario in evals/scenarios
#   npm run eval:mairo -- junk-removal hvac    # only these
#   EVAL_SIMULATE="A:manual C:manual C:autopilot" npm run eval:mairo -- junk-removal
#
# Safe by construction: LOCAL database only; Meta is a recording stand-in
# (scripts/eval/fake-meta-recorder.mjs); AI requests go through a recorder
# (scripts/eval/ai-recorder.mjs) that only reaches Anthropic when
# ANTHROPIC_API_KEY is set; emails and texts are captured, never sent.
# Nothing is published, spent or sent to a customer.
#
# Scenarios are JSON files in evals/scenarios/ (copy one to make a new niche,
# goal or budget). Output: evals/runs/<timestamp>/.
set -euo pipefail
cd "$(dirname "$0")/../.."

RUN_ID="${EVAL_RUN_ID:-$(date -u +%Y%m%dT%H%M%SZ)}"
OUT="evals/runs/$RUN_ID"
SIMULATE="${EVAL_SIMULATE:-A:manual B:manual C:manual C:autopilot}"
SIMULATE_FOR="${EVAL_SIMULATE_FOR:-junk-removal}"
mkdir -p "$OUT"
LOGS="$OUT/logs"; mkdir -p "$LOGS"

set -a; [ -f .env.local ] && . ./.env.local; set +a
if echo "${DATABASE_URL:-}" | grep -Eq 'neon\.tech|vercel|amazonaws'; then echo "Refusing: DATABASE_URL is not a local database." >&2; exit 1; fi

LIVE_KEY="${ANTHROPIC_API_KEY:-}"
export ANTHROPIC_API_KEY="${LIVE_KEY:-eval-record-only}"
export EVAL_BASE_URL=http://localhost:3200 EVAL_AI_URL=http://localhost:12117 EVAL_META_URL=http://localhost:12118

up() { curl -s -o /dev/null "$1" 2>/dev/null; }
start() { # name port command...
  local port=$2; shift 2
  if ! up "http://localhost:$port/__log" && ! up "http://localhost:$port/"; then nohup "$@" > "$LOGS/$port.log" 2>&1 & sleep 1; fi
}
start ai 12117 node scripts/eval/ai-recorder.mjs 12117
start meta 12118 node scripts/eval/fake-meta-recorder.mjs 12118
start blob 12113 node scripts/e2e/fake-blob.mjs 12113
if up http://localhost:3200/; then
  # Reusing a server started earlier: it serves whatever was built then.
  echo "Note: reusing the app already running on :3200 — stop it first if you rebuilt since (pkill -f next-server)." >&2
else
  [ -d .next ] || npx next build > "$LOGS/build.log" 2>&1
  AUTH_TRUST_HOST=true ANTHROPIC_BASE_URL=http://localhost:12117/v1 META_FAKE_GRAPH=http://localhost:12118 META_APP_ID=123456 META_APP_SECRET=eval \
  BLOB_READ_WRITE_TOKEN=vercel_blob_rw_fakestore_e2e VERCEL_BLOB_API_URL=http://localhost:12113 \
    nohup npx next start -p 3200 > "$LOGS/app.log" 2>&1 &
  for _ in $(seq 1 60); do up http://localhost:3200/ && break; sleep 1; done
fi

SCENARIOS=("$@")
if [ ${#SCENARIOS[@]} -eq 0 ]; then for f in evals/scenarios/*.json; do SCENARIOS+=("$(basename "$f" .json)"); done; fi

cat > "$OUT/run.json" <<JSON
{
  "runId": "$RUN_ID",
  "startedAt": "$(date -u +%FT%TZ)",
  "gitCommit": "$(git rev-parse HEAD)",
  "gitDirty": $( [ -z "$(git status --porcelain -- src)" ] && echo false || echo true ),
  "liveAi": $( [ -n "$LIVE_KEY" ] && echo true || echo false ),
  "aiModelsConfigured": $(node -e 'const s=require("fs").readFileSync("src/lib/ai/model.ts","utf8");console.log(JSON.stringify([...s.matchAll(/export const (\w+) = anthropic\("([^"]+)"\)/g)].map(m=>({use:m[1],model:m[2]}))))'),
  "metaGraphApiVersion": "$(node -e 'const s=require("fs").readFileSync("src/lib/meta-intelligence/capabilities/index.ts","utf8");console.log((s.match(/DEFAULT_GRAPH_API_VERSION = "([^"]+)"/)||[])[1]||"")')",
  "scenarios": $(printf '%s\n' "${SCENARIOS[@]}" | node -e 'console.log(JSON.stringify(require("fs").readFileSync(0,"utf8").trim().split("\n")))'),
  "simulate": "$SIMULATE",
  "simulateFor": "$SIMULATE_FOR"
}
JSON

for id in "${SCENARIOS[@]}"; do
  S="evals/scenarios/$id.json"; D="$OUT/$id"; mkdir -p "$D"
  echo "== $id"
  npx tsx scripts/eval/intelligence.ts "$S" "$D" > "$LOGS/$id-intelligence.log" 2>&1 || echo "  intelligence failed (see logs)"
  npx tsx scripts/eval/fixtures.ts create "$S" "$D/03-campaign-plan.json" > "$D/fixture.json" 2> "$LOGS/$id-fixture.log" || echo "  fixture failed"
  NPM_ROOT=$(npm root -g) node scripts/eval/build-campaign.mjs "$D/fixture.json" "$D" > "$LOGS/$id-build.log" 2>&1 || echo "  build failed (see logs)"
  npx tsx scripts/eval/finish-build.ts "$S" "$D" > "$LOGS/$id-finish.log" 2>&1 || echo "  finish failed (see logs)"
  # A business selling on its own website: the day its tracking starts working.
  if node -e 'const s=require("./'"$S"'");process.exit(s.goal==="SALES"&&s.destination==="WEBSITE"?0:1)'; then
    npx tsx scripts/eval/tracking-ready.ts "$S" "$D" > "$LOGS/$id-tracking-ready.log" 2>&1 || echo "  tracking-ready failed (see logs)"
  fi
  if echo " $SIMULATE_FOR " | grep -q " $id \| all "; then
    for v in $SIMULATE; do
      npx tsx scripts/eval/simulate.ts "$S" "$D/sim" "${v%%:*}" "${v##*:}" > "$LOGS/$id-sim-${v/:/-}.log" 2>&1 || echo "  simulation $v failed (see logs)"
    done
  fi
  rm -f "$D/fixture.json"   # holds the throwaway local password
done

# A second, identical pass of the AI-facing steps for consistency (only meaningful with a live key).
if [ -n "$LIVE_KEY" ] && [ "${EVAL_REPEAT:-1}" = "1" ]; then
  for id in "${SCENARIOS[@]}"; do npx tsx scripts/eval/intelligence.ts "evals/scenarios/$id.json" "$OUT/$id/repeat" > "$LOGS/$id-repeat.log" 2>&1 || true; done
fi

npx tsx scripts/eval/report.ts "$OUT" > "$LOGS/report.log" 2>&1 && echo "Report: $OUT/report.md and $OUT/report.html" || echo "Report failed (see $LOGS/report.log)"
npx tsx scripts/eval/fixtures.ts cleanup > /dev/null 2>&1 || true

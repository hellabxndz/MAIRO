// The homepage's futuristic backdrop, in two strengths:
//
//   PageBackdrop     subtle, behind the whole hero: a faint blueprint grid
//                    that fades out toward the edges, and two soft lights
//                    (lime and white) drifting very slowly. Nothing sits
//                    behind the headline with enough contrast to compete.
//   FilmBackdrop     bolder, around the film only: perspective orbit rings
//                    with lime nodes travelling on them, thin signal beams
//                    running in toward the stage, and a lime glow under it.
//   FeaturesBackdrop the same language behind the features grid: a clearer
//                    grid with light pulses running along a few of its lines.
//
// Pure SVG and CSS (no canvas, no WebGL, no script), all decorative
// (aria-hidden), every animation declared only when motion is welcome
// (globals.css), so under reduced motion it is a still drawing.

export function PageBackdrop() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[1100px] overflow-hidden">
      <div className="lh-grid absolute inset-0" />
      <div className="lh-aurora lh-drift absolute -left-[10%] top-[-180px] h-[620px] w-[620px]" />
      <div className="lh-aurora lh-aurora-white lh-drift-slow absolute right-[-8%] top-[80px] h-[700px] w-[700px]" />
    </div>
  );
}

// Beams run in from the edges and end at the stage's edge, where a node
// glows; nothing crosses the headline above or the copy inside the stage.
const BEAMS = [
  "M-40 190 C 40 205, 90 250, 122 300",
  "M1240 150 C 1160 175, 1110 245, 1078 300",
  "M-40 620 C 40 600, 90 520, 122 470",
  "M1240 640 C 1160 615, 1110 530, 1078 470",
];
const NODES: [number, number][] = [
  [122, 300],
  [1078, 300],
  [122, 470],
  [1078, 470],
];

export function FilmBackdrop() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-[-12%] inset-y-[-14%] -z-10 hidden sm:block">
      <svg viewBox="0 0 1200 760" preserveAspectRatio="xMidYMid meet" className="h-full w-full">
        <defs>
          <radialGradient id="lh-halo" cx="50%" cy="58%" r="50%">
            <stop offset="0%" stopColor="#c4f034" stopOpacity="0.28" />
            <stop offset="55%" stopColor="#c4f034" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#c4f034" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="lh-beam" x1="0" x2="1">
            <stop offset="0%" stopColor="#c4f034" stopOpacity="0" />
            <stop offset="50%" stopColor="#a8d61a" stopOpacity="1" />
            <stop offset="100%" stopColor="#c4f034" stopOpacity="0" />
          </linearGradient>
        </defs>
        <ellipse cx="600" cy="420" rx="560" ry="300" fill="url(#lh-halo)" />
        {/* Orbit rings in perspective, each turning at its own pace. */}
        <g transform="translate(600 390) scale(1 0.52)">
          <circle r="560" fill="none" stroke="rgba(28,28,30,0.08)" strokeWidth="1.4" />
          <circle r="455" fill="none" stroke="rgba(28,28,30,0.12)" strokeWidth="1.4" strokeDasharray="2 10" />
          <circle r="350" fill="none" stroke="rgba(150,190,20,0.45)" strokeWidth="1.4" />
          <g className="lh-spin">
            <circle cx="560" cy="0" r="6" fill="#c4f034" />
            <circle cx="-560" cy="0" r="3.5" fill="rgba(28,28,30,0.35)" />
          </g>
          <g className="lh-spin-rev">
            <circle cx="0" cy="455" r="5" fill="#1c1c1e" />
            <circle cx="0" cy="-455" r="7" fill="#c4f034" />
          </g>
          <g className="lh-spin-fast">
            <circle cx="350" cy="0" r="5" fill="#a8d61a" />
          </g>
        </g>
        {/* Signal beams: a faint track, and a lime pulse running along it. */}
        {BEAMS.map((d, i) => (
          <g key={d}>
            <path d={d} fill="none" stroke="rgba(28,28,30,0.07)" strokeWidth="1.2" />
            <path d={d} fill="none" stroke="#a8d61a" strokeWidth="2.4" strokeLinecap="round" pathLength={100} strokeDasharray="22 78" className="lh-beam" style={{ animationDelay: `${i * 1.3}s` }} />
          </g>
        ))}
        {/* Nodes where the beams meet the stage. */}
        {NODES.map(([x, y]) => (
          <g key={`${x}-${y}`}>
            <circle cx={x} cy={y} r="9" fill="rgba(196,240,52,0.25)" className="lh-node" />
            <circle cx={x} cy={y} r="3.5" fill="#1c1c1e" />
          </g>
        ))}
      </svg>
    </div>
  );
}

export function FeaturesBackdrop() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <div className="lh-grid lh-grid-strong absolute inset-0" />
      {/* Light running along three of the grid's lines. */}
      {["18%", "52%", "84%"].map((top, i) => (
        <span key={top} className="absolute inset-x-0 h-px overflow-hidden" style={{ top }}>
          <span className="lh-run absolute inset-y-0 w-[28%] bg-gradient-to-r from-transparent via-[#a8d61a] to-transparent" style={{ animationDelay: `${i * 2.3}s` }} />
        </span>
      ))}
      <div className="lh-aurora lh-drift absolute left-1/2 top-1/3 h-[520px] w-[520px] -translate-x-1/2" />
    </div>
  );
}

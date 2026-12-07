"use client";

import { useRef, useState } from "react";

/**
 * The video a business uploaded for its ad, playable right in the builder so
 * they can watch what they submitted before it runs. A big Play button sits
 * over the first frame until it starts; after that the normal controls
 * (pause, sound, full screen) take over.
 */
export function VideoPreview({ url, posterUrl, label, fill = false }: {
  url: string;
  posterUrl?: string | null;
  label: string;
  /** Fill a fixed-size frame (a card's picture area) instead of sizing to the video. */
  fill?: boolean;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  const [failed, setFailed] = useState(false);

  function play() {
    const v = ref.current;
    if (!v) return;
    setStarted(true);
    v.play().catch(() => setStarted(false));
  }

  return (
    <div
      className={fill ? "relative h-full w-full bg-black" : "relative inline-block max-w-xs overflow-hidden rounded-xl border bg-black"}
      style={fill ? undefined : { borderColor: "var(--v3-line)" }}
    >
      <video
        ref={ref}
        src={url}
        poster={posterUrl ?? undefined}
        controls={started}
        playsInline
        preload="metadata"
        aria-label={label}
        className={fill ? `block h-full w-full ${started ? "object-contain" : "object-cover"}` : "block max-h-[480px] w-full"}
        onPlay={() => setStarted(true)}
        onError={() => setFailed(true)}
      />
      {!started && !failed && (
        <button
          type="button"
          onClick={play}
          className="absolute inset-0 flex items-center justify-center bg-black/25 transition-colors hover:bg-black/35"
          aria-label="Play your video"
        >
          <span className="flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-[13.5px] font-medium text-black shadow-lg">
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden>
              <path d="M3 1.5v11l9.5-5.5z" fill="currentColor" />
            </svg>
            Play your video
          </span>
        </button>
      )}
      {failed && (
        <p className="absolute inset-x-0 bottom-0 bg-black/80 px-3 py-2 text-[12px] text-white/80">
          This video can&rsquo;t be played here, but it&rsquo;s saved. Choose a different kind of ad to replace it.
        </p>
      )}
    </div>
  );
}

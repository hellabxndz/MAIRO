/* eslint-disable @next/next/no-img-element -- the preview is a client-side
   data URL with no remote origin, so next/image has nothing to optimise. */
"use client";

import { useRef, useState } from "react";
import { downscaleToDataUrl, originalDataUrl } from "@/lib/creative-studio/downscale";

export function Dropzone({
  value,
  onChange,
  label,
  keepOriginal = false,
}: {
  value: string | null;
  onChange: (dataUrl: string | null) => void;
  label: string;
  /**
   * A finished ad: send the file exactly as chosen when it fits the upload
   * limit, rather than re-encoding it. Larger files are still shrunk.
   */
  keepOriginal?: boolean;
}) {
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleFile(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("That file isn't an image.");
      return;
    }
    setError(null);
    try {
      onChange((keepOriginal && (await originalDataUrl(file))) || (await downscaleToDataUrl(file)));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't read that file.");
    }
  }

  if (value) {
    return (
      <div className="relative overflow-hidden rounded-xl border" style={{ borderColor: "var(--v3-line)" }}>
        <img src={value} alt="Uploaded" className="max-h-72 w-full object-contain bg-field-3" />
        <button
          type="button"
          onClick={() => onChange(null)}
          className="absolute right-2 top-2 rounded-full bg-black/70 px-3 py-1.5 text-[11px] text-[#fff] transition hover:bg-black/90"
        >
          Remove
        </button>
      </div>
    );
  }

  return (
    <div>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          void handleFile(e.dataTransfer.files?.[0]);
        }}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") inputRef.current?.click();
        }}
        className={`flex cursor-pointer flex-col items-center justify-center gap-2.5 rounded-xl border-2 border-dashed px-6 py-12 text-center transition-colors ${
          dragOver ? "border-white/[0.22] bg-white/[0.04]" : "border-white/15 hover:border-white/25"
        }`}
      >
        <svg viewBox="0 0 24 24" className="h-7 w-7 text-neutral-500" fill="none" aria-hidden>
          <path
            d="M12 16V4m0 0L7 9m5-5l5 5M5 20h14"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <p className="text-[13px] text-white/85">{label}</p>
        <p className="text-[11.5px] text-neutral-500">Drag a photo here, or click to choose one</p>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="sr-only"
        onChange={(e) => void handleFile(e.target.files?.[0])}
      />
      {error && <p className="mt-2 text-[12px] text-red-400">{error}</p>}
    </div>
  );
}

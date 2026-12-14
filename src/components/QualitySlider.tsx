"use client";

import type { Dispatch, SetStateAction } from "react";
import { ArrowRightIcon, ShieldIcon } from "./Icons";

interface QualitySliderProps {
  disabled: boolean;
  quality: number;
  setQuality: Dispatch<SetStateAction<number>>;
  hasFiles: boolean;
  loading: boolean;
  totalFiles: number;
  completedFiles: number;
  onConvertButtonClick: () => void;
}

const presets = [
  {
    label: "Compact",
    value: 60,
    detail: "Smallest files",
  },
  {
    label: "Balanced",
    value: 80,
    detail: "Best all-round",
  },
  {
    label: "Crisp",
    value: 92,
    detail: "Max detail",
  },
];

function getQualityDescription(quality: number) {
  if (quality <= 65) {
    return {
      label: "Compact",
      description: "Great for thumbnails, email, and fast-loading pages.",
    };
  }

  if (quality <= 85) {
    return {
      label: "Balanced",
      description: "A smart blend of small file size and visual detail.",
    };
  }

  return {
    label: "High fidelity",
    description: "Keeps more texture for large images and close-up viewing.",
  };
}

function QualitySlider({
  disabled,
  quality,
  setQuality,
  hasFiles,
  loading,
  totalFiles,
  completedFiles,
  onConvertButtonClick,
}: QualitySliderProps) {
  const qualityMeta = getQualityDescription(quality);
  const setClampedQuality = (value: number) => {
    setQuality(Math.min(100, Math.max(1, value)));
  };

  return (
    <div className="flex h-full flex-col p-5 sm:p-7 lg:p-8">
      <div>
        <p className="text-[11px] font-black uppercase tracking-[0.18em] text-forest-600">
          02 / Output quality
        </p>
        <h2 className="mt-2 font-display text-2xl font-black tracking-[-0.045em]">
          Find your sweet spot
        </h2>
        <p className="mt-2 text-sm leading-6 text-ink-muted">
          Lower quality means smaller files. You can always convert again.
        </p>
      </div>

      <div className="mt-6 grid grid-cols-3 gap-2" aria-label="Quality presets">
        {presets.map((preset) => {
          const isActive = quality === preset.value;
          return (
            <button
              key={preset.value}
              type="button"
              disabled={disabled}
              aria-pressed={isActive}
              onClick={() => setQuality(preset.value)}
              className={`rounded-xl border px-2 py-2.5 text-center transition-all disabled:cursor-not-allowed disabled:opacity-50 ${
                isActive
                  ? "border-forest-700 bg-forest-700 text-white shadow-float"
                  : "border-ink/10 bg-paper text-ink hover:-translate-y-0.5 hover:border-forest-500/40"
              }`}
            >
              <span className="block text-[11px] font-black sm:text-xs">
                {preset.label}
              </span>
              <span
                className={`mt-0.5 block text-[9px] font-semibold sm:text-[10px] ${
                  isActive ? "text-white/60" : "text-ink-muted"
                }`}
              >
                {preset.value}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-6 rounded-[1.15rem] border border-ink/10 bg-paper p-4 shadow-sm">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.14em] text-ink-muted">
              Fine tune
            </p>
            <p className="mt-1 text-sm font-black">{qualityMeta.label}</p>
          </div>
          <label className="flex items-center rounded-xl border border-ink/10 bg-[#f8f6ef] px-2.5 py-1.5 focus-within:border-forest-500">
            <input
              type="number"
              min={1}
              max={100}
              value={quality}
              disabled={disabled}
              aria-label="WebP quality percentage"
              onChange={(event) => {
                const nextQuality = Number(event.target.value);
                if (Number.isFinite(nextQuality) && nextQuality >= 1) {
                  setClampedQuality(nextQuality);
                }
              }}
              className="w-9 bg-transparent text-right text-lg font-black tabular-nums outline-none disabled:cursor-not-allowed"
            />
            <span className="ml-0.5 text-xs font-bold text-ink-muted">%</span>
          </label>
        </div>

        <div className="mt-4">
          <input
            type="range"
            min={1}
            max={100}
            value={quality}
            disabled={disabled}
            aria-label="WebP quality"
            onChange={(event) => setClampedQuality(Number(event.target.value))}
            className="quality-range"
            style={{
              background: `linear-gradient(to right, #17785B 0%, #17785B ${quality}%, #E1E4DB ${quality}%, #E1E4DB 100%)`,
            }}
          />
          <div className="mt-2 flex justify-between text-[10px] font-bold text-ink-muted">
            <span>Smaller file</span>
            <span>More detail</span>
          </div>
        </div>

        <p className="mt-4 text-xs leading-5 text-ink-muted">
          {qualityMeta.description}
        </p>
      </div>

      <div className="mt-auto pt-6">
        <button
          type="button"
          disabled={!hasFiles || disabled}
          onClick={onConvertButtonClick}
          className="group flex min-h-14 w-full items-center justify-between gap-4 rounded-[1rem] bg-forest-700 px-5 py-4 text-left text-sm font-black text-white shadow-float transition-all hover:-translate-y-0.5 hover:bg-forest-900 disabled:cursor-not-allowed disabled:bg-ink-muted/35 disabled:shadow-none"
        >
          <span>
            {loading
              ? `Converting ${Math.min(completedFiles + 1, totalFiles)} of ${totalFiles}`
              : hasFiles
                ? `Convert ${totalFiles} ${totalFiles === 1 ? "image" : "images"}`
                : "Add images to convert"}
            <span className="mt-0.5 block text-[10px] font-semibold text-white/55">
              {loading ? "Compressing in your browser" : "Ready when you are"}
            </span>
          </span>
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-lime-300 text-forest-900 transition-transform group-hover:translate-x-1 group-disabled:translate-x-0">
            {loading ? (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-forest-900/25 border-t-forest-900" />
            ) : (
              <ArrowRightIcon className="h-4 w-4" />
            )}
          </span>
        </button>

        <p className="mt-4 flex items-center justify-center gap-2 text-[11px] font-semibold text-ink-muted">
          <ShieldIcon className="h-3.5 w-3.5 text-forest-600" />
          No server. No upload. No tracking.
        </p>
      </div>
    </div>
  );
}

export default QualitySlider;

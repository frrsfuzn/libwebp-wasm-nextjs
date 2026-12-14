"use client";

import { formatBytes } from "@/utils/number";
import { CheckIcon, DownloadIcon, TrashIcon, XIcon } from "./Icons";

export type FileStatus = "queued" | "processing" | "done" | "error";

interface FileCardProps {
  url: string;
  urlAfter: string;
  status: FileStatus;
  beforeSize: number;
  afterSize: number | null;
  filename: string;
  downloadName: string;
  canRemove: boolean;
  onPreview: () => void;
  onRemove: () => void;
}

const statusCopy: Record<FileStatus, string> = {
  queued: "Queued",
  processing: "Compressing",
  done: "Ready",
  error: "Needs attention",
};

function FileCard({
  url,
  urlAfter,
  status,
  beforeSize,
  afterSize,
  filename,
  downloadName,
  canRemove,
  onPreview,
  onRemove,
}: FileCardProps) {
  const savings =
    status === "done" && afterSize && beforeSize > 0
      ? Math.round((1 - afterSize / beforeSize) * 100)
      : null;

  return (
    <article className="group relative flex flex-col gap-4 rounded-[1.3rem] border border-ink/10 bg-paper p-3 transition-all duration-300 hover:border-forest-500/30 hover:shadow-[0_16px_34px_-24px_rgba(9,55,43,0.4)] sm:flex-row sm:items-center sm:p-3.5">
      <button
        type="button"
        onClick={onPreview}
        aria-label={`Preview ${filename}`}
        className="relative h-40 w-full shrink-0 overflow-hidden rounded-[1rem] bg-[#e9e8e0] sm:h-[5.7rem] sm:w-[5.7rem]"
      >
        {/* Blob URLs from local files cannot use next/image optimization. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={url}
          alt=""
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <span className="absolute inset-x-2 bottom-2 rounded-full bg-ink/75 px-2 py-1 text-[9px] font-black uppercase tracking-[0.1em] text-white opacity-0 backdrop-blur transition-opacity group-hover:opacity-100">
          Preview
        </span>
      </button>

      <div className="min-w-0 flex-1 px-1 sm:px-0">
        <div className="flex items-start gap-3">
          <div className="min-w-0 flex-1">
            <h3
              className="truncate text-sm font-black tracking-[-0.015em]"
              title={filename}
            >
              {filename}
            </h3>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] font-semibold text-ink-muted">
              <span>{formatBytes(beforeSize)}</span>
              <span aria-hidden="true" className="text-ink/25">
                →
              </span>
              <span className={status === "done" ? "text-forest-700" : ""}>
                {status === "done" && afterSize
                  ? formatBytes(afterSize)
                  : "WebP pending"}
              </span>
              {savings !== null && savings > 0 && (
                <span className="rounded-full bg-lime-200 px-2 py-0.5 text-[10px] font-black text-forest-900">
                  {savings}% smaller
                </span>
              )}
            </div>
          </div>

          {canRemove && (
            <button
              type="button"
              onClick={onRemove}
              aria-label={`Remove ${filename}`}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-red-50 hover:text-red-500 sm:hidden"
            >
              <XIcon className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-ink/[0.07] pt-3 sm:border-0 sm:pt-0">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[10px] font-black ${
            status === "done"
              ? "bg-forest-50 text-forest-700"
              : status === "processing"
                ? "bg-lime-100 text-forest-900"
                : status === "error"
                  ? "bg-red-50 text-red-600"
                  : "bg-[#f1f0e9] text-ink-muted"
          }`}
        >
          {status === "done" && <CheckIcon className="h-3 w-3" />}
          {status === "processing" && (
            <span className="h-2.5 w-2.5 animate-spin rounded-full border border-forest-900/20 border-t-forest-900" />
          )}
          {statusCopy[status]}
        </span>

        <div className="flex items-center gap-1">
          {canRemove && (
            <button
              type="button"
              onClick={onRemove}
              aria-label={`Remove ${filename}`}
              className="hidden h-9 w-9 items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-red-50 hover:text-red-500 sm:flex"
            >
              <TrashIcon className="h-4 w-4" />
            </button>
          )}

          {status === "done" && (
            <a
              href={urlAfter}
              download={downloadName}
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-forest-700 px-3.5 text-xs font-black text-white transition-all hover:-translate-y-0.5 hover:bg-forest-900"
            >
              <DownloadIcon className="h-3.5 w-3.5" />
              Download
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

export default FileCard;

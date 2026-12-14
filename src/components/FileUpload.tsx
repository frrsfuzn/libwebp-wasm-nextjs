"use client";

import { useRef, useState } from "react";
import { ImageIcon, LockIcon, PlusIcon, TrashIcon, UploadIcon } from "./Icons";
import { formatBytes } from "@/utils/number";

interface FileUploadProps {
  loading: boolean;
  totalSelectedFile: number;
  totalSelectedBytes: number;
  onFilesSelected: (files: File[]) => void;
  onClearFiles: () => void;
}

function FileUpload({
  loading,
  onFilesSelected,
  onClearFiles,
  totalSelectedFile,
  totalSelectedBytes,
}: FileUploadProps) {
  const inputFileRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const openFilePicker = () => {
    if (!loading) {
      inputFileRef.current?.click();
    }
  };

  const acceptFiles = (files: FileList | File[]) => {
    const nextFiles = Array.from(files);
    if (nextFiles.length > 0) {
      onFilesSelected(nextFiles);
    }
  };

  return (
    <div className="flex h-full flex-col p-5 sm:p-7 lg:p-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[11px] font-black uppercase tracking-[0.18em] text-forest-600">
            01 / Add images
          </p>
          <h2 className="mt-2 font-display text-2xl font-black tracking-[-0.045em] sm:text-[1.7rem]">
            Choose your source files
          </h2>
        </div>
        {totalSelectedFile > 0 && (
          <button
            type="button"
            onClick={onClearFiles}
            disabled={loading}
            className="flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-2 text-xs font-bold text-ink-muted transition-colors hover:bg-forest-50 hover:text-forest-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <TrashIcon className="h-3.5 w-3.5" />
            Clear
          </button>
        )}
      </div>

      <div
        role="button"
        tabIndex={loading ? -1 : 0}
        aria-label={
          totalSelectedFile > 0
            ? "Add more images"
            : "Choose images to convert"
        }
        aria-disabled={loading}
        onClick={openFilePicker}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            openFilePicker();
          }
        }}
        onDragEnter={(event) => {
          event.preventDefault();
          if (!loading) setIsDragging(true);
        }}
        onDragOver={(event) => {
          event.preventDefault();
          if (!loading) setIsDragging(true);
        }}
        onDragLeave={(event) => {
          event.preventDefault();
          const nextTarget = event.relatedTarget;
          if (
            !(nextTarget instanceof Node) ||
            !event.currentTarget.contains(nextTarget)
          ) {
            setIsDragging(false);
          }
        }}
        onDrop={(event) => {
          event.preventDefault();
          setIsDragging(false);
          if (!loading) acceptFiles(event.dataTransfer.files);
        }}
        className={`group relative mt-6 flex min-h-[17rem] flex-1 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-[1.5rem] border-2 border-dashed px-5 py-9 text-center transition-all duration-300 sm:min-h-[19rem] ${
          isDragging
            ? "scale-[1.01] border-forest-500 bg-forest-50"
            : "border-ink/15 bg-[#f8f6ef] hover:border-forest-500/70 hover:bg-forest-50/60"
        } ${loading ? "cursor-not-allowed opacity-60" : ""}`}
      >
        <div
          aria-hidden="true"
          className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-lime-300/35 blur-2xl transition-transform duration-500 group-hover:scale-125"
        />

        <input
          ref={inputFileRef}
          type="file"
          accept="image/*"
          multiple
          disabled={loading}
          onChange={(event) => {
            if (event.target.files) acceptFiles(event.target.files);
            event.target.value = "";
          }}
          className="sr-only"
          aria-label="Choose images to convert"
        />

        {totalSelectedFile === 0 ? (
          <>
            <span className="relative flex h-16 w-16 items-center justify-center rounded-[1.25rem] bg-paper text-forest-700 shadow-sm ring-1 ring-ink/5 transition-transform duration-300 group-hover:-translate-y-1 group-hover:rotate-[-4deg]">
              <UploadIcon className="h-7 w-7" />
            </span>
            <p className="mt-5 font-display text-lg font-black tracking-[-0.03em]">
              Drop images here
            </p>
            <p className="mt-1.5 text-sm text-ink-muted">
              or <span className="font-bold text-forest-700">browse files</span>{" "}
              from your device
            </p>
            <span className="mt-5 rounded-full border border-ink/10 bg-paper px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.13em] text-ink-muted">
              JPG · PNG · GIF · AVIF · BMP
            </span>
          </>
        ) : (
          <>
            <span className="relative flex h-14 w-14 items-center justify-center rounded-[1.1rem] bg-lime-300 text-forest-900 shadow-sm">
              <ImageIcon className="h-6 w-6" />
              <span className="absolute -right-1.5 -top-1.5 flex h-6 min-w-6 items-center justify-center rounded-full border-2 border-[#f8f6ef] bg-forest-700 px-1 text-[10px] font-black text-white">
                {totalSelectedFile}
              </span>
            </span>
            <p className="mt-4 font-display text-lg font-black tracking-[-0.03em]">
              {totalSelectedFile}{" "}
              {totalSelectedFile === 1 ? "image is" : "images are"} ready
            </p>
            <p className="mt-1 text-sm text-ink-muted">
              {formatBytes(totalSelectedBytes)} total
            </p>
            <span className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-forest-700 px-3.5 py-2 text-xs font-bold text-white shadow-sm transition-transform duration-300 group-hover:-translate-y-0.5">
              <PlusIcon className="h-3.5 w-3.5" />
              Add more images
            </span>
          </>
        )}
      </div>

      <div className="mt-4 flex items-center justify-center gap-2 text-[11px] font-semibold text-ink-muted">
        <LockIcon className="h-3.5 w-3.5 text-forest-600" />
        Files stay in your browser and are never uploaded.
      </div>
    </div>
  );
}

export default FileUpload;

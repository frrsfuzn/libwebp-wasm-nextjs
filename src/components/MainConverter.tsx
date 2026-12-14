"use client";

import {
  useEffect,
  useRef,
  useState,
  type Dispatch,
  type SetStateAction,
} from "react";
import FileCard, { type FileStatus } from "@/components/FileCard";
import FileUpload from "@/components/FileUpload";
import QualitySlider from "@/components/QualitySlider";
import {
  CheckIcon,
  DownloadIcon,
  ImageIcon,
  TrashIcon,
  XIcon,
} from "@/components/Icons";

type QueuedFile = {
  id: string;
  file: File;
  url: string;
  urlAfter: string;
  sizeAfter: number | null;
  status: FileStatus;
};

type Notice = {
  type: "success" | "error";
  message: string;
};

type PreviewImage = {
  url: string;
  name: string;
};

async function loadImage(file: File) {
  const image = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  canvas.width = image.width;
  canvas.height = image.height;
  const context = canvas.getContext("2d");
  context?.drawImage(image, 0, 0);
  image.close();
  return context?.getImageData(0, 0, canvas.width, canvas.height);
}

function getDownloadName(filename: string) {
  return `${filename.replace(/\.[^/.]+$/, "")}.webp`;
}

function MainConverter() {
  const [quality, setQuality] = useState(80);
  const [isConverting, setIsConverting] = useState(false);
  const [files, setFiles] = useState<QueuedFile[]>([]);
  const [processingFileIndex, setProcessingFileIndex] = useState<number | null>(
    null,
  );
  const [previewImage, setPreviewImage] = useState<PreviewImage | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);
  const workerRef = useRef<Worker | null>(null);
  const filesRef = useRef<QueuedFile[]>([]);
  const qualityRef = useRef(quality);

  useEffect(() => {
    filesRef.current = files;
  }, [files]);

  useEffect(() => {
    qualityRef.current = quality;
  }, [quality]);

  useEffect(() => {
    const worker = new Worker(
      new URL("../worker/libwebp.worker.ts", import.meta.url),
    );
    workerRef.current = worker;
    worker.postMessage({ baseUrl: window.location.href });

    worker.onmessage = ({
      data,
    }: MessageEvent<{
      id?: number;
      result?: Uint8Array;
      resultSize?: number;
      error?: string;
    }>) => {
      const fileIndex = data.id;
      if (typeof fileIndex !== "number") return;

      if (data.error || !data.result) {
        setFiles((currentFiles) =>
          currentFiles.map((queuedFile, index) =>
            index === fileIndex
              ? {
                  ...queuedFile,
                  status: "error",
                  urlAfter: "",
                  sizeAfter: null,
                }
              : queuedFile,
          ),
        );
        setNotice({
          type: "error",
          message: `Could not convert ${filesRef.current[fileIndex]?.file.name ?? "that image"}. Try a different file.`,
        });
      } else {
        const blob = new Blob([data.result], { type: "image/webp" });
        const blobUrl = URL.createObjectURL(blob);
        setFiles((currentFiles) =>
          currentFiles.map((queuedFile, index) =>
            index === fileIndex
              ? {
                  ...queuedFile,
                  urlAfter: blobUrl,
                  sizeAfter: data.resultSize ?? blob.size,
                  status: "done",
                }
              : queuedFile,
          ),
        );
      }

      const nextIndex = fileIndex + 1;
      if (nextIndex < filesRef.current.length) {
        setProcessingFileIndex(nextIndex);
      } else {
        setProcessingFileIndex(null);
        setIsConverting(false);
        setNotice({
          type: "success",
          message:
            filesRef.current.length === 1
              ? "Your WebP is ready to download."
              : "Your WebP batch is ready to download.",
        });
      }
    };

    worker.onerror = (event) => {
      console.error("WebP worker error:", event.message);
      setProcessingFileIndex(null);
      setIsConverting(false);
      setNotice({
        type: "error",
        message:
          "The image converter stopped unexpectedly. Reload the page and try again.",
      });
    };

    return () => {
      worker.terminate();
      workerRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (processingFileIndex === null) return;

    const queuedFile = filesRef.current[processingFileIndex]?.file;
    if (!queuedFile) {
      setProcessingFileIndex(null);
      setIsConverting(false);
      return;
    }

    setFiles((currentFiles) =>
      currentFiles.map((file, index) =>
        index === processingFileIndex
          ? { ...file, status: "processing" }
          : file,
      ),
    );

    void loadImage(queuedFile)
      .then((image) => {
        if (!image) {
          throw new Error("The selected file could not be read as an image.");
        }

        workerRef.current?.postMessage({
          baseUrl: window.location.href,
          image,
          quality: qualityRef.current,
          id: processingFileIndex,
        });
      })
      .catch((error: unknown) => {
        console.error("Image loading error:", error);
        setFiles((currentFiles) =>
          currentFiles.map((file, index) =>
            index === processingFileIndex
              ? { ...file, status: "error" }
              : file,
          ),
        );
        setNotice({
          type: "error",
          message: `${queuedFile.name} could not be read. Try another image format.`,
        });

        const nextIndex = processingFileIndex + 1;
        if (nextIndex < filesRef.current.length) {
          setProcessingFileIndex(nextIndex);
        } else {
          setProcessingFileIndex(null);
          setIsConverting(false);
        }
      });
  }, [processingFileIndex]);

  useEffect(() => {
    if (!previewImage) return;

    const previousOverflow = document.body.style.overflow;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPreviewImage(null);
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [previewImage]);

  useEffect(
    () => () => {
      filesRef.current.forEach((file) => {
        URL.revokeObjectURL(file.url);
        if (file.urlAfter) URL.revokeObjectURL(file.urlAfter);
      });
    },
    [],
  );

  const handleFilesSelected = (selectedFiles: File[]) => {
    const validFiles = selectedFiles.filter((file) =>
      file.type.startsWith("image/"),
    );

    if (validFiles.length === 0) {
      setNotice({
        type: "error",
        message: "Please choose an image file such as JPG, PNG, GIF, or AVIF.",
      });
      return;
    }

    const queuedFiles = validFiles.map<QueuedFile>((file) => ({
      id: `${file.name}-${file.size}-${file.lastModified}-${crypto.randomUUID()}`,
      file,
      url: URL.createObjectURL(file),
      urlAfter: "",
      sizeAfter: null,
      status: "queued",
    }));

    setFiles((currentFiles) => [...currentFiles, ...queuedFiles]);
    setNotice(null);
  };

  const handleQualityChange: Dispatch<SetStateAction<number>> = (
    nextQuality,
  ) => {
    const resolvedQuality =
      typeof nextQuality === "function"
        ? nextQuality(qualityRef.current)
        : nextQuality;
    if (resolvedQuality === qualityRef.current) return;

    qualityRef.current = resolvedQuality;
    setQuality(resolvedQuality);
    if (isConverting) return;

    setFiles((currentFiles) => {
      let hasChanged = false;
      const nextFiles = currentFiles.map((file) => {
        if (file.status !== "done" && file.status !== "error") return file;
        hasChanged = true;
        if (file.urlAfter) URL.revokeObjectURL(file.urlAfter);
        return {
          ...file,
          status: "queued" as const,
          urlAfter: "",
          sizeAfter: null,
        };
      });
      return hasChanged ? nextFiles : currentFiles;
    });
    setNotice(null);
  };

  const handleRemoveFile = (fileId: string) => {
    const fileToRemove = filesRef.current.find((file) => file.id === fileId);
    if (!fileToRemove || isConverting) return;

    URL.revokeObjectURL(fileToRemove.url);
    if (fileToRemove.urlAfter) URL.revokeObjectURL(fileToRemove.urlAfter);
    setFiles((currentFiles) =>
      currentFiles.filter((file) => file.id !== fileId),
    );
    setNotice(null);
  };

  const handleClearFiles = () => {
    if (isConverting) return;
    filesRef.current.forEach((file) => {
      URL.revokeObjectURL(file.url);
      if (file.urlAfter) URL.revokeObjectURL(file.urlAfter);
    });
    setFiles([]);
    setNotice(null);
  };

  const convertToWebp = () => {
    if (filesRef.current.length === 0 || isConverting) return;

    setFiles((currentFiles) =>
      currentFiles.map((file) => {
        if (file.urlAfter) URL.revokeObjectURL(file.urlAfter);
        return {
          ...file,
          urlAfter: "",
          sizeAfter: null,
          status: "queued",
        };
      }),
    );
    setNotice(null);
    setIsConverting(true);
    setProcessingFileIndex(0);
  };

  const downloadAll = () => {
    const readyFiles = filesRef.current.filter(
      (file) => file.status === "done" && file.urlAfter,
    );

    readyFiles.forEach((file, index) => {
      window.setTimeout(() => {
        const anchor = document.createElement("a");
        anchor.href = file.urlAfter;
        anchor.download = getDownloadName(file.file.name);
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
      }, index * 140);
    });
  };

  const completedFiles = files.filter((file) => file.status === "done").length;
  const totalSelectedBytes = files.reduce(
    (total, file) => total + file.file.size,
    0,
  );

  return (
    <div className="overflow-hidden rounded-[1.7rem] border border-ink/10 bg-paper shadow-workspace sm:rounded-[2.2rem]">
      <div className="grid lg:grid-cols-[1.2fr_0.8fr]">
        <div className="border-b border-ink/10 lg:border-b-0 lg:border-r">
          <FileUpload
            loading={isConverting}
            totalSelectedFile={files.length}
            totalSelectedBytes={totalSelectedBytes}
            onFilesSelected={handleFilesSelected}
            onClearFiles={handleClearFiles}
          />
        </div>
        <div className="bg-[#F0EFE6]">
          <QualitySlider
            disabled={isConverting}
            quality={quality}
            setQuality={handleQualityChange}
            hasFiles={files.length > 0}
            loading={isConverting}
            totalFiles={files.length}
            completedFiles={completedFiles}
            onConvertButtonClick={convertToWebp}
          />
        </div>
      </div>

      {notice && (
        <div
          role="status"
          aria-live="polite"
          className={`mx-4 mt-4 flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold sm:mx-7 ${
            notice.type === "error"
              ? "bg-red-50 text-red-700"
              : "bg-forest-50 text-forest-700"
          }`}
        >
          {notice.type === "success" ? (
            <CheckIcon className="h-4 w-4 shrink-0" />
          ) : (
            <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-red-500 text-[10px] font-black text-white">
              !
            </span>
          )}
          <span>{notice.message}</span>
        </div>
      )}

      {files.length > 0 && (
        <section className="border-t border-ink/10 bg-[#FAF8F1] p-4 sm:p-7">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[11px] font-black uppercase tracking-[0.18em] text-forest-600">
                03 / Image queue
              </p>
              <h2 className="mt-1.5 font-display text-xl font-black tracking-[-0.04em]">
                {files.length} {files.length === 1 ? "image" : "images"} in this batch
              </h2>
            </div>
            <div className="flex items-center gap-2">
              {completedFiles > 0 && (
                <button
                  type="button"
                  onClick={downloadAll}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full bg-forest-700 px-3.5 text-xs font-black text-white transition-all hover:-translate-y-0.5 hover:bg-forest-900"
                >
                  <DownloadIcon className="h-3.5 w-3.5" />
                  Download all
                </button>
              )}
              <button
                type="button"
                disabled={isConverting}
                onClick={handleClearFiles}
                className="inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-bold text-ink-muted transition-colors hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <TrashIcon className="h-3.5 w-3.5" />
                Clear
              </button>
            </div>
          </div>

          <div className="mt-4 grid gap-2.5">
            {files.map((file) => (
              <FileCard
                key={file.id}
                filename={file.file.name}
                downloadName={getDownloadName(file.file.name)}
                url={file.url}
                beforeSize={file.file.size}
                afterSize={file.sizeAfter}
                urlAfter={file.urlAfter}
                status={file.status}
                canRemove={!isConverting}
                onRemove={() => handleRemoveFile(file.id)}
                onPreview={() =>
                  setPreviewImage({ url: file.url, name: file.file.name })
                }
              />
            ))}
          </div>

          <p className="mt-4 flex items-center justify-center gap-2 text-[11px] font-semibold text-ink-muted">
            <ImageIcon className="h-3.5 w-3.5 text-forest-600" />
            Tip: 80% is a great starting point for most images.
          </p>
        </section>
      )}

      {previewImage && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Preview of ${previewImage.name}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-forest-900/65 p-4 backdrop-blur-md sm:p-8"
          onClick={() => setPreviewImage(null)}
        >
          <div
            className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-[1.4rem] border border-white/10 bg-[#171F19] shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 border-b border-white/10 px-4 py-3 sm:px-5">
              <div className="min-w-0">
                <p className="text-[10px] font-black uppercase tracking-[0.16em] text-lime-300">
                  Original image
                </p>
                <p className="mt-0.5 truncate text-sm font-bold text-white">
                  {previewImage.name}
                </p>
              </div>
              <button
                type="button"
                autoFocus
                onClick={() => setPreviewImage(null)}
                aria-label="Close image preview"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
              >
                <XIcon className="h-4 w-4" />
              </button>
            </div>
            <div className="flex min-h-0 flex-1 items-center justify-center overflow-auto bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.08),transparent_70%)] p-3 sm:p-6">
              {/* Blob URLs from local files cannot use next/image optimization. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewImage.url}
                alt={previewImage.name}
                className="max-h-[72vh] max-w-full rounded-lg object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default MainConverter;

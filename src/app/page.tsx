"use client";
import React, { useState, useEffect, useRef, useCallback } from "react";
import { formatBytes } from "@/utils/number";

type QueuedFile = {
  file: File;
  url: string;
  urlAfter: string;
  sizeAfter: number | null;
  status: "queued" | "processing" | "done";
};

/*
  Todo:
  - sytling the page
  > use icon to indicate the progress
  - user able to discard selected file
*/

export default function Home() {
  const [quality, setQuality] = useState(80);
  const [loading, setLoading] = useState(false);
  const [startProcessing, setStartProcessing] = useState(false);
  const [files, setFiles] = useState<QueuedFile[]>([]);
  const [processingFileIndex, setProcessingFileIndex] = useState(0);
  const [previewImage, setPreviewImage] = useState({ url: "", isOpen: false });
  const workerRef = useRef<Worker | null>(null);
  const inputFileRef = useRef(null);

  const processFile = useCallback(
    async (file: File) => {
      const image = await loadImage(file);
      workerRef.current?.postMessage({
        baseUrl: window.location.href,
        image,
        quality,
      });
    },
    [quality]
  );

  useEffect(() => {
    workerRef.current = new Worker(
      new URL("../worker/libwebp.worker.ts", import.meta.url)
    );
    workerRef.current.postMessage({ baseUrl: window.location.href });
    return () => {
      workerRef.current?.terminate();
    };
  }, []);

  useEffect(() => {
    if (workerRef.current) {
      workerRef.current.onmessage = ({ data: { result, resultSize } }) => {
        const blob = new Blob([result], { type: "image/webp" });
        const blobURL = URL.createObjectURL(blob);
        setFiles((prev) =>
          prev.map((file, index) => {
            if (index === processingFileIndex) {
              return {
                ...file,
                urlAfter: blobURL,
                sizeAfter: resultSize,
                status: "done",
              };
            }
            return file;
          })
        );
        if (processingFileIndex < files.length) {
          setProcessingFileIndex((prev) => prev + 1);
        }
      };
    }
  }, [processingFileIndex, files.length]);

  useEffect(() => {
    if (startProcessing) {
      if (processingFileIndex < files.length) {
        processFile(files[processingFileIndex].file);
        setFiles((prev) =>
          prev.map((file, index) => {
            if (index === processingFileIndex) {
              return {
                ...file,
                status: "processing",
              };
            }
            return file;
          })
        );
      } else {
        setLoading(false);
        setStartProcessing(false);
      }
    }
  }, [processingFileIndex, startProcessing, files.length, processFile]);

  const onFileChange = (e) => {
    const queuedFiles =
      Array.from(e?.target?.files)?.map((file) => ({
        file: file as File,
        url: URL.createObjectURL(file as File),
        urlAfter: "",
        sizeAfter: null,
        status: "queued" as const,
      })) || [];
    setFiles(queuedFiles);
  };

  async function loadImage(file: File) {
    const img = await createImageBitmap(file);
    const canvas = document.createElement("canvas");
    canvas.width = img.width;
    canvas.height = img.height;
    const ctx: CanvasRenderingContext2D | null = canvas.getContext("2d");
    ctx?.drawImage(img, 0, 0);
    return ctx?.getImageData(0, 0, img.width, img.height);
  }

  async function convertToWebp() {
    if (files.length > 0) {
      setFiles((prev) => prev.map((file) => ({ ...file, status: "queued" })));
    }
    setLoading(true);
    setStartProcessing(true);
    setProcessingFileIndex(0);
  }

  return (
    <main className="max-w-3xl mx-auto flex min-h-screen flex-col items-center justify-center p-5">
      <h1 className="text-3xl mb-2">Webp Convertor</h1>
      <div className="mb-5">
        <p>
          This service employs library ilbwebp and WebAssembly (WASM) to
          seamlessly convert files directly within your browser. Rest assured,
          your files remain secure as they are never transmitted to the server
          during the conversion process.
        </p>
      </div>
      <div className="w-full max-w-lg">
        <div
          className={`flex justify-between items-stretch border-2 ${
            !Boolean(files.length) || loading
              ? "border-slate-500"
              : "border-green-600"
          } rounded-md mb-2 overflow-hidden`}
        >
          <div
            onClick={() => inputFileRef.current?.click()}
            className="flex items-center flex-1 pl-2 hover:cursor-pointer"
          >
            {files.length > 0
              ? `${files.length} selected file`
              : "Select files"}
          </div>
          <button
            disabled={!Boolean(files.length) || loading}
            onClick={convertToWebp}
            className="bg-green-600 disabled:bg-slate-500 p-2 text-white hover:cursor-pointer disabled:hover:cursor-not-allowed hover:bg-green-500"
          >
            {loading ? "Loading..." : "Convert"}
          </button>
        </div>
        <input
          disabled={loading}
          onChange={onFileChange}
          multiple
          type="file"
          accept="image/*"
          className="hidden"
          ref={inputFileRef}
        />
      </div>
      <div className="flex justify-center items-center">
        <label className="mr-5">Quality</label>
        <input
          disabled={loading}
          min="1"
          value={quality}
          multiple
          type="range"
          onChange={(e) => setQuality(parseInt(e.target.value))}
        />
        <input
          className="ml-5 w-10 border-2 border-slate-500 px-1 rounded-md"
          value={quality}
          onKeyDown={(e) => {
            if (e.code === "ArrowUp") {
              if (quality < 100) {
                setQuality((prev) => prev + 1);
              }
            } else if (e.code === "ArrowDown") {
              if (quality > 1) {
                setQuality((prev) => prev - 1);
              }
            }
          }}
          onChange={(e) => {
            const valueInt = parseInt(e.target.value);
            if (valueInt > 0 && valueInt <= 100) {
              setQuality(valueInt);
            }
          }}
        />
      </div>
      <div className="flex flex-1 flex-col gap-2 mt-5 w-full">
        {files.map((file) => (
          <div
            key={file.url}
            className={`flex flex-col sm:flex-row max-sm:h-96 h-28 w-full border-2 ${
              file.status !== "done" ? "border-slate-500" : "border-green-600"
            } p-2 rounded-lg gap-2`}
          >
            <div
              className="flex justify-center items-center overflow-hidden sm:w-24 h-[560px] sm:h-24"
              onClick={() => setPreviewImage({ url: file.url, isOpen: true })}
            >
              <img
                alt="preview"
                className="w-full h-full object-cover cursor-pointer"
                src={file.url}
              />
            </div>
            <div className="flex flex-col flex-1">
              <label>{file.file.name}</label>
              <label>{formatBytes(file.file.size)}</label>
            </div>
            <div className="flex flex-col">
              <label>Status: {file.status}</label>
              {file.status === "done" && (
                <label>{formatBytes(file.sizeAfter)}</label>
              )}
              {file.status === "done" && (
                <a
                  className="p-1 bg-teal-500 rounded-md text-center"
                  href={file.urlAfter}
                  download={file.file.name.split(".")[0]}
                >
                  Download
                </a>
              )}
            </div>
          </div>
        ))}
      </div>
      <div className="mt-5">
        <p className="text-sm">
          Created by{" "}
          <a
            href="https://frrsfuzn.github.io/"
            target="_blank"
            className="text-red-700"
          >
            Mochamad Farras Fauzan
          </a>
        </p>
      </div>
      {previewImage.isOpen && (
        <div
          className="fixed top-0 left-0 right-0 bottom-0 flex justify-center items-center backdrop-blur-sm backdrop-brightness-90"
          onClick={() => setPreviewImage({ url: "", isOpen: false })}
        >
          <div className="sm:max-w-[80%] sm:max-h-[80%] max-w-[90%] max-h-[90%] bg-slate-600 flex flex-col p-2 rounded-md">
            <h1 className="mx-auto text-white">Preview Image</h1>
            <div className="w-full h-full overflow-y-auto">
              <img className="w-full" src={previewImage.url} />
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

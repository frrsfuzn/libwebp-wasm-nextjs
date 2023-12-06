"use client";
import React, { useEffect, useState, useRef, useCallback } from "react";
import FileUpload from "@/components/FileUpload";
import QualitySlider from "@/components/QualitySlider";
import FileCard from "@/components/FileCard";

type QueuedFile = {
  file: File;
  url: string;
  urlAfter: string;
  sizeAfter: number | null;
  status: "queued" | "processing" | "done";
};

function MainConverter() {
  const [quality, setQuality] = useState(80);
  const [loading, setLoading] = useState(false);
  const [startProcessing, setStartProcessing] = useState(false);
  const [files, setFiles] = useState<QueuedFile[]>([]);
  const [processingFileIndex, setProcessingFileIndex] = useState(0);
  const [previewImage, setPreviewImage] = useState({ url: "", isOpen: false });
  const workerRef = useRef<Worker | null>(null);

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

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const queuedFiles =
        Array.from(e?.target?.files)?.map((file) => ({
          file: file as File,
          url: URL.createObjectURL(file as File),
          urlAfter: "",
          sizeAfter: null,
          status: "queued" as const,
        })) || [];
      setFiles(queuedFiles);
    } 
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
    <div className="flex flex-1 flex-col w-full justify-center items-center">
      <FileUpload
        disabled={!Boolean(files.length) || loading}
        loading={loading}
        totalSelectedFile={files.length}
        onFileChange={onFileChange}
        onConvertButtonClick={convertToWebp}
      />
      <QualitySlider
        disabled={loading}
        quality={quality}
        setQuality={setQuality}
      />
      <div className="flex flex-1 flex-col gap-2 mt-5 w-full">
        {files.map((file) => (
          <FileCard
            key={file.url}
            filename={file.file.name.split(".")[0]}
            url={file.url}
            beforeSize={file.file.size}
            afterSize={file.sizeAfter || 0}
            urlAfter={file.urlAfter}
            status={file.status}
            onClickImage={() =>
              setPreviewImage({ url: file.url, isOpen: true })
            }
          />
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
    </div>
  );
}

export default MainConverter;

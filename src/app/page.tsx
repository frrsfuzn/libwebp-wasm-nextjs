"use client";
import React, { useState, useEffect, useRef, useCallback } from "react";
import { formatBytes } from "@/utils/number";

type QueuedFile = {
  file: File;
  url: string;
  urlAfter: string;
  sizeAfter: number | null;
  status: 'queued' | 'processing' | 'done'
};

export default function Home() {
  const [quality, setQuality] = useState(80);
  const [loading, setLoading] = useState(false);
  const [startProcessing, setStartProcessing] = useState(false);
  const [files, setFiles] = useState<QueuedFile[]>([]);
  const [processingFileIndex, setProcessingFileIndex] = useState(0);
  const workerRef = useRef<Worker | null>(null);

  const processFile = useCallback(async (file: File) => {
    const image = await loadImage(file);
    workerRef.current?.postMessage({ baseUrl: window.location.href, image, quality })
}, [quality])

  useEffect(() => {
    workerRef.current = new Worker(
      new URL("../worker/libwebp.worker.ts", import.meta.url)
    );
    return () => {
      workerRef.current?.terminate();
    }
  }, [])

  useEffect(() => {
    if(workerRef.current){
      workerRef.current.onmessage = ({ data: { result, resultSize } }) => {
        const blob = new Blob([result], { type: "image/webp" });
        const blobURL = URL.createObjectURL(blob);
        setFiles((prev) => prev.map((file, index) => {
          if(index === processingFileIndex){
            return {
              ...file,
              urlAfter: blobURL,
              sizeAfter: resultSize,
              status: 'done'
            }
          }
          return file;
        }))
        if(processingFileIndex < files.length) {
          setProcessingFileIndex((prev) => prev + 1);
        }
    }
    };
  }, [processingFileIndex, files.length]);

  useEffect(() => {
    if(startProcessing){
      if(processingFileIndex < files.length){
        processFile(files[processingFileIndex].file);
        setFiles((prev) => prev.map((file, index) => {
          if(index === processingFileIndex) {
            return {
              ...file,
              status: 'processing'
            };
          }
          return file;
        }))
      } else {
        setLoading(false);
        setStartProcessing(false);
      }
    }
  }, [processingFileIndex, startProcessing, files.length, processFile]) 

  const onFileChange = (e) => {
    const queuedFiles =
      Array.from(e?.target?.files)?.map((file) => ({
        file: file as File,
        url: URL.createObjectURL(file as File),
        urlAfter: '',
        sizeAfter: null,
        status: 'queued' as const,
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
    setLoading(true);
    setStartProcessing(true);
    setProcessingFileIndex(0);
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24">
      <h1>Webp Convertor</h1>
      <div>
        <input
          disabled={loading}
          onChange={onFileChange}
          multiple
          type="file"
          accept="image/*"
        ></input>
        <button
          disabled={!Boolean(files.length) || loading}
          onClick={convertToWebp}
          className="bg-green-600 disabled:bg-slate-500 p-2 rounded-lg text-white"
        >
          {loading ? "Loading..." : "Convert"}
        </button>
      </div>
      <div className="flex justify-center items-center">
        <input
          disabled={loading}
          min="1"
          value={quality}
          multiple
          type="range"
          onChange={(e) => setQuality(parseInt(e.target.value))}
        />
        <label className="ml-2">{quality}</label>
      </div>
      <div className="flex flex-col gap-2 mt-5 w-full">
        {files.map((file) => (
          <div key={file.url} className="flex flex-row w-full bg-sky-300 p-2 rounded-lg gap-2">
            <img alt="preview" width={200} src={file.url} />
            <div className="flex flex-col flex-1">
              <label>{file.file.name}</label>
              <label>{formatBytes(file.file.size)}</label>
            </div>
            <div className="flex flex-col">
              <label>Status: {file.status}</label>
              {file.status === 'done' && <label>{formatBytes(file.sizeAfter)}</label>}
              {file.status === 'done' && <a className="p-1 bg-teal-500 rounded-md" href={file.urlAfter} download={file.file.name.split('.')[0]}>Download</a>}
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}

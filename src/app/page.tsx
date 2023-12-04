"use client";
import React, { useState, useEffect, useRef } from "react";
import { formatBytes } from "@/utils/number";

export default function Home() {
  const [quality, setQuality] = useState(80);
  const [loading, setLoading] = useState(false);
  const [beforeImageUrl, setBeforeImageUrl] = useState("");
  const [afterImageUrl, setAfterImageUrl] = useState("");
  const [file, setFile] = useState(null);
  const [fileSizes, setFileSizes] = useState({
    before: 0,
    after: 0,
  });
  const workerRef = useRef<Worker>(null);

  useEffect(() => {
    workerRef.current = new Worker(new URL('../worker/libwebp.worker.ts', import.meta.url));
    workerRef.current.onmessage = ({data: { result, resultSize }}) => {
      const blob = new Blob([result], { type: 'image/webp' })
      const blobURL = URL.createObjectURL(blob);
      setAfterImageUrl(blobURL);
      setFileSizes((prev) => ({...prev, after: resultSize}));
      setLoading(false);
    }
    return () => {
      workerRef.current?.terminate();
    }
  }, [file]);

  const onFileChange = (e) => {
    const file = e?.target?.files[0];
    setFile(file);
    if (!file) return;
    setFileSizes((prev) => ({ ...prev, before: file.size }));
    const reader = new FileReader();
    reader.onload = (e) => {
      setBeforeImageUrl(e.target?.result);
    };
    reader.readAsDataURL(file);
  };

  async function loadImage(fileSrc) {
    const img = await createImageBitmap(fileSrc);
    const canvas = document.createElement("canvas");
    canvas.width = img.width;
    canvas.height = img.height;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(img, 0, 0);
    return ctx.getImageData(0, 0, img.width, img.height);
  }

  async function convertToWebp() {
    if (!file) return;
    setLoading(true);
    const image = await loadImage(file);
    workerRef.current?.postMessage({ baseUrl: window.location.href, image, quality })
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24">
      <h1>Webp Convertor</h1>
      <div>
        <input disabled={loading} onChange={onFileChange} type="file"></input>
        <button
          disabled={!file || loading}
          onClick={convertToWebp}
          className="bg-green-600 disabled:bg-slate-500 p-2 rounded-lg text-white"
        >
          {loading ? "Loading..." : "Convert"}
        </button>
      </div>
      <div className="flex justify-center items-center">
        <input disabled={loading} min="1" value={quality} type="range" onChange={(e) => setQuality(e.target.value)} />
        <label className="ml-2">{quality}</label>
      </div>
      <div className="flex max-lg:flex-col lg:flex-row gap-2 mt-5 w-full">
        <div className="flex flex-1 flex-col justify-center items-center h-full w-full min-w-[100px] min-h-[100px] bg-slate-500 rounded-md p-2 text-white">
          <h2>Before</h2>
          <img src={beforeImageUrl} />
          <label>{formatBytes(fileSizes.before)}</label>
          {beforeImageUrl && <a className="p-1 bg-sky-500 rounded-md" href={beforeImageUrl} download="before">Download</a>}
        </div>
        <div className="flex flex-1 flex-col justify-center items-center h-full w-full min-w-[100px] min-h-[100px] bg-slate-500 rounded-md p-2 text-white">
          <h2>After</h2>
          <img src={afterImageUrl} />
          <label>{formatBytes(fileSizes.after)}</label>
          {afterImageUrl && <a className="p-1 bg-sky-500 rounded-md" href={afterImageUrl} download="after">Download</a>}
        </div>
      </div>
    </main>
  );
}

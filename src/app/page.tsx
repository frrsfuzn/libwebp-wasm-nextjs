"use client";
import React, { useState, useEffect, useRef } from "react";
import Script from "next/script";

function formatBytes(bytes, decimals = 2) {
  if (!+bytes) return "0 Bytes";

  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = [
    "Bytes",
    "KiB",
    "MiB",
    "GiB",
    "TiB",
    "PiB",
    "EiB",
    "ZiB",
    "YiB",
  ];

  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
}

export default function Home() {
  const [counter, setCounter] = useState(0);
  const [quality, setQuality] = useState(80);
  const [loadingWasm, setLoadingWasm] = useState(true);
  const [loading, setLoading] = useState(false);
  const [beforeImageUrl, setBeforeImageUrl] = useState("");
  const [afterImageUrl, setAfterImageUrl] = useState("");
  const [file, setFile] = useState(null);
  const [fileSizes, setFileSizes] = useState({
    before: 0,
    after: 0,
  });
  const wasmModule = useRef(null);
  useEffect(() => {
    if (typeof (window as any).SZU === "function") {
      console.log("loading WASM!");
      (window as any).SZU().then((wasm) => {
        setLoadingWasm(false);
        wasmModule.current = wasm;
      });
    }
  }, []);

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
    const WasmModule = wasmModule.current;
    const api = {
      version: WasmModule.cwrap("version", "number", []),
      create_buffer: WasmModule.cwrap("create_buffer", "number", [
        "number",
        "number",
      ]),
      destroy_buffer: WasmModule.cwrap("destroy_buffer", "", ["number"]),
      encode: WasmModule.cwrap("encode", "", [
        "number",
        "number",
        "number",
        "number",
      ]),
      free_result: WasmModule.cwrap("free_result", "", ["number"]),
      get_result_pointer: WasmModule.cwrap("get_result_pointer", "number", []),
      get_result_size: WasmModule.cwrap("get_result_size", "number", []),
    };
    const image = await loadImage(file);
    const p = api.create_buffer(image.width, image.height);
    WasmModule.HEAP8.set(image.data, p);
    api.encode(p, image.width, image.height, quality);
    const resultPointer = api.get_result_pointer();
    const resultSize = api.get_result_size();
    const resultView = new Uint8Array(
      WasmModule.HEAP8.buffer,
      resultPointer,
      resultSize
    );
    const result = new Uint8Array(resultView);
    api.free_result(resultPointer);
    api.destroy_buffer(p);
    const blob = new Blob([result], { type: "image/webp" });
    const blobURL = URL.createObjectURL(blob);
    setAfterImageUrl(blobURL);
    setFileSizes((prev) => ({ ...prev, after: resultSize }));
    setLoading(false);
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24">
      <h1>Webp Convertor</h1>
      <label>Status: {loadingWasm ? "Loading..." : "Loaded"}</label>
      <div>
        <input onChange={onFileChange} type="file"></input>
        <button
          disabled={!file}
          onClick={convertToWebp}
          className="bg-green-600 disabled:bg-slate-500 p-2 rounded-lg text-white"
        >
          {loading ? "Loading..." : "Convert"}
        </button>
      </div>
      <div className="flex justify-center items-center">
        <input min="1" value={quality} type="range" onChange={(e) => setQuality(e.target.value)} />
        <label className="ml-2">{quality}</label>
      </div>
      <div className="flex flex-row gap-2 mt-5">
        <div className="h-full w-full min-w-[100px] min-h-[100px] max-w-[500px] bg-slate-500 rounded-md p-2 text-white">
          <h2>Before</h2>
          <img src={beforeImageUrl} />
          <label>{formatBytes(fileSizes.before)}</label>
        </div>
        <div className="h-full w-full min-w-[100px] min-h-[100px] max-w-[500px] bg-slate-500 rounded-md p-2 text-white">
          <h2>After</h2>
          <img src={afterImageUrl} />
          <label>{formatBytes(fileSizes.after)}</label>
        </div>
      </div>
      <Script src="/wasm/webp.js" strategy="beforeInteractive" />
    </main>
  );
}

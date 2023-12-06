import MainConverter from "@/components/MainConverter";
import { Metadata } from "next";
import React from "react";

/*
  Todo:
  - sytling the page
  > use icon to indicate the progress
  - user able to discard selected file
*/

export const metadata: Metadata = {
  title: 'WebP Convertor',
  description: 'created by Mochamad Farras Fauzan',
}


export default function Home() {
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
      <MainConverter />
    </main>
  );
}

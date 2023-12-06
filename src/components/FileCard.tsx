import { formatBytes } from "@/utils/number";
import React from "react";

interface FileCardProps {
  url: string;
  urlAfter: string;
  status: string;
  beforeSize: number;
  afterSize: number;
  filename: string;
  onClickImage: () => void;
}

function FileCard({
  url,
  urlAfter,
  status,
  beforeSize,
  afterSize,
  filename,
  onClickImage,
}: FileCardProps) {
  return (
    <div
      className={`flex flex-col sm:flex-row max-sm:h-96 h-28 w-full border-2 ${
        status !== "done" ? "border-slate-500" : "border-green-600"
      } p-2 rounded-lg gap-2`}
    >
      <div
        className="flex justify-center items-center overflow-hidden sm:w-24 h-[560px] sm:h-24"
        onClick={onClickImage}
      >
        <img
          alt="preview"
          className="w-full h-full object-cover cursor-pointer"
          src={url}
          onClick={onClickImage}
        />
      </div>
      <div className="flex flex-col flex-1">
        <label>{filename}</label>
        <label>{formatBytes(beforeSize)}</label>
      </div>
      <div className="flex flex-col">
        <label>Status: {status}</label>
        {status === "done" && <label>{formatBytes(afterSize)}</label>}
        {status === "done" && (
          <a
            className="p-1 bg-teal-500 rounded-md text-center"
            href={urlAfter}
            download={filename}
          >
            Download
          </a>
        )}
      </div>
    </div>
  );
}

export default FileCard;

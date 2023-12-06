import React, { useRef } from "react";

interface FileUploadProps {
  disabled: boolean;
  loading: boolean;
  totalSelectedFile: number;
  onFileChange: React.ChangeEventHandler<HTMLInputElement>;
  onConvertButtonClick: () => void;
}

function FileUpload({
  disabled,
  loading,
  onFileChange,
  totalSelectedFile,
  onConvertButtonClick,
}: FileUploadProps) {
  const inputFileRef = useRef<HTMLInputElement | null>(null);

  return (
    <div className="w-full max-w-lg">
      <div
        className={`flex justify-between items-stretch border-2 ${
          disabled ? "border-slate-500" : "border-green-600"
        } rounded-md mb-2 overflow-hidden`}
      >
        <div
          onClick={() => inputFileRef.current?.click()}
          className="flex items-center flex-1 pl-2 hover:cursor-pointer"
        >
          {totalSelectedFile > 0
            ? `${totalSelectedFile} selected file`
            : "Select files"}
        </div>
        <button
          disabled={!Boolean(totalSelectedFile) || loading}
          onClick={onConvertButtonClick}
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
  );
}

export default FileUpload;

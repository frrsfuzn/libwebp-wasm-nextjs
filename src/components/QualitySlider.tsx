import React from "react";

interface QualitySliderProps {
  disabled: boolean;
  quality: number;
  setQuality: React.Dispatch<React.SetStateAction<number>>;
}

function QualitySlider({ disabled, quality, setQuality }: QualitySliderProps) {
  return (
    <div className="flex justify-center items-center">
      <label className="mr-5">Quality</label>
      <input
        disabled={disabled}
        min="1"
        value={quality}
        multiple
        type="range"
        onChange={(e) => setQuality(parseInt(e.target.value))}
      />
      <input
        disabled={disabled}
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
  );
}

export default QualitySlider;

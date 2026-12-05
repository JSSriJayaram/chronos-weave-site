import { useState } from "react";

// Drag to compare a real blurred photo with the restored output
// (HDC 2021 data, level 14, an official test image).
const Compare = () => {
  const [split, setSplit] = useState(50);
  return (
    <div>
      <p className="demo-title mb-1.5">Measured: level 14, official test image</p>
      <div className="relative overflow-hidden rounded-lg">
        <img src="/deblur/test/l14-unet.jpg" alt="Text restored by the U-Net" className="block w-full" />
        <img
          src="/deblur/test/l14-blurred.jpg"
          alt="The same text photographed out of focus"
          className="absolute inset-0 w-full"
          style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}
        />
        <span className="absolute inset-y-0 w-0.5 bg-[#ff9d5c]" style={{ left: `${split}%` }} />
        <input
          type="range"
          min={0}
          max={100}
          value={split}
          onChange={(e) => setSplit(Number(e.target.value))}
          aria-label="Reveal blurred or restored image"
          className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
        />
      </div>
      <div className="mt-1 flex justify-between text-[10px] text-muted-foreground">
        <span>blurred input</span>
        <span>restored: 91% of characters read</span>
      </div>
    </div>
  );
};

export default Compare;

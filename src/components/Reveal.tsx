import { useRef, useState } from "react";

// A "liquid" lens: the cursor reveals the restored text under the blurred photo.
const Reveal = () => {
  const box = useRef<HTMLDivElement>(null);
  const [lens, setLens] = useState({ x: 62, y: 50 });

  const move = (e: React.PointerEvent) => {
    const r = box.current!.getBoundingClientRect();
    setLens({
      x: ((e.clientX - r.left) / r.width) * 100,
      y: ((e.clientY - r.top) / r.height) * 100,
    });
  };
  const mask = `radial-gradient(circle at ${lens.x}% ${lens.y}%, transparent 0 11%, rgb(0 0 0 / 0.5) 15%, #000 20%)`;

  return (
    <figure>
      <div
        ref={box}
        onPointerMove={move}
        onPointerDown={move}
        className="relative cursor-crosshair touch-pan-y overflow-hidden rounded-3xl border border-white/10"
      >
        <img src="/deblur/test/l14-unet.jpg" alt="Restored text" className="block w-full" />
        <img
          src="/deblur/test/l14-blurred.jpg"
          alt="The same text photographed out of focus"
          className="absolute inset-0 h-full w-full"
          style={{ maskImage: mask, WebkitMaskImage: mask }}
        />
      </div>
      <figcaption className="mt-3 text-xs text-muted-foreground">
        Move over the photo to deblur it. Official test image, level 14: blurred input and U-Net
        output.
      </figcaption>
    </figure>
  );
};

export default Reveal;

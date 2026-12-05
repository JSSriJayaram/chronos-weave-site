import { useEffect, useRef } from "react";

// A short hyperspace streak, played when a project is opened.
const DURATION = 750;

const Warp = ({ play, color }: { play: number | null; color: string }) => {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (play === null || !canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const width = (canvas.width = window.innerWidth);
    const height = (canvas.height = window.innerHeight);
    const ctx = canvas.getContext("2d")!;
    const stars = Array.from({ length: 260 }, () => ({
      angle: Math.random() * Math.PI * 2,
      start: 20 + Math.random() * Math.max(width, height) * 0.5,
      speed: 0.5 + Math.random(),
    }));
    let frame = 0;
    let first: number | null = null;
    const draw = (now: number) => {
      first ??= now;
      const t = Math.min(1, (now - first) / DURATION);
      ctx.clearRect(0, 0, width, height);
      ctx.globalAlpha = Math.sin(Math.PI * t);
      ctx.lineWidth = 1.5;
      stars.forEach((s, i) => {
        const near = s.start * (1 + t * t * 5 * s.speed);
        const far = near * (1 + 0.5 * t);
        ctx.strokeStyle = i % 4 ? color : "#ffffff";
        ctx.beginPath();
        ctx.moveTo(width / 2 + Math.cos(s.angle) * near, height / 2 + Math.sin(s.angle) * near);
        ctx.lineTo(width / 2 + Math.cos(s.angle) * far, height / 2 + Math.sin(s.angle) * far);
        ctx.stroke();
      });
      if (t < 1) frame = requestAnimationFrame(draw);
      else ctx.clearRect(0, 0, width, height);
    };
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      ctx.clearRect(0, 0, width, height);
    };
  }, [play, color]);

  return <canvas ref={ref} className="pointer-events-none fixed inset-0 z-40 h-full w-full" />;
};

export default Warp;

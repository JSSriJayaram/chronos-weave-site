import { useEffect, useRef, useState } from "react";
import { ArrowDown } from "lucide-react";
import MathBackdrop from "./MathBackdrop";
import { profile } from "@/data/portfolio";

// The opening title card: the name is built from particles. Sweeping or
// clicking scatters them, and they always find their way back.

const ROLL = [profile.role, "Computer Vision", "Image Deblurring", profile.role];

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

interface Particle {
  hx: number;
  hy: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  radius: number;
  delay: number;
  free: number; // until this time, the particle drifts without being pulled home
  color: string;
  size: number;
}

function build(width: number, height: number) {
  const narrow = width < 700;
  const lines = narrow ? ["SRI", "JAYARAM"] : ["SRI JAYARAM"];
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;
  const font = (size: number) => `800 ${size}px Geist, Inter, system-ui, sans-serif`;
  ctx.font = font(100);
  const widest = Math.max(...lines.map((l) => ctx.measureText(l).width));
  const size = Math.min((width * 0.88 * 100) / widest, height * 0.28);
  ctx.font = font(size);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const centre = height * 0.44;
  lines.forEach((line, i) =>
    ctx.fillText(line, width / 2, centre + (i - (lines.length - 1) / 2) * size),
  );
  const data = ctx.getImageData(0, 0, width, height).data;
  const gap = narrow ? 3 : 5;
  const particles: Particle[] = [];
  const spread = Math.max(width, height) * 0.7;
  for (let y = 0; y < height; y += gap) {
    for (let x = 0; x < width; x += gap) {
      if (data[(y * width + x) * 4 + 3] < 128) continue;
      const color =
        Math.random() < 0.08 ? "#ffffff" : x < width * 0.37 ? "#2ee6ff" : x < width * 0.65 ? "#a574ff" : "#ff9d5c";
      particles.push({
        hx: x,
        hy: y,
        x,
        y,
        vx: 0,
        vy: 0,
        angle: Math.random() * Math.PI * 2,
        radius: (0.35 + Math.random() * 0.65) * spread,
        delay: (x / width) * 0.45 + Math.random() * 0.15,
        free: 0,
        color,
        size: 2 + Math.random() * 1.6,
      });
    }
  }
  particles.sort((a, b) => (a.color < b.color ? -1 : 1));
  return { particles, bottom: centre + (lines.length * size) / 2 };
}

const TitleCard = () => {
  const section = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [textTop, setTextTop] = useState<number | null>(null);

  useEffect(() => {
    const host = section.current!;
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0;
    let height = 0;
    let particles: Particle[] = [];
    let time = 0;
    let last: number | null = null;
    let frame = 0;
    let visible = true;
    const pointer = { x: -999, y: -999 };

    const setup = () => {
      width = host.clientWidth;
      height = host.clientHeight;
      const ratio = Math.min(1.25, window.devicePixelRatio || 1);
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      const built = build(width, height);
      particles = built.particles;
      setTextTop(built.bottom + 22);
    };

    const draw = (now: number) => {
      const dt = Math.min(0.033, last === null ? 0 : (now - last) / 1000);
      time += dt;
      last = now;
      // Fade the last frame instead of clearing it, which leaves trails.
      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = "rgba(0,0,0,0.45)";
      ctx.fillRect(0, 0, width, height);
      ctx.globalCompositeOperation = "source-over";

      let color = "";
      for (const p of particles) {
        const formed = still ? 1 : ease(clamp01((time - p.delay) / 1.3));
        let alpha = 1;
        if (formed < 1) {
          const spin = p.angle + (1 - formed) * 7;
          p.x = p.hx + Math.cos(spin) * p.radius * (1 - formed);
          p.y = p.hy + Math.sin(spin) * p.radius * (1 - formed) * 0.55;
          alpha = 0.25 + formed * 0.75;
        } else {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 4900) {
            const d = Math.sqrt(d2) || 1;
            const push = (1 - d / 70) * 2600 * dt;
            p.vx += (dx / d) * push + (Math.random() - 0.5) * 40;
            p.vy += (dy / d) * push + (Math.random() - 0.5) * 40;
            p.free = time + 0.25;
          }
          // A damped spring brings each particle home.
          if (time > p.free) {
            p.vx += (p.hx - p.x) * 38 * dt;
            p.vy += (p.hy - p.y) * 38 * dt;
          }
          const drag = Math.exp(-(time > p.free ? 6 : 1.6) * dt);
          p.vx *= drag;
          p.vy *= drag;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
        }
        if (p.color !== color) {
          color = p.color;
          ctx.fillStyle = color;
        }
        ctx.globalAlpha = alpha;
        ctx.fillRect(p.x, p.y, p.size, p.size);
      }
      ctx.globalAlpha = 1;
      frame = visible && !still ? requestAnimationFrame(draw) : 0;
    };

    const start = () => {
      last = null;
      if (!frame) frame = requestAnimationFrame(draw);
    };

    const local = (e: PointerEvent | MouseEvent) => {
      const box = canvas.getBoundingClientRect();
      return [e.clientX - box.left, e.clientY - box.top];
    };
    const onMove = (e: PointerEvent) => ([pointer.x, pointer.y] = local(e));
    const onLeave = () => (pointer.x = pointer.y = -999);
    // A click disintegrates the whole name for a moment.
    const onClick = (e: MouseEvent) => {
      const [x, y] = local(e);
      particles.forEach((p) => {
        const dx = p.x - x;
        const dy = p.y - y;
        const d = Math.hypot(dx, dy) || 1;
        const force = (260 + Math.random() * 620) * (1 - clamp01(d / (width * 1.2)));
        p.vx += (dx / d) * force + (Math.random() - 0.5) * 160;
        p.vy += (dy / d) * force - Math.random() * 180;
        p.free = time + 0.45 + Math.random() * 0.35;
      });
    };

    setup();
    start();
    // Stop drawing once the title card has scrolled away.
    const watcher = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
    });
    watcher.observe(host);
    let resizing = 0;
    const onResize = () => {
      if (host.clientWidth === width) return; // phone toolbars only change height
      window.clearTimeout(resizing);
      resizing = window.setTimeout(() => {
        setup();
        start();
      }, 200);
    };
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerleave", onLeave);
    canvas.addEventListener("click", onClick);
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(resizing);
      watcher.disconnect();
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("click", onClick);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <section id="title" ref={section} className="relative h-[100svh] min-h-[520px] overflow-hidden">
      <h1 className="sr-only">
        {profile.name}, {profile.role}
      </h1>
      <MathBackdrop layout="title" />
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full cursor-crosshair touch-pan-y" />
      <div
        className="pointer-events-none absolute inset-x-0 h-8 overflow-hidden text-center font-mono text-sm uppercase tracking-[0.35em] text-foreground/80"
        style={{ top: textTop ?? "62%" }}
        aria-hidden="true"
      >
        <div className="role-roll">
          {ROLL.map((word, i) => (
            <p key={i} className="h-8 leading-8">
              {word}
            </p>
          ))}
        </div>
      </div>
      <a
        href="#about"
        className="absolute inset-x-0 bottom-7 mx-auto flex w-fit flex-col items-center gap-2 text-xs text-muted-foreground hover:text-foreground"
      >
        scroll
        <ArrowDown className="bounce h-4 w-4" />
      </a>
    </section>
  );
};

export default TitleCard;

import { useEffect, useRef, useState } from "react";
import photo from "@/assets/my.jpg";
import { profile } from "@/data/portfolio";

// The opening: me, built from particles. Sweep across or click to break the
// picture apart, and the portfolio appears behind it.

const SWEEP_TO_FINISH = 0.25; // share swept away before the rest follows

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

interface Particle {
  hx: number;
  hy: number;
  angle: number;
  radius: number;
  delay: number;
  color: string;
  size: number;
  // set once the particle breaks free
  gone: boolean;
  at: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
}

const particle = (hx: number, hy: number, color: string, size: number, spread: number): Particle => ({
  hx,
  hy,
  color,
  size,
  angle: Math.random() * Math.PI * 2,
  radius: (0.35 + Math.random() * 0.65) * spread,
  delay: Math.random() * 0.45,
  gone: false,
  at: Infinity,
  x: hx,
  y: hy,
  vx: 0,
  vy: 0,
});

function layout(width: number, height: number) {
  const narrow = width < 768;
  const photoHeight = narrow ? height * 0.3 : Math.min(height * 0.66, width * 0.42);
  return {
    narrow,
    photoHeight,
    photoCentre: narrow ? [width / 2, height * 0.22] : [width * 0.27, height * 0.5],
    textX: narrow ? width / 2 : width * 0.52,
    nameY: narrow ? height * 0.45 : height * 0.3,
    nameSize: narrow ? Math.min(width * 0.17, 64) : Math.min(width * 0.085, height * 0.15),
  };
}

function nameParticles(width: number, height: number, spread: number) {
  const { narrow, textX, nameY, nameSize } = layout(width, height);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;
  ctx.font = `800 ${nameSize}px Geist, Inter, system-ui, sans-serif`;
  ctx.textAlign = narrow ? "center" : "left";
  ctx.textBaseline = "middle";
  ["SRI", "JAYARAM"].forEach((line, i) => ctx.fillText(line, textX, nameY + i * nameSize * 0.98));
  const data = ctx.getImageData(0, 0, width, height).data;
  const gap = narrow ? 3 : 5;
  const out: Particle[] = [];
  for (let y = 0; y < height; y += gap) {
    for (let x = 0; x < width; x += gap) {
      if (data[(y * width + x) * 4 + 3] < 128) continue;
      const color = Math.random() < 0.1 ? "#ffffff" : y < nameY + nameSize * 0.5 ? "#2ee6ff" : "#a574ff";
      out.push(particle(x, y, color, narrow ? 2.4 : 3.4, spread));
    }
  }
  return { particles: out, bottom: nameY + nameSize * 1.5 };
}

function photoParticles(image: HTMLImageElement, width: number, height: number, spread: number) {
  const { narrow, photoHeight, photoCentre } = layout(width, height);
  const h = Math.round(photoHeight);
  const w = Math.round((h * image.width) / image.height);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(image, 0, 0, w, h);
  const data = ctx.getImageData(0, 0, w, h).data;
  const gap = narrow ? 3 : 4;
  const out: Particle[] = [];
  // Only the plain backdrop connected to the edges is left out, so a white shirt stays.
  const backdrop = new Uint8Array(w * h);
  const queue: number[] = [];
  const visit = (x: number, y: number) => {
    if (x < 0 || y < 0 || x >= w || y >= h || backdrop[y * w + x]) return;
    const i = (y * w + x) * 4;
    if (Math.min(data[i], data[i + 1], data[i + 2]) <= 226) return;
    backdrop[y * w + x] = 1;
    queue.push(x, y);
  };
  for (let x = 0; x < w; x++) visit(x, 0);
  for (let y = 0; y < h; y++) {
    visit(0, y);
    visit(w - 1, y);
  }
  while (queue.length) {
    const y = queue.pop()!;
    const x = queue.pop()!;
    visit(x + 1, y);
    visit(x - 1, y);
    visit(x, y + 1);
    visit(x, y - 1);
  }
  // Lift dark pixels so hair shows on black, and round to limit colour changes.
  const lift = (v: number) => Math.round((48 + v * 0.8) / 12) * 12;
  for (let y = 0; y < h; y += gap) {
    for (let x = 0; x < w; x += gap) {
      const i = (y * w + x) * 4;
      const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
      if (backdrop[y * w + x]) continue;
      out.push(
        particle(
          photoCentre[0] - w / 2 + x,
          photoCentre[1] - h / 2 + y,
          `rgb(${lift(r)},${lift(g)},${lift(b)})`,
          gap - 0.4,
          spread,
        ),
      );
    }
  }
  return out;
}

const Intro = ({ onReveal, onDone }: { onReveal: () => void; onDone: () => void }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const backdrop = useRef<HTMLDivElement>(null);
  const words = useRef<HTMLDivElement>(null);
  const meter = useRef<HTMLSpanElement>(null);
  const burst = useRef<(x: number, y: number) => void>(() => undefined);
  const [textTop, setTextTop] = useState<number | null>(null);
  const callbacks = useRef({ onReveal, onDone });
  callbacks.current = { onReveal, onDone };

  useEffect(() => {
    const canvas = canvasRef.current!;
    const width = window.innerWidth;
    const height = window.innerHeight;
    const ratio = Math.min(1.25, window.devicePixelRatio || 1);
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    const ctx = canvas.getContext("2d")!;
    ctx.scale(ratio, ratio);
    document.body.style.overflow = "hidden";

    const spread = Math.max(width, height) * 0.7;
    const name = nameParticles(width, height, spread);
    let particles = name.particles;
    setTextTop(name.bottom);
    const image = new Image();
    image.onload = () => {
      particles = particles.concat(photoParticles(image, width, height, spread));
      particles.sort((a, b) => (a.color < b.color ? -1 : 1));
    };
    image.src = photo;

    let time = 0;
    let last: number | null = null;
    let frame = 0;
    let swept = 0;
    let finishedAt: number | null = null;
    let revealed = false;
    const pointer = { x: -999, y: -999, dx: 0, dy: 0 };

    const release = (p: Particle, at: number, fromX: number, fromY: number, force: number) => {
      const dx = p.hx - fromX;
      const dy = p.hy - fromY;
      const d = Math.hypot(dx, dy) || 1;
      const speed = force * (0.4 + Math.random());
      p.gone = true;
      p.at = at;
      p.x = p.hx;
      p.y = p.hy;
      p.vx = (dx / d) * speed + (Math.random() - 0.5) * 90;
      p.vy = (dy / d) * speed - Math.random() * 120;
    };

    // Everything left blows apart in a wave starting where you touched.
    burst.current = (x, y) => {
      if (finishedAt !== null) return;
      finishedAt = time;
      particles.forEach((p) => {
        if (!p.gone) release(p, time + Math.hypot(p.hx - x, p.hy - y) / 1500, x, y, 320);
      });
    };

    const onMove = (e: PointerEvent) => {
      pointer.dx = e.clientX - pointer.x;
      pointer.dy = e.clientY - pointer.y;
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      if (finishedAt !== null || time < 1.4) return;
      particles.forEach((p) => {
        if (p.gone || Math.hypot(p.hx - pointer.x, p.hy - pointer.y) > 48) return;
        release(p, time, pointer.x - pointer.dx, pointer.y - pointer.dy, 190);
        swept++;
      });
      if (swept > particles.length * SWEEP_TO_FINISH) burst.current(pointer.x, pointer.y);
    };
    const onKey = (e: KeyboardEvent) => {
      if (["Enter", " ", "Escape", "ArrowDown"].includes(e.key)) burst.current(width / 2, height / 2);
    };
    const onWheel = () => burst.current(width / 2, height / 2);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("keydown", onKey);
    window.addEventListener("wheel", onWheel, { passive: true });

    const draw = (now: number) => {
      const dt = Math.min(0.05, last === null ? 0 : (now - last) / 1000);
      time += dt;
      last = now;

      // Fade the last frame instead of clearing it, which leaves trails.
      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = "rgba(0,0,0,0.45)";
      ctx.fillRect(0, 0, width, height);
      ctx.globalCompositeOperation = "source-over";

      let color = "";
      for (const p of particles) {
        let x: number;
        let y: number;
        let alpha = 1;
        if (p.gone && time >= p.at) {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.vy -= 60 * dt;
          x = p.x;
          y = p.y;
          alpha = clamp01(1 - (time - p.at) / 1.1);
          if (alpha <= 0.02) continue;
        } else {
          const formed = ease(clamp01((time - p.delay) / 1.2));
          const spin = p.angle + (1 - formed) * 7;
          x = p.hx + Math.cos(spin) * p.radius * (1 - formed);
          y = p.hy + Math.sin(spin) * p.radius * (1 - formed) * 0.55;
          alpha = 0.25 + formed * 0.75;
        }
        if (p.color !== color) {
          color = p.color;
          ctx.fillStyle = color;
        }
        ctx.globalAlpha = alpha;
        ctx.fillRect(x, y, p.size, p.size);
      }
      ctx.globalAlpha = 1;

      const leaving = finishedAt === null ? 0 : time - finishedAt;
      if (words.current) {
        words.current.style.opacity = String(clamp01((time - 1) / 0.6) * (1 - clamp01(leaving / 0.4)));
      }
      if (meter.current) {
        meter.current.style.width = `${clamp01(swept / (particles.length * SWEEP_TO_FINISH)) * 100}%`;
      }
      if (backdrop.current) {
        backdrop.current.style.opacity = String(1 - clamp01((leaving - 0.6) / 0.9));
      }
      if (finishedAt !== null && !revealed && leaving > 0.6) {
        revealed = true;
        callbacks.current.onReveal();
      }
      if (leaving > 1.9) {
        callbacks.current.onDone();
        return;
      }
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(frame);
      document.body.style.overflow = "";
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("wheel", onWheel);
    };
  }, []);

  return (
    <div className="fixed inset-0 z-[100] touch-none select-none">
      <div ref={backdrop} className="absolute inset-0 bg-[#05060a]" />
      <canvas
        ref={canvasRef}
        onClick={(e) => burst.current(e.clientX, e.clientY)}
        className="absolute inset-0 h-full w-full cursor-crosshair"
      />
      <div
        ref={words}
        className="pointer-events-none absolute inset-x-6 text-center md:inset-x-auto md:left-[52%] md:w-[40%] md:text-left"
        style={{ top: textTop ?? "60%", opacity: 0 }}
      >
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-[#ff9d5c]">{profile.role}</p>
        <p className="serif mt-3 text-xl leading-snug sm:text-2xl">{profile.tagline}</p>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{profile.about[0]}</p>
        <p className="mt-6 text-sm">Sweep across me to disintegrate, or click.</p>
        <span className="mt-2 block h-0.5 w-full max-w-xs bg-white/10 max-md:mx-auto">
          <span ref={meter} className="block h-full bg-[#ff9d5c]" style={{ width: 0 }} />
        </span>
      </div>
      <button
        onClick={() => {
          callbacks.current.onReveal();
          callbacks.current.onDone();
        }}
        className="pill-btn absolute bottom-6 right-6"
      >
        Skip intro
      </button>
    </div>
  );
};

export default Intro;

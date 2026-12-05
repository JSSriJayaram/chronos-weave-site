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
  nx: number; // position across the name, 0 to 1, for the passing light
}

// Ivory through champagne to bronze: one family, shaded across the name.
const SHADES = ["#fff9ee", "#fdf0d6", "#f8e2b6", "#f2d49a", "#eac482", "#e0b06c", "#d49d5d"];
const FACE = '"Instrument Serif", Georgia, serif';

function build(width: number, height: number) {
  const narrow = width < 700;
  // [text, italic] pieces, line by line
  const lines: [string, boolean][][] = narrow
    ? [[["Sri", true]], [["Jayaram", false]]]
    : [[["Sri ", true], ["Jayaram", false]]];
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;
  const font = (size: number, italic: boolean) => `${italic ? "italic " : ""}400 ${size}px ${FACE}`;
  const widthOf = (line: [string, boolean][], size: number) =>
    line.reduce((total, [text, italic]) => {
      ctx.font = font(size, italic);
      return total + ctx.measureText(text).width;
    }, 0);
  const widest = Math.max(...lines.map((l) => widthOf(l, 100)));
  const size = Math.min((width * (narrow ? 0.82 : 0.74) * 100) / widest, height * 0.34);
  const centre = height * 0.45;
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#fff";
  lines.forEach((line, i) => {
    let x = (width - widthOf(line, size)) / 2;
    const y = centre + (i - (lines.length - 1) / 2) * size * 0.88;
    line.forEach(([text, italic]) => {
      ctx.font = font(size, italic);
      ctx.fillText(text, x, y);
      x += ctx.measureText(text).width;
    });
  });

  const data = ctx.getImageData(0, 0, width, height).data;
  const left = (width - widest * (size / 100)) / 2;
  const span = widest * (size / 100);
  const gap = narrow ? 2 : 3;
  const particles: Particle[] = [];
  const spread = Math.max(width, height) * 0.7;
  for (let y = 0; y < height; y += gap) {
    for (let x = 0; x < width; x += gap) {
      if (data[(y * width + x) * 4 + 3] < 128) continue;
      const nx = clamp01((x - left) / span);
      const shade = Math.min(SHADES.length - 1, Math.floor((nx * 0.75 + Math.random() * 0.25) * SHADES.length));
      particles.push({
        hx: x,
        hy: y,
        x,
        y,
        vx: 0,
        vy: 0,
        angle: Math.random() * Math.PI * 2,
        radius: (0.35 + Math.random() * 0.65) * spread,
        delay: nx * 0.45 + Math.random() * 0.15,
        free: 0,
        color: SHADES[shade],
        size: gap - 0.6 + Math.random() * 0.8,
        nx,
      });
    }
  }
  particles.sort((a, b) => (a.color < b.color ? -1 : 1));

  // A soft halo of the whole name, drawn once and reused every frame.
  const glow = document.createElement("canvas");
  glow.width = width;
  glow.height = height;
  const g = glow.getContext("2d")!;
  g.shadowColor = "rgba(240, 199, 119, 0.9)";
  g.shadowBlur = 42;
  g.shadowOffsetX = width;
  g.drawImage(canvas, -width, 0);

  const bottom = centre + (lines.length * size * 0.88) / 2;
  return { particles, glow, bottom };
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
    let glow: HTMLCanvasElement | null = null;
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
      glow = built.glow;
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
      if (glow) {
        ctx.globalAlpha = 0.07 * clamp01((time - 1) / 1.2);
        ctx.drawImage(glow, 0, 0, width, height);
      }
      // A band of light crosses the name every few seconds.
      const band = ((time * 0.28) % 1.9) - 0.3;
      const lit: Particle[] = [];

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
        // the name breathes very slightly
        const y = p.y + Math.sin(time * 1.6 + p.hx * 0.018) * 1.1;
        ctx.globalAlpha = alpha;
        ctx.fillRect(p.x, y, p.size, p.size);
        if (formed === 1 && Math.abs(p.nx - (p.hy / height) * 0.18 + 0.08 - band) < 0.055) lit.push(p);
      }
      ctx.fillStyle = "#ffffff";
      ctx.globalAlpha = 0.9;
      for (const p of lit) {
        ctx.fillRect(p.x - 0.4, p.y + Math.sin(time * 1.6 + p.hx * 0.018) * 1.1 - 0.4, p.size + 0.8, p.size + 0.8);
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

    // The serif must be loaded before the name can be turned into particles.
    let alive = true;
    Promise.all([document.fonts.load(`400 100px ${FACE}`), document.fonts.load(`italic 400 100px ${FACE}`)])
      .catch(() => undefined)
      .then(() => {
        if (!alive) return;
        setup();
        start();
      });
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
      alive = false;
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
        className="pointer-events-none absolute inset-x-0 h-8 overflow-hidden text-center font-mono text-sm uppercase tracking-[0.5em] text-[#f2d49a]"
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

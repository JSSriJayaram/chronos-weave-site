import { memo, useEffect, useRef } from "react";

// A living background of AI and maths: vectors drifting through a field,
// attention arcs, a state-space scan, a loss surface and more. Purely visual.

type Ctx = CanvasRenderingContext2D;
// Every scene draws inside a 240 x 150 box.
type Scene = (ctx: Ctx, t: number) => void;

const TAU = Math.PI * 2;
const noise = (n: number) => {
  const v = Math.sin(n * 127.1) * 43758.5453;
  return v - Math.floor(v);
};

const line = (ctx: Ctx, x1: number, y1: number, x2: number, y2: number) => {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
};

const arrow = (ctx: Ctx, x1: number, y1: number, x2: number, y2: number, head = 6) => {
  const a = Math.atan2(y2 - y1, x2 - x1);
  line(ctx, x1, y1, x2, y2);
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - head * Math.cos(a - 0.45), y2 - head * Math.sin(a - 0.45));
  ctx.lineTo(x2 - head * Math.cos(a + 0.45), y2 - head * Math.sin(a + 0.45));
  ctx.closePath();
  ctx.fill();
};

const dot = (ctx: Ctx, x: number, y: number, r: number) => {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
};

const paint = (ctx: Ctx, color: string, alpha: number) => {
  ctx.fillStyle = ctx.strokeStyle = color;
  ctx.globalAlpha = alpha;
};

// A grid being stretched by a matrix; its eigenvectors only change length.
const eigen: Scene = (ctx, t) => {
  const a = 1 + 0.4 * Math.sin(t * 0.8);
  const b = 0.45 * Math.sin(t * 0.55);
  const d = 1 - 0.3 * Math.sin(t * 0.8);
  const at = (x: number, y: number) => [120 + (a * x + b * y) * 20, 75 + (b * x + d * y) * 20];
  paint(ctx, "#6f86c9", 0.35);
  for (let i = -3; i <= 3; i++) {
    const [p, q, r, s] = [at(i, -3), at(i, 3), at(-3, i), at(3, i)];
    line(ctx, p[0], p[1], q[0], q[1]);
    line(ctx, r[0], r[1], s[0], s[1]);
  }
  paint(ctx, "#ffffff", 0.5);
  ctx.beginPath();
  for (let i = 0; i <= 48; i++) {
    const [x, y] = at(2 * Math.cos((i / 48) * TAU), 2 * Math.sin((i / 48) * TAU));
    if (i) ctx.lineTo(x, y);
    else ctx.moveTo(x, y);
  }
  ctx.stroke();
  const angle = 0.5 * Math.atan2(2 * b, a - d);
  ["#4df0b0", "#ff9d5c"].forEach((color, k) => {
    const [x, y] = [Math.cos(angle + (k * Math.PI) / 2), Math.sin(angle + (k * Math.PI) / 2)];
    const [ex, ey] = at(2 * x, 2 * y);
    paint(ctx, color, 1);
    ctx.lineWidth = 2;
    arrow(ctx, 120, 75, ex, ey, 8);
    ctx.lineWidth = 1;
  });
};

// Transformer: one token at a time looks at all the others.
const attention: Scene = (ctx, t) => {
  const n = 8;
  const x = (i: number) => 18 + i * 29;
  const query = Math.floor(t * 1.3) % n;
  const rise = Math.min(1, ((t * 1.3) % 1) * 2.2);
  for (let k = 0; k < n; k++) {
    const weight = Math.pow(noise(query * 13 + k), 2);
    paint(ctx, k % 3 === 0 ? "#2ee6ff" : k % 3 === 1 ? "#5c9dff" : "#a574ff", 0.15 + weight * 0.85);
    ctx.lineWidth = 0.5 + weight * 3;
    ctx.beginPath();
    ctx.moveTo(x(query), 38);
    ctx.bezierCurveTo(x(query), 85, x(k), 70, x(k), 38 + 74 * rise);
    ctx.stroke();
    ctx.lineWidth = 1;
    paint(ctx, "#8fb4ff", 0.25 + weight * 0.75);
    ctx.fillRect(x(k) - 9, 114, 18, 14);
    paint(ctx, "#ffffff", k === query ? 1 : 0.22);
    ctx.fillRect(x(k) - 9, 22, 18, 14);
  }
};

// Mamba: a single state sweeps the sequence, deciding what to keep.
const mamba: Scene = (ctx, t) => {
  const n = 11;
  const x = (i: number) => 14 + i * 21;
  const head = (t * 2.4) % (n + 3);
  paint(ctx, "#b8f24a", 0.25);
  line(ctx, x(0), 55, x(n - 1), 55);
  for (let i = 0; i < n; i++) {
    const gate = noise(i * 7 + Math.floor((t * 2.4) / (n + 3)) * 31);
    const seen = head - i;
    const glow = seen < 0 ? 0 : Math.exp(-seen * 0.35);
    paint(ctx, "#b8f24a", 0.18 + glow * gate * 0.8);
    line(ctx, x(i), 108, x(i), 108 - 48 * Math.min(1, Math.max(0, seen)) * (0.3 + gate * 0.7));
    ctx.fillRect(x(i) - 7, 110, 14, 14);
    paint(ctx, "#e9ffc0", 0.15 + glow * 0.85);
    dot(ctx, x(i), 55, 2 + glow * gate * 5);
  }
  const hx = x(Math.min(head, n - 1));
  paint(ctx, "#ffffff", 0.9);
  dot(ctx, hx, 55, 4);
  paint(ctx, "#b8f24a", 0.25);
  dot(ctx, hx, 55, 12);
  // the compressed memory the state carries
  for (let k = 0; k < 6; k++) {
    paint(ctx, "#b8f24a", 0.15 + 0.7 * noise(k + Math.floor(Math.min(head, n))));
    ctx.fillRect(hx - 22 + k * 7.5, 22, 6, 14);
  }
};

// Signals moving forward through a dense network.
const network: Scene = (ctx, t) => {
  const layers = [4, 6, 6, 3];
  const pos = (l: number, i: number) => [30 + l * 60, 75 + (i - (layers[l] - 1) / 2) * 22];
  const wave = (t * 1.2) % (layers.length + 0.5);
  for (let l = 0; l < layers.length - 1; l++) {
    for (let i = 0; i < layers[l]; i++) {
      for (let j = 0; j < layers[l + 1]; j++) {
        const [x1, y1] = pos(l, i);
        const [x2, y2] = pos(l + 1, j);
        paint(ctx, "#7d6bff", 0.16);
        line(ctx, x1, y1, x2, y2);
        const p = wave - l;
        if (p > 0 && p < 1 && noise(l * 31 + i * 7 + j) > 0.55) {
          paint(ctx, "#ffffff", 0.95);
          dot(ctx, x1 + (x2 - x1) * p, y1 + (y2 - y1) * p, 1.7);
        }
      }
    }
  }
  layers.forEach((count, l) => {
    for (let i = 0; i < count; i++) {
      const [x, y] = pos(l, i);
      paint(ctx, "#c3b4ff", 0.3 + 0.7 * Math.exp(-((wave - l) ** 2) * 4));
      dot(ctx, x, y, 5);
    }
  });
};

// A ball finding its way down a turning loss surface.
const descent: Scene = (ctx, t) => {
  const spin = t * 0.25;
  const height = (x: number, y: number) =>
    0.55 * (x * x + y * y) + 0.16 * Math.sin(3 * x) * Math.cos(3 * y);
  const project = (x: number, y: number, z: number) => {
    const rx = x * Math.cos(spin) - y * Math.sin(spin);
    const ry = x * Math.sin(spin) + y * Math.cos(spin);
    return [120 + rx * 68, 112 + ry * 24 - z * 62];
  };
  for (let k = -6; k <= 6; k++) {
    for (const along of [true, false]) {
      paint(ctx, "#ff7d7d", 0.3);
      ctx.beginPath();
      for (let s = -12; s <= 12; s++) {
        const [x, y] = along ? [s / 12, k / 6] : [k / 6, s / 12];
        const [px, py] = project(x, y, height(x, y));
        if (s === -12) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
  }
  const run = (t % 6) / 6;
  for (let i = 0; i < 26; i++) {
    const u = run - i * 0.012;
    if (u < 0) break;
    const r = 1.15 * Math.exp(-3.2 * u);
    const [x, y] = [r * Math.cos(u * 11 + 1), r * Math.sin(u * 11 + 1)];
    const [px, py] = project(x, y, height(x, y));
    paint(ctx, "#fff1c9", 1 - i / 26);
    dot(ctx, px, py, i === 0 ? 4.5 : 2);
  }
};

// Balls falling through pegs pile up into a bell curve.
const probability: Scene = (ctx, t) => {
  const rows = 7;
  paint(ctx, "#ffc14d", 0.3);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c <= r; c++) dot(ctx, 120 + (c - r / 2) * 18, 12 + r * 11, 1.4);
  }
  for (let b = 0; b < 14; b++) {
    const fall = (t * 0.55 + b / 14) % 1;
    const trial = Math.floor(t * 0.55 + b / 14);
    const step = fall * rows;
    let x = 0;
    for (let r = 0; r < Math.floor(step); r++) x += noise(b * 17 + trial * 5 + r) > 0.5 ? 0.5 : -0.5;
    x += (noise(b * 17 + trial * 5 + Math.floor(step)) > 0.5 ? 0.5 : -0.5) * (step % 1);
    paint(ctx, "#ffe2a3", 0.9);
    dot(ctx, 120 + x * 18, 8 + step * 11 - Math.sin((step % 1) * Math.PI) * 4, 2.4);
  }
  const grow = 0.75 + 0.25 * Math.sin(t * 0.9);
  for (let i = -8; i <= 8; i++) {
    const h = 52 * Math.exp(-(i * i) / 14) * grow;
    paint(ctx, "#ffc14d", 0.2 + 0.5 * Math.exp(-(i * i) / 14));
    ctx.fillRect(120 + i * 11 - 4.5, 146 - h, 9, h);
  }
};

// Embeddings turning in 3D, with their principal directions.
const embeddings: Scene = (ctx, t) => {
  const spin = t * 0.45;
  const project = (x: number, y: number, z: number) => {
    const rx = x * Math.cos(spin) - z * Math.sin(spin);
    const depth = x * Math.sin(spin) + z * Math.cos(spin);
    const s = 1 + depth * 0.18;
    return [120 + rx * 62 * s, 75 + (y + depth * 0.22) * 52 * s, s];
  };
  for (let i = 0; i < 130; i++) {
    const [u, v, w] = [noise(i) * TAU, Math.acos(2 * noise(i + 300) - 1), Math.cbrt(noise(i + 600))];
    const [px, py, s] = project(
      1.45 * w * Math.sin(v) * Math.cos(u),
      0.75 * w * Math.cos(v),
      0.55 * w * Math.sin(v) * Math.sin(u),
    );
    paint(ctx, i % 3 ? "#2ee6ff" : "#ff7ac6", 0.25 + (s - 0.75) * 1.1);
    dot(ctx, px, py, 1.6 * s);
  }
  const [ox, oy] = project(0, 0, 0);
  ([[1.6, 0, 0, "#ffffff"], [0, -0.95, 0, "#4df0b0"], [0, 0, 0.9, "#ff9d5c"]] as const).forEach(
    ([x, y, z, color]) => {
      const [px, py] = project(x, y, z);
      paint(ctx, color, 0.95);
      arrow(ctx, ox, oy, px, py);
    },
  );
};

// A travelling wave with measurement points: physics-informed fitting.
const wave: Scene = (ctx, t) => {
  const u = (x: number, row: number) =>
    Math.sin(x * 0.055 - t * 2 + row * 0.45) * Math.exp(-(((x - 120) / 110) ** 2)) * 22;
  for (let row = 0; row < 8; row++) {
    paint(ctx, "#2ee6ff", 0.15 + row * 0.1);
    ctx.beginPath();
    for (let x = 0; x <= 240; x += 5) {
      const y = 34 + row * 13 - u(x, row);
      if (x) ctx.lineTo(x, y);
      else ctx.moveTo(x, y);
    }
    ctx.stroke();
  }
  paint(ctx, "#ffffff", 0.95);
  for (let k = 0; k < 6; k++) {
    const x = 30 + k * 36;
    dot(ctx, x, 34 + 7 * 13 - u(x, 7), 2.6);
  }
};

// Where each scene sits, as fractions of the section.
type Spot = [Scene, number, number];

const wide: Record<"title" | "about" | "activity", Spot[]> = {
  title: [
    [eigen, 0.11, 0.2], [attention, 0.37, 0.17], [network, 0.63, 0.17], [descent, 0.89, 0.2],
    [mamba, 0.12, 0.8], [probability, 0.37, 0.83], [embeddings, 0.63, 0.83], [wave, 0.88, 0.8],
  ],
  about: [[embeddings, 0.92, 0.12], [attention, 0.1, 0.9], [mamba, 0.5, 0.93], [eigen, 0.92, 0.85]],
  activity: [[network, 0.9, 0.08], [descent, 0.08, 0.35], [wave, 0.92, 0.6], [probability, 0.08, 0.85]],
};
const narrow: Record<keyof typeof wide, Spot[]> = {
  title: [[eigen, 0.27, 0.22], [attention, 0.73, 0.22], [mamba, 0.27, 0.78], [embeddings, 0.73, 0.78]],
  about: [[embeddings, 0.75, 0.06], [mamba, 0.3, 0.96]],
  activity: [[network, 0.75, 0.05], [wave, 0.3, 0.5]],
};

const MathBackdrop = ({ layout }: { layout: keyof typeof wide }) => {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const quiet = layout !== "title";
    const pointer = { x: -999, y: -999 };
    let width = 0;
    let height = 0;
    let frame = 0;
    let visible = false;
    let flyers: { x: number; y: number; speed: number }[] = [];

    const setup = () => {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      const ratio = Math.min(1.25, window.devicePixelRatio || 1);
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      flyers = Array.from({ length: Math.round(width / 80) }, (_, i) => ({
        x: noise(i + 1) * width,
        y: noise(i + 50) * height,
        speed: 40 + noise(i + 99) * 70,
      }));
    };

    // The direction of the vector field at a point.
    const field = (x: number, y: number, t: number) =>
      Math.sin(x * 0.004 + t * 0.3) * 1.9 + Math.cos(y * 0.006 - t * 0.22) * 1.9;

    let last: number | null = null;
    const draw = (now: number) => {
      const t = still ? 2 : now / 1000;
      const dt = Math.min(0.05, last === null ? 0 : (now - last) / 1000);
      last = now;
      ctx.globalAlpha = 1;
      ctx.clearRect(0, 0, width, height);
      ctx.lineWidth = 1;

      // Vectors everywhere, turning toward the cursor when it comes near.
      for (let x = 30; x < width; x += 68) {
        for (let y = 30; y < height; y += 68) {
          const near = Math.max(0, 1 - Math.hypot(x - pointer.x, y - pointer.y) / 220);
          let angle = field(x, y, t);
          if (near > 0) {
            const to = Math.atan2(pointer.y - y, pointer.x - x);
            angle += Math.atan2(Math.sin(to - angle), Math.cos(to - angle)) * Math.min(1, near * 1.6);
          }
          const length = 13 + near * 14;
          paint(ctx, near > 0.05 ? "#9fd8ff" : "#5a6796", 0.28 + near * 0.6);
          arrow(ctx, x, y, x + Math.cos(angle) * length, y + Math.sin(angle) * length, 4);
        }
      }
      // A few bright vectors riding the field across the whole page.
      flyers.forEach((f, i) => {
        const angle = field(f.x, f.y, t);
        f.x = (f.x + Math.cos(angle) * f.speed * dt + width) % width;
        f.y = (f.y + Math.sin(angle) * f.speed * dt + height) % height;
        const color = ["#2ee6ff", "#a574ff", "#4df0b0", "#ff9d5c"][i % 4];
        const [cx, cy] = [Math.cos(angle), Math.sin(angle)];
        const tail = ctx.createLinearGradient(f.x - cx * 50, f.y - cy * 50, f.x, f.y);
        tail.addColorStop(0, "transparent");
        tail.addColorStop(1, color);
        paint(ctx, color, 0.8);
        ctx.strokeStyle = tail;
        ctx.lineWidth = 1.8;
        arrow(ctx, f.x - cx * 50, f.y - cy * 50, f.x, f.y, 8);
        ctx.lineWidth = 1;
      });

      const small = width < 768;
      const scale = small ? Math.min(0.72, width / 520) : Math.min(1.05, width / 1280);
      (small ? narrow : wide)[layout].forEach(([scene, x, y], i) => {
        ctx.save();
        ctx.translate(x * width, y * height + Math.sin(t * 0.6 + i * 1.7) * 6);
        ctx.scale(scale, scale);
        ctx.translate(-120, -75);
        scene(ctx, t + i * 1.3);
        ctx.restore();
      });

      frame = visible && !still ? requestAnimationFrame(draw) : 0;
    };

    const start = () => {
      last = null;
      if (!frame) frame = requestAnimationFrame(draw);
    };
    const onMove = (e: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      pointer.x = e.clientX - box.left;
      pointer.y = e.clientY - box.top;
    };

    setup();
    const watcher = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
    });
    watcher.observe(canvas);
    const resize = new ResizeObserver(() => {
      if (canvas.clientWidth === width && Math.abs(canvas.clientHeight - height) < 120) return;
      setup();
      start();
    });
    resize.observe(canvas);
    if (!quiet) window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      watcher.disconnect();
      resize.disconnect();
      window.removeEventListener("pointermove", onMove);
    };
  }, [layout]);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className={`math-backdrop ${layout === "title" ? "" : "is-faint"}`}
    />
  );
};

export default memo(MathBackdrop);

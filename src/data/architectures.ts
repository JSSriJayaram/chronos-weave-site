// One hand-laid architecture per project (same order as `projects`).
// x runs left to right, y is up. `step` matches the names in `networks`.

export interface Part {
  at: [number, number, number];
  step: number;
  shape: "node" | "box" | "gem";
  size: [number, number, number];
}

export interface Link {
  from: number;
  to: number;
  skip?: boolean;
}

export interface Architecture {
  kind: string;
  parts: Part[];
  links: Link[];
  labels: [number, number][]; // one per step
  waves?: [number, number][]; // animated sensor signals: [x end, y]
}

function build(kind: string) {
  const parts: Part[] = [];
  const links: Link[] = [];
  const add = (
    shape: Part["shape"],
    step: number,
    x: number,
    y: number,
    size: [number, number, number],
    z = 0,
  ) => parts.push({ shape, step, size, at: [x, y, z] }) - 1;
  const node = (step: number, x: number, y: number, r = 0.26, z = 0) =>
    add("node", step, x, y, [r, r, r], z);
  const box = (step: number, x: number, y: number, w: number, h: number, d: number, z = 0) =>
    add("box", step, x, y, [w, h, d], z);
  const column = (step: number, x: number, count: number, height: number, r = 0.26) =>
    Array.from({ length: count }, (_, i) =>
      node(step, x, count === 1 ? 0 : height / 2 - (i * height) / (count - 1), r),
    );
  const link = (from: number, to: number, skip = false) => links.push({ from, to, skip });
  const full = (a: number[], b: number[]) => a.forEach((i) => b.forEach((j) => link(i, j)));
  const done = (labels: [number, number][], waves?: [number, number][]): Architecture => ({
    kind,
    parts,
    links,
    labels,
    waves,
  });
  return { add, node, box, column, link, full, done };
}

// The whole pipeline in three tiers: measure the camera, restore, then refine and read.
function deblur() {
  const a = build("Full pipeline: physics, U-Net, diffusion, OCR");
  const top = 6.2;
  const low = -6.4;
  const capture = [0.9, -0.9].map((dy) => a.box(0, -16, top + dy, 0.35, 1.5, 1.5));
  const split = [1.2, 0.4, -0.4, -1.2].map((dy) => a.box(1, -10.2, top + dy, 1.5, 0.55, 0.9));
  const background = a.add("gem", 2, -4.4, top, [0.9, 0.9, 0.9]);
  const centre = a.node(3, 1.4, top, 0.34);
  const disc = Array.from({ length: 6 }, (_, i) =>
    a.node(3, 1.4 + Math.cos((i * Math.PI) / 3) * 1.25, top + Math.sin((i * Math.PI) / 3) * 1.25, 0.22),
  );
  const lens: number[] = [];
  [-1, 0, 1].forEach((r) =>
    [-1, 0, 1].forEach((c) => {
      const bend = 1 - 0.14 * (r * r + c * c);
      lens.push(a.node(4, 7.6 + c * 1.35 * bend, top + r * 1.15 * bend, 0.17));
    }),
  );
  const synthetic = [0, 1, 2, 3].map((i) => a.box(5, 13.4 + i * 0.7, top - 0.45 + i * 0.3, 0.2, 1.8, 1.8, -i * 0.6));

  const undistort = a.add("gem", 6, -15, 1.4, [0.85, 0.85, 0.85]);
  const encoders = [0, 1, 2, 3].map((i) =>
    a.box(7, -10.8 + i * 2.5, 1.4 - i * 1.15, 0.7 + i * 0.25, 2.2 - i * 0.35, 2.2 - i * 0.35),
  );
  const bridge = a.box(8, 0, -3.1, 2.1, 0.75, 0.75);
  const decoders = [3, 2, 1, 0].map((i) =>
    a.box(9, 10.8 - i * 2.5, 1.4 - i * 1.15, 0.7 + i * 0.25, 2.2 - i * 0.35, 2.2 - i * 0.35),
  );
  const output = a.box(9, 15, 1.4, 0.35, 2.4, 2.4);

  const training = Array.from({ length: 6 }, (_, i) =>
    a.node(10, -14.2 + Math.cos((i * Math.PI) / 3) * 1.2, low + Math.sin((i * Math.PI) / 3) * 1.1, 0.24),
  );
  const curriculum = [0, 1, 2, 3, 4].map((i) => a.box(11, -9 + i * 1.1, low - 0.9 + i * 0.4, 0.8, 0.5 + i * 0.35, 0.8));
  const diffusion = [0, 1, 2, 3].map((i) => a.node(12, -0.4 + i * 1.7, low, 0.68 - i * 0.12));
  const ocr = [0.85, -0.85].map((dy) => a.box(13, 9.2, low + dy, 2.2, 1.2, 1.2));
  const decoding = a.node(14, 14.4, low, 0.8);

  a.full(capture, [split[1], split[2]]);
  a.full([split[0]], [background]);
  a.full([background], [centre]);
  disc.forEach((d) => a.link(centre, d));
  a.link(disc[0], lens[3]);
  a.full([lens[5]], [synthetic[0]]);
  synthetic.slice(1).forEach((p, i) => a.link(synthetic[i], p));
  a.link(split[3], undistort);
  a.link(undistort, encoders[0]);
  const path = [...encoders, bridge, ...decoders, output];
  path.slice(1).forEach((p, i) => a.link(path[i], p));
  encoders.forEach((e, i) => a.link(e, decoders[3 - i], true));
  training.forEach((n, i) => a.link(n, training[(i + 1) % 6]));
  a.link(training[0], curriculum[0]);
  curriculum.slice(1).forEach((c, i) => a.link(curriculum[i], c));
  a.link(curriculum[4], bridge);
  a.link(output, diffusion[0]);
  diffusion.slice(1).forEach((d, i) => a.link(diffusion[i], d));
  a.full([diffusion[3]], ocr);
  a.full(ocr, [decoding]);
  return a.done([
    [-16, 3.5], [-10.2, 3.9], [-4.4, 4.3], [1.4, 3.7], [7.6, 3.9], [14.4, 3.7],
    [-15, -0.5], [-8.5, -2.6], [0, -4.4], [8.5, -2.6],
    [-14.2, -8.6], [-6.8, -8.6], [2.2, -8.6], [9.2, -8.6], [14.4, -8.6],
  ]);
}

// A funnel: millions of candidate pairs narrow down to one match.
function cascade() {
  const a = build("Retrieval cascade");
  const sources = [2.8, 0, -2.8].map((y) => a.box(0, -9, y, 0.5, 2, 2));
  const blocking = a.column(1, -6, 9, 7.2);
  const filter = a.column(2, -3, 6, 5);
  const matcher = a.column(3, 0, 4, 3.4);
  const graph = [[3, 1.4], [2.2, 0], [3.8, 0], [3, -1.4]].map(([x, y]) => a.node(4, x, y, 0.3));
  const encoders = [1.2, -1.2].map((y) => a.box(5, 6.2, y, 1.5, 1.1, 1.1));
  const combiner = a.node(6, 9.2, 0, 0.7);
  a.full(sources, blocking.filter((_, i) => i % 2 === 0));
  blocking.forEach((n, i) => a.link(n, filter[Math.floor((i * filter.length) / blocking.length)]));
  a.full(filter, matcher);
  a.full(matcher, [graph[1]]);
  [[1, 0], [0, 2], [1, 3], [3, 2], [0, 3]].forEach(([i, j]) => a.link(graph[i], graph[j]));
  a.full([graph[2]], encoders);
  encoders.forEach((e) => a.link(e, combiner));
  return a.done([[-9, -4.7], [-6, -4.7], [-3, -4.7], [0, -4.7], [3, -4.7], [6.2, -4.7], [9.2, -4.7]]);
}

// CRAFT is a U-shaped network: down, across the bottom, and back up with skips.
function unet() {
  const a = build("U-Net (CRAFT) pipeline");
  const frame = a.box(0, -10.4, 3, 0.35, 3, 3);
  const down = [
    a.box(1, -8, 3, 0.7, 2.6, 2.6),
    a.box(1, -6.5, 0.4, 0.95, 1.8, 1.8),
    a.box(1, -5, -2, 1.2, 1.2, 1.2),
  ];
  const bottom = a.box(1, -3.2, -3.6, 1.6, 0.8, 0.8);
  const up = [
    a.box(1, -1.4, -2, 1.2, 1.2, 1.2),
    a.box(1, 0.1, 0.4, 0.95, 1.8, 1.8),
    a.box(1, 1.6, 3, 0.7, 2.6, 2.6),
  ];
  const refine = a.box(2, 4, 3, 0.9, 2.2, 2.2);
  const quad = [[0.55, 0.55], [0.55, -0.55], [-0.55, 0.55], [-0.55, -0.55]].map(([dy, dz]) =>
    a.box(3, 6.2, 3 + dy, 0.7, 0.9, 0.9, dz),
  );
  const dct: number[] = [];
  [-0.8, 0, 0.8].forEach((dy) =>
    [-0.8, 0, 0.8].forEach((dz) => dct.push(a.box(4, 8.4, 3 + dy, 0.4, 0.6, 0.6, dz))),
  );
  const out = a.box(5, 10.6, 3, 0.35, 3, 3);
  const path = [frame, ...down, bottom, ...up, refine];
  path.slice(1).forEach((p, i) => a.link(path[i], p));
  down.forEach((d, i) => a.link(d, up[2 - i], true));
  a.full([refine], quad);
  quad.forEach((q, i) => a.link(q, dct[i * 2 + 1]));
  a.full([dct[1], dct[4], dct[7]], [out]);
  return a.done([[-10.4, 0.6], [-3.2, -5], [4, 0.9], [6.2, 0.9], [8.4, 0.9], [10.6, 0.6]]);
}

// Three live sensor signals into a dense network that raises an alert.
function timeSeries() {
  const a = build("Sensor classification pipeline");
  const sensors = [2.6, 0, -2.6].map((y) => a.node(0, -6.6, y, 0.3));
  const mqtt = a.box(1, -4.4, 0, 0.8, 2, 1);
  const red = a.column(2, -2, 3, 2.8);
  const h1 = a.column(3, 0.6, 5, 5);
  const h2 = a.column(3, 2.4, 7, 6.4);
  const h3 = a.column(3, 4.2, 4, 3.8);
  const alert = a.node(4, 7.4, 0, 0.75);
  a.full(sensors, [mqtt]);
  a.full([mqtt], red);
  a.full(red, h1);
  a.full(h1, h2);
  a.full(h2, h3);
  a.full(h3, [alert]);
  return a.done(
    [[-8.4, -4.4], [-4.4, -4.4], [-2, -4.4], [2.4, -4.4], [7.4, -4.4]],
    [[-6.9, 2.6], [-6.9, 0], [-6.9, -2.6]],
  );
}

// Gradient boosting: small trees, each correcting the one before it.
function boosting() {
  const a = build("Gradient-boosted trees");
  const sensors = a.column(0, -10, 4, 5.4, 0.32);
  const mqtt = a.box(1, -7.6, 0, 0.7, 2, 1);
  a.full(sensors, [mqtt]);
  const roots = [-4.4, -0.6, 3.2].map((x) => {
    const root = a.node(2, x, 2.4, 0.36);
    [-0.9, 0.9].forEach((dx) => {
      const child = a.node(2, x + dx, 0, 0.28);
      a.link(root, child);
      [-0.45, 0.45].forEach((dy) => a.link(child, a.node(2, x + dx + dy, -2.4, 0.2)));
    });
    return root;
  });
  a.link(mqtt, roots[0]);
  a.link(roots[0], roots[1], true);
  a.link(roots[1], roots[2], true);
  const sum = a.add("gem", 3, 6.4, 0, [0.8, 0.8, 0.8]);
  a.full(roots, [sum]);
  const relay = [1.4, -1.4].map((y) => a.box(4, 9.4, y, 1, 1.4, 1));
  a.full([sum], relay);
  return a.done([[-10, -4.4], [-7.6, -4.4], [-0.6, -4.4], [6.4, -4.4], [9.4, -4.4]]);
}

// Attention, drawn as a ring: contests outside, topics inside, one model in the middle.
function attention() {
  const a = build("Radial attention over contest history");
  const ring = (i: number, rx: number, ry: number): [number, number] => [
    Math.cos((i / 7) * Math.PI * 2 + Math.PI / 2) * rx,
    Math.sin((i / 7) * Math.PI * 2 + Math.PI / 2) * ry,
  ];
  const history = Array.from({ length: 7 }, (_, i) => {
    const [x, y] = ring(i, 9.4, 6);
    return a.box(0, x - 2, y, 1.4, 0.75, 0.75);
  });
  const topics = Array.from({ length: 7 }, (_, i) => {
    const [x, y] = ring(i, 5, 3.3);
    return a.node(1, x - 2, y, 0.34);
  });
  const model = a.add("gem", 2, -2, 0, [1.4, 1.4, 1.4]);
  const insights = [3.2, 0, -3.2].map((y) => a.node(3, 11.4, y, 0.62));
  history.forEach((h, i) => a.link(h, topics[i]));
  history.forEach((h, i) => a.link(h, topics[(i + 1) % 7]));
  a.full(topics, [model]);
  a.full([model], insights);
  return a.done([[-12.4, -6.4], [-6.4, -4.4], [-2, -2.4], [11.4, -5.6]]);
}

// Data pours downwards: split, map, shuffle, reduce, then query.
function mapReduce() {
  const a = build("MapReduce data flow, top to bottom");
  const hdfs = [-6, -2, 2, 6].map((x) => a.box(0, x, 6, 2.6, 1.2, 1.4));
  const mappers = [-6, -2, 2, 6].map((x) => a.node(1, x, 2.8, 0.55));
  const reducers = [-3, 3].map((x) => a.node(1, x, -0.4, 0.75));
  const hive = a.box(2, 0, -3.2, 6.4, 1.2, 1.4);
  const hbase = Array.from({ length: 10 }, (_, i) => a.box(3, -5.4 + i * 1.2, -6, 0.95, 0.95, 0.95));
  hdfs.forEach((b, i) => a.link(b, mappers[i]));
  a.full(mappers, reducers); // the shuffle
  a.full(reducers, [hive]);
  a.full([hive], hbase.filter((_, i) => i % 2 === 0));
  return a.done([[-11, 6], [-11, 1.2], [-11, -3.2], [-11, -6]]);
}

// A loop: each tap is read, verified, then recorded or rejected, ready for the next voter.
function stateMachine() {
  const a = build("Verify-then-vote loop");
  const card = a.box(0, -9, 0, 2.2, 1.5, 0.15);
  const spi = a.node(1, -4.5, 4.6, 0.6);
  const check = a.add("gem", 2, 4.5, 4.6, [1.3, 1.3, 1.3]);
  const record = a.box(3, 9, 0, 1.8, 1.5, 1.2);
  const reject = a.box(3, 1.2, 0.4, 1.8, 1.5, 1.2);
  const green = a.node(4, 4.5, -4.6, 0.7);
  const red = a.node(4, -4.5, -4.6, 0.7);
  [[card, spi], [spi, check], [check, record], [record, green], [green, red], [red, card], [check, reject], [reject, red]]
    .forEach(([i, j]) => a.link(i, j));
  return a.done([[-9, -2.2], [-4.5, 6.4], [4.5, 6.8], [9, -2.2], [4.5, -6.4]]);
}

// 4 x 8 = 32 cells: one bit per student in a single integer.
function register() {
  const a = build("32-bit attendance register");
  const rfid = a.box(0, -9.4, 0, 1.6, 1.6, 0.2);
  const spi = a.node(1, -6.6, 0, 0.45);
  const bits: number[] = [];
  for (let c = 0; c < 4; c++) {
    for (let r = 0; r < 8; r++) {
      bits.push(a.box(2, -3.6 + c * 1.05, 3.5 - r, 0.75, 0.75, 0.75));
    }
  }
  const dma = a.box(3, 3.8, 0, 1.4, 3.4, 1.4);
  const leds = a.column(4, 8, 8, 7, 0.3);
  a.link(rfid, spi);
  a.full([spi], bits.slice(0, 8));
  a.full(bits.slice(24), [dma]);
  a.full([dma], leds);
  return a.done([[-9.4, -5], [-6.6, -5], [-2, -5], [3.8, -5], [8, -5]]);
}

export const architectures: Architecture[] = [
  deblur(),
  cascade(),
  unet(),
  timeSeries(),
  boosting(),
  attention(),
  mapReduce(),
  stateMachine(),
  register(),
];

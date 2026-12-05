import { memo, type ReactNode } from "react";

// Notes pinned around the page: the maths behind the work, each with a formula
// (native MathML) and a small drawing that traces itself.

const F = ({ children }: { children: string }) => (
  <div
    className="note-formula"
    dangerouslySetInnerHTML={{ __html: `<math display="block">${children}</math>` }}
  />
);

const Draw = ({ children }: { children: ReactNode }) => (
  <svg viewBox="0 0 160 70" className="note-art" fill="none" stroke="currentColor" strokeWidth="1.4">
    {children}
  </svg>
);

// pathLength={1} lets every stroke trace itself with the same animation.
const P = ({ d, accent, dashed }: { d: string; accent?: boolean; dashed?: boolean }) => (
  <path
    d={d}
    pathLength={1}
    className={dashed ? undefined : "trace"}
    strokeDasharray={dashed ? "3 3" : undefined}
    stroke={accent ? "var(--note)" : undefined}
  />
);

const axes = <P d="M6 62H154M12 68V4" />;

interface Note {
  title: string;
  color: string;
  body: ReactNode;
}

const notes: Note[] = [
  {
    title: "Calculus",
    color: "#2ee6ff",
    body: (
      <>
        <F>{"<msubsup><mo>∫</mo><mrow><mo>−</mo><mi>∞</mi></mrow><mi>∞</mi></msubsup><msup><mi>e</mi><mrow><mo>−</mo><msup><mi>x</mi><mn>2</mn></msup></mrow></msup><mi>d</mi><mi>x</mi><mo>=</mo><msqrt><mi>π</mi></msqrt>"}</F>
        <Draw>
          {axes}
          <path d="M20 62C55 62 60 12 83 12S111 62 146 62Z" fill="var(--note)" fillOpacity="0.18" stroke="none" />
          <P d="M20 62C55 62 60 12 83 12S111 62 146 62" accent />
        </Draw>
      </>
    ),
  },
  {
    title: "Differentiation · chain rule",
    color: "#ff9d5c",
    body: (
      <>
        <F>{"<mfrac><mrow><mi>∂</mi><mi>L</mi></mrow><mrow><mi>∂</mi><mi>w</mi></mrow></mfrac><mo>=</mo><mfrac><mrow><mi>∂</mi><mi>L</mi></mrow><mrow><mi>∂</mi><mover><mi>y</mi><mo>^</mo></mover></mrow></mfrac><mfrac><mrow><mi>∂</mi><mover><mi>y</mi><mo>^</mo></mover></mrow><mrow><mi>∂</mi><mi>z</mi></mrow></mfrac><mfrac><mrow><mi>∂</mi><mi>z</mi></mrow><mrow><mi>∂</mi><mi>w</mi></mrow></mfrac>"}</F>
        <Draw>
          {axes}
          <P d="M16 56C50 56 62 12 92 14S130 48 150 40" />
          <P d="M38 54L84 10" accent />
          <circle cx="61" cy="32" r="3" fill="var(--note)" stroke="none" />
        </Draw>
      </>
    ),
  },
  {
    title: "Linear algebra · SVD",
    color: "#a574ff",
    body: (
      <>
        <F>{"<mi>A</mi><mo>=</mo><mi>U</mi><mi>Σ</mi><msup><mi>V</mi><mi>T</mi></msup><mo>=</mo><mrow><mo>[</mo><mtable><mtr><mtd><mn>2</mn></mtd><mtd><mn>1</mn></mtd></mtr><mtr><mtd><mn>1</mn></mtd><mtd><mn>2</mn></mtd></mtr></mtable><mo>]</mo></mrow>"}</F>
        <Draw>
          <circle cx="36" cy="35" r="22" pathLength={1} className="trace" />
          <P d="M66 35H92M86 30L92 35L86 40" />
          <ellipse cx="126" cy="35" rx="30" ry="13" transform="rotate(-30 126 35)" pathLength={1} className="trace" stroke="var(--note)" />
        </Draw>
      </>
    ),
  },
  {
    title: "Eigenvectors",
    color: "#4df0b0",
    body: (
      <>
        <F>{"<mi>A</mi><mi mathvariant='bold'>v</mi><mo>=</mo><mi>λ</mi><mi mathvariant='bold'>v</mi><mo>,</mo><mspace width='0.6em'/><mi>det</mi><mo>(</mo><mi>A</mi><mo>−</mo><mi>λ</mi><mi>I</mi><mo>)</mo><mo>=</mo><mn>0</mn>"}</F>
        <Draw>
          {axes}
          <P d="M12 62L64 36M54 36L64 36L59 45" />
          <P d="M12 62L140 -2" dashed />
          <P d="M12 62L120 8M108 9L120 8L114 19" accent />
        </Draw>
      </>
    ),
  },
  {
    title: "Vectors",
    color: "#ff7ac6",
    body: (
      <>
        <F>{"<mi mathvariant='bold'>a</mi><mo>·</mo><mi mathvariant='bold'>b</mi><mo>=</mo><mo>‖</mo><mi mathvariant='bold'>a</mi><mo>‖</mo><mo>‖</mo><mi mathvariant='bold'>b</mi><mo>‖</mo><mi>cos</mi><mi>θ</mi>"}</F>
        <Draw>
          <P d="M24 60L134 52M123 47L134 52L124 58" />
          <P d="M24 60L96 10M83 12L96 10L90 22" accent />
          <P d="M52 58A28 28 0 0 0 47 44" />
        </Draw>
      </>
    ),
  },
  {
    title: "Probability · Bayes",
    color: "#ffc14d",
    body: (
      <>
        <F>{"<mi>P</mi><mo>(</mo><mi>θ</mi><mo>|</mo><mi>D</mi><mo>)</mo><mo>=</mo><mfrac><mrow><mi>P</mi><mo>(</mo><mi>D</mi><mo>|</mo><mi>θ</mi><mo>)</mo><mi>P</mi><mo>(</mo><mi>θ</mi><mo>)</mo></mrow><mrow><mi>P</mi><mo>(</mo><mi>D</mi><mo>)</mo></mrow></mfrac>"}</F>
        <Draw>
          {axes}
          <P d="M16 62C40 62 40 30 58 30S76 62 100 62" />
          <P d="M60 62C84 62 86 8 100 8S116 62 140 62" accent />
        </Draw>
      </>
    ),
  },
  {
    title: "Transformers · attention",
    color: "#5c9dff",
    body: (
      <>
        <F>{"<mi>softmax</mi><mrow><mo>(</mo><mfrac><mrow><mi>Q</mi><msup><mi>K</mi><mi>T</mi></msup></mrow><msqrt><msub><mi>d</mi><mi>k</mi></msub></msqrt></mfrac><mo>)</mo></mrow><mi>V</mi>"}</F>
        <Draw>
          {Array.from({ length: 24 }, (_, i) => {
            const col = i % 8;
            const row = Math.floor(i / 8);
            const weight = Math.max(0.08, 1 - Math.abs(col - row * 3) / 3);
            return (
              <rect key={i} x={20 + col * 15} y={8 + row * 19} width="13" height="17" rx="2" fill="var(--note)" fillOpacity={weight} stroke="none" className="twinkle" style={{ animationDelay: `${(col + row) * 0.18}s` }} />
            );
          })}
        </Draw>
      </>
    ),
  },
  {
    title: "Mamba · state space",
    color: "#b8f24a",
    body: (
      <>
        <F>{"<msub><mi>h</mi><mi>t</mi></msub><mo>=</mo><mover><mi>A</mi><mo>¯</mo></mover><msub><mi>h</mi><mrow><mi>t</mi><mo>−</mo><mn>1</mn></mrow></msub><mo>+</mo><mover><mi>B</mi><mo>¯</mo></mover><msub><mi>x</mi><mi>t</mi></msub><mo>,</mo><mspace width='0.5em'/><msub><mi>y</mi><mi>t</mi></msub><mo>=</mo><mi>C</mi><msub><mi>h</mi><mi>t</mi></msub>"}</F>
        <Draw>
          {[28, 80, 132].map((x) => (
            <g key={x}>
              <rect x={x - 14} y="20" width="28" height="22" rx="5" pathLength={1} className="trace" stroke="var(--note)" />
              <P d={`M${x} 64V46M${x - 4} 50L${x} 44L${x + 4} 50`} />
              <P d={`M${x} 18V4`} />
            </g>
          ))}
          <P d="M44 31H64M58 27L64 31L58 35M96 31H116M110 27L116 31L110 35" />
        </Draw>
      </>
    ),
  },
  {
    title: "Physics-informed networks",
    color: "#ff7d7d",
    body: (
      <>
        <F>{"<mi>L</mi><mo>=</mo><msub><mi>L</mi><mtext>data</mtext></msub><mo>+</mo><mi>λ</mi><msup><mrow><mo>‖</mo><msub><mi>u</mi><mi>t</mi></msub><mo>+</mo><mi>u</mi><msub><mi>u</mi><mi>x</mi></msub><mo>−</mo><mi>ν</mi><msub><mi>u</mi><mrow><mi>x</mi><mi>x</mi></mrow></msub><mo>‖</mo></mrow><mn>2</mn></msup>"}</F>
        <Draw>
          {axes}
          <P d="M14 40C34 4 52 4 72 36S110 66 150 24" accent />
          {[[22, 27], [44, 12], [72, 37], [100, 53], [132, 42]].map(([x, y]) => (
            <circle key={x} cx={x} cy={y} r="2.6" fill="currentColor" stroke="none" />
          ))}
        </Draw>
      </>
    ),
  },
  {
    title: "Gradient descent",
    color: "#2ee6ff",
    body: (
      <>
        <F>{"<msub><mi>θ</mi><mrow><mi>t</mi><mo>+</mo><mn>1</mn></mrow></msub><mo>=</mo><msub><mi>θ</mi><mi>t</mi></msub><mo>−</mo><mi>η</mi><mo>∇</mo><mi>L</mi><mo>(</mo><msub><mi>θ</mi><mi>t</mi></msub><mo>)</mo>"}</F>
        <Draw>
          {[1, 0.66, 0.34].map((s) => (
            <ellipse key={s} cx="98" cy="36" rx={58 * s} ry={30 * s} transform="rotate(-12 98 36)" pathLength={1} className="trace" />
          ))}
          <P d="M30 12L58 44L72 28L86 42L98 36" accent />
        </Draw>
      </>
    ),
  },
  {
    title: "Image formation · my deblurring",
    color: "#ff9d5c",
    body: (
      <>
        <F>{"<mi>y</mi><mo>=</mo><mi>D</mi><mo>(</mo><mi>k</mi><mo>∗</mo><mi>x</mi><mo>)</mo><mo>+</mo><mi>b</mi><mo>+</mo><mi>η</mi>"}</F>
        <Draw>
          <circle cx="36" cy="35" r="3" fill="var(--note)" stroke="none" />
          <P d="M58 35H84M78 30L84 35L78 40" />
          {[24, 17, 10].map((r) => (
            <circle key={r} cx="118" cy="35" r={r} fill="var(--note)" fillOpacity="0.12" pathLength={1} className="trace" stroke="var(--note)" />
          ))}
        </Draw>
      </>
    ),
  },
];

// Where each note is pinned: [index, left %, top %, tilt, shown on phones].
type Spot = [number, number, number, number, boolean?];

const layouts: Record<"title" | "about" | "activity", Spot[]> = {
  // Around the edges, leaving the name clear.
  title: [
    [0, 2, 13, -5, true],
    [1, 21, 8, 3],
    [6, 42, 11, -2],
    [3, 63, 8, 4],
    [5, 81, 14, -4, true],
    [2, 1, 70, 4],
    [8, 17, 79, -3, true],
    [7, 61, 77, 3, true],
    [9, 81, 68, -5],
  ],
  about: [
    [4, 82, 3, 5, true],
    [10, 1, 78, -4],
    [6, 38, 84, 3],
    [1, 78, 80, -3, true],
    [3, 2, 2, -5],
  ],
  activity: [
    [5, 1, 4, -4, true],
    [8, 80, 10, 4],
    [7, 2, 46, 3],
    [2, 82, 52, -3, true],
    [9, 1, 84, -3],
    [0, 80, 90, 4],
  ],
};

const MathBackdrop = ({ layout }: { layout: keyof typeof layouts }) => (
  <div
    aria-hidden="true"
    className={`math-backdrop ${layout === "title" ? "" : "is-faint"}`}
  >
    {layouts[layout].map(([note, left, top, tilt, phone], i) => {
      const { title, color, body } = notes[note];
      return (
        <div
          key={title}
          className={`note ${phone ? "" : "hidden lg:block"}`}
          style={
            {
              left: `min(${left}%, calc(100% - 190px))`,
              top: `${top}%`,
              "--tilt": `${tilt}deg`,
              "--note": color,
              animationDelay: `${-i * 1.7}s`,
            } as React.CSSProperties
          }
        >
          <i className="note-pin" />
          <p className="note-title">{title}</p>
          {body}
        </div>
      );
    })}
  </div>
);

export default memo(MathBackdrop);

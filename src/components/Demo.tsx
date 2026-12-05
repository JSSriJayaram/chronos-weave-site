import { useEffect, useState } from "react";
import Compare from "./Compare";
import { stepImages } from "@/data/deblur";

// Small live demos for the neuron inspector. Measured numbers come from the
// project write-ups; everything else is an illustration and is labelled so.

const useTick = (ms: number) => {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setTick((t) => t + 1), ms);
    return () => window.clearInterval(id);
  }, [ms]);
  return tick;
};

interface DemoProps {
  stage: number;
  color: string;
}

const Bar = ({ label, value, max, color }: { label: string; value: number; max: number; color: string }) => (
  <div className="flex items-center gap-2">
    <span className="w-20 shrink-0 text-muted-foreground">{label}</span>
    <span className="h-2 flex-1 bg-white/10">
      <span
        className="block h-full transition-all duration-500"
        style={{ width: `${Math.max(0, Math.min(1, value / max)) * 100}%`, background: color }}
      />
    </span>
  </div>
);

const Entity = ({ stage, color }: DemoProps) => {
  if (stage === 6) {
    const versions: [string, number][] = [
      ["v1", 0.949], ["v2", 0.954], ["v3", 0.96], ["v4", 0.961], ["v6", 0.971], ["v9", 0.976],
    ];
    return (
      <>
        <p className="demo-title">Measured: public leaderboard by version</p>
        <div className="flex h-20 items-end gap-1.5">
          {versions.map(([name, score]) => (
            <div key={name} className="flex-1 text-center">
              <div style={{ height: (score - 0.94) * 1800, background: color }} />
              <span className="text-[9px] text-muted-foreground">{name}</span>
            </div>
          ))}
        </div>
        <p>0.949 → 0.976</p>
      </>
    );
  }
  return (
    <>
      <p className="demo-title">Illustration: one business, two spellings</p>
      <p>SRI LAXMI TRDRS, 12 NETHAJI ST</p>
      <p style={{ color }}>
        {stage === 0 ? "↓ sri laxmi traders | 12 nethaji street" : "≈ Sri Lakshmi Traders, 12 Nethaji Street"}
      </p>
    </>
  );
};

// What is happening to the sample picture at each step.
const compressionSteps = [
  "the input, a sample shop sign",
  "CRAFT finds where the text is",
  "RefineNet tightens the box",
  "QuadTree splits it into blocks",
  "DCT strips background detail",
  "smaller file, sign still reads",
];

const Compression = ({ stage, color }: DemoProps) => {
  const textBlock = (x: number, y: number) => x >= 2 && x <= 9 && y >= 2 && y <= 3;
  return (
    <>
      <p className="demo-title">Illustration: {compressionSteps[stage]}</p>
      <svg viewBox="0 0 240 120" className="w-full bg-white/5">
        {stage >= 3 &&
          Array.from({ length: 72 }, (_, i) => {
            const x = i % 12;
            const y = Math.floor(i / 12);
            if (textBlock(x, y)) {
              return <rect key={i} x={x * 20} y={y * 20} width="20" height="20" fill="none" stroke={color} strokeWidth="0.6" />;
            }
            const shade = stage >= 4 ? 0.04 + ((x * 7 + y * 3) % 5) * 0.025 : 0;
            return <rect key={i} x={x * 20} y={y * 20} width="20" height="20" fill={`rgba(255,255,255,${shade})`} />;
          })}
        {stage >= 3 && (
          <path d="M0 40H240M0 80H240M60 0V120M120 0V120M180 0V120" stroke={color} strokeOpacity="0.35" />
        )}
        <text x="120" y="72" textAnchor="middle" fontSize="30" fontWeight="700" fill="#fff">BAKERY</text>
        {(stage === 1 || stage === 2) && (
          <rect
            x={stage === 1 ? 36 : 50} y={stage === 1 ? 32 : 42}
            width={stage === 1 ? 168 : 140} height={stage === 1 ? 52 : 34}
            fill="none" stroke={color} strokeWidth="2" strokeDasharray="6 3"
          />
        )}
      </svg>
    </>
  );
};

const Maintenance = () => (
  <>
    <p className="demo-title">Measured: LightGBM on 2,000 held-out rows</p>
    <img src="/projects/maintenance/tabular_LightGBM_confusion.jpg" alt="LightGBM confusion matrix" className="max-h-40 w-full rounded-lg bg-white object-contain" />
  </>
);

const Battery = ({ color }: DemoProps) => {
  const tick = useTick(500);
  const fire = tick % 12 > 8;
  const wobble = (n: number) => 20 + ((tick * n * 13) % 17);
  return (
    <>
      <p className="demo-title">Illustration: sensors to relay</p>
      <Bar label="flame" value={fire ? 90 : 4} max={100} color={color} />
      <Bar label="gas" value={fire ? 75 : wobble(2)} max={100} color={color} />
      <Bar label="temp" value={fire ? 82 : wobble(3) + 18} max={100} color={color} />
      <Bar label="vibration" value={wobble(5) - 8} max={100} color={color} />
      <p className="mt-1" style={{ color: fire ? "#ff5c5c" : "#7dff9b" }}>
        {fire ? "✕ CUT OFF" : "✓ CHARGING"}
      </p>
    </>
  );
};

const Codeforces = ({ color }: DemoProps) => {
  const tick = useTick(1600);
  const topics: [string, number][] = [["greedy", 82], ["math", 64], ["dp", 31], ["graphs", 38]];
  return (
    <>
      <p className="demo-title">Illustration: finding weak areas</p>
      {topics.map(([name, score], i) => (
        <Bar key={name} label={name} value={tick % 2 ? score : 5} max={100} color={score < 45 ? "#ff8a5c" : color} />
      ))}
      <p style={{ color }}>suggestion: practise dp and graphs</p>
    </>
  );
};

const Taxi = ({ color }: DemoProps) => {
  const tick = useTick(250);
  return (
    <>
      <p className="demo-title">Illustration: map, then reduce</p>
      <div className="grid grid-cols-12 gap-1">
        {Array.from({ length: 36 }, (_, i) => (
          <span key={i} className="h-3" style={{ background: color, opacity: (i + tick) % 9 < 3 ? 1 : 0.15 }} />
        ))}
      </div>
      <div className="my-2 text-center">↓</div>
      <Bar label="zone A" value={(tick % 20) + 6} max={26} color={color} />
      <Bar label="zone B" value={((tick * 2) % 20) + 3} max={26} color={color} />
    </>
  );
};

const Voting = ({ color }: DemoProps) => {
  const tick = useTick(1400);
  const taps = [["7F 3A 91", true], ["22 B0 4C", true], ["7F 3A 91", false], ["D5 18 EE", true]] as const;
  const [uid, accepted] = taps[tick % taps.length];
  return (
    <>
      <p className="demo-title">Illustration: card taps</p>
      <p className="text-lg" style={{ color }}>UID {uid}</p>
      <p style={{ color: accepted ? "#7dff9b" : "#ff5c5c" }}>
        {accepted ? "✓ vote recorded" : "✕ already voted"}
      </p>
    </>
  );
};

const Attendance = ({ color }: DemoProps) => {
  const [register, setRegister] = useState(0b10110010_01001101_11100001_00101011 >>> 0);
  const present = register.toString(2).split("1").length - 1;
  return (
    <>
      <p className="demo-title">Try it: click a neuron to pin, then flip bits</p>
      <div className="grid grid-cols-8 gap-1">
        {Array.from({ length: 32 }, (_, i) => {
          const on = (register >>> i) & 1;
          return (
            <button
              key={i}
              aria-label={`Student ${i + 1} ${on ? "present" : "absent"}`}
              aria-pressed={!!on}
              onClick={() => setRegister((r) => (r ^ (1 << i)) >>> 0)}
              className="h-6 border text-[9px]"
              style={{ borderColor: color, background: on ? color : "transparent", color: on ? "#000" : color }}
            >
              {i + 1}
            </button>
          );
        })}
      </div>
      <p style={{ color }}>
        0x{register.toString(16).toUpperCase().padStart(8, "0")} · {present}/32 present
      </p>
    </>
  );
};

const Deblur = ({ stage }: DemoProps) => {
  const shot = stepImages[stage];
  if (stage >= 13 || !shot) return <Compare />;
  return (
    <>
      <p className="demo-title">{shot.caption}</p>
      <img src={shot.src} alt={shot.caption} className="max-h-40 w-full rounded-lg bg-white object-contain" />
    </>
  );
};

// Same order as `projects`.
export const demos = [Deblur, Entity, Compression, Maintenance, Battery, Codeforces, Taxi, Voting, Attendance];

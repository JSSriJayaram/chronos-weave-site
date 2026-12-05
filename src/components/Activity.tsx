import { memo, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { animate, motion, useInView } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import MathBackdrop from "./MathBackdrop";
import type { Activity as Data, Days } from "@/data/activity";
import { links, skills } from "@/data/portfolio";

const external = { target: "_blank", rel: "noopener noreferrer" };

// A number that counts up when it scrolls into view.
export const CountUp = ({ value, decimals = 0 }: { value: number; decimals?: number }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, { once: true });
  useEffect(() => {
    if (!seen) return;
    const controls = animate(0, value, {
      duration: 1.8,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => ref.current && (ref.current.textContent = v.toFixed(decimals)),
    });
    return () => controls.stop();
  }, [seen, value, decimals]);
  return <span ref={ref}>0</span>;
};

const DAY = 86400000;
const iso = (time: number) => new Date(time).toISOString().slice(0, 10);
const pretty = (day: string) =>
  new Date(`${day}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });

const utc = (day: string) => Date.parse(`${day}T00:00:00Z`);

// One square per day, for the last twelve months or any single year.
const Heatmap = ({ days, color, unit }: { days: Days; color: string; unit: string }) => {
  const ref = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, margin: "-40px" });
  const [tip, setTip] = useState<string | null>(null);
  const [range, setRange] = useState<"recent" | number>("recent");

  const today = utc(iso(Date.now()));
  const thisYear = new Date(today).getUTCFullYear();
  const years = Array.from(
    new Set([thisYear, ...Object.keys(days).filter((d) => days[d]).map((d) => Number(d.slice(0, 4)))]),
  ).sort((a, b) => b - a);

  const first = range === "recent" ? today - 364 * DAY : utc(`${range}-01-01`);
  const last = range === "recent" ? today : Math.min(today, utc(`${range}-12-31`));
  const start = first - new Date(first).getUTCDay() * DAY; // back to a Sunday
  const cells = Array.from({ length: Math.round((last - start) / DAY) + 1 }, (_, i) => {
    const time = start + i * DAY;
    const day = iso(time);
    return { day, count: time < first ? null : (days[day] ?? 0) };
  });
  const counts = cells.map((c) => c.count ?? 0);
  const peak = Math.max(1, ...counts);
  const level = (n: number) => (n === 0 ? 0 : Math.min(4, Math.ceil(Math.sqrt(n / peak) * 4)));
  const total = counts.reduce((a, n) => a + n, 0);
  const active = counts.filter(Boolean).length;
  const streak = counts.reduce(
    ([run, best], n) => {
      const next = n ? run + 1 : 0;
      return [next, Math.max(best, next)];
    },
    [0, 0],
  )[1];
  const weeks = Math.ceil(cells.length / 7);
  const monthAt = (week: number) => new Date(Math.max(first, start + week * 7 * DAY));

  // Show the most recent weeks first on small screens.
  useEffect(() => {
    if (scroller.current) scroller.current.scrollLeft = scroller.current.scrollWidth;
    setTip(null);
  }, [range]);

  const options: ("recent" | number)[] = ["recent", ...years];

  return (
    <div ref={ref}>
      <div className="mb-4 flex flex-wrap gap-1.5" role="group" aria-label="Choose a period">
        {options.map((option) => (
          <button
            key={option}
            onClick={() => setRange(option)}
            aria-pressed={range === option}
            className="rounded-full border px-3 py-1 text-xs transition-colors"
            style={
              range === option
                ? { background: color, borderColor: color, color: "#05060a" }
                : { borderColor: "rgb(255 255 255 / 0.14)" }
            }
          >
            {option === "recent" ? "Last 12 months" : option}
          </button>
        ))}
      </div>
      <div ref={scroller} className="overflow-x-auto pb-1" onMouseLeave={() => setTip(null)}>
        <div className="flex w-max gap-2">
          <div className="grid grid-rows-7 gap-[2px] pt-5 text-[10px] text-muted-foreground">
            {["", "Mon", "", "Wed", "", "Fri", ""].map((d, i) => (
              <span key={i} className="h-[10px] leading-[10px]">{d}</span>
            ))}
          </div>
          <div>
            <div className="mb-1 grid grid-flow-col gap-[2px] text-[10px] text-muted-foreground" style={{ gridAutoColumns: 10 }}>
              {Array.from({ length: weeks }, (_, week) => (
                <span key={week} className="h-4 whitespace-nowrap">
                  {week === 0 || monthAt(week).getUTCMonth() !== monthAt(week - 1).getUTCMonth()
                    ? monthAt(week).toLocaleString("en", { month: "short", timeZone: "UTC" })
                    : ""}
                </span>
              ))}
            </div>
            <div className="grid w-max grid-flow-col grid-rows-7 gap-[2px]">
              {cells.map(({ day, count }, i) =>
                count === null ? (
                  <span key={day} className="h-[10px] w-[10px]" />
                ) : (
                  <span
                    key={day}
                    role="img"
                    aria-label={`${count} ${unit} on ${pretty(day)}`}
                    onMouseEnter={() => setTip(`${count} ${unit} · ${pretty(day)}`)}
                    onClick={() => setTip(`${count} ${unit} · ${pretty(day)}`)}
                    className={`heat heat-${level(count)} ${seen ? "is-on" : ""}`}
                    style={{ "--c": color, transitionDelay: seen ? `${Math.floor(i / 7) * 10}ms` : "0ms" } as CSSProperties}
                  />
                ),
              )}
            </div>
          </div>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <span aria-live="polite">
          {tip ?? `${total} ${unit} · ${active} active days · longest streak ${streak}`}
        </span>
        <span className="flex items-center gap-1">
          less
          {[0, 1, 2, 3, 4].map((l) => (
            <span key={l} className={`heat heat-${l} is-on`} style={{ "--c": color } as CSSProperties} />
          ))}
          more
        </span>
      </div>
    </div>
  );
};

const lastYear = (days: Days) => {
  const cutoff = iso(Date.now() - 365 * DAY);
  return Object.entries(days).reduce((a, [day, n]) => (day >= cutoff ? a + n : a), 0);
};

const RatingGraph = ({ history, color }: { history: number[]; color: string }) => {
  if (history.length < 2) return null;
  const low = Math.min(...history) - 60;
  const high = Math.max(...history) + 60;
  const x = (i: number) => 8 + (i / (history.length - 1)) * 304;
  const y = (v: number) => 112 - ((v - low) / (high - low)) * 104;
  const line = history.map((v, i) => `${i ? "L" : "M"}${x(i)} ${y(v)}`).join(" ");
  return (
    <svg viewBox="0 0 320 120" className="w-full" role="img" aria-label={`Rating over ${history.length} contests`}>
      <defs>
        <linearGradient id="area" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={color} stopOpacity="0.35" />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <motion.path d={`${line} L${x(history.length - 1)} 120 L8 120 Z`} fill="url(#area)" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: 1, duration: 0.8 }} />
      <motion.path d={line} fill="none" stroke={color} strokeWidth="2" initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 1.6, ease: "easeInOut" }} />
      {history.map((v, i) => (
        <motion.circle key={i} cx={x(i)} cy={y(v)} r="3" fill="#05060a" stroke={color} strokeWidth="1.5" initial={{ scale: 0 }} whileInView={{ scale: 1 }} viewport={{ once: true }} transition={{ delay: (i / history.length) * 1.6 }}>
          <title>{`Contest ${i + 1}: ${v}`}</title>
        </motion.circle>
      ))}
    </svg>
  );
};

interface CardProps {
  name: string;
  href: string;
  color: string;
  value: number;
  unit: string;
  live: boolean;
  takenOn: string;
  children: ReactNode;
  aside: ReactNode;
}

const Card = ({ name, href, color, value, unit, live, takenOn, children, aside }: CardProps) => (
  <motion.article
    initial={{ opacity: 0, y: 60, scale: 0.97 }}
    whileInView={{ opacity: 1, y: 0, scale: 1 }}
    viewport={{ once: true, margin: "-60px" }}
    transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
    className="activity-card"
    style={{ "--c": color } as CSSProperties}
    onPointerMove={(e) => {
      const box = e.currentTarget.getBoundingClientRect();
      e.currentTarget.style.setProperty("--x", `${e.clientX - box.left}px`);
      e.currentTarget.style.setProperty("--y", `${e.clientY - box.top}px`);
    }}
  >
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div>
        <a href={href} {...external} className="inline-flex items-center gap-1.5 text-sm hover:underline">
          {name} <ArrowUpRight className="h-3.5 w-3.5" />
        </a>
        <p className="mt-1">
          <span className="serif text-6xl" style={{ color }}>
            <CountUp value={value} />
          </span>
          <span className="ml-2 text-sm text-muted-foreground">{unit}</span>
        </p>
      </div>
      <span className="chip">
        <i className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full" style={{ background: live ? "#5dffa0" : "#8a8f9c" }} />
        {live ? "live" : `saved ${takenOn}`}
      </span>
    </div>
    <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-center">
      <div className="min-w-0">{children}</div>
      <div>{aside}</div>
    </div>
  </motion.article>
);

const Activity = ({ data }: { data: Data }) => {
  const { github, leetcode, codeforces, takenOn } = data;
  const levels: [string, number, string][] = [
    ["Easy", leetcode.easy, "#4ade80"],
    ["Medium", leetcode.medium, "#fbbf24"],
    ["Hard", leetcode.hard, "#fb7185"],
  ];
  const words = skills.flatMap((s) => s.items);

  return (
    <section id="activity" className="relative overflow-hidden pb-16">
      <MathBackdrop layout="activity" />
      <div className="marquee border-y border-white/10 py-5" aria-hidden="true">
        <div className="marquee-track">
          {[...words, ...words].map((word, i) => (
            <span key={i} className="serif text-3xl text-foreground/70">
              {word} <span className="gold">✦</span>
            </span>
          ))}
        </div>
      </div>

      <div className="relative mx-auto max-w-6xl px-5 pt-20 sm:px-10">
        <h2 className="serif text-5xl leading-none sm:text-7xl">Coding activity</h2>
        <div className="mt-12 space-y-6">
          <Card
            name="GitHub"
            href={links.github}
            color="#4df0b0"
            value={lastYear(github.days)}
            unit="contributions in the last year"
            live={github.live}
            takenOn={takenOn}
            aside={
              <p className="text-sm leading-relaxed text-muted-foreground">
                <span className="serif block text-4xl text-foreground">
                  <CountUp value={Math.max(0, ...Object.values(github.days))} />
                </span>
                most contributions in a single day. Contributions are commits, pull requests and issues.
              </p>
            }
          >
            <Heatmap days={github.days} color="#4df0b0" unit="contributions" />
          </Card>

          <Card
            name="LeetCode"
            href={links.leetcode}
            color="#fbbf24"
            value={leetcode.solved}
            unit="problems solved"
            live={leetcode.live}
            takenOn={takenOn}
            aside={
              <div className="space-y-3">
                {levels.map(([label, n, color], i) => (
                  <div key={label}>
                    <div className="mb-1 flex justify-between text-xs">
                      <span style={{ color }}>{label}</span>
                      <CountUp value={n} />
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                      <motion.div
                        className="h-full rounded-full"
                        style={{ background: color }}
                        initial={{ width: 0 }}
                        whileInView={{ width: `${(n / Math.max(1, leetcode.solved)) * 100}%` }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.3 + i * 0.15, duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            }
          >
            <Heatmap days={leetcode.days} color="#fbbf24" unit="submissions" />
          </Card>

          <Card
            name="Codeforces"
            href={links.codeforces}
            color="#7c9cff"
            value={codeforces.solved}
            unit="problems solved"
            live={codeforces.live}
            takenOn={takenOn}
            aside={
              <div>
                <p className="mb-2 text-xs text-muted-foreground">
                  Rating {codeforces.rating} · best {codeforces.maxRating} · {codeforces.history.length} contests
                </p>
                <RatingGraph history={codeforces.history} color="#7c9cff" />
              </div>
            }
          >
            <Heatmap days={codeforces.days} color="#7c9cff" unit="problems solved" />
          </Card>
        </div>
      </div>
    </section>
  );
};

export default memo(Activity);

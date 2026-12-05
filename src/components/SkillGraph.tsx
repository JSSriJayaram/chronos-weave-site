import { memo, useEffect, useRef, useState } from "react";
import { useInView } from "framer-motion";
import { accents, projects, skills } from "@/data/portfolio";

// Every skill wired to the projects that actually use it. Skills with no project
// here stay on the ring, unlit.

// Index matches `projects`.
const uses: string[][] = [
  ["Python", "PyTorch", "CNNs", "Deep Learning", "OCR", "Image Processing"],
  ["Python", "Deep Learning"],
  ["Python", "PyTorch", "OpenCV", "CNNs", "Deep Learning", "Image Processing"],
  ["Python", "PyTorch", "Deep Learning", "SQL"],
  ["Python", "C / C++", "ESP32", "MQTT", "Sensor pipelines", "Linux"],
  ["Python", "JavaScript", "React"],
  ["Java", "SQL", "DBMS"],
  ["Embedded C", "STM32", "SPI"],
  ["Embedded C", "STM32"],
];

const GROUP_COLORS = ["#2ee6ff", "#a574ff", "#f2d49a", "#4df0b0", "#ff7ac6"];
const CX = 450;
const CY = 380;
const OUTER = 270;
const INNER = 112;

const items = skills.flatMap(({ group, items: names }, g) => names.map((name) => ({ name, g, group })));
// A small gap in the ring between one group and the next.
const slots = items.length + skills.length * 1.2;
const ring = items.map((item, i) => {
  const angle = ((i + item.g * 1.2) / slots) * Math.PI * 2 - Math.PI / 2;
  return { ...item, angle, x: CX + Math.cos(angle) * OUTER, y: CY + Math.sin(angle) * OUTER };
});
const hubs = projects.map((p, i) => {
  const angle = (i / projects.length) * Math.PI * 2 - Math.PI / 2;
  return { title: p.title, x: CX + Math.cos(angle) * INNER, y: CY + Math.sin(angle) * INNER };
});
const links = uses.flatMap((names, project) =>
  names.map((name) => {
    const skill = ring.find((r) => r.name === name)!;
    const hub = hubs[project];
    const mx = CX + ((skill.x + hub.x) / 2 - CX) * 0.55;
    const my = CY + ((skill.y + hub.y) / 2 - CY) * 0.55;
    return { name, project, d: `M${hub.x} ${hub.y}Q${mx} ${my} ${skill.x} ${skill.y}` };
  }),
);
const countOf = (name: string) => uses.filter((u) => u.includes(name)).length;

type Selected = { project: number } | { skill: string };

const SkillGraph = () => {
  const ref = useRef<HTMLDivElement>(null);
  const visible = useInView(ref, { amount: 0.2 });
  const [picked, setPicked] = useState<Selected | null>(null);
  const [auto, setAuto] = useState(0);

  // With nothing hovered, walk through the projects one by one.
  useEffect(() => {
    if (picked || !visible) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => setAuto((a) => (a + 1) % projects.length), 2200);
    return () => window.clearInterval(timer);
  }, [picked, visible]);

  const selected: Selected = picked ?? { project: auto };
  const lit = (name: string, project: number) =>
    "project" in selected ? selected.project === project : selected.skill === name;
  const skillOn = (name: string) =>
    "project" in selected ? uses[selected.project].includes(name) : selected.skill === name;
  const hubOn = (i: number) =>
    "project" in selected ? selected.project === i : uses[i].includes(selected.skill);

  const heading = "project" in selected ? projects[selected.project].title : selected.skill;
  const detail =
    "project" in selected
      ? `${uses[selected.project].length} skills at work`
      : countOf(selected.skill)
        ? `used in ${countOf(selected.skill)} project${countOf(selected.skill) > 1 ? "s" : ""}`
        : "no project on this site yet";

  return (
    <div ref={ref} className="mt-16 border-t border-white/10 pt-10">
      <h3 className="serif text-3xl sm:text-4xl">Skills, wired to the work</h3>
      <p className="mt-2 text-sm text-muted-foreground">
        <span className="hidden md:inline">Outer ring: skills. Inner ring: projects. Hover or tap either one.</span>
        <span className="md:hidden">Each coloured bar is a project that uses the skill.</span>
      </p>

      {/* Phones: the same facts as simple bars, since the ring would be unreadable. */}
      <div className="mt-6 space-y-5 md:hidden">
        {skills.map(({ group, items: names }, g) => (
          <div key={group}>
            <p className="mb-2 text-xs" style={{ color: GROUP_COLORS[g] }}>{group}</p>
            {names.map((name) => (
              <div key={name} className="mb-1.5 flex items-center gap-3 text-xs">
                <span className={`w-28 shrink-0 ${countOf(name) ? "" : "text-muted-foreground"}`}>{name}</span>
                <span className="flex flex-1 gap-1">
                  {uses.map((u, i) =>
                    u.includes(name) ? (
                      <i key={i} title={projects[i].title} className="h-2 w-5 rounded-full" style={{ background: accents[i] }} />
                    ) : null,
                  )}
                </span>
              </div>
            ))}
          </div>
        ))}
      </div>

      <svg
        viewBox="0 0 900 760"
        className="mx-auto mt-4 hidden w-full max-w-[min(48rem,92vh)] md:block"
        onMouseLeave={() => setPicked(null)}
        role="img"
        aria-label="Diagram linking each skill to the projects that use it"
      >
        {links.map((link) => {
          const on = lit(link.name, link.project);
          return (
            <g key={`${link.project}-${link.name}`}>
              <path d={link.d} fill="none" stroke={accents[link.project]} strokeWidth={on ? 1.8 : 0.7} opacity={on ? 0.95 : 0.12} />
              {on && visible && <path d={link.d} fill="none" stroke="#ffffff" strokeWidth="2.6" strokeLinecap="round" pathLength={100} className="signal" />}
            </g>
          );
        })}

        {skills.map(({ group }, g) => {
          const members = ring.filter((r) => r.g === g);
          const from = members[0].angle - 0.04;
          const to = members[members.length - 1].angle + 0.04;
          const R = OUTER - 14;
          return (
            <path
              key={group}
              d={`M${CX + Math.cos(from) * R} ${CY + Math.sin(from) * R}A${R} ${R} 0 0 1 ${CX + Math.cos(to) * R} ${CY + Math.sin(to) * R}`}
              fill="none"
              stroke={GROUP_COLORS[g]}
              strokeWidth="3"
              strokeLinecap="round"
              opacity="0.7"
            />
          );
        })}

        {ring.map((r) => {
          const on = skillOn(r.name);
          const used = countOf(r.name);
          const flip = Math.cos(r.angle) < 0;
          const degrees = (r.angle * 180) / Math.PI;
          return (
            <g key={r.name} onMouseEnter={() => setPicked({ skill: r.name })} onClick={() => setPicked({ skill: r.name })} className="cursor-pointer">
              <circle cx={r.x} cy={r.y} r={(on ? 3 : 1) + 2.5 + used * 1.1} fill={GROUP_COLORS[r.g]} opacity={on ? 1 : used ? 0.6 : 0.22} style={{ transition: "all 0.3s" }} />
              <text
                transform={`translate(${r.x} ${r.y}) rotate(${flip ? degrees + 180 : degrees}) translate(${flip ? -18 : 18} 4)`}
                textAnchor={flip ? "end" : "start"}
                fontSize="13"
                fill={on ? "#ffffff" : used ? "#c9ccd6" : "#6d7180"}
                fontWeight={on ? 600 : 400}
              >
                {r.name}
              </text>
              <circle cx={r.x} cy={r.y} r="16" fill="transparent" />
            </g>
          );
        })}

        {hubs.map((hub, i) => (
          <g key={hub.title} onMouseEnter={() => setPicked({ project: i })} onClick={() => setPicked({ project: i })} className="cursor-pointer">
            <circle cx={hub.x} cy={hub.y} r={hubOn(i) ? 12 : 7} fill={accents[i]} opacity={hubOn(i) ? 1 : 0.45} style={{ transition: "all 0.3s" }} />
            {hubOn(i) && <circle cx={hub.x} cy={hub.y} r="18" fill="none" stroke={accents[i]} className="ping-ring" />}
            <circle cx={hub.x} cy={hub.y} r="20" fill="transparent">
              <title>{hub.title}</title>
            </circle>
          </g>
        ))}

        <foreignObject x={CX - 78} y={CY - 70} width="156" height="140" className="pointer-events-none">
          <div className="flex h-full flex-col items-center justify-center text-center">
            <p className="serif text-xl leading-tight">{heading}</p>
            <p className="mt-1 text-[11px] text-muted-foreground">{detail}</p>
          </div>
        </foreignObject>
      </svg>
    </div>
  );
};

export default memo(SkillGraph);

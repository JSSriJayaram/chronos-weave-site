import { motion } from "framer-motion";
import { demos } from "./Demo";
import { accents, networks, projects } from "@/data/portfolio";
import { stageNotes } from "@/data/stages";

export interface Probe {
  project: number;
  layer: number | null; // null: hovering a whole network from the overview
  node: number;
  x: number;
  y: number;
}

const WIDTH = 300;

const Inspector = ({ probe, pinned, onClose }: { probe: Probe; pinned: boolean; onClose: () => void }) => {
  const { project, layer } = probe;
  const color = accents[project % accents.length];
  const Demo = demos[project];
  const item = projects[project];

  // Beside the pointer, flipped and clamped so it never leaves the screen.
  const narrow = window.innerWidth < 768;
  const left = probe.x + 24 + WIDTH > window.innerWidth ? probe.x - WIDTH - 24 : probe.x + 24;
  const style = narrow
    ? { left: 8, right: 8, bottom: 8 }
    : {
        left: Math.max(8, left),
        top: Math.max(8, Math.min(probe.y - 60, window.innerHeight - 390)),
        width: WIDTH,
      };

  return (
    <motion.aside
      initial={{ opacity: 0, scale: 0.94 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      className={`inspector fixed z-40 ${pinned ? "" : "pointer-events-none"}`}
      style={{ ...style, borderColor: color }}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="demo-title" style={{ color }}>
          {layer === null
            ? item.tag
            : `step ${layer + 1} of ${networks[project].layers.length}`}
        </p>
        {pinned && (
          <button onClick={onClose} aria-label="Close inspector">
            ✕
          </button>
        )}
      </div>
      <h3 className="serif text-2xl leading-tight">
        {layer === null ? item.title : networks[project].layers[layer][0]}
      </h3>
      <p className="mt-1.5 text-[13px] leading-snug text-foreground/80">
        {layer === null ? item.summary : stageNotes[project][layer]}
      </p>
      <div className="mt-3 space-y-1.5 border-t border-white/15 pt-3">
        <Demo stage={layer ?? networks[project].layers.length - 1} color={color} />
      </div>
      {!pinned && layer !== null && <p className="demo-title mt-2">click to pin</p>}
    </motion.aside>
  );
};

export default Inspector;

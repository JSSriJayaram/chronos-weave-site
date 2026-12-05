import { memo, useState } from "react";
import { motion } from "framer-motion";
import { demos } from "./Demo";
import { accents, networks, projects } from "@/data/portfolio";
import { stageNotes } from "@/data/stages";
import { stories, type Block } from "@/data/stories";

const rise = {
  initial: { opacity: 0, rotateX: 14, y: 60, transformPerspective: 1000 },
  whileInView: { opacity: 1, rotateX: 0, y: 0 },
  viewport: { once: true, margin: "-60px" },
  transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] },
};

const Section = ({ block, zoom }: { block: Block; zoom: (src: string) => void }) => (
  <motion.section {...rise} className="mx-auto max-w-6xl px-5 py-10 sm:px-10">
    <h3 className="serif text-3xl sm:text-4xl">{block.title}</h3>
    {block.body && (
      <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted-foreground">{block.body}</p>
    )}
    {block.kind === "images" && (
      <div className={`mt-6 grid gap-6 ${block.items.length > 1 ? "md:grid-cols-2" : ""}`}>
        {block.items.map((item) => (
          <figure key={item.src}>
            <button
              onClick={() => zoom(item.src)}
              className="block w-full overflow-hidden rounded-2xl border border-white/10 bg-white"
            >
              <img src={item.src} alt={item.caption} loading="lazy" className="block w-full" />
            </button>
            <figcaption className="mt-2 text-xs text-muted-foreground">{item.caption}</figcaption>
          </figure>
        ))}
      </div>
    )}
    {block.kind === "table" && (
      <div className="mt-6 overflow-x-auto rounded-2xl border border-white/10">
        <table className="w-full min-w-[520px] text-left text-sm">
          <thead className="text-xs text-muted-foreground">
            <tr>
              {block.head.map((h) => (
                <th key={h} className="px-4 py-3 font-normal">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {block.rows.map((row) => (
              <tr key={String(row[0])} className="border-t border-white/10 hover:bg-white/5">
                {row.map((cell, i) => (
                  <td key={i} className="px-4 py-2.5">{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )}
  </motion.section>
);

// The page below a project's architecture: only that project.
const ProjectStory = ({ index }: { index: number }) => {
  const [open, setOpen] = useState<string | null>(null);
  const story = stories[index];
  if (!story) return null;
  const project = projects[index];
  const color = accents[index];
  const Demo = demos[index];

  return (
    <div id="story" className="relative bg-[#05060a] pb-16">
      <section className="mx-auto max-w-6xl px-5 pb-6 pt-20 sm:px-10">
        <p className="text-xs" style={{ color }}>{project.tag}</p>
        <h2 className="serif mt-2 max-w-3xl text-4xl leading-[1.02] sm:text-6xl">{story.headline}</h2>
        <p className="mt-5 max-w-3xl text-sm leading-relaxed text-muted-foreground">{story.intro}</p>
        <dl className="mt-8 grid grid-cols-2 gap-6 sm:grid-cols-4">
          {story.stats.map(([value, label]) => (
            <div key={label}>
              <dd className="serif text-4xl" style={{ color }}>{value}</dd>
              <dt className="mt-1 text-xs text-muted-foreground">{label}</dt>
            </div>
          ))}
        </dl>
      </section>

      <motion.section {...rise} className="mx-auto max-w-6xl px-5 py-10 sm:px-10">
        <h3 className="serif text-3xl sm:text-4xl">The pipeline, step by step</h3>
        <ol className="mt-6">
          {networks[index].layers.map(([name], i) => (
            <li key={name} className="grid gap-2 border-t border-white/10 py-4 sm:grid-cols-[220px_1fr]">
              <p className="serif text-xl">
                <span className="mr-3 text-sm" style={{ color }}>{String(i + 1).padStart(2, "0")}</span>
                {name}
              </p>
              <p className="text-sm leading-relaxed text-muted-foreground">{stageNotes[index][i]}</p>
            </li>
          ))}
        </ol>
        {project.repo && (
          <a href={project.repo} target="_blank" rel="noopener noreferrer" className="pill-btn mt-4">
            Read the code ↗
          </a>
        )}
      </motion.section>

      {story.blocks.map((block) => (
        <Section key={block.title} block={block} zoom={setOpen} />
      ))}

      {story.demo && (
        <motion.section {...rise} className="mx-auto max-w-6xl px-5 py-10 sm:px-10">
          <h3 className="serif text-3xl sm:text-4xl">{story.demo}</h3>
          <div className="inspector mt-6 max-w-md space-y-2">
            <Demo stage={networks[index].layers.length - 1} color={color} />
          </div>
        </motion.section>
      )}

      <p className="mx-auto max-w-6xl px-5 pt-6 text-xs text-muted-foreground sm:px-10">{story.source}</p>

      {open && (
        <button
          onClick={() => setOpen(null)}
          aria-label="Close image"
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 p-4"
        >
          <img src={open} alt="" className="max-h-full max-w-full rounded-xl bg-white" />
        </button>
      )}
    </div>
  );
};

export default memo(ProjectStory);

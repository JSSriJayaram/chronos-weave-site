import { memo, useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { CountUp } from "./Activity";
import Reveal from "./Reveal";
import {
  blindResults,
  experiments,
  languageModel,
  ocrFineTune,
  sampleLetters,
  testResults,
  unetLayers,
} from "@/data/deblur";

const img = (path: string) => `/deblur/${path}.jpg`;

// A section that tilts up out of the page as it scrolls into view.
const Part = ({ n, title, intro, children }: { n: string; title: string; intro: string; children: ReactNode }) => (
  <section className="mx-auto max-w-6xl px-5 py-16 sm:px-10">
    <motion.div
      initial={{ opacity: 0, rotateX: 18, y: 70, transformPerspective: 1000 }}
      whileInView={{ opacity: 1, rotateX: 0, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
    >
      <p className="text-xs text-[#ff9d5c]">{n}</p>
      <h3 className="serif mt-1 text-4xl sm:text-5xl">{title}</h3>
      <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted-foreground">{intro}</p>
    </motion.div>
    <div className="mt-8">{children}</div>
  </section>
);

// Image that unveils with a clip-path wipe; click to see it full size.
const Shot = ({ src, caption, zoom }: { src: string; caption: string; zoom: (src: string) => void }) => (
  <figure>
    <motion.button
      initial={{ clipPath: "inset(0 100% 0 0)" }}
      whileInView={{ clipPath: "inset(0 0% 0 0)" }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 1, ease: [0.76, 0, 0.24, 1] }}
      onClick={() => zoom(src)}
      className="block w-full overflow-hidden rounded-2xl border border-white/10 bg-white"
    >
      <img src={img(src)} alt={caption} loading="lazy" className="block w-full" />
    </motion.button>
    <figcaption className="mt-2 text-xs text-muted-foreground">{caption}</figcaption>
  </figure>
);

// Vertical scrolling drives a horizontal strip of the network's real activations.
const InsideUNet = ({ zoom }: { zoom: (src: string) => void }) => {
  const ref = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const [travel, setTravel] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, (p) => -p * travel);

  useEffect(() => {
    const measure = () =>
      setTravel(Math.max(0, (strip.current?.scrollWidth ?? 0) - window.innerWidth + 40));
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  return (
    <section ref={ref} style={{ height: "320vh" }}>
      <div className="sticky top-0 flex h-screen flex-col justify-center overflow-hidden">
        <div className="px-5 sm:px-10">
          <p className="text-xs text-[#ff9d5c]">04 · keep scrolling</p>
          <h3 className="serif mt-1 text-4xl sm:text-5xl">Inside the U-Net</h3>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            All 16 intermediate outputs of a level 9 run, captured with PyTorch forward hooks.
          </p>
        </div>
        <motion.div ref={strip} style={{ x }} className="mt-8 flex w-max gap-5 px-5 sm:px-10">
          {unetLayers.map(([file, name], i) => (
            <button key={file} onClick={() => zoom(`unet/${file}`)} className="w-[300px] shrink-0 text-left sm:w-[420px]">
              <img src={img(`unet/${file}`)} alt={name} className="block w-full rounded-2xl border border-white/10" />
              <p className="mt-2 text-sm">
                <span className="mr-2 text-[#ff9d5c]">{String(i + 1).padStart(2, "0")}</span>
                {name}
              </p>
            </button>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

// Pick any blur level; each card flips from the blurred photo to the output.
const Levels = () => {
  const [row, setRow] = useState(11);
  const [flipped, setFlipped] = useState(false);
  const [level, blurredPsnr, psnr, ssim, crnn, mamba] = testResults[row];
  const [before, after] = sampleLetters[level];

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_300px] lg:items-center">
      <div>
        <button onClick={() => setFlipped((f) => !f)} onMouseEnter={() => setFlipped(true)} onMouseLeave={() => setFlipped(false)} className="flip block w-full" aria-label="Flip between blurred and restored">
          <span className={`flip-inner block ${flipped ? "is-flipped" : ""}`}>
            <img src={img(`levels/${level}-blurred`)} alt={`Level ${level} blurred`} className="flip-face block w-full" />
            <img src={img(`levels/${level}-unet`)} alt={`Level ${level} restored`} className="flip-face flip-back absolute inset-0 w-full" />
          </span>
        </button>
        <p className="mt-2 text-xs text-muted-foreground">
          {flipped ? `Restored by the U-Net: ${after} letters found` : `Blurred input: ${before} letters found. Hover or tap to flip.`}{" "}
          (sample 43, a training image)
        </p>
        <input
          type="range"
          min={0}
          max={testResults.length - 1}
          value={row}
          onChange={(e) => setRow(Number(e.target.value))}
          aria-label="Blur level"
          className="mt-5 w-full accent-[#ff9d5c]"
        />
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>level 0, almost sharp</span>
          <span>level 19, extreme</span>
        </div>
      </div>
      <dl className="space-y-4">
        <p className="serif text-6xl text-[#ff9d5c]">Level {level}</p>
        {[
          ["PSNR", `${blurredPsnr.toFixed(2)} → ${psnr.toFixed(2)} dB`],
          ["SSIM", ssim.toFixed(3)],
          ["CRNN characters", `${crnn}%`],
          ["Mamba characters", `${mamba}%`],
          ["70% bar (CRNN)", crnn >= 70 ? "passes" : "does not pass"],
        ].map(([label, value]) => (
          <div key={label} className="flex justify-between border-b border-white/10 pb-2 text-sm">
            <dt className="text-muted-foreground">{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
        <p className="text-xs text-muted-foreground">Averages over the 40 official test images.</p>
      </dl>
    </div>
  );
};

const Table = ({ head, rows }: { head: string[]; rows: (string | number)[][] }) => (
  <div className="overflow-x-auto rounded-2xl border border-white/10">
    <table className="w-full min-w-[520px] text-left text-sm">
      <thead className="text-xs text-muted-foreground">
        <tr>
          {head.map((h) => (
            <th key={h} className="px-4 py-3 font-normal">{h}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={String(r[0])} className="border-t border-white/10 hover:bg-white/5">
            {r.map((cell, i) => (
              <td key={i} className="px-4 py-2.5">{cell}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

const DeblurStory = () => {
  const [open, setOpen] = useState<string | null>(null);

  return (
    <div id="story" className="relative bg-[#05060a]">
      <section className="mx-auto max-w-6xl px-5 pb-6 pt-20 sm:px-10">
        <h2 className="serif max-w-3xl text-5xl leading-[1.02] sm:text-7xl">
          From an unreadable blur back to text.
        </h2>
        <p className="mt-5 max-w-3xl text-sm leading-relaxed text-muted-foreground">
          The Helsinki Deblur Challenge 2021 photographs printed text with two cameras at once, one
          in focus and one deliberately defocused, across 20 blur levels. At level 17 the blur disc
          is about 350 pixels wide. The idea here: measure the camera's physics first, then use it
          to clean the input and to generate unlimited training data.
        </p>
        <dl className="mt-8 grid grid-cols-2 gap-6 sm:grid-cols-4">
          {(
            [
              [16, 0, "of 20 levels reach 70% (my CRNN OCR)"],
              [40, 0, "official test images per level"],
              [4000, 0, "synthetic pages per level"],
              [701, 0, "pixel square blur kernel, measured"],
            ] as [number, number, string][]
          ).map(([value, decimals, label]) => (
            <div key={label}>
              <dd className="serif text-5xl text-[#ff9d5c]">
                <CountUp value={value} decimals={decimals} />
              </dd>
              <dt className="mt-1 text-xs text-muted-foreground">{label}</dt>
            </div>
          ))}
        </dl>
        <div className="mt-10">
          <Reveal />
        </div>
      </section>

      <Part n="01" title="Measuring the camera" intro="Before any learning: a calibration photo removes uneven lighting, a 701 x 701 kernel is fitted for the blur, and a radial model captures the lens bend. These are real intermediate images from level 9.">
        <div className="grid gap-6 md:grid-cols-2">
          <Shot zoom={setOpen} src="steps/01" caption="Sharp camera: the ground truth" />
          <Shot zoom={setOpen} src="steps/02" caption="Defocused camera: the raw input, with grey uneven paper" />
          <Shot zoom={setOpen} src="steps/03" caption="Background calibration photo: one dot on empty paper" />
          <Shot zoom={setOpen} src="steps/04" caption="Input minus background: only the blurred ink remains" />
          <Shot zoom={setOpen} src="steps/05" caption="After undistortion: exactly what the U-Net receives" />
          <Shot zoom={setOpen} src="steps/05b" caption="How much undistortion changed each pixel" />
        </div>
        <div className="mt-6">
          <Shot zoom={setOpen} src="steps/06" caption="The learned kernel: a flat-topped disc, the classic defocus shape" />
        </div>
      </Part>

      <Part n="02" title="Making training data" intro="Only 178 real pairs exist per level. Rendering random text and pushing it through the measured camera model gives 4,000 camera-matched pairs to pre-train on, before fine-tuning on the real ones.">
        <div className="mx-auto max-w-2xl">
          <Shot zoom={setOpen} src="steps/30" caption="Synthetic sharp text, blurred with the level 9 kernel, then noise added" />
        </div>
      </Part>

      <Part n="03" title="Restoring" intro="A U-Net predicts the sharp ink, then the sharp camera's background is added back. Loss is L1 + 0.1 MSE, trained in fp16 on Kaggle GPUs.">
        <div className="grid gap-6 md:grid-cols-2">
          <Shot zoom={setOpen} src="steps/20" caption="Raw U-Net output" />
          <Shot zoom={setOpen} src="steps/21" caption="Final image with the background restored" />
        </div>
        <div className="mx-auto mt-6 max-w-3xl">
          <Shot zoom={setOpen} src="steps/22" caption="Crop comparison" />
        </div>
      </Part>

      <InsideUNet zoom={setOpen} />

      <Part n="05" title="Diffusion refinement" intro="A conditional diffusion model learns what the U-Net still gets wrong (sharp minus U-Net output) and adds that correction back.">
        <div className="grid gap-6 md:grid-cols-2">
          <Shot zoom={setOpen} src="diffusion/A0" caption="Cosine noise schedule" />
          <Shot zoom={setOpen} src="diffusion/A1" caption="The residual it has to learn, level 5" />
          <Shot zoom={setOpen} src="diffusion/A" caption="Forward noising of the residual" />
          <Shot zoom={setOpen} src="diffusion/B" caption="Reverse denoising, level 12" />
        </div>
        <div className="mt-6">
          <Shot zoom={setOpen} src="diffusion/C" caption="Combining the correction with the U-Net output" />
        </div>
      </Part>

      <Part n="06" title="Every blur level" intro="Drag through the levels. Levels 10, 11 and 13 were trained separately and are not in this table.">
        <Levels />
      </Part>

      <Part n="07" title="Outputs on unseen test images" intro="These photos were never used for fitting or for choosing settings. The text under each panel in the level 5 to 9 figures is Tesseract's reading.">
        <div className="grid gap-6">
          <Shot zoom={setOpen} src="test/l12-strip" caption="Level 12: blurred, U-Net, with diffusion, ground truth" />
          <Shot zoom={setOpen} src="test/l14-strip" caption="Level 14: blurred, U-Net, with diffusion, ground truth" />
          <Shot zoom={setOpen} src="test/l16-strip" caption="Level 16: blurred, U-Net, with diffusion, ground truth" />
        </div>
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <Shot zoom={setOpen} src="test/levels5-9-times" caption="Levels 5 to 9, Times" />
          <Shot zoom={setOpen} src="test/levels5-9-verdana" caption="Levels 5 to 9, Verdana" />
        </div>
      </Part>

      <Part n="08" title="All results" intro="Two recognisers trained from scratch, a CRNN and a Mamba model, both read the sharp images at 100%, so any loss comes from the image. The challenge itself scores with Tesseract, which gives lower numbers than these.">
        <Table
          head={["Level", "PSNR blurred", "PSNR U-Net", "SSIM", "CRNN", "Mamba"]}
          rows={testResults.map(([l, a, b, s, c, m]) => [l, `${a.toFixed(2)} dB`, `${b.toFixed(2)} dB`, s.toFixed(3), `${c}%`, `${m}%`])}
        />
      </Part>

      <Part n="09" title="What was tried" intro="Including what did not work, each checked against a control.">
        <Table head={["Experiment", "Result", "Lesson"]} rows={experiments} />
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <Shot zoom={setOpen} src="exp/curriculum" caption="Curriculum learning outputs" />
          <Shot zoom={setOpen} src="exp/wiener" caption="Classical Wiener deconvolution for comparison" />
        </div>
      </Part>

      <Part n="10" title="Pushing further" intro="Later work on the hard levels: fine-tune the OCR on restored images, add a language model when the text has meaning, and handle photos whose blur level is unknown.">
        <div className="grid gap-6 lg:grid-cols-2">
          <Table head={["Level", "OCR before", "OCR fine-tuned"]} rows={ocrFineTune.map(([l, a, b]) => [l, `${a}%`, `${b}%`])} />
          <Table head={["Level", "English, OCR only", "With language model"]} rows={languageModel.map(([l, a, b]) => [l, `${a}%`, `${b}%`])} />
        </div>
        <p className="mb-3 mt-8 text-sm">Unknown blur level, levels 0 to 15, 640 photos</p>
        <Table head={["Setting", "OCR accuracy", "PSNR"]} rows={blindResults} />
      </Part>

      <Part n="11" title="Where it stops" intro="At level 17 the unexplained part of the photo (18.7%) matches the measured sensor noise (19.6%), and even with perfect rendering, look-alike letters such as B and 8 can only be told apart 60% of the time. The model also does not transfer to a different camera: it is calibrated to this one by design.">
        <p className="text-xs text-muted-foreground">
          Data: Helsinki Deblur Challenge 2021 open dataset, Finnish Inverse Problems Society. The
          approach builds on the challenge-winning method by Trippe et al.
        </p>
      </Part>

      {open && (
        <button
          onClick={() => setOpen(null)}
          aria-label="Close image"
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 p-4"
        >
          <img src={img(open)} alt="" className="max-h-full max-w-full rounded-xl" />
        </button>
      )}
    </div>
  );
};

export default memo(DeblurStory);

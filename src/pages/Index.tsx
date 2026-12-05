import {
  Component,
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  LayoutGrid,
  Pause,
  Play,
} from "lucide-react";
import About from "@/components/About";
import Activity, { CountUp } from "@/components/Activity";
import DeblurStory from "@/components/DeblurStory";
import Inspector, { type Probe } from "@/components/Inspector";
import ProjectStory from "@/components/ProjectStory";
import TitleCard from "@/components/TitleCard";
import Warp from "@/components/Warp";
import { useActivity } from "@/data/activity";
import { architectures } from "@/data/architectures";
import { stepImages } from "@/data/deblur";
import { accents, links, networks, profile, projects } from "@/data/portfolio";
import { stageNotes } from "@/data/stages";

const Universe = lazy(() => import("@/components/Universe"));

// If WebGL is unavailable the text and the About page still work.
class SafeCanvas extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

const external = { target: "_blank", rel: "noopener noreferrer" };
const pad = (n: number) => String(n).padStart(2, "0");
const COUNT = projects.length;
const WHEEL_PER_PROJECT = 220; // pixels of wheel travel per project
const INSTANT = "instant" as ScrollBehavior;
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const rise = {
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
  transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
};

const Index = () => {
  const [focus, setFocus] = useState<number | null>(null);
  // Becomes true the first time the projects section is scrolled into view.
  const [revealed, setRevealed] = useState(false);
  const [spiral, setSpiral] = useState(false);
  const [current, setCurrent] = useState(0); // project at the front of the spiral
  const [hover, setHover] = useState<Probe | null>(null);
  const [pinned, setPinned] = useState<Probe | null>(null);
  const [tour, setTour] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [view, setView] = useState({ stageVisible: true, scrolled: false });
  const stage = useRef<HTMLDivElement>(null);
  const scroll = useRef(0); // the spiral's own scroll position, in projects
  const lastFocus = useRef<number | null>(null);
  const probe = pinned ?? hover;
  const project = focus === null ? null : projects[focus];
  const steps = focus === null ? [] : networks[focus].layers.map(([name]) => name);
  const count = steps.length;
  // The step index can briefly outrun a shorter project while switching.
  const step = Math.min(tour, Math.max(0, count - 1));
  const shot = focus === 0 ? stepImages[step] : null;
  const activity = useActivity();
  const spiralAllowed = !reducedMotion();

  const stats: [number, number, string, string?][] = [
    [16, 0, "levels ≥70% · deblurring", "/20"],
    [0.976, 3, "F0.5 · Amazon ML"],
    [activity.leetcode.solved, 0, "LeetCode solved"],
    [activity.codeforces.solved, 0, "Codeforces solved"],
  ];

  // The grid shows for a moment, then turns into the spiral.
  useEffect(() => {
    if (!revealed || spiral || !spiralAllowed || focus !== null) return;
    const timer = window.setTimeout(() => setSpiral(true), 3500);
    return () => window.clearTimeout(timer);
  }, [revealed, spiral, spiralAllowed, focus]);

  const browse = useCallback((to: number) => {
    scroll.current = Math.min(COUNT - 1, Math.max(0, to));
    setCurrent(Math.round(scroll.current));
  }, []);

  // Wheel or drag over the models turns the projects. Anywhere else, and once the
  // last project is passed, the page scrolls as usual.
  useEffect(() => {
    const element = stage.current;
    if (!element || focus !== null || !spiral) return;
    let settle = 0;
    let drag: { x: number; y: number; from: number } | null = null;
    const snap = () => browse(Math.round(scroll.current));

    const onWheel = (e: WheelEvent) => {
      const overModels = window.innerWidth >= 768 && e.clientX > window.innerWidth * 0.4;
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      const atEnd =
        (delta < 0 && scroll.current <= 0) || (delta > 0 && scroll.current >= COUNT - 1);
      const aligned = Math.abs(element.getBoundingClientRect().top) < 40;
      if (!overModels || atEnd || !aligned || e.ctrlKey) return;
      e.preventDefault();
      browse(scroll.current + delta / WHEEL_PER_PROJECT);
      window.clearTimeout(settle);
      settle = window.setTimeout(snap, 160);
    };
    const onDown = (e: PointerEvent) => {
      if ((e.target as HTMLElement).tagName === "CANVAS") {
        drag = { x: e.clientX, y: e.clientY, from: scroll.current };
      }
    };
    const onMove = (e: PointerEvent) => {
      if (!drag) return;
      const dx = e.clientX - drag.x;
      const dy = e.clientY - drag.y;
      // On touch screens a vertical swipe belongs to the page.
      const along = e.pointerType === "touch" || Math.abs(dx) > Math.abs(dy) ? dx : dy;
      if (Math.abs(along) > 6) browse(drag.from - along / 150);
    };
    const onUp = () => {
      if (!drag) return;
      drag = null;
      snap();
    };

    element.addEventListener("wheel", onWheel, { passive: false });
    element.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    return () => {
      window.clearTimeout(settle);
      element.removeEventListener("wheel", onWheel);
      element.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, [focus, spiral, browse]);

  // Watches where the projects section is: dresses the header, pauses the 3D
  // view when it is off screen and starts its animation on first sight.
  useEffect(() => {
    const onScroll = () => {
      const box = stage.current?.getBoundingClientRect();
      if (!box) return;
      const stageVisible = box.top < window.innerHeight * 0.85 && box.bottom > window.innerHeight * 0.15;
      const onStage = Math.abs(box.top) < 80;
      const scrolled = window.scrollY > 60 && !onStage;
      if (box.top < window.innerHeight * 0.35) setRevealed(true);
      // Same object when nothing changed, so scrolling does not redraw the page.
      setView((v) =>
        v.stageVisible === stageVisible && v.scrolled === scrolled ? v : { stageVisible, scrolled },
      );
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [focus]);

  // Opening a project starts at the top; closing leaves the spiral on it.
  useEffect(() => {
    setHover(null);
    setPinned(null);
    setTour(0);
    setPlaying(false);
    if (focus !== null) {
      window.scrollTo({ top: 0, behavior: INSTANT });
      lastFocus.current = focus;
      browse(focus);
    } else if (lastFocus.current !== null) {
      lastFocus.current = null;
      setRevealed(true);
      setSpiral(spiralAllowed);
      requestAnimationFrame(() => stage.current?.scrollIntoView({ behavior: INSTANT }));
    }
  }, [focus, browse, spiralAllowed]);

  // The guided walk through a project's steps.
  useEffect(() => {
    if (!playing || !count) return;
    const timer = window.setInterval(() => setTour((s) => (s + 1) % count), 4500);
    return () => window.clearInterval(timer);
  }, [playing, count]);

  const nextProject = () => setFocus((f) => (f === null ? 0 : (f + 1) % COUNT));

  const open = useCallback((i: number) => setFocus(i), []);
  const unpin = useCallback(() => setPinned(null), []);

  // Opening a project adds a history entry, so the browser's Back button returns home.
  useEffect(() => {
    window.history.scrollRestoration = "manual";
    if (window.history.state?.project) {
      window.history.replaceState({ ...window.history.state, project: false }, "");
    }
    const onPop = () => setFocus(null);
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);
  useEffect(() => {
    if (focus !== null && !window.history.state?.project) {
      window.history.pushState({ ...window.history.state, project: true }, "");
    }
  }, [focus]);

  const goHome = useCallback(() => {
    setFocus(null);
    if (window.history.state?.project) window.history.back();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (pinned) setPinned(null);
        else goHome();
      }
      if (!count) {
        // With the projects on screen, left and right browse them.
        const box = stage.current?.getBoundingClientRect();
        if (!box || Math.abs(box.top) > window.innerHeight * 0.5) return;
        if (e.key === "ArrowRight") browse(Math.round(scroll.current) + 1);
        if (e.key === "ArrowLeft") browse(Math.round(scroll.current) - 1);
        return;
      }
      if (e.key === "ArrowRight") setTour((s) => (s + 1) % count);
      if (e.key === "ArrowLeft") setTour((s) => (s - 1 + count) % count);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [pinned, count, goHome, browse]);

  // Header links work from inside a project too.
  const goTo = (id: string) => {
    const scroll = () => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    if (focus === null) return scroll();
    lastFocus.current = null;
    goHome();
    window.setTimeout(scroll, 120);
  };

  const solidHeader = view.scrolled;
  const front = projects[current];

  return (
    <main className="relative">
      <Warp play={focus} color={accents[focus ?? 0]} />

      <header
        className={`${solidHeader ? "bg-background/95" : ""} pointer-events-none fixed inset-x-0 top-0 z-30 flex items-center justify-between gap-4 px-5 py-5 transition-colors sm:px-10`}
      >
        <button
          onClick={() => goTo("title")}
          className="pointer-events-auto text-left"
        >
          <span className="serif block text-2xl leading-none">Sri Jayaram</span>
          <span className="mt-1 block text-xs text-muted-foreground">AI / ML Engineer</span>
        </button>
        <nav className="pointer-events-auto flex items-center gap-1 sm:gap-2">
          <button onClick={() => goTo("about")} className="nav-link">
            About
          </button>
          <button onClick={() => goTo("projects")} className="nav-link">
            Projects
          </button>
          <button onClick={() => goTo("activity")} className="nav-link hidden sm:block">
            Activity
          </button>
          <a href={links.github} {...external} className="nav-link hidden sm:block">
            GitHub
          </a>
          <a href={links.leetcode} {...external} className="nav-link hidden sm:block">
            LeetCode
          </a>
          <a href={links.codeforces} {...external} className="nav-link hidden sm:block">
            Codeforces
          </a>
          <a href={profile.resumeUrl} {...external} className="pill-btn ml-1">
            Résumé
          </a>
        </nav>
      </header>

      {focus !== null && (
        <button
          onClick={goHome}
          className="pill-btn fixed left-5 top-24 z-40 bg-background/80 sm:left-10 lg:left-52 lg:top-6"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> All projects
        </button>
      )}

      {focus === null && (
        <>
          <TitleCard />
          <About />
        </>
      )}

      <div id="projects" ref={stage} className="stage relative h-[100svh] min-h-[600px] overflow-hidden">
          <div className="absolute inset-0">
            <SafeCanvas>
              <Suspense fallback={null}>
                <Universe
                  focus={focus}
                  activeLayer={focus === null ? null : (probe?.layer ?? step)}
                  spiral={spiral}
                  scroll={scroll}
                  onSelect={open}
                  onHover={setHover}
                  onPin={setPinned}
                  onMiss={unpin}
                  active={view.stageVisible && revealed}
                />
              </Suspense>
            </SafeCanvas>
          </div>

          <AnimatePresence mode="wait">
            {!revealed ? null : project === null && !spiral ? (
              <motion.section
                key="grid"
                {...rise}
                className="pointer-events-none absolute inset-x-0 bottom-0 z-20 px-5 pb-6 sm:px-10"
              >
                <h1 className="serif text-3xl leading-[1.05] sm:text-5xl">
                  My projects.
                  <em className="shimmer block">Step inside the networks.</em>
                </h1>
              </motion.section>
            ) : project === null ? (
              <motion.section
                key="spiral"
                {...rise}
                className="pointer-events-none absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-[#05060a] via-[#05060a]/90 to-transparent px-5 pb-6 pt-10 sm:px-10 md:inset-y-0 md:right-auto md:flex md:w-[40%] md:flex-col md:justify-center md:bg-none md:pb-0"
              >
                <p className="serif hidden text-2xl text-foreground/70 md:block">My projects</p>
                <div className="mt-2 md:mt-8 md:min-h-[300px]">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={current}
                      initial={{ opacity: 0, y: 50, rotateX: -70 }}
                      animate={{ opacity: 1, y: 0, rotateX: 0 }}
                      exit={{ opacity: 0, y: -40, rotateX: 60 }}
                      transition={{ duration: 0.3 }}
                      style={{ transformPerspective: 800 }}
                    >
                      <p className="text-xs" style={{ color: accents[current] }}>
                        {pad(current + 1)} / {pad(COUNT)} · {front.tag}
                      </p>
                      <h2 className="serif mt-2 text-3xl leading-[1.02] sm:text-5xl">
                        {front.title}
                      </h2>
                      <p className="mt-3 hidden text-sm leading-relaxed text-foreground/70 md:block">
                        {front.summary}
                      </p>
                      <button onClick={() => open(current)} className="pill-btn pointer-events-auto mt-4">
                        Explore the architecture <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                    </motion.div>
                  </AnimatePresence>
                </div>
                <div className="pointer-events-auto mt-4 flex flex-wrap items-center gap-2">
                  <button onClick={() => browse(current - 1)} disabled={current === 0} className="round-btn disabled:opacity-30" aria-label="Previous project">
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                  <button onClick={() => browse(current + 1)} disabled={current === COUNT - 1} className="round-btn disabled:opacity-30" aria-label="Next project">
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <p className="hidden text-xs text-muted-foreground md:block">
                    Scroll or drag on the models for projects
                    <br />
                    Scroll here for the rest of the page
                  </p>
                  <p className="text-xs text-muted-foreground md:hidden">
                    Swipe sideways for projects, up for more
                  </p>
                </div>
                <a href="#activity" className="pointer-events-auto mt-5 hidden items-center gap-2 text-xs text-muted-foreground hover:text-foreground md:flex">
                  <ArrowDown className="bounce h-4 w-4" /> coding activity
                </a>
              </motion.section>
            ) : (
              <motion.section
                key={project.title}
                {...rise}
                className="shade pointer-events-none absolute inset-x-0 bottom-0 z-20 px-5 pb-4 sm:px-10 sm:pb-6"
              >
                <div className="grid gap-x-10 gap-y-3 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.4fr)_auto] md:items-end">
                  <div className="hidden md:block">
                    <p className="text-xs" style={{ color: accents[focus!] }}>
                      {project.tag} · {architectures[focus!].kind}
                    </p>
                    <h2 className="serif mt-2 text-3xl leading-[1.02] lg:text-4xl">{project.title}</h2>
                    {project.metric && (
                      <p className="mt-3 flex items-baseline gap-3">
                        <span className="serif whitespace-nowrap text-4xl" style={{ color: accents[focus!] }}>
                          {project.metric.value}
                        </span>
                        <span className="text-xs text-muted-foreground">{project.metric.label}</span>
                      </p>
                    )}
                  </div>

                  <div className="pointer-events-auto min-w-0">
                    <p className="text-sm md:hidden">{project.title}</p>
                    <div className="mb-2 flex gap-1">
                      {steps.map((name, i) => (
                        <button
                          key={name}
                          onClick={() => setTour(i)}
                          aria-label={`Step ${i + 1}: ${name}`}
                          title={name}
                          className="h-4 flex-1 py-1.5"
                        >
                          <span
                            className="block h-1 rounded-full transition-colors"
                            style={{ background: i <= step ? accents[focus!] : "rgb(255 255 255 / 0.14)" }}
                          />
                        </button>
                      ))}
                    </div>
                    <div className="flex items-start gap-4">
                      <div className="min-h-[104px] flex-1">
                        <p className="serif text-2xl">
                          <span style={{ color: accents[focus!] }}>
                            {pad(step + 1)}/{pad(count)}
                          </span>{" "}
                          {steps[step]}
                        </p>
                        <p className="mt-1 text-[13px] leading-snug text-foreground/75">
                          {stageNotes[focus!][step]}
                        </p>
                      </div>
                      {shot && (
                        <button
                          onClick={() =>
                            setPinned({ project: 0, layer: step, node: 0, x: window.innerWidth - 40, y: 200 })
                          }
                          className="hidden w-40 shrink-0 lg:block"
                          aria-label="See this step's output"
                        >
                          <img src={shot.src} alt={shot.caption} className="h-24 w-full rounded-lg bg-white object-contain" />
                          <span className="mt-1 block text-[10px] text-muted-foreground">real output</span>
                        </button>
                      )}
                    </div>
                    <div className="mt-2 flex items-center gap-2">
                      <button onClick={() => setTour((step - 1 + count) % count)} className="round-btn" aria-label="Previous step">
                        <ArrowLeft className="h-4 w-4" />
                      </button>
                      <button onClick={() => setPlaying((p) => !p)} className="pill-btn">
                        {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                        {playing ? "Pause" : "Walk me through"}
                      </button>
                      <button onClick={() => setTour((step + 1) % count)} className="round-btn" aria-label="Next step">
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <div className="pointer-events-auto flex flex-wrap items-center gap-2 md:flex-col md:items-end">
                    <button onClick={goHome} className="round-btn" aria-label="All projects">
                      <LayoutGrid className="h-4 w-4" />
                    </button>
                    <button onClick={nextProject} className="pill-btn">
                      Next project <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                    {project.repo && (
                      <a href={project.repo} {...external} className="pill-btn solid">
                        Code <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    )}
                    <a href="#story" className="pill-btn solid">
                      See results <ArrowDown className="bounce h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              </motion.section>
            )}
          </AnimatePresence>

          {revealed && focus === null && spiral && (
            <>
              <div className="absolute right-3 top-1/2 z-20 flex -translate-y-1/2 flex-col sm:right-6">
                {projects.map((p, i) => (
                  <button
                    key={p.title}
                    onClick={() => browse(i)}
                    aria-label={p.title}
                    title={p.title}
                    className="p-1.5"
                  >
                    <span
                      className="block w-1.5 rounded-full transition-all duration-300"
                      style={{
                        height: i === current ? 22 : 6,
                        background: i === current ? accents[i] : "rgb(255 255 255 / 0.25)",
                      }}
                    />
                  </button>
                ))}
              </div>
              <dl className="absolute bottom-6 right-10 z-20 hidden divide-x divide-white/10 lg:flex">
                {stats.map(([value, decimals, label, suffix]) => (
                  <div key={label} className="px-4 last:pr-0">
                    <dd className="serif text-3xl">
                      <CountUp key={value} value={value} decimals={decimals} />
                      {suffix}
                    </dd>
                    <dt className="mt-0.5 text-[11px] text-muted-foreground">{label}</dt>
                  </div>
                ))}
              </dl>
            </>
          )}

          <AnimatePresence>
            {probe && focus !== null && probe.project === focus && (
              <Inspector
                key={`${probe.project}-${probe.layer}`}
                probe={probe}
                pinned={!!pinned}
                onClose={() => setPinned(null)}
              />
            )}
          </AnimatePresence>
      </div>

      {/* Inside a project, everything below is about that project only. */}
      {focus === 0 ? <DeblurStory /> : focus !== null && <ProjectStory key={focus} index={focus} />}

      {focus === null && <Activity data={activity} />}

      <footer className="border-t border-white/10 px-5 py-8 text-center text-sm text-muted-foreground">
        <a href={`mailto:${profile.email}`} className="hover:text-foreground">
          {profile.email}
        </a>
      </footer>

    </main>
  );
};

export default Index;

import { memo } from "react";
import { motion } from "framer-motion";
import { ArrowDown, FileText, Github, Linkedin, Mail } from "lucide-react";
import MathBackdrop from "./MathBackdrop";
import photo from "@/assets/my.jpg";
import { beyondCode, links, profile, skills } from "@/data/portfolio";

const external = { target: "_blank", rel: "noopener noreferrer" };

const rise = (delay: number) => ({
  initial: { opacity: 0, y: 36 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-60px" },
  transition: { delay, duration: 0.8, ease: [0.16, 1, 0.3, 1] },
});

const About = () => (
  <section id="about" className="relative overflow-hidden">
    <MathBackdrop layout="about" />
    <div className="relative mx-auto flex min-h-[100svh] max-w-6xl flex-col justify-center px-5 py-24 sm:px-10">
    <div className="grid items-center gap-10 md:grid-cols-[300px_1fr] md:gap-16">
      <motion.img
        {...rise(0)}
        src={photo}
        alt={profile.name}
        className="profile-glow mx-auto w-52 rounded-3xl object-cover md:w-full"
      />
      <div>
        <motion.p {...rise(0.05)} className="font-mono text-xs uppercase tracking-[0.3em] text-[#ff9d5c]">
          {profile.role}
        </motion.p>
        <motion.h2 {...rise(0.1)} className="serif mt-3 text-5xl leading-none sm:text-7xl">
          {profile.name}
        </motion.h2>
        <motion.p {...rise(0.15)} className="serif mt-5 text-2xl leading-snug">
          {profile.tagline}
        </motion.p>
        {profile.about.map((paragraph, i) => (
          <motion.p key={paragraph} {...rise(0.2 + i * 0.05)} className="mt-4 text-sm leading-relaxed text-muted-foreground">
            {paragraph}
          </motion.p>
        ))}
        <motion.div {...rise(0.3)} className="mt-6 flex flex-wrap gap-3">
          <a href={profile.resumeUrl} {...external} className="pill-btn solid">
            <FileText className="h-4 w-4" /> Résumé
          </a>
          <a href={`mailto:${profile.email}`} className="pill-btn">
            <Mail className="h-4 w-4" /> Email
          </a>
          <a href={links.github} {...external} className="pill-btn">
            <Github className="h-4 w-4" /> GitHub
          </a>
          <a href={links.linkedin} {...external} className="pill-btn">
            <Linkedin className="h-4 w-4" /> LinkedIn
          </a>
          <a href={links.leetcode} {...external} className="pill-btn">
            LeetCode
          </a>
          <a href={links.codeforces} {...external} className="pill-btn">
            Codeforces
          </a>
        </motion.div>
      </div>
    </div>

    <motion.dl {...rise(0.1)} className="mt-14 grid gap-x-10 gap-y-5 border-t border-white/10 pt-8 text-sm sm:grid-cols-2 lg:grid-cols-3">
      {skills.map(({ group, items }) => (
        <div key={group}>
          <dt className="text-xs text-muted-foreground">{group}</dt>
          <dd className="mt-1 leading-relaxed">{items.join(" · ")}</dd>
        </div>
      ))}
      <div>
        <dt className="text-xs text-muted-foreground">Beyond code</dt>
        <dd className="mt-1 leading-relaxed">{beyondCode.join(" · ")}</dd>
      </div>
    </motion.dl>

    <a href="#projects" className="mx-auto mt-12 flex flex-col items-center gap-2 text-xs text-muted-foreground hover:text-foreground">
      my projects
      <ArrowDown className="bounce h-4 w-4" />
    </a>
    </div>
  </section>
);

export default memo(About);

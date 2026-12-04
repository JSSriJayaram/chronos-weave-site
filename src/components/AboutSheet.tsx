import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import photo from "@/assets/my.jpg";
import {
  beyondCode,
  codeforcesHandle,
  links,
  profile,
  projects,
  skills,
  solved,
} from "@/data/portfolio";

const external = { target: "_blank", rel: "noopener noreferrer" };

const useCodeforcesRating = () => {
  const [rating, setRating] = useState<number | null>(null);
  useEffect(() => {
    fetch(`https://codeforces.com/api/user.info?handles=${codeforcesHandle}`)
      .then((res) => res.json())
      .then((data) => data.status === "OK" && setRating(data.result[0].rating ?? null))
      .catch(() => setRating(null));
  }, []);
  return rating;
};

// The reading view: a paper-like page that slides over the 3D space.
const AboutSheet = ({ onClose, onOpen }: { onClose: () => void; onOpen: (i: number) => void }) => {
  const rating = useCodeforcesRating();
  const profiles = [
    ["GitHub", links.github, "code and write-ups"],
    ["LeetCode", links.leetcode, `${solved.leetcode} problems solved`],
    [
      "Codeforces",
      links.codeforces,
      `${solved.codeforces} solved${rating ? ` · rated ${rating}` : ""}`,
    ],
    ["LinkedIn", links.linkedin, "let's connect"],
  ];

  return (
    <motion.div
      role="dialog"
      aria-label="About"
      className="sheet fixed inset-0 z-50 overflow-y-auto"
      initial={{ y: "100%" }}
      animate={{ y: 0 }}
      exit={{ y: "100%" }}
      transition={{ duration: 0.6, ease: [0.76, 0, 0.24, 1] }}
    >
      <div className="mx-auto max-w-5xl px-5 pb-20 pt-6 sm:px-10">
        <button onClick={onClose} className="hud-link sticky top-4 float-right">
          close ✕
        </button>

        <h2 className="serif clear-both pt-10 text-6xl leading-none sm:text-8xl">
          {profile.name}
        </h2>

        <div className="mt-10 grid gap-10 md:grid-cols-[1fr_240px]">
          <div className="serif space-y-5 text-2xl leading-snug sm:text-3xl">
            {profile.about.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          <img src={photo} alt={profile.name} className="w-48 grayscale md:w-full" />
        </div>

        <h3 className="sheet-heading">Find me</h3>
        {profiles.map(([name, href, detail]) => (
          <a key={name} href={href} {...external} className="sheet-row">
            <span className="serif text-4xl sm:text-5xl">{name}</span>
            <span>{detail} ↗</span>
          </a>
        ))}

        <h3 className="sheet-heading">Work</h3>
        {projects.map((project, i) => (
          <button key={project.title} onClick={() => onOpen(i)} className="sheet-row w-full">
            <span className="serif text-left text-2xl sm:text-3xl">{project.title}</span>
            <span className="text-right">{project.tag}</span>
          </button>
        ))}

        <h3 className="sheet-heading">Skills</h3>
        {skills.map(({ group, items }) => (
          <div key={group} className="sheet-row">
            <span>{group}</span>
            <span className="max-w-xl text-right">{items.join(" · ")}</span>
          </div>
        ))}

        <h3 className="sheet-heading">Beyond code</h3>
        {beyondCode.map((item) => (
          <p key={item} className="sheet-row">
            {item}
          </p>
        ))}

        <h3 className="sheet-heading">Contact</h3>
        <a
          href={`mailto:${profile.email}`}
          className="serif block break-all text-3xl underline sm:text-5xl"
        >
          {profile.email}
        </a>
        <p className="mt-4">
          <a href={`mailto:${profile.collegeEmail}`} className="underline">
            {profile.collegeEmail}
          </a>
        </p>
        <p className="mt-4">
          I'm open to AI/ML internships, full-time roles and research collaborations.
        </p>
      </div>
    </motion.div>
  );
};

export default AboutSheet;

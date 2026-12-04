import { useEffect, useState } from "react";
import snapshot from "./activity-snapshot.json";
import { codeforcesHandle } from "./portfolio";

// Live coding activity. GitHub and LeetCode block cross-site requests, so they
// go through the /proxy rewrites (vite.config.ts locally, vercel.json online).
// If a live request fails, the saved snapshot is shown instead.

export type Days = Record<string, number>; // "2026-03-14" -> count

export interface Activity {
  takenOn: string;
  github: { days: Days; live: boolean };
  leetcode: {
    days: Days;
    solved: number;
    easy: number;
    medium: number;
    hard: number;
    live: boolean;
  };
  codeforces: {
    days: Days;
    solved: number;
    rating: number;
    maxRating: number;
    history: number[];
    live: boolean;
  };
}

const iso = (seconds: number) => new Date(seconds * 1000).toISOString().slice(0, 10);

// GitHub and LeetCode hand out one period at a time, so each year is asked for.
const FIRST_YEAR = 2024;
const years = () =>
  Array.from({ length: new Date().getFullYear() - FIRST_YEAR + 1 }, (_, i) => FIRST_YEAR + i);

async function contributions(query: string) {
  const res = await fetch(`/proxy/github${query}`, {
    headers: { "X-Requested-With": "XMLHttpRequest" },
  });
  if (!res.ok) throw new Error("github");
  const page = new DOMParser().parseFromString(await res.text(), "text/html");
  const days: Days = {};
  page.querySelectorAll<HTMLElement>("[data-date][id]").forEach((cell) => {
    const tip = page.querySelector(`tool-tip[for="${cell.id}"]`)?.textContent ?? "";
    days[cell.dataset.date!] = parseInt(tip, 10) || 0; // "No contributions" -> 0
  });
  if (!Object.keys(days).length) throw new Error("github: no calendar");
  return days;
}

async function github() {
  const parts = await Promise.all([
    ...years().map((y) => contributions(`?from=${y}-01-01&to=${y}-12-31`)),
    contributions(""),
  ]);
  return { days: Object.assign({}, ...parts) as Days };
}

async function leetcodeUser(year: number | null) {
  const res = await fetch("/proxy/leetcode", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      query:
        "query($u:String!,$y:Int){matchedUser(username:$u){submitStatsGlobal{acSubmissionNum{difficulty count}} userCalendar(year:$y){submissionCalendar}}}",
      variables: { u: "JS_Sri_Jayaram", y: year },
    }),
  });
  if (!res.ok) throw new Error("leetcode");
  return (await res.json()).data.matchedUser;
}

async function leetcode() {
  const users = await Promise.all([...years(), null].map(leetcodeUser));
  const user = users[users.length - 1];
  const count = (difficulty: string): number =>
    user.submitStatsGlobal.acSubmissionNum.find(
      (x: { difficulty: string }) => x.difficulty === difficulty,
    ).count;
  const days: Days = {};
  users.forEach((u) =>
    Object.entries<number>(JSON.parse(u.userCalendar.submissionCalendar)).forEach(
      ([seconds, n]) => (days[iso(Number(seconds))] = n),
    ),
  );
  return {
    days,
    solved: count("All"),
    easy: count("Easy"),
    medium: count("Medium"),
    hard: count("Hard"),
  };
}

async function codeforces() {
  const get = async (method: string) => {
    const res = await fetch(`https://codeforces.com/api/${method}`);
    const data = await res.json();
    if (data.status !== "OK") throw new Error("codeforces");
    return data.result;
  };
  // One after another: Codeforces rate-limits parallel requests.
  const submissions = await get(`user.status?handle=${codeforcesHandle}`);
  const contests = await get(`user.rating?handle=${codeforcesHandle}`);
  const days: Days = {};
  const seen = new Set<string>();
  // Oldest first, so each problem counts on the day it was first solved.
  [...submissions].reverse().forEach((s) => {
    const id = `${s.problem.contestId}-${s.problem.index}`;
    if (s.verdict !== "OK" || seen.has(id)) return;
    seen.add(id);
    const day = iso(s.creationTimeSeconds);
    days[day] = (days[day] ?? 0) + 1;
  });
  const history: number[] = contests.map((c: { newRating: number }) => c.newRating);
  return {
    days,
    solved: seen.size,
    rating: history.at(-1) ?? 0,
    maxRating: Math.max(0, ...history),
    history,
  };
}

const saved: Activity = {
  takenOn: snapshot.takenOn,
  github: { ...snapshot.github, live: false } as Activity["github"],
  leetcode: { ...snapshot.leetcode, live: false } as Activity["leetcode"],
  codeforces: { ...snapshot.codeforces, live: false } as Activity["codeforces"],
};

export function useActivity() {
  const [activity, setActivity] = useState<Activity>(saved);
  useEffect(() => {
    const load = <K extends "github" | "leetcode" | "codeforces">(
      key: K,
      request: () => Promise<Omit<Activity[K], "live">>,
    ) =>
      request()
        .then((data) => setActivity((a) => ({ ...a, [key]: { ...data, live: true } })))
        .catch(() => undefined); // keep the snapshot
    load("github", github);
    load("leetcode", leetcode);
    load("codeforces", codeforces);
  }, []);
  return activity;
}

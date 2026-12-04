// Saves a copy of your coding activity, shown if a live request ever fails.
// Run: node scripts/snapshot.mjs
import { writeFileSync } from "node:fs";

const GITHUB = "JSSriJayaram";
const LEETCODE = "JS_Sri_Jayaram";
const CODEFORCES = "maranacoders";

const iso = (seconds) => new Date(seconds * 1000).toISOString().slice(0, 10);

// GitHub and LeetCode hand out one period at a time, so each year is asked for.
const years = [];
for (let y = 2024; y <= new Date().getFullYear(); y++) years.push(y);

const github = {};
for (const query of [...years.map((y) => `?from=${y}-01-01&to=${y}-12-31`), ""]) {
  const html = await (
    await fetch(`https://github.com/users/${GITHUB}/contributions${query}`, {
      headers: { "X-Requested-With": "XMLHttpRequest" },
    })
  ).text();
  const tips = Object.fromEntries(
    [...html.matchAll(/<tool-tip[^>]*\sfor="([^"]+)"[^>]*>([^<]*)/g)].map((m) => [m[1], m[2]]),
  );
  for (const m of html.matchAll(/data-date="([^"]+)" id="([^"]+)"/g)) {
    github[m[1]] = parseInt(tips[m[2]], 10) || 0;
  }
}

const leetcode = async (year) =>
  (
    await (
      await fetch("https://leetcode.com/graphql", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          query:
            "query($u:String!,$y:Int){matchedUser(username:$u){submitStatsGlobal{acSubmissionNum{difficulty count}} userCalendar(year:$y){submissionCalendar}}}",
          variables: { u: LEETCODE, y: year },
        }),
      })
    ).json()
  ).data.matchedUser;
const lcDays = {};
let user;
for (const year of [...years, null]) {
  user = await leetcode(year);
  for (const [s, n] of Object.entries(JSON.parse(user.userCalendar.submissionCalendar))) {
    lcDays[iso(+s)] = n;
  }
}
const count = (d) => user.submitStatsGlobal.acSubmissionNum.find((x) => x.difficulty === d).count;

const cf = async (method) =>
  (await (await fetch(`https://codeforces.com/api/${method}`)).json()).result;
const submissions = await cf(`user.status?handle=${CODEFORCES}`);
await new Promise((r) => setTimeout(r, 2100));
const contests = await cf(`user.rating?handle=${CODEFORCES}`);
const cfDays = {};
const seen = new Set();
for (const s of submissions.reverse()) {
  const id = `${s.problem.contestId}-${s.problem.index}`;
  if (s.verdict !== "OK" || seen.has(id)) continue;
  seen.add(id);
  const day = iso(s.creationTimeSeconds);
  cfDays[day] = (cfDays[day] ?? 0) + 1;
}
const history = contests.map((c) => c.newRating);

const snapshot = {
  takenOn: new Date().toISOString().slice(0, 10),
  github: { days: github },
  leetcode: {
    days: lcDays,
    solved: count("All"),
    easy: count("Easy"),
    medium: count("Medium"),
    hard: count("Hard"),
  },
  codeforces: {
    days: cfDays,
    solved: seen.size,
    rating: history.at(-1) ?? 0,
    maxRating: Math.max(0, ...history),
    history,
  },
};
if (!Object.keys(github).length) throw new Error("GitHub calendar not found");
writeFileSync(new URL("../src/data/activity-snapshot.json", import.meta.url), JSON.stringify(snapshot));

const total = (days) => Object.values(days).reduce((a, b) => a + b, 0);
console.log({
  githubDays: Object.keys(github).length,
  githubContributions: total(github),
  leetcodeSolved: snapshot.leetcode.solved,
  codeforcesSolved: seen.size,
  codeforcesRating: snapshot.codeforces.rating,
  contests: history.length,
});

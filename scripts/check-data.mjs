/*
  Check script: prints the key numbers from src/data/posts.json so we can
  confirm the BRIEF.md patterns are really in the data before building charts.
  Run: npm run check

  Every rate is an aggregate: total engagements divided by total reach for
  the group. That stops a tiny post with a lucky 20% rate from counting as
  much as a post seen by 50,000 people.
*/
import { readFileSync } from "node:fs";

const posts = JSON.parse(readFileSync("src/data/posts.json", "utf8"));

// ---------- Helpers ----------
const sum = (list, f) => list.reduce((s, p) => s + f(p), 0);
const eng = (p) => p.likes + p.comments + p.shares + p.saves;
const er = (list) => sum(list, eng) / sum(list, (p) => p.reach);
const ssr = (list) => sum(list, (p) => p.saves + p.shares) / sum(list, (p) => p.reach);
const nfr = (list) => sum(list, (p) => p.non_follower_reach) / sum(list, (p) => p.reach);
const avg = (list, f) => sum(list, f) / list.length;
const median = (xs) => {
  const s = [...xs].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
};
const groupBy = (list, f) =>
  list.reduce((g, p) => {
    (g[f(p)] ||= []).push(p);
    return g;
  }, {});

const pct = (x, d = 1) => `${(x * 100).toFixed(d)}%`;
const num = (x) => Math.round(x).toLocaleString("en-US");
const pad = (s, n) => String(s).padEnd(n);
const lpad = (s, n) => String(s).padStart(n);
const title = (t) => console.log(`\n=== ${t} ===`);

const MONTH_NAMES = { "06": "Jun", "07": "Jul", "08": "Aug", "09": "Sep", "10": "Oct", "11": "Nov" };
const monthOf = (p) => p.date.slice(5, 7);
const byMonth = groupBy(posts, monthOf);
const months = Object.keys(byMonth).sort();

// Outliers: reach more than 5x the median reach of the same format
const medianReach = Object.fromEntries(
  Object.entries(groupBy(posts, (p) => p.format)).map(([f, list]) => [f, median(list.map((p) => p.reach))])
);
const isOutlier = (p) => p.reach > 5 * medianReach[p.format];
const outliers = posts.filter(isOutlier);
const clean = posts.filter((p) => !isOutlier(p));

// ---------- Report ----------
console.log(`Teduh (fictional brand), simulated data: ${posts.length} posts, ${posts[0].date} to ${posts.at(-1).date}`);

title("Posts per month");
for (const m of months) console.log(`${MONTH_NAMES[m]}  ${byMonth[m].length}`);

title("Q1. Pillars: ER (all and without viral outliers), save + share rate, reach per post");
const byPillar = groupBy(posts, (p) => p.pillar);
Object.entries(byPillar)
  .sort((a, b) => er(b[1].filter((p) => !isOutlier(p))) - er(a[1].filter((p) => !isOutlier(p))))
  .forEach(([pillar, list]) =>
    console.log(
      `${pad(pillar, 17)} ER all ${lpad(pct(er(list), 2), 6)}   ER clean ${lpad(pct(er(list.filter((p) => !isOutlier(p))), 2), 6)}   save+share ${lpad(pct(ssr(list), 2), 6)}   reach/post ${lpad(num(avg(list, (p) => p.reach)), 7)}   n=${list.length}`
    )
  );

title("Q2. Formats: reach per post, saves per post, save rate, ER");
const byFormat = groupBy(posts, (p) => p.format);
Object.entries(byFormat)
  .sort((a, b) => avg(b[1], (p) => p.reach) - avg(a[1], (p) => p.reach))
  .forEach(([format, list]) =>
    console.log(
      `${pad(format, 13)} reach/post ${lpad(num(avg(list, (p) => p.reach)), 7)}   median ${lpad(num(medianReach[format]), 6)}   saves/post ${lpad(num(avg(list, (p) => p.saves)), 4)}   save rate ${lpad(pct(sum(list, (p) => p.saves) / sum(list, (p) => p.reach), 2), 6)}   ER ${lpad(pct(er(list), 2), 6)}   n=${list.length}`
    )
  );

title("Platforms: non-follower reach %");
for (const [platform, list] of Object.entries(groupBy(posts, (p) => p.platform)))
  console.log(`${pad(platform, 10)} non-follower ${pct(nfr(list))}   ER ${pct(er(list), 2)}   n=${list.length}`);

title("Q4. Content mix per month: Product & Promo share, static vs video");
for (const m of months) {
  const list = byMonth[m];
  const promo = list.filter((p) => p.pillar === "Product & Promo").length / list.length;
  const stat = list.filter((p) => p.format === "Static").length / list.length;
  const video = list.filter((p) => p.format === "Reels" || p.format === "TikTok video").length / list.length;
  console.log(`${MONTH_NAMES[m]}  promo ${lpad(pct(promo, 0), 4)}   static ${lpad(pct(stat, 0), 4)}   video ${lpad(pct(video, 0), 4)}`);
}

title("Q4. Monthly trend (all posts vs without viral outliers)");
console.log("       ER all   ER clean   reach/post all   reach/post clean   followers gained");
for (const m of months) {
  const list = byMonth[m];
  const c = list.filter((p) => !isOutlier(p));
  console.log(
    `${MONTH_NAMES[m]}   ${lpad(pct(er(list), 2), 6)}    ${lpad(pct(er(c), 2), 6)}    ${lpad(num(avg(list, (p) => p.reach)), 12)}    ${lpad(num(avg(c, (p) => p.reach)), 14)}    ${lpad(num(sum(list, (p) => p.followers_gained)), 14)}`
  );
}
const first = byMonth[months[0]];
const last = byMonth[months.at(-1)];
const change = (a, b) => `${((b / a - 1) * 100).toFixed(1)}%`;
console.log(`\nJun to Nov change, ER (all posts):    ${change(er(first), er(last))}`);
console.log(`Jun to Nov change, ER (clean):        ${change(er(first.filter((p) => !isOutlier(p))), er(last.filter((p) => !isOutlier(p))))}`);
console.log(`Jun to Nov change, reach per post:    ${change(avg(first, (p) => p.reach), avg(last, (p) => p.reach))}`);
console.log(`Jun to Nov change, followers gained:  ${change(sum(first, (p) => p.followers_gained), sum(last, (p) => p.followers_gained))}`);

// What would Nov ER be if the pillar mix had stayed at June's shares?
const juneMix = Object.fromEntries(
  Object.entries(groupBy(first, (p) => p.pillar)).map(([k, l]) => [k, l.length / first.length])
);
const novByPillar = groupBy(last.filter((p) => !isOutlier(p)), (p) => p.pillar);
const novAtJuneMix = Object.entries(juneMix).reduce((s, [k, share]) => s + share * er(novByPillar[k]), 0);
console.log(`Nov ER if the pillar mix had stayed at June's shares: ${pct(novAtJuneMix, 2)} (vs June clean ${pct(er(first.filter((p) => !isOutlier(p))), 2)})`);

title(`Viral outliers (reach > 5x the format median): ${outliers.length}`);
for (const p of outliers)
  console.log(`${p.post_id}  ${p.date}  ${pad(p.pillar, 14)} ${pad(p.format, 13)} reach ${num(p.reach)}  ER ${pct(eng(p) / p.reach, 2)}`);

title("Q3. Posting time: ER by day x 2-hour window (clean posts, n >= 4)");
const DAY_ORDER = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const bin = (h) => Math.floor((h - 7) / 2) * 2 + 7; // 7, 9, 11, ... 21
const cells = Object.entries(groupBy(clean, (p) => `${p.day_of_week}|${bin(p.hour)}`))
  .map(([k, list]) => {
    const [day, start] = k.split("|");
    return { day, start: Number(start), er: er(list), n: list.length };
  })
  .filter((c) => c.n >= 4)
  .sort((a, b) => b.er - a.er);
const label = (c) => `${pad(c.day, 9)} ${lpad(c.start, 2)}:00 to ${lpad(c.start + 2, 2)}:00`;
console.log("Best 6:");
cells.slice(0, 6).forEach((c) => console.log(`  ${label(c)}   ER ${pct(c.er, 2)}   n=${c.n}`));
console.log("Worst 6:");
cells.slice(-6).forEach((c) => console.log(`  ${label(c)}   ER ${pct(c.er, 2)}   n=${c.n}`));

const windowGroup = (p) => {
  const weekday = !["Saturday", "Sunday"].includes(p.day_of_week);
  if (weekday && p.hour >= 19 && p.hour < 21) return "Weekday 19:00 to 21:00";
  if (p.day_of_week === "Sunday" && p.hour >= 9 && p.hour < 11) return "Sunday 09:00 to 11:00";
  if (weekday && p.hour >= 7 && p.hour < 11) return "Weekday mornings 07:00 to 11:00";
  return "Everything else";
};
console.log("\nBy window:");
for (const [w, list] of Object.entries(groupBy(clean, windowGroup)))
  console.log(`  ${pad(w, 32)} ER ${pct(er(list), 2)}   n=${list.length}`);
console.log(`\nCells with fewer than 4 posts (greyed out on the heatmap): ${56 - cells.length} of 56`);

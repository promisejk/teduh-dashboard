/*
  KPI math. Every function takes a list of posts and returns one number.
  Rates are aggregates: total engagements divided by total reach for the
  whole list, so big posts count more than tiny ones. This is the same
  math as scripts/check-data.mjs, so the numbers on screen match the check.
*/
import ALL_POSTS from "../data/posts.json";
import { MONTHS } from "../config.js";

export { ALL_POSTS };

const sum = (list, f) => list.reduce((s, p) => s + f(p), 0);
const ratio = (a, b) => (b ? a / b : null);

export const engagements = (p) => p.likes + p.comments + p.shares + p.saves;

export const engagementRate = (list) => ratio(sum(list, engagements), sum(list, (p) => p.reach));
export const saveShareRate = (list) => ratio(sum(list, (p) => p.saves + p.shares), sum(list, (p) => p.reach));
export const reachPerPost = (list) => ratio(sum(list, (p) => p.reach), list.length);
export const savesPerPost = (list) => ratio(sum(list, (p) => p.saves), list.length);
export const nonFollowerPct = (list) => ratio(sum(list, (p) => p.non_follower_reach), sum(list, (p) => p.reach));
export const followersGained = (list) => (list.length ? sum(list, (p) => p.followers_gained) : null);

export const monthKey = (p) => p.date.slice(0, 7);

export function groupBy(list, f) {
  const groups = {};
  for (const p of list) (groups[f(p)] ||= []).push(p);
  return groups;
}

export const isWeekday = (p) => p.day_of_week !== "Saturday" && p.day_of_week !== "Sunday";

/*
  Viral outliers: posts whose reach is more than 5 times the median reach of
  their format. Worked out once on the full dataset, same rule as the check.
*/
function median(xs) {
  const s = [...xs].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
}
const formatMedian = Object.fromEntries(
  Object.entries(groupBy(ALL_POSTS, (p) => p.format)).map(([f, list]) => [f, median(list.map((p) => p.reach))])
);
export const VIRAL_IDS = new Set(ALL_POSTS.filter((p) => p.reach > 5 * formatMedian[p.format]).map((p) => p.post_id));
export const isViral = (p) => VIRAL_IDS.has(p.post_id);
export const CLEAN_POSTS = ALL_POSTS.filter((p) => !isViral(p));

/*
  The five KPIs. "kind" decides how the change is shown:
  rates change in percentage points, counts change in percent.
*/
export const KPIS = [
  {
    id: "er",
    label: "Engagement rate",
    fn: engagementRate,
    kind: "rate",
    definition: "Likes, comments, shares and saves divided by reach",
  },
  {
    id: "reach",
    label: "Reach per post",
    fn: reachPerPost,
    kind: "count",
    definition: "Average unique accounts reached per post",
  },
  {
    id: "ssr",
    label: "Save + share rate",
    fn: saveShareRate,
    kind: "rate",
    definition: "Saves and shares divided by reach",
  },
  {
    id: "nfr",
    label: "Non-follower reach",
    fn: nonFollowerPct,
    kind: "rate",
    definition: "Share of reach from people who don't follow the brand",
  },
  {
    id: "followers",
    label: "Followers gained",
    fn: followersGained,
    kind: "count",
    definition: "Net new followers in the month",
  },
];

/*
  KPI cards compare the last month of the selected range with its first
  month (decided in planning). Returns null for the change when only one
  month is selected or a month has no posts.
*/
export function kpiFirstLast(posts, fn, fromKey, toKey) {
  const byMonth = groupBy(posts, monthKey);
  const first = byMonth[fromKey] ? fn(byMonth[fromKey]) : null;
  const last = byMonth[toKey] ? fn(byMonth[toKey]) : null;
  return { first, last, comparable: fromKey !== toKey && first != null && last != null };
}

export const monthLabel = (key) => MONTHS.find((m) => m.key === key)?.label ?? key;
export const monthsInRange = (fromKey, toKey) => MONTHS.filter((m) => m.key >= fromKey && m.key <= toKey);

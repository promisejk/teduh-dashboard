/*
  Insight numbers. Every number used in a sentence on the dashboard is
  calculated here from the full dataset (never the filtered view), so the
  text always matches the data, even if the data is regenerated.
  Viral outliers are left out unless a line says otherwise, so three
  lucky posts can't bend the story.
*/
import {
  ALL_POSTS,
  CLEAN_POSTS,
  VIRAL_IDS,
  engagementRate,
  saveShareRate,
  reachPerPost,
  savesPerPost,
  nonFollowerPct,
  followersGained,
  groupBy,
  monthKey,
  isWeekday,
} from "./metrics.js";
import { MONTHS, PILLARS, PROPOSED_MIX } from "../config.js";

const first = MONTHS[0].key;
const last = MONTHS.at(-1).key;
const byMonthClean = groupBy(CLEAN_POSTS, monthKey);
const byMonthAll = groupBy(ALL_POSTS, monthKey);
const byPillar = groupBy(CLEAN_POSTS, (p) => p.pillar);
const byFormat = groupBy(CLEAN_POSTS, (p) => p.format);
const byPlatform = groupBy(CLEAN_POSTS, (p) => p.platform);

const share = (list, test) => list.filter(test).length / list.length;
const isPromo = (p) => p.pillar === "Product & Promo";
const isVideo = (p) => p.format === "Reels" || p.format === "TikTok video";

// Trend
const erFirst = engagementRate(byMonthClean[first]);
const erLast = engagementRate(byMonthClean[last]);
const firstMix = Object.fromEntries(
  PILLARS.map(({ id }) => [id, share(byMonthClean[first], (p) => p.pillar === id)])
);
const lastByPillar = groupBy(byMonthClean[last], (p) => p.pillar);
const erLastAtFirstMix = PILLARS.reduce((s, { id }) => s + firstMix[id] * engagementRate(lastByPillar[id]), 0);

// Months where viral posts lift the all-posts line
const viralMonths = MONTHS.filter((m) => byMonthAll[m.key].some((p) => VIRAL_IDS.has(p.post_id))).map((m) => m.label);

// Pillars
const pillarStats = PILLARS.map(({ id }) => ({
  id,
  er: engagementRate(byPillar[id]),
  ssr: saveShareRate(byPillar[id]),
}));
const others = pillarStats.filter((p) => p.id !== "Product & Promo");
const promo = pillarStats.find((p) => p.id === "Product & Promo");
const ssrSorted = [...pillarStats].sort((a, b) => b.ssr - a.ssr);

// Posting windows
const windows = {
  evening: CLEAN_POSTS.filter((p) => isWeekday(p) && p.hour >= 19 && p.hour < 21),
  sunday: CLEAN_POSTS.filter((p) => p.day_of_week === "Sunday" && p.hour >= 9 && p.hour < 11),
  morning: CLEAN_POSTS.filter((p) => isWeekday(p) && p.hour >= 7 && p.hour < 11),
};

// Proposed mix: each pillar's 6-month engagement rate weighted by its new share
const proposedER = PILLARS.reduce((s, { id }) => s + PROPOSED_MIX[id] * engagementRate(byPillar[id]), 0);

export const INSIGHTS = {
  firstLabel: MONTHS[0].label,
  lastLabel: MONTHS.at(-1).label,
  erFirst,
  erLast,
  erChange: erLast / erFirst - 1,
  erLastAtFirstMix,
  reachChange: reachPerPost(byMonthAll[last]) / reachPerPost(byMonthAll[first]) - 1,
  followersChange: followersGained(byMonthAll[last]) / followersGained(byMonthAll[first]) - 1,
  promoShareFirst: share(byMonthAll[first], isPromo),
  promoShareLast: share(byMonthAll[last], isPromo),
  staticShareFirst: share(byMonthAll[first], (p) => p.format === "Static"),
  staticShareLast: share(byMonthAll[last], (p) => p.format === "Static"),
  videoShareFirst: share(byMonthAll[first], isVideo),
  videoShareLast: share(byMonthAll[last], isVideo),
  viralCount: VIRAL_IDS.size,
  viralMonths,

  promoER: promo.er,
  otherMinER: Math.min(...others.map((p) => p.er)),
  otherMaxER: Math.max(...others.map((p) => p.er)),
  topSsr: ssrSorted.slice(0, 2),
  promoSsr: promo.ssr,

  reach: Object.fromEntries(Object.entries(byFormat).map(([f, l]) => [f, reachPerPost(l)])),
  saves: Object.fromEntries(Object.entries(byFormat).map(([f, l]) => [f, savesPerPost(l)])),
  formatER: Object.fromEntries(Object.entries(byFormat).map(([f, l]) => [f, engagementRate(l)])),
  nfrTikTok: nonFollowerPct(byPlatform.TikTok),
  nfrInstagram: nonFollowerPct(byPlatform.Instagram),

  eveningER: engagementRate(windows.evening),
  sundayER: engagementRate(windows.sunday),
  morningER: engagementRate(windows.morning),
  morningShare: windows.morning.length / CLEAN_POSTS.length,

  proposedER,
  totalPosts: ALL_POSTS.length,
};

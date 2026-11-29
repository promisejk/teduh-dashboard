/*
  Simulated data generator for the Teduh dashboard.
  Run: npm run data
  Writes src/data/posts.json.

  Teduh is a fictional brand and every number here is simulated.
  The random generator uses a fixed seed, so every run produces
  exactly the same posts. Change SEED to get a different (but equally
  patterned) dataset.

  The patterns from BRIEF.md are built in through the multipliers below.
  Each one has random noise around it so the data looks real, not drawn.
*/
import { writeFileSync, mkdirSync } from "node:fs";

const SEED = Number(process.env.SEED) || 30;

// ---------- Seeded random helpers ----------

// mulberry32: a tiny random number generator that always gives the same
// sequence for the same seed. Math.random() can't do that.
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = mulberry32(SEED);

const between = (min, max) => min + rand() * (max - min);
const intBetween = (min, max) => Math.floor(between(min, max + 1));

// Normal (bell curve) noise, mean 0 and standard deviation 1
function gaussian() {
  const u = 1 - rand();
  const v = rand();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}
// Log-normal noise: always positive, and a few values land far above the
// average. Reach on social media behaves like this.
const logNoise = (sigma) => Math.exp(gaussian() * sigma - (sigma * sigma) / 2);

// Pick one key from { key: weight } in proportion to its weight
function pickWeighted(weights) {
  const total = Object.values(weights).reduce((s, w) => s + w, 0);
  let r = rand() * total;
  for (const [key, w] of Object.entries(weights)) {
    r -= w;
    if (r <= 0) return key;
  }
  return Object.keys(weights).at(-1);
}

const pick = (list) => list[Math.floor(rand() * list.length)];

// Turn shares into an exact, shuffled list of labels. Example: 60 posts with
// { A: 0.2, B: 0.8 } gives exactly 12 A and 48 B in random order. This mimics
// a planned content calendar instead of pure luck.
function deck(weights, count) {
  const total = Object.values(weights).reduce((s, w) => s + w, 0);
  const entries = Object.entries(weights).map(([k, w]) => [k, (w / total) * count]);
  const cards = [];
  for (const [k, exact] of entries) for (let i = 0; i < Math.floor(exact); i++) cards.push(k);
  // Hand out the leftover slots to the largest remainders
  entries
    .sort((a, b) => (b[1] % 1) - (a[1] % 1))
    .slice(0, count - cards.length)
    .forEach(([k]) => cards.push(k));
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return cards;
}
const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));

// ---------- The patterns ----------

const MONTHS = [
  { year: 2026, month: 6 },
  { year: 2026, month: 7 },
  { year: 2026, month: 8 },
  { year: 2026, month: 9 },
  { year: 2026, month: 10 },
  { year: 2026, month: 11 },
];

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

// Product & Promo share climbs from about 20% in June to about 45% in November.
// The other four pillars share what is left.
function pillarWeights(m) {
  const promo = 0.2 + 0.05 * m;
  const rest = (1 - promo) / 4;
  return {
    "Product & Promo": promo,
    "Behind the Brew": rest,
    "Daily Moments": rest,
    Community: rest,
    "Tips & Pairings": rest,
  };
}

// Instagram's share of posts grows a little over time (TikTok shrinks), and
// inside Instagram, Static grows while Reels shrinks. Together: less video.
function platformWeights(m) {
  const ig = 0.5 + 0.024 * m;
  return { Instagram: ig, TikTok: 1 - ig };
}
function instagramFormatWeights(m) {
  return {
    Reels: 0.45 - 0.04 * m,
    Carousel: 0.3,
    Static: 0.25 + 0.04 * m,
  };
}

// Average reach per post by format, before noise
const BASE_REACH = { Reels: 14000, "TikTok video": 17000, Carousel: 8000, Static: 4500 };

// Engagement rate by pillar, before format and time effects
const BASE_ER = {
  "Product & Promo": 0.021,
  "Behind the Brew": 0.054,
  "Daily Moments": 0.05,
  Community: 0.051,
  "Tips & Pairings": 0.055,
};
const FORMAT_ER = { Reels: 1.0, Carousel: 1.12, Static: 0.72, "TikTok video": 1.05 };

// How engagement splits into likes, comments, shares and saves
const SPLIT = { likes: 0.8, comments: 0.07, shares: 0.06, saves: 0.07 };
// Pillars people save and share more (valuable content) or less (ads)
const PILLAR_SAVE_SHARE = {
  "Product & Promo": { shares: 0.6, saves: 0.5 },
  "Behind the Brew": { shares: 1.7, saves: 1.9 },
  "Daily Moments": { shares: 1.1, saves: 0.8 },
  Community: { shares: 1.2, saves: 0.8 },
  "Tips & Pairings": { shares: 1.6, saves: 2.1 },
};
const FORMAT_SAVES = { Reels: 1.0, Carousel: 3.6, Static: 0.9, "TikTok video": 0.8 };

// Share of reach that comes from people who don't follow Teduh
const NON_FOLLOWER = { Reels: 0.42, Carousel: 0.2, Static: 0.12, "TikTok video": 0.68 };

// Posting time effect. Weekdays 19:00 to 21:00 and Sunday 09:00 to 11:00
// are the best windows; weekday mornings are the worst.
function timeFactor(day, hour) {
  const weekday = day !== "Saturday" && day !== "Sunday";
  if (weekday && hour >= 19 && hour < 21) return 1.3;
  if (day === "Sunday" && hour >= 9 && hour < 11) return 1.3;
  if (weekday && hour >= 7 && hour < 11) return 0.72;
  return 1.0;
}

// When the team actually posts. Out of habit they post a lot in weekday
// mornings (the worst slot) and only sometimes in the evening. On Sundays
// they often post mid morning.
function hourWeights(day) {
  const w = {};
  for (let h = 7; h <= 22; h++) {
    if (h <= 10) w[h] = 1.5;
    else if (h >= 19 && h <= 21) w[h] = 1.2;
    else if (h === 22) w[h] = 0.5;
    else w[h] = 1;
  }
  if (day === "Sunday") {
    w[9] = 4;
    w[10] = 4;
  }
  return w;
}

const TOPICS = {
  "Product & Promo": [
    "New lychee flavor launch",
    "Payday flash sale",
    "Buy 2 get 1 at convenience stores",
    "Marketplace 11.11 campaign",
    "Free shipping weekend",
    "Limited edition bottle",
  ],
  "Behind the Brew": [
    "Where our tea leaves grow",
    "From leaf to bottle in 60 seconds",
    "Why we use less sugar",
    "Meet the tea master",
    "Cold brew vs hot brew",
  ],
  "Daily Moments": [
    "Thesis night survival kit",
    "Commute playlist and a cold tea",
    "Sore break at the office",
    "Rainy afternoon mood",
    "Study date essentials",
  ],
  Community: [
    "Your best Teduh moment repost",
    "Weekend giveaway",
    "Campus ambassador takeover",
    "Fan art feature",
    "Collab with a local illustrator",
  ],
  "Tips & Pairings": [
    "Three snacks that go with jasmine tea",
    "Iced tea mocktail recipe",
    "Fun fact: tea and caffeine",
    "Pairing tea with pisang goreng",
    "How to make a tea float",
  ],
};

// Viral outliers: three Daily Moments posts that blew up.
// [month index, day of month, reach multiplier]
const VIRAL = [
  [1, 17, 14],
  [3, 9, 11],
  [4, 24, 16],
];

// ---------- Build the posts ----------

function makePost({ m, dayOfMonth, platform, format, pillar, viralBoost = 1 }) {
  const { year, month } = MONTHS[m];
  const date = new Date(Date.UTC(year, month - 1, dayOfMonth));
  const day = DAYS[(date.getUTCDay() + 6) % 7];
  const hour = Number(pickWeighted(hourWeights(day)));
  const tf = timeFactor(day, hour);

  const reach = Math.round(
    BASE_REACH[format] * (1 + (tf - 1) * 0.5) * clamp(logNoise(0.45), 0.35, 3) * viralBoost
  );
  const er = clamp(
    BASE_ER[pillar] * FORMAT_ER[format] * tf * logNoise(0.22) * (viralBoost > 1 ? 1.35 : 1),
    0.004,
    0.2
  );
  const engagements = reach * er;

  const w = {
    likes: SPLIT.likes,
    comments: SPLIT.comments,
    shares: SPLIT.shares * PILLAR_SAVE_SHARE[pillar].shares,
    saves: SPLIT.saves * PILLAR_SAVE_SHARE[pillar].saves * FORMAT_SAVES[format],
  };
  const wTotal = w.likes + w.comments + w.shares + w.saves;
  const part = (k) => Math.round(((engagements * w[k]) / wTotal) * between(0.85, 1.15));

  const isVideo = format === "Reels" || format === "TikTok video";
  const nonFollowerShare = clamp(
    NON_FOLLOWER[format] + gaussian() * 0.06 + (viralBoost > 1 ? 0.2 : 0),
    0.03,
    0.95
  );
  const nonFollowerReach = Math.round(reach * nonFollowerShare);

  return {
    date: date.toISOString().slice(0, 10),
    day_of_week: day,
    hour,
    platform,
    format,
    pillar,
    caption_topic: pick(TOPICS[pillar]),
    reach,
    impressions: Math.round(reach * between(1.15, 1.6)),
    likes: part("likes"),
    comments: part("comments"),
    shares: part("shares"),
    saves: part("saves"),
    video_views: isVideo ? Math.round(reach * between(1.1, 1.5)) : null,
    avg_watch_time_sec: isVideo
      ? Math.round(between(format === "TikTok video" ? 6 : 5, format === "TikTok video" ? 13 : 10) * 10) / 10
      : null,
    non_follower_reach: nonFollowerReach,
    followers_gained: Math.max(0, Math.round(nonFollowerReach * 0.004 * (er / 0.05) * logNoise(0.3))),
  };
}

const posts = [];

MONTHS.forEach(({ year, month }, m) => {
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const count = intBetween(57, 63);
  const ig = platformWeights(m).Instagram;
  const formatShares = Object.fromEntries(
    Object.entries(instagramFormatWeights(m)).map(([f, w]) => [f, w * ig])
  );
  formatShares["TikTok video"] = 1 - ig;
  const formats = deck(formatShares, count);
  const pillars = deck(pillarWeights(m), count);
  for (let i = 0; i < count; i++) {
    const format = formats[i];
    const platform = format === "TikTok video" ? "TikTok" : "Instagram";
    posts.push(makePost({ m, dayOfMonth: intBetween(1, daysInMonth), platform, format, pillar: pillars[i] }));
  }
});

for (const [m, dayOfMonth, boost] of VIRAL) {
  const platform = rand() < 0.5 ? "Instagram" : "TikTok";
  const format = platform === "TikTok" ? "TikTok video" : "Reels";
  posts.push(makePost({ m, dayOfMonth, platform, format, pillar: "Daily Moments", viralBoost: boost }));
}

posts.sort((a, b) => a.date.localeCompare(b.date) || a.hour - b.hour);
posts.forEach((p, i) => {
  p.post_id = `TD-${String(i + 1).padStart(4, "0")}`;
});

// Put post_id first so the JSON reads nicely
const ordered = posts.map(({ post_id, ...rest }) => ({ post_id, ...rest }));

mkdirSync("src/data", { recursive: true });
writeFileSync("src/data/posts.json", JSON.stringify(ordered, null, 2) + "\n");
console.log(`Wrote ${ordered.length} simulated posts to src/data/posts.json (seed ${SEED})`);

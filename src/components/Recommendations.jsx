import { motion } from "motion/react";
import { INSIGHTS as I } from "../lib/insights.js";
import { PILLARS, PROPOSED_MIX } from "../config.js";
import { pct } from "../lib/format.js";
import { ALL_POSTS, monthKey } from "../lib/metrics.js";
import { MONTHS } from "../config.js";

/*
  Q5. Three moves for next quarter, each with the number that backs it,
  and the current vs proposed content mix as two 100% bars.
  Always based on all posts, so filters don't change it.
*/
const lastMonth = ALL_POSTS.filter((p) => monthKey(p) === MONTHS.at(-1).key);
const currentMix = Object.fromEntries(
  PILLARS.map(({ id }) => [id, lastMonth.filter((p) => p.pillar === id).length / lastMonth.length])
);

const [topA, topB] = I.topSsr;

const MOVES = [
  {
    n: "01",
    title: `Cut Product & Promo from ${pct(I.promoShareLast, 0)} to ${pct(PROPOSED_MIX["Product & Promo"], 0)} of posts`,
    why: `It earns a ${pct(I.promoER, 1)} engagement rate. Every other pillar earns ${pct(I.otherMinER, 1)} or more.`,
  },
  {
    n: "02",
    title: `Give the freed slots to ${topA.id} and ${topB.id}, as carousels and Reels`,
    why: `They lead on save + share rate (${pct(topA.ssr, 2)} and ${pct(topB.ssr, 2)}). Carousels get the most saves (${Math.round(
      I.saves.Carousel
    )} per post) and a Reel reaches about ${Math.round(I.reach.Reels / I.reach.Static)}x as many people as a static post.`,
  },
  {
    n: "03",
    title: "Move weekday morning posts to 19:00 to 21:00, and use Sunday 09:00 to 11:00",
    why: `${pct(I.morningShare, 0)} of posts go out on weekday mornings at ${pct(I.morningER, 1)}. Weekday evenings get ${pct(
      I.eveningER,
      1
    )} and Sunday mornings ${pct(I.sundayER, 1)}.`,
  },
];

export default function Recommendations() {
  return (
    <motion.section
      id="recommendations"
      className="rounded-tile bg-white p-6 shadow-soft sm:p-8"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
    >
      <p className="text-xs font-semibold uppercase tracking-wider text-blue">Q5 · Where should effort move next quarter?</p>
      <h2 className="mt-2 max-w-3xl text-2xl font-bold tracking-tight text-ink sm:text-[1.7rem] sm:leading-tight">
        Rebalance the mix and engagement should return to about {pct(I.proposedER, 1)}, the June level
      </h2>
      <p className="mt-2 max-w-3xl text-[15px] leading-relaxed text-body">
        Estimate: each pillar's 6-month engagement rate, weighted by the proposed share of posts. November was{" "}
        {pct(I.erLast, 1)}.<span className="ml-1 text-xs text-grey-1">· Across all posts</span>
      </p>

      <ol className="mt-8 grid gap-6 md:grid-cols-3">
        {MOVES.map((m) => (
          <li key={m.n} className="border-t-2 border-blue pt-4">
            <p className="text-sm font-bold text-blue tabular-nums">{m.n}</p>
            <p className="mt-1 text-lg font-bold leading-snug tracking-tight text-ink">{m.title}</p>
            <p className="mt-2 text-sm leading-relaxed text-body">{m.why}</p>
          </li>
        ))}
      </ol>

      <div className="mt-10">
        <p className="text-sm font-semibold text-ink">Content mix, share of posts</p>
        <MixBar label={`Now (${MONTHS.at(-1).long})`} mix={currentMix} />
        <MixBar label="Proposed (Q1 2027)" mix={PROPOSED_MIX} />
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-body">
          {PILLARS.map((p) => (
            <span key={p.id} className="flex items-center gap-1.5">
              <span className="inline-block h-2.5 w-2.5 rounded-sm" style={{ background: p.color }} />
              {p.id}
            </span>
          ))}
        </div>
      </div>
    </motion.section>
  );
}

function MixBar({ label, mix }) {
  return (
    <div className="mt-3 grid items-center gap-2 sm:grid-cols-[160px_1fr]">
      <p className="text-sm text-body">{label}</p>
      <div className="flex h-9 overflow-hidden rounded-lg">
        {PILLARS.map((p) => (
          <div
            key={p.id}
            className="flex items-center justify-center text-[11px] font-semibold tabular-nums"
            style={{
              width: `${mix[p.id] * 100}%`,
              background: p.color,
              color: p.id === "Product & Promo" || p.id === "Behind the Brew" ? "#fff" : "#1d1d1f",
            }}
            title={`${p.id}: ${pct(mix[p.id], 0)}`}
          >
            {mix[p.id] >= 0.08 ? pct(mix[p.id], 0) : ""}
          </div>
        ))}
      </div>
    </div>
  );
}

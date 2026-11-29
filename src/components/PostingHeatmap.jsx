import { useState } from "react";
import { motion } from "motion/react";
import { COLORS } from "../config.js";
import { engagementRate, groupBy } from "../lib/metrics.js";
import { filterPosts } from "../lib/filter.js";
import { pct } from "../lib/format.js";
import { Empty } from "./PillarChart.jsx";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const STARTS = [7, 9, 11, 13, 15, 17, 19, 21]; // 2-hour windows, 07:00 to 23:00
const MIN_POSTS = 4;

const bin = (h) => Math.floor((h - 7) / 2) * 2 + 7;
const hh = (h) => `${String(h).padStart(2, "0")}:00`;

/*
  Q3. Built by hand with a CSS grid instead of a chart library: 7 days by
  8 two-hour windows, colored from very light blue (low engagement) to
  royal blue (high). Squares with fewer than 4 posts are greyed out,
  because a rate from 2 or 3 posts is mostly luck.
*/
export default function PostingHeatmap({ filters }) {
  const [hover, setHover] = useState(null);
  const posts = filterPosts(filters);
  const cells = groupBy(posts, (p) => `${p.day_of_week}|${bin(p.hour)}`);

  const stats = {};
  for (const day of DAYS)
    for (const start of STARTS) {
      const list = cells[`${day}|${start}`] ?? [];
      stats[`${day}|${start}`] = { day, start, n: list.length, er: list.length >= MIN_POSTS ? engagementRate(list) : null };
    }
  const values = Object.values(stats).map((s) => s.er).filter((x) => x != null);
  if (!posts.length) return <Empty />;

  const min = Math.min(...values);
  const max = Math.max(...values);
  const step = (er) => (max === min ? 3 : Math.min(5, Math.floor(((er - min) / (max - min)) * 6)));

  return (
    <div>
      <div className="overflow-x-auto pb-2">
        <div className="min-w-[560px]">
          <div className="grid grid-cols-[88px_repeat(8,1fr)] gap-1.5">
            <div />
            {STARTS.map((s) => (
              <div key={s} className="pb-1 text-center text-[11px] text-body">
                {hh(s)}
              </div>
            ))}
            {DAYS.map((day) => (
              <Row key={day} day={day} stats={stats} step={step} hover={hover} setHover={setHover} />
            ))}
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-body">
        <span className="flex items-center gap-2">
          Lower
          <span className="flex gap-0.5">
            {COLORS.heat.map((c) => (
              <span key={c} className="inline-block h-3 w-6 rounded-sm" style={{ background: c }} />
            ))}
          </span>
          Higher engagement rate
        </span>
        <span className="flex items-center gap-2">
          <span className="inline-block h-3 w-6 rounded-sm border border-dashed border-grey-3 bg-white" />
          Fewer than {MIN_POSTS} posts
        </span>
        <span className="min-h-4 font-medium text-ink" aria-live="polite">
          {hover
            ? `${hover.day} ${hh(hover.start)} to ${hh(hover.start + 2)}: ${
                hover.er != null ? `${pct(hover.er, 2)} engagement rate, ${hover.n} posts` : `${hover.n} posts, too few to judge`
              }`
            : "Hover a square for details"}
        </span>
      </div>
    </div>
  );
}

function Row({ day, stats, step, hover, setHover }) {
  return (
    <>
      <div className="flex items-center text-xs font-medium text-ink">{day}</div>
      {STARTS.map((start) => {
        const s = stats[`${day}|${start}`];
        const level = s.er != null ? step(s.er) : null;
        const active = hover && hover.day === day && hover.start === start;
        return (
          <motion.div
            key={start}
            tabIndex={0}
            role="img"
            aria-label={`${day} ${hh(start)}: ${s.er != null ? `${pct(s.er, 2)} engagement rate` : "too few posts"}, ${s.n} posts`}
            onMouseEnter={() => setHover(s)}
            onMouseLeave={() => setHover(null)}
            onFocus={() => setHover(s)}
            onBlur={() => setHover(null)}
            animate={{ backgroundColor: level != null ? COLORS.heat[level] : "#ffffff" }}
            transition={{ duration: 0.4 }}
            className={`flex h-11 items-center justify-center rounded-md text-[11px] font-semibold tabular-nums outline-none transition-shadow ${
              level == null ? "border border-dashed border-grey-3 text-grey-2" : level >= 4 ? "text-white" : "text-ink/70"
            } ${active ? "ring-2 ring-ink ring-offset-1" : ""}`}
          >
            {s.er != null ? pct(s.er, 1) : ""}
          </motion.div>
        );
      })}
    </>
  );
}

import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import ChartTooltip from "./ChartTooltip.jsx";
import { COLORS, PILLARS } from "../config.js";
import { engagementRate, reachPerPost, groupBy, monthKey, monthsInRange, isViral } from "../lib/metrics.js";
import { filterPosts } from "../lib/filter.js";
import { pct, int, compact } from "../lib/format.js";

const axis = { fontSize: 12, fill: COLORS.body };

/*
  Q4 trend. Two lines per chart: solid blue leaves out the viral posts,
  dashed grey includes them. The gap between the two lines is the
  "few lucky posts" effect from the brief.
*/
export function TrendCharts({ filters, animate }) {
  const posts = filterPosts(filters, { skip: ["viral"] });
  const byMonth = groupBy(posts, monthKey);
  const data = monthsInRange(filters.from, filters.to).map((m) => {
    const all = byMonth[m.key] ?? [];
    const clean = all.filter((p) => !isViral(p));
    return {
      month: m.label,
      erClean: engagementRate(clean),
      erAll: engagementRate(all),
      reachClean: reachPerPost(clean),
      reachAll: reachPerPost(all),
      viral: all.length - clean.length,
    };
  });

  const tooltip = (key) => (
    <Tooltip
      cursor={{ stroke: COLORS.line }}
      content={
        <ChartTooltip
          rows={(payload) => {
            const d = payload[0].payload;
            const f = key === "er" ? (x) => pct(x, 2) : int;
            const items = [{ label: "Without viral posts", value: f(d[`${key}Clean`]), color: COLORS.blue }];
            if (d.viral) items.push({ label: `All posts (${d.viral} viral)`, value: f(d[`${key}All`]), color: COLORS.grey2 });
            return { items };
          }}
        />
      }
    />
  );

  const lines = (key) => [
    <Line
      key="all"
      dataKey={`${key}All`}
      stroke={COLORS.grey2}
      strokeWidth={2}
      strokeDasharray="5 5"
      dot={false}
      isAnimationActive={animate}
      animationDuration={500}
    />,
    <Line
      key="clean"
      dataKey={`${key}Clean`}
      stroke={COLORS.blue}
      strokeWidth={3}
      dot={{ r: 3.5, fill: COLORS.blue, strokeWidth: 0 }}
      activeDot={{ r: 5 }}
      isAnimationActive={animate}
      animationDuration={500}
    />,
  ];

  return (
    <div>
      <div className="mb-3 flex flex-wrap gap-x-6 gap-y-1 text-xs text-body">
        <span className="flex items-center gap-2">
          <span className="inline-block h-[3px] w-5 rounded bg-blue" /> Without viral posts
        </span>
        <span className="flex items-center gap-2">
          <span className="inline-block w-5 border-t-2 border-dashed border-grey-2" /> All posts
        </span>
      </div>
      <div className="grid gap-8 lg:grid-cols-2">
        <div>
          <p className="mb-2 text-sm font-semibold text-ink">Engagement rate</p>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={data} margin={{ top: 8, right: 12, left: -8, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke={COLORS.line} />
              <XAxis dataKey="month" tick={axis} tickLine={false} axisLine={false} interval={0} />
              <YAxis tick={axis} tickLine={false} axisLine={false} tickFormatter={(v) => pct(v, 0)} domain={[0, "auto"]} width={48} />
              {tooltip("er")}
              {lines("er")}
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div>
          <p className="mb-2 text-sm font-semibold text-ink">Reach per post</p>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={data} margin={{ top: 8, right: 12, left: -8, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke={COLORS.line} />
              <XAxis dataKey="month" tick={axis} tickLine={false} axisLine={false} interval={0} />
              <YAxis tick={axis} tickLine={false} axisLine={false} tickFormatter={compact} domain={[0, "auto"]} width={48} />
              {tooltip("reach")}
              {lines("reach")}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

/*
  Content mix underneath the trend: each bar is one month, split by pillar
  into shares that add up to 100%. Product & Promo sits at the bottom in
  the accent color so its growth is the first thing you see.
  This chart ignores the pillar filter, since it compares pillars.
*/
export function MixChart({ filters, animate }) {
  const posts = filterPosts(filters, { skip: ["pillar", "viral"] });
  const byMonth = groupBy(posts, monthKey);
  const data = monthsInRange(filters.from, filters.to).map((m) => {
    const list = byMonth[m.key] ?? [];
    const row = { month: m.label, n: list.length };
    for (const { id } of PILLARS) row[id] = list.length ? list.filter((p) => p.pillar === id).length / list.length : 0;
    return row;
  });

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-sm font-semibold text-ink">Content mix: share of posts per pillar</p>
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-body">
          {PILLARS.map((p) => (
            <span key={p.id} className="flex items-center gap-1.5">
              <span className="inline-block h-2.5 w-2.5 rounded-sm" style={{ background: p.color }} />
              {p.id}
            </span>
          ))}
        </div>
      </div>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={data} margin={{ top: 4, right: 12, left: -8, bottom: 0 }} barCategoryGap="22%">
          <CartesianGrid vertical={false} stroke={COLORS.line} />
          <XAxis dataKey="month" tick={axis} tickLine={false} axisLine={false} interval={0} />
          <YAxis tick={axis} tickLine={false} axisLine={false} tickFormatter={(v) => pct(v, 0)} domain={[0, 1]} ticks={[0, 0.25, 0.5, 0.75, 1]} width={48} />
          <Tooltip
            cursor={{ fill: COLORS.mist }}
            content={
              <ChartTooltip
                rows={(payload) => ({
                  title: `${payload[0].payload.month} · ${payload[0].payload.n} posts`,
                  items: [...payload].reverse().map((p) => ({ label: p.dataKey, value: pct(p.value, 0), color: p.color })),
                })}
              />
            }
          />
          {PILLARS.map((p, i) => (
            <Bar
              key={p.id}
              dataKey={p.id}
              stackId="mix"
              fill={p.color}
              radius={i === PILLARS.length - 1 ? [6, 6, 0, 0] : 0}
              isAnimationActive={animate}
              animationDuration={500}
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

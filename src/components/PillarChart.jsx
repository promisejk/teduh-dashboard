import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell, LabelList } from "recharts";
import ChartTooltip from "./ChartTooltip.jsx";
import { COLORS, PILLARS } from "../config.js";
import { engagementRate, saveShareRate, reachPerPost, groupBy } from "../lib/metrics.js";
import { filterPosts } from "../lib/filter.js";
import { pct, int } from "../lib/format.js";

const axis = { fontSize: 12, fill: COLORS.body, width: 124 };

/*
  Q1. Two horizontal bar charts side by side, one per metric, each sorted
  best to worst. Colors carry meaning: the accent marks Product & Promo,
  blue marks the top two in that metric, grey is everything else.
  This chart ignores the pillar filter, since it compares pillars.
*/
export default function PillarChart({ filters, animate }) {
  const posts = filterPosts(filters, { skip: ["pillar"] });
  const byPillar = groupBy(posts, (p) => p.pillar);
  const rows = PILLARS.filter(({ id }) => byPillar[id]?.length).map(({ id }) => ({
    pillar: id,
    er: engagementRate(byPillar[id]),
    ssr: saveShareRate(byPillar[id]),
    reach: reachPerPost(byPillar[id]),
    n: byPillar[id].length,
  }));

  if (!rows.length) return <Empty />;

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <PillarBars rows={rows} metric="er" title="Engagement rate" animate={animate} />
      <PillarBars rows={rows} metric="ssr" title="Save + share rate" animate={animate} />
    </div>
  );
}

function PillarBars({ rows, metric, title, animate }) {
  const sorted = [...rows].sort((a, b) => b[metric] - a[metric]);
  const top = new Set(sorted.filter((r) => r.pillar !== "Product & Promo").slice(0, 2).map((r) => r.pillar));
  const colorFor = (r) => (r.pillar === "Product & Promo" ? COLORS.alert : top.has(r.pillar) ? COLORS.blue : COLORS.grey3);

  return (
    <div>
      <p className="mb-2 text-sm font-semibold text-ink">{title}</p>
      <ResponsiveContainer width="100%" height={sorted.length * 44 + 10}>
        <BarChart data={sorted} layout="vertical" margin={{ top: 0, right: 56, left: 0, bottom: 0 }} barCategoryGap="25%">
          <XAxis type="number" hide domain={[0, "dataMax"]} />
          <YAxis type="category" dataKey="pillar" tick={axis} tickLine={false} axisLine={false} width={124} />
          <Tooltip
            cursor={{ fill: COLORS.mist }}
            content={
              <ChartTooltip
                rows={(payload) => {
                  const d = payload[0].payload;
                  return {
                    title: d.pillar,
                    items: [
                      { label: "Engagement rate", value: pct(d.er, 2) },
                      { label: "Save + share rate", value: pct(d.ssr, 2) },
                      { label: "Reach per post", value: int(d.reach) },
                      { label: "Posts", value: d.n },
                    ],
                  };
                }}
              />
            }
          />
          <Bar dataKey={metric} radius={[0, 6, 6, 0]} isAnimationActive={animate} animationDuration={500}>
            {sorted.map((r) => (
              <Cell key={r.pillar} fill={colorFor(r)} />
            ))}
            <LabelList
              dataKey={metric}
              position="right"
              formatter={(v) => pct(v, metric === "er" ? 1 : 2)}
              style={{ fontSize: 12, fontWeight: 600, fill: COLORS.ink }}
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function Empty() {
  return <p className="py-10 text-center text-sm text-body">No posts match these filters. Try widening them.</p>;
}

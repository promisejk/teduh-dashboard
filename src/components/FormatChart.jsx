import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell, LabelList } from "recharts";
import ChartTooltip from "./ChartTooltip.jsx";
import { Empty } from "./PillarChart.jsx";
import { COLORS, FORMATS, PLATFORMS } from "../config.js";
import { engagementRate, reachPerPost, savesPerPost, groupBy } from "../lib/metrics.js";
import { filterPosts } from "../lib/filter.js";
import { pct, int, compact } from "../lib/format.js";

const axis = { fontSize: 12, fill: COLORS.body };
const platformColor = Object.fromEntries(PLATFORMS.map((p) => [p.id, p.color]));

const METRICS = [
  { key: "reach", title: "Reach per post", label: compact },
  { key: "er", title: "Engagement rate", label: (v) => pct(v, 1) },
  { key: "saves", title: "Saves per post", label: (v) => int(v) },
];

/*
  Q2. Each format lives on one platform (Reels, Carousel and Static on
  Instagram, video on TikTok), so a format by platform heatmap would be
  half empty. Instead: three small bar charts, one per metric, with each
  bar colored by its platform. This chart ignores the format filter.
*/
export default function FormatChart({ filters, animate }) {
  const posts = filterPosts(filters, { skip: ["format"] });
  const byFormat = groupBy(posts, (p) => p.format);
  const rows = FORMATS.filter((f) => byFormat[f.id]?.length).map((f) => ({
    format: f.id,
    platform: f.platform,
    reach: reachPerPost(byFormat[f.id]),
    er: engagementRate(byFormat[f.id]),
    saves: savesPerPost(byFormat[f.id]),
    n: byFormat[f.id].length,
  }));

  if (!rows.length) return <Empty />;

  return (
    <div>
      <div className="mb-3 flex gap-5 text-xs text-body">
        {PLATFORMS.map((p) => (
          <span key={p.id} className="flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-sm" style={{ background: p.color }} />
            {p.id}
          </span>
        ))}
      </div>
      <div className="grid gap-8 md:grid-cols-3">
        {METRICS.map((m) => (
          <div key={m.key}>
            <p className="mb-2 text-sm font-semibold text-ink">{m.title}</p>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={rows} margin={{ top: 22, right: 4, left: 4, bottom: 0 }} barCategoryGap="22%">
                <XAxis
                  dataKey="format"
                  tick={axis}
                  tickLine={false}
                  axisLine={{ stroke: COLORS.line }}
                  interval={0}
                  tickFormatter={(v) => (v === "TikTok video" ? "TikTok" : v)}
                />
                <YAxis hide domain={[0, "dataMax"]} />
                <Tooltip
                  cursor={{ fill: COLORS.mist }}
                  content={
                    <ChartTooltip
                      rows={(payload) => {
                        const d = payload[0].payload;
                        return {
                          title: `${d.format} · ${d.platform}`,
                          items: [
                            { label: "Reach per post", value: int(d.reach) },
                            { label: "Engagement rate", value: pct(d.er, 2) },
                            { label: "Saves per post", value: int(d.saves) },
                            { label: "Posts", value: d.n },
                          ],
                        };
                      }}
                    />
                  }
                />
                <Bar dataKey={m.key} radius={[6, 6, 0, 0]} isAnimationActive={animate} animationDuration={500}>
                  {rows.map((r) => (
                    <Cell key={r.format} fill={platformColor[r.platform]} />
                  ))}
                  <LabelList
                    dataKey={m.key}
                    position="top"
                    formatter={m.label}
                    style={{ fontSize: 12, fontWeight: 600, fill: COLORS.ink }}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        ))}
      </div>
    </div>
  );
}

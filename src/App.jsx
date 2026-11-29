import { useState } from "react";
import { MotionConfig, useReducedMotion } from "motion/react";
import { BRAND, HONESTY_LABEL } from "./config.js";
import { KPIS, kpiFirstLast, monthLabel, VIRAL_IDS } from "./lib/metrics.js";
import { DEFAULT_FILTERS, filterPosts, isFiltered } from "./lib/filter.js";
import { INSIGHTS as I } from "./lib/insights.js";
import { pct, int } from "./lib/format.js";
import FilterBar from "./components/FilterBar.jsx";
import KpiCard from "./components/KpiCard.jsx";
import ChartCard from "./components/ChartCard.jsx";
import { TrendCharts, MixChart } from "./components/TrendCharts.jsx";
import PillarChart from "./components/PillarChart.jsx";
import FormatChart from "./components/FormatChart.jsx";
import PostingHeatmap from "./components/PostingHeatmap.jsx";
import Recommendations from "./components/Recommendations.jsx";

/*
  Layout A: one story, top to bottom.
  Problem (header and KPIs), is the decline real (trend), why (pillars,
  formats, timing), what to do (recommendations).
  App owns the filters in state and hands them to every chart.
*/
export default function App() {
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const animate = !useReducedMotion();
  const filtered = isFiltered(filters);

  const kpiPosts = filterPosts(filters);
  const decline = pct(-I.erChange, 0);

  return (
    <MotionConfig reducedMotion="user">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <header className="pb-10 pt-12 sm:pt-16">
          <p className="inline-flex rounded-full bg-blue/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-blue">
            {HONESTY_LABEL}
          </p>
          <h1 className="mt-5 max-w-4xl text-4xl font-bold leading-[1.08] tracking-tight text-ink sm:text-[3.4rem]">
            {BRAND}'s engagement fell {decline} in six months. Promo posts crowding the feed explain almost all of it.
          </h1>
          <p className="mt-5 max-w-3xl text-lg leading-relaxed text-body">
            {BRAND} is a fictional Indonesian ready-to-drink tea brand that posts about 60 times a month on Instagram and
            TikTok. From {I.firstLabel} to {I.lastLabel} 2026 its engagement rate dropped from {pct(I.erFirst, 2)} to{" "}
            {pct(I.erLast, 2)}. This dashboard finds the cause and where next quarter's content budget should go.
          </p>

          <dl className="mt-8 grid gap-4 sm:grid-cols-3">
            <Answer
              value={`${pct(I.promoShareFirst, 0)} → ${pct(I.promoShareLast, 0)}`}
              label={`Product & Promo's share of posts, ${I.firstLabel} to ${I.lastLabel}`}
            />
            <Answer
              value={pct(I.erLastAtFirstMix, 2)}
              label={`${I.lastLabel} engagement rate if the pillar mix had stayed at ${I.firstLabel}'s (actual: ${pct(I.erLast, 2)})`}
            />
            <Answer value={pct(I.proposedER, 2)} label="Estimated engagement rate with the proposed Q1 2027 mix" />
          </dl>
        </header>

        <FilterBar filters={filters} setFilters={setFilters} viralCount={VIRAL_IDS.size} />

        <section aria-label="Key numbers" className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">
          {KPIS.map((kpi) => (
            <div key={kpi.id} className={kpi.id === "followers" ? "col-span-2 lg:col-span-1" : ""}>
              <KpiCard
                kpi={kpi}
                {...kpiFirstLast(kpiPosts, kpi.fn, filters.from, filters.to)}
                fromLabel={monthLabel(filters.from)}
                toLabel={monthLabel(filters.to)}
              />
            </div>
          ))}
        </section>

        <main className="mt-6 flex flex-col gap-6 pb-6">
          <ChartCard
            id="trend"
            question="Q4 · Is the decline real?"
            title={`Yes. Engagement fell ${decline} because the mix shifted toward promo, while ${I.viralCount} viral posts made some months look fine.`}
            insight={`Product & Promo went from ${pct(I.promoShareFirst, 0)} to ${pct(I.promoShareLast, 0)} of posts. With ${I.firstLabel}'s mix, ${I.lastLabel} would score ${pct(I.erLastAtFirstMix, 2)}, close to ${I.firstLabel}'s ${pct(I.erFirst, 2)}. Reach per post also fell ${pct(-I.reachChange, 0)} as static posts replaced video.`}
            filtered={filtered}
            note={`Viral posts: reach more than 5x the median for their format. They land in ${I.viralMonths.join(", ")}. The mix chart ignores the pillar filter.`}
          >
            <TrendCharts filters={filters} animate={animate} />
            <div className="mt-8 border-t border-line pt-6">
              <MixChart filters={filters} animate={animate} />
            </div>
          </ChartCard>

          <ChartCard
            id="pillars"
            question="Q1 · Which pillars drive engagement and reach?"
            title={`Every other pillar engages at least ${(I.otherMinER / I.promoER).toFixed(1)}x better than Product & Promo`}
            insight={`${I.topSsr[0].id} and ${I.topSsr[1].id} lead on save + share rate (${pct(I.topSsr[0].ssr, 2)} and ${pct(
              I.topSsr[1].ssr,
              2
            )}), the signal that people found a post worth keeping or sending. Product & Promo: ${pct(I.promoSsr, 2)}.`}
            filtered={filtered}
            note="Ignores the pillar filter, since it compares pillars. Hover a bar for reach and post count."
          >
            <PillarChart filters={filters} animate={animate} />
          </ChartCard>

          <ChartCard
            id="formats"
            question="Q2 · Which formats work best on each platform?"
            title="Video wins reach, carousels win saves, and static posts come last on all three"
            insight={`TikTok gets ${pct(I.nfrTikTok, 0)} of its reach from non-followers, against ${pct(
              I.nfrInstagram,
              0
            )} on Instagram. A static post reaches ${int(I.reach.Static)} people on average, a Reel ${int(I.reach.Reels)}.`}
            filtered={filtered}
            note="Each format lives on one platform, so bars are colored by platform. Ignores the format filter."
          >
            <FormatChart filters={filters} animate={animate} />
          </ChartCard>

          <ChartCard
            id="timing"
            question="Q3 · When is the best time to post?"
            title="Weekday evenings and Sunday mornings work best, and weekday mornings work worst"
            insight={`Weekdays 19:00 to 21:00 average ${pct(I.eveningER, 1)} and Sundays 09:00 to 11:00 ${pct(
              I.sundayER,
              1
            )}. Weekday mornings average ${pct(I.morningER, 1)}, yet ${pct(I.morningShare, 0)} of posts go out then.`}
            filtered={filtered}
            note="Engagement rate per day and 2-hour window, Jakarta time."
          >
            <PostingHeatmap filters={filters} />
          </ChartCard>

          <Recommendations />
        </main>

        <footer className="flex flex-col gap-2 border-t border-line py-10 text-sm text-body sm:flex-row sm:justify-between">
          <p>
            <span className="font-semibold text-ink">{HONESTY_LABEL}.</span> {BRAND} is not a real company. All{" "}
            {int(I.totalPosts)} posts were generated by a script with a fixed seed.
          </p>
          <p>A portfolio case study by Darrel Jabbar Kolopaking, built with Claude Code.</p>
        </footer>
      </div>
    </MotionConfig>
  );
}

function Answer({ value, label }) {
  return (
    <div className="rounded-tile bg-white p-5 shadow-soft">
      <dt className="sr-only">{label}</dt>
      <dd className="text-3xl font-bold tracking-tight text-blue tabular-nums">{value}</dd>
      <dd className="mt-1 text-sm leading-snug text-body">{label}</dd>
    </div>
  );
}

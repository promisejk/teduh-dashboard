import CountUp from "./CountUp.jsx";
import { pct, int } from "../lib/format.js";

/*
  One KPI tile in the portfolio's navy gradient. Props (the inputs a
  component receives) decide what it shows, so the same card is reused
  for all five KPIs.
*/
export default function KpiCard({ kpi, first, last, comparable, fromLabel, toLabel }) {
  const isRate = kpi.kind === "rate";
  const format = isRate ? (x) => pct(x, kpi.id === "nfr" ? 0 : 2) : int;

  let change = null;
  if (comparable) {
    if (isRate) {
      const pts = (last - first) * 100;
      change = `${pts >= 0 ? "+" : "−"}${Math.abs(pts).toFixed(2)} pts`;
    } else {
      const rel = (last / first - 1) * 100;
      change = `${rel >= 0 ? "+" : "−"}${Math.abs(rel).toFixed(0)}%`;
    }
  }
  const down = comparable && last < first;

  return (
    <div
      className="relative rounded-tile bg-gradient-to-b from-navy-top via-navy-mid to-navy-bottom p-5 text-white shadow-lift"
      title={kpi.definition}
    >
      <p className="text-sm text-white/70">{kpi.label}</p>
      <p className="mt-1 text-3xl font-bold tracking-tight lg:text-[2rem]">
        <CountUp value={last} format={format} />
      </p>
      <p className="mt-2 text-xs text-white/70">
        {comparable ? (
          <>
            <span className={`font-semibold ${down ? "text-[#ffb08a]" : "text-white"}`}>{change}</span> in {toLabel} vs{" "}
            {fromLabel} ({format(first)})
          </>
        ) : (
          <>{toLabel} only. Pick two or more months to see the change.</>
        )}
      </p>
    </div>
  );
}

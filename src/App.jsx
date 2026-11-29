import { BRAND, HONESTY_LABEL } from "./config.js";

/*
  Step a preview only. This page proves the tokens work: brand name,
  one sample KPI tile, and a swatch row. It gets replaced in step d.
*/

const swatches = [
  ["blue", "bg-blue"],
  ["navy-mid", "bg-navy-mid"],
  ["ink", "bg-ink"],
  ["body", "bg-body"],
  ["grey-1", "bg-grey-1"],
  ["grey-2", "bg-grey-2"],
  ["grey-3", "bg-grey-3"],
  ["grey-4", "bg-grey-4"],
  ["alert", "bg-alert"],
];

const heat = ["bg-heat-0", "bg-heat-1", "bg-heat-2", "bg-heat-3", "bg-heat-4", "bg-heat-5"];

export default function App() {
  return (
    <main className="mx-auto max-w-5xl px-6 py-16">
      <p className="text-sm font-semibold uppercase tracking-wide text-blue">{HONESTY_LABEL}</p>
      <h1 className="mt-2 text-5xl font-bold tracking-tight">{BRAND} social media performance</h1>
      <p className="mt-3 max-w-2xl text-lg text-body">
        Token check for step a. Real content arrives in later steps.
      </p>

      {/* Sample KPI tile using the portfolio's navy gradient */}
      <div className="mt-10 w-64 rounded-tile bg-gradient-to-b from-navy-top via-navy-mid to-navy-bottom p-6 text-white shadow-lift">
        <p className="text-sm text-white/70">Engagement rate</p>
        <p className="mt-1 text-4xl font-bold tracking-tight">4.1%</p>
        <p className="mt-1 text-sm text-white/70">Sample value, not real</p>
      </div>

      <section className="mt-10 rounded-tile bg-white p-6 shadow-soft">
        <h2 className="text-lg font-semibold">Colors</h2>
        <div className="mt-4 flex flex-wrap gap-4">
          {swatches.map(([name, cls]) => (
            <div key={name} className="text-center text-xs text-body">
              <div className={`h-12 w-12 rounded-lg ${cls}`} />
              <p className="mt-1">{name}</p>
            </div>
          ))}
        </div>
        <h2 className="mt-8 text-lg font-semibold">Heatmap scale</h2>
        <div className="mt-4 flex gap-1">
          {heat.map((cls) => (
            <div key={cls} className={`h-10 w-16 rounded ${cls}`} />
          ))}
        </div>
      </section>
    </main>
  );
}

import { FORMATS, MONTHS, PILLARS } from "../config.js";
import { DEFAULT_FILTERS, isFiltered } from "../lib/filter.js";

/*
  The filter bar. It doesn't store anything itself: App owns the filters
  (that's "state", values React remembers and redraws the page for) and
  passes them down with a function to change them.
*/
export default function FilterBar({ filters, setFilters, viralCount }) {
  const set = (patch) => setFilters((f) => ({ ...f, ...patch }));

  // Format options follow the platform: TikTok only has TikTok video
  const formatOptions = FORMATS.filter((f) => filters.platform === "All" || f.platform === filters.platform);

  const setPlatform = (platform) => {
    const stillValid = filters.format === "All" || FORMATS.find((f) => f.id === filters.format)?.platform === platform;
    set({ platform, format: platform === "All" || stillValid ? filters.format : "All" });
  };

  const changed = isFiltered(filters) || filters.includeViral !== DEFAULT_FILTERS.includeViral;

  return (
    <div className="sticky top-0 z-20 -mx-4 border-b border-line bg-mist/85 px-4 py-3 backdrop-blur-md sm:-mx-6 sm:px-6">
      <div className="flex flex-wrap items-end gap-x-4 gap-y-3">
        <Field label="From">
          <Select
            value={filters.from}
            onChange={(v) => set({ from: v, to: v > filters.to ? v : filters.to })}
            options={MONTHS.map((m) => [m.key, m.long])}
          />
        </Field>
        <Field label="To">
          <Select
            value={filters.to}
            onChange={(v) => set({ to: v, from: v < filters.from ? v : filters.from })}
            options={MONTHS.map((m) => [m.key, m.long])}
          />
        </Field>
        <Field label="Platform">
          <div className="flex rounded-full bg-white p-0.5 shadow-soft">
            {["All", "Instagram", "TikTok"].map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPlatform(p)}
                aria-pressed={filters.platform === p}
                className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${
                  filters.platform === p ? "bg-blue text-white" : "text-body hover:text-ink"
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </Field>
        <Field label="Format">
          <Select
            value={filters.format}
            onChange={(v) => set({ format: v })}
            options={[["All", "All formats"], ...formatOptions.map((f) => [f.id, f.id])]}
          />
        </Field>
        <Field label="Pillar">
          <Select
            value={filters.pillar}
            onChange={(v) => set({ pillar: v })}
            options={[["All", "All pillars"], ...PILLARS.map((p) => [p.id, p.id])]}
          />
        </Field>
        <label className="flex cursor-pointer items-center gap-2 pb-2 text-sm text-body">
          <input
            type="checkbox"
            checked={filters.includeViral}
            onChange={(e) => set({ includeViral: e.target.checked })}
            className="h-4 w-4 accent-[#3f64a9]"
          />
          Include {viralCount} viral posts
        </label>
        {changed && (
          <button
            type="button"
            onClick={() => setFilters(DEFAULT_FILTERS)}
            className="pb-2 text-sm font-semibold text-blue hover:underline"
          >
            Reset
          </button>
        )}
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-[11px] font-semibold uppercase tracking-wider text-grey-1">{label}</span>
      {children}
    </div>
  );
}

function Select({ value, onChange, options }) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="h-9 rounded-full border-0 bg-white pl-3.5 pr-8 text-sm font-medium text-ink shadow-soft outline-none focus-visible:ring-2 focus-visible:ring-blue"
    >
      {options.map(([v, l]) => (
        <option key={v} value={v}>
          {l}
        </option>
      ))}
    </select>
  );
}

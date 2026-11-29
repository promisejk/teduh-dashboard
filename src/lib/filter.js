/*
  Filter logic. The filter bar keeps one "filters" object in state; every
  chart calls filterPosts() with it. Some charts skip one filter on purpose:
  the pillar chart compares all pillars, so it ignores the pillar filter.
  Pass that filter name in `skip` to leave it out.
*/
import { ALL_POSTS, isViral, monthKey } from "./metrics.js";

export const DEFAULT_FILTERS = {
  from: "2026-06",
  to: "2026-11",
  platform: "All",
  format: "All",
  pillar: "All",
  includeViral: false,
};

export function filterPosts(filters, { skip = [], posts = ALL_POSTS } = {}) {
  return posts.filter((p) => {
    const m = monthKey(p);
    if (m < filters.from || m > filters.to) return false;
    if (!skip.includes("platform") && filters.platform !== "All" && p.platform !== filters.platform) return false;
    if (!skip.includes("format") && filters.format !== "All" && p.format !== filters.format) return false;
    if (!skip.includes("pillar") && filters.pillar !== "All" && p.pillar !== filters.pillar) return false;
    if (!skip.includes("viral") && !filters.includeViral && isViral(p)) return false;
    return true;
  });
}

// True when anything other than the viral toggle differs from the default view
export const isFiltered = (f) =>
  f.from !== DEFAULT_FILTERS.from ||
  f.to !== DEFAULT_FILTERS.to ||
  f.platform !== "All" ||
  f.format !== "All" ||
  f.pillar !== "All";

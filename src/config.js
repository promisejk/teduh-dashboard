/*
  One place for names, labels and colors used across the dashboard.
  Change the brand name here and it changes everywhere.

  The hex values repeat the tokens in index.css. Charts draw with SVG,
  and SVG attributes can't reliably read CSS variables, so the charts
  take colors from here. Keep both files in sync.
*/
export const BRAND = "Teduh";
export const HONESTY_LABEL = "Fictional brand · Simulated data";

export const COLORS = {
  blue: "#3f64a9",
  navy: "#1b2b48",
  ink: "#1d1d1f",
  body: "#6b737c",
  line: "#e5e7eb",
  mist: "#f5f6f8",
  grey1: "#8e959d",
  grey2: "#adb3ba",
  grey3: "#c9cdd2",
  grey4: "#e1e4e7",
  alert: "#d9733b",
  heat: ["#eef3fa", "#d3dff1", "#a9bfe2", "#7f9ed0", "#5a7fbd", "#3f64a9"],
};

export const PLATFORMS = [
  { id: "Instagram", color: COLORS.blue },
  { id: "TikTok", color: COLORS.navy },
];

export const FORMATS = [
  { id: "Reels", platform: "Instagram" },
  { id: "Carousel", platform: "Instagram" },
  { id: "Static", platform: "Instagram" },
  { id: "TikTok video", platform: "TikTok" },
];

// Product & Promo gets the accent because it is the story; the rest stay quiet.
export const PILLARS = [
  { id: "Product & Promo", color: COLORS.alert },
  { id: "Behind the Brew", color: COLORS.blue },
  { id: "Tips & Pairings", color: "#7f9ed0" },
  { id: "Daily Moments", color: COLORS.grey2 },
  { id: "Community", color: COLORS.grey3 },
];

export const MONTHS = [
  { key: "2026-06", label: "Jun", long: "June" },
  { key: "2026-07", label: "Jul", long: "July" },
  { key: "2026-08", label: "Aug", long: "August" },
  { key: "2026-09", label: "Sep", long: "September" },
  { key: "2026-10", label: "Oct", long: "October" },
  { key: "2026-11", label: "Nov", long: "November" },
];

// The content mix we recommend for Q1 2027 (shares of all posts)
export const PROPOSED_MIX = {
  "Product & Promo": 0.25,
  "Behind the Brew": 0.22,
  "Tips & Pairings": 0.22,
  "Daily Moments": 0.16,
  Community: 0.15,
};

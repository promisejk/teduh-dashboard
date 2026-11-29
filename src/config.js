/*
  One place for names and labels used across the dashboard.
  Change the brand name here and it changes everywhere.
  Colors point at the CSS variables in index.css, so charts and Tailwind
  classes always use the same values.
*/
export const BRAND = "Teduh";
export const HONESTY_LABEL = "Fictional brand · Simulated data";

export const PLATFORMS = [
  { id: "Instagram", color: "var(--color-blue)" },
  { id: "TikTok", color: "var(--color-grey-1)" },
];

export const FORMATS = [
  { id: "Reels", platform: "Instagram" },
  { id: "Carousel", platform: "Instagram" },
  { id: "Static", platform: "Instagram" },
  { id: "TikTok video", platform: "TikTok" },
];

// Product & Promo gets the accent because it is the story; the rest stay quiet.
export const PILLARS = [
  { id: "Product & Promo", color: "var(--color-alert)" },
  { id: "Behind the Brew", color: "var(--color-blue)" },
  { id: "Daily Moments", color: "var(--color-grey-1)" },
  { id: "Community", color: "var(--color-grey-2)" },
  { id: "Tips & Pairings", color: "var(--color-grey-3)" },
];

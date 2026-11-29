# Polish List

Things to fix or add before going live. Claude Code: add anything postponed here, and tick items off during the polish step.

## Before going live
- [x] "Fictional brand · Simulated data" visible on the dashboard (header pill and footer)
- [x] Every insight line matches the data (insight numbers are computed from posts.json at runtime; `npm run patterns` all pass)
- [x] Copy passes anti-ai-style.md, no em dashes (grep over src and scripts, 29 Nov 2026)
- [ ] Mobile check (390px and 768px) on a real phone. Headless Chrome can't render below ~500px; at 500px everything stacks into one column and the heatmap scrolls sideways.
- [x] Animations subtle, respect reduced motion (MotionConfig reducedMotion="user", charts skip animation, KPI count-up shows final number)
- [ ] Lighthouse performance check
- [ ] Deploy to Vercel, test the live link on phone and laptop
- [ ] Link it from the portfolio site (case study page)
- [x] Search for a real RTD tea brand named Teduh (29 Nov 2026: none found among major Indonesian packaged tea brands)

## Postponed
- [ ] JS bundle is over 500 kB before gzip (Recharts is most of it). Fine for a portfolio piece; could lazy-load charts below the fold if Lighthouse complains.
- [ ] Heatmap: single squares are noisy (based on 4 to 15 posts). Saturday shows some strong squares the brief doesn't mention. Insight line talks about windows, not squares, so it stays honest. Option: add a toggle to show only the three windows from the brief.
- [ ] Follower growth falls 41% Jun to Nov; brief says "slowed". Soften in the generator if it reads too dramatic.
- [ ] Social share image (og:image) and favicon, like the portfolio has.
- [ ] Case study page on the portfolio: Problem, Approach, Dashboard, Insights, Recommendation, What I learned.

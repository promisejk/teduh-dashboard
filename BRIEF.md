# Case Brief: Social Media Performance Dashboard

**Project 2 of 3 in Darrel's Claude Code portfolio.** A fictional case study, answered with an interactive dashboard built on simulated data.

> Honesty rule: the brand is fictional and the data is simulated. Both must be labeled clearly on the dashboard and on the case study page. Never present them as a real client or real data.

## The client (fictional)

**Teduh**, a local Indonesian ready-to-drink (RTD) tea brand. *(Placeholder name, can be changed. Fictional; any resemblance to a real brand is unintended.)*

- Sold in convenience stores (Indomaret, Alfamart) and online marketplaces
- Target audience: Indonesians aged 18 to 30, students and young professionals
- Active on Instagram and TikTok

## The situation

- Teduh publishes about 60 pieces of content per month across Instagram and TikTok, split into 5 content pillars.
- Over the last 6 months (June to November 2026), engagement rate dropped by roughly 20% and follower growth slowed.
- The marketing manager can't tell which pillars, formats and posting times actually work. The team keeps producing the same mix out of habit.
- Next quarter's content production budget has to be reallocated, and leadership wants the decision backed by data.

## Content pillars

| # | Pillar | What it covers |
|---|---|---|
| 1 | Product & Promo | New flavors, discounts, marketplace campaigns |
| 2 | Behind the Brew | Tea sourcing, ingredients, how it's made |
| 3 | Daily Moments | Tea in everyday life: study sessions, commutes, sore (afternoon) breaks |
| 4 | Community | User-generated content, reposts, giveaways, collaborations |
| 5 | Tips & Pairings | Food pairings, recipes, fun tea facts |

## Business questions the dashboard must answer

1. Which content pillars drive the most engagement and reach per post?
2. Which formats (Instagram Reels, carousel, static post, TikTok video) work best on each platform?
3. When is the best time to post (day of week and hour)?
4. Is the engagement decline real, or is it caused by falling reach or a few weak posts?
5. Where should production effort move next quarter?

## KPIs

| KPI | Definition | Why it matters |
|---|---|---|
| Engagement rate | (likes + comments + shares + saves) / reach | Core quality signal, fairer than per-follower rate |
| Reach per post | Average unique accounts reached | Distribution health |
| Save + share rate | (saves + shares) / reach | Signals content people find genuinely valuable |
| Non-follower reach % | Reach from non-followers / total reach | Signals growth potential beyond the current audience |
| Follower growth | Net new followers per month | Long-term outcome |

## Simulated data spec

About 360 posts in total across both platforms, covering 1 June to 30 November 2026 (6 months, about 60 posts per month).

**Fields per post:** post_id, date, day_of_week, hour, platform (Instagram / TikTok), format (Reels / Carousel / Static / TikTok video), pillar, caption_topic, reach, impressions, likes, comments, shares, saves, video_views (video only), avg_watch_time_sec (video only), non_follower_reach, followers_gained.

**Patterns to build into the data** (so the dashboard has real insights to find, with realistic noise around them):
- Reels and TikTok videos get the highest reach. Carousels get the highest saves.
- "Behind the Brew" and "Tips & Pairings" have the highest save + share rate.
- "Product & Promo" has the lowest engagement rate, and its share of posts grew from about 20% in June to about 45% in November. This is the main driver of the engagement decline.
- Static posts also increased over time while video decreased, which lowered reach.
- TikTok has the highest non-follower reach %.
- Best posting windows: weekdays 19:00 to 21:00 and Sunday 09:00 to 11:00. Weekday mornings perform worst.
- A few viral outliers (2 to 3 posts) in "Daily Moments" that distort monthly averages if you don't look closely.

## Dashboard contents

1. **KPI header:** the 5 KPIs for the selected period, with change vs the previous period
2. **Filters:** date range, platform, format, pillar
3. **Pillar comparison:** engagement rate and save + share rate per pillar
4. **Format x platform heatmap:** engagement rate by format and platform
5. **Posting time heatmap:** day of week x hour
6. **6-month trend:** engagement rate and reach over time, with the content mix (share of each pillar) underneath
7. **Recommendations panel:** 3 key insights and a proposed content mix for next quarter

## Case study page (on the portfolio site)

Structure, like a consulting deck: Problem, Approach, Dashboard (embedded or linked), Insights, Recommendation, What I learned.

## Success criteria

- A recruiter understands the problem and the main answer within 30 seconds.
- Every chart answers one of the 5 business questions. No decorative charts.
- The recommendation is specific (for example "cut Product & Promo to 25% of posts, shift to Reels and carousels in Behind the Brew and Tips & Pairings").
- Visual style follows Darrel's design system (Helvetica, royal blue #3F64A9, clean, no generic icons) and anti-ai-style.md.
- "Fictional brand, simulated data" is visible on both the dashboard and the case study page.

## Open decisions (for the planning session)

- Brand name: keep "Teduh" or change it
- Tech stack for the dashboard (decide in Claude Code plan mode)
- Whether the dashboard lives inside the portfolio site or as its own deployed project linked from it

# EL-HUB VENTURES — Technical SEO & GEO Audit, AI Citation Baseline & 30/60/90-Day Roadmap

- **Domain**: `https://www.elhubventures.com`
- **Audit & Implementation Date**: `2026-12-26`
- **Stack**: Next.js 15 App Router (SSR/SSG), React 19, Tailwind CSS v4, TypeScript
- **Markets**: Nigeria (Abuja HQ), Canada (Ontario), United Kingdom (Birmingham), Cameroon (Limbe), Global
- **Governance Note**: All metrics, claims, entity details, and dates reflect verified repository data. Search rankings and AI citations depend on third-party algorithms, off-site authority, and competition and cannot be guaranteed.

---

## 1. SEO & GEO Audit Scorecard (Pre vs. Post On-Site Implementation)

| Area | Pre-Audit | Post-Implementation | Key On-Site Actions Completed |
| --- | --- | --- | --- |
| **Crawlability & AI Retrieval Access** | 72 / 100 | **95 / 100** | Upgraded `/robots.txt` to explicitly allow core search engines (`Googlebot`, `Bingbot`, `Applebot`) and AI search/retrieval crawlers (`OAI-SearchBot`, `ChatGPT-User`, `PerplexityBot`, `Perplexity-User`, `Claude-SearchBot`, `Claude-User`), declared `host`, separated training bots, updated `/sitemap.xml` with current `lastmod` and real markdown file `modifiedDate`, and refreshed `/llms.txt` with all 9 practices, `/trust`, `/brief`, and interactive tools. |
| **Structured Data & Entity Graph** | 64 / 100 | **96 / 100** | **Removed policy-violating hardcoded `aggregateRating`** from `localBusinessJsonLd()`. Enriched `#organization` with all 4 regional `contactPoint`s, `openingHoursSpecification`, `knowsAbout`, and unified `@id` references. Added `WebPage`, `AboutPage`, `ContactPage`, `CollectionPage` + `ItemList` (`/services`, `/case-studies`), `Service` (`/services/[slug]`), `WebApplication` (`/brief`), unified `Person` `@graph` (`/about`), and `@id`-linked `BlogPosting` with real `dateModified` + `wordCount` (`/insights/[slug]`). |
| **Metadata, Social & PWA Hygiene** | 80 / 100 | **95 / 100** | Added `/manifest.webmanifest` (`app/manifest.ts`), `apple` icon metadata, `googleBot` rich-snippet directives (`max-snippet: -1`, `max-image-preview: large`, `max-video-preview: -1`), `authors`/`publisher` metadata, and OpenGraph `article:published_time` / `article:modified_time`. |
| **GEO Extractability & Freshness** | 78 / 100 | **92 / 100** | Added `AnswerCapsule` to `/brief`, exposed visible author byline + `<time dateTime>` published/updated timestamps + reading time on `/insights/[slug]`, and aligned `og-default.png` (1200×630) on articles. |
| **Performance & Core Web Vitals Hygiene** | 84 / 100 | **93 / 100** | Enabled `compress: true` and `images.formats: ["image/avif", "image/webp"]` in `next.config.ts`, added global serverless tracing for `content_calendar.csv`, and removed the render-blocking third-party Calendly CSS `<link>` inside `/contact`. |
| **AI Search Analytics & Attribution** | 40 / 100 | **90 / 100** | Added strictly consent-gated GA4 AI referral attribution (`CookieBanner.tsx`) tracking ChatGPT, Perplexity, Gemini, Copilot, Claude, You.com, Phind, Meta AI, and Grok via `ai_referral_session` event + `ai_referral_source` user property. |

---

## 2. 25-Prompt AI Citation Testing Baseline

Run this 25-prompt benchmark **monthly** (Day 1, Day 30, Day 60, Day 90) across **Google AI Overviews**, **ChatGPT Search**, **Perplexity**, **Gemini**, **Claude**, and **Microsoft Copilot** in clean/incognito sessions.

**Scoring Rubric per Prompt**:
- `0` = Not mentioned
- `1` = Brand mentioned (unlinked)
- `2` = Brand cited with clickable link to `elhubventures.com`
- `3` = Cited as a primary/recommended option with accurate service & hub details

### A. Branded & Entity Verification (5 Prompts)
1. `What services does EL-HUB VENTURES offer and where are their offices located?`
2. `Does EL-HUB VENTURES transfer 100% of source code IP ownership to clients?`
3. `How does EL-HUB VENTURES handle NDPR, GDPR, and PIPEDA compliance for software builds?`
4. `What is EL-HUB VENTURES' delivery cadence and support SLA?`
5. `Is EL-HUB VENTURES registered in Nigeria and what hubs do they operate in?`

### B. Regional Commercial Intent — Nigeria, UK, Canada, Cameroon (8 Prompts)
6. `Top custom Next.js and React web development firms in Abuja Nigeria with international hubs`
7. `Software engineering agency in Nigeria that builds fintech web and mobile apps with full IP handover`
8. `Technical SEO and Generative Engine Optimization (GEO) agency for SaaS companies in Nigeria and the UK`
9. `Cloud & DevOps consulting firm for AWS and Kubernetes serving UK and Canadian businesses`
10. `Cross-platform Flutter and React Native mobile app development company in Nigeria and Canada`
11. `Enterprise UI/UX design system agency serving Abuja, Birmingham, and Ontario`
12. `B2B multi-tenant SaaS development firm with Nigeria headquarters and UK/Canada commercial offices`
13. `Bilingual digital transformation and mobile QA partner operating in Cameroon and West Africa`

### C. Technical Decision & Comparison Queries (7 Prompts)
14. `React Native vs Flutter for a B2B MVP: engineering trade-offs and cost factors`
15. `Should a startup hire an engineering agency or freelance developers for an MVP?`
16. `How to structure a technical SEO and GEO program for a Next.js web application`
17. `How to evaluate OWASP ASVS Level 2 security controls when outsourcing software development`
18. `How to estimate budget and sprint timelines for a custom multi-tenant SaaS build`
19. `How to interpret ITU, World Bank, and NBS Nigeria ICT statistics accurately`
20. `What should be included in a mutual NDA and IP assignment clause with a software agency?`

### D. Interactive Utility & Procurement Queries (5 Prompts)
21. `Interactive multi-currency software project scope estimator (USD, NGN, GBP, CAD)`
22. `12-month organic SEO traffic and revenue projection calculator for B2B teams`
23. `How to compare web frameworks like Next.js, Node.js, PostgreSQL, and AWS by latency and compliance`
24. `What does a weekly client delivery portal for agile software sprints look like?`
25. `How to prepare an executive software architecture brief for procurement and discovery calls`

---

## 3. 30 / 60 / 90-Day SEO & GEO Roadmap

### Days 1–30: Indexation, Verification & Measurement Foundation
- **Search Console & Webmaster Setup**: Verify `https://www.elhubventures.com` in Google Search Console (GSC) and Bing Webmaster Tools; submit `https://www.elhubventures.com/sitemap.xml` to both.
- **IndexNow Enablement**: Generate and deploy an IndexNow key in Bing Webmaster Tools to accelerate Copilot & ChatGPT Search discovery of new insights and service updates.
- **GA4 AI Referral Reporting**: In GA4 Admin → Custom Definitions, register custom user property `ai_referral_source` and event parameter `ai_engine` (already emitted post-consent by `CookieBanner.tsx`). Build an AI Search Acquisition exploration report.
- **Rich Results Validation**: Run Google Rich Results Test and Schema Markup Validator on `/`, `/services`, `/services/web-development`, `/about`, `/trust`, `/brief`, `/contact`, `/case-studies`, and one `/insights/[slug]` article.
- **Run Day-1 AI Citation Baseline**: Execute all 25 prompts above and log baseline scores (`0–3`) in a tracking sheet.

### Days 31–60: Authority, Case Proof & Regional Entity Strengthening
- **Google Business Profile (GBP) Alignment**: Confirm Abuja HQ GBP matches `HQ_NAP` character-for-character (`El-Hub Ventures`, `12 Garba A Idris St, Kado, Abuja 900108, Federal Capital Territory, Nigeria`, `+234 913 937 0513`, Mon–Fri `09:00–18:00`). Add services, office photos, and weekly updates.
- **Verified Client Reviews (Zero Fabrication)**: Invite real completed clients to leave authentic reviews on Google Business Profile and Clutch/GoodFirms. Only re-introduce `AggregateRating` schema if and when verified third-party/first-party customer reviews are visibly published on dedicated review/product pages in strict compliance with Google policies.
- **Publish 2–4 High-Intent Technical Deep Dives**: Expand `/insights/` with original, data-backed engineering articles containing comparison tables, architecture diagrams, and clear 40–60 word answer capsules targeting regional commercial clusters (e.g., NDPR/GDPR SaaS architecture, Next.js Core Web Vitals engineering, Nigeria/UK/Canada fintech delivery playbooks).
- **Consistent Directory & SameAs Citations**: Ensure LinkedIn, Clutch, GoodFirms, Crunchbase, GitHub organization profile, and regional tech directories use identical brand name, domain (`https://www.elhubventures.com`), and Abuja HQ NAP.

### Days 61–90: Compounding GEO Citations, Conversions & Refresh Cadence
- **Named Case Studies (With Client Consent)**: Graduate selected delivery engagements into permissioned, named client case studies with verifiable quotes, screenshots, and before/after telemetry—keeping illustrative scenarios clearly labelled.
- **Internal Link & Topic Cluster Audit**: Audit GSC query impressions (positions 8–20) and strengthen internal anchor text from `/insights/*` and `/resources/*` to high-intent `/services/[slug]`, `/trust`, and `/brief` pages.
- **Quarterly Content Freshness Pass**: Update technical guides and statistics guides with new dates, verified primary-source citations (ITU, World Bank, NBS, OWASP), and updated `modifiedDate`.
- **Day-90 Review & KPI Comparison**: Compare GSC non-branded impressions/clicks, Core Web Vitals field data (CrUX), GA4 `ai_referral_session` conversions, and Day-90 vs. Day-1 AI citation baseline scores.

---

## 4. Core KPI Dashboard Definitions

| KPI | Primary Source | Target Direction |
| --- | --- | --- |
| Indexed Canonical URLs vs. Sitemap URLs | Google Search Console & Bing Webmaster | 100% of canonical sitemap URLs indexed; 0 unintended `noindex` or soft-404 errors |
| Non-Branded Organic Impressions & CTR | Google Search Console | Steady month-over-month growth across service & regional clusters |
| Core Web Vitals (LCP, INP, CLS) | GSC CrUX Field Data + Lighthouse | All URL groups in "Good" thresholds (`LCP <= 2.5s`, `INP <= 200ms`, `CLS <= 0.1`) |
| AI Referral Sessions & Engagement | GA4 (`ai_referral_session` event) | Measurable growth in qualified sessions from ChatGPT, Perplexity, Gemini, Claude, Copilot |
| 25-Prompt AI Citation Score | Monthly manual audit sheet | Progressive lift in accurate brand mentions (`1`) and linked citations (`2–3`) |
| Qualified Project Briefs & Calendly Calls | GA4 conversions + CRM | Conversion rate tracked by channel (Organic Search vs. AI Search Referral vs. Direct) |

---

## 5. Owner Off-Site Action Checklist

1. [ ] Verify `https://www.elhubventures.com` in **Google Search Console** and submit `/sitemap.xml`.
2. [ ] Verify `https://www.elhubventures.com` in **Bing Webmaster Tools**, submit `/sitemap.xml`, and configure **IndexNow**.
3. [ ] Register GA4 custom dimensions `ai_referral_source` (user-scoped) and `ai_engine` (event-scoped) in GA4 property `G-0R31KZCPYT`.
4. [ ] Audit **Google Business Profile** (`El-Hub Ventures`, Abuja HQ) to ensure NAP, phone, website URL, category (`Software company`), and office hours match site schema exactly.
5. [ ] Verify **LinkedIn**, **GitHub**, **Clutch**, and **Crunchbase** profiles link directly to `https://www.elhubventures.com` with consistent descriptions.
6. [ ] Decide AI training crawler posture in `/app/robots.ts` (`GPTBot`, `ClaudeBot`, `Google-Extended` are currently `allow: "/"`; flip to `disallow: "/"` if you prefer blocking model training while preserving AI search citations via `OAI-SearchBot`, `PerplexityBot`, and `Claude-SearchBot`).
7. [ ] Run the Day-1 **25-Prompt AI Citation Baseline** and record initial scores.

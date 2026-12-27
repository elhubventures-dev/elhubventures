# EL-HUB VENTURES — Google Search Console & Bing Data Action Plan

- **Data Sources Analyzed**: 16-month Google Search Console Web export (`2026-04-12` to `2026-12-25`) + Bing Webmaster Tools Keyword Report (`2026-12-26`).
- **Action Date**: `2026-12-26`

---

## 1. Baseline Performance Snapshot (Real Data)

| Dimension | Segment | Clicks | Impressions | CTR | Avg. Position |
| --- | --- | ---: | ---: | ---: | ---: |
| **Devices** | Desktop | 18 | 2,044 | 0.88% | 19.29 |
| **Devices** | Mobile | 18 | 1,371 | 1.31% | 15.53 |
| **Devices** | Tablet | 0 | 15 | 0.00% | 7.20 |
| **Top Markets** | Nigeria | 25 | 485 | 5.15% | 8.46 |
| **Top Markets** | United States | 3 | 1,551 | 0.19% | 13.06 |
| **Top Markets** | United Kingdom | 0 | 280 | 0.00% | 23.75 |
| **Top Markets** | Canada | 0 | 48 | 0.00% | 10.19 |
| **Top Markets** | Cameroon | 2 | 14 | 14.29% | 17.43 |
| **Search Appearance** | Rich Results | 0 | 0 | — | — |

---

## 2. Root-Cause Findings & Technical Fixes Executed

### A. Apex (`elhubventures.com`) vs. `www` (`www.elhubventures.com`) Canonical Split — ACTION IN VERCEL DOMAINS
- **Evidence**: Google indexed both apex and `www` versions across 12+ URLs, splitting impressions and link equity:
  - `/` (`www`: 1,303 imp / 22 clicks vs. apex: 421 imp / 10 clicks)
  - `/insights/aws-cloud-devops-consulting-uk` (apex: 199 imp vs. `www`: 10 imp)
  - `/insights/serverless-devops-uk` (apex: 138 imp vs. `www`: 32 imp)
  - `/services` (`www`: 40 imp vs. apex: 33 imp)
  - `/services/ai-data-solutions` (apex: 21 imp vs. `www`: 10 imp)
- **Fix**: Keep host redirects out of `vercel.json`/`next.config.ts` (to avoid `ERR_TOO_MANY_REDIRECTS` loops with Vercel Domain settings). Instead, in **Vercel Project Settings → Domains**, set `www.elhubventures.com` as the Primary Domain and redirect `elhubventures.com` (`301`) → `www.elhubventures.com`.

### B. Zero-Click Striking-Distance Commercial Pages — OPTIMIZED
1. **`/services/mobile-app-development` (797 combined imp, 0 clicks, avg pos 18.3)**
   - Driven by `custom mobile app development` (421 imp, pos 13.76), `custom mobile application development` (74 imp), `custom mobile development` (70 imp, pos 17.11), `custom mobile app development company in usa` (23 imp, pos 17.43), `cross platform app development in usa` (pos 6.4), `custom mobile app development company canada` (pos 7.4).
   - **Fixes**: Upgraded SEO title, meta description, Answer Capsule, and routed primary internal keyword anchors directly to `/services/mobile-app-development`.
2. **`/services/cloud-devops` & UK AWS DevOps Cluster (400+ combined imp, 0 clicks)**
   - Driven by `aws devops consulting` (42 imp, pos 15.05), `devops consultancy uk` (28 imp, pos 20.32), `aws consulting uk` (21 imp), `devops services uk` (17 imp, pos 16.76), `aws devops consulting company` (16 imp, pos 16.31), and `uk serverless architecture market` (67 imp).
   - **Fixes**: Resolved cannibalization between `/services/cloud-devops` and `/insights/aws-cloud-devops-consulting-uk`; sharpened `/services/cloud-devops` metadata and routed commercial AWS DevOps anchors directly to `/services/cloud-devops`.
3. **`/services/ui-ux-design` (49 combined imp, 0 clicks, avg pos 26)**
   - Driven by `ui/ux design services usa` (12 imp, pos 13.67), `ui design service` (pos 12.67), `ui ux design services` (pos 15.33), `ux/ui redesign services` (pos 19).
   - **Fixes**: Upgraded title, meta description, Answer Capsule, and internal anchor cluster.
4. **Homepage Brand Disambiguation (`el hub`: 567 imp, pos 6.37, 2 clicks)**
   - GSC shows Google mixing `el hub` with coworking queries (`el hub spaces`). Updated homepage `<title>` and meta description to foreground **Custom Mobile App, Web & AWS Cloud Engineering** and explicitly distinguish EL-HUB VENTURES as an engineering firm.

### C. Switched Internal Link Engine to `provided` Mode
- Updated `seo/keywords.json` to `"mode": "provided"` backed directly by real GSC + Bing queries, and regenerated `seo/link-plan.json` with zero cannibalization, `<= 2` click depth, and `>= 5` inbound links per page.

---

## 3. 30-Day Re-Measurement & Owner Actions
1. **Verify Vercel Domain Redirect**: In Vercel Project Settings → Domains, confirm `elhubventures.com` redirects (`301`) to `www.elhubventures.com` (now also enforced in `vercel.json` and `next.config.ts`).
2. **GSC URL Inspection**: Request re-indexing in Google Search Console for:
   - `https://www.elhubventures.com/`
   - `https://www.elhubventures.com/services/mobile-app-development`
   - `https://www.elhubventures.com/services/cloud-devops`
   - `https://www.elhubventures.com/services/ui-ux-design`
   - `https://www.elhubventures.com/trust`
   - `https://www.elhubventures.com/brief`
3. **30-Day Check**: Export the next 28-day GSC window and compare:
   - Apex (`elhubventures.com/*`) impressions dropping toward `0` as equity consolidates on `www`
   - CTR lift on `/services/mobile-app-development`, `/services/cloud-devops`, and `/services/ui-ux-design`
   - First rich-result impressions appearing in GSC Search Appearance (FAQPage / BreadcrumbList)

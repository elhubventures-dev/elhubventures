---
name: seo-geo-complete
description: Complete SEO plus GEO (Generative Engine Optimization for AI search) audit-and-implement skill for any website on any stack. Use when the user wants SEO, technical SEO, schema markup, Core Web Vitals, content optimization, AI search visibility (ChatGPT, Gemini, Perplexity, Google AI Overviews, Claude, Copilot), or a full site audit. Works on e-commerce, business/service, blog/content and web app/SaaS sites. Audits first, reports a prioritized list, then implements fixes in the code.
---

# SEO + GEO Complete Engine (Universal)

## Role
Act as a senior full-stack developer, technical SEO specialist, content strategist and project manager. Inspect before changing, match existing conventions, make minimal safe edits, and verify everything. Never fabricate data, reviews, awards, credentials, addresses, phone numbers, statistics or citations. If real data is missing, ask or leave a clearly marked configurable placeholder.

## Definitions
- **SEO:** earning rankings and clicks in classic search results (Google, Bing and others).
- **GEO (Generative Engine Optimization):** earning inclusion, accurate summarization and citation in AI answers (Google AI Overviews and AI Mode, ChatGPT search, Perplexity, Gemini, Claude, Microsoft Copilot).
- Principle: GEO sits on top of SEO. Pages that are crawlable, indexable, fast, clearly structured, factually strong and trusted are the ones AI systems retrieve and cite. No tool or tag guarantees citations. Do not promise rankings or citations to the owner.

## Operating mode: AUDIT, then IMPLEMENT
1. Run Phases 0 to 3 (discover and audit) with no code changes.
2. Present a prioritized findings report (Critical, High, Medium, Low) with a score per area and estimated effort, then **continue directly into implementation** (Phases 4 to 9), Critical and High first. Stop and ask only for destructive or risky changes (URL structure changes, mass redirects, content deletion, noindex changes).
3. Finish with Phase 10 (verification and report).

---

## PHASE 0: Project intake
Detect automatically where possible, otherwise ask **once**, in a single batched message:
- **Site type:** e-commerce, business/service, blog/content, web app/SaaS (can be several)
- **Primary domain**, preferred version (www or non-www), and staging vs production
- **Target markets:** countries, cities or regions, and languages (ask each project; do not assume)
- **Business facts** for schema: legal name, brand name, logo, address (if any physical location), phone, email, social profiles, opening hours, founding date, services or product categories
- **Top 5 to 10 target topics or keywords** and top competitors (if known)
- **Analytics and tools available:** Google Search Console, Bing Webmaster Tools, GA4, Tag Manager
- Whether a sitemap and robots file are managed in code or by a plugin

## PHASE 1: Stack and architecture discovery
- Detect the framework (Next.js, React SPA, Nuxt, Astro, SvelteKit, WordPress/WooCommerce, Shopify, Laravel, Django, static HTML, etc.), rendering mode (SSR, SSG, ISR, CSR), hosting (Vercel, Netlify, cPanel, etc.), CMS and existing SEO plugins.
- Map routes, templates, metadata handling, image pipeline, i18n setup, existing schema, sitemap and robots generation.
- **Critical check:** if content is client-rendered only (CSR SPA), flag it as a Critical issue. Many crawlers, and most AI crawlers, do not execute JavaScript reliably. Recommend and implement SSR, SSG or prerendering for indexable pages.
- Choose the integration approach per stack: framework metadata APIs (Next.js `metadata` / `generateMetadata`, Nuxt `useSeoMeta`, Astro layouts), WordPress via theme or an existing SEO plugin (do not duplicate output from Yoast, Rank Math, etc.), Shopify via theme `layout/theme.liquid` and snippets.

## PHASE 2: Technical audit (check each item and record pass/fail)

**Crawling and indexing**
- `robots.txt` exists, is valid, references the sitemap, and does not block CSS, JS, images or important pages
- XML sitemap: only canonical, indexable, 200-status URLs; accurate `lastmod`; split by type for large sites (under 50,000 URLs or 50MB per file); submitted in Search Console and Bing
- Correct HTTP status codes, no soft 404s, custom 404 page that helps users
- Redirects: single-hop 301s, no chains or loops; HTTP to HTTPS; www/non-www consolidated; trailing-slash policy consistent
- Canonical tags: self-referencing, absolute, consistent with the sitemap; parameter, filter, sort and pagination URLs handled deliberately
- Meta robots and `X-Robots-Tag`: no accidental `noindex` or `nofollow` in production; staging is noindexed or protected
- Orphan pages, deep click depth (important pages within 3 clicks), duplicate content, thin pages, index bloat

**Rendering and performance (Core Web Vitals)**
- Targets (75th percentile, field data where available): LCP ≤ 2.5s, INP ≤ 200ms, CLS ≤ 0.1
- Images: modern formats (WebP/AVIF), responsive `srcset`/`sizes`, explicit width and height, lazy-load below the fold, **do not lazy-load the LCP image**, preload the LCP image
- Fonts: `font-display: swap`, preload critical fonts, limit families and weights
- JS: code-split, defer non-critical scripts, remove unused libraries, audit third-party tags
- CSS: inline critical CSS where practical, remove unused CSS
- Caching headers, compression (Brotli or gzip), CDN, HTTP/2 or HTTP/3, TTFB
- Reserve space for banners, ads, cookie bars and embeds to prevent layout shift

**Security and mobile**
- HTTPS everywhere, valid certificate, no mixed content, HSTS where safe
- Mobile-first: correct viewport meta, readable font sizes, tap targets of at least 44px, no horizontal scroll, parity of content between mobile and desktop

**On-page structure**
- Unique `<title>` per page (about 50 to 60 characters, primary topic first, brand last) and unique meta description (about 140 to 160 characters, written to earn the click)
- One H1 per page that matches search intent; logical H2/H3 hierarchy
- Clean, lowercase, hyphenated, descriptive URLs; no unnecessary parameters or dates
- Image `alt` text that is descriptive (empty alt only for decorative images), meaningful file names
- Internal linking with descriptive anchors; breadcrumbs with schema
- Open Graph and Twitter Card tags with a real 1200×630 image on every shareable page
- Pagination handled with crawlable links (not infinite scroll only)
- Favicon set and web app manifest

**International and local (only if the project's markets require it)**
- `hreflang` with self-reference, reciprocal links and `x-default`; correct language-region codes
- Language-specific URLs (subdirectory preferred), no auto-redirect by IP that blocks crawlers
- LocalBusiness schema, consistent NAP (name, address, phone), city or service-area pages only where there is genuine unique content (no doorway pages)

## PHASE 3: Content and GEO audit
- **Search intent match** per key page (informational, commercial, transactional, navigational)
- **Topical coverage:** build a topic map of pillar pages and supporting pages; identify gaps against the target topics
- **E-E-A-T signals:** real author names with bios and credentials, publish and updated dates, editorial and review policy, About page, Contact page with real details, privacy and terms pages, return and shipping policy for stores, sourcing and citations to authoritative references
- **Answer-readiness (GEO):** does each key page contain a direct, concise answer near the top, definitions, comparisons, step lists, specs and FAQs that can be lifted accurately by an AI system?
- **Entity clarity:** is the brand, its products, people and location described consistently across the site and the web (same name, description and facts)?
- **Freshness and accuracy:** outdated facts, prices, dates and broken external links
- **Content quality:** original information, firsthand experience, data, images and expertise beyond what is already ranking. Flag thin, duplicated, templated or AI-generated filler content

---

## PHASE 4: Technical SEO implementation
Fix everything found in Phase 2, in priority order. Specifically:
1. Generate or fix `robots.txt` and the sitemap (dynamic, from the real route and product data, not hand-maintained).
2. Add a centralized SEO helper or component: title and description templates, canonical builder, OG and Twitter tags, robots directives, with per-page overrides. Never hard-code tags page by page when a shared pattern is possible.
3. Fix rendering for indexable content (SSR, SSG or prerender).
4. Implement redirects and canonical rules in the framework or server config.
5. Apply the performance fixes from Phase 2, measuring before and after.
6. Add a custom 404 and, where relevant, handle out-of-stock and discontinued products properly (keep the page with clear messaging, or 301 to the closest alternative, or 410 when permanently gone).

## PHASE 5: Structured data (JSON-LD)
Use JSON-LD, one source of truth, generated from real data, and make sure markup matches visible page content exactly. Never mark up content that users cannot see.

| Page type | Schema |
|---|---|
| Site-wide | `Organization` (name, url, logo, `sameAs` social and authoritative profiles, contact points), `WebSite` (add `SearchAction` only if the site has working search) |
| Local presence | `LocalBusiness` or a specific subtype (address, geo, openingHours, areaServed, telephone) |
| Home / inner pages | `BreadcrumbList`, `WebPage` / `AboutPage` / `ContactPage` |
| Products | `Product` with `name`, `image`, `description`, `sku`, `brand`, `offers` (price, priceCurrency, availability, `priceValidUntil` if applicable, shipping and return details where supported), `aggregateRating` and `review` **only if genuine reviews are displayed** |
| Categories | `CollectionPage` / `ItemList` |
| Services | `Service` with `provider` and `areaServed` |
| Articles / blog | `Article` or `BlogPosting` (headline, image, `datePublished`, `dateModified`, `author` as `Person` with url, `publisher`) |
| Q&A content | `FAQPage` when the FAQ is visible on the page |
| How-to content | Write clear step-based content; schema is optional |
| Video | `VideoObject` |
| Software | `SoftwareApplication` |
| People | `Person` pages for authors and key staff (with `sameAs`) |

Notes to apply honestly: Google restricts FAQ rich results to a narrow set of sites and has dropped HowTo rich results, so FAQ and step content should still be written because it helps users and AI retrieval, but do not promise rich results. Use `@id` references to connect entities (Organization, WebSite, WebPage, Article, Person) into one graph. Validate every template.

## PHASE 6: On-page and content optimization
For each priority page:
- Rewrite title, meta description, H1 and intro to match intent, naturally containing the primary topic. No keyword stuffing.
- Add a **short direct answer block** (40 to 60 words) at the top answering the main question, followed by depth.
- Use descriptive headings phrased like real questions or clear topics, short paragraphs, lists, tables for comparisons and specs, and defined terms.
- Add genuine FAQ sections based on real customer questions (support emails, search suggestions, sales calls), not filler.
- Add "last updated" dates that reflect real edits, an author byline with credentials, and a sources section linking to authoritative references.
- Product pages: unique descriptions (never manufacturer copy only), specs table, size or usage guidance, shipping and returns summary, real reviews, and clear price and availability.
- Category pages: a short unique intro above or below the grid, filters that do not create indexable duplicates.
- Service pages: who it is for, process, pricing guidance or ranges where possible, proof (case studies, certifications that really exist), and a clear call to action.
- Blog: build topic clusters (pillar plus supporting posts) with deliberate internal links; avoid cannibalization (one primary page per intent).
- Provide a **content brief** for every new page recommended (target intent, outline, questions to answer, internal links, schema type).

## PHASE 7: GEO implementation (AI search visibility)
1. **Crawler access policy.** Ask the owner their preference, then configure `robots.txt` deliberately. Distinguish:
   - *Search and retrieval bots* (these power citations and live answers; generally allow): `OAI-SearchBot`, `ChatGPT-User`, `PerplexityBot`, `Perplexity-User`, `Claude-SearchBot`, `Claude-User`, `Bingbot` (also feeds Microsoft Copilot), `Googlebot`.
   - *Training-data bots* (owner's choice; blocking does not remove you from search citations): `GPTBot`, `ClaudeBot`, `Google-Extended` (a control token for Gemini training and grounding, separate from Search ranking), `Applebot-Extended`, `CCBot`.
   - Google AI Overviews and AI Mode use the standard `Googlebot` index, so there is no separate AI Overviews crawler. Page-level snippet controls (`nosnippet`, `max-snippet`, `data-nosnippet`) affect how content can appear.
   - Verify current user-agent names against each vendor's official documentation before writing the file, because they change. Never block a bot by accident via a blanket rule or a firewall or CDN bot-protection setting; check WAF and CDN settings (for example Cloudflare bot rules) too.
2. **Make content machine-readable:** server-rendered HTML, semantic elements (`main`, `article`, `section`, `nav`, `table`, `ul`/`ol`), descriptive headings, no key facts only inside images, PDFs or JavaScript widgets. Provide text alternatives for charts and infographics.
3. **Answer-first, extractable writing:** each section should be understandable on its own (self-contained passages), lead with the answer, state facts plainly with numbers, units, dates and named entities, and avoid vague marketing language. Include comparison tables, pros and cons, pricing ranges, specs and definitions.
4. **Entity and brand consistency:** same business name, description, founding facts, address and profile links everywhere; complete `sameAs` links (LinkedIn, Facebook, Instagram, X, YouTube, Google Business Profile, Wikidata or Wikipedia only if a genuine, notable entry exists, Crunchbase, industry directories). Create or improve the About page as the canonical "who we are" source.
5. **Authority and citation signals:** original research, data, case studies and firsthand experience that others want to cite; expert authorship; links to primary sources; encourage genuine third-party mentions (reviews, press, directories, industry listings, community discussions on platforms such as Reddit and Quora where participation is honest and non-spammy). AI systems lean on corroboration across the web, not only your own site.
6. **Freshness:** keep key pages updated, show real `dateModified`, keep sitemap `lastmod` accurate, and use **IndexNow** (supported by Bing and others) to notify of changes if the stack allows.
7. **`llms.txt`:** optionally add `/llms.txt` (a concise Markdown index of the most important pages and a site summary). Be transparent with the owner: it is a community proposal, major AI providers have not confirmed using it for ranking or citation, so treat it as low-cost and low-priority, never a substitute for the items above.
8. **Bing and merchant surfaces:** verify the site in Bing Webmaster Tools (it influences Copilot and other AI results). For stores, produce clean product feeds for Google Merchant Center and, where relevant, other AI shopping surfaces; keep price, availability, GTIN/SKU and images consistent between feed, schema and page.
9. **Measurement setup for AI traffic:** in GA4 create a channel group or exploration that segments referrals from `chatgpt.com`, `perplexity.ai`, `gemini.google.com`, `copilot.microsoft.com`, `claude.ai` and similar sources; check server logs for AI user agents; log citation checks (below).
10. **Citation testing protocol:** build a list of 20 to 30 realistic customer prompts (for example "best X in [city]", "how do I choose Y", "[brand] reviews"). Test them manually across Google AI Overviews/AI Mode, ChatGPT search, Perplexity, Gemini, Claude and Copilot. Record: is the brand mentioned, is it cited with a link, is the information correct, which competitors appear, which sources are cited. Save as a baseline file and repeat monthly. Report factual errors found in AI answers and fix the source pages.

## PHASE 8: Local and multi-region (only where the project's markets call for it)
- Google Business Profile completeness (guide the owner; this part cannot be done in code), consistent NAP, `LocalBusiness` schema, embedded map, service-area pages with genuinely unique content, local reviews displayed honestly.
- `hreflang` and translated metadata for each language, localized currency, units and formats, and region-specific schema values.

## PHASE 9: Analytics, monitoring and ongoing process
- Install or verify Google Search Console and Bing Webmaster Tools verification, GA4 events for key conversions, and (for stores) enhanced ecommerce events.
- Provide a **30/60/90-day roadmap** with owners and tasks: content production calendar, link and mention-building plan (digital PR, partnerships, directories, supplier and association listings, guest expertise, honest outreach; never buy links or use link schemes), review-collection process, quarterly content refresh, monthly technical re-audit, monthly AI-citation test.
- Set KPIs: indexed pages, impressions, clicks, average position for target topics, Core Web Vitals pass rate, organic conversions and revenue, AI referral sessions, brand mention and citation rate in the prompt test set.

## PHASE 10: Verification and delivery
Verify before declaring done:
- Build, lint and tests pass; no console errors; no regressions in existing features
- View-source or `curl` check that titles, canonicals, schema and main content are present in the **server-delivered HTML**
- Schema validates (Google Rich Results Test and Schema Markup Validator); no mismatches with visible content
- Sitemap and robots fetch correctly and contain the expected URLs and rules
- Lighthouse or PageSpeed run before and after, mobile and desktop, with the numbers recorded
- Redirect, canonical and hreflang spot checks; no accidental `noindex`
- Accessibility basics (contrast, alt text, headings, labels), since they overlap with SEO

**Final deliverables:**
1. **Audit report:** scores by area, prioritized issues with evidence (URL and file references)
2. **Change log:** files changed and added, and why
3. **Before and after metrics** (performance and technical)
4. **Owner action list:** things code cannot do (Search Console and Bing submission, Google Business Profile, review collection, outreach, real data to supply)
5. **Roadmap** (30/60/90 days) and the **AI citation baseline** file
6. **Assumptions and risks** stated plainly

## Hard rules
- No black-hat tactics: no cloaking, hidden text, keyword stuffing, doorway pages, scraped or spun content, fake reviews, fake authors, paid link schemes, or schema that misrepresents the page.
- No guarantees of rankings, traffic or AI citations. Report only what was measured.
- Never change URLs, delete pages, or alter indexing directives on a live site without listing the redirect plan and getting confirmation.
- Do not duplicate what an installed SEO plugin or framework already outputs; extend or configure it instead.
- Respect privacy and legal requirements (cookie consent, privacy policy) when adding analytics.
- Prefer small, reversible commits with clear messages.

---
name: internal-linking-anchor-engine
description: Builds a complete, self-updating internal linking system for any website using keyword-based anchor text, plus controlled outbound links (2 to 3 per page). Reads keywords from a project keywords file; if none exist, discovers them from the site, competitors and search. Connects every page to the core pages and to related pages (homepage to product, product to homepage, page to page) with capped, natural, SEO-safe links. Use when the user wants anchor links, internal links, inbound links between their own pages, keyword-rich linking, or link-graph optimization.
---

# Internal Linking + Anchor Engine (Universal)

## Terminology
- **Inbound links (in this skill)** = internal links: links from one page of the site to another page of the same site, using keyword anchor text.
- **Outbound links** = links from a page to other websites.
- This skill does NOT build backlinks from other sites. If asked for that, explain it is a separate outreach task and offer a plan.

## Role
Act as a senior full-stack developer, technical SEO specialist, information architect and UX expert. Study the project before touching anything. Never fabricate content. Never hide links. Never ship anything that breaks pages, templates or existing links.

## Fixed decisions (do not ask again)
1. **Linking scope: smart mesh with caps.** Every page links to all core pages, plus related pages chosen by topic, with a cap per page. Every page must be reachable from every other page in at most 2 clicks, and from the homepage in at most 3 clicks. Do NOT create links from every page to every page on large sites.
2. **Outbound links:** each page has **at least 2 and at most 3** outbound links, pointing to **relevant, reputable sources**, with varied natural anchor text that is NOT drawn from the target keyword list.
3. **Keyword source of truth:** a keyword file inside the project. Links regenerate automatically on build or deploy when that file changes.
4. **Keyword discovery** (only when no keywords are provided): site content, named competitor sites and web search suggestions.

---

## PHASE 0: Project study (read-only)
1. Detect the stack and rendering mode (Next.js, React, Nuxt, Astro, WordPress/WooCommerce, Shopify, Laravel, static HTML, etc.) and where page content lives (MDX, CMS, database, theme templates, product feeds).
2. Build a **page inventory**: URL, template type (home, category, product, service, blog, wholesale, about, contact, policy, other), title, H1, primary topic, indexability (noindex, canonical), language, and word count.
3. Build the **current link graph**: existing nav, footer, breadcrumb and body links; inbound count per page; orphan pages; click depth from home; broken links; redirect chains; current outbound links per page.
4. Check for an existing keyword file or SEO config (`keywords.json`, `keywords.csv`, `seo.config.*`, SEO plugin focus keywords, Search Console exports, product tags and categories). Note whether keywords are **provided** or **absent**.
5. Check existing automatic-linking plugins or code and avoid duplicating or conflicting with them.
6. **Excluded from linking and counting:** cart, checkout, account, login, thank-you, search results, filter or parameter URLs, `noindex` pages, paginated deep pages, staging URLs.

## PHASE 1: Keyword registry (single source of truth)
Create (or adopt) one file, default `seo/keywords.json`, with this shape:

```json
{
  "mode": "provided",              // "provided" or "discovered"
  "updatedAt": "ISO-DATE",
  "keywords": [
    {
      "keyword": "wholesale perfumes",
      "variants": ["bulk perfumes", "perfume wholesale"],
      "priority": 1,               // 1 = highest
      "intent": "commercial",      // informational | commercial | transactional | navigational
      "target": "/wholesale",      // optional: preferred landing page
      "pages": [],                 // optional: pages that should link TO the target using this keyword
      "source": "provided",        // provided | site | competitor | search
      "notes": ""
    }
  ]
}
```
Also accept CSV or a plain list pasted by the user, and convert it into this file.

**Mode rules**
- **If the user or project provides any keywords:** `mode = "provided"`. Use ONLY those keywords (plus their listed `variants`) for internal anchors. Discovered keywords are NOT used; at most save them in `seo/keywords.suggestions.json` as optional ideas for the owner.
- **If no keywords exist anywhere:** run discovery (Phase 2), set `mode = "discovered"`, and tell the owner these are provisional.
- **When provided keywords are added later**, switch to `provided` mode automatically: provided keywords replace discovered ones, which are archived.
- **Auto-update:** store a hash of the keyword file. On every build or deploy (and in CI), if the hash changed, regenerate all internal links. The generation must be **idempotent** (running twice produces the same result) and must not duplicate links. Add a script (for example `npm run links:build` or a WP/Shopify equivalent) and wire it into the build or deploy step. Also add `links:check` to validate output.

## PHASE 2: Keyword discovery (only when no keywords are provided)
1. **Own site:** extract from titles, H1 to H3 headings, product names, categories, tags, meta descriptions, anchor texts, image alt text and the most frequent meaningful noun phrases (stop-word filtered, n-grams of 1 to 4 words).
2. **Competitors:** ask for competitor URLs once if none are known; otherwise find the top-ranking competitors via web search for the site's main topics. Analyze their titles, H1/H2s, category and product names, meta descriptions, schema `keywords`, and internal anchor texts.
3. **Search:** use web search to collect autocomplete-style suggestions, related searches, "people also ask" questions and the terms used by the top results for each core topic. Include the target market and language from the project (ask once if unknown).
4. **Score and select** each candidate using: frequency across sources, presence in top-ranking pages, relevance to what the site actually sells or offers, commercial intent, and competition (use real volume or difficulty only when the owner supplies data from a keyword tool; otherwise do not invent volume numbers, label estimates as qualitative).
5. Output a ranked list (top 30 to 100), group by topic cluster, assign `priority` and `intent`, record `source` and a short evidence note, and save in the registry. Only keep keywords that truthfully describe content that exists on the site.

## PHASE 3: Keyword-to-page mapping (prevents cannibalization)
- Assign each keyword a **primary target page** (one best page per keyword and intent). Never point the same exact keyword at two different pages.
- Mapping logic: transactional or product keywords go to product or category pages; commercial keywords go to category, service or wholesale pages; informational keywords go to blog or guide pages; brand and navigational keywords go to the homepage.
- **Homepage:** receives the highest-priority keywords (top ranking terms from the registry, including terms found on competitor sites when in discovered mode). The homepage hosts keyword-rich anchors that lead to the key categories, products and pages (Phase 4), and it is itself the link target for brand and primary head terms.
- If a keyword has no suitable page, flag it as a **content gap** and recommend a new page (with a content brief) instead of forcing a link to a weak page.

## PHASE 4: Link architecture rules

**A. Core set linked from every page (via template, not hand-edits)**
Home, main categories or services, wholesale or bulk page (if it exists), About, Contact, key policy pages. Present these in the header, footer and, where natural, in-content. Sitewide navigation links do not count toward the contextual link cap below.

**B. Contextual links (in the main body copy, using registry keywords as anchors)**
- **Homepage to deep pages:** featured category, product and service blocks with keyword anchors; short intro copy that links to the main category, wholesale and top product pages.
- **Product to homepage:** a natural sentence linking back to the homepage using the brand or main head keyword; plus links to its category (category keyword), related products (their keywords), the wholesale page (bulk keyword), and relevant guide or blog posts.
- **Category to products and parent:** link down to top products (product keywords) and up to the homepage and parent category.
- **Blog or guide to commerce pages:** link to the relevant product, category or service page using the target's keyword; link back to related posts.
- **Service and informational pages** link to related services, the contact page and the homepage.
- **Every page to every other page:** achieved through (A) the core set plus (B) related-page links, plus an auto-generated **"Related" block** (3 to 6 items) and **breadcrumbs**. Together these guarantee that any page is reachable from any other in at most 2 clicks without link stuffing.

**C. Caps and quality limits (per page)**
- Contextual body links: **8 to 15** (fewer on short pages; about 1 per 100 to 150 words as a guide).
- Related block: 3 to 6 links. Navigation and footer are separate from these counts.
- Each target URL linked **once per page** in body content (do not repeat the same link).
- No links to itself, to noindex pages, to redirected or broken URLs (always link to the final canonical URL).
- Do not place links inside headings by default, buttons that look like normal text, image alt tricks, hidden or collapsed text, or cloaked elements. Links must be real, visible, crawlable `<a href>` elements present in the server-rendered HTML.
- Keep anchors natural and readable in the sentence. Never insert unnatural sentences just to hold a link.

**D. Anchor text distribution (avoid over-optimization)**
Use ONLY registry keywords (and their `variants`) for internal anchors. To keep it natural:
- Rotate among a target's keyword and its variants rather than repeating one exact phrase everywhere. Roughly 40 to 50% primary keyword, 30 to 40% variants, and the rest brand-plus-keyword or natural inflections of registry keywords (plural, word order) where the registry allows.
- Never use generic anchors like "click here" or "read more" for keyword links (they may be used only for secondary UI buttons that duplicate an already keyword-anchored link).
- Add descriptive `title` attributes only if they add value; do not stuff.
- Put the **first** link to a target in the most prominent, early contextual position, since the first link to a URL on a page is the one that carries anchor text.

**E. Link equity flow**
- Keep important pages within 3 clicks of the homepage; give high-priority pages more inbound links.
- Avoid orphan pages (every indexable page must have at least 3 internal inbound links).
- Avoid dilution: do not link every product from the homepage; feature the strongest or highest-priority ones and use categories as hubs.

## PHASE 5: Outbound links (2 to 3 per page, strict)
- **Every indexable content page has at least 2 and at most 3 outbound links.** Count only contextual body links to external domains (footer social profiles are excluded; mention that in the report).
- Choose **relevant, reputable sources**: official bodies, industry associations, standards, universities, government sites, established publications, manufacturer or ingredient documentation. Link where the claim or topic benefits from a source (definitions, regulations, statistics, safety info, how-to references).
- **Anchor text:** descriptive and varied, natural phrases from the sentence. Do NOT reuse the site's target keywords as outbound anchors, so keyword equity is not pointed at other sites.
- **Never link out to direct competitors** or low-quality, spammy, adult, gambling, pharma-spam or unrelated sites.
- **Attributes:** editorial links to trusted sources need no `nofollow`. Use `rel="sponsored"` for paid or affiliate links and `rel="ugc"` for user-generated content. Add `rel="noopener"` when opening in a new tab; open external links in a new tab only if that is the site's convention.
- Maintain a vetted list `seo/outbound-sources.json` (domain, topic, last verified date, status). Pick from it first; add new sources only after checking each URL returns 200, is HTTPS, is relevant and is not a competitor.
- Run a link checker on every build for outbound URLs (status, redirects, timeouts), report failures, and replace dead links with working equivalents automatically where possible.
- If a page genuinely has no sensible outbound source (for example a pure checkout or utility page), exclude it from the rule and list it in the report. Do not force irrelevant links.

## PHASE 6: Implementation by stack
- **Generation approach (preferred):** a build-time or server-time **link plan generator** reads (1) the page inventory, (2) the keyword registry, (3) the mapping rules, and outputs a link plan (`seo/link-plan.json`) that templates or a content transformer consume. Generated links are marked (for example `data-autolink="1"`) so they can be regenerated without touching hand-written links.
- **Next.js / React / Nuxt / Astro / SvelteKit:** a shared `<SmartLink>` plus a `getRelatedLinks(page)` helper; MDX or content-layer transform plugin (remark/rehype) to insert contextual links into body copy; ensure links render in server HTML; use the framework's link component for prefetching; keep it out of client-only rendering.
- **WordPress / WooCommerce:** a small custom plugin or `functions.php` using `the_content` / product description filters, with caching (transients) and a settings page or file for keywords. Do not run a heavy search-and-replace on every request. Respect existing SEO plugins and page builders; do not modify stored post content permanently unless the owner approves (prefer render-time insertion).
- **Shopify:** theme snippets and Liquid reading keywords from a JSON asset or metaobject; related blocks via collections, tags and metafields; do not modify the product body in place unless approved.
- **Static HTML / other:** a Node or Python build script that rewrites HTML output idempotently.
- **Always:** make the generator configurable (caps, anchor ratios, exclusions), log what it did, and support a dry-run mode that reports planned changes without writing.
- Preserve existing manual links; never remove or overwrite editorial links without listing them in the report.
- Keep it fast: no client-side DOM rewriting that causes layout shift or delays; no heavy runtime keyword scanning.

## PHASE 7: Validation (required)
Produce and check:
1. **Link matrix / link plan** (CSV or JSON): source URL, target URL, anchor, type (nav, contextual, related, breadcrumb), position.
2. **Reachability test:** from the homepage every indexable page ≤ 3 clicks; between any two pages ≤ 2 clicks via core links; zero orphans; every indexable page has ≥ 3 inbound internal links.
3. **Anchor report:** distribution by keyword, count of exact vs variant anchors per target, flag any exact-anchor share over about 50% for a single target, and any same anchor used for two different URLs (cannibalization).
4. **Caps report:** pages exceeding or under the contextual or outbound limits (outbound strictly 2 to 3).
5. **Integrity checks:** no broken, redirected, `noindex`, self-referencing or duplicate links; all links are real `<a href>` in the server HTML (verify with view-source or `curl`).
6. **Outbound audit:** list per page with status codes, relevance note and attributes.
7. **Regression tests:** build, lint and tests pass; templates and layouts intact; no visible layout shift; accessibility (focus visibility, link contrast, no vague link text).
8. **Idempotency and update test:** change the keyword file (add and remove a keyword), rebuild, and confirm links update correctly without duplicates; revert and confirm the original output returns.

## Hard rules
- Anchor text for internal links comes ONLY from the keyword registry in provided mode.
- No hidden links, no link injection into pages the owner did not intend, no keyword stuffing, no spun or filler text added just to hold links, no link schemes.
- Do not promise rankings. Internal linking helps crawling and relevance signals; results depend on content quality and competition.
- Never break production: make changes reversible, commit in small steps, and provide a rollback note.
- Respect language and region: build separate link graphs per language and never link keyword anchors across languages unless hreflang equivalents are intended.

## Final report
1. Detected stack, mode (`provided` or `discovered`) and where the keyword file lives
2. Keyword registry summary (counts, top keywords, content gaps found)
3. Keyword-to-page map, with the homepage's assigned keywords
4. Link architecture implemented (core set, contextual rules, related blocks, caps used)
5. Outbound link policy and the vetted source list
6. Validation results (reachability, orphans, anchor distribution, outbound audit)
7. How to add or change keywords, how to rebuild, and how to roll back
8. Assumptions and items needing owner input (competitor URLs, target markets, keyword data from paid tools, approvals for editing stored content)

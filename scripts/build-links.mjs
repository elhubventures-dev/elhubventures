#!/usr/bin/env node
/**
 * EL-HUB VENTURES — Self-Updating Internal Linking + Anchor Plan Generator
 *
 * Reads:
 *   1. seo/keywords.json          (single source of truth for internal anchors)
 *   2. seo/outbound-sources.json  (vetted non-competitor authoritative sources)
 *   3. content/services.ts + content_calendar.csv + insights/*.md (live page inventory)
 *
 * Writes:
 *   seo/link-plan.json            (idempotent build artifact consumed by SSR pages)
 *
 * Flags:
 *   --dry-run   Print summary without writing seo/link-plan.json
 *   --force     Regenerate even if input hash is unchanged
 */

import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

const ROOT = process.cwd();
const KEYWORDS_PATH = join(ROOT, "seo", "keywords.json");
const OUTBOUND_PATH = join(ROOT, "seo", "outbound-sources.json");
const CALENDAR_PATH = join(ROOT, "content_calendar.csv");
const INSIGHTS_DIR = join(ROOT, "insights");
const SERVICES_PATH = join(ROOT, "content", "services.ts");
const OUTPUT_PATH = join(ROOT, "seo", "link-plan.json");

const DRY_RUN = process.argv.includes("--dry-run");
const FORCE = process.argv.includes("--force");

const CORE_ROUTES = [
  "/",
  "/services",
  "/case-studies",
  "/about",
  "/contact",
  "/trust",
  "/resources",
];

// Utility pages excluded from outbound links (documented in final report)
const OUTBOUND_EXCLUDED_ROUTES = new Set(["/brief"]);
// Pages that already embed 3 verified official outbound links inline in body copy
const INLINE_OUTBOUND_ROUTES = new Set(["/resources/statistics"]);
// Pages excluded from internal linking targets (noindex / non-public)
const NOINDEX_ROUTES = new Set(["/privacy", "/terms"]);

const STATIC_PAGES = [
  {
    path: "/",
    title: "EL-HUB VENTURES — Web & Mobile Engineering Firm",
    summary: "Custom web apps, mobile products, cloud systems, and technical SEO across four hubs.",
    templateType: "home",
    topics: ["home", "web", "mobile", "seo", "cloud", "performance", "security"],
    cluster: "core",
  },
  {
    path: "/services",
    title: "Digital Services",
    summary: "All nine engineering, UX, growth, and platform practices with Scope Estimator and Stack Matrix.",
    templateType: "category",
    topics: ["services", "web", "mobile", "cloud", "seo", "ux"],
    cluster: "services",
  },
  {
    path: "/case-studies",
    title: "Work & Delivery Examples",
    summary: "Labelled engineering delivery examples with stacks, timelines, and live Client Delivery Portal.",
    templateType: "work",
    topics: ["case-studies", "web", "mobile", "cloud", "seo", "performance"],
    cluster: "core",
  },
  {
    path: "/about",
    title: "About EL-HUB VENTURES",
    summary: "Delivery cadence, leadership profiles, transparent engagement models, and four global hubs.",
    templateType: "about",
    topics: ["about", "security", "nigeria", "uk", "strategy"],
    cluster: "core",
  },
  {
    path: "/contact",
    title: "Contact & Project Brief",
    summary: "Start a project brief or book a 30-minute discovery call across Abuja, Ontario, Birmingham, or Limbe.",
    templateType: "contact",
    topics: ["contact", "security", "uk", "strategy"],
    cluster: "core",
  },
  {
    path: "/trust",
    title: "Security, IP & Compliance Trust Center",
    summary: "100% client IP ownership, <24h mutual NDA workflow, OWASP ASVS L2 hardening, and NDPR/GDPR/PIPEDA.",
    templateType: "trust",
    topics: ["trust", "security", "uk", "cloud"],
    cluster: "core",
  },
  {
    path: "/brief",
    title: "Executive Brief Exporter (Print / PDF)",
    summary: "Printable A4 executive dossier combining Scope Estimator, Tech Stack Matrix, and SEO targets.",
    templateType: "utility",
    topics: ["services", "strategy", "seo", "web"],
    cluster: "utility",
  },
  {
    path: "/resources",
    title: "Resources & Technical Insights",
    summary: "Field notes on web architecture, mobile engineering, SEO, cloud DevOps, and digital strategy.",
    templateType: "hub",
    topics: ["resources", "seo", "web", "cloud", "strategy"],
    cluster: "resources",
  },
  {
    path: "/resources/glossary",
    title: "Digital Product Glossary",
    summary: "Plain-language definitions of web, mobile, cloud, technical SEO, and GEO terms.",
    templateType: "guide",
    topics: ["glossary", "seo", "web", "ux"],
    cluster: "resources",
  },
  {
    path: "/resources/faq",
    title: "FAQ Hub",
    summary: "Categorized answers covering pricing, engagement models, security, and delivery timelines.",
    templateType: "guide",
    topics: ["faq", "seo", "ux", "strategy"],
    cluster: "resources",
  },
  {
    path: "/resources/react-vs-flutter",
    title: "React Native vs Flutter for MVPs",
    summary: "Technical framework comparison covering language, UI model, team skills, and MVP budgeting.",
    templateType: "guide",
    topics: ["react-vs-flutter", "mobile", "startups"],
    cluster: "mobile",
  },
  {
    path: "/resources/statistics",
    title: "Nigeria Digital ICT Statistics",
    summary: "Source-linked reading guide to ITU, World Bank, and NBS Nigeria ICT access indicators.",
    templateType: "guide",
    topics: ["statistics", "nigeria", "strategy"],
    cluster: "nigeria",
  },
  {
    path: "/resources/agency-vs-freelancer",
    title: "Web Development Agency vs Freelancer",
    summary: "Commercial comparison of delivery firms and independent specialists across scope, handover, and risk.",
    templateType: "guide",
    topics: ["agency-vs-freelancer", "web", "strategy"],
    cluster: "nigeria",
  },
];

const SERVICE_TOPIC_MAP = {
  "web-development": { topics: ["web", "performance", "security", "nigeria"], cluster: "web" },
  "mobile-app-development": { topics: ["mobile", "react-vs-flutter", "ux", "security"], cluster: "mobile" },
  "ecommerce-saas": { topics: ["ecommerce", "saas", "web", "canada", "fintech"], cluster: "saas" },
  "ai-data-solutions": { topics: ["ai", "data", "cloud", "saas"], cluster: "ai" },
  "ui-ux-design": { topics: ["ux", "design", "mobile", "web"], cluster: "ux" },
  "seo-services": { topics: ["seo", "performance", "resources", "nigeria"], cluster: "seo" },
  "digital-strategy": { topics: ["strategy", "cloud", "cameroon", "nigeria"], cluster: "strategy" },
  "training-consulting": { topics: ["training", "strategy", "ux", "ai"], cluster: "strategy" },
  "cloud-devops": { topics: ["cloud", "devops", "uk", "security"], cluster: "cloud" },
};

function parseCsvLine(line) {
  const cells = [];
  let current = "";
  let quoted = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      quoted = !quoted;
      continue;
    }
    if (ch === "," && !quoted) {
      cells.push(current.trim());
      current = "";
      continue;
    }
    current += ch;
  }
  cells.push(current.trim());
  return cells;
}

function loadServices() {
  const raw = readFileSync(SERVICES_PATH, "utf8");
  const matches = [...raw.matchAll(/slug:\s*"([^"]+)"[\s\S]*?title:\s*"([^"]+)"[\s\S]*?summary:\s*(?:\n\s*)?"([^"]+)"/g)];
  return matches.map((m) => {
    const slug = m[1];
    const title = m[2];
    const summary = m[3];
    const meta = SERVICE_TOPIC_MAP[slug] || { topics: ["services", "web"], cluster: "services" };
    return {
      path: `/services/${slug}`,
      title,
      summary,
      templateType: "service",
      topics: meta.topics,
      cluster: meta.cluster,
    };
  });
}

function inferInsightMeta(slug, topic, keyword) {
  const hay = `${slug} ${topic} ${keyword}`.toLowerCase();
  const topics = new Set(["resources"]);
  let cluster = "web";
  if (hay.includes("nigeria")) {
    topics.add("nigeria");
    cluster = "nigeria";
  }
  if (hay.includes("uk") || hay.includes("bridging")) {
    topics.add("uk");
    cluster = "cloud";
  }
  if (hay.includes("canada") || hay.includes("canadian")) {
    topics.add("canada");
    cluster = "saas";
  }
  if (hay.includes("cameroon")) {
    topics.add("cameroon");
    cluster = "strategy";
  }
  if (hay.includes("cloud") || hay.includes("devops") || hay.includes("serverless")) {
    topics.add("cloud");
    topics.add("devops");
    cluster = "cloud";
  }
  if (hay.includes("seo")) {
    topics.add("seo");
    topics.add("performance");
    cluster = "seo";
  }
  if (hay.includes("mobile") || hay.includes("flutter") || hay.includes("react")) {
    topics.add("mobile");
    topics.add("react-vs-flutter");
    cluster = "mobile";
  }
  if (hay.includes("saas") || hay.includes("ecommerce") || hay.includes("e-commerce")) {
    topics.add("saas");
    topics.add("ecommerce");
    cluster = "saas";
  }
  if (hay.includes("fintech")) {
    topics.add("fintech");
    topics.add("security");
  }
  if (hay.includes("healthcare")) {
    topics.add("healthcare");
    topics.add("security");
  }
  if (hay.includes("ui") || hay.includes("ux")) {
    topics.add("ux");
    topics.add("design");
    cluster = "ux";
  }
  if (hay.includes("node")) {
    topics.add("nodejs");
    topics.add("web");
  }
  if (hay.includes("startup")) {
    topics.add("startups");
    topics.add("web");
  }
  if (hay.includes("web")) {
    topics.add("web");
  }
  if (hay.includes("security")) {
    topics.add("security");
  }
  if (hay.includes("strategy") || hay.includes("outsource") || hay.includes("agency")) {
    topics.add("strategy");
  }
  return { topics: [...topics], cluster };
}

function loadLiveInsights() {
  if (!existsSync(CALENDAR_PATH)) return [];
  const lines = readFileSync(CALENDAR_PATH, "utf8").trim().split(/\r?\n/);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const items = [];
  for (let i = 1; i < lines.length; i += 1) {
    const [topic, slug, publishDate, keyword] = parseCsvLine(lines[i]);
    if (!topic || !slug || !publishDate) continue;
    const cleanSlug = slug.trim();
    const mdPath = join(INSIGHTS_DIR, `${cleanSlug}.md`);
    if (!existsSync(mdPath)) continue;
    const postDate = new Date(publishDate.trim());
    postDate.setHours(0, 0, 0, 0);
    if (postDate.getTime() > today.getTime()) continue;
    const { topics, cluster } = inferInsightMeta(cleanSlug, topic, keyword || "");
    items.push({
      path: `/insights/${cleanSlug}`,
      title: topic.trim(),
      summary: `Technical insight covering ${(keyword || topic).trim()} for engineering and product teams.`,
      templateType: "article",
      topics,
      cluster,
      publishDate: publishDate.trim(),
    });
  }
  return items.sort((a, b) => a.path.localeCompare(b.path));
}

function sha256(parts) {
  const hash = createHash("sha256");
  for (const part of parts) hash.update(part);
  return hash.digest("hex");
}

function scoreTopicOverlap(aTopics, bTopics) {
  const setB = new Set(bTopics);
  let score = 0;
  for (const t of aTopics) {
    if (setB.has(t)) score += 2;
  }
  return score;
}

function main() {
  if (!existsSync(KEYWORDS_PATH)) {
    console.error(`Missing keyword registry: ${KEYWORDS_PATH}`);
    process.exit(1);
  }
  if (!existsSync(OUTBOUND_PATH)) {
    console.error(`Missing outbound sources registry: ${OUTBOUND_PATH}`);
    process.exit(1);
  }

  const keywordsRaw = readFileSync(KEYWORDS_PATH, "utf8");
  const outboundRaw = readFileSync(OUTBOUND_PATH, "utf8");
  const calendarRaw = existsSync(CALENDAR_PATH) ? readFileSync(CALENDAR_PATH, "utf8") : "";
  const servicesRaw = existsSync(SERVICES_PATH) ? readFileSync(SERVICES_PATH, "utf8") : "";

  const keywordsData = JSON.parse(keywordsRaw);
  const outboundData = JSON.parse(outboundRaw);
  const mode = keywordsData.mode === "provided" ? "provided" : "discovered";

  // Mode rule: in "provided" mode use ONLY entries with source === "provided" (or all entries if all lack source)
  const activeKeywords =
    mode === "provided"
      ? keywordsData.keywords.filter((k) => !k.source || k.source === "provided")
      : keywordsData.keywords;

  const services = loadServices();
  const insights = loadLiveInsights();
  const inventory = [...STATIC_PAGES, ...services, ...insights].filter(
    (page) => !NOINDEX_ROUTES.has(page.path)
  );
  const inventoryByPath = new Map(inventory.map((p) => [p.path, p]));

  const inputHash = sha256([
    keywordsRaw,
    outboundRaw,
    calendarRaw,
    servicesRaw,
    JSON.stringify(inventory.map((p) => p.path)),
  ]);

  if (!FORCE && !DRY_RUN && existsSync(OUTPUT_PATH)) {
    try {
      const existing = JSON.parse(readFileSync(OUTPUT_PATH, "utf8"));
      if (existing.keywordsHash === inputHash) {
        console.log(`links:build — up to date (hash ${inputHash.slice(0, 12)}).`);
        return;
      }
    } catch {
      // Regenerate if corrupt
    }
  }

  // Build target -> keyword entry map (strictly 1 primary entry per target to prevent cannibalization)
  const keywordByTarget = new Map();
  const keywordLookupSet = new Set();
  for (const entry of activeKeywords) {
    if (!entry.target || !inventoryByPath.has(entry.target)) continue;
    if (!keywordByTarget.has(entry.target)) {
      keywordByTarget.set(entry.target, entry);
    }
    keywordLookupSet.add(entry.keyword.toLowerCase());
    for (const v of entry.variants || []) {
      keywordLookupSet.add(v.toLowerCase());
    }
  }

  // Global anchor rotation state per target so exact primary share stays <= 50%
  // Sequence pattern: [variant0, primary, variant1, primary, variant2, primary, ...] -> 40-50% exact, 50-60% variants
  const targetPickCount = new Map();
  function pickAnchorForTarget(targetPath) {
    const entry = keywordByTarget.get(targetPath);
    if (!entry) {
      const page = inventoryByPath.get(targetPath);
      return { anchor: page ? page.title : targetPath, isExact: false, keyword: "" };
    }
    const variants = (entry.variants || []).filter(Boolean);
    const count = targetPickCount.get(targetPath) || 0;
    targetPickCount.set(targetPath, count + 1);

    if (variants.length === 0) {
      return { anchor: entry.keyword, isExact: true, keyword: entry.keyword };
    }

    // Odd indices get exact keyword (at most 50% exact across N links; for 3 links: 1 exact = 33%, for 4 links: 2 exact = 50%)
    const useExact = count % 2 === 1;
    if (useExact) {
      return { anchor: entry.keyword, isExact: true, keyword: entry.keyword };
    }
    const variantIdx = Math.floor(count / 2) % variants.length;
    return { anchor: variants[variantIdx], isExact: false, keyword: entry.keyword };
  }

  // Track inbound counts across pages so every single indexable page gets >= 3 inbound links (zero orphans)
  const inboundCount = new Map(inventory.map((p) => [p.path, 0]));
  const pagesPlan = {};

  // First pass: assign contextual links (core anchors + high-priority topic targets) and related links
  // Sort deterministically by path
  const orderedPages = [...inventory].sort((a, b) => a.path.localeCompare(b.path));

  for (const page of orderedPages) {
    const chosenTargets = new Set([page.path]);
    const contextualTargets = [];

    // 1. Always connect non-homepage pages back to Homepage (Phase 4B)
    if (page.path !== "/" && inventoryByPath.has("/")) {
      contextualTargets.push({ target: "/", rationale: "Return link to homepage head term" });
      chosenTargets.add("/");
    }

    // 2. Homepage links to top commercial core hubs & featured practices
    if (page.path === "/") {
      const homePriority = [
        "/services",
        "/services/web-development",
        "/services/mobile-app-development",
        "/services/seo-services",
        "/services/cloud-devops",
        "/case-studies",
        "/trust",
        "/contact",
        "/brief",
      ];
      for (const t of homePriority) {
        if (!chosenTargets.has(t) && inventoryByPath.has(t)) {
          contextualTargets.push({ target: t, rationale: "Homepage priority hub & service link" });
          chosenTargets.add(t);
        }
      }
    } else if (page.templateType === "service") {
      // Service page: parent /services, /case-studies, /trust, /contact, + 2 sibling services
      for (const t of ["/services", "/case-studies", "/trust", "/contact"]) {
        if (!chosenTargets.has(t) && inventoryByPath.has(t)) {
          contextualTargets.push({ target: t, rationale: "Core service mesh link" });
          chosenTargets.add(t);
        }
      }
      const siblings = services
        .filter((s) => !chosenTargets.has(s.path))
        .sort((a, b) => scoreTopicOverlap(page.topics, b.topics) - scoreTopicOverlap(page.topics, a.topics) || a.path.localeCompare(b.path))
        .slice(0, 3);
      for (const s of siblings) {
        contextualTargets.push({ target: s.path, rationale: "Related engineering practice" });
        chosenTargets.add(s.path);
      }
    } else if (page.templateType === "article" || page.templateType === "guide") {
      // Article / Guide: link to best-matching service page, /services, /resources, /trust, /contact
      const bestServices = services
        .filter((s) => !chosenTargets.has(s.path))
        .sort((a, b) => scoreTopicOverlap(page.topics, b.topics) - scoreTopicOverlap(page.topics, a.topics) || a.path.localeCompare(b.path))
        .slice(0, 2);
      for (const s of bestServices) {
        contextualTargets.push({ target: s.path, rationale: "Commercial practice tied to guide topic" });
        chosenTargets.add(s.path);
      }
      for (const t of ["/services", "/resources", "/case-studies", "/contact"]) {
        if (!chosenTargets.has(t) && inventoryByPath.has(t)) {
          contextualTargets.push({ target: t, rationale: "Core conversion and hub link" });
          chosenTargets.add(t);
        }
      }
    } else {
      // Core / category / utility / about / contact / trust / case-studies / resources
      const corePeers = CORE_ROUTES.filter((r) => !chosenTargets.has(r));
      for (const r of corePeers) {
        contextualTargets.push({ target: r, rationale: "Core site mesh link" });
        chosenTargets.add(r);
      }
      if (page.path !== "/brief" && !chosenTargets.has("/brief")) {
        contextualTargets.push({ target: "/brief", rationale: "Interactive brief utility link" });
        chosenTargets.add("/brief");
      }
    }

    // Cap contextual links cleanly at 8 (within 8–15 cap when combined with editorial/related links, never stuffed)
    const finalContextualTargets = contextualTargets.slice(0, 8);
    for (const c of finalContextualTargets) {
      inboundCount.set(c.target, (inboundCount.get(c.target) || 0) + 1);
    }

    pagesPlan[page.path] = {
      path: page.path,
      title: page.title,
      templateType: page.templateType,
      cluster: page.cluster,
      topics: page.topics,
      primaryKeyword: keywordByTarget.get(page.path)?.keyword || page.title,
      variants: keywordByTarget.get(page.path)?.variants || [],
      contextualTargets: finalContextualTargets,
      relatedTargets: [],
      chosenTargets,
    };
  }

  // Second pass: assign 4–5 topic-related pages per page, prioritizing low-inbound pages (articles/guides/sub-hubs)
  // so every indexable page receives >= 3 inbound links (0 orphans) while preserving strong topical relevance!
  for (const page of orderedPages) {
    const plan = pagesPlan[page.path];
    const desiredRelated = 5;

    const candidates = orderedPages
      .filter((cand) => !plan.chosenTargets.has(cand.path))
      .map((cand) => {
        const overlap = scoreTopicOverlap(page.topics, cand.topics);
        const sameCluster = cand.cluster === page.cluster ? 3 : 0;
        const currentIn = inboundCount.get(cand.path) || 0;
        // Boost under-linked pages so every guide and insight achieves >= 4 inbound links organically
        const equityBoost = currentIn < 4 ? (4 - currentIn) * 4 : 0;
        const score = overlap + sameCluster + equityBoost;
        return { cand, score, currentIn };
      })
      .sort((a, b) => b.score - a.score || a.currentIn - b.currentIn || a.cand.path.localeCompare(b.cand.path))
      .slice(0, desiredRelated);

    for (const { cand } of candidates) {
      plan.relatedTargets.push(cand.path);
      plan.chosenTargets.add(cand.path);
      inboundCount.set(cand.path, (inboundCount.get(cand.path) || 0) + 1);
    }
  }

  // Guarantee pass: if any page still has < 3 inbound links, attach it as a 6th related link on topically closest pages
  for (const target of orderedPages) {
    while ((inboundCount.get(target.path) || 0) < 3) {
      const donor = orderedPages
        .filter((p) => p.path !== target.path && !pagesPlan[p.path].chosenTargets.has(target.path) && pagesPlan[p.path].relatedTargets.length < 6)
        .sort(
          (a, b) =>
            scoreTopicOverlap(a.topics, target.topics) - scoreTopicOverlap(b.topics, target.topics)
        )
        .pop();
      if (!donor) break;
      pagesPlan[donor.path].relatedTargets.push(target.path);
      pagesPlan[donor.path].chosenTargets.add(target.path);
      inboundCount.set(target.path, (inboundCount.get(target.path) || 0) + 1);
    }
  }

  // Third pass: materialize anchors (balanced rotation) and 2–3 vetted outbound links per content page
  const outboundUseCount = new Map(outboundData.sources.map((s) => [s.id, 0]));
  const finalPages = {};
  const matrix = [];

  for (const page of orderedPages) {
    const plan = pagesPlan[page.path];

    const contextualLinks = plan.contextualTargets.map((item, idx) => {
      const picked = pickAnchorForTarget(item.target);
      const targetMeta = inventoryByPath.get(item.target);
      const linkObj = {
        href: item.target,
        anchor: picked.anchor,
        keyword: picked.keyword,
        isExact: picked.isExact,
        title: targetMeta?.title || item.target,
        rationale: item.rationale,
        position: idx + 1,
      };
      matrix.push({
        source: page.path,
        target: item.target,
        anchor: picked.anchor,
        isExact: picked.isExact,
        type: "contextual",
        position: idx + 1,
      });
      return linkObj;
    });

    const relatedLinks = plan.relatedTargets.map((targetPath, idx) => {
      const picked = pickAnchorForTarget(targetPath);
      const targetMeta = inventoryByPath.get(targetPath);
      const linkObj = {
        href: targetPath,
        anchor: picked.anchor,
        keyword: picked.keyword,
        isExact: picked.isExact,
        title: targetMeta?.title || targetPath,
        summary: targetMeta?.summary || "",
        templateType: targetMeta?.templateType || "page",
        position: idx + 1,
      };
      matrix.push({
        source: page.path,
        target: targetPath,
        anchor: picked.anchor,
        isExact: picked.isExact,
        type: "related",
        position: idx + 1,
      });
      return linkObj;
    });

    // Outbound selection: strictly 2 to 3 vetted non-competitor links (utility pages excluded)
    const outboundExcluded = OUTBOUND_EXCLUDED_ROUTES.has(page.path);
    const inlineOutbound = INLINE_OUTBOUND_ROUTES.has(page.path);
    let outboundLinks = [];

    if (!outboundExcluded) {
      const desiredOutbound = page.templateType === "home" || page.templateType === "trust" || page.templateType === "service" ? 3 : 2;
      const scoredSources = outboundData.sources
        .map((src) => ({
          src,
          overlap: scoreTopicOverlap(page.topics, src.topics),
          uses: outboundUseCount.get(src.id) || 0,
        }))
        .sort((a, b) => b.overlap - a.overlap || a.uses - b.uses || a.src.id.localeCompare(b.src.id));

      // Deduplicate by domain on the same page for editorial variety
      const seenDomains = new Set();
      for (const { src } of scoredSources) {
        if (outboundLinks.length >= desiredOutbound) break;
        if (seenDomains.has(src.domain)) continue;
        seenDomains.add(src.domain);
        const useIdx = outboundUseCount.get(src.id) || 0;
        outboundUseCount.set(src.id, useIdx + 1);
        const anchor = src.anchors[useIdx % src.anchors.length];
        outboundLinks.push({
          id: src.id,
          href: src.url,
          anchor,
          publisher: src.publisher,
          domain: src.domain,
          rel: "noopener noreferrer",
        });
      }
    }

    finalPages[page.path] = {
      path: page.path,
      title: page.title,
      templateType: page.templateType,
      primaryKeyword: plan.primaryKeyword,
      variants: plan.variants,
      contextualLinks,
      relatedLinks,
      outboundLinks,
      outboundExcluded,
      inlineOutbound,
    };
  }

  const output = {
    version: "1.0.0",
    mode,
    keywordsHash: inputHash,
    generatedAt: new Date().toISOString(),
    config: {
      maxContextualLinks: 8,
      minRelatedLinks: 3,
      maxRelatedLinks: 6,
      minOutboundLinks: 2,
      maxOutboundLinks: 3,
      outboundExcludedRoutes: [...OUTBOUND_EXCLUDED_ROUTES],
      inlineOutboundRoutes: [...INLINE_OUTBOUND_ROUTES],
      noindexExcludedRoutes: [...NOINDEX_ROUTES],
    },
    stats: {
      totalIndexablePages: orderedPages.length,
      totalKeywords: activeKeywords.length,
      totalInternalPlannedLinks: matrix.length,
      totalOutboundSources: outboundData.sources.length,
    },
    pages: finalPages,
    matrix,
  };

  if (DRY_RUN) {
    console.log("[dry-run] Planned link graph summary:", JSON.stringify(output.stats, null, 2));
    return;
  }

  mkdirSync(dirname(OUTPUT_PATH), { recursive: true });
  writeFileSync(OUTPUT_PATH, JSON.stringify(output, null, 2) + "\n", "utf8");
  console.log(
    `links:build — generated seo/link-plan.json (${output.stats.totalIndexablePages} pages, ${output.stats.totalInternalPlannedLinks} internal links, hash ${inputHash.slice(0, 12)}).`
  );
}

main();

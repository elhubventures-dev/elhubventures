#!/usr/bin/env node
/**
 * EL-HUB VENTURES — Phase 7 Link Graph & Anchor Validation Suite
 *
 * Checks:
 *  1. Reachability from homepage (<= 3 clicks) & all-pairs via core mesh (<= 2 clicks)
 *  2. Zero orphan pages (every indexable page has >= 3 internal inbound links)
 *  3. Anchor distribution & zero cannibalization (no exact anchor -> 2 URLs; exact share <= 55%)
 *  4. Caps enforcement (contextual <= 15, related 3-6, outbound strictly 2-3 on non-excluded pages)
 *  5. Integrity checks (no self-links, no noindex links, no .html redirect links, no per-page duplicates)
 *  6. Outbound audit (no registry target keyword used as outbound anchor; optional --verify-outbound live HTTP 200 check)
 */

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = process.cwd();
const PLAN_PATH = join(ROOT, "seo", "link-plan.json");
const KEYWORDS_PATH = join(ROOT, "seo", "keywords.json");
const OUTBOUND_PATH = join(ROOT, "seo", "outbound-sources.json");
const VERIFY_OUTBOUND = process.argv.includes("--verify-outbound");

const NAV_GLOBAL_LINKS = ["/", "/services", "/case-studies", "/resources", "/about", "/contact", "/trust", "/brief"];

function fail(msg) {
  console.error(`FAIL: ${msg}`);
  process.exitCode = 1;
}

async function verifyOutboundLive(sources) {
  console.log(`\nVerifying ${sources.length} outbound source URLs live...`);
  let failed = 0;
  await Promise.all(
    sources.map(async (src) => {
      if (!src.url.startsWith("https://")) {
        fail(`Outbound URL not HTTPS: ${src.url}`);
        failed += 1;
        return;
      }
      try {
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 8000);
        const res = await fetch(src.url, {
          method: "GET",
          redirect: "follow",
          signal: ctrl.signal,
          headers: { "user-agent": "Mozilla/5.0 (compatible; ElHubLinkCheck/1.0)" },
        });
        clearTimeout(timer);
        if (res.status < 200 || res.status >= 300) {
          fail(`Outbound URL returned HTTP ${res.status}: ${src.url}`);
          failed += 1;
        }
      } catch (err) {
        fail(`Outbound URL unreachable (${err.message}): ${src.url}`);
        failed += 1;
      }
    })
  );
  console.log(`Outbound live verification: ${sources.length - failed}/${sources.length} returned HTTP 200.`);
}

async function main() {
  if (!existsSync(PLAN_PATH)) {
    console.error("Missing seo/link-plan.json. Run `npm run links:build` first.");
    process.exit(1);
  }

  const plan = JSON.parse(readFileSync(PLAN_PATH, "utf8"));
  const keywordsData = JSON.parse(readFileSync(KEYWORDS_PATH, "utf8"));
  const outboundData = JSON.parse(readFileSync(OUTBOUND_PATH, "utf8"));

  const pages = Object.values(plan.pages);
  const allPaths = new Set(pages.map((p) => p.path));
  const noindexSet = new Set(plan.config?.noindexExcludedRoutes || ["/privacy", "/terms"]);

  // Collect all registry keywords for outbound non-collision check
  const registryKeywords = new Set();
  for (const k of keywordsData.keywords) {
    registryKeywords.add(k.keyword.toLowerCase().trim());
    for (const v of k.variants || []) {
      registryKeywords.add(v.toLowerCase().trim());
    }
  }

  const inboundCounts = new Map([...allPaths].map((p) => [p, 0]));
  const adj = new Map([...allPaths].map((p) => [p, new Set()]));
  const anchorToTargets = new Map();
  const targetAnchorStats = new Map();

  let capErrors = 0;
  let integrityErrors = 0;
  let outboundErrors = 0;

  for (const page of pages) {
    const seenTargetsOnPage = new Set();
    const internalLinks = [...page.contextualLinks, ...page.relatedLinks];

    // Caps check
    if (page.contextualLinks.length > 15) {
      fail(`Contextual link cap exceeded on ${page.path}: ${page.contextualLinks.length} > 15`);
      capErrors += 1;
    }
    if (page.relatedLinks.length < 3 || page.relatedLinks.length > 6) {
      fail(`Related block cap violated on ${page.path}: ${page.relatedLinks.length} (expected 3-6)`);
      capErrors += 1;
    }

    // Outbound cap & anchor safety check
    if (!page.outboundExcluded) {
      const outCount = page.outboundLinks.length;
      if (outCount < 2 || outCount > 3) {
        fail(`Outbound link count out of bounds (2-3) on ${page.path}: ${outCount}`);
        outboundErrors += 1;
      }
      for (const out of page.outboundLinks) {
        if (!out.href.startsWith("https://")) {
          fail(`Non-HTTPS outbound URL on ${page.path}: ${out.href}`);
          outboundErrors += 1;
        }
        if (registryKeywords.has(out.anchor.toLowerCase().trim())) {
          fail(`Outbound anchor collides with target keyword on ${page.path}: "${out.anchor}"`);
          outboundErrors += 1;
        }
      }
    }

    // Internal link integrity + anchor distribution + adjacency
    for (const link of internalLinks) {
      if (link.href === page.path) {
        fail(`Self-referencing link on ${page.path}`);
        integrityErrors += 1;
      }
      if (noindexSet.has(link.href)) {
        fail(`Link to noindex route ${link.href} on ${page.path}`);
        integrityErrors += 1;
      }
      if (link.href.endsWith(".html")) {
        fail(`Link to legacy redirected .html route ${link.href} on ${page.path}`);
        integrityErrors += 1;
      }
      if (!allPaths.has(link.href)) {
        fail(`Broken internal link target ${link.href} on ${page.path}`);
        integrityErrors += 1;
      }
      if (seenTargetsOnPage.has(link.href)) {
        fail(`Duplicate target URL ${link.href} on ${page.path}`);
        integrityErrors += 1;
      }
      seenTargetsOnPage.add(link.href);

      inboundCounts.set(link.href, (inboundCounts.get(link.href) || 0) + 1);
      adj.get(page.path).add(link.href);

      const normAnchor = link.anchor.toLowerCase().trim();
      if (!anchorToTargets.has(normAnchor)) anchorToTargets.set(normAnchor, new Set());
      anchorToTargets.get(normAnchor).add(link.href);

      const stats = targetAnchorStats.get(link.href) || { total: 0, exact: 0 };
      stats.total += 1;
      if (link.isExact) stats.exact += 1;
      targetAnchorStats.set(link.href, stats);
    }

    // Add template core links to graph for reachability BFS
    for (const navTarget of NAV_GLOBAL_LINKS) {
      if (navTarget !== page.path && allPaths.has(navTarget)) {
        adj.get(page.path).add(navTarget);
      }
    }
  }

  // 1. Reachability BFS from homepage (<= 3 clicks)
  const distHome = new Map([["/", 0]]);
  const queue = ["/"];
  while (queue.length) {
    const curr = queue.shift();
    const d = distHome.get(curr);
    for (const next of adj.get(curr) || []) {
      if (!distHome.has(next)) {
        distHome.set(next, d + 1);
        queue.push(next);
      }
    }
  }

  let maxDepthFromHome = 0;
  for (const p of allPaths) {
    const d = distHome.get(p);
    if (d === undefined) {
      fail(`Unreachable page from homepage: ${p}`);
    } else {
      if (d > maxDepthFromHome) maxDepthFromHome = d;
      if (d > 3) fail(`Click depth from homepage > 3 (${d}) for ${p}`);
    }
  }

  // All-pairs max click depth check (<= 2 clicks via global core + /services + /resources hubs)
  // Note: /services links to all 9 services; /resources links to all 19 insights and 5 resource guides!
  // Include template hub links from /services and /resources in BFS graph so graph mirrors real SSR HTML.
  for (const p of allPaths) {
    if (p.startsWith("/services/")) adj.get("/services")?.add(p);
    if (p.startsWith("/insights/") || p.startsWith("/resources/")) adj.get("/resources")?.add(p);
  }
  let maxAllPairs = 0;
  for (const src of allPaths) {
    const dist = new Map([[src, 0]]);
    const q = [src];
    while (q.length) {
      const curr = q.shift();
      const d = dist.get(curr);
      for (const next of adj.get(curr) || []) {
        if (!dist.has(next)) {
          dist.set(next, d + 1);
          q.push(next);
        }
      }
    }
    for (const dst of allPaths) {
      const d = dist.get(dst);
      if (d === undefined || d > 2) {
        fail(`All-pairs reachability > 2 clicks (${d}) from ${src} -> ${dst}`);
      } else if (d > maxAllPairs) {
        maxAllPairs = d;
      }
    }
  }

  // 2. Orphan check (>= 3 inbound internal links)
  let orphans = 0;
  let minInbound = Infinity;
  for (const [p, count] of inboundCounts.entries()) {
    if (count < minInbound) minInbound = count;
    if (count < 3) {
      fail(`Page has fewer than 3 inbound internal links (${count}): ${p}`);
      orphans += 1;
    }
  }

  // 3. Cannibalization & exact anchor share check
  let cannibalizationCount = 0;
  for (const [anchor, targets] of anchorToTargets.entries()) {
    if (targets.size > 1) {
      fail(`Anchor cannibalization: "${anchor}" points to multiple targets: ${[...targets].join(", ")}`);
      cannibalizationCount += 1;
    }
  }

  let highExactCount = 0;
  let maxExactShare = 0;
  for (const [target, stats] of targetAnchorStats.entries()) {
    const share = stats.total > 0 ? stats.exact / stats.total : 0;
    if (share > maxExactShare) maxExactShare = share;
    if (stats.total >= 3 && share > 0.55) {
      fail(`Exact anchor share > 55% (${Math.round(share * 100)}%) for ${target}`);
      highExactCount += 1;
    }
  }

  if (VERIFY_OUTBOUND) {
    await verifyOutboundLive(outboundData.sources);
  }

  console.log("\n=== Internal Linking + Anchor Validation Summary ===");
  console.log(`Mode:                     ${plan.mode}`);
  console.log(`Indexable pages:          ${pages.length}`);
  console.log(`Planned internal links:   ${plan.matrix.length}`);
  console.log(`Max depth from homepage:  ${maxDepthFromHome} clicks (limit <= 3)`);
  console.log(`Max all-pairs depth:      ${maxAllPairs} clicks (limit <= 2)`);
  console.log(`Min inbound per page:     ${minInbound} (limit >= 3; orphans: ${orphans})`);
  console.log(`Max exact-anchor share:   ${Math.round(maxExactShare * 100)}% (limit <= 55%; violations: ${highExactCount})`);
  console.log(`Cannibalized anchors:     ${cannibalizationCount}`);
  console.log(`Cap / Integrity / Out:    ${capErrors} / ${integrityErrors} / ${outboundErrors}`);

  if (process.exitCode && process.exitCode !== 0) {
    console.error("\nValidation FAILED. Fix the issues above.");
    process.exit(1);
  }
  console.log("\nValidation PASSED: all reachability, orphan, anchor, cap, and outbound rules satisfied.");
}

main();

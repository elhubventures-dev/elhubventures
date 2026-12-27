import fs from "node:fs";
import path from "node:path";

export type PlannedInternalLink = {
  href: string;
  anchor: string;
  keyword: string;
  isExact: boolean;
  title: string;
  rationale?: string;
  summary?: string;
  templateType?: string;
  position: number;
};

export type PlannedOutboundLink = {
  id: string;
  href: string;
  anchor: string;
  publisher: string;
  domain: string;
  rel: string;
};

export type PageLinkPlan = {
  path: string;
  title: string;
  templateType: string;
  primaryKeyword: string;
  variants: string[];
  contextualLinks: PlannedInternalLink[];
  relatedLinks: PlannedInternalLink[];
  outboundLinks: PlannedOutboundLink[];
  outboundExcluded: boolean;
  inlineOutbound: boolean;
};

export type LinkPlanDocument = {
  version: string;
  mode: "provided" | "discovered";
  keywordsHash: string;
  generatedAt: string;
  pages: Record<string, PageLinkPlan>;
};

let cachedMtime = 0;
let cachedPlan: LinkPlanDocument | null = null;

function readLinkPlan(): LinkPlanDocument | null {
  const planPath = path.join(process.cwd(), "seo", "link-plan.json");
  if (!fs.existsSync(planPath)) return null;
  try {
    const stat = fs.statSync(planPath);
    if (cachedPlan && cachedMtime === stat.mtimeMs) {
      return cachedPlan;
    }
    const parsed = JSON.parse(fs.readFileSync(planPath, "utf8")) as LinkPlanDocument;
    cachedMtime = stat.mtimeMs;
    cachedPlan = parsed;
    return parsed;
  } catch {
    return null;
  }
}

export function getPageLinkPlan(routePath: string): PageLinkPlan | null {
  const plan = readLinkPlan();
  if (!plan) return null;
  const normalized = routePath === "/" ? "/" : routePath.replace(/\/+$/, "");
  return plan.pages[normalized] || null;
}

export function getRelatedLinks(routePath: string): PlannedInternalLink[] {
  return getPageLinkPlan(routePath)?.relatedLinks ?? [];
}

export function getContextualLinks(routePath: string): PlannedInternalLink[] {
  return getPageLinkPlan(routePath)?.contextualLinks ?? [];
}

export function getOutboundLinks(routePath: string): PlannedOutboundLink[] {
  const plan = getPageLinkPlan(routePath);
  if (!plan || plan.outboundExcluded) return [];
  return plan.outboundLinks;
}

const LEGACY_HREF_REWRITES: [RegExp, string][] = [
  [/href="\/index\.html"/g, 'href="/"'],
  [/href="\/contact\.html"/g, 'href="/contact"'],
  [/href="\/case-studies\.html"/g, 'href="/case-studies"'],
  [/href="\/services\/index\.html"/g, 'href="/services"'],
  [/href="\/resources\/index\.html"/g, 'href="/resources"'],
  [/href="\/services\/([a-z0-9-]+)\.html"/g, 'href="/services/$1"'],
];

/**
 * Rewrites legacy redirected `.html` URLs in rendered markdown HTML to final canonical routes
 * without modifying stored `.md` files, and returns the set of internal targets already linked
 * inside the article body so downstream TopicMeshSection avoids duplicate target links.
 */
export function enhanceMarkdownHtml(rawHtml: string, currentPath: string) {
  let html = rawHtml;
  for (const [pattern, replacement] of LEGACY_HREF_REWRITES) {
    html = html.replace(pattern, replacement);
  }

  const alreadyLinked = new Set<string>([currentPath]);
  const hrefMatches = html.matchAll(/href="(\/[^"#?]*)"/g);
  for (const m of hrefMatches) {
    const clean = m[1] === "/" ? "/" : m[1].replace(/\/+$/, "");
    alreadyLinked.add(clean);
  }

  return {
    html,
    alreadyLinkedTargets: [...alreadyLinked],
  };
}

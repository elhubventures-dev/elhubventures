import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

const DISALLOWED_PATHS = ["/api/", "/email-templates/", "/skill-creator/"];

/**
 * Crawler policy separating Search & AI Retrieval crawlers from AI Training crawlers.
 * - Search & Retrieval crawlers (Googlebot, Bingbot, OAI-SearchBot, ChatGPT-User,
 *   PerplexityBot, Perplexity-User, Claude-SearchBot, Claude-User, Applebot) are explicitly
 *   allowed on public pages so EL-HUB VENTURES can be indexed and cited in search & AI answers.
 * - Training crawlers (GPTBot, ClaudeBot, Google-Extended) are currently allowed under our open
 *   publishing posture; switch `allow: "/"` to `disallow: "/"` if you later restrict model training.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: DISALLOWED_PATHS,
      },
      // Core Search Engines
      { userAgent: "Googlebot", allow: "/", disallow: DISALLOWED_PATHS },
      { userAgent: "Bingbot", allow: "/", disallow: DISALLOWED_PATHS },
      { userAgent: "Applebot", allow: "/", disallow: DISALLOWED_PATHS },
      // AI Search & Live Retrieval Crawlers (required for AI citations)
      { userAgent: "OAI-SearchBot", allow: "/", disallow: DISALLOWED_PATHS },
      { userAgent: "ChatGPT-User", allow: "/", disallow: DISALLOWED_PATHS },
      { userAgent: "PerplexityBot", allow: "/", disallow: DISALLOWED_PATHS },
      { userAgent: "Perplexity-User", allow: "/", disallow: DISALLOWED_PATHS },
      { userAgent: "Claude-SearchBot", allow: "/", disallow: DISALLOWED_PATHS },
      { userAgent: "Claude-User", allow: "/", disallow: DISALLOWED_PATHS },
      // AI Model Training Crawlers (open posture; toggle independently of search bots above)
      { userAgent: "GPTBot", allow: "/", disallow: DISALLOWED_PATHS },
      { userAgent: "ClaudeBot", allow: "/", disallow: DISALLOWED_PATHS },
      { userAgent: "Google-Extended", allow: "/", disallow: DISALLOWED_PATHS },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}


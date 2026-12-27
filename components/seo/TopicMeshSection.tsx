import { ArrowUpRight, ExternalLink } from "lucide-react";
import { SmartLink } from "@/components/seo/SmartLink";
import { Container } from "@/components/ui/Container";
import { getPageLinkPlan } from "@/lib/link-engine";

type TopicMeshSectionProps = {
  path: string;
  /** Optional list of canonical internal paths already linked in body copy to avoid duplicates */
  excludeInternalTargets?: string[];
  /** Hide outbound block when page embeds its 2-3 authoritative outbound links inline (e.g. /resources/statistics) */
  hideOutbound?: boolean;
  /** Surface styling alternating with surrounding sections */
  surface?: "paper" | "raised";
};

const TYPE_LABEL: Record<string, string> = {
  home: "Home",
  category: "Catalog",
  service: "Practice",
  work: "Case Studies",
  about: "Firm",
  contact: "Inquiry",
  trust: "Security & IP",
  utility: "Tool",
  hub: "Hub",
  guide: "Guide",
  article: "Insight",
};

/**
 * Server-rendered internal topic mesh, related reading cards, and vetted outbound references.
 * Driven strictly by seo/link-plan.json (generated from seo/keywords.json + seo/outbound-sources.json).
 */
export function TopicMeshSection({
  path,
  excludeInternalTargets = [],
  hideOutbound = false,
  surface = "paper",
}: TopicMeshSectionProps) {
  const plan = getPageLinkPlan(path);
  if (!plan) return null;

  const excluded = new Set(excludeInternalTargets.map((p) => (p === "/" ? "/" : p.replace(/\/+$/, ""))));
  const contextualLinks = plan.contextualLinks.filter((l) => !excluded.has(l.href));
  const relatedLinks = plan.relatedLinks.filter((l) => !excluded.has(l.href));
  const showOutbound = !hideOutbound && !plan.outboundExcluded && !plan.inlineOutbound && plan.outboundLinks.length > 0;

  if (contextualLinks.length === 0 && relatedLinks.length === 0 && !showOutbound) {
    return null;
  }

  const bgClass = surface === "raised" ? "bg-paper-raised" : "bg-paper";

  return (
    <section
      className={`border-t border-rule py-16 print:hidden ${bgClass}`}
      aria-label="Explore related practices, guides, and authoritative references"
      data-link-mesh={path}
    >
      <Container>
        {contextualLinks.length > 0 ? (
          <div className="border-b border-rule pb-10">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-gold">
              Continue Across EL-HUB VENTURES
            </p>
            <p className="mt-3 max-w-4xl text-sm leading-7 text-ink-muted sm:text-base">
              Explore connected capabilities and planning resources:{" "}
              {contextualLinks.map((link, idx) => (
                <span key={link.href}>
                  <SmartLink
                    href={link.href}
                    className="font-medium text-ink underline decoration-rule-strong underline-offset-4 transition-colors hover:text-gold hover:decoration-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
                  >
                    {link.anchor}
                  </SmartLink>
                  {idx < contextualLinks.length - 2
                    ? ", "
                    : idx === contextualLinks.length - 2
                      ? ", and "
                      : "."}
                </span>
              ))}
            </p>
          </div>
        ) : null}

        {relatedLinks.length > 0 ? (
          <div className={contextualLinks.length > 0 ? "pt-10" : ""}>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-display text-2xl font-medium tracking-[-0.02em] text-ink">
                Related practices &amp; technical guides
              </h2>
              <span className="font-mono text-xs text-ink-muted">
                {relatedLinks.length} connected topics
              </span>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {relatedLinks.map((item) => (
                <div
                  key={item.href}
                  className="group flex flex-col justify-between border border-rule bg-paper p-5 transition-colors hover:border-gold"
                >
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-gold">
                      {TYPE_LABEL[item.templateType || "page"] || "Resource"}
                    </p>
                    <div className="mt-2">
                      <SmartLink
                        href={item.href}
                        className="inline-flex items-start gap-1.5 font-display text-lg font-medium leading-snug text-ink transition-colors group-hover:text-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
                      >
                        <span>{item.anchor}</span>
                        <ArrowUpRight
                          className="mt-1 h-4 w-4 shrink-0 text-ink-muted transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-gold"
                          aria-hidden="true"
                        />
                      </SmartLink>
                    </div>
                    {item.summary ? (
                      <p className="mt-2.5 text-xs leading-relaxed text-ink-muted">{item.summary}</p>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {showOutbound ? (
          <div className="mt-10 border-t border-rule pt-8">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-gold">
              Industry Standards &amp; References
            </p>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {plan.outboundLinks.map((ref) => (
                <li
                  key={ref.id}
                  className="flex flex-col justify-between border border-rule bg-paper-raised/60 p-4"
                >
                  <SmartLink
                    href={ref.href}
                    external
                    rel={ref.rel}
                    className="inline-flex items-start justify-between gap-2 text-sm font-medium leading-snug text-ink transition-colors hover:text-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
                  >
                    <span>{ref.anchor}</span>
                    <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-muted" aria-hidden="true" />
                  </SmartLink>
                  <p className="mt-2 font-mono text-[11px] text-ink-muted">
                    {ref.publisher} · {ref.domain}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </Container>
    </section>
  );
}

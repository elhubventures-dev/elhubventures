import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Check } from "lucide-react";
import { CaseStudyExplorer } from "@/components/interactive/CaseStudyExplorer";
import { ClientPortalPreview } from "@/components/interactive/ClientPortalPreview";
import { EngagementModelsGrid } from "@/components/interactive/EngagementModelsGrid";
import { GlobalHubsExplorer } from "@/components/interactive/GlobalHubsExplorer";
import { LogoMarquee } from "@/components/interactive/LogoMarquee";
import { ProcessExplorer } from "@/components/interactive/ProcessExplorer";
import { ScopeEstimator } from "@/components/interactive/ScopeEstimator";
import { SeoGrowthCalculator } from "@/components/interactive/SeoGrowthCalculator";
import { TestimonialReviewModal } from "@/components/interactive/TestimonialReviewModal";
import { CertificateButton } from "@/components/layout/CertificateButton";
import { ProtectedDocLink } from "@/components/layout/ProtectedDocLink";
import { JsonLd } from "@/components/seo/JsonLd";
import { TopicMeshSection } from "@/components/seo/TopicMeshSection";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { CtaBand } from "@/components/ui/CtaBand";
import { FaqList } from "@/components/ui/FaqList";
import { InsightCard } from "@/components/ui/InsightCard";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { ServiceCard } from "@/components/ui/ServiceCard";
import { getFeaturedServices } from "@/content/services";
import { getLatestPosts } from "@/lib/posts";
import { faqJsonLd, webPageJsonLd } from "@/lib/seo";
import {
  FAQS,
  PARTNER_BADGES,
  PROOF_STATS,
  RESOURCE_HIGHLIGHTS,
  SEO_PILLARS,
  TEAM,
  TRUST_NOTES,
  WHY_POINTS,
  WHY_STATS,
} from "@/lib/site";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const services = getFeaturedServices();
  const insights = getLatestPosts(3);

  return (
    <>
      {/* Asymmetric Editorial Split Hero */}
      <section className="editorial-hero border-b border-rule pt-12 sm:pt-16">
        <Container className="pb-14 sm:pb-16">
          <div className="grid items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="flex flex-col justify-center lg:col-span-7">
              <p className="hero-enter text-xs font-semibold tracking-[0.12em] text-gold">
                Abuja HQ · Ontario · Birmingham · Limbe
              </p>

              <h1 className="hero-enter hero-enter-d1 mt-5 font-display text-[clamp(2.5rem,5vw,4.35rem)] font-semibold leading-[1.04] tracking-[-0.03em] text-ink">
                Code. Connect.{" "}
                <span className="text-gold">Conquer.</span>
              </h1>

              <span className="hero-rule mt-7 block h-[2px] w-14 bg-gold" aria-hidden="true" />

              <p className="hero-enter hero-enter-d2 mt-7 max-w-xl text-base leading-relaxed text-ink-muted sm:text-lg">
                EL-HUB VENTURES designs, engineers, and scales production web and mobile platforms —
                then compounds their inbound growth through technical SEO — for founders and
                enterprise operators building from Nigeria into global markets.
              </p>

              <div className="hero-enter hero-enter-d3 mt-9 flex flex-wrap items-center gap-3">
                <Button href="/contact">
                  <span>Start a project</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Button>
                <Button href="#scope-estimator" variant="secondary">
                  Estimate project scope
                </Button>
              </div>

              <div className="hero-enter hero-enter-d3 mt-7 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-ink-muted">
                <span>Registered in Nigeria</span>
                <span aria-hidden="true">·</span>
                <CertificateButton label="View CAC certificate" />
                <span aria-hidden="true">·</span>
                <span>Proposal returned within 48 hours</span>
              </div>
            </div>

            <div className="hero-enter hero-enter-d2 relative min-h-[280px] overflow-hidden rounded-md border border-rule bg-paper-subtle shadow-[0_18px_48px_-24px_rgba(11,17,32,0.28)] lg:col-span-5 lg:min-h-[440px]">
              <Image
                src="/assets/images/rebrand/v2-hero-studio.jpg"
                alt="EL-HUB VENTURES architectural software engineering headquarters in frameless glass, matte dark slate, and brushed steel"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 42vw"
                className="object-cover"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0b1120]/82 via-[#0b1120]/18 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 text-[#f8fafc]">
                <div>
                  <p className="font-mono text-[11px] tracking-[0.08em] text-[#60a5fa]">
                    Engineering &amp; Growth Practice
                  </p>
                  <p className="mt-1 font-display text-lg font-medium tracking-[-0.01em]">
                    Abuja · Four Global Hubs
                  </p>
                </div>
                <Link
                  href="#hubs"
                  className="shrink-0 whitespace-nowrap rounded-sm border border-[#f8fafc]/35 bg-[#0b1120]/65 px-3 py-1.5 text-xs font-medium text-[#f8fafc] backdrop-blur-sm transition-colors hover:border-[#60a5fa] hover:text-[#60a5fa]"
                >
                  Live desk hours
                </Link>
              </div>
            </div>
          </div>
        </Container>

        {/* Full-Width 4-Column Proof Strip */}
        <div className="border-t border-rule bg-paper-raised">
          <Container className="grid grid-cols-2 divide-y divide-rule sm:grid-cols-4 sm:divide-x sm:divide-y-0">
            {PROOF_STATS.map((stat, index) => (
              <Reveal
                key={stat.label}
                delay={index * 50}
                className="px-4 py-7 sm:px-6 sm:first:pl-0 sm:last:pr-0"
              >
                <p className="font-mono text-3xl font-medium tabular-nums text-ink sm:text-4xl">
                  {stat.value}
                </p>
                <p className="mt-1.5 text-xs text-ink-muted sm:text-sm">{stat.label}</p>
              </Reveal>
            ))}
          </Container>
        </div>
      </section>

      {/* Animated Client & Certified Partner Logo Marquee */}
      <LogoMarquee />

      {/* Quick Answer GEO Capsule */}
      <section id="answer" className="border-b border-rule py-6" aria-label="Quick Answer">
        <Container>
          <p className="max-w-4xl text-sm leading-relaxed text-ink-muted">
            <strong className="font-semibold text-ink">Quick Answer:</strong> EL-HUB VENTURES is a
            web and mobile engineering firm headquartered in Abuja, Nigeria, with commercial hubs in
            Canada, the UK, and Cameroon — delivering production software, cloud architecture, and
            technical SEO programs.
          </p>
        </Container>
      </section>

      {/* Core Capabilities — Asymmetric Editorial Bento Grid */}
      <section id="services" className="py-20 sm:py-24">
        <Container>
          <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
            <SectionHeader
              eyebrow="Core Capabilities"
              title="Engineering practices built for measurable growth."
              description="From product architecture to launch and technical SEO, every engagement ships with clean handover and documented standards."
            />
            <Link
              href="/services"
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-ink transition-colors hover:text-gold"
            >
              <span>Explore all 9 practices</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service, index) => (
              <Reveal key={service.slug} delay={index * 45} className={index === 0 ? "lg:col-span-2" : ""}>
                <ServiceCard service={service} index={index} />
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* Filterable Portfolio & Case Study Showcase (Adjacent to Capabilities) */}
      <section id="portfolio" className="border-y border-rule bg-paper-raised py-20 sm:py-24">
        <Container>
          <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
            <SectionHeader
              eyebrow="Selected Delivery"
              title="Measured engineering. Documented outcomes."
              description="Filter our delivery examples by discipline and open any dossier to compare before-and-after performance metrics."
            />
            <Link
              href="/case-studies"
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-ink transition-colors hover:text-gold"
            >
              <span>Full work index</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-10">
            <CaseStudyExplorer compact />
          </div>
        </Container>
      </section>

      {/* Interactive 4-Step Delivery Process Explorer */}
      <section id="process" className="py-20 sm:py-24">
        <Container>
          <SectionHeader
            eyebrow="Delivery Methodology"
            title="Four governed stages from brief to production."
            description="Inspect each phase of our delivery cadence — including client rituals, deliverables, and exit criteria before you commit."
          />
          <div className="mt-10">
            <ProcessExplorer />
          </div>

          <div id="client-portal" className="mt-16 scroll-mt-24">
            <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-semibold tracking-[0.12em] text-gold">
                  Interactive Client Portal Preview
                </p>
                <h3 className="mt-1.5 font-display text-2xl font-semibold tracking-[-0.02em] text-ink sm:text-3xl">
                  See how clients govern sprints, milestones, QA, and SLAs.
                </h3>
              </div>
              <p className="max-w-md text-xs leading-relaxed text-ink-muted sm:text-right">
                Switch between sample engagements, filter sprint deliverables, approve staging
                release gates, and inspect SLA velocity live.
              </p>
            </div>
            <ClientPortalPreview />
          </div>
        </Container>
      </section>

      {/* Dedicated Technical SEO & GEO Engine */}
      <section id="seo" className="border-y border-rule bg-paper-raised py-20 sm:py-24">
        <Container>
          <SectionHeader
            eyebrow="Search &amp; GEO Engine"
            title="Technical SEO designed to compound qualified demand."
            description="We engineer crawlable site architectures, structured schema, and Core Web Vitals performance so search engines and AI systems cite your product."
          />
          <ol className="mt-12 grid divide-y divide-rule border-y border-rule sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
            {SEO_PILLARS.map((pillar, index) => (
              <Reveal
                key={pillar.title}
                delay={index * 45}
                as="li"
                className="py-7 sm:px-6 lg:first:pl-0 lg:last:pr-0"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono tabular-nums text-gold">{pillar.number}</span>
                  <span className="text-ink-muted">{pillar.badge}</span>
                </div>
                <h3 className="mt-4 font-display text-2xl font-medium text-ink">{pillar.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-ink-muted">{pillar.body}</p>
              </Reveal>
            ))}
          </ol>

          <div id="seo-calculator" className="mt-14 scroll-mt-24">
            <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-semibold tracking-[0.12em] text-gold">
                  12-Month Growth Projection
                </p>
                <h3 className="mt-1.5 font-display text-2xl font-medium text-ink sm:text-3xl">
                  Model your inbound visitor and revenue trajectory.
                </h3>
              </div>
              <p className="max-w-md text-xs leading-relaxed text-ink-muted sm:text-right">
                Select an industry baseline or enter your funnel figures to compare flat organic
                traffic against a 12-month technical SEO and GEO program.
              </p>
            </div>
            <SeoGrowthCalculator showServiceLink />
          </div>
        </Container>
      </section>

      {/* Interactive Project Scope & Estimate Calculator */}
      <section id="scope-estimator" className="py-20 sm:py-24">
        <Container>
          <SectionHeader
            eyebrow="Interactive Scope Calculator"
            title="Estimate timeline and investment before we speak."
            description="Configure the disciplines, complexity, and pace you need. Carry the resulting scope straight into our project brief form in one click."
          />

          <div className="mt-10">
            <ScopeEstimator />
          </div>

          {/* Live Multi-Currency Commercial Models Summary Strip */}
          <EngagementModelsGrid variant="cards" />
        </Container>
      </section>

      {/* Why EL-HUB + Client Voices */}
      <section id="why-us" className="border-y border-rule bg-paper-raised py-20 sm:py-24">
        <Container>
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <SectionHeader
                eyebrow="Engineering Standards"
                title="Built with discipline. Handed over cleanly."
                description="Every engagement is treated as a durable business asset — complete code ownership, clear SLAs, and transparent weekly checkpoints."
              />
              <ul className="mt-8 divide-y divide-rule border-y border-rule">
                {WHY_POINTS.map((point) => (
                  <li key={point.title} className="flex items-start gap-3.5 py-4">
                    <Check className="mt-1 h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
                    <div>
                      <strong className="text-sm font-semibold text-ink">{point.title}</strong>
                      <p className="mt-1 text-sm text-ink-muted">{point.body}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-col justify-between gap-8 lg:col-span-6">
              <div className="grid grid-cols-2 gap-4">
                {WHY_STATS.map((stat, index) => (
                  <Reveal key={stat.label} delay={index * 45} className="border border-rule bg-paper p-6">
                    <p className="font-mono text-3xl font-medium tabular-nums text-ink sm:text-4xl">
                      {stat.value}
                    </p>
                    <p className="mt-2 text-xs text-ink-muted sm:text-sm">{stat.label}</p>
                  </Reveal>
                ))}
              </div>

              <TestimonialReviewModal showPreviewQuotes />
            </div>
          </div>
        </Container>
      </section>

      {/* Live Global Hubs Selector */}
      <section id="hubs" className="py-20 sm:py-24">
        <Container>
          <SectionHeader
            eyebrow="Global Presence"
            title="Four regional hubs. One accountable team."
            description="Check real-time local desk hours across Nigeria, Canada, the United Kingdom, and Cameroon to reach the right team immediately."
          />
          <div className="mt-10">
            <GlobalHubsExplorer />
          </div>
        </Container>
      </section>

      {/* Leadership & Structured Partnership Governance */}
      <section id="team" className="border-y border-rule bg-paper-raised py-20 sm:py-24">
        <Container>
          <div className="grid gap-14 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <SectionHeader
                eyebrow="Leadership"
                title="Senior practitioners running delivery."
                description="Your architecture and product roadmap are led directly by experienced engineering, design, and growth principals."
              />

              <ul className="mt-8 divide-y divide-rule border-y border-rule">
                {TEAM.map((member) => (
                  <li key={member.name} className="flex flex-col gap-4 py-6 sm:flex-row sm:items-center">
                    <div className="h-16 w-16 shrink-0 overflow-hidden border border-rule bg-paper">
                      <Image
                        src={member.image}
                        alt={`${member.name} portrait`}
                        width={96}
                        height={96}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="flex-1">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h3 className="font-display text-xl font-medium text-ink">{member.name}</h3>
                        <span className="text-xs font-medium text-gold">{member.role}</span>
                      </div>
                      <p className="mt-1.5 text-sm text-ink-muted">{member.bio}</p>
                      <p className="mt-2 font-mono text-[11px] text-ink-muted">
                        {member.credentials.join(" · ")}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>

              <p className="mt-6 text-xs text-ink-muted">
                Partner credentials: {PARTNER_BADGES.join(" · ")}
              </p>
            </div>

            <div className="flex flex-col justify-between border border-rule bg-paper p-7 sm:p-8 lg:col-span-5">
              <div>
                <p className="text-xs font-semibold tracking-[0.12em] text-gold">
                  Venture Partnerships
                </p>
                <h3 className="mt-3 font-display text-3xl font-medium leading-tight text-ink">
                  Governed investment partnerships for founders.
                </h3>
                <p className="mt-4 text-sm leading-relaxed text-ink-muted">
                  Beyond client builds, we collaborate with growth-ready businesses through
                  structured investment agreements covering reporting cadence, confidentiality,
                  governance, and clear exit provisions.
                </p>
              </div>

              <div className="mt-8 space-y-3 border-t border-rule pt-6">
                <ProtectedDocLink
                  href="/assets/docs/ElHub_Investment_Agreement.pdf"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-gold px-5 py-2.5 text-sm font-semibold text-[#ffffff] transition-colors hover:bg-gold-hover dark:text-[#070b14]"
                >
                  Download investment agreement (PDF)
                </ProtectedDocLink>
                <Button href="/contact" variant="secondary" className="w-full">
                  Discuss partnership terms
                </Button>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* Latest Technical Insights & FAQ */}
      <section id="resources" className="py-20 sm:py-24">
        <Container>
          <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
            <SectionHeader
              eyebrow="Technical Insights"
              title="Field notes from production delivery."
            />
            <Link
              href="/resources"
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-ink transition-colors hover:text-gold"
            >
              <span>Browse full library</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-10 grid gap-5 lg:grid-cols-3">
            {insights.length > 0
              ? insights.map((post, index) => (
                  <Reveal key={post.slug} delay={index * 45}>
                    <InsightCard post={post} />
                  </Reveal>
                ))
              : RESOURCE_HIGHLIGHTS.map((item, index) => (
                  <Reveal key={item.title} delay={index * 45} as="article" className="card-surface p-6">
                    <h3 className="font-display text-xl text-ink">{item.title}</h3>
                    <p className="mt-3 text-sm text-ink-muted">{item.body}</p>
                  </Reveal>
                ))}
          </div>
        </Container>
      </section>

      <section id="faq" className="border-t border-rule bg-paper-raised py-20">
        <Container className="max-w-3xl">
          <SectionHeader
            eyebrow="Questions"
            title="Straight answers before you send a brief."
          />
          <div className="mt-10">
            <FaqList />
          </div>
        </Container>
      </section>

      <section className="border-t border-rule py-7" aria-label="Security and data handling notice">
        <Container>
          <div className="grid gap-4 text-xs text-ink-muted sm:grid-cols-3">
            {TRUST_NOTES.map((note) => (
              <p key={note.title}>
                <strong className="font-semibold text-ink">{note.title}:</strong> {note.body}
              </p>
            ))}
          </div>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-rule pt-4 text-xs">
            <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted">
              100% Client IP · Mutual NDA · OWASP ASVS · NDPR · GDPR · PIPEDA
            </span>
            <Link
              href="/trust"
              className="inline-flex items-center gap-1.5 font-medium text-gold transition-colors hover:text-gold-hover"
            >
              Explore Security, IP &amp; Compliance Trust Center
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </Container>
      </section>

      <TopicMeshSection path="/" surface="raised" />
      <CtaBand
        title="Get a scoped architecture proposal in 48 hours."
        description="Share your goals, timeline, and constraints. We respond with a clear technical roadmap and transparent commercial terms."
      />
      <JsonLd
        data={webPageJsonLd({
          name: "EL-HUB VENTURES | Web & Mobile Engineering Firm",
          description:
            "EL-HUB VENTURES designs, ships, and scales production web apps, mobile products, cloud systems, and technical SEO for teams in Nigeria, Canada, the UK, Cameroon, and globally.",
          path: "/",
        })}
      />
      <JsonLd data={faqJsonLd(FAQS)} />
    </>
  );
}

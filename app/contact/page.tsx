import type { Metadata } from "next";
import Script from "next/script";
import { Suspense } from "react";
import { ContactForm } from "@/components/forms/ContactForm";
import { CalendlyInlineEmbed } from "@/components/interactive/CalendlyInlineEmbed";
import { GlobalHubsExplorer } from "@/components/interactive/GlobalHubsExplorer";
import { AnswerCapsule } from "@/components/seo/AnswerCapsule";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { TopicMeshSection } from "@/components/seo/TopicMeshSection";
import { Container } from "@/components/ui/Container";
import { PageHero } from "@/components/ui/PageHero";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { breadcrumbJsonLd, pageMetadata, webPageJsonLd } from "@/lib/seo";
import { SITE_EMAIL } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Contact",
  description:
    "Get in touch with EL-HUB VENTURES for your next web, mobile, or cloud project. Nigeria HQ plus Canada, UK, and Cameroon hubs.",
  path: "/contact",
});

export default function ContactPage() {
  const crumbs = [
    { name: "Home", href: "/" },
    { name: "Contact", href: "/contact" },
  ];

  return (
    <>
      <Breadcrumbs items={crumbs} />
      <PageHero
        eyebrow="Contact"
        title="Tell us what you need to ship."
        pullQuote="Share your scope, timeline, and commercial constraints — or reserve a 30-minute discovery call directly on our live calendar below."
      />
      <AnswerCapsule>
        Contact EL-HUB VENTURES at 12 Garba A Idris St, Kado, Abuja 900108, or from Ontario, Birmingham, or Limbe. Email
        contact@elhubventures.com, send a project brief, or schedule a discovery call via our inline Calendly calendar.
        We typically return a scoped proposal within two business days.
      </AnswerCapsule>

      <section className="py-20">
        <Container className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHeader
              eyebrow="Direct Inquiries"
              title="Start the conversation."
              description="Send a structured brief for a written 48-hour proposal, or skip straight to our live discovery calendar."
            />
            <div className="mt-8 border-y border-rule py-6 text-sm">
              <p className="text-xs font-semibold tracking-[0.08em] text-gold">Central Desk</p>
              <a
                href={`mailto:${SITE_EMAIL}`}
                className="mt-2 inline-block font-display text-2xl text-ink transition-colors hover:text-gold"
              >
                {SITE_EMAIL}
              </a>
              <p className="mt-3 text-ink-muted">
                Typical response time: under 1 business day for discovery questions; 48 hours for
                full proposals.
              </p>
              <p className="mt-4">
                <a
                  href="#book-discovery-call"
                  className="font-semibold text-gold transition-colors hover:underline underline-offset-4"
                >
                  Jump to live discovery calendar ↓
                </a>
              </p>
            </div>
          </div>

          <div className="lg:col-span-7">
            <Suspense
              fallback={
                <div className="border border-rule bg-paper-raised p-8 text-sm text-ink-muted">
                  Loading project brief form...
                </div>
              }
            >
              <ContactForm />
            </Suspense>
          </div>
        </Container>
      </section>

      {/* Interactive Inline Calendly Discovery Call Scheduler */}
      <section id="book-discovery-call" className="border-t border-rule bg-paper-raised py-20">
        <Container>
          <SectionHeader
            eyebrow="Live Scheduler"
            title="Book a 30-minute discovery call."
            description="Pick a slot that suits your timezone to discuss architecture, milestones, and engagement options directly with our delivery leads."
          />
          <div className="mt-10">
            <CalendlyInlineEmbed height={680} />
          </div>
        </Container>
      </section>

      <section className="border-t border-rule py-20">
        <Container>
          <SectionHeader
            eyebrow="Regional Hubs"
            title="Live office hours across four markets."
          />
          <div className="mt-10">
            <GlobalHubsExplorer />
          </div>
        </Container>
      </section>

      <TopicMeshSection path="/contact" surface="raised" />

      <Script src="https://assets.calendly.com/assets/external/widget.js" strategy="lazyOnload" />
      <JsonLd
        data={webPageJsonLd({
          name: "Contact | EL-HUB VENTURES",
          description:
            "Get in touch with EL-HUB VENTURES for your next web, mobile, or cloud project. Nigeria HQ plus Canada, UK, and Cameroon hubs.",
          path: "/contact",
          type: "ContactPage",
        })}
      />
      <JsonLd data={breadcrumbJsonLd(crumbs.map((c) => ({ name: c.name, path: c.href })))} />
    </>
  );
}

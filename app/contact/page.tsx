import type { Metadata } from "next";
import Script from "next/script";
import { Suspense } from "react";
import { ContactForm } from "@/components/forms/ContactForm";
import { GlobalHubsExplorer } from "@/components/interactive/GlobalHubsExplorer";
import { AnswerCapsule } from "@/components/seo/AnswerCapsule";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { Container } from "@/components/ui/Container";
import { PageHero } from "@/components/ui/PageHero";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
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
        pullQuote="Share your scope, timeline, and commercial constraints. We respond with an architecture roadmap and written proposal within 48 hours."
      />
      <AnswerCapsule>
        Contact EL-HUB VENTURES at 12 Garba A Idris St, Kado, Abuja 900108, or from Ontario, Birmingham, or Limbe. Email
        contact@elhubventures.com or send a project brief. Phone and WhatsApp are listed per hub. We typically return a
        scoped proposal within two business days.
      </AnswerCapsule>

      <section className="py-20">
        <Container className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHeader
              eyebrow="Direct Inquiries"
              title="Start the conversation."
              description="Prefer email before completing a brief? Write directly to our central desk or select a regional office below."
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

      <section className="border-t border-rule bg-paper-raised py-20">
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

      <link rel="stylesheet" href="https://assets.calendly.com/assets/external/widget.css" />
      <Script src="https://assets.calendly.com/assets/external/widget.js" strategy="lazyOnload" />
      <JsonLd data={breadcrumbJsonLd(crumbs.map((c) => ({ name: c.name, path: c.href })))} />
    </>
  );
}

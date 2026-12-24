import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { GlobalHubsExplorer } from "@/components/interactive/GlobalHubsExplorer";
import { ProcessExplorer } from "@/components/interactive/ProcessExplorer";
import { CertificateButton } from "@/components/layout/CertificateButton";
import { ProtectedDocLink } from "@/components/layout/ProtectedDocLink";
import { AnswerCapsule } from "@/components/seo/AnswerCapsule";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { Container } from "@/components/ui/Container";
import { CtaBand } from "@/components/ui/CtaBand";
import { FaqList } from "@/components/ui/FaqList";
import { PageHero } from "@/components/ui/PageHero";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { breadcrumbJsonLd, faqJsonLd, pageMetadata, personGraphJsonLd } from "@/lib/seo";
import { ENGAGEMENT_MODELS, FAQS, TEAM } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "About",
  description:
    "EL-HUB VENTURES is a web and mobile engineering partner at 12 Garba A Idris St, Kado, Abuja, with hubs in Canada, the UK, and Cameroon.",
  path: "/about",
});

export default function AboutPage() {
  const crumbs = [
    { name: "Home", href: "/" },
    { name: "About", href: "/about" },
  ];

  return (
    <>
      <Breadcrumbs items={crumbs} />
      <PageHero
        eyebrow="About the Firm"
        title="A delivery firm for operators who need production software."
        pullQuote="We combine product engineering, design systems, cloud architecture, and technical SEO — headquartered in Abuja with commercial hubs in Canada, the United Kingdom, and Cameroon."
      />
      <AnswerCapsule>
        EL-HUB VENTURES is a web and mobile engineering firm at 12 Garba A Idris St, Kado, Abuja 900108, Nigeria, with
        commercial hubs in Canada, the United Kingdom, and Cameroon. The team ships production software, cloud
        infrastructure, and technical SEO programs for operators who need measurable delivery rather than agency theatre.
      </AnswerCapsule>

      <section className="py-20">
        <Container>
          <SectionHeader
            eyebrow="How We Work"
            title="A four-stage delivery cadence."
            description="Inspect the artifacts, client cadence, and exit criteria governing every project."
          />
          <div className="mt-10">
            <ProcessExplorer />
          </div>
        </Container>
      </section>

      <section className="border-y border-rule bg-paper-raised py-20">
        <Container>
          <SectionHeader
            eyebrow="Leadership"
            title="The principals running delivery."
            description="Internal leadership across engineering, UX design systems, and technical SEO. Delivery examples on the Work page are separate from these profiles."
          />
          <ul className="mt-12 divide-y divide-rule border-y border-rule">
            {TEAM.map((member, index) => (
              <Reveal
                key={member.name}
                delay={index * 50}
                as="li"
                className="grid gap-6 py-10 lg:grid-cols-[11rem_1fr]"
              >
                <div className="img-zoom border border-rule bg-paper">
                  <Image
                    src={member.image}
                    alt={`${member.name} portrait`}
                    width={640}
                    height={400}
                    className="h-40 w-full object-cover lg:h-36"
                  />
                </div>
                <div>
                  <h3 className="font-display text-2xl font-medium text-ink">{member.name}</h3>
                  <p className="mt-1 text-sm font-medium text-gold">{member.role}</p>
                  <p className="mt-3 max-w-2xl text-base leading-relaxed text-ink-muted">
                    {member.bio}
                  </p>
                  <p className="mt-4 font-mono text-xs text-ink-muted">
                    {member.credentials.join(" · ")}
                  </p>
                </div>
              </Reveal>
            ))}
          </ul>
        </Container>
      </section>

      <section className="py-20">
        <Container>
          <SectionHeader eyebrow="Engagement" title="Transparent commercial models." />
          <ol className="mt-12 divide-y divide-rule border-y border-rule">
            {ENGAGEMENT_MODELS.map((model, index) => (
              <Reveal
                key={model.title}
                delay={index * 45}
                as="li"
                className="grid gap-4 py-8 sm:grid-cols-[4rem_1fr_auto]"
              >
                <p className="font-mono text-xs font-medium tabular-nums text-gold">
                  {String(index + 1).padStart(2, "0")}.
                </p>
                <div>
                  <h3 className="font-display text-2xl font-medium text-ink">{model.title}</h3>
                  <p className="mt-2.5 max-w-2xl text-base text-ink-muted">{model.body}</p>
                  <p className="mt-2 font-mono text-xs text-ink-muted">{model.cadence}</p>
                </div>
                <p className="font-mono text-base font-medium tabular-nums text-ink sm:text-right">
                  {model.price}
                </p>
              </Reveal>
            ))}
          </ol>
          <p className="mt-8 text-sm text-ink-muted">
            Communication: weekly sprint demos, async daily updates, bi-weekly leadership check-ins.
            Support SLA: critical in 1 hour, high in 4 hours, standard next business day.
          </p>
        </Container>
      </section>

      <section className="border-y border-rule bg-paper-raised py-20">
        <Container>
          <SectionHeader
            eyebrow="Offices"
            title="Four hubs, one accountable delivery team."
            description="Check live local desk hours across our headquarters and regional commercial offices."
          />
          <div className="mt-10">
            <GlobalHubsExplorer />
          </div>
          <p className="mt-8 text-sm text-ink-muted">
            Registered in Nigeria · <CertificateButton label="View CAC certificate" />
          </p>
        </Container>
      </section>

      <section className="py-20">
        <Container className="max-w-3xl">
          <SectionHeader
            eyebrow="Venture Partnership"
            title="Structured investment partnerships."
          />
          <blockquote className="mt-8 border-y border-rule-strong py-7">
            <p className="font-display text-xl leading-relaxed text-ink sm:text-2xl">
              For founders who want a governed technical partnership rather than a one-off build.
              Terms cover reporting cadence, confidentiality, and exit conditions.
            </p>
          </blockquote>
          <div className="mt-8 flex flex-wrap items-center gap-6 text-sm">
            <Link
              href="/contact"
              className="inline-flex items-center gap-1.5 font-semibold text-ink hover:text-gold"
            >
              <span>Discuss partnership terms</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <ProtectedDocLink
              href="/assets/docs/ElHub_Investment_Agreement.pdf"
              className="font-semibold text-gold hover:underline underline-offset-4"
            >
              Download investment agreement (PDF)
            </ProtectedDocLink>
          </div>
        </Container>
      </section>

      <section className="border-t border-rule bg-paper-raised py-20">
        <Container className="max-w-3xl">
          <SectionHeader eyebrow="FAQ" title="Common questions." />
          <div className="mt-10">
            <FaqList />
          </div>
        </Container>
      </section>

      <CtaBand />
      <JsonLd data={breadcrumbJsonLd(crumbs.map((c) => ({ name: c.name, path: c.href })))} />
      <JsonLd data={faqJsonLd(FAQS)} />
      {personGraphJsonLd().map((person) => (
        <JsonLd key={person.name as string} data={person} />
      ))}
    </>
  );
}

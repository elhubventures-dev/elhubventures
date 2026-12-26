import Link from "next/link";
import { CommandSearchTrigger } from "@/components/interactive/CommandSearchTrigger";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { CertificateButton } from "@/components/layout/CertificateButton";
import { CurrencyToggle } from "@/components/layout/CurrencyToggle";
import { ProtectedDocLink } from "@/components/layout/ProtectedDocLink";
import { SocialLinks } from "@/components/layout/SocialLinks";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { TrackedLink } from "@/components/seo/TrackedLink";
import { Container } from "@/components/ui/Container";
import { SERVICES } from "@/content/services";
import { HUBS, SITE_EMAIL } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="border-t border-rule bg-paper-raised">
      <Container className="grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <BrandLogo size="footer" />
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-ink-muted">
            Web, mobile, cloud, and technical SEO engineering for founders and operators building
            from Abuja into global markets.
          </p>
          <div className="mt-5 space-y-1.5 text-sm">
            <div>
              <TrackedLink
                href={`mailto:${SITE_EMAIL}`}
                eventName="click"
                className="font-medium text-ink transition-colors hover:text-gold"
              >
                {SITE_EMAIL}
              </TrackedLink>
            </div>
            <div className="text-ink-muted">
              Registered in Nigeria · <CertificateButton label="View CAC certificate" />
            </div>
          </div>
          <SocialLinks className="mt-6" />
        </div>

        <div className="lg:col-span-3">
          <h2 className="text-xs font-semibold tracking-[0.1em] text-gold">Practices</h2>
          <ul className="mt-4 space-y-2.5">
            {SERVICES.map((service) => (
              <li key={service.slug}>
                <Link
                  href={`/services/${service.slug}`}
                  className="text-sm text-ink-muted transition-colors hover:text-ink"
                >
                  {service.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-2">
          <h2 className="text-xs font-semibold tracking-[0.1em] text-gold">Firm</h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <Link href="/about" className="text-ink-muted transition-colors hover:text-ink">
                About
              </Link>
            </li>
            <li>
              <Link href="/case-studies" className="text-ink-muted transition-colors hover:text-ink">
                Work &amp; Case Studies
              </Link>
            </li>
            <li>
              <Link href="/#scope-estimator" className="text-ink-muted transition-colors hover:text-ink">
                Scope Calculator
              </Link>
            </li>
            <li>
              <Link href="/brief" className="text-ink-muted transition-colors hover:text-ink">
                Executive Brief (PDF)
              </Link>
            </li>
            <li>
              <Link href="/resources" className="text-ink-muted transition-colors hover:text-ink">
                Insights Hub
              </Link>
            </li>
            <li>
              <Link href="/contact" className="text-ink-muted transition-colors hover:text-ink">
                Contact
              </Link>
            </li>
            <li>
              <Link href="/trust" className="text-ink-muted transition-colors hover:text-ink">
                Trust &amp; Security Center
              </Link>
            </li>
            <li>
              <Link href="/privacy" className="text-ink-muted transition-colors hover:text-ink">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link href="/terms" className="text-ink-muted transition-colors hover:text-ink">
                Terms of Service
              </Link>
            </li>
            <li>
              <ProtectedDocLink href="/assets/docs/ElHub_Investment_Agreement.pdf">
                Investment Agreement
              </ProtectedDocLink>
            </li>
          </ul>
        </div>

        <div className="lg:col-span-3">
          <h2 className="text-xs font-semibold tracking-[0.1em] text-gold">Global Hubs</h2>
          <ul className="mt-4 space-y-3.5 text-sm text-ink-muted">
            {HUBS.map((hub) => (
              <li key={hub.code} className="leading-snug">
                <span className="font-medium text-ink">{hub.name}</span>
                <span className="ml-2 font-mono text-xs text-gold">{hub.code}</span>
                <p className="mt-0.5 text-xs text-ink-muted">{hub.location}</p>
              </li>
            ))}
          </ul>
        </div>
      </Container>

      <div className="border-t border-rule py-5">
        <Container className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          <p className="text-xs text-ink-muted">
            © {new Date().getFullYear()} EL-HUB VENTURES. Code. Connect. Conquer.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <CommandSearchTrigger />
            <CurrencyToggle />
            <ThemeToggle variant="segmented" />
          </div>
        </Container>
      </div>
    </footer>
  );
}

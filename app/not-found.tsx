import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";

export default function NotFound() {
  return (
    <section className="editorial-hero pt-36 pb-28">
      <Container className="max-w-xl">
        <p className="font-mono text-xs font-medium tracking-[0.12em] text-gold">404 · Not Found</p>
        <h1 className="mt-4 font-display text-4xl font-medium text-ink sm:text-5xl">
          That page is not here.
        </h1>
        <span className="mt-6 block h-px w-14 bg-gold" aria-hidden="true" />
        <p className="mt-6 text-base leading-relaxed text-ink-muted">
          The page may have moved during our site refresh. Return to the homepage, explore our
          practices, or send a project brief directly.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button href="/">Back to homepage</Button>
          <Button href="/contact" variant="secondary">
            Start a project
          </Button>
        </div>
        <p className="mt-8 flex flex-wrap gap-5 text-sm text-ink-muted">
          <Link href="/services" className="transition-colors hover:text-gold">
            Practices
          </Link>
          <Link href="/case-studies" className="transition-colors hover:text-gold">
            Work
          </Link>
          <Link href="/resources" className="transition-colors hover:text-gold">
            Insights library
          </Link>
        </p>
      </Container>
    </section>
  );
}

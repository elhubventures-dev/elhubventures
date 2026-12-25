import { Container } from "@/components/ui/Container";

export function PageHero({
  eyebrow,
  title,
  pullQuote,
  meta,
  narrow = false,
  clearHeader = false,
}: {
  eyebrow?: string;
  title: string;
  pullQuote?: string;
  meta?: string;
  narrow?: boolean;
  clearHeader?: boolean;
}) {
  return (
    <section
      className={`editorial-hero border-b border-rule pb-16 sm:pb-20 ${
        clearHeader ? "pt-28 sm:pt-36" : "pt-12 sm:pt-16"
      }`}
    >
      <Container className={narrow ? "max-w-3xl" : "max-w-5xl"}>
        {eyebrow ? (
          <p className="hero-enter mb-4 text-xs font-semibold tracking-[0.12em] text-gold">
            {eyebrow}
          </p>
        ) : null}
        <h1 className="hero-enter hero-enter-d1 font-display text-[clamp(2.25rem,4.2vw,3.75rem)] font-semibold leading-[1.08] tracking-[-0.025em] text-ink">
          {title}
        </h1>
        <span
          className="hero-rule mt-7 block h-[2px] w-14 bg-gold"
          aria-hidden="true"
        />
        {pullQuote ? (
          <p className="hero-enter hero-enter-d2 mt-7 max-w-2xl text-lg leading-relaxed text-ink-muted sm:text-xl">
            {pullQuote}
          </p>
        ) : null}
        {meta ? (
          <p className="hero-enter hero-enter-d3 mt-6 font-mono text-xs tabular-nums text-ink-muted">
            {meta}
          </p>
        ) : null}
      </Container>
    </section>
  );
}

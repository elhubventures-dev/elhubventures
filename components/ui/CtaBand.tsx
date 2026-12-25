import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { CALENDLY_URL } from "@/lib/site";

export function CtaBand({
  title = "Ready to brief a delivery partner?",
  description = "Share your scope, timeline, and constraints. We return a structured architecture proposal within 48 hours.",
}: {
  title?: string;
  description?: string;
}) {
  return (
    <section className="mesh-cta border-t border-rule py-20 text-[#f8fafc]">
      <Container className="flex flex-col items-start justify-between gap-10 lg:flex-row lg:items-center">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.12em] text-[#60a5fa]">Next Step</p>
          <h2 className="mt-3 font-display text-3xl font-semibold leading-tight tracking-[-0.02em] sm:text-4xl">
            {title}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[#f8fafc]/78">{description}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button href="/contact" className="bg-[#60a5fa] text-[#070b14] hover:bg-[#93c5fd]">
            <span>Start a project</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Button>
          <Button href={CALENDLY_URL} variant="inverse" external>
            Book strategy call
          </Button>
        </div>
      </Container>
    </section>
  );
}

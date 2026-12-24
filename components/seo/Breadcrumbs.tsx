import Link from "next/link";
import { Container } from "@/components/ui/Container";

export type Crumb = { name: string; href: string };

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav
      aria-label="Breadcrumb"
      className="border-b border-rule bg-paper pt-16 sm:pt-[4.5rem]"
    >
      <Container>
        <ol className="flex flex-wrap items-center gap-2 py-3 text-xs text-ink-muted">
          {items.map((item, index) => {
            const last = index === items.length - 1;
            return (
              <li key={item.href} className="flex items-center gap-2">
                {index > 0 ? (
                  <span aria-hidden="true" className="text-rule-strong">
                    /
                  </span>
                ) : null}
                {last ? (
                  <span className="font-medium text-ink">{item.name}</span>
                ) : (
                  <Link href={item.href} className="transition-colors hover:text-gold">
                    {item.name}
                  </Link>
                )}
              </li>
            );
          })}
        </ol>
      </Container>
    </nav>
  );
}

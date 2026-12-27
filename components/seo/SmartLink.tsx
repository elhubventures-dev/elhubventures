import Link from "next/link";
import type { ReactNode } from "react";

type SmartLinkProps = {
  href: string;
  children: ReactNode;
  className?: string;
  title?: string;
  external?: boolean;
  rel?: string;
  autoLink?: boolean;
};

/**
 * Shared server-rendered link primitive for the Internal Linking + Anchor Engine.
 * Internal links use Next.js <Link> with data-autolink="1" for idempotent auditing.
 * External authoritative references include rel="noopener noreferrer" and open cleanly in a new tab.
 */
export function SmartLink({
  href,
  children,
  className,
  title,
  external,
  rel,
  autoLink = true,
}: SmartLinkProps) {
  const isExternal = external ?? /^https?:\/\//i.test(href);

  if (isExternal) {
    return (
      <a
        href={href}
        target="_blank"
        rel={rel || "noopener noreferrer"}
        title={title}
        data-autolink={autoLink ? "1" : undefined}
        className={className}
      >
        {children}
      </a>
    );
  }

  return (
    <Link
      href={href}
      title={title}
      data-autolink={autoLink ? "1" : undefined}
      className={className}
    >
      {children}
    </Link>
  );
}

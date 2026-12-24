import Link from "next/link";

type ButtonProps = {
  href?: string;
  children: React.ReactNode;
  variant?: "primary" | "secondary" | "ghost" | "inverse";
  type?: "button" | "submit";
  className?: string;
  onClick?: () => void;
  disabled?: boolean;
  external?: boolean;
};

const variants = {
  primary:
    "bg-gold text-[#fffcf7] dark:text-[#12151c] hover:bg-gold-hover border border-transparent",
  secondary:
    "border border-rule-strong bg-transparent text-ink hover:border-ink hover:bg-ink hover:text-paper",
  inverse:
    "border border-[#f6f3ec]/45 bg-transparent text-[#f6f3ec] hover:border-[#f6f3ec] hover:bg-[#f6f3ec] hover:text-[#12151c]",
  ghost: "text-ink hover:text-gold border border-transparent px-0",
};

export function Button({
  href,
  children,
  variant = "primary",
  type = "button",
  className = "",
  onClick,
  disabled,
  external,
}: ButtonProps) {
  const classes = `inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-sm px-5 py-2.5 text-sm font-semibold tracking-[0.01em] transition-[transform,color,background-color,border-color] duration-150 hover:-translate-y-px active:scale-[0.99] disabled:pointer-events-none disabled:opacity-55 ${variants[variant]} ${className}`;

  if (href) {
    if (external) {
      return (
        <a href={href} className={classes} target="_blank" rel="noopener noreferrer">
          {children}
        </a>
      );
    }
    return (
      <Link href={href} className={classes}>
        {children}
      </Link>
    );
  }

  return (
    <button type={type} className={classes} onClick={onClick} disabled={disabled}>
      {children}
    </button>
  );
}

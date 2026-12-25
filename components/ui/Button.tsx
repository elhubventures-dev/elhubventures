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
    "bg-gold text-[#ffffff] dark:text-[#070b14] hover:bg-gold-hover border border-transparent shadow-[0_1px_2px_rgba(11,17,32,0.12)]",
  secondary:
    "border border-rule-strong bg-transparent text-ink hover:border-ink hover:bg-ink hover:text-paper",
  inverse:
    "border border-[#f8fafc]/40 bg-transparent text-[#f8fafc] hover:border-[#f8fafc] hover:bg-[#f8fafc] hover:text-[#0b1120]",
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
  const classes = `inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-md px-5 py-2.5 text-sm font-semibold tracking-[-0.005em] transition-[transform,color,background-color,border-color,box-shadow] duration-150 hover:-translate-y-px active:scale-[0.99] disabled:pointer-events-none disabled:opacity-55 ${variants[variant]} ${className}`;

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

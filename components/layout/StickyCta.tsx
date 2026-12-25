import Link from "next/link";

export function StickyCta() {
  return (
    <Link
      href="/contact"
      className="fixed bottom-5 left-5 z-30 hidden rounded-md bg-gold px-4 py-3 text-xs font-semibold text-[#ffffff] shadow-sm transition-colors hover:bg-gold-hover dark:text-[#070b14] sm:inline-flex"
    >
      Get proposal in 48 hours
    </Link>
  );
}

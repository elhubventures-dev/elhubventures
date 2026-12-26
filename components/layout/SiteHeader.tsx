"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { ArrowUpRight, ChevronDown, Menu, Search, X } from "lucide-react";
import { openCommandSearch } from "@/components/interactive/CommandSearch";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { SERVICE_GROUPS, SERVICES } from "@/content/services";
import { NAV_LINKS } from "@/lib/site";

export function SiteHeader() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const menuId = useId();
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setServicesOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  useEffect(() => {
    if (!servicesOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setServicesOpen(false);
    };
    const onPointerDown = (event: PointerEvent) => {
      if (!dropdownRef.current?.contains(event.target as Node)) {
        setServicesOpen(false);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [servicesOpen]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 border-b transition-[background-color,border-color] duration-150 ${
        scrolled || menuOpen
          ? "border-rule bg-paper/95 backdrop-blur-md"
          : "border-rule/50 bg-paper/85 backdrop-blur-sm"
      }`}
    >
      <Container className="flex h-16 items-center justify-between gap-8 sm:h-[4.5rem]">
        {/* Zone 1: Single-line Brand Wordmark & Vector Monogram */}
        <BrandLogo priority />

        {/* Zone 2: Clean single-line navigation links */}
        <nav className="hidden items-center gap-7 lg:flex" aria-label="Primary">
          <div
            ref={dropdownRef}
            className="relative"
            onMouseEnter={() => setServicesOpen(true)}
            onMouseLeave={() => setServicesOpen(false)}
          >
            <button
              type="button"
              className={`nav-link inline-flex shrink-0 items-center gap-1 whitespace-nowrap py-2 text-sm font-medium transition-colors duration-150 hover:text-ink ${
                servicesOpen || pathname.startsWith("/services") ? "text-ink" : "text-ink-muted"
              }`}
              aria-expanded={servicesOpen}
              data-active={servicesOpen || pathname.startsWith("/services")}
              onClick={() => setServicesOpen((open) => !open)}
            >
              <span>Services</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-150 ${servicesOpen ? "rotate-180" : ""}`}
                aria-hidden="true"
              />
            </button>

            <div
              className="dropdown-panel absolute left-1/2 top-full mt-2 w-[38rem] -translate-x-1/2 border border-rule bg-paper-raised p-6 shadow-[0_20px_48px_rgba(18,21,28,0.12)]"
              data-open={servicesOpen}
              aria-hidden={!servicesOpen}
            >
              <div className="grid grid-cols-2 gap-x-8 gap-y-6">
                {SERVICE_GROUPS.map((group) => (
                  <div key={group.id}>
                    <p className="mb-2.5 border-b border-rule pb-1.5 text-xs font-semibold tracking-[0.08em] text-gold">
                      {group.label}
                    </p>
                    <ul className="space-y-1">
                      {SERVICES.filter((service) => service.group === group.id).map((service) => (
                        <li key={service.slug}>
                          <Link
                            href={`/services/${service.slug}`}
                            tabIndex={servicesOpen ? 0 : -1}
                            className="flex items-center justify-between py-1.5 text-sm text-ink-muted transition-colors duration-150 hover:text-ink"
                          >
                            <span>{service.title}</span>
                            <ArrowUpRight className="h-3.5 w-3.5 opacity-40" aria-hidden="true" />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
              <div className="mt-6 flex items-center justify-between border-t border-rule pt-4 text-sm">
                <span className="text-ink-muted">Not sure which practice fits?</span>
                <div className="flex items-center gap-5">
                  <Link
                    href="/#scope-estimator"
                    tabIndex={servicesOpen ? 0 : -1}
                    className="font-medium text-gold hover:underline underline-offset-4"
                  >
                    Estimate scope
                  </Link>
                  <Link
                    href="/services"
                    tabIndex={servicesOpen ? 0 : -1}
                    className="font-semibold text-ink hover:text-gold"
                  >
                    All practices →
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {NAV_LINKS.filter((link) => link.label !== "Services").map((link) => {
            const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
            return (
              <Link
                key={link.href}
                href={link.href}
                data-active={active}
                className={`nav-link shrink-0 whitespace-nowrap py-2 text-sm font-medium transition-colors duration-150 hover:text-ink ${
                  active ? "text-ink" : "text-ink-muted"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action (Desktop) / Menu Toggle (Mobile) */}
        <div className="flex shrink-0 items-center">
          <div className="hidden lg:block">
            <Button href="/contact" className="px-4 py-2.5 text-sm">
              Start a project
            </Button>
          </div>
          <button
            type="button"
            className="flex h-11 w-11 items-center justify-center border border-rule text-ink transition-colors hover:border-gold hover:text-gold lg:hidden"
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={menuOpen}
            aria-controls={menuId}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </Container>

      {menuOpen ? (
        <div id={menuId} className="border-t border-rule bg-paper lg:hidden">
          <Container className="flex max-h-[calc(100vh-4rem)] flex-col gap-6 overflow-y-auto py-6">
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                openCommandSearch();
              }}
              className="flex w-full items-center justify-between gap-3 rounded-sm border border-rule bg-paper-raised px-3.5 py-2.5 text-left text-xs text-ink-muted transition-colors hover:border-gold hover:text-ink"
            >
              <span className="inline-flex items-center gap-2">
                <Search className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
                <span>Search practices, case studies, FAQs, calculators...</span>
              </span>
              <span className="font-mono text-[10px] tabular-nums">⌘K</span>
            </button>

            <div className="grid gap-5 sm:grid-cols-2">
              {SERVICE_GROUPS.map((group) => (
                <div key={group.id}>
                  <p className="mb-2 border-b border-rule pb-1 text-xs font-semibold tracking-[0.08em] text-gold">
                    {group.label}
                  </p>
                  <ul className="space-y-1.5">
                    {SERVICES.filter((service) => service.group === group.id).map((service) => (
                      <li key={service.slug}>
                        <Link
                          href={`/services/${service.slug}`}
                          className="block py-1 text-sm text-ink transition-colors hover:text-gold"
                        >
                          {service.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <div className="flex flex-col gap-2 border-t border-rule pt-4">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="py-1.5 font-display text-xl text-ink transition-colors hover:text-gold"
                >
                  {link.label}
                </Link>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-rule pt-5">
              <Button href="/contact">Start a project</Button>
              <ThemeToggle variant="segmented" />
            </div>
          </Container>
        </div>
      ) : null}
    </header>
  );
}

import type { Metadata } from "next";
import { DM_Sans, JetBrains_Mono, Outfit } from "next/font/google";
import { CommandSearch } from "@/components/interactive/CommandSearch";
import { BackToTopButton } from "@/components/layout/BackToTopButton";
import { CookieBanner } from "@/components/layout/CookieBanner";
import { CurrencyProvider } from "@/components/layout/CurrencyProvider";
import { DeploymentStatusBanner } from "@/components/layout/DeploymentStatusBanner";
import { ExecutiveBriefProvider } from "@/components/layout/ExecutiveBriefProvider";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { ThemeProvider } from "@/components/layout/ThemeProvider";
import { WhatsAppWidget } from "@/components/layout/WhatsAppWidget";
import { JsonLd } from "@/components/seo/JsonLd";
import { getGlobalSearchIndex } from "@/lib/search-index";
import { localBusinessJsonLd, organizationJsonLd, pageMetadata } from "@/lib/seo";
import "./globals.css";

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-ui",
  display: "swap",
});

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-serif",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono-face",
  display: "swap",
});

export const metadata: Metadata = {
  ...pageMetadata({
    title: "EL-HUB VENTURES | Web & Mobile Engineering Firm",
    description:
      "EL-HUB VENTURES designs, ships, and scales production web apps, mobile products, cloud systems, and technical SEO for teams in Nigeria, Canada, the UK, Cameroon, and globally.",
    path: "/",
  }),
  metadataBase: new URL("https://www.elhubventures.com"),
  manifest: "/manifest.webmanifest",
  icons: {
    icon: "/assets/images/favicon.png",
    apple: "/assets/images/favicon.png",
  },
};

const themeInitScript = `
(function() {
  try {
    var stored = localStorage.getItem('elhub-theme');
    var dark = stored === 'dark' || (!stored && window.matchMedia('(prefers-color-scheme: dark)').matches);
    var theme = dark ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', theme);
    if (dark) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  } catch (e) {}
})();
`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const jsonLd = organizationJsonLd();
  const searchIndex = getGlobalSearchIndex();

  return (
    <html
      lang="en"
      data-theme="light"
      suppressHydrationWarning
      className={`${dmSans.variable} ${outfit.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen bg-paper font-sans text-ink antialiased">
        <ThemeProvider>
          <CurrencyProvider>
            <ExecutiveBriefProvider>
              <a href="#main-content" className="skip-link print:hidden">
                Skip to main content
              </a>
              <div className="print:hidden">
                <SiteHeader />
                <DeploymentStatusBanner />
              </div>
              <main id="main-content">{children}</main>
              <div className="print:hidden">
                <SiteFooter />
                <CookieBanner />
                <BackToTopButton />
                <WhatsAppWidget />
              </div>
              <CommandSearch items={searchIndex} />
            </ExecutiveBriefProvider>
          </CurrencyProvider>
        </ThemeProvider>
        <JsonLd data={jsonLd} />
        <JsonLd data={localBusinessJsonLd()} />
      </body>
    </html>
  );
}

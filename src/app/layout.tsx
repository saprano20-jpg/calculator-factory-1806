import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { GoogleAnalytics } from "@/components/GoogleAnalytics";
import { JsonLd } from "@/components/JsonLd";
import { calculatorGroups } from "@/lib/calculator-groups";
import { getSiteUrl } from "@/lib/site";
import "./globals.css";

const appUrl = getSiteUrl();
const gaId = process.env.NEXT_PUBLIC_GA_ID;

const siteDescription = "Бесплатные онлайн-калькуляторы для бизнеса, финансов, строительства, здоровья, дома и авто.";

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: {
    default: "Calculator Factory - бесплатные онлайн-калькуляторы",
    template: "%s | Calculator Factory"
  },
  description: siteDescription,
  alternates: {
    canonical: appUrl
  },
  openGraph: {
    title: "Calculator Factory",
    description: siteDescription,
    type: "website",
    url: appUrl,
    siteName: "Calculator Factory"
  },
  twitter: {
    card: "summary",
    title: "Calculator Factory",
    description: siteDescription
  }
};

const mainNav = [
  { href: "/", label: "Главная" },
  { href: "/tools", label: "Все калькуляторы" },
  ...calculatorGroups.slice(0, 4).map((group) => ({
    href: `/category/${group.slug}`,
    label: group.navLabel
  }))
];

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Calculator Factory",
  url: appUrl
};

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Calculator Factory",
  url: appUrl,
  inLanguage: "ru",
  description: siteDescription
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="ru">
      <body>
        <JsonLd id="organization-json-ld" data={organizationJsonLd} />
        <JsonLd id="website-json-ld" data={websiteJsonLd} />
        <GoogleAnalytics measurementId={gaId} />
        <header className="border-b border-black/10 bg-[#f7f5ef]/82 backdrop-blur-xl">
          <nav className="page-shell flex min-h-16 flex-col gap-3 py-3 lg:flex-row lg:items-center lg:justify-between">
            <Link href="/" className="font-display text-lg font-black tracking-normal">
              Calculator Factory
            </Link>
            <div className="flex flex-wrap items-center gap-2 text-sm font-bold text-[#415054]">
              {mainNav.map((item) => (
                <Link className="secondary-button px-3 py-2" href={item.href} key={item.href}>
                  {item.label}
                </Link>
              ))}
            </div>
          </nav>
        </header>
        {children}
        <footer className="mt-8 border-t border-black/10 bg-[#f7f5ef]/82">
          <nav className="page-shell grid gap-4 py-8 text-sm font-bold text-[#415054] md:grid-cols-[1fr_auto] md:items-start">
            <div>
              <p className="font-display text-lg font-black text-[#101314]">Calculator Factory</p>
              <p className="mt-2 max-w-sm font-medium leading-6 text-[#667275]">
                Нишевый каталог бесплатных калькуляторов с формулами, PDF-таблицами, рекламными слотами и партнерскими предложениями.
              </p>
            </div>
            <div className="flex max-w-3xl flex-wrap gap-3">
              {mainNav.map((item) => (
                <Link className="secondary-button px-3 py-2" href={item.href} key={`footer-${item.href}`}>
                  {item.label}
                </Link>
              ))}
              <Link className="secondary-button px-3 py-2" href="/contact">
                Контакты
              </Link>
              <Link className="secondary-button px-3 py-2" href="/privacy">
                Политика
              </Link>
              <Link className="secondary-button px-3 py-2" href="/terms">
                Условия
              </Link>
            </div>
          </nav>
        </footer>
      </body>
    </html>
  );
}

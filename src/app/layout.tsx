import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { GoogleAnalytics } from "@/components/GoogleAnalytics";
import { JsonLd } from "@/components/JsonLd";
import { getSiteUrl } from "@/lib/site";
import "./globals.css";

const appUrl = getSiteUrl();
const gaId = process.env.NEXT_PUBLIC_GA_ID;

export const metadata: Metadata = {
  title: {
    default: "Calculator Factory",
    template: "%s | Calculator Factory"
  },
  description: "A focused microsite for niche calculators, estimates and practical business tools."
};

const mainNav = [
  { href: "/projects", label: "Проекты" },
  { href: "/tools", label: "Инструменты" },
  { href: "/product", label: "PDF" },
  { href: "/catalog", label: "Каталог" }
];

const footerNav = [
  { href: "/projects", label: "Все микропроекты" },
  { href: "/tools", label: "Калькуляторы и генераторы" },
  { href: "/category/business-ideas", label: "Бизнес-идеи" },
  { href: "/category/calculators", label: "Калькуляторы" },
  { href: "/category/documents", label: "Документы" },
  { href: "/category/checklists", label: "Чек-листы" },
  { href: "/category/templates", label: "Шаблоны" },
  { href: "/product", label: "PDF-продукт" },
  { href: "/checkout", label: "Checkout" },
  { href: "/about", label: "О проекте" },
  { href: "/contact", label: "Контакты" },
  { href: "/privacy", label: "Политика" },
  { href: "/terms", label: "Условия" }
];

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="ru">
      <body>
        <JsonLd id="organization-json-ld" data={organizationJsonLd} />
        <JsonLd id="website-json-ld" data={websiteJsonLd} />
        <GoogleAnalytics measurementId={gaId} />
        <header className="border-b border-black/10 bg-[#f7f5ef]/82 backdrop-blur-xl">
          <nav className="page-shell flex min-h-16 flex-col gap-3 py-3 md:flex-row md:items-center md:justify-between">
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
              <p className="mt-2 max-w-sm font-medium leading-6 text-[#667275]">Один кодовый движок для десятков нишевых SEO-сайтов из JSON.</p>
            </div>
            <div className="flex max-w-3xl flex-wrap gap-3">
              {footerNav.map((item) => (
                <Link className="secondary-button px-3 py-2" href={item.href} key={item.href}>
                  {item.label}
                </Link>
              ))}
            </div>
          </nav>
        </footer>
      </body>
    </html>
  );
}

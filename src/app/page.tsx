import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Calculator, FileDown, Search, Sparkles } from "lucide-react";
import { AdSlot } from "@/components/AdSlot";
import { JsonLd } from "@/components/JsonLd";
import { MicroProjectCard } from "@/components/microprojects/MicroProjectCard";
import { SubscribeForm } from "@/components/SubscribeForm";
import { calculatorGroups } from "@/lib/calculator-groups";
import { getProjectsByCategory, getToolProjects } from "@/lib/microprojects";
import { getSiteUrl } from "@/lib/site";

const baseUrl = getSiteUrl();
const siteDescription = "Бесплатные онлайн-калькуляторы для бизнеса, финансов, строительства и здоровья: формулы, быстрые расчеты, PDF-таблицы и полезные подсказки.";

export const metadata: Metadata = {
  title: "Бесплатные онлайн-калькуляторы для бизнеса, финансов, строительства и здоровья",
  description: siteDescription,
  alternates: {
    canonical: baseUrl
  },
  openGraph: {
    title: "Calculator Factory - бесплатные онлайн-калькуляторы",
    description: siteDescription,
    type: "website",
    url: baseUrl,
    siteName: "Calculator Factory"
  }
};

export default function HomePage() {
  const calculators = getToolProjects();
  const featuredCalculators = calculators.slice(0, 6);
  const itemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Популярные онлайн-калькуляторы",
    itemListElement: featuredCalculators.map((calculator, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: `${baseUrl}/tools/${calculator.slug}`,
      name: calculator.title
    }))
  };

  return (
    <main>
      <JsonLd id="home-calculator-list-json-ld" data={itemListJsonLd} />

      <section className="page-shell grid gap-8 py-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-center lg:py-14">
        <div className="space-y-7">
          <div className="inline-flex items-center gap-2 rounded-md border border-black/10 bg-white/70 px-3 py-2 text-sm font-bold text-[#415054]">
            <Calculator size={16} aria-hidden />
            {calculators.length} бесплатных калькуляторов
          </div>
          <div className="space-y-5">
            <h1 className="font-display text-4xl font-black leading-[1.04] tracking-normal text-[#101314] sm:text-6xl">
              Бесплатные онлайн-калькуляторы для бизнеса, финансов, строительства и здоровья
            </h1>
            <p className="max-w-2xl text-lg leading-8 text-[#526266]">
              Calculator Factory помогает быстро посчитать маржу, налоги, материалы, калории, расходы на авто, домашний бюджет и десятки других задач без таблиц и сложных формул.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link className="primary-button" href="/tools">
              Все калькуляторы
              <ArrowRight size={17} aria-hidden />
            </Link>
            <Link className="secondary-button" href="/category/business">
              Бизнес-калькуляторы
              <ArrowRight size={17} aria-hidden />
            </Link>
          </div>
        </div>

        <div className="grid gap-4">
          <AdSlot label="Рекламный блок на главной Calculator Factory" />
          <SubscribeForm
            source="calculator-factory-home"
            title="Новые калькуляторы и PDF-формулы"
            description="Получайте новые калькуляторы, таблицы формул и подборки расчетов для бизнеса, ремонта, финансов и здоровья."
            successMessage="Готово. Пришлем новые калькуляторы и PDF-таблицы формул."
          />
        </div>
      </section>

      <section className="page-shell grid gap-5 pb-12">
        <div className="flex flex-col justify-between gap-3 md:flex-row md:items-end">
          <div>
            <p className="text-sm font-black uppercase tracking-normal text-[#667275]">Категории</p>
            <h2 className="mt-2 font-display text-3xl font-black sm:text-4xl">Разделы калькуляторов</h2>
          </div>
          <Link className="secondary-button w-fit" href="/tools">
            Открыть каталог
            <Search size={16} aria-hidden />
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {calculatorGroups.map((group) => {
            const count = getProjectsByCategory(group.slug).length;

            return (
              <Link className="surface-card group grid gap-4 p-5 transition hover:-translate-y-0.5 hover:shadow-xl" href={`/category/${group.slug}`} key={group.slug}>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-black uppercase tracking-normal text-[#667275]">{count} страниц</p>
                    <h3 className="mt-2 font-display text-2xl font-black leading-tight">{group.title}</h3>
                  </div>
                  <Sparkles className="text-[#0f6b47]" size={22} aria-hidden />
                </div>
                <p className="text-sm leading-6 text-[#526266]">{group.description}</p>
                <span className="inline-flex items-center gap-2 text-sm font-black text-[#0f6b47]">
                  Смотреть раздел
                  <ArrowRight className="transition group-hover:translate-x-1" size={15} aria-hidden />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="page-shell grid gap-5 pb-12">
        <div className="flex flex-col justify-between gap-3 md:flex-row md:items-end">
          <div>
            <p className="text-sm font-black uppercase tracking-normal text-[#667275]">Популярное</p>
            <h2 className="mt-2 font-display text-3xl font-black sm:text-4xl">Калькуляторы с быстрым результатом</h2>
          </div>
          <Link className="secondary-button w-fit" href="/tools">
            Все {calculators.length}
            <ArrowRight size={16} aria-hidden />
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {featuredCalculators.map((project) => (
            <MicroProjectCard href={`/tools/${project.slug}`} key={project.slug} project={project} />
          ))}
        </div>
      </section>

      <section className="page-shell grid gap-4 pb-12 md:grid-cols-[1fr_0.72fr]">
        <div className="soft-panel rounded-md p-6">
          <div className="flex items-start gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-md bg-[#34d399]/20 text-[#0f6b47]">
              <FileDown size={20} aria-hidden />
            </span>
            <div>
              <h2 className="font-display text-2xl font-black">PDF-таблицы формул</h2>
              <p className="mt-2 leading-7 text-[#526266]">
                У каждой страницы есть CTA на скачивание PDF-таблицы с формулой, полями и подсказками. Это заготовка для будущих лид-магнитов и платных мини-продуктов.
              </p>
            </div>
          </div>
        </div>
        <AdSlot label="Affiliate slot для финансового или строительного сервиса" />
      </section>
    </main>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BarChart3, Database, MapPin } from "lucide-react";
import { AdSlot } from "@/components/AdSlot";
import { LeadForm } from "@/components/LeadForm";
import { LeadMagnet } from "@/components/LeadMagnet";
import { SubscribeForm } from "@/components/SubscribeForm";
import { businessIdeas } from "@/data/business-ideas";
import { getCatalogStats } from "@/lib/catalog";
import { formatCompactMoney, formatMonths, formatRange } from "@/lib/format";

export const metadata: Metadata = {
  title: "Какой бизнес открыть с вашим бюджетом?",
  description:
    "Подберите бизнес-идею под бюджет, страну, город, опыт и свободное время. Каталог из 1000 идей, PDF бизнес-планы и план запуска."
};

const popularPlanEntries = [
  { label: "ПВЗ Ozon", slug: "ozon-pvz" },
  { label: "ПВЗ Wildberries", slug: "wildberries-pvz" },
  { label: "автомойка", slug: "car-wash" },
  { label: "кофейня", slug: "coffee-to-go" },
  { label: "вендинг", slug: "vending-snacks" },
  { label: "студия маникюра", slug: "nail-studio" },
  { label: "мини спортзал", slug: "gym-mini" },
  { label: "барбершоп", slug: "barber-corner" },
  { label: "шиномонтаж", slug: "tire-service" },
  { label: "клининг", slug: "cleaning-service" },
  { label: "микрозелень", slug: "microgreens-farm" },
  { label: "строительный брокер", slug: "small-repair-brigade" }
];

const popularPlans = popularPlanEntries.flatMap((entry) => {
  const idea = businessIdeas.find((candidate) => candidate.slug === entry.slug);

  return idea ? [{ ...entry, idea }] : [];
});

export default async function HomePage() {
  const { categories, total } = await getCatalogStats();

  return (
    <main>
      <section id="podbor" className="page-shell grid gap-8 py-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-start lg:py-14">
        <div className="reveal space-y-7">
          <div className="inline-flex items-center gap-2 rounded-md border border-black/10 bg-white/70 px-3 py-2 text-sm font-bold text-[#415054]">
            <Database size={16} aria-hidden />
            {total} идей в каталоге
          </div>
          <div className="space-y-5">
            <h1 className="font-display text-4xl font-black leading-[1.04] tracking-normal text-[#101314] sm:text-6xl">
              Какой бизнес открыть с вашим бюджетом?
            </h1>
            <p className="max-w-xl text-lg leading-8 text-[#526266]">
              Подберите реалистичные варианты по капиталу, городу, опыту и времени. MVP считает совпадение и сразу ведет на SEO-страницы идей.
            </p>
          </div>
          <div className="grid gap-3 text-sm font-bold text-[#415054] sm:grid-cols-3">
            <div className="surface-card p-4">
              <BarChart3 className="mb-3 text-[#0f6b47]" size={20} aria-hidden />
              Подбор по окупаемости
            </div>
            <div className="surface-card p-4">
              <MapPin className="mb-3 text-[#7c5015]" size={20} aria-hidden />
              Учет локального спроса
            </div>
            <Link className="surface-card flex items-center justify-between gap-3 p-4" href="/catalog">
              Каталог идей <ArrowRight size={18} aria-hidden />
            </Link>
          </div>
        </div>

        <LeadForm />
      </section>

      <section className="page-shell grid gap-5 pb-12">
        <div className="flex flex-col justify-between gap-3 md:flex-row md:items-end">
          <div>
            <p className="text-sm font-black uppercase tracking-normal text-[#667275]">SEO-подборка</p>
            <h2 className="mt-2 font-display text-3xl font-black sm:text-4xl">Популярные бизнес-планы</h2>
          </div>
          <Link className="secondary-button w-fit" href="/product">
            Купить PDF-план
            <ArrowRight size={16} aria-hidden />
          </Link>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {popularPlans.map(({ label, idea }) => (
            <Link className="surface-card group grid gap-4 p-5 transition hover:-translate-y-0.5 hover:shadow-xl" href={`/business/${idea.slug}`} key={idea.slug}>
              <div>
                <p className="text-sm font-black uppercase tracking-normal text-[#667275]">{idea.category}</p>
                <h3 className="mt-2 font-display text-2xl font-black leading-tight">{label}</h3>
                <p className="mt-2 line-clamp-2 text-sm leading-6 text-[#526266]">{idea.description}</p>
              </div>
              <dl className="grid gap-2 text-sm text-[#415054]">
                <div className="flex items-center justify-between gap-3">
                  <dt>Инвестиции</dt>
                  <dd className="font-black text-[#101314]">{formatRange(idea.investmentMin, idea.investmentMax, formatCompactMoney)}</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt>Окупаемость</dt>
                  <dd className="font-black text-[#101314]">{formatMonths(idea.paybackMonthsMin, idea.paybackMonthsMax)}</dd>
                </div>
              </dl>
              <span className="inline-flex items-center gap-2 text-sm font-black text-[#0f6b47]">
                Открыть бизнес-план
                <ArrowRight className="transition group-hover:translate-x-1" size={15} aria-hidden />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="page-shell grid gap-6 pb-12">
        <AdSlot />
        <div className="grid gap-4 md:grid-cols-[1fr_0.72fr]">
          <div className="surface-card p-5">
            <p className="text-sm font-black uppercase tracking-normal text-[#667275]">Категории</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {categories.map((category) => (
                <span key={category} className="rounded-md border border-black/10 bg-white/64 px-3 py-2 text-sm font-bold text-[#415054]">
                  {category}
                </span>
              ))}
            </div>
          </div>
          <SubscribeForm source="home-bottom" />
        </div>
        <LeadMagnet source="home-small-city-pdf" />
      </section>
    </main>
  );
}

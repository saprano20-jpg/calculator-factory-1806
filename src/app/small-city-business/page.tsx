import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Building2, MapPin } from "lucide-react";
import { LeadMagnet } from "@/components/LeadMagnet";
import { businessIdeas } from "@/data/business-ideas";
import { formatCompactMoney, formatRange } from "@/lib/format";

export const metadata: Metadata = {
  title: "100 бизнес-идей для маленького города",
  description: "Подборка 100 бизнес-идей для маленького города: услуги, еда, производство, аренда, здоровье, маркетплейсы и локальные ниши."
};

const smallCityIdeas = [...businessIdeas]
  .sort((a, b) => {
    const aLocal = a.online ? 1 : 0;
    const bLocal = b.online ? 1 : 0;

    return aLocal - bLocal || a.investmentMin - b.investmentMin;
  })
  .slice(0, 100);

export default function SmallCityBusinessPage() {
  return (
    <main className="page-shell grid gap-8 py-10">
      <section className="grid gap-5 md:grid-cols-[0.85fr_1.15fr] md:items-end">
        <div>
          <p className="flex items-center gap-2 text-sm font-black uppercase tracking-normal text-[#667275]">
            <MapPin size={16} aria-hidden />
            SEO-страница
          </p>
          <h1 className="mt-3 font-display text-4xl font-black leading-tight sm:text-6xl">
            100 бизнес-идей для маленького города
          </h1>
        </div>
        <p className="text-lg leading-8 text-[#526266]">
          Идеи с упором на локальный спрос, понятные расходы и быстрый старт. Для точного подбора лучше ввести бюджет, город, опыт и доступное время.
        </p>
      </section>

      <section className="grid gap-4 lg:grid-cols-[1fr_360px]">
        <div className="grid gap-3">
          {smallCityIdeas.map((idea, index) => (
            <Link
              className="surface-card grid gap-3 p-4 transition hover:-translate-y-0.5 hover:shadow-panel sm:grid-cols-[44px_1fr_auto]"
              href={`/business/${idea.slug}`}
              key={idea.slug}
            >
              <span className="grid size-11 place-items-center rounded-md bg-[#34d399]/20 font-black text-[#0f6b47]">
                {index + 1}
              </span>
              <span>
                <span className="font-display text-lg font-black">{idea.title}</span>
                <span className="mt-1 flex flex-wrap items-center gap-2 text-sm text-[#526266]">
                  <Building2 size={15} aria-hidden />
                  {idea.category}
                  <span className="text-[#9a8f7b]">/</span>
                  {formatRange(idea.investmentMin, idea.investmentMax, formatCompactMoney)}
                </span>
              </span>
              <span className="secondary-button self-center">
                Открыть <ArrowRight size={15} aria-hidden />
              </span>
            </Link>
          ))}
        </div>

        <aside className="grid h-fit gap-4">
          <LeadMagnet source="small-city-business-page" />
          <Link className="primary-button" href="/#podbor">
            Перейти к подбору бизнеса
            <ArrowRight size={16} aria-hidden />
          </Link>
        </aside>
      </section>
    </main>
  );
}

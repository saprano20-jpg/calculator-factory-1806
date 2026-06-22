import type { Metadata } from "next";
import { AdSlot } from "@/components/AdSlot";
import { CatalogExplorer } from "@/components/CatalogExplorer";
import { getCatalogStats } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Каталог бизнес-идей",
  description: "1000 бизнес-идей с инвестициями, окупаемостью, прибылью, рисками, сложностью и категориями."
};

export default async function CatalogPage() {
  const { categories, ideas, total } = await getCatalogStats();

  return (
    <main className="page-shell grid gap-8 py-10">
      <section className="grid gap-5 md:grid-cols-[0.8fr_1.2fr] md:items-end">
        <div>
          <p className="text-sm font-black uppercase tracking-normal text-[#667275]">Каталог</p>
          <h1 className="mt-2 font-display text-4xl font-black leading-tight">1000 бизнес-идей</h1>
        </div>
        <p className="text-base leading-7 text-[#526266]">
          Для каждой идеи есть описание, инвестиции, окупаемость, прибыль, риски, сложность и категория.
          Используйте поиск и фильтры, чтобы быстро найти подходящий бизнес под стартовый капитал.
        </p>
      </section>

      <div className="flex flex-wrap gap-2">
        <span className="rounded-md bg-[#101314] px-3 py-2 text-sm font-black text-white">{total} всего</span>
        {categories.map((category) => (
          <span key={category} className="rounded-md border border-black/10 bg-white/70 px-3 py-2 text-sm font-bold text-[#415054]">
            {category}
          </span>
        ))}
      </div>

      <AdSlot label="Рекламный слот каталога" />
      <CatalogExplorer ideas={ideas} />
    </main>
  );
}

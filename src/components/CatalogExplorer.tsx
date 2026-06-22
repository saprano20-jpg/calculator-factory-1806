"use client";

import { useMemo, useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import { BusinessCard } from "@/components/BusinessCard";
import type { BusinessIdea } from "@/data/business-ideas";
import { formatCompactMoney, formatRange } from "@/lib/format";

type InvestmentFilter = "all" | "under-100000" | "100000-500000" | "over-500000";

const investmentFilters: Array<{
  label: string;
  value: InvestmentFilter;
}> = [
  { label: "Все бюджеты", value: "all" },
  { label: "до 100 000 ₽", value: "under-100000" },
  { label: "100 000-500 000 ₽", value: "100000-500000" },
  { label: "500 000 ₽+", value: "over-500000" }
];

const searchAliases: Record<string, string[]> = {
  "вайлд": ["wild", "wildberries", "вайлдберриз"],
  "вайлдберриз": ["wild", "wildberries", "вайлд"],
  "кафе": ["кофе", "кофейня", "coffee", "cafe"],
  "кофейня": ["кофе", "кофейная", "coffee", "coffee-to-go", "mobile-coffee-cart"],
  "кофейни": ["кофе", "кофейная", "coffee", "coffee-to-go", "mobile-coffee-cart"],
  "микро": ["micro", "микро"],
  "озон": ["ozon", "озон"],
  "ozon": ["ozon", "озон"],
  "wild": ["wild", "wildberries", "вайлдберриз"]
};

function normalizeSearchText(value: string) {
  return value
    .toLocaleLowerCase("ru-RU")
    .replace(/ё/g, "е")
    .replace(/[–—]/g, "-");
}

function getSearchTerms(query: string) {
  const normalizedQuery = normalizeSearchText(query.trim());

  if (normalizedQuery.length === 0) {
    return [];
  }

  return Array.from(new Set([normalizedQuery, ...(searchAliases[normalizedQuery] ?? [])].map(normalizeSearchText)));
}

function matchesInvestmentFilter(idea: BusinessIdea, filter: InvestmentFilter) {
  if (filter === "under-100000") {
    return idea.investmentMin < 100_000;
  }

  if (filter === "100000-500000") {
    return idea.investmentMin >= 100_000 && idea.investmentMin < 500_000;
  }

  if (filter === "over-500000") {
    return idea.investmentMin >= 500_000;
  }

  return true;
}

export function CatalogExplorer({ ideas }: { ideas: BusinessIdea[] }) {
  const [query, setQuery] = useState("");
  const [investmentFilter, setInvestmentFilter] = useState<InvestmentFilter>("all");

  const filteredIdeas = useMemo(() => {
    const searchTerms = getSearchTerms(query);

    return ideas.filter((idea) => {
      const searchableText = normalizeSearchText(`${idea.title} ${idea.slug} ${idea.description} ${idea.category}`);
      const matchesQuery = searchTerms.length === 0 || searchTerms.some((term) => searchableText.includes(term));

      return matchesQuery && matchesInvestmentFilter(idea, investmentFilter);
    });
  }, [ideas, investmentFilter, query]);

  return (
    <section className="grid gap-5">
      <div className="surface-card grid gap-4 p-5 lg:grid-cols-[1fr_auto] lg:items-end">
        <label className="grid gap-2">
          <span className="flex items-center gap-2 text-sm font-black uppercase tracking-normal text-[#667275]">
            <Search size={16} aria-hidden />
            Поиск по названию, описанию и категории
          </span>
          <input
            className="h-14 rounded-md border border-black/10 bg-white/80 px-4 text-base font-bold text-[#101314] outline-none transition placeholder:text-[#8b9a9d] focus:border-[#0f6b47] focus:ring-4 focus:ring-[#34d399]/20"
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Например: Ozon, микрозелень, Telegram, клининг..."
            type="search"
            value={query}
          />
        </label>

        <div className="grid gap-2">
          <span className="text-sm font-black uppercase tracking-normal text-[#667275]">Найдено идей</span>
          <div className="grid h-14 min-w-36 place-items-center rounded-md bg-[#101314] px-5 font-display text-2xl font-black text-white">
            {filteredIdeas.length}
          </div>
        </div>
      </div>

      <div className="surface-card flex flex-wrap items-center gap-2 p-4">
        <span className="flex items-center gap-2 pr-1 text-sm font-black uppercase tracking-normal text-[#667275]">
          <SlidersHorizontal size={16} aria-hidden />
          Стартовые вложения
        </span>
        {investmentFilters.map((filter) => {
          const isActive = investmentFilter === filter.value;

          return (
            <button
              className={
                isActive
                  ? "rounded-md bg-[#101314] px-3 py-2 text-sm font-black text-white"
                  : "rounded-md border border-black/10 bg-white/70 px-3 py-2 text-sm font-bold text-[#415054] transition hover:border-[#0f6b47]/40 hover:text-[#101314]"
              }
              key={filter.value}
              onClick={() => setInvestmentFilter(filter.value)}
              type="button"
            >
              {filter.label}
            </button>
          );
        })}
      </div>

      {filteredIdeas.length > 0 ? (
        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredIdeas.map((idea) => (
            <BusinessCard key={idea.slug} idea={idea} />
          ))}
        </section>
      ) : (
        <section className="surface-card grid gap-3 p-8 text-center">
          <h2 className="font-display text-3xl font-black">Ничего не найдено</h2>
          <p className="mx-auto max-w-xl text-base leading-7 text-[#526266]">
            Попробуйте изменить поисковый запрос или выбрать другой диапазон стартовых вложений.
          </p>
          <p className="text-sm font-bold text-[#667275]">
            В каталоге есть идеи от {formatRange(0, 100_000, formatCompactMoney)} до форматов с капиталом 500 000 ₽+.
          </p>
        </section>
      )}
    </section>
  );
}

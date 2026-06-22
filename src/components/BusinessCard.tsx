import Link from "next/link";
import { ArrowRight, Banknote, CalendarPlus, Clock3, Gauge } from "lucide-react";
import type { BusinessIdea } from "@/data/business-ideas";
import { difficultyLabel, formatCompactMoney, formatMonths, formatRange } from "@/lib/format";

type BusinessCardProps = {
  idea: BusinessIdea & { score?: number; reasons?: string[] };
};

export function BusinessCard({ idea }: BusinessCardProps) {
  return (
    <article className="surface-card reveal flex h-full flex-col justify-between gap-5 p-5">
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="mb-2 text-xs font-black uppercase tracking-normal text-[#667275]">
              {idea.category}
            </p>
            <h3 className="font-display text-xl font-black leading-tight">{idea.title}</h3>
          </div>
          {typeof idea.score === "number" ? (
            <span className="rounded-md bg-[#34d399]/20 px-2.5 py-1 text-sm font-black text-[#0f6b47]">
              {idea.score}%
            </span>
          ) : null}
        </div>

        <p className="line-clamp-3 text-sm leading-6 text-[#526266]">{idea.description}</p>

        {idea.reasons && idea.reasons.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {idea.reasons.map((reason) => (
              <span key={reason} className="rounded-md bg-[#f4b860]/24 px-2.5 py-1 text-xs font-bold text-[#6f4b17]">
                {reason}
              </span>
            ))}
          </div>
        ) : null}
      </div>

      <dl className="grid gap-3 text-sm text-[#415054]">
        <div className="flex items-center justify-between gap-3">
          <dt className="flex items-center gap-2">
            <Banknote size={16} aria-hidden /> Инвестиции
          </dt>
          <dd className="font-black text-[#101314]">
            {formatRange(idea.investmentMin, idea.investmentMax, formatCompactMoney)}
          </dd>
        </div>
        <div className="flex items-center justify-between gap-3">
          <dt className="flex items-center gap-2">
            <Clock3 size={16} aria-hidden /> Окупаемость
          </dt>
          <dd className="font-black text-[#101314]">
            {formatMonths(idea.paybackMonthsMin, idea.paybackMonthsMax)}
          </dd>
        </div>
        <div className="flex items-center justify-between gap-3">
          <dt className="flex items-center gap-2">
            <Gauge size={16} aria-hidden /> Сложность
          </dt>
          <dd className="font-black text-[#101314]">{difficultyLabel(idea.difficulty)}</dd>
        </div>
      </dl>

      <div className="grid gap-2">
        <Link href={`/business/${idea.slug}/plan`} className="primary-button w-full">
          <CalendarPlus size={16} aria-hidden />
          Создать план запуска
        </Link>
        <Link href={`/business/${idea.slug}`} className="secondary-button w-full">
          Подробнее <ArrowRight size={16} aria-hidden />
        </Link>
      </div>
    </article>
  );
}

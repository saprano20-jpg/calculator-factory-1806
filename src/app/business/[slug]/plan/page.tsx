import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeft, BadgeCheck, Banknote, CalendarDays, ClipboardCheck, CreditCard, Download, ShieldAlert, TrendingUp } from "lucide-react";
import { AdSlot } from "@/components/AdSlot";
import { SubscribeForm } from "@/components/SubscribeForm";
import { getBusinessIdeaBySlug } from "@/lib/catalog";
import { formatMoney, formatMonths, formatRange } from "@/lib/format";
import { generateLaunchPlan } from "@/lib/launch-plan";

export const dynamic = "force-dynamic";
export const revalidate = 0;

type PlanPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: PlanPageProps): Promise<Metadata> {
  const { slug } = await params;
  const idea = await getBusinessIdeaBySlug(slug);

  if (!idea) {
    return {
      title: "План запуска не найден"
    };
  }

  return {
    title: `План запуска: ${idea.title}`,
    description: `AI-план запуска бизнеса "${idea.title}" на 30 дней: расходы, риски, окупаемость и чек-лист.`
  };
}

export default async function BusinessPlanPage({ params }: PlanPageProps) {
  const { slug } = await params;
  const idea = await getBusinessIdeaBySlug(slug);

  if (!idea) {
    notFound();
  }

  const plan = await generateLaunchPlan(idea);

  return (
    <main className="page-shell grid gap-8 py-10">
      <Link className="secondary-button w-fit" href={`/business/${idea.slug}`}>
        <ArrowLeft size={16} aria-hidden />
        Вернуться к идее
      </Link>

      <section className="grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="space-y-7">
          <div className="space-y-4">
            <div className="inline-flex w-fit items-center gap-2 rounded-md border border-black/10 bg-white/72 px-3 py-2 text-sm font-black text-[#415054]">
              <BadgeCheck size={16} aria-hidden />
              {plan.source === "ai" ? "AI-план" : "AI-ready план"}
            </div>
            <div>
              <p className="text-sm font-black uppercase tracking-normal text-[#667275]">План запуска</p>
              <h1 className="mt-3 font-display text-4xl font-black leading-tight sm:text-6xl">
                {idea.title}: 30 дней до запуска
              </h1>
            </div>
            <p className="max-w-3xl text-lg leading-8 text-[#526266]">{plan.summary}</p>
          </div>

          <section className="grid gap-4 md:grid-cols-3">
            <Metric icon={<Banknote size={19} aria-hidden />} label="Ориентир инвестиций" value={formatMoney(plan.paybackForecast.initialInvestment)} />
            <Metric icon={<TrendingUp size={19} aria-hidden />} label="Прогноз прибыли" value={`${formatMoney(plan.paybackForecast.monthlyProfit)} / мес.`} />
            <Metric icon={<CalendarDays size={19} aria-hidden />} label="Окупаемость" value={formatMonths(plan.paybackForecast.paybackMonths, plan.paybackForecast.paybackMonths)} />
          </section>

          <section className="surface-card p-5">
            <div className="flex items-center gap-3">
              <CalendarDays className="text-[#0f6b47]" size={22} aria-hidden />
              <h2 className="font-display text-2xl font-black">Пошаговый план на 30 дней</h2>
            </div>
            <div className="mt-5 grid gap-3">
              {plan.days.map((day) => (
                <article key={day.day} className="rounded-md border border-black/10 bg-white/64 p-4">
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                    <h3 className="font-display text-lg font-black">
                      День {day.day}. {day.title}
                    </h3>
                  </div>
                  <ul className="mt-3 grid gap-2 text-sm leading-6 text-[#526266]">
                    {day.actions.map((action) => (
                      <li key={action} className="flex gap-2">
                        <span className="mt-2 size-1.5 shrink-0 rounded-full bg-[#34d399]" />
                        <span>{action}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </section>

          <section className="grid gap-4 lg:grid-cols-2">
            <div className="surface-card p-5">
              <div className="flex items-center gap-3">
                <Banknote className="text-[#7c5015]" size={22} aria-hidden />
                <h2 className="font-display text-2xl font-black">Список расходов</h2>
              </div>
              <div className="mt-5 grid gap-3">
                {plan.expenses.map((expense) => (
                  <div key={expense.name} className="rounded-md border border-black/10 bg-white/64 p-4">
                    <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                      <p className="font-black">{expense.name}</p>
                      <p className="font-display text-lg font-black">
                        {formatRange(expense.amountMin, expense.amountMax)}
                      </p>
                    </div>
                    <p className="mt-2 text-sm leading-6 text-[#526266]">{expense.note}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="surface-card p-5">
              <div className="flex items-center gap-3">
                <ShieldAlert className="text-red-700" size={22} aria-hidden />
                <h2 className="font-display text-2xl font-black">Основные риски</h2>
              </div>
              <div className="mt-5 grid gap-3">
                {plan.risks.map((risk) => (
                  <div key={risk.risk} className="rounded-md border border-black/10 bg-white/64 p-4">
                    <p className="font-black">{risk.risk}</p>
                    <p className="mt-2 text-sm leading-6 text-[#526266]">{risk.mitigation}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="surface-card p-5">
            <div className="flex items-center gap-3">
              <TrendingUp className="text-[#0f6b47]" size={22} aria-hidden />
              <h2 className="font-display text-2xl font-black">Прогноз окупаемости</h2>
            </div>
            <div className="mt-5 grid gap-4 md:grid-cols-3">
              <Metric label="Инвестиции" value={formatMoney(plan.paybackForecast.initialInvestment)} />
              <Metric label="Прибыль" value={`${formatMoney(plan.paybackForecast.monthlyProfit)} / мес.`} />
              <Metric label="Срок" value={formatMonths(plan.paybackForecast.paybackMonths, plan.paybackForecast.paybackMonths)} />
            </div>
            <ul className="mt-5 grid gap-2 text-sm leading-6 text-[#526266]">
              {plan.paybackForecast.assumptions.map((assumption) => (
                <li key={assumption} className="flex gap-2">
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-[#f4b860]" />
                  <span>{assumption}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <aside className="grid h-fit gap-4">
          <Link className="primary-button" href={`/business/${idea.slug}/pdf`}>
            <Download size={18} aria-hidden />
            Скачать PDF-план
          </Link>
          <Link className="secondary-button" href={`/business/${idea.slug}/checkout`}>
            <CreditCard size={18} aria-hidden />
            Купить PDF-план
          </Link>
          <section className="surface-card p-5">
            <div className="flex items-center gap-3">
              <ClipboardCheck className="text-[#0f6b47]" size={22} aria-hidden />
              <h2 className="font-display text-2xl font-black">Чек-лист запуска</h2>
            </div>
            <ul className="mt-5 grid gap-3 text-sm leading-6 text-[#415054]">
              {plan.checklist.map((item) => (
                <li key={item} className="flex gap-3">
                  <span className="mt-1 grid size-5 shrink-0 place-items-center rounded-md bg-[#34d399]/20 text-xs font-black text-[#0f6b47]">
                    ✓
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>
          <SubscribeForm source={`launch-plan-${idea.slug}`} />
          <AdSlot label="Партнерский оффер для запуска" />
        </aside>
      </section>
    </main>
  );
}

function Metric({ icon, label, value }: { icon?: ReactNode; label: string; value: string }) {
  return (
    <div className="surface-card p-5">
      {icon ? <div className="mb-4 grid size-10 place-items-center rounded-md bg-[#34d399]/20 text-[#0f6b47]">{icon}</div> : null}
      <p className="text-sm font-bold text-[#526266]">{label}</p>
      <p className="mt-1 font-display text-xl font-black leading-tight">{value}</p>
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, FileText, Sparkles, Zap } from "lucide-react";
import { LeadMagnet } from "@/components/LeadMagnet";

export const metadata: Metadata = {
  title: "Готовые бизнес-планы",
  description: "Тарифы проекта Бизнес по бюджету: бесплатный подбор, PDF-план и расширенный план запуска."
};

const plans = [
  {
    title: "Бесплатно",
    price: "$0",
    description: "Подбор бизнес-идеи под бюджет, город, опыт и время.",
    features: ["Подбор из 1000 идей", "SEO-страницы идей", "Базовый AI-ready план запуска"],
    href: "/#podbor",
    cta: "Подобрать бизнес",
    icon: Zap
  },
  {
    title: "PDF-план",
    price: "$9",
    description: "Готовый PDF с планом запуска конкретной бизнес-идеи.",
    features: ["30-дневный план", "Расходы и риски", "Прогноз окупаемости", "Чек-лист запуска"],
    href: "/checkout",
    cta: "Купить PDF-план",
    icon: FileText,
    featured: true
  },
  {
    title: "Расширенный план",
    price: "$29",
    description: "Более глубокий план с каналами продаж, гипотезами и финансовым сценарием.",
    features: ["Все из PDF-плана", "3 сценария запуска", "План продаж", "Приоритетные риски и метрики"],
    href: "/checkout",
    cta: "Запросить расширенный план",
    icon: Sparkles
  }
];

export default function PricingPage() {
  return (
    <main className="page-shell grid gap-8 py-10">
      <section className="grid gap-5 md:grid-cols-[0.9fr_1.1fr] md:items-end">
        <div>
          <p className="text-sm font-black uppercase tracking-normal text-[#667275]">Монетизация</p>
          <h1 className="mt-3 font-display text-4xl font-black leading-tight sm:text-6xl">
            Готовые бизнес-планы
          </h1>
        </div>
        <p className="text-lg leading-8 text-[#526266]">
          Первый коммерческий слой MVP: бесплатный подбор собирает спрос, PDF-план продает быстрый результат, расширенный план повышает средний чек.
        </p>
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        {plans.map((plan) => {
          const Icon = plan.icon;

          return (
            <article
              className={plan.featured ? "soft-panel grid gap-5 rounded-md p-5 ring-2 ring-[#34d399]" : "surface-card grid gap-5 p-5"}
              key={plan.title}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-display text-2xl font-black">{plan.title}</p>
                  <p className="mt-2 text-sm leading-6 text-[#526266]">{plan.description}</p>
                </div>
                <span className="grid size-11 shrink-0 place-items-center rounded-md bg-[#34d399]/20 text-[#0f6b47]">
                  <Icon size={21} aria-hidden />
                </span>
              </div>

              <p className="font-display text-5xl font-black">{plan.price}</p>

              <ul className="grid gap-3 text-sm leading-6 text-[#415054]">
                {plan.features.map((feature) => (
                  <li className="flex gap-3" key={feature}>
                    <span className="mt-1 grid size-5 shrink-0 place-items-center rounded-md bg-[#34d399]/20 text-[#0f6b47]">
                      <Check size={14} aria-hidden />
                    </span>
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              <Link className={plan.featured ? "primary-button mt-auto" : "secondary-button mt-auto"} href={plan.href}>
                {plan.cta}
                <ArrowRight size={16} aria-hidden />
              </Link>
            </article>
          );
        })}
      </section>

      <div id="lead-magnet">
        <LeadMagnet source="pricing-pdf-lead" />
      </div>
    </main>
  );
}

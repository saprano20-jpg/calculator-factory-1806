import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { ArrowLeft, Banknote, CalendarPlus, Clock3, CreditCard, Gauge, TrendingUp } from "lucide-react";
import Link from "next/link";
import { businessIdeas, requestedBusinessPageSlugs, type BusinessIdea } from "@/data/business-ideas";
import { AdSlot } from "@/components/AdSlot";
import { BusinessCard } from "@/components/BusinessCard";
import { SubscribeForm } from "@/components/SubscribeForm";
import { getAllBusinessIdeas, getBusinessIdeaBySlug } from "@/lib/catalog";
import { difficultyLabel, experienceLabel, formatMoney, formatMonths, formatRange } from "@/lib/format";

type BusinessPageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  const slugs = new Set([...requestedBusinessPageSlugs, ...businessIdeas.map((idea) => idea.slug)]);

  return Array.from(slugs).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: BusinessPageProps): Promise<Metadata> {
  const { slug } = await params;
  const idea = await getBusinessIdeaBySlug(slug);

  if (!idea) {
    return {
      title: "Бизнес-идея не найдена"
    };
  }

  return {
    title: idea.title,
    description: `${idea.title}: инвестиции ${formatRange(idea.investmentMin, idea.investmentMax)}, окупаемость ${formatMonths(idea.paybackMonthsMin, idea.paybackMonthsMax)}, прибыль ${formatRange(idea.profitMonthlyMin, idea.profitMonthlyMax)}.`
  };
}

export default async function BusinessPage({ params }: BusinessPageProps) {
  const { slug } = await params;
  const idea = await getBusinessIdeaBySlug(slug);

  if (!idea) {
    notFound();
  }

  const allIdeas = await getAllBusinessIdeas();
  const relatedIdeas = allIdeas
    .filter((candidate) => candidate.category === idea.category && candidate.slug !== idea.slug)
    .slice(0, 3);
  const launchSteps = buildBusinessLaunchSteps(idea);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: idea.title,
    description: idea.description,
    url: `/business/${idea.slug}`,
    about: idea.category
  };

  return (
    <main className="page-shell grid gap-8 py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <Link className="secondary-button w-fit" href="/">
        <ArrowLeft size={16} aria-hidden />
        Назад на главную
      </Link>

      <section className="grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <div>
            <p className="text-sm font-black uppercase tracking-normal text-[#667275]">{idea.category}</p>
            <h1 className="mt-3 font-display text-4xl font-black leading-tight sm:text-6xl">{idea.title}</h1>
          </div>

          <p className="max-w-3xl text-lg leading-8 text-[#526266]">{idea.description}</p>

          <section className="grid gap-4 md:grid-cols-2">
            <Metric icon={<Banknote size={19} aria-hidden />} label="Инвестиции" value={formatRange(idea.investmentMin, idea.investmentMax)} />
            <Metric icon={<Clock3 size={19} aria-hidden />} label="Окупаемость" value={formatMonths(idea.paybackMonthsMin, idea.paybackMonthsMax)} />
            <Metric icon={<TrendingUp size={19} aria-hidden />} label="Прибыль в месяц" value={formatRange(idea.profitMonthlyMin, idea.profitMonthlyMax)} />
            <Metric icon={<Gauge size={19} aria-hidden />} label="Сложность" value={difficultyLabel(idea.difficulty)} />
          </section>

          <section className="surface-card p-5">
            <h2 className="font-display text-2xl font-black">Риски</h2>
            <p className="mt-3 leading-7 text-[#526266]">{idea.risks}</p>
          </section>

          <section className="surface-card p-5">
            <h2 className="font-display text-2xl font-black">Профиль запуска</h2>
            <dl className="mt-4 grid gap-3 text-sm text-[#415054] sm:grid-cols-3">
              <div>
                <dt className="font-bold">Опыт</dt>
                <dd className="mt-1 font-black text-[#101314]">{experienceLabel(idea.experienceLevel)}</dd>
              </div>
              <div>
                <dt className="font-bold">Время</dt>
                <dd className="mt-1 font-black text-[#101314]">от {idea.hoursPerWeekMin} ч/нед.</dd>
              </div>
              <div>
                <dt className="font-bold">Формат</dt>
                <dd className="mt-1 font-black text-[#101314]">{idea.online ? "Онлайн/гибрид" : "Офлайн"}</dd>
              </div>
            </dl>
          </section>

          <section className="surface-card p-5">
            <h2 className="font-display text-2xl font-black">Пошаговый план запуска</h2>
            <ol className="mt-4 grid gap-3">
              {launchSteps.map((step, index) => (
                <li className="flex gap-3 rounded-md border border-black/10 bg-white/64 p-4" key={step}>
                  <span className="grid size-8 shrink-0 place-items-center rounded-md bg-[#34d399]/20 text-sm font-black text-[#0f6b47]">
                    {index + 1}
                  </span>
                  <span className="leading-7 text-[#526266]">{step}</span>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <aside className="grid h-fit gap-4">
          <Link className="primary-button" href={`/business/${idea.slug}/plan`}>
            <CalendarPlus size={18} aria-hidden />
            Получить бесплатный план запуска
          </Link>
          <Link className="secondary-button" href={`/business/${idea.slug}/checkout`}>
            <CreditCard size={18} aria-hidden />
            Купить PDF бизнес-план за $9
          </Link>
          <SubscribeForm source={`business-${idea.slug}`} />
          <AdSlot label="Партнерский оффер" />
          <div className="surface-card p-5">
            <p className="text-sm font-bold text-[#526266]">Минимальный капитал</p>
            <p className="mt-2 font-display text-3xl font-black">{formatMoney(idea.investmentMin)}</p>
          </div>
        </aside>
      </section>

      {relatedIdeas.length > 0 ? (
        <section className="grid gap-4">
          <h2 className="font-display text-3xl font-black">Похожие идеи</h2>
          <div className="grid gap-4 md:grid-cols-3">
            {relatedIdeas.map((relatedIdea) => (
              <BusinessCard key={relatedIdea.slug} idea={relatedIdea} />
            ))}
          </div>
        </section>
      ) : null}
    </main>
  );
}

function Metric({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <div className="surface-card p-5">
      <div className="mb-4 grid size-10 place-items-center rounded-md bg-[#34d399]/20 text-[#0f6b47]">
        {icon}
      </div>
      <p className="text-sm font-bold text-[#526266]">{label}</p>
      <p className="mt-1 font-display text-2xl font-black">{value}</p>
    </div>
  );
}

function buildBusinessLaunchSteps(idea: BusinessIdea) {
  const salesChannel = idea.online
    ? "подготовить Telegram, лендинг или другой онлайн-канал продаж"
    : "подобрать локацию, поставщиков и локальные каналы привлечения клиентов";

  return [
    `Проверить спрос на "${idea.title}": изучить конкурентов, цены, аудиторию и частые причины отказа клиентов.`,
    `Посчитать стартовый бюджет: заложить вложения от ${formatMoney(idea.investmentMin)}, резерв и ежемесячные расходы.`,
    `Собрать минимальное предложение: описать продукт, цену, формат работы и первые преимущества для клиента.`,
    `Запустить первые продажи: ${salesChannel}, собрать заявки и проверить фактическую конверсию.`,
    "Через 2-4 недели пересчитать экономику, убрать лишние расходы и масштабировать только рабочие каналы."
  ];
}

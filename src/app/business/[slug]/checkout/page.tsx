import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowRight, CheckCircle2, FileText, Lock, ShieldCheck, Sparkles } from "lucide-react";
import { TelegramStarsCheckoutButton } from "@/components/TelegramStarsCheckoutButton";
import { businessIdeas } from "@/data/business-ideas";
import { buildDigitalProduct, demoPdfSlugs, isDemoPdfSlug } from "@/lib/digital-product";
import { formatMoney } from "@/lib/format";
import { getBusinessIdeaBySlug } from "@/lib/catalog";
import { telegramStarsAmount, telegramStarsPriceLabel } from "@/lib/telegram-stars";

type BusinessCheckoutPageProps = {
  params: Promise<{ slug: string }>;
};

export const dynamic = "force-dynamic";
export const revalidate = 0;

const checkoutSteps = [
  {
    title: "Шаг 1.",
    text: "Нажмите оплату Telegram Stars."
  },
  {
    title: "Шаг 2.",
    text: `Оплатите ${telegramStarsPriceLabel} в Telegram.`
  },
  {
    title: "Шаг 3.",
    text: "Получите ссылку на полный PDF от бота."
  }
];

export async function generateMetadata({ params }: BusinessCheckoutPageProps): Promise<Metadata> {
  const { slug } = await params;
  const idea = await getBusinessIdeaBySlug(slug);

  if (!idea) {
    return {
      title: "PDF бизнес-план не найден"
    };
  }

  return {
    title: `Полный PDF-план: ${idea.title}`,
    description: `Скачать полный бизнес-план по идее ${idea.title}: 30-дневный план, расходы, риски, чек-лист и первые продажи.`
  };
}

export default async function BusinessCheckoutPage({ params }: BusinessCheckoutPageProps) {
  const { slug } = await params;
  const idea = await getBusinessIdeaBySlug(slug);

  if (!idea) {
    notFound();
  }

  const product = buildDigitalProduct(idea);
  const demoIdeas = businessIdeas.filter((candidate) => demoPdfSlugs.includes(candidate.slug));
  const isDemo = isDemoPdfSlug(idea.slug);

  return (
    <main className="page-shell grid gap-8 py-10">
      <Link className="secondary-button w-fit" href={`/business/${idea.slug}/plan`}>
        <ArrowLeft size={16} aria-hidden />
        Назад к плану
      </Link>

      <section className="grid gap-5 md:grid-cols-[0.85fr_1.15fr] md:items-end">
        <div>
          <p className="text-sm font-black uppercase tracking-normal text-[#667275]">Telegram Stars</p>
          <h1 className="mt-3 font-display text-4xl font-black leading-tight sm:text-6xl">
            Купить PDF бизнес-план: {idea.title}
          </h1>
        </div>
        <p className="text-lg leading-8 text-[#526266]">
          Оплата идет через Telegram Stars. После успешной оплаты бот отправляет ссылку на полный PDF бизнес-план с расчетами,
          чек-листом запуска и планом первых продаж.
        </p>
      </section>

      <section className="grid gap-3 md:grid-cols-3">
        {checkoutSteps.map((step) => (
          <article className="surface-card p-5" key={step.title}>
            <p className="text-sm font-black uppercase tracking-normal text-[#667275]">{step.title}</p>
            <p className="mt-2 font-display text-2xl font-black">{step.text}</p>
          </article>
        ))}
      </section>

      <section className="grid gap-4 lg:grid-cols-[1fr_380px]">
        <div className="grid gap-4">
          <article className="soft-panel grid gap-5 rounded-md p-5 sm:p-6">
            <div className="flex items-start gap-4">
              <span className="grid size-12 shrink-0 place-items-center rounded-md bg-[#34d399]/20 text-[#0f6b47]">
                <FileText size={22} aria-hidden />
              </span>
              <div>
                <p className="font-display text-2xl font-black">{product.title}</p>
                <p className="mt-2 text-sm leading-6 text-[#526266]">{product.subtitle}</p>
              </div>
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              <Feature title="PDF бизнес-план" items={product.pdfBusinessPlan.slice(0, 3)} />
              <Feature title="Финансовая модель" items={product.financialModel.slice(0, 4).map((row) => `${row.metric}: ${row.value}`)} />
              <Feature title="Чек-лист запуска" items={product.launchChecklist.slice(0, 5)} />
              <Feature title="Первые действия" items={product.firstActions.slice(0, 5)} />
            </div>

            <div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-center">
              <TelegramStarsCheckoutButton slug={idea.slug} starsAmount={telegramStarsAmount} />
              <Link className="secondary-button justify-center" href={`/business/${idea.slug}/pdf`}>
                Скачать первые 2 страницы
                <ArrowRight size={16} aria-hidden />
              </Link>
            </div>

            {isDemo ? (
              <Link className="secondary-button w-fit" href={`/business/${idea.slug}/pdf?access=demo-full`}>
                Скачать полный demo PDF
                <ArrowRight size={16} aria-hidden />
              </Link>
            ) : (
              <p className="flex items-center gap-2 text-sm font-bold text-[#526266]">
                <Lock size={16} aria-hidden />
                Полный PDF доступен только по подписанной ссылке после оплаты.
              </p>
            )}
          </article>

          <section className="surface-card grid gap-4 p-5">
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-1 text-[#0f6b47]" size={22} aria-hidden />
              <div>
                <h2 className="font-display text-2xl font-black">Как работает оплата</h2>
                <p className="mt-2 text-sm leading-6 text-[#526266]">
                  Сервер создает invoice через Telegram Bot API. Telegram проводит платеж Stars, а webhook сайта подтверждает
                  оплату и отправляет ссылку на PDF.
                </p>
              </div>
            </div>
            <ul className="grid gap-3 text-sm leading-6 text-[#415054]">
              {[
                "Валюта платежа: XTR / Telegram Stars.",
                `Цена полного PDF: ${telegramStarsPriceLabel}.`,
                "Ссылка на полный PDF активна 7 дней.",
                "Если оплата не завершена, полный PDF не открывается."
              ].map((item) => (
                <li className="flex gap-3" key={item}>
                  <CheckCircle2 className="mt-0.5 shrink-0 text-[#0f6b47]" size={17} aria-hidden />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <aside className="grid h-fit gap-4">
          <section className="surface-card p-5">
            <p className="text-sm font-bold text-[#526266]">Цена полного PDF</p>
            <p className="mt-2 font-display text-5xl font-black">{telegramStarsPriceLabel}</p>
            <p className="mt-3 text-sm leading-6 text-[#526266]">
              Полный PDF включает бизнес-план, финансовую модель, расходы, чек-лист, риски и окупаемость.
            </p>
          </section>
          <section className="surface-card p-5">
            <div className="flex items-center gap-3">
              <Sparkles className="text-[#0f6b47]" size={20} aria-hidden />
              <p className="font-display text-xl font-black">Demo PDF для 10 бизнесов</p>
            </div>
            <div className="mt-4 grid gap-2">
              {demoIdeas.map((demoIdea) => (
                <Link className="secondary-button justify-between" href={`/business/${demoIdea.slug}/pdf?access=demo-full`} key={demoIdea.slug}>
                  {demoIdea.title}
                  <ArrowRight size={15} aria-hidden />
                </Link>
              ))}
            </div>
          </section>
          <section className="surface-card p-5">
            <p className="text-sm font-bold text-[#526266]">Средние инвестиции в выбранную идею</p>
            <p className="mt-2 font-display text-3xl font-black">
              {formatMoney(Math.round((idea.investmentMin + idea.investmentMax) / 2))}
            </p>
          </section>
        </aside>
      </section>
    </main>
  );
}

function Feature({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="rounded-md border border-black/10 bg-white/64 p-4">
      <p className="font-black">{title}</p>
      <ul className="mt-3 grid gap-2 text-sm leading-6 text-[#526266]">
        {items.map((item) => (
          <li className="flex gap-2" key={item}>
            <span className="mt-2 size-1.5 shrink-0 rounded-full bg-[#34d399]" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

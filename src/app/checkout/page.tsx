import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, CheckCircle2, CreditCard, FileText, ShieldCheck } from "lucide-react";
import { TelegramStarsCheckoutButton } from "@/components/TelegramStarsCheckoutButton";
import { getBusinessIdeaBySlug } from "@/lib/catalog";
import { buildDigitalProduct } from "@/lib/digital-product";
import { getMicroProjectBySlug, getProductProjects } from "@/lib/microprojects";
import { telegramStarsAmount, telegramStarsPriceLabel } from "@/lib/telegram-stars";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Универсальная checkout-страница для PDF-продуктов MicroProject Factory и существующих бизнес-планов."
};

type CheckoutPageProps = {
  searchParams: Promise<{ business?: string; product?: string }>;
};

const checkoutSteps = [
  "Проверьте выбранный PDF-продукт и состав материалов.",
  "Выберите mock-download для MVP или активный Telegram Stars сценарий для бизнес-плана.",
  "После оплаты или тестовой выгрузки перейдите на страницу успеха."
];

export default async function CheckoutPage({ searchParams }: CheckoutPageProps) {
  const { business, product } = await searchParams;
  const microProject = product ? getMicroProjectBySlug(product) : getProductProjects()[0] ?? null;

  if (business) {
    const idea = (await getBusinessIdeaBySlug(business)) ?? (await getBusinessIdeaBySlug("ozon-pvz"));

    if (idea) {
      const businessProduct = buildDigitalProduct(idea);

      return (
        <CheckoutShell
          aside={
            <section className="surface-card p-5">
              <p className="text-sm font-bold text-[#526266]">Цена полного PDF</p>
              <p className="mt-2 font-display text-5xl font-black">{telegramStarsPriceLabel}</p>
              <p className="mt-3 text-sm leading-6 text-[#526266]">Оплата идет через Telegram Stars, полный PDF выдается после подтверждения.</p>
            </section>
          }
          description={businessProduct.subtitle}
          primaryAction={<TelegramStarsCheckoutButton slug={idea.slug} starsAmount={telegramStarsAmount} />}
          secondaryAction={
            <Link className="secondary-button justify-center" href={`/business/${idea.slug}/pdf`}>
              Скачать preview PDF
              <ArrowRight size={16} aria-hidden />
            </Link>
          }
          title={businessProduct.title}
        />
      );
    }
  }

  if (!microProject) {
    return (
      <main className="page-shell grid min-h-[60vh] place-items-center py-10">
        <section className="surface-card max-w-xl p-6 text-center">
          <h1 className="font-display text-3xl font-black">PDF-продукт не найден</h1>
          <Link className="primary-button mt-5" href="/projects">
            Вернуться к проектам
            <ArrowRight size={16} aria-hidden />
          </Link>
        </section>
      </main>
    );
  }

  return (
    <CheckoutShell
      aside={
        <section className="surface-card p-5">
          <p className="text-sm font-bold text-[#526266]">Цена PDF-продукта</p>
          <p className="mt-2 font-display text-5xl font-black">
            {microProject.pdfProduct.price} {microProject.pdfProduct.currency}
          </p>
          <p className="mt-3 text-sm leading-6 text-[#526266]">В MVP доступна мгновенная PDF-выгрузка. Платежный провайдер подключается отдельно для каждой ниши.</p>
        </section>
      }
      description={microProject.pdfProduct.description}
      primaryAction={
        <Link className="primary-button justify-center" href={`/projects/${microProject.slug}/pdf`}>
          Скачать PDF-версию
          <ArrowRight size={16} aria-hidden />
        </Link>
      }
      secondaryAction={
        <Link className="secondary-button justify-center" href={`/success?product=${microProject.slug}`}>
          Mock checkout success
          <ArrowRight size={16} aria-hidden />
        </Link>
      }
      title={microProject.pdfProduct.title}
    />
  );
}

function CheckoutShell({
  aside,
  description,
  primaryAction,
  secondaryAction,
  title
}: {
  aside: ReactNode;
  description: string;
  primaryAction: ReactNode;
  secondaryAction: ReactNode;
  title: string;
}) {
  return (
    <main className="page-shell grid gap-8 py-10">
      <section className="grid gap-5 md:grid-cols-[0.85fr_1.15fr] md:items-end">
        <div>
          <p className="text-sm font-black uppercase tracking-normal text-[#667275]">Checkout</p>
          <h1 className="mt-3 font-display text-4xl font-black leading-tight sm:text-6xl">{title}</h1>
        </div>
        <p className="text-lg leading-8 text-[#526266]">{description}</p>
      </section>

      <section className="grid gap-3 md:grid-cols-3">
        {checkoutSteps.map((step, index) => (
          <article className="surface-card p-5" key={step}>
            <p className="text-sm font-black uppercase tracking-normal text-[#667275]">Шаг {index + 1}</p>
            <p className="mt-2 font-display text-xl font-black leading-tight">{step}</p>
          </article>
        ))}
      </section>

      <section className="grid gap-4 lg:grid-cols-[1fr_380px]">
        <article className="soft-panel grid gap-5 rounded-md p-5 sm:p-6">
          <div className="flex items-start gap-4">
            <span className="grid size-12 shrink-0 place-items-center rounded-md bg-[#34d399]/20 text-[#0f6b47]">
              <FileText size={22} aria-hidden />
            </span>
            <div>
              <p className="font-display text-2xl font-black">Состав PDF-продукта</p>
              <p className="mt-2 text-sm leading-6 text-[#526266]">Страница, PDF-выгрузка, CTA, партнерский слот, Telegram CTA и место под платный апсейл.</p>
            </div>
          </div>

          <div className="grid gap-3 md:grid-cols-3">
            {["PDF-версия", "SEO-страница", "Монетизация"].map((item) => (
              <div className="rounded-md border border-black/10 bg-white/70 p-4" key={item}>
                <CheckCircle2 className="text-[#0f6b47]" size={18} aria-hidden />
                <p className="mt-3 font-black">{item}</p>
              </div>
            ))}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {primaryAction}
            {secondaryAction}
          </div>
        </article>

        <aside className="grid h-fit gap-4">
          {aside}
          <section className="surface-card p-5">
            <div className="flex items-center gap-3">
              <ShieldCheck className="text-[#0f6b47]" size={22} aria-hidden />
              <h2 className="font-display text-xl font-black">MVP-режим</h2>
            </div>
            <p className="mt-3 text-sm leading-6 text-[#526266]">
              Checkout уже универсален для JSON-продуктов. Подключение реального провайдера можно сделать отдельным слоем по slug продукта.
            </p>
            <div className="mt-4 flex items-center gap-2 text-sm font-bold text-[#526266]">
              <CreditCard size={16} aria-hidden />
              Без тестовых доменных ссылок и без публичной админки.
            </div>
          </section>
        </aside>
      </section>
    </main>
  );
}

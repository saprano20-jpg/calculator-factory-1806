import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, CheckCircle2, FileText, HelpCircle, LifeBuoy, ListChecks, Sparkles, Target } from "lucide-react";
import { JsonLd } from "@/components/JsonLd";
import { demoPdfSlugs } from "@/lib/digital-product";
import { businessIdeas } from "@/data/business-ideas";
import { getSiteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "PDF бизнес-планы для запуска бизнеса",
  description:
    "PDF бизнес-планы с финансовой моделью, чек-листом запуска, первыми действиями и планом проверки спроса. Цена 9 долларов."
};

const included = [
  "PDF бизнес-план под конкретную идею",
  "Финансовая модель с инвестициями, расходами и окупаемостью",
  "Чек-лист запуска",
  "Список первых действий",
  "Краткий план продаж и проверки спроса",
  "Риски и практические способы снизить их"
];

const fit = [
  "Начинающим предпринимателям, которым нужен понятный первый шаг",
  "Тем, кто выбирает между несколькими идеями и хочет сравнить экономику",
  "Людям с ограниченным бюджетом, которым важно не ошибиться со стартовыми расходами",
  "Владельцам локального бизнеса, которые хотят быстро проверить новую нишу"
];

const usage = [
  "Скачайте бесплатные первые 2 страницы и оцените структуру плана",
  "Выберите бизнес-идею и перейдите к checkout",
  "После оплаты получите полный PDF",
  "Используйте чек-лист как план первых 7-30 дней",
  "Обновляйте цифры под свой город, поставщиков и реальный бюджет"
];

const faq = [
  {
    question: "Это готовая франшиза?",
    answer: "Нет. Это цифровой план запуска: структура, расчеты, чек-листы и первые действия. Он помогает принять решение и начать проверку спроса."
  },
  {
    question: "Можно ли использовать PDF без опыта?",
    answer: "Да. Формат специально сделан для начинающих: сначала простая проверка спроса, затем расчет, потом запуск минимальной версии."
  },
  {
    question: "PDF гарантирует прибыль?",
    answer: "Нет. Любой бизнес зависит от города, спроса, исполнения и продаж. PDF помогает снизить риск и структурировать запуск."
  },
  {
    question: "Как проходит оплата?",
    answer: "Checkout создает счет Telegram Stars. После успешной оплаты бот отправляет ссылку на полный PDF бизнес-план."
  }
];

const appUrl = getSiteUrl();

const productJsonLd = {
  "@context": "https://schema.org",
  "@type": "Product",
  name: "PDF бизнес-планы для запуска бизнеса",
  description:
    "Готовые PDF бизнес-планы с финансовой моделью, чек-листом запуска, списком расходов, рисками и первыми действиями.",
  brand: {
    "@type": "Brand",
    name: "Бизнес по бюджету"
  },
  category: "DigitalProduct",
  offers: {
    "@type": "Offer",
    url: `${appUrl}/checkout`,
    priceCurrency: "USD",
    price: "9",
    availability: "https://schema.org/InStock"
  }
};

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faq.map((item) => ({
    "@type": "Question",
    name: item.question,
    acceptedAnswer: {
      "@type": "Answer",
      text: item.answer
    }
  }))
};

export default function ProductPage() {
  const demoIdeas = businessIdeas.filter((idea) => demoPdfSlugs.includes(idea.slug)).slice(0, 6);

  return (
    <main className="page-shell grid gap-8 py-10">
      <JsonLd id="product-json-ld" data={productJsonLd} />
      <JsonLd id="product-faq-json-ld" data={faqJsonLd} />
      <section className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-end">
        <div>
          <p className="text-sm font-black uppercase tracking-normal text-[#667275]">Цифровой продукт</p>
          <h1 className="mt-3 font-display text-4xl font-black leading-tight sm:text-6xl">
            PDF бизнес-планы для запуска бизнеса
          </h1>
        </div>
        <div className="surface-card grid gap-4 p-5">
          <p className="text-lg leading-8 text-[#526266]">
            Полный PDF помогает быстро понять, сколько нужно вложить, какие расходы заложить, что делать в первые дни и какие риски проверить до масштабирования.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link className="primary-button" href="/checkout">
              Купить PDF-план
              <ArrowRight size={16} aria-hidden />
            </Link>
            <Link className="secondary-button" href="/business/ozon-pvz/pdf">
              Скачать демо 2 страницы
              <FileText size={16} aria-hidden />
            </Link>
          </div>
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <TrustBlock icon={<ListChecks size={22} aria-hidden />} title="Что внутри" items={included} />
        <TrustBlock icon={<Target size={22} aria-hidden />} title="Кому подходит" items={fit} />
        <TrustBlock icon={<Sparkles size={22} aria-hidden />} title="Как использовать" items={usage} />
      </section>

      <section className="grid gap-4 lg:grid-cols-[1fr_360px]">
        <div className="surface-card p-5">
          <div className="flex items-center gap-3">
            <FileText className="text-[#0f6b47]" size={22} aria-hidden />
            <h2 className="font-display text-2xl font-black">Примеры страниц PDF</h2>
          </div>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {["Обложка и краткое резюме", "Финансовая модель", "Расходы и риски", "Чек-лист запуска"].map((title, index) => (
              <article className="rounded-md border border-black/10 bg-white/70 p-5" key={title}>
                <p className="text-sm font-black uppercase tracking-normal text-[#667275]">Страница {index + 1}</p>
                <h3 className="mt-2 font-display text-xl font-black">{title}</h3>
                <p className="mt-3 text-sm leading-6 text-[#526266]">
                  Пример блока, который входит в полный PDF: понятный текст, числа, чек-листы и действия без лишней теории.
                </p>
              </article>
            ))}
          </div>
        </div>

        <aside className="grid h-fit gap-4">
          <section className="soft-panel rounded-md p-5">
            <p className="text-sm font-bold text-[#526266]">Цена полного PDF</p>
            <p className="mt-2 font-display text-5xl font-black">$9</p>
            <Link className="primary-button mt-5 w-full" href="/checkout">
              Купить PDF-план
              <ArrowRight size={16} aria-hidden />
            </Link>
          </section>
          <section className="surface-card p-5">
            <p className="font-display text-xl font-black">Demo PDF для 10 бизнесов</p>
            <div className="mt-4 grid gap-2">
              {demoIdeas.map((idea) => (
                <Link className="secondary-button justify-between" href={`/business/${idea.slug}/pdf?access=demo-full`} key={idea.slug}>
                  {idea.title}
                  <ArrowRight size={15} aria-hidden />
                </Link>
              ))}
            </div>
          </section>
        </aside>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <div className="surface-card p-5">
          <div className="flex items-center gap-3">
            <HelpCircle className="text-[#7c5015]" size={22} aria-hidden />
            <h2 className="font-display text-2xl font-black">Частые вопросы</h2>
          </div>
          <div className="mt-5 grid gap-3">
            {faq.map((item) => (
              <article className="rounded-md border border-black/10 bg-white/64 p-4" key={item.question}>
                <h3 className="font-black">{item.question}</h3>
                <p className="mt-2 text-sm leading-6 text-[#526266]">{item.answer}</p>
              </article>
            ))}
          </div>
        </div>

        <div className="surface-card p-5">
          <div className="flex items-center gap-3">
            <LifeBuoy className="text-[#0f6b47]" size={22} aria-hidden />
            <h2 className="font-display text-2xl font-black">Возврат и поддержка</h2>
          </div>
          <div className="mt-5 grid gap-3 text-sm leading-7 text-[#526266]">
            <p>
              Если файл не открылся или вы не получили доступ после оплаты, поддержка помогает восстановить ссылку и отправить PDF повторно.
            </p>
            <p>
              Цифровой продукт не является инвестиционной гарантией. Если возникла техническая проблема с доступом, мы рассматриваем возврат индивидуально.
            </p>
            <Link className="secondary-button w-fit" href="/terms">
              Условия использования
              <ArrowRight size={15} aria-hidden />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}

function TrustBlock({ icon, title, items }: { icon: ReactNode; title: string; items: string[] }) {
  return (
    <section className="surface-card p-5">
      <div className="mb-4 grid size-11 place-items-center rounded-md bg-[#34d399]/20 text-[#0f6b47]">{icon}</div>
      <h2 className="font-display text-2xl font-black">{title}</h2>
      <ul className="mt-4 grid gap-3 text-sm leading-6 text-[#415054]">
        {items.map((item) => (
          <li className="flex gap-3" key={item}>
            <CheckCircle2 className="mt-0.5 shrink-0 text-[#0f6b47]" size={17} aria-hidden />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

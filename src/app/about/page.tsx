import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Calculator, FileDown, Megaphone, Search } from "lucide-react";

export const metadata: Metadata = {
  title: "О проекте Calculator Factory",
  description: "Calculator Factory - нишевый SEO-проект с бесплатными онлайн-калькуляторами, формулами и PDF-таблицами."
};

const sections = [
  {
    icon: Calculator,
    title: "Калькуляторы вместо статей",
    text: "Каждая страница дает интерактивный расчет, формулу, пояснения и FAQ, а не только информационный текст."
  },
  {
    icon: Search,
    title: "SEO по задачам",
    text: "Каталог строится вокруг конкретных поисковых интентов: посчитать маржу, расход материалов, калории, топливо или платеж."
  },
  {
    icon: Megaphone,
    title: "Монетизация",
    text: "На страницах предусмотрены рекламные блоки, affiliate slot, email-подписка и CTA на PDF-таблицу формул."
  }
];

export default function AboutPage() {
  return (
    <main className="page-shell grid gap-8 py-10">
      <section className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-end">
        <div>
          <p className="text-sm font-black uppercase tracking-normal text-[#667275]">О проекте</p>
          <h1 className="mt-3 font-display text-4xl font-black leading-tight sm:text-6xl">
            Calculator Factory - отдельный каталог онлайн-калькуляторов
          </h1>
        </div>
        <div className="surface-card p-5">
          <p className="text-lg leading-8 text-[#526266]">
            Проект помогает быстро решать прикладные задачи: бизнес-расчеты, финансы, стройка, здоровье, дом и авто. Все страницы генерируются из JSON и работают как самостоятельные SEO-лендинги.
          </p>
          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <Link className="primary-button" href="/tools">
              Открыть калькуляторы
              <ArrowRight size={16} aria-hidden />
            </Link>
            <Link className="secondary-button" href="/category/finance">
              Финансовые расчеты
              <FileDown size={16} aria-hidden />
            </Link>
          </div>
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        {sections.map((section) => {
          const Icon = section.icon;

          return (
            <article className="surface-card p-5" key={section.title}>
              <span className="grid size-11 place-items-center rounded-md bg-[#34d399]/20 text-[#0f6b47]">
                <Icon size={22} aria-hidden />
              </span>
              <h2 className="mt-4 font-display text-2xl font-black">{section.title}</h2>
              <p className="mt-3 text-sm leading-7 text-[#526266]">{section.text}</p>
            </article>
          );
        })}
      </section>
    </main>
  );
}

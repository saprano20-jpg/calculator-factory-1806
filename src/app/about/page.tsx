import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BarChart3, CheckCircle2, FileText, ShieldCheck, Target } from "lucide-react";

export const metadata: Metadata = {
  title: "О проекте",
  description:
    "Бизнес по бюджету помогает выбрать бизнес-идею под капитал, город, опыт и время, а затем получить понятный PDF-план запуска."
};

const principles = [
  "Подбор должен начинаться с бюджета, времени и реальных ограничений пользователя.",
  "Бизнес-идея должна иметь понятную экономику: инвестиции, прибыль, окупаемость и риски.",
  "Первый запуск лучше делать через проверку спроса, а не через большие необратимые расходы.",
  "PDF-план нужен как рабочий документ: чек-лист, первые действия, расходы и риски."
];

const sections = [
  {
    icon: Target,
    title: "Что делает сервис",
    text: "Сервис сопоставляет бюджет, страну, город, опыт и доступные часы в неделю с каталогом бизнес-идей. Пользователь получает варианты, которые реалистичнее подходят под его стартовые условия."
  },
  {
    icon: BarChart3,
    title: "Как устроен подбор",
    text: "Алгоритм учитывает диапазон инвестиций, сложность, окупаемость, потенциальную прибыль и формат запуска. Это не гарантия результата, а практичный фильтр для первичного выбора ниши."
  },
  {
    icon: FileText,
    title: "Зачем нужны PDF-планы",
    text: "PDF-планы превращают идею в последовательность действий: расходы, 30-дневный план, чек-лист запуска, риски и ориентир по окупаемости."
  }
];

export default function AboutPage() {
  return (
    <main className="page-shell grid gap-8 py-10">
      <section className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-end">
        <div>
          <p className="text-sm font-black uppercase tracking-normal text-[#667275]">О проекте</p>
          <h1 className="mt-3 font-display text-4xl font-black leading-tight sm:text-6xl">
            Бизнес по бюджету помогает выбрать идею без лишнего шума
          </h1>
        </div>
        <div className="surface-card p-5">
          <p className="text-lg leading-8 text-[#526266]">
            Мы создаем SaaS для предпринимателей, которые хотят понять, какой бизнес можно открыть с их капиталом,
            городом, опытом и временем. Главная цель проекта - сократить хаос на старте и дать понятный следующий шаг.
          </p>
          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <Link className="primary-button" href="/#podbor">
              Подобрать бизнес
              <ArrowRight size={16} aria-hidden />
            </Link>
            <Link className="secondary-button" href="/product">
              PDF бизнес-планы
              <FileText size={16} aria-hidden />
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

      <section className="soft-panel grid gap-5 rounded-md p-5 sm:p-6">
        <div className="flex items-center gap-3">
          <ShieldCheck className="text-[#0f6b47]" size={24} aria-hidden />
          <h2 className="font-display text-3xl font-black">Принципы продукта</h2>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {principles.map((principle) => (
            <div className="flex gap-3 rounded-md border border-black/10 bg-white/64 p-4" key={principle}>
              <CheckCircle2 className="mt-0.5 shrink-0 text-[#0f6b47]" size={18} aria-hidden />
              <p className="text-sm leading-6 text-[#415054]">{principle}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}

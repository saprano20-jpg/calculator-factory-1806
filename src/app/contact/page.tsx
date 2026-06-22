import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Mail, Megaphone, MessageCircle } from "lucide-react";
import { SubscribeForm } from "@/components/SubscribeForm";

const telegramContactUrl = "https://t.me/hubnovamedia";

export const metadata: Metadata = {
  title: "Контакты Calculator Factory",
  description: "Связь с Calculator Factory: партнерские размещения, новые калькуляторы, рекламные блоки и подписка."
};

const contactOptions = [
  {
    icon: Megaphone,
    title: "Реклама и affiliate",
    text: "Предложите сервис, оффер или нативное размещение для страниц калькуляторов.",
    href: telegramContactUrl,
    cta: "Написать в Telegram"
  },
  {
    icon: MessageCircle,
    title: "Предложить калькулятор",
    text: "Пришлите тему, формулу и нишу, если хотите увидеть новый расчет в каталоге.",
    href: telegramContactUrl,
    cta: "Предложить тему"
  },
  {
    icon: Mail,
    title: "Подписка",
    text: "Оставьте email, чтобы получать новые формулы, PDF-таблицы и подборки калькуляторов.",
    href: "#subscribe",
    cta: "К форме подписки"
  }
];

export default function ContactPage() {
  return (
    <main className="page-shell grid gap-8 py-10">
      <section className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-end">
        <div>
          <p className="text-sm font-black uppercase tracking-normal text-[#667275]">Контакты</p>
          <h1 className="mt-3 font-display text-4xl font-black leading-tight sm:text-6xl">Связаться с Calculator Factory</h1>
        </div>
        <p className="surface-card p-5 text-lg leading-8 text-[#526266]">
          Пишите по вопросам партнерских размещений, новых калькуляторов, ошибок в формулах и предложений по развитию проекта.
        </p>
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        {contactOptions.map((option) => {
          const Icon = option.icon;
          const isExternal = option.href.startsWith("http");

          return (
            <article className="surface-card grid gap-4 p-5" key={option.title}>
              <span className="grid size-11 place-items-center rounded-md bg-[#34d399]/20 text-[#0f6b47]">
                <Icon size={22} aria-hidden />
              </span>
              <div>
                <h2 className="font-display text-2xl font-black">{option.title}</h2>
                <p className="mt-2 text-sm leading-7 text-[#526266]">{option.text}</p>
              </div>
              <Link className="secondary-button justify-between" href={option.href} rel={isExternal ? "noreferrer" : undefined} target={isExternal ? "_blank" : undefined}>
                {option.cta}
                <ArrowRight size={16} aria-hidden />
              </Link>
            </article>
          );
        })}
      </section>

      <section id="subscribe" className="grid gap-4 lg:grid-cols-[1fr_420px] lg:items-start">
        <div className="soft-panel rounded-md p-5 sm:p-6">
          <h2 className="font-display text-3xl font-black">Для чего писать</h2>
          <div className="mt-5 grid gap-3 text-sm leading-7 text-[#526266]">
            <p>Для размещения рекламы или affiliate-оффера укажите тематику, целевую страну и формат.</p>
            <p>Для новой страницы пришлите формулу, поля калькулятора и поисковый запрос.</p>
            <p>Для исправления ошибки укажите URL калькулятора и ожидаемый результат.</p>
          </div>
        </div>
        <SubscribeForm source="contact-page" />
      </section>
    </main>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ExternalLink, Mail, MessageCircle, ShoppingCart } from "lucide-react";
import { SubscribeForm } from "@/components/SubscribeForm";

const telegramContactUrl = "https://t.me/hubnovamedia";

export const metadata: Metadata = {
  title: "Контакты",
  description: "Связаться с проектом Бизнес по бюджету: Telegram, покупка PDF-плана и форма подписки."
};

const contactOptions = [
  {
    icon: MessageCircle,
    title: "Telegram",
    text: "Напишите владельцу проекта, если хотите купить PDF-план, задать вопрос или обсудить партнерство.",
    href: telegramContactUrl,
    cta: "Написать в Telegram",
    external: true
  },
  {
    icon: ShoppingCart,
    title: "Оплата PDF",
    text: "Купите PDF бизнес-план через Telegram Stars. После оплаты бот отправит ссылку на полный PDF.",
    href: "/checkout",
    cta: "Перейти к оплате",
    external: false
  },
  {
    icon: Mail,
    title: "Подписка",
    text: "Оставьте email, чтобы получать материалы по запуску малого бизнеса и обновления каталога.",
    href: "#subscribe",
    cta: "Перейти к форме",
    external: false
  }
];

export default function ContactPage() {
  return (
    <main className="page-shell grid gap-8 py-10">
      <section className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-end">
        <div>
          <p className="text-sm font-black uppercase tracking-normal text-[#667275]">Контакты</p>
          <h1 className="mt-3 font-display text-4xl font-black leading-tight sm:text-6xl">
            Связаться с проектом Бизнес по бюджету
          </h1>
        </div>
        <p className="surface-card p-5 text-lg leading-8 text-[#526266]">
          Для покупки PDF-плана используйте Telegram Stars на странице оплаты. Для вопросов по продукту и партнерских
          предложений можно написать в Telegram.
        </p>
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        {contactOptions.map((option) => {
          const Icon = option.icon;

          return (
            <article className="surface-card grid gap-4 p-5" key={option.title}>
              <span className="grid size-11 place-items-center rounded-md bg-[#34d399]/20 text-[#0f6b47]">
                <Icon size={22} aria-hidden />
              </span>
              <div>
                <h2 className="font-display text-2xl font-black">{option.title}</h2>
                <p className="mt-2 text-sm leading-7 text-[#526266]">{option.text}</p>
              </div>
              <Link
                className={option.external ? "primary-button justify-between" : "secondary-button justify-between"}
                href={option.href}
                rel={option.external ? "noreferrer" : undefined}
                target={option.external ? "_blank" : undefined}
              >
                {option.cta}
                {option.external ? <ExternalLink size={16} aria-hidden /> : <ArrowRight size={16} aria-hidden />}
              </Link>
            </article>
          );
        })}
      </section>

      <section id="subscribe" className="grid gap-4 lg:grid-cols-[1fr_420px] lg:items-start">
        <div className="soft-panel rounded-md p-5 sm:p-6">
          <h2 className="font-display text-3xl font-black">Что можно написать</h2>
          <div className="mt-5 grid gap-3 text-sm leading-7 text-[#526266]">
            <p>Если вы покупаете PDF-план, выберите бизнес-идею и оплатите счет Telegram Stars на странице checkout.</p>
            <p>Если вы хотите партнерство или рекламу, кратко опишите формат сотрудничества и целевую аудиторию.</p>
            <p>Если нашли ошибку в каталоге или хотите предложить новую идею, пришлите название ниши и город.</p>
          </div>
        </div>
        <SubscribeForm source="contact-page" />
      </section>
    </main>
  );
}

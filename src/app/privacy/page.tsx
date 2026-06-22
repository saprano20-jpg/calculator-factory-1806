import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Политика конфиденциальности",
  description: "Политика обработки email, формы подписки и аналитических данных Calculator Factory."
};

export default function PrivacyPage() {
  return (
    <main className="page-shell grid gap-6 py-10">
      <section>
        <p className="text-sm font-black uppercase tracking-normal text-[#667275]">Документы</p>
        <h1 className="mt-3 font-display text-4xl font-black leading-tight">Политика конфиденциальности</h1>
      </section>

      <article className="surface-card grid gap-5 p-5 text-base leading-8 text-[#526266]">
        <p>Calculator Factory собирает email, который пользователь добровольно отправляет через формы подписки.</p>
        <p>Данные используются для отправки новых калькуляторов, PDF-таблиц формул, обновлений каталога и ответов на обращения.</p>
        <p>Мы не публикуем и не продаем персональные данные. Доступ может получать только техническая инфраструктура, необходимая для работы сайта, аналитики и форм.</p>
        <p>Платежные данные на сайте не обрабатываются. Рекламные и affiliate-ссылки могут вести на внешние сервисы с собственными политиками.</p>
        <p>Пользователь может запросить удаление email или прекращение коммуникации через контактную страницу.</p>
      </article>
    </main>
  );
}

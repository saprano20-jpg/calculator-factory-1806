import type { Metadata } from "next";
import { AdminIdeaForm } from "@/components/AdminIdeaForm";

export const metadata: Metadata = {
  title: "Админка",
  description: "Внутренняя страница добавления бизнес-идей.",
  robots: {
    follow: false,
    index: false
  }
};

export default function AdminPage() {
  return (
    <main className="page-shell grid gap-8 py-10">
      <section className="grid gap-4 md:grid-cols-[0.8fr_1.2fr] md:items-end">
        <div>
          <p className="text-sm font-black uppercase tracking-normal text-[#667275]">Админка</p>
          <h1 className="mt-2 font-display text-4xl font-black leading-tight">Добавить бизнес-идею</h1>
        </div>
        <p className="text-base leading-7 text-[#526266]">
          Эта страница закрыта от индексации. Для новых SEO-микропроектов используйте JSON-файлы в `src/data/microprojects`.
        </p>
      </section>

      <AdminIdeaForm />
    </main>
  );
}

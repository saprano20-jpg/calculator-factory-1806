import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { getMicroProjectBySlug } from "@/lib/microprojects";

export const metadata: Metadata = {
  title: "Операция успешно завершена",
  description: "Универсальная success-страница для PDF-продуктов и checkout-сценариев."
};

type SuccessPageProps = {
  searchParams: Promise<{ product?: string }>;
};

export default async function SuccessPage({ searchParams }: SuccessPageProps) {
  const { product } = await searchParams;
  const microProject = product ? getMicroProjectBySlug(product) : null;

  return (
    <main className="page-shell grid min-h-[70vh] place-items-center py-10">
      <section className="soft-panel max-w-2xl rounded-md p-8 text-center">
        <div className="mx-auto grid size-14 place-items-center rounded-md bg-[#34d399]/20 text-[#0f6b47]">
          <CheckCircle2 size={28} aria-hidden />
        </div>
        <h1 className="mt-5 font-display text-4xl font-black">Готово. PDF-продукт доступен.</h1>
        <p className="mt-4 leading-7 text-[#526266]">
          {microProject
            ? `MVP-сценарий для продукта "${microProject.pdfProduct.title}" завершен.`
            : "В production здесь будет персональная ссылка на оплаченный PDF и письмо покупателю."}
        </p>
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          {microProject ? (
            <Link className="primary-button" href={`/projects/${microProject.slug}/pdf`}>
              Скачать PDF
              <ArrowRight size={16} aria-hidden />
            </Link>
          ) : null}
          <Link className="secondary-button" href="/projects">
            Вернуться к проектам
            <ArrowRight size={16} aria-hidden />
          </Link>
        </div>
      </section>
    </main>
  );
}

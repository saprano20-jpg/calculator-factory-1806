import Link from "next/link";

export default function NotFound() {
  return (
    <main className="page-shell grid min-h-[70vh] place-items-center py-10">
      <section className="soft-panel max-w-xl rounded-md p-8 text-center">
        <p className="text-sm font-black uppercase tracking-normal text-[#667275]">404</p>
        <h1 className="mt-3 font-display text-4xl font-black">Страница не найдена</h1>
        <p className="mt-3 leading-7 text-[#526266]">Этой бизнес-идеи нет в каталоге или URL указан с ошибкой.</p>
        <Link className="primary-button mt-6" href="/catalog">
          Открыть каталог
        </Link>
      </section>
    </main>
  );
}

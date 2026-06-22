import Link from "next/link";
import { ArrowRight, Wrench } from "lucide-react";
import { MicroProjectCard } from "@/components/microprojects/MicroProjectCard";
import { getToolProjects } from "@/lib/microprojects";
import { buildCollectionMetadata } from "@/lib/microproject-seo";

export const metadata = buildCollectionMetadata(
  "Инструменты MicroProject Factory",
  "Калькуляторы и генераторы документов, которые создаются из JSON-конфигов без переписывания кода.",
  "/tools"
);

export default function ToolsPage() {
  const tools = getToolProjects();

  return (
    <main className="page-shell grid gap-8 py-10">
      <section className="grid gap-6 lg:grid-cols-[0.85fr_1.15fr] lg:items-end">
        <div>
          <p className="text-sm font-black uppercase tracking-normal text-[#667275]">Tools engine</p>
          <h1 className="mt-3 font-display text-4xl font-black leading-tight sm:text-6xl">Калькуляторы и генераторы</h1>
        </div>
        <div className="surface-card p-5">
          <div className="flex items-center gap-3">
            <Wrench className="text-[#0f6b47]" size={22} aria-hidden />
            <p className="text-lg leading-8 text-[#526266]">Поля, формулы и шаблоны документов описаны в JSON, а интерфейс собирается универсальными компонентами.</p>
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {tools.map((project) => (
          <MicroProjectCard href={`/tools/${project.slug}`} key={project.slug} project={project} />
        ))}
      </section>

      <Link className="secondary-button w-fit" href="/projects">
        Все SEO-страницы
        <ArrowRight size={16} aria-hidden />
      </Link>
    </main>
  );
}

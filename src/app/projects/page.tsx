import Link from "next/link";
import { ArrowRight, Layers3 } from "lucide-react";
import { MicroProjectCard } from "@/components/microprojects/MicroProjectCard";
import { getAllMicroProjects, getCategoryLabel, getCategorySlugs } from "@/lib/microprojects";
import { buildCollectionMetadata } from "@/lib/microproject-seo";

export const metadata = buildCollectionMetadata(
  "MicroProject Factory: все SEO-микропроекты",
  "Каталог JSON-driven микропроектов: бизнес-идеи, калькуляторы, генераторы документов, чек-листы и PDF-шаблоны.",
  "/projects"
);

export default function ProjectsPage() {
  const projects = getAllMicroProjects();
  const categories = getCategorySlugs();

  return (
    <main className="page-shell grid gap-8 py-10">
      <section className="grid gap-6 lg:grid-cols-[0.85fr_1.15fr] lg:items-end">
        <div>
          <p className="text-sm font-black uppercase tracking-normal text-[#667275]">MicroProject Factory</p>
          <h1 className="mt-3 font-display text-4xl font-black leading-tight sm:text-6xl">Все микропроекты из JSON</h1>
        </div>
        <p className="text-lg leading-8 text-[#526266]">
          Один движок собирает SEO-страницы, инструменты, PDF-продукты, перелинковку и монетизацию из конфигов в `src/data/microprojects`.
        </p>
      </section>

      <section className="surface-card p-5">
        <div className="flex items-center gap-3">
          <Layers3 className="text-[#0f6b47]" size={22} aria-hidden />
          <h2 className="font-display text-2xl font-black">Категории</h2>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {categories.map((category) => (
            <Link className="secondary-button" href={`/category/${category}`} key={category}>
              {getCategoryLabel(category)}
              <ArrowRight size={15} aria-hidden />
            </Link>
          ))}
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {projects.map((project) => (
          <MicroProjectCard href={`/projects/${project.slug}`} key={project.slug} project={project} />
        ))}
      </section>
    </main>
  );
}

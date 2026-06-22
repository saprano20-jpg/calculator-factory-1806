import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { MicroProjectCard } from "@/components/microprojects/MicroProjectCard";
import { getCategoryLabel, getCategorySlugs, getProjectsByCategory } from "@/lib/microprojects";
import { buildCollectionMetadata } from "@/lib/microproject-seo";

type CategoryPageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return getCategorySlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: CategoryPageProps) {
  const { slug } = await params;
  const label = getCategoryLabel(slug);

  return buildCollectionMetadata(`${label}: микропроекты`, `Все страницы категории ${label}, собранные из JSON-конфигов MicroProject Factory.`, `/category/${slug}`);
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { slug } = await params;
  const projects = getProjectsByCategory(slug);

  if (projects.length === 0) {
    notFound();
  }

  return (
    <main className="page-shell grid gap-8 py-10">
      <section className="grid gap-5 md:grid-cols-[0.8fr_1.2fr] md:items-end">
        <div>
          <p className="text-sm font-black uppercase tracking-normal text-[#667275]">Категория</p>
          <h1 className="mt-3 font-display text-4xl font-black leading-tight sm:text-6xl">{getCategoryLabel(slug)}</h1>
        </div>
        <div className="grid gap-3">
          <p className="text-lg leading-8 text-[#526266]">Страницы этой категории автоматически попадают в sitemap и используют общий компонент проекта.</p>
          <Link className="secondary-button w-fit" href="/projects">
            Все проекты
            <ArrowRight size={16} aria-hidden />
          </Link>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {projects.map((project) => (
          <MicroProjectCard key={project.slug} project={project} />
        ))}
      </section>
    </main>
  );
}

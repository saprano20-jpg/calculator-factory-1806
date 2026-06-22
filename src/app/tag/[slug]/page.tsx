import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { MicroProjectCard } from "@/components/microprojects/MicroProjectCard";
import { getProjectsByTag, getTagSlugs } from "@/lib/microprojects";
import { buildCollectionMetadata } from "@/lib/microproject-seo";

type TagPageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return getTagSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: TagPageProps) {
  const { slug } = await params;

  return buildCollectionMetadata(`Калькуляторы по тегу ${slug}`, `Все онлайн-калькуляторы Calculator Factory с тегом ${slug}.`, `/tag/${slug}`);
}

export default async function TagPage({ params }: TagPageProps) {
  const { slug } = await params;
  const projects = getProjectsByTag(slug);

  if (projects.length === 0) {
    notFound();
  }

  return (
    <main className="page-shell grid gap-8 py-10">
      <section className="grid gap-5 md:grid-cols-[0.8fr_1.2fr] md:items-end">
        <div>
          <p className="text-sm font-black uppercase tracking-normal text-[#667275]">Тег</p>
          <h1 className="mt-3 font-display text-4xl font-black leading-tight sm:text-6xl">{slug}</h1>
        </div>
        <div className="grid gap-3">
          <p className="text-lg leading-8 text-[#526266]">Подборка интерактивных калькуляторов, связанных одной темой или задачей.</p>
          <Link className="secondary-button w-fit" href="/tools">
            Все калькуляторы
            <ArrowRight size={16} aria-hidden />
          </Link>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {projects.map((project) => (
          <MicroProjectCard href={`/tools/${project.slug}`} key={project.slug} project={project} />
        ))}
      </section>
    </main>
  );
}

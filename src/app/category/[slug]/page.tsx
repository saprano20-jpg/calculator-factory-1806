import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { MicroProjectCard } from "@/components/microprojects/MicroProjectCard";
import { SubscribeForm } from "@/components/SubscribeForm";
import { calculatorGroups, getCalculatorGroup } from "@/lib/calculator-groups";
import { getProjectsByCategory } from "@/lib/microprojects";
import { buildCollectionMetadata } from "@/lib/microproject-seo";

type CategoryPageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return calculatorGroups.map((group) => ({ slug: group.slug }));
}

export async function generateMetadata({ params }: CategoryPageProps) {
  const { slug } = await params;
  const group = getCalculatorGroup(slug);

  if (!group) {
    return {
      title: "Раздел калькуляторов не найден"
    };
  }

  return buildCollectionMetadata(group.title, group.description, `/category/${slug}`);
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { slug } = await params;
  const group = getCalculatorGroup(slug);
  const projects = getProjectsByCategory(slug);

  if (!group || projects.length === 0) {
    notFound();
  }

  return (
    <main className="page-shell grid gap-8 py-10">
      <section className="grid gap-5 md:grid-cols-[0.8fr_1.2fr] md:items-end">
        <div>
          <p className="text-sm font-black uppercase tracking-normal text-[#667275]">Раздел</p>
          <h1 className="mt-3 font-display text-4xl font-black leading-tight sm:text-6xl">{group.title}</h1>
        </div>
        <div className="grid gap-3">
          <p className="text-lg leading-8 text-[#526266]">{group.description}</p>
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

      <SubscribeForm
        source={`category-${slug}`}
        title={`Новые материалы: ${group.title.toLowerCase()}`}
        description="Подпишитесь на новые калькуляторы, PDF-таблицы формул и подборки расчетов."
        successMessage="Готово. Пришлем новые калькуляторы из этого раздела."
      />
    </main>
  );
}

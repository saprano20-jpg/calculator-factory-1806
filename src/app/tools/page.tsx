import Link from "next/link";
import { ArrowRight, Calculator, Search } from "lucide-react";
import { MicroProjectCard } from "@/components/microprojects/MicroProjectCard";
import { SubscribeForm } from "@/components/SubscribeForm";
import { calculatorGroups } from "@/lib/calculator-groups";
import { getProjectsByCategory, getToolProjects } from "@/lib/microprojects";
import { buildCollectionMetadata } from "@/lib/microproject-seo";

export const metadata = buildCollectionMetadata(
  "Все онлайн-калькуляторы",
  "Каталог бесплатных калькуляторов Calculator Factory: бизнес, финансы, стройка, здоровье, дом и авто.",
  "/tools"
);

export default function ToolsPage() {
  const tools = getToolProjects();

  return (
    <main className="page-shell grid gap-8 py-10">
      <section className="grid gap-6 lg:grid-cols-[0.85fr_1.15fr] lg:items-end">
        <div>
          <p className="text-sm font-black uppercase tracking-normal text-[#667275]">Calculator catalog</p>
          <h1 className="mt-3 font-display text-4xl font-black leading-tight sm:text-6xl">Все онлайн-калькуляторы</h1>
        </div>
        <div className="surface-card p-5">
          <div className="flex items-center gap-3">
            <Calculator className="text-[#0f6b47]" size={22} aria-hidden />
            <p className="text-lg leading-8 text-[#526266]">
              {tools.length} SEO-страниц с интерактивными формулами, рекламными блоками, партнерскими слотами, PDF-таблицами и email-подпиской.
            </p>
          </div>
        </div>
      </section>

      <section className="flex flex-wrap gap-2">
        {calculatorGroups.map((group) => (
          <Link className="secondary-button" href={`/category/${group.slug}`} key={group.slug}>
            {group.title}
            <ArrowRight size={15} aria-hidden />
          </Link>
        ))}
      </section>

      <section className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {tools.map((project) => (
          <MicroProjectCard href={`/tools/${project.slug}`} key={project.slug} project={project} />
        ))}
      </section>

      <section className="grid gap-4 md:grid-cols-[1fr_0.72fr]">
        <div className="surface-card p-5">
          <div className="flex items-center gap-3">
            <Search className="text-[#0f6b47]" size={22} aria-hidden />
            <h2 className="font-display text-2xl font-black">Быстрый вход по разделам</h2>
          </div>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {calculatorGroups.map((group) => (
              <Link className="secondary-button justify-between" href={`/category/${group.slug}`} key={`bottom-${group.slug}`}>
                <span>{group.navLabel}</span>
                <span>{getProjectsByCategory(group.slug).length}</span>
              </Link>
            ))}
          </div>
        </div>
        <SubscribeForm
          source="tools-catalog"
          title="Новые калькуляторы на email"
          description="Получайте новые формулы, PDF-таблицы и подборки калькуляторов для работы и дома."
          successMessage="Готово. Пришлем новые калькуляторы и формулы."
        />
      </section>
    </main>
  );
}

import Link from "next/link";
import { ArrowRight, CheckCircle2, FileDown, Tags } from "lucide-react";
import { JsonLd } from "@/components/JsonLd";
import { MicroProjectCard } from "@/components/microprojects/MicroProjectCard";
import { MonetizationSlots } from "@/components/microprojects/MonetizationSlots";
import type { MicroProject } from "@/lib/microprojects";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildWebPageJsonLd,
  getCategoryLabel,
  getMicroProjectBreadcrumbs,
  getRelatedProjects
} from "@/lib/microprojects";
import { getSiteUrl } from "@/lib/site";

type MicroProjectPageProps = {
  project: MicroProject;
  path: string;
};

export function MicroProjectPage({ project, path }: MicroProjectPageProps) {
  const baseUrl = getSiteUrl();
  const relatedProjects = getRelatedProjects(project);
  const breadcrumbs = getMicroProjectBreadcrumbs(project, path);
  const faqJsonLd = buildFaqJsonLd(project);

  return (
    <main className="page-shell grid gap-8 py-10">
      <JsonLd id={`${project.slug}-webpage-json-ld`} data={buildWebPageJsonLd(baseUrl, project, path)} />
      <JsonLd id={`${project.slug}-breadcrumb-json-ld`} data={buildBreadcrumbJsonLd(baseUrl, breadcrumbs)} />
      {faqJsonLd ? <JsonLd id={`${project.slug}-faq-json-ld`} data={faqJsonLd} /> : null}

      <nav className="flex flex-wrap gap-2 text-sm font-bold text-[#526266]" aria-label="Breadcrumb">
        {breadcrumbs.map((breadcrumb, index) => (
          <Link className="secondary-button px-3 py-2" href={breadcrumb.item} key={`${project.slug}-${breadcrumb.item}`}>
            {index > 0 ? " / " : null}
            {breadcrumb.name}
          </Link>
        ))}
      </nav>

      <section className="grid gap-8 lg:grid-cols-[1fr_370px] lg:items-start">
        <div className="grid gap-6">
          <div>
            <p className="text-sm font-black uppercase tracking-normal text-[#667275]">{getCategoryLabel(project.category)}</p>
            <h1 className="mt-3 font-display text-4xl font-black leading-tight sm:text-6xl">{project.title}</h1>
            <p className="mt-5 max-w-3xl text-lg leading-8 text-[#526266]">{project.description}</p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            {project.tool ? (
              <Link className="primary-button" href={`/tools/${project.slug}`}>
                Открыть инструмент
                <ArrowRight size={16} aria-hidden />
              </Link>
            ) : null}
            <Link className="secondary-button" href={`/projects/${project.slug}/pdf`}>
              <FileDown size={16} aria-hidden />
              Скачать PDF-версию
            </Link>
            <Link className="secondary-button" href={`/product/${project.slug}`}>
              PDF / шаблон
              <ArrowRight size={16} aria-hidden />
            </Link>
          </div>

          <div className="flex flex-wrap gap-2">
            {project.tags.map((tag) => (
              <Link className="inline-flex items-center gap-2 rounded-md border border-black/10 bg-white/70 px-3 py-2 text-sm font-bold text-[#526266]" href={`/tag/${tag}`} key={tag}>
                <Tags size={14} aria-hidden />
                {tag}
              </Link>
            ))}
          </div>
        </div>

        <MonetizationSlots project={project} />
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        {project.contentBlocks.map((block) => (
          <article className="surface-card p-5" key={`${project.slug}-${block.title}`}>
            <div className="mb-4 grid size-10 place-items-center rounded-md bg-[#34d399]/20 text-[#0f6b47]">
              <CheckCircle2 size={19} aria-hidden />
            </div>
            <h2 className="font-display text-2xl font-black">{block.title}</h2>
            {block.text ? <p className="mt-3 text-sm leading-6 text-[#526266]">{block.text}</p> : null}
            <ul className="mt-4 grid gap-3 text-sm leading-6 text-[#415054]">
              {block.items.map((item) => (
                <li className="flex gap-3" key={item}>
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-[#34d399]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </section>

      {project.faq.length > 0 ? (
        <section className="grid gap-4 lg:grid-cols-[0.7fr_1.3fr]">
          <div>
            <p className="text-sm font-black uppercase tracking-normal text-[#667275]">FAQ schema</p>
            <h2 className="mt-2 font-display text-3xl font-black">Частые вопросы</h2>
          </div>
          <div className="grid gap-3">
            {project.faq.map((item) => (
              <article className="surface-card p-5" key={item.question}>
                <h3 className="font-display text-xl font-black">{item.question}</h3>
                <p className="mt-2 leading-7 text-[#526266]">{item.answer}</p>
              </article>
            ))}
          </div>
        </section>
      ) : null}

      {relatedProjects.length > 0 ? (
        <section className="grid gap-4">
          <div className="flex flex-col justify-between gap-3 md:flex-row md:items-end">
            <div>
              <p className="text-sm font-black uppercase tracking-normal text-[#667275]">Перелинковка</p>
              <h2 className="mt-2 font-display text-3xl font-black">Похожие страницы</h2>
            </div>
            <Link className="secondary-button w-fit" href="/projects">
              Все проекты
              <ArrowRight size={16} aria-hidden />
            </Link>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {relatedProjects.map((relatedProject) => (
              <MicroProjectCard key={relatedProject.slug} project={relatedProject} />
            ))}
          </div>
        </section>
      ) : null}
    </main>
  );
}

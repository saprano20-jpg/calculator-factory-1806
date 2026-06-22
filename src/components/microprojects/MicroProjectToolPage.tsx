import Link from "next/link";
import { ArrowRight, FileDown, Tags } from "lucide-react";
import { JsonLd } from "@/components/JsonLd";
import { MicroProjectCard } from "@/components/microprojects/MicroProjectCard";
import { MonetizationSlots } from "@/components/microprojects/MonetizationSlots";
import { ToolRenderer } from "@/components/microprojects/ToolRenderer";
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

type MicroProjectToolPageProps = {
  project: MicroProject;
  path: string;
};

export function MicroProjectToolPage({ project, path }: MicroProjectToolPageProps) {
  if (!project.tool) {
    return null;
  }

  const baseUrl = getSiteUrl();
  const relatedProjects = getRelatedProjects(project);
  const breadcrumbs = getMicroProjectBreadcrumbs(project, path);
  const faqJsonLd = buildFaqJsonLd(project);

  return (
    <main className="page-shell grid gap-8 py-10">
      <JsonLd id={`${project.slug}-tool-json-ld`} data={buildWebPageJsonLd(baseUrl, project, path)} />
      <JsonLd id={`${project.slug}-tool-breadcrumb-json-ld`} data={buildBreadcrumbJsonLd(baseUrl, breadcrumbs)} />
      {faqJsonLd ? <JsonLd id={`${project.slug}-tool-faq-json-ld`} data={faqJsonLd} /> : null}

      <section className="grid gap-7 lg:grid-cols-[1fr_360px] lg:items-start">
        <div className="grid gap-5">
          <div>
            <p className="text-sm font-black uppercase tracking-normal text-[#667275]">{getCategoryLabel(project.category)}</p>
            <h1 className="mt-3 font-display text-4xl font-black leading-tight sm:text-6xl">{project.title}</h1>
            <p className="mt-5 max-w-3xl text-lg leading-8 text-[#526266]">{project.description}</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link className="secondary-button" href={`/projects/${project.slug}`}>
              SEO-страница
              <ArrowRight size={16} aria-hidden />
            </Link>
            <Link className="secondary-button" href={`/projects/${project.slug}/pdf`}>
              <FileDown size={16} aria-hidden />
              Скачать PDF-версию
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

      <ToolRenderer tool={project.tool} />

      <section className="grid gap-4 lg:grid-cols-3">
        {project.contentBlocks.map((block) => (
          <article className="surface-card p-5" key={`${project.slug}-${block.title}`}>
            <h2 className="font-display text-2xl font-black">{block.title}</h2>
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
        <section className="surface-card p-5">
          <h2 className="font-display text-3xl font-black">FAQ</h2>
          <div className="mt-5 grid gap-3 md:grid-cols-2">
            {project.faq.map((item) => (
              <article className="rounded-md border border-black/10 bg-white/70 p-4" key={item.question}>
                <h3 className="font-black">{item.question}</h3>
                <p className="mt-2 text-sm leading-6 text-[#526266]">{item.answer}</p>
              </article>
            ))}
          </div>
        </section>
      ) : null}

      {relatedProjects.length > 0 ? (
        <section className="grid gap-4">
          <h2 className="font-display text-3xl font-black">Похожие страницы</h2>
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

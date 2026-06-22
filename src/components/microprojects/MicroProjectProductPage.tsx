import Link from "next/link";
import { ArrowRight, CheckCircle2, CreditCard, FileDown, PackageCheck } from "lucide-react";
import { JsonLd } from "@/components/JsonLd";
import { MicroProjectCard } from "@/components/microprojects/MicroProjectCard";
import type { MicroProject } from "@/lib/microprojects";
import { buildBreadcrumbJsonLd, buildProductJsonLd, getMicroProjectBreadcrumbs, getRelatedProjects } from "@/lib/microprojects";
import { getSiteUrl } from "@/lib/site";

type MicroProjectProductPageProps = {
  project: MicroProject;
  path: string;
};

export function MicroProjectProductPage({ project, path }: MicroProjectProductPageProps) {
  const baseUrl = getSiteUrl();
  const relatedProjects = getRelatedProjects(project);
  const breadcrumbs = getMicroProjectBreadcrumbs(project, path);

  return (
    <main className="page-shell grid gap-8 py-10">
      <JsonLd id={`${project.slug}-product-json-ld`} data={buildProductJsonLd(baseUrl, project)} />
      <JsonLd id={`${project.slug}-product-breadcrumb-json-ld`} data={buildBreadcrumbJsonLd(baseUrl, breadcrumbs)} />

      <section className="grid gap-7 lg:grid-cols-[1fr_380px] lg:items-start">
        <div>
          <p className="text-sm font-black uppercase tracking-normal text-[#667275]">PDF / шаблон</p>
          <h1 className="mt-3 font-display text-4xl font-black leading-tight sm:text-6xl">{project.pdfProduct.title}</h1>
          <p className="mt-5 max-w-3xl text-lg leading-8 text-[#526266]">{project.pdfProduct.description}</p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Link className="primary-button" href={`/projects/${project.slug}/pdf`}>
              <FileDown size={16} aria-hidden />
              Скачать PDF-версию
            </Link>
            <Link className="secondary-button" href={`/checkout?product=${project.slug}`}>
              <CreditCard size={16} aria-hidden />
              Перейти к checkout
            </Link>
          </div>
        </div>

        <aside className="soft-panel rounded-md p-5">
          <p className="text-sm font-bold text-[#526266]">Цена PDF-продукта</p>
          <p className="mt-2 font-display text-5xl font-black">
            {project.pdfProduct.price} {project.pdfProduct.currency}
          </p>
          <p className="mt-3 text-sm leading-6 text-[#526266]">MVP-выгрузка доступна сразу. Платежный сценарий подключается на уровне проекта через checkout.</p>
        </aside>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {project.contentBlocks.map((block) => (
          <article className="surface-card p-5" key={`${project.slug}-product-${block.title}`}>
            <div className="mb-4 grid size-10 place-items-center rounded-md bg-[#34d399]/20 text-[#0f6b47]">
              <PackageCheck size={19} aria-hidden />
            </div>
            <h2 className="font-display text-2xl font-black">{block.title}</h2>
            <ul className="mt-4 grid gap-3 text-sm leading-6 text-[#415054]">
              {block.items.map((item) => (
                <li className="flex gap-3" key={item}>
                  <CheckCircle2 className="mt-0.5 shrink-0 text-[#0f6b47]" size={17} aria-hidden />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </section>

      {relatedProjects.length > 0 ? (
        <section className="grid gap-4">
          <h2 className="font-display text-3xl font-black">Связанные продукты</h2>
          <div className="grid gap-4 md:grid-cols-3">
            {relatedProjects.map((relatedProject) => (
              <MicroProjectCard href={`/product/${relatedProject.slug}`} key={relatedProject.slug} project={relatedProject} />
            ))}
          </div>
        </section>
      ) : null}
    </main>
  );
}

import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import type { SeoLandingConfig } from "@/data/seo-landings";
import { LeadMagnet } from "@/components/LeadMagnet";
import type { BusinessIdea } from "@/data/business-ideas";
import { buildSeoArticle } from "@/lib/seo-landing";
import { formatCompactMoney, formatRange } from "@/lib/format";

type SeoLandingPageProps = {
  config: SeoLandingConfig;
  ideas: BusinessIdea[];
};

export function SeoLandingPage({ config, ideas }: SeoLandingPageProps) {
  const articleSections = buildSeoArticle(config, ideas);
  const visibleIdeas = ideas.slice(0, 36);

  return (
    <main className="page-shell grid gap-8 py-10">
      <section className="grid gap-5 md:grid-cols-[0.86fr_1.14fr] md:items-end">
        <div>
          <p className="text-sm font-black uppercase tracking-normal text-[#667275]">SEO-подборка</p>
          <h1 className="mt-3 font-display text-4xl font-black leading-tight sm:text-6xl">{config.h1}</h1>
        </div>
        <p className="text-lg leading-8 text-[#526266]">{config.lead}</p>
      </section>

      <section className="grid gap-4 lg:grid-cols-[1fr_360px]">
        <article className="surface-card p-5">
          <div className="grid gap-8">
            {articleSections.map((section) => (
              <section key={section.title} className="grid gap-3">
                <h2 className="font-display text-2xl font-black">{section.title}</h2>
                {section.paragraphs.map((paragraph) => (
                  <p key={paragraph} className="text-base leading-8 text-[#526266]">
                    {paragraph}
                  </p>
                ))}
              </section>
            ))}
          </div>
        </article>

        <aside className="grid h-fit gap-4">
          <LeadMagnet source={`seo-${config.key}`} />
          <div className="surface-card p-5">
            <p className="font-display text-xl font-black">Связанные подборки</p>
            <div className="mt-4 grid gap-2">
              {config.relatedPaths.map((path) => (
                <Link className="secondary-button justify-between" href={path} key={path}>
                  {path.replace("/", "")}
                  <ArrowRight size={15} aria-hidden />
                </Link>
              ))}
            </div>
          </div>
          <Link className="primary-button" href="/#podbor">
            Подобрать бизнес под бюджет
            <ArrowRight size={16} aria-hidden />
          </Link>
        </aside>
      </section>

      <section className="grid gap-4">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="flex items-center gap-2 text-sm font-black uppercase tracking-normal text-[#667275]">
              <CheckCircle2 size={16} aria-hidden />
              Внутренние ссылки
            </p>
            <h2 className="mt-2 font-display text-3xl font-black">Идеи из каталога</h2>
          </div>
          <Link className="secondary-button" href="/catalog">
            Смотреть все 1000 идей
            <ArrowRight size={16} aria-hidden />
          </Link>
        </div>

        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {visibleIdeas.map((idea) => (
            <Link className="surface-card grid gap-3 p-4 transition hover:-translate-y-0.5 hover:shadow-panel" href={`/business/${idea.slug}`} key={idea.slug}>
              <span>
                <span className="font-display text-lg font-black">{idea.title}</span>
                <span className="mt-1 block text-sm leading-6 text-[#526266]">{idea.category}</span>
              </span>
              <span className="flex flex-wrap gap-2 text-sm font-bold text-[#415054]">
                <span>{formatRange(idea.investmentMin, idea.investmentMax, formatCompactMoney)}</span>
                <span>/</span>
                <span>{idea.online ? "онлайн" : "офлайн"}</span>
              </span>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}

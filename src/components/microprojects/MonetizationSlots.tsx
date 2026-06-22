import Link from "next/link";
import { ArrowRight, BadgeDollarSign, FileText, HeartHandshake, Send } from "lucide-react";
import { AdSlot } from "@/components/AdSlot";
import type { MicroProject } from "@/lib/microprojects";

type MonetizationSlotsProps = {
  project: MicroProject;
};

export function MonetizationSlots({ project }: MonetizationSlotsProps) {
  return (
    <aside className="grid gap-4">
      {project.monetization.adSlot ? <AdSlot label="Рекламный слот микропроекта" /> : null}

      {project.monetization.paidPdf ? (
        <section className="soft-panel rounded-md p-5">
          <div className="flex items-start gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-md bg-[#34d399]/20 text-[#0f6b47]">
              <FileText size={20} aria-hidden />
            </span>
            <div>
              <p className="font-display text-xl font-black">{project.pdfProduct.title}</p>
              <p className="mt-2 text-sm leading-6 text-[#526266]">{project.pdfProduct.description}</p>
            </div>
          </div>
          <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
            <Link className="primary-button" href={`/projects/${project.slug}/pdf`}>
              {project.pdfProduct.cta}
              <ArrowRight size={16} aria-hidden />
            </Link>
            <Link className="secondary-button" href={`/product/${project.slug}`}>
              Страница продукта
              <ArrowRight size={16} aria-hidden />
            </Link>
          </div>
        </section>
      ) : null}

      {project.monetization.affiliate && project.affiliateLinks.length > 0 ? (
        <section className="surface-card p-5">
          <div className="flex items-center gap-3">
            <BadgeDollarSign className="text-[#0f6b47]" size={22} aria-hidden />
            <h2 className="font-display text-xl font-black">Партнерские ссылки</h2>
          </div>
          <div className="mt-4 grid gap-3">
            {project.affiliateLinks.map((link) => (
              <a className="secondary-button justify-between" href={link.url} key={`${project.slug}-${link.label}`} rel="nofollow sponsored noopener noreferrer" target="_blank">
                <span className="text-left">
                  <span className="block font-black">{link.label}</span>
                  <span className="block text-xs font-semibold text-[#667275]">{link.description}</span>
                </span>
                <ArrowRight size={15} aria-hidden />
              </a>
            ))}
          </div>
        </section>
      ) : null}

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
        {project.monetization.telegramCta ? (
          <a className="secondary-button justify-between" href="https://t.me/hubnovamedia" rel="noopener noreferrer" target="_blank">
            <span className="inline-flex items-center gap-2">
              <Send size={17} aria-hidden />
              Telegram CTA
            </span>
            <ArrowRight size={15} aria-hidden />
          </a>
        ) : null}
        {project.monetization.donation ? (
          <a className="secondary-button justify-between" href="https://boosty.to/hubnovamedia" rel="noopener noreferrer" target="_blank">
            <span className="inline-flex items-center gap-2">
              <HeartHandshake size={17} aria-hidden />
              Донат / Boosty
            </span>
            <ArrowRight size={15} aria-hidden />
          </a>
        ) : null}
      </section>
    </aside>
  );
}

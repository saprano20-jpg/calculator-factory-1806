import Link from "next/link";
import { ArrowRight, BadgeDollarSign, FileText } from "lucide-react";
import { AdSlot } from "@/components/AdSlot";
import { SubscribeForm } from "@/components/SubscribeForm";
import type { MicroProject } from "@/lib/microprojects";

type MonetizationSlotsProps = {
  project: MicroProject;
};

export function MonetizationSlots({ project }: MonetizationSlotsProps) {
  return (
    <aside className="grid gap-4">
      {project.monetization.adSlot ? <AdSlot label="Рекламный блок калькулятора" /> : null}

      {project.monetization.paidPdf ? (
        <section className="soft-panel rounded-md p-5">
          <div className="flex items-start gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-md bg-[#34d399]/20 text-[#0f6b47]">
              <FileText size={20} aria-hidden />
            </span>
            <div>
              <p className="font-display text-xl font-black">PDF-таблица формул</p>
              <p className="mt-2 text-sm leading-6 text-[#526266]">{project.pdfProduct.description}</p>
            </div>
          </div>
          <Link className="primary-button mt-4" href={`/tools/${project.slug}/pdf`}>
            Скачать PDF-таблицу формул
            <ArrowRight size={16} aria-hidden />
          </Link>
        </section>
      ) : null}

      {project.monetization.affiliate && project.affiliateLinks.length > 0 ? (
        <section className="surface-card p-5">
          <div className="flex items-center gap-3">
            <BadgeDollarSign className="text-[#0f6b47]" size={22} aria-hidden />
            <h2 className="font-display text-xl font-black">Affiliate slot</h2>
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

      <SubscribeForm
        source={`calculator-${project.slug}`}
        title="Получать новые формулы"
        description="Новые калькуляторы, PDF-таблицы и практические подборки для быстрых расчетов."
        buttonLabel="Подписаться"
        successMessage="Готово. Пришлем новые формулы и калькуляторы."
      />
    </aside>
  );
}

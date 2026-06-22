import { FileText } from "lucide-react";
import { SubscribeForm } from "@/components/SubscribeForm";

type LeadMagnetProps = {
  source?: string;
};

export function LeadMagnet({ source = "small-city-pdf" }: LeadMagnetProps) {
  return (
    <section className="soft-panel grid gap-5 rounded-md p-5 sm:p-6">
      <div className="flex items-start gap-4">
        <span className="grid size-12 shrink-0 place-items-center rounded-md bg-[#34d399]/20 text-[#0f6b47]">
          <FileText size={22} aria-hidden />
        </span>
        <div>
          <p className="text-sm font-black uppercase tracking-normal text-[#667275]">Лид-магнит</p>
          <h2 className="mt-1 font-display text-2xl font-black">
            Получить PDF: 100 бизнесов для маленького города
          </h2>
          <p className="mt-2 text-sm leading-6 text-[#526266]">
            Оставьте email, чтобы получить подборку идей и дальше прогревать аудиторию к платным планам.
          </p>
        </div>
      </div>
      <SubscribeForm
        buttonLabel="Получить PDF"
        compact
        loadingLabel="Готовим PDF..."
        source={source}
        successMessage="Готово. PDF отправим на email после подключения рассылки."
      />
    </section>
  );
}

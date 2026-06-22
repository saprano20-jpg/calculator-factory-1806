import { Megaphone } from "lucide-react";

type AdSlotProps = {
  label?: string;
};

export function AdSlot({ label = "Рекламный блок Calculator Factory" }: AdSlotProps) {
  return (
    <aside className="surface-card flex items-center justify-between gap-4 p-5 text-sm text-[#526266]">
      <div className="flex items-center gap-3">
        <span className="grid size-10 place-items-center rounded-md bg-[#f4b860]/30 text-[#7c5015]">
          <Megaphone size={18} aria-hidden />
        </span>
        <div>
          <p className="font-bold text-[#101314]">{label}</p>
          <p>Место под баннер, CPA-оффер, сервис для расчетов, финансовый продукт или нативную рекомендацию.</p>
        </div>
      </div>
      <span className="hidden rounded-md border border-dashed border-black/20 px-3 py-2 font-bold uppercase tracking-normal text-[#667275] sm:block">
        ad slot
      </span>
    </aside>
  );
}

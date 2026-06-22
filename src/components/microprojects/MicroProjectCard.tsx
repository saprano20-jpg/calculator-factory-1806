import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { MicroProject } from "@/lib/microprojects";
import { getCategoryLabel, getPrimaryProjectPath } from "@/lib/microprojects";

type MicroProjectCardProps = {
  project: MicroProject;
  href?: string;
};

export function MicroProjectCard({ project, href = getPrimaryProjectPath(project) }: MicroProjectCardProps) {
  return (
    <Link className="surface-card group grid gap-4 p-5 transition hover:-translate-y-0.5 hover:shadow-xl" href={href}>
      <div>
        <p className="text-sm font-black uppercase tracking-normal text-[#667275]">{getCategoryLabel(project.category)}</p>
        <h2 className="mt-2 font-display text-2xl font-black leading-tight">{project.title}</h2>
        <p className="mt-2 line-clamp-3 text-sm leading-6 text-[#526266]">{project.description}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        {project.tags.slice(0, 3).map((tag) => (
          <span className="rounded-md border border-black/10 bg-white/70 px-2.5 py-1.5 text-xs font-bold text-[#526266]" key={tag}>
            {tag}
          </span>
        ))}
      </div>
      <span className="inline-flex items-center gap-2 text-sm font-black text-[#0f6b47]">
        Открыть
        <ArrowRight className="transition group-hover:translate-x-1" size={15} aria-hidden />
      </span>
    </Link>
  );
}

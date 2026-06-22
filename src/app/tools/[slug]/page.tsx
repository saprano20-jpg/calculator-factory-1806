import { notFound } from "next/navigation";
import { MicroProjectToolPage } from "@/components/microprojects/MicroProjectToolPage";
import { getToolProjects, getMicroProjectBySlug } from "@/lib/microprojects";
import { buildMicroProjectMetadata } from "@/lib/microproject-seo";

type ToolPageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return getToolProjects().map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: ToolPageProps) {
  const { slug } = await params;
  const project = getMicroProjectBySlug(slug);

  if (!project?.tool) {
    return {
      title: "Инструмент не найден"
    };
  }

  return buildMicroProjectMetadata(project, `/tools/${project.slug}`);
}

export default async function ToolPage({ params }: ToolPageProps) {
  const { slug } = await params;
  const project = getMicroProjectBySlug(slug);

  if (!project?.tool) {
    notFound();
  }

  return <MicroProjectToolPage path={`/tools/${project.slug}`} project={project} />;
}

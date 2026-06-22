import { notFound } from "next/navigation";
import { MicroProjectPage } from "@/components/microprojects/MicroProjectPage";
import { getAllMicroProjects, getMicroProjectBySlug } from "@/lib/microprojects";
import { buildMicroProjectMetadata } from "@/lib/microproject-seo";

type ProjectPageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return getAllMicroProjects().map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: ProjectPageProps) {
  const { slug } = await params;
  const project = getMicroProjectBySlug(slug);

  if (!project) {
    return {
      title: "Микропроект не найден"
    };
  }

  return buildMicroProjectMetadata(project, `/projects/${project.slug}`);
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const project = getMicroProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  return <MicroProjectPage path={`/projects/${project.slug}`} project={project} />;
}

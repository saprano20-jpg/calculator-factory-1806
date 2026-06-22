import { notFound } from "next/navigation";
import { MicroProjectProductPage } from "@/components/microprojects/MicroProjectProductPage";
import { getProductProjects, getMicroProjectBySlug } from "@/lib/microprojects";
import { buildMicroProjectMetadata } from "@/lib/microproject-seo";

type ProductPageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return getProductProjects().map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: ProductPageProps) {
  const { slug } = await params;
  const project = getMicroProjectBySlug(slug);

  if (!project) {
    return {
      title: "Продукт не найден"
    };
  }

  return buildMicroProjectMetadata(
    {
      ...project,
      seoTitle: project.pdfProduct.title,
      seoDescription: project.pdfProduct.description
    },
    `/product/${project.slug}`
  );
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const project = getMicroProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  return <MicroProjectProductPage path={`/product/${project.slug}`} project={project} />;
}

import type { Metadata } from "next";
import type { MicroProject } from "@/lib/microprojects";
import { getSiteUrl } from "@/lib/site";

export function buildMicroProjectMetadata(project: MicroProject, path: string): Metadata {
  const canonical = `${getSiteUrl()}${path}`;

  return {
    title: project.seoTitle,
    description: project.seoDescription,
    keywords: project.keywords,
    alternates: {
      canonical
    },
    openGraph: {
      title: project.seoTitle,
      description: project.seoDescription,
      type: "article",
      url: canonical,
      siteName: "MicroProject Factory"
    },
    twitter: {
      card: "summary",
      title: project.seoTitle,
      description: project.seoDescription
    }
  };
}

export function buildCollectionMetadata(title: string, description: string, path: string): Metadata {
  const canonical = `${getSiteUrl()}${path}`;

  return {
    title,
    description,
    alternates: {
      canonical
    },
    openGraph: {
      title,
      description,
      type: "website",
      url: canonical,
      siteName: "MicroProject Factory"
    }
  };
}

import type { MetadataRoute } from "next";
import { getCategorySlugs, getTagSlugs, getToolProjects } from "@/lib/microprojects";
import { getSiteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = getSiteUrl();
  const now = new Date();
  const toolProjects = getToolProjects();

  return [
    {
      url: baseUrl,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1
    },
    {
      url: `${baseUrl}/tools`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.95
    },
    {
      url: `${baseUrl}/about`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.45
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.45
    },
    {
      url: `${baseUrl}/terms`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.25
    },
    {
      url: `${baseUrl}/privacy`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.25
    },
    ...getCategorySlugs().map((slug) => ({
      url: `${baseUrl}/category/${slug}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.82
    })),
    ...getTagSlugs().map((slug) => ({
      url: `${baseUrl}/tag/${slug}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.55
    })),
    ...toolProjects.map((project) => ({
      url: `${baseUrl}/tools/${project.slug}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.78
    }))
  ];
}

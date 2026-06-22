import type { MetadataRoute } from "next";
import { businessIdeas } from "@/data/business-ideas";
import { seoLandingList } from "@/data/seo-landings";
import { getAllMicroProjects, getCategorySlugs, getProductProjects, getTagSlugs, getToolProjects } from "@/lib/microprojects";
import { getSiteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = getSiteUrl();
  const now = new Date();
  const microProjects = getAllMicroProjects();
  const toolProjects = getToolProjects();
  const productProjects = getProductProjects();

  return [
    {
      url: baseUrl,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1
    },
    {
      url: `${baseUrl}/catalog`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9
    },
    {
      url: `${baseUrl}/projects`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.95
    },
    {
      url: `${baseUrl}/tools`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9
    },
    {
      url: `${baseUrl}/about`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.65
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.65
    },
    {
      url: `${baseUrl}/pricing`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8
    },
    {
      url: `${baseUrl}/product`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.9
    },
    {
      url: `${baseUrl}/checkout`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.55
    },
    {
      url: `${baseUrl}/success`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.25
    },
    {
      url: `${baseUrl}/terms`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.4
    },
    {
      url: `${baseUrl}/privacy`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.4
    },
    {
      url: `${baseUrl}/small-city-business`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.85
    },
    ...getCategorySlugs().map((slug) => ({
      url: `${baseUrl}/category/${slug}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.72
    })),
    ...getTagSlugs().map((slug) => ({
      url: `${baseUrl}/tag/${slug}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.62
    })),
    ...microProjects.map((project) => ({
      url: `${baseUrl}/projects/${project.slug}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.74
    })),
    ...toolProjects.map((project) => ({
      url: `${baseUrl}/tools/${project.slug}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.78
    })),
    ...productProjects.map((project) => ({
      url: `${baseUrl}/product/${project.slug}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.68
    })),
    ...seoLandingList.map((page) => ({
      url: `${baseUrl}${page.path}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.82
    })),
    ...businessIdeas.map((idea) => ({
      url: `${baseUrl}/business/${idea.slug}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.7
    })),
    ...businessIdeas.map((idea) => ({
      url: `${baseUrl}/business/${idea.slug}/plan`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.6
    })),
    ...businessIdeas.map((idea) => ({
      url: `${baseUrl}/business/${idea.slug}/checkout`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.45
    }))
  ];
}

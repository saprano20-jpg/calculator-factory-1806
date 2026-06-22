import { z } from "zod";
import calculatorProjects from "@/data/microprojects/calculators.json";
import { calculatorGroups } from "@/lib/calculator-groups";

const contentBlockSchema = z.object({
  type: z.enum(["fit", "usage", "solution", "list", "steps"]),
  title: z.string().min(1),
  text: z.string().optional(),
  items: z.array(z.string().min(1)).default([])
});

const monetizationSchema = z.object({
  adSlot: z.boolean(),
  affiliate: z.boolean(),
  paidPdf: z.boolean(),
  donation: z.boolean(),
  telegramCta: z.boolean()
});

const affiliateLinkSchema = z.object({
  label: z.string().min(1),
  url: z.string().url(),
  description: z.string().min(1)
});

const pdfProductSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  price: z.number().nonnegative(),
  currency: z.string().min(1),
  cta: z.string().min(1)
});

const faqSchema = z.object({
  question: z.string().min(1),
  answer: z.string().min(1)
});

const calculatorFieldSchema = z.object({
  name: z.string().min(1),
  inputType: z.enum(["number", "select"]),
  label: z.string().min(1),
  min: z.number().optional(),
  max: z.number().optional(),
  defaultValue: z.number(),
  options: z
    .array(
      z.object({
        label: z.string().min(1),
        value: z.number()
      })
    )
    .optional()
});

const toolSchema = z.object({
  type: z.literal("calculator"),
  fields: z.array(calculatorFieldSchema).min(1),
  formula: z.string().min(1),
  resultText: z.string().min(1),
  resultFormat: z.enum(["integer", "decimal", "money"]).default("decimal")
});

const microProjectSchema = z.object({
  slug: z.string().min(1),
  title: z.string().min(1),
  description: z.string().min(1),
  projectType: z.literal("calculator"),
  category: z.string().min(1),
  tags: z.array(z.string().min(1)).min(1),
  seoTitle: z.string().min(1),
  seoDescription: z.string().min(1),
  keywords: z.array(z.string().min(1)).min(1),
  contentBlocks: z.array(contentBlockSchema).min(1),
  monetization: monetizationSchema,
  affiliateLinks: z.array(affiliateLinkSchema),
  pdfProduct: pdfProductSchema,
  faq: z.array(faqSchema),
  relatedItems: z.array(z.string().min(1)),
  tool: toolSchema
});

const microProjectListSchema = z.array(microProjectSchema);

export type MicroProject = z.infer<typeof microProjectSchema>;
export type MicroProjectTool = MicroProject["tool"];
export type CalculatorTool = MicroProjectTool;

export const microProjects = microProjectListSchema.parse(calculatorProjects);

const duplicateSlug = microProjects
  .map((project) => project.slug)
  .find((slug, index, slugs) => slugs.indexOf(slug) !== index);

if (duplicateSlug) {
  throw new Error(`Duplicate calculator slug: ${duplicateSlug}`);
}

export const categoryLabels: Record<string, string> = Object.fromEntries(
  calculatorGroups.map((group) => [group.slug, group.title])
);

export function getCategoryLabel(slug: string) {
  return categoryLabels[slug] ?? slug;
}

export function getAllMicroProjects() {
  return microProjects;
}

export function getMicroProjectBySlug(slug: string) {
  return microProjects.find((project) => project.slug === slug) ?? null;
}

export function getProjectsByCategory(category: string) {
  return microProjects.filter((project) => project.category === category);
}

export function getProjectsByTag(tag: string) {
  return microProjects.filter((project) => project.tags.includes(tag));
}

export function getToolProjects() {
  return microProjects;
}

export function getProductProjects() {
  return [];
}

export function getCategorySlugs() {
  return calculatorGroups
    .map((group) => group.slug)
    .filter((slug) => getProjectsByCategory(slug).length > 0);
}

export function getTagSlugs() {
  return Array.from(new Set(microProjects.flatMap((project) => project.tags))).sort();
}

export function getRelatedProjects(project: MicroProject, limit = 3) {
  const explicit = project.relatedItems
    .map((slug) => getMicroProjectBySlug(slug))
    .filter((candidate): candidate is MicroProject => candidate !== null && candidate.slug !== project.slug);

  if (explicit.length >= limit) {
    return explicit.slice(0, limit);
  }

  const fallback = microProjects.filter(
    (candidate) =>
      candidate.slug !== project.slug &&
      candidate.category === project.category &&
      !explicit.some((related) => related.slug === candidate.slug)
  );

  return [...explicit, ...fallback].slice(0, limit);
}

export function getPrimaryProjectPath(project: MicroProject) {
  return `/tools/${project.slug}`;
}

export function getMicroProjectBreadcrumbs(project: MicroProject, currentPath: string) {
  return [
    { name: "Главная", item: "/" },
    { name: "Все калькуляторы", item: "/tools" },
    { name: getCategoryLabel(project.category), item: `/category/${project.category}` },
    { name: project.title, item: currentPath }
  ];
}

export function buildFaqJsonLd(project: MicroProject) {
  if (project.faq.length === 0) {
    return null;
  }

  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: project.faq.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer
      }
    }))
  };
}

export function buildBreadcrumbJsonLd(baseUrl: string, breadcrumbs: Array<{ name: string; item: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: breadcrumbs.map((breadcrumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: breadcrumb.name,
      item: `${baseUrl}${breadcrumb.item}`
    }))
  };
}

export function buildWebPageJsonLd(baseUrl: string, project: MicroProject, path: string) {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: project.title,
    headline: project.title,
    description: project.description,
    url: `${baseUrl}${path}`,
    keywords: project.keywords.join(", "),
    applicationCategory: "CalculatorApplication",
    operatingSystem: "Web",
    isAccessibleForFree: true,
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
      url: `${baseUrl}/tools/${project.slug}`
    }
  };
}

export function buildProductJsonLd(baseUrl: string, project: MicroProject) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: project.pdfProduct.title,
    description: project.pdfProduct.description,
    brand: {
      "@type": "Brand",
      name: "Calculator Factory"
    },
    offers: {
      "@type": "Offer",
      price: project.pdfProduct.price,
      priceCurrency: project.pdfProduct.currency,
      availability: "https://schema.org/InStock",
      url: `${baseUrl}/tools/${project.slug}`
    }
  };
}

export function buildPdfPages(project: MicroProject) {
  const lines = [
    project.description,
    "",
    "Формула:",
    project.tool.formula,
    "",
    "Поля калькулятора:",
    ...project.tool.fields.map((field) => `- ${field.label}`),
    "",
    "Практические блоки:",
    ...project.contentBlocks.flatMap((block) => [block.title, ...block.items.map((item) => `- ${item}`)]),
    "",
    "Монетизация страницы:",
    project.monetization.adSlot ? "- рекламный блок" : "",
    project.monetization.affiliate ? "- партнерский слот" : "",
    project.monetization.paidPdf ? "- PDF-таблица формул" : "",
    project.monetization.telegramCta ? "- email-подписка" : ""
  ].filter(Boolean);

  return [
    {
      title: project.pdfProduct.title,
      lines
    },
    {
      title: "FAQ",
      lines: project.faq.flatMap((item) => [item.question, item.answer])
    }
  ];
}

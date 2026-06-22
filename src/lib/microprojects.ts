import { z } from "zod";
import businessIdeaProjects from "@/data/microprojects/business-ideas.json";
import calculatorProjects from "@/data/microprojects/calculators.json";
import checklistProjects from "@/data/microprojects/checklists.json";
import directoryProjects from "@/data/microprojects/directories.json";
import documentGeneratorProjects from "@/data/microprojects/document-generators.json";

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

const documentFieldSchema = z.object({
  name: z.string().min(1),
  inputType: z.enum(["text", "textarea"]),
  label: z.string().min(1),
  placeholder: z.string().optional()
});

const toolSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("calculator"),
    fields: z.array(calculatorFieldSchema).min(1),
    formula: z.string().min(1),
    resultText: z.string().min(1),
    resultFormat: z.enum(["integer", "decimal", "money"]).default("decimal")
  }),
  z.object({
    type: z.literal("document-generator"),
    resultTitle: z.string().min(1),
    fields: z.array(documentFieldSchema).min(1),
    template: z.string().min(1)
  })
]);

const microProjectSchema = z.object({
  slug: z.string().min(1),
  title: z.string().min(1),
  description: z.string().min(1),
  projectType: z.enum(["business-idea", "calculator", "document-generator", "checklist", "template", "directory", "guide", "affiliate"]),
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
  tool: toolSchema.optional()
});

const microProjectListSchema = z.array(microProjectSchema);

export type MicroProject = z.infer<typeof microProjectSchema>;
export type MicroProjectTool = NonNullable<MicroProject["tool"]>;
export type CalculatorTool = Extract<MicroProjectTool, { type: "calculator" }>;
export type DocumentGeneratorTool = Extract<MicroProjectTool, { type: "document-generator" }>;

type ProjectFile = {
  source: string;
  items: unknown;
};

const projectFiles: ProjectFile[] = [
  { source: "business-ideas.json", items: businessIdeaProjects },
  { source: "calculators.json", items: calculatorProjects },
  { source: "document-generators.json", items: documentGeneratorProjects },
  { source: "checklists.json", items: checklistProjects },
  { source: "directories.json", items: directoryProjects }
];

function parseProjectFile(file: ProjectFile): MicroProject[] {
  return microProjectListSchema.parse(file.items);
}

export const microProjects = projectFiles.flatMap(parseProjectFile);

const duplicateSlug = microProjects
  .map((project) => project.slug)
  .find((slug, index, slugs) => slugs.indexOf(slug) !== index);

if (duplicateSlug) {
  throw new Error(`Duplicate microproject slug: ${duplicateSlug}`);
}

export const categoryLabels: Record<string, string> = {
  "business-ideas": "Бизнес-идеи",
  calculators: "Калькуляторы",
  documents: "Генераторы документов",
  checklists: "Чек-листы",
  templates: "Шаблоны"
};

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
  return microProjects.filter((project) => project.tool);
}

export function getProductProjects() {
  return microProjects.filter((project) => project.pdfProduct);
}

export function getCategorySlugs() {
  return Array.from(new Set(microProjects.map((project) => project.category))).sort();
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
  if (project.tool) {
    return `/tools/${project.slug}`;
  }

  if (project.projectType === "template") {
    return `/product/${project.slug}`;
  }

  return `/projects/${project.slug}`;
}

export function getMicroProjectBreadcrumbs(project: MicroProject, currentPath: string) {
  return [
    { name: "Главная", item: "/" },
    { name: "Проекты", item: "/projects" },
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
    "@type": project.tool ? "SoftwareApplication" : "Article",
    name: project.title,
    headline: project.title,
    description: project.description,
    url: `${baseUrl}${path}`,
    keywords: project.keywords.join(", "),
    applicationCategory: project.tool ? "BusinessApplication" : undefined,
    offers: project.pdfProduct
      ? {
          "@type": "Offer",
          price: project.pdfProduct.price,
          priceCurrency: project.pdfProduct.currency,
          url: `${baseUrl}/product/${project.slug}`
        }
      : undefined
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
      name: "MicroProject Factory"
    },
    offers: {
      "@type": "Offer",
      price: project.pdfProduct.price,
      priceCurrency: project.pdfProduct.currency,
      availability: "https://schema.org/InStock",
      url: `${baseUrl}/checkout?product=${project.slug}`
    }
  };
}

export function buildPdfPages(project: MicroProject) {
  const lines = [
    project.description,
    "",
    "Ключевые блоки:",
    ...project.contentBlocks.flatMap((block) => [block.title, ...block.items.map((item) => `- ${item}`)]),
    "",
    "Монетизация:",
    project.monetization.adSlot ? "- рекламный слот" : "",
    project.monetization.affiliate ? "- партнерские ссылки" : "",
    project.monetization.paidPdf ? "- платный PDF-продукт" : "",
    project.monetization.donation ? "- донат / Boosty" : "",
    project.monetization.telegramCta ? "- Telegram CTA" : ""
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

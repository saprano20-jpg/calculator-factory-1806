import { businessIdeas, type BusinessIdea } from "@/data/business-ideas";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";

type DatabaseIdea = Awaited<ReturnType<typeof prisma.businessIdea.findFirst>>;

function fromDatabaseIdea(idea: NonNullable<DatabaseIdea>): BusinessIdea {
  return {
    slug: idea.slug,
    title: idea.title,
    description: idea.description,
    investmentMin: idea.investmentMin,
    investmentMax: idea.investmentMax,
    paybackMonthsMin: idea.paybackMonthsMin,
    paybackMonthsMax: idea.paybackMonthsMax,
    profitMonthlyMin: idea.profitMonthlyMin,
    profitMonthlyMax: idea.profitMonthlyMax,
    risks: idea.risks,
    difficulty: idea.difficulty,
    category: idea.category,
    experienceLevel: idea.experienceLevel,
    hoursPerWeekMin: idea.hoursPerWeekMin,
    online: idea.online
  };
}

export async function getAllBusinessIdeas(): Promise<BusinessIdea[]> {
  if (isDatabaseConfigured) {
    try {
      const ideas = await prisma.businessIdea.findMany({
        orderBy: [{ category: "asc" }, { title: "asc" }]
      });

      if (ideas.length > 0) {
        const mergedIdeas = new Map<string, BusinessIdea>(businessIdeas.map((idea) => [idea.slug, idea]));

        for (const idea of ideas) {
          mergedIdeas.set(idea.slug, fromDatabaseIdea(idea));
        }

        return Array.from(mergedIdeas.values()).sort(
          (a, b) => a.category.localeCompare(b.category, "ru") || a.title.localeCompare(b.title, "ru")
        );
      }
    } catch (error) {
      console.warn("Using static business catalog fallback:", error);
    }
  }

  return businessIdeas;
}

export async function getBusinessIdeaBySlug(slug: string) {
  if (isDatabaseConfigured) {
    try {
      const idea = await prisma.businessIdea.findUnique({ where: { slug } });

      if (idea) {
        return fromDatabaseIdea(idea);
      }
    } catch (error) {
      console.warn(`Using static fallback for business idea ${slug}:`, error);
    }
  }

  return businessIdeas.find((idea) => idea.slug === slug) ?? null;
}

export async function getCatalogStats() {
  const ideas = await getAllBusinessIdeas();
  const categories = Array.from(new Set(ideas.map((idea) => idea.category))).sort();

  return {
    ideas,
    categories,
    total: ideas.length
  };
}

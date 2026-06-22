import type { BusinessIdea, ExperienceLevel } from "@/data/business-ideas";

export type MatchInput = {
  budget: number;
  country: string;
  city: string;
  experience: "beginner" | "basic" | "pro";
  hoursPerWeek: number;
};

export type MatchedIdea = BusinessIdea & {
  score: number;
  reasons: string[];
};

const experienceRank: Record<ExperienceLevel, number> = {
  BEGINNER: 0,
  BASIC: 1,
  PRO: 2
};

const inputExperienceRank: Record<MatchInput["experience"], number> = {
  beginner: 0,
  basic: 1,
  pro: 2
};

export function matchBusinessIdeas(ideas: BusinessIdea[], input: MatchInput): MatchedIdea[] {
  const normalizedCity = input.city.trim().toLowerCase();
  const normalizedCountry = input.country.trim().toLowerCase();
  const userExperience = inputExperienceRank[input.experience];

  return ideas
    .map((idea) => {
      let score = 0;
      const reasons: string[] = [];

      if (input.budget >= idea.investmentMin && input.budget <= idea.investmentMax * 1.25) {
        score += 38;
        reasons.push("попадает в ваш бюджет");
      } else if (input.budget > idea.investmentMax * 1.25) {
        score += 28;
        reasons.push("бюджета достаточно с запасом");
      } else {
        const coverage = input.budget / idea.investmentMin;
        score += Math.max(0, Math.round(coverage * 18));
      }

      if (input.hoursPerWeek >= idea.hoursPerWeekMin) {
        score += 20;
        reasons.push("подходит по времени в неделю");
      } else {
        score -= Math.min(20, (idea.hoursPerWeekMin - input.hoursPerWeek) * 2);
      }

      if (userExperience >= experienceRank[idea.experienceLevel]) {
        score += 18;
        reasons.push("подходит под ваш опыт");
      } else {
        score -= 12;
      }

      const monthlyRoi = idea.profitMonthlyMin / Math.max(idea.investmentMin, 1);
      score += Math.min(14, Math.round(monthlyRoi * 26));

      if (idea.online && input.hoursPerWeek <= 20) {
        score += 6;
        reasons.push("можно развивать частично онлайн");
      }

      if (!idea.online && normalizedCity.length > 1) {
        score += 5;
        reasons.push(`можно тестировать локально в городе ${input.city.trim()}`);
      }

      if (normalizedCountry.includes("рос") && idea.slug.includes("pvz")) {
        score += 5;
        reasons.push("особенно релевантно для российского рынка");
      }

      return {
        ...idea,
        score: Math.max(0, Math.min(100, score)),
        reasons: reasons.slice(0, 3)
      };
    })
    .sort((a, b) => b.score - a.score || a.investmentMin - b.investmentMin);
}

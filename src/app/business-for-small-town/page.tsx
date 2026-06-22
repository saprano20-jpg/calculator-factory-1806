import type { Metadata } from "next";
import { SeoLandingPage } from "@/components/SeoLandingPage";
import { seoLandings } from "@/data/seo-landings";
import { getAllBusinessIdeas } from "@/lib/catalog";
import { selectIdeasForSeoLanding } from "@/lib/seo-landing";

const config = seoLandings["small-town"];

export const metadata: Metadata = {
  title: config.title,
  description: config.description
};

export default async function BusinessForSmallTownPage() {
  const ideas = selectIdeasForSeoLanding(config.key, await getAllBusinessIdeas());

  return <SeoLandingPage config={config} ideas={ideas} />;
}

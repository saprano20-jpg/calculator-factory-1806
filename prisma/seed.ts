import { PrismaClient } from "@prisma/client";
import { businessIdeas } from "../src/data/business-ideas";

const prisma = new PrismaClient();

async function main() {
  for (const idea of businessIdeas) {
    await prisma.businessIdea.upsert({
      where: { slug: idea.slug },
      update: idea,
      create: idea
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
    console.log(`Seeded ${businessIdeas.length} business ideas`);
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });

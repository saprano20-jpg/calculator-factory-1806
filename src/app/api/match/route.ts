import { NextResponse } from "next/server";
import { z } from "zod";
import { getAllBusinessIdeas } from "@/lib/catalog";
import { matchBusinessIdeas } from "@/lib/matcher";

const matchSchema = z.object({
  budget: z.coerce.number().int().positive().max(1_000_000_000),
  country: z.string().min(2).max(80),
  city: z.string().min(2).max(80),
  experience: z.enum(["beginner", "basic", "pro"]),
  hoursPerWeek: z.coerce.number().int().min(1).max(120)
});

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = matchSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Проверьте поля формы", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const ideas = await getAllBusinessIdeas();
  const matches = matchBusinessIdeas(ideas, parsed.data).slice(0, 9);

  return NextResponse.json({ matches });
}

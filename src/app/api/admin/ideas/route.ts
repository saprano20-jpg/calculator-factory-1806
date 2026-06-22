import { NextResponse } from "next/server";
import { z } from "zod";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";

const ideaSchema = z.object({
  title: z.string().min(3).max(120),
  slug: z
    .string()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .max(120)
    .optional()
    .or(z.literal("")),
  description: z.string().min(20).max(1000),
  investmentMin: z.coerce.number().int().positive(),
  investmentMax: z.coerce.number().int().positive(),
  paybackMonthsMin: z.coerce.number().int().positive(),
  paybackMonthsMax: z.coerce.number().int().positive(),
  profitMonthlyMin: z.coerce.number().int().positive(),
  profitMonthlyMax: z.coerce.number().int().positive(),
  risks: z.string().min(10).max(1000),
  difficulty: z.enum(["LOW", "MEDIUM", "HIGH"]),
  category: z.string().min(2).max(80),
  experienceLevel: z.enum(["BEGINNER", "BASIC", "PRO"]),
  hoursPerWeekMin: z.coerce.number().int().min(1).max(120),
  online: z.coerce.boolean()
});

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9а-яё\s-]/gi, "")
    .replace(/[а-яё]+/gi, (match) =>
      match
        .split("")
        .map((letter) => {
          const map: Record<string, string> = {
            а: "a",
            б: "b",
            в: "v",
            г: "g",
            д: "d",
            е: "e",
            ё: "e",
            ж: "zh",
            з: "z",
            и: "i",
            й: "y",
            к: "k",
            л: "l",
            м: "m",
            н: "n",
            о: "o",
            п: "p",
            р: "r",
            с: "s",
            т: "t",
            у: "u",
            ф: "f",
            х: "h",
            ц: "c",
            ч: "ch",
            ш: "sh",
            щ: "sch",
            ы: "y",
            э: "e",
            ю: "yu",
            я: "ya",
            ь: "",
            ъ: ""
          };

          return map[letter.toLowerCase()] ?? "";
        })
        .join("")
    )
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export async function POST(request: Request) {
  if (!isDatabaseConfigured) {
    return NextResponse.json(
      { error: "Подключите DATABASE_URL, чтобы сохранять новые идеи в PostgreSQL." },
      { status: 503 }
    );
  }

  const body = await request.json();
  const parsed = ideaSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Проверьте поля формы", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { slug, ...data } = parsed.data;
  const finalSlug = slug || slugify(data.title);

  if (!finalSlug) {
    return NextResponse.json({ error: "Не удалось сформировать URL идеи" }, { status: 400 });
  }

  try {
    const idea = await prisma.businessIdea.create({
      data: {
        ...data,
        slug: finalSlug
      }
    });

    return NextResponse.json({ idea }, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Не удалось сохранить идею. Возможно, такой slug уже существует." },
      { status: 500 }
    );
  }
}

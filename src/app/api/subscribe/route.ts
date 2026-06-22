import { NextResponse } from "next/server";
import { z } from "zod";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";

const subscribeSchema = z.object({
  email: z.string().email(),
  source: z.string().max(80).optional(),
  budget: z.coerce.number().int().positive().optional(),
  country: z.string().max(80).optional(),
  city: z.string().max(80).optional(),
  experience: z.string().max(40).optional(),
  hoursPerWeek: z.coerce.number().int().min(1).max(120).optional()
});

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = subscribeSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Введите корректный email" }, { status: 400 });
  }

  if (!isDatabaseConfigured) {
    return NextResponse.json({
      ok: true,
      stored: false,
      message: "Email принят в демо-режиме. Подключите DATABASE_URL для постоянного хранения."
    });
  }

  try {
    await prisma.lead.create({ data: parsed.data });

    return NextResponse.json({ ok: true, stored: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Не удалось сохранить email" }, { status: 500 });
  }
}

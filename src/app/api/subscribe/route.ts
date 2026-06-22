import { NextResponse } from "next/server";
import { z } from "zod";

const subscribeSchema = z.object({
  email: z.string().email(),
  source: z.string().max(80).optional()
});

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = subscribeSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Введите корректный email" }, { status: 400 });
  }

  return NextResponse.json({
    ok: true,
    stored: false,
    message: "Email принят. Для постоянного хранения используйте Netlify Forms или подключите внешний email-сервис."
  });
}

import { NextResponse } from "next/server";
import { z } from "zod";
import { getBusinessIdeaBySlug } from "@/lib/catalog";
import { createTelegramStarsInvoiceLink, telegramStarsAmount } from "@/lib/telegram-stars";

const checkoutSchema = z.object({
  provider: z.enum(["telegram-stars"]).optional().default("telegram-stars"),
  slug: z.string().min(1)
});

export async function POST(request: Request) {
  const parsed = checkoutSchema.safeParse(await request.json());

  if (!parsed.success) {
    return NextResponse.json({ error: "Проверьте платежные параметры" }, { status: 400 });
  }

  const idea = await getBusinessIdeaBySlug(parsed.data.slug);

  if (!idea) {
    return NextResponse.json({ error: "Бизнес-идея не найдена" }, { status: 404 });
  }

  try {
    const invoiceUrl = await createTelegramStarsInvoiceLink({
      description: `PDF бизнес-план: ${idea.title}. Финансовая модель, расходы, чек-лист, риски и окупаемость.`,
      slug: idea.slug,
      title: `PDF план: ${idea.title}`
    });

    return NextResponse.json({
      amount: telegramStarsAmount,
      currency: "XTR",
      invoiceUrl,
      provider: "telegram-stars",
      slug: idea.slug,
      status: "invoice_created"
    });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error && error.message.includes("TELEGRAM_BOT_TOKEN")
            ? "TELEGRAM_BOT_TOKEN не настроен. Добавьте токен бота в Environment Variables."
            : "Не удалось создать счет Telegram Stars. Проверьте настройки Telegram Bot API."
      },
      { status: 500 }
    );
  }
}

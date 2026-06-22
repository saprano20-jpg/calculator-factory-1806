import { NextResponse } from "next/server";
import { getBusinessIdeaBySlug } from "@/lib/catalog";
import { createPaidPdfAccessToken } from "@/lib/pdf-access";
import { getSiteUrl } from "@/lib/site";
import { answerTelegramPreCheckoutQuery, parseTelegramStarsPayload, sendTelegramMessage } from "@/lib/telegram-stars";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type TelegramWebhookUpdate = {
  message?: {
    chat: {
      id: number;
    };
    successful_payment?: {
      invoice_payload: string;
      telegram_payment_charge_id?: string;
      total_amount: number;
    };
  };
  pre_checkout_query?: {
    id: string;
    invoice_payload: string;
  };
};

function isValidWebhookSecret(request: Request) {
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET?.trim();

  if (!secret) {
    return true;
  }

  return request.headers.get("x-telegram-bot-api-secret-token") === secret;
}

export async function POST(request: Request) {
  if (!isValidWebhookSecret(request)) {
    return NextResponse.json({ error: "Invalid Telegram webhook secret" }, { status: 401 });
  }

  const update = (await request.json()) as TelegramWebhookUpdate;
  const preCheckoutQuery = update.pre_checkout_query;

  if (preCheckoutQuery) {
    const payload = parseTelegramStarsPayload(preCheckoutQuery.invoice_payload);
    const idea = payload ? await getBusinessIdeaBySlug(payload.slug) : null;

    await answerTelegramPreCheckoutQuery(
      preCheckoutQuery.id,
      Boolean(idea),
      idea ? undefined : "Бизнес-план не найден. Попробуйте выбрать идею заново."
    );

    return NextResponse.json({ ok: true });
  }

  const successfulPayment = update.message?.successful_payment;

  if (successfulPayment && update.message) {
    const payload = parseTelegramStarsPayload(successfulPayment.invoice_payload);
    const idea = payload ? await getBusinessIdeaBySlug(payload.slug) : null;

    if (idea) {
      const token = createPaidPdfAccessToken(idea.slug, successfulPayment.telegram_payment_charge_id);
      const pdfUrl = `${getSiteUrl()}/business/${idea.slug}/pdf?access=paid&token=${encodeURIComponent(token)}`;

      await sendTelegramMessage(
        update.message.chat.id,
        `Оплата прошла успешно. Ваш PDF бизнес-план готов:\n${pdfUrl}\n\nСсылка активна 7 дней.`
      );
    }
  }

  return NextResponse.json({ ok: true });
}

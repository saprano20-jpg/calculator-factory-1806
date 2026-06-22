import { getSiteUrl } from "@/lib/site";

function getTelegramStarsAmount() {
  const rawAmount = process.env.TELEGRAM_STARS_AMOUNT?.trim();
  const amount = rawAmount ? Number(rawAmount) : 450;

  if (!Number.isSafeInteger(amount) || amount <= 0) {
    throw new Error("TELEGRAM_STARS_AMOUNT must be a positive integer amount of Telegram Stars");
  }

  return amount;
}

export const telegramStarsAmount = getTelegramStarsAmount();
export const telegramStarsPriceLabel = `${telegramStarsAmount} Stars`;

type TelegramApiResponse<T> =
  | {
      ok: true;
      result: T;
    }
  | {
      description?: string;
      error_code?: number;
      ok: false;
    };

type CreateInvoiceLinkInput = {
  description: string;
  slug: string;
  title: string;
};

function getTelegramBotToken() {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();

  if (!token) {
    throw new Error("TELEGRAM_BOT_TOKEN is not configured");
  }

  return token;
}

async function callTelegramBotApi<T>(method: string, body: Record<string, unknown>) {
  const response = await fetch(`https://api.telegram.org/bot${getTelegramBotToken()}/${method}`, {
    body: JSON.stringify(body),
    headers: {
      "Content-Type": "application/json"
    },
    method: "POST"
  });
  const data = (await response.json()) as TelegramApiResponse<T>;

  if (!response.ok || !data.ok) {
    throw new Error(data.ok ? `Telegram API HTTP ${response.status}` : data.description ?? "Telegram API request failed");
  }

  return data.result;
}

export function createTelegramStarsPayload(slug: string) {
  return JSON.stringify({
    createdAt: new Date().toISOString(),
    product: "pdf-business-plan",
    slug
  });
}

export function parseTelegramStarsPayload(payload: string): { product: "pdf-business-plan"; slug: string } | null {
  try {
    const parsed = JSON.parse(payload) as { product?: string; slug?: string };

    if (parsed.product !== "pdf-business-plan" || !parsed.slug) {
      return null;
    }

    return {
      product: "pdf-business-plan",
      slug: parsed.slug
    };
  } catch {
    return null;
  }
}

export async function createTelegramStarsInvoiceLink(input: CreateInvoiceLinkInput) {
  return callTelegramBotApi<string>("createInvoiceLink", {
    currency: "XTR",
    description: input.description.slice(0, 255),
    payload: createTelegramStarsPayload(input.slug),
    prices: [
      {
        amount: telegramStarsAmount,
        label: "PDF бизнес-план"
      }
    ],
    provider_token: "",
    start_parameter: `pdf-${input.slug}`,
    title: input.title.slice(0, 32)
  });
}

export async function answerTelegramPreCheckoutQuery(preCheckoutQueryId: string, ok: boolean, errorMessage?: string) {
  return callTelegramBotApi<boolean>("answerPreCheckoutQuery", {
    error_message: errorMessage,
    ok,
    pre_checkout_query_id: preCheckoutQueryId
  });
}

export async function sendTelegramMessage(chatId: number, text: string) {
  return callTelegramBotApi<{ message_id: number }>("sendMessage", {
    chat_id: chatId,
    disable_web_page_preview: true,
    text
  });
}

export function getTelegramWebhookUrl() {
  return `${getSiteUrl()}/api/telegram/webhook`;
}

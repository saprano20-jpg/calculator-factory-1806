const SUBSCRIBE_FORM_NAME = "subscribe";
const TELEGRAM_API_BASE_URL = "https://api.telegram.org";

function jsonResponse(statusCode, body) {
  return {
    statusCode,
    headers: {
      "Content-Type": "application/json; charset=utf-8"
    },
    body: JSON.stringify(body)
  };
}

function parseBody(event) {
  if (!event || !event.body) {
    return {};
  }

  const body = event.isBase64Encoded ? Buffer.from(event.body, "base64").toString("utf8") : event.body;

  try {
    return JSON.parse(body);
  } catch {
    const params = new URLSearchParams(body);
    return Object.fromEntries(params.entries());
  }
}

function parseMaybeJson(value) {
  if (typeof value !== "string") {
    return value;
  }

  const trimmed = value.trim();

  if (!trimmed) {
    return value;
  }

  try {
    return JSON.parse(trimmed);
  } catch {
    return value;
  }
}

function getObjectValue(source, keys) {
  if (!source || typeof source !== "object") {
    return "";
  }

  for (const key of keys) {
    const value = source[key];

    if (typeof value === "string" && value.trim()) {
      return value.trim();
    }

    if (Array.isArray(value) && value.length > 0) {
      return String(value[0]).trim();
    }
  }

  return "";
}

function extractSubmission(rawBody) {
  const normalizedPayload = parseMaybeJson(rawBody.payload);
  const payload = normalizedPayload && typeof normalizedPayload === "object" ? normalizedPayload : rawBody;
  const data = payload.data && typeof payload.data === "object" ? payload.data : payload;

  const formName =
    getObjectValue(payload, ["form_name", "formName", "name"]) ||
    getObjectValue(rawBody, ["form_name", "formName", "form-name"]) ||
    getObjectValue(data, ["form-name"]);

  return {
    formName,
    email: getObjectValue(data, ["email", "Email"]),
    source: getObjectValue(data, ["source", "Source"]) || "unknown",
    createdAt:
      getObjectValue(payload, ["created_at", "createdAt", "created"]) ||
      getObjectValue(rawBody, ["created_at", "createdAt", "created"]) ||
      new Date().toISOString()
  };
}

function formatDateTime(value) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return new Date().toLocaleString("ru-RU", { timeZone: "Europe/Minsk" });
  }

  return date.toLocaleString("ru-RU", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Europe/Minsk"
  });
}

function buildTelegramMessage(submission) {
  return [
    "Новая подписка",
    "",
    `Email: ${submission.email}`,
    `Источник: ${submission.source}`,
    `Время: ${formatDateTime(submission.createdAt)}`
  ].join("\n");
}

async function sendTelegramMessage(text) {
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!botToken || !chatId) {
    throw new Error("TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID are required");
  }

  const response = await fetch(`${TELEGRAM_API_BASE_URL}/bot${botToken}/sendMessage`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      chat_id: chatId,
      text
    })
  });

  if (!response.ok) {
    const details = await response.text();
    throw new Error(`Telegram API error ${response.status}: ${details}`);
  }
}

async function handleFormSubmission(event) {
  if (event.httpMethod && event.httpMethod !== "POST") {
    return jsonResponse(405, { ok: false, error: "Method not allowed" });
  }

  const rawBody = parseBody(event);
  const submission = extractSubmission(rawBody);

  if (submission.formName && submission.formName !== SUBSCRIBE_FORM_NAME) {
    return jsonResponse(200, { ok: true, skipped: true, reason: "Different form" });
  }

  if (!submission.email) {
    return jsonResponse(400, { ok: false, error: "Email is required" });
  }

  try {
    await sendTelegramMessage(buildTelegramMessage(submission));
    return jsonResponse(200, { ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error("Telegram form notification failed:", message);
    return jsonResponse(502, { ok: false, error: "Telegram notification failed" });
  }
}

exports.handler = handleFormSubmission;
exports.handleFormSubmission = handleFormSubmission;

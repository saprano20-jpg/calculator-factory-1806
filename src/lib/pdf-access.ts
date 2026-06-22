import { createHmac, timingSafeEqual } from "crypto";

const paidPdfTtlMs = 7 * 24 * 60 * 60 * 1000;

type PaidPdfTokenPayload = {
  chargeId?: string;
  exp: number;
  slug: string;
};

function getPdfAccessSecret() {
  return process.env.PAYMENT_ACCESS_SECRET || process.env.TELEGRAM_BOT_TOKEN || "local-development-pdf-access-secret";
}

function toBase64Url(value: string | Buffer) {
  return Buffer.from(value).toString("base64url");
}

function sign(payload: string) {
  return createHmac("sha256", getPdfAccessSecret()).update(payload).digest("base64url");
}

export function createPaidPdfAccessToken(slug: string, chargeId?: string) {
  const payload: PaidPdfTokenPayload = {
    chargeId,
    exp: Date.now() + paidPdfTtlMs,
    slug
  };
  const encodedPayload = toBase64Url(JSON.stringify(payload));

  return `${encodedPayload}.${sign(encodedPayload)}`;
}

export function verifyPaidPdfAccessToken(slug: string, token?: string | null) {
  if (!token) {
    return false;
  }

  const [encodedPayload, signature] = token.split(".");

  if (!encodedPayload || !signature) {
    return false;
  }

  const expectedSignature = sign(encodedPayload);
  const signatureBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expectedSignature);

  if (signatureBuffer.length !== expectedBuffer.length || !timingSafeEqual(signatureBuffer, expectedBuffer)) {
    return false;
  }

  try {
    const payload = JSON.parse(Buffer.from(encodedPayload, "base64url").toString("utf8")) as PaidPdfTokenPayload;

    return payload.slug === slug && payload.exp > Date.now();
  } catch {
    return false;
  }
}

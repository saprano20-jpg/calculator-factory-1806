"use client";

import { useState, useTransition } from "react";
import { ExternalLink, Loader2 } from "lucide-react";

type TelegramStarsCheckoutButtonProps = {
  slug: string;
  starsAmount: number;
};

declare global {
  interface Window {
    Telegram?: {
      WebApp?: {
        openInvoice?: (url: string) => void;
      };
    };
  }
}

export function TelegramStarsCheckoutButton({ slug, starsAmount }: TelegramStarsCheckoutButtonProps) {
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function startPayment() {
    setError(null);
    startTransition(async () => {
      try {
        const response = await fetch("/api/checkout", {
          body: JSON.stringify({ slug }),
          headers: {
            "Content-Type": "application/json"
          },
          method: "POST"
        });
        const data = (await response.json()) as { error?: string; invoiceUrl?: string };

        if (!response.ok || !data.invoiceUrl) {
          throw new Error(data.error ?? "Не удалось создать счет Telegram Stars");
        }

        if (window.Telegram?.WebApp?.openInvoice) {
          window.Telegram.WebApp.openInvoice(data.invoiceUrl);
          return;
        }

        window.location.href = data.invoiceUrl;
      } catch (paymentError) {
        setError(paymentError instanceof Error ? paymentError.message : "Не удалось открыть оплату");
      }
    });
  }

  return (
    <div className="grid gap-3">
      <button className="primary-button justify-center" disabled={isPending} onClick={startPayment} type="button">
        {isPending ? <Loader2 className="animate-spin" size={16} aria-hidden /> : <ExternalLink size={16} aria-hidden />}
        Оплатить через Telegram Stars ({starsAmount} Stars)
      </button>
      {error ? <p className="text-sm font-bold text-red-700">{error}</p> : null}
    </div>
  );
}

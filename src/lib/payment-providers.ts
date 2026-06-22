export type PaymentProviderId = "yookassa" | "stripe" | "telegram-stars";

export type PaymentProvider = {
  id: PaymentProviderId;
  name: string;
  status: "active" | "planned";
  currency: string;
  note: string;
};

export const paymentProviders: PaymentProvider[] = [
  {
    id: "yookassa",
    name: "ЮKassa",
    status: "planned",
    currency: "RUB",
    note: "Подойдет для оплат банковскими картами и локального рынка."
  },
  {
    id: "stripe",
    name: "Stripe",
    status: "planned",
    currency: "USD",
    note: "Подойдет для международных оплат и подписок."
  },
  {
    id: "telegram-stars",
    name: "Telegram Stars",
    status: "active",
    currency: "XTR",
    note: "Основной способ оплаты PDF бизнес-планов через Telegram Bot API."
  }
];

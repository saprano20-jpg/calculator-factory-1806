# Release Notes

## 2026-06-18 - Buyer clarity and Telegram Stars checkout

### Release status

Current project state is ready to be saved in Git.

Verification completed:

- `npm.cmd run typecheck` - passed.
- `npm.cmd run build` - passed.
- `sitemap.ts` generated 2019 URLs.
- `/checkout`, `/order`, `/success` are excluded from sitemap.

Build summary:

- Framework: Next.js 15.5.19.
- Static pages generated: 1033.
- Dynamic routes include `/checkout`, `/api/checkout`, `/api/telegram/webhook`, `/business/[slug]/pdf`.
- Prisma Client generated successfully.

Non-blocking warning:

- Prisma warns that `package.json#prisma` is deprecated and should later be migrated to `prisma.config.ts`.

### Product goal of this release

This release makes the site clearer for a buyer and saves the current commercial state of the MVP:

- The buyer should quickly understand what is sold.
- The buyer should see the price and purchase path.
- Business pages now focus on the two main actions.
- Checkout is oriented around Telegram Stars payment.
- Full PDF access is prepared through signed access links after payment.

### Buyer-facing changes

- Removed the public `/admin` link from the main header.
- Updated the free plan wording from `Подбор из 200 идей` to `Подбор из 1000 идей`.
- Simplified the business idea page actions to:
  - `Получить бесплатный план запуска`.
  - `Купить PDF бизнес-план за $9`.
- Added clearer PDF preview messaging.
- Added an explicit "Что входит в полный PDF" block:
  - Финансовая модель.
  - Расходы.
  - Чек-лист.
  - Пошаговый план.
  - Риски.
  - Окупаемость.
- Updated checkout to explain the payment flow step by step.
- Updated contact, product, privacy and footer messaging around Telegram Stars.

### Payment and access changes

Telegram Stars is now the active checkout architecture.

Implemented:

- `/api/checkout` creates a Telegram Stars invoice link.
- `TelegramStarsCheckoutButton` starts payment from the checkout page.
- `/api/telegram/webhook` handles Telegram webhook updates.
- Pre-checkout validation confirms that the selected business idea exists.
- Successful payment generates a signed paid PDF access token.
- The bot sends the buyer a full PDF link after successful payment.
- Paid PDF links use `/business/[slug]/pdf?access=paid&token=...`.
- Paid PDF access tokens are valid for 7 days.
- `/api/order` now returns `410 Gone` because manual orders are disabled.
- `/order` redirects to `/checkout`.

### PDF changes

- `/business/[slug]/pdf` still gives a free preview by default.
- Free preview remains limited to the first 2 pages.
- Full demo PDF remains available for demo businesses via `access=demo-full`.
- Paid full PDF is available only with a valid signed token.
- PDF content now explicitly states what the full PDF includes.

### SEO and sitemap changes

- Added dedicated homepage metadata:
  - Title: `Какой бизнес открыть с вашим бюджетом?`
  - Description mentions подбор по бюджету and catalog of 1000 ideas.
- Removed commercial utility pages from sitemap:
  - `/checkout`
  - `/order`
  - `/success`
- Kept indexable public pages and business SEO pages in sitemap.

### Environment variables

Required or supported variables for production:

```env
DATABASE_URL=""
NEXT_PUBLIC_APP_URL=""
NEXT_PUBLIC_GA_ID=""
OPENAI_API_KEY=""
OPENAI_MODEL="gpt-4o-mini"
TELEGRAM_BOT_TOKEN=""
TELEGRAM_WEBHOOK_SECRET=""
TELEGRAM_STARS_AMOUNT="450"
PAYMENT_ACCESS_SECRET=""
```

Production notes:

- `NEXT_PUBLIC_APP_URL` should point to the final production domain.
- `TELEGRAM_BOT_TOKEN` is required for creating invoices and sending PDF links.
- `TELEGRAM_WEBHOOK_SECRET` should match the secret token configured in Telegram webhook settings.
- `TELEGRAM_STARS_AMOUNT` controls the PDF price in Stars.
- `PAYMENT_ACCESS_SECRET` signs paid PDF tokens. Keep it stable and private.

### Telegram setup checklist

Before real sales:

- Create or configure a Telegram bot.
- Add `TELEGRAM_BOT_TOKEN` to hosting environment variables.
- Add `PAYMENT_ACCESS_SECRET` to hosting environment variables.
- Set `NEXT_PUBLIC_APP_URL` to the deployed domain.
- Register Telegram webhook:

```text
https://<production-domain>/api/telegram/webhook
```

- If using webhook secret protection, send `TELEGRAM_WEBHOOK_SECRET` as Telegram's `secret_token`.
- Test a full Telegram Stars payment with a real bot.
- Confirm that the bot sends the PDF link after payment.

### Changed areas

- Header and footer navigation.
- Business idea detail page CTAs.
- PDF generation route.
- Checkout page.
- Product page FAQ.
- Contact page.
- Privacy page.
- Pricing page.
- Sitemap.
- Telegram Stars payment helpers.
- Paid PDF access token helpers.
- Telegram webhook route.
- Checkout API route.
- Order route behavior.
- Environment example file.

### Operational notes

- `/admin` route still exists for internal use, but it is no longer linked from the public interface.
- `/checkout`, `/order`, and `/success` routes still exist technically, but they are excluded from sitemap.
- `/order` is now a redirect path to `/checkout` for compatibility with old links.
- Manual order form and manual checkout helpers were removed from the active flow.
- The project builds successfully on the current local environment.

### Recommended next steps

- Push the commit to GitHub.
- Deploy the saved state to Netlify or Vercel.
- Add production environment variables.
- Configure Telegram webhook.
- Run a real Telegram Stars purchase test.
- After payment testing, update public pricing text if the Stars amount should map to a different USD price.

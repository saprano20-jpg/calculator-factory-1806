# DEPLOY.md

## Цель

Задеплоить проект `business-by-budget` на Vercel и подготовить его к первой продаже PDF бизнес-плана через Telegram Stars.

Проверенный GitHub commit релизного состояния:

```text
854b99dd8d8c0fb095a625d029ad64b11e11ec7d
```

Проверено командой:

```bash
git ls-remote origin refs/heads/main
```

## 1. Что уже готово в проекте

- Next.js 15 project с App Router.
- TypeScript.
- Tailwind CSS.
- Prisma Client.
- PostgreSQL schema.
- Каталог бизнес-идей.
- SEO-страницы бизнесов.
- PDF preview для каждой идеи.
- Платный full PDF через signed token.
- Checkout через Telegram Stars.
- Telegram webhook endpoint.
- Sitemap и robots.
- `.env` защищен через `.gitignore`.
- `.env.example` содержит список переменных.

## 2. Настройки Vercel

В Vercel Dashboard:

1. Откройте `Add New` -> `Project`.
2. Выберите GitHub repository:

```text
saprano20-jpg/business-by-budget
```

3. Framework Preset:

```text
Next.js
```

4. Root Directory:

```text
./
```

5. Install Command:

```bash
npm install
```

6. Build Command:

```bash
npm run build
```

7. Output Directory:

```text
оставить пустым / default
```

Важно: не ставить `.next` как Output Directory в Vercel. `.next` был нужен для Netlify-настройки, но Vercel сам обрабатывает Next.js build output.

8. Node.js version:

```text
20.x или выше
```

В `package.json` уже указано:

```json
{
  "engines": {
    "node": ">=20"
  }
}
```

## 3. Обязательные Environment Variables

### Минимум для корректного production-сайта

```env
NEXT_PUBLIC_APP_URL="https://your-project.vercel.app"
```

Без этой переменной сайт соберется, но ссылки для sitemap, metadata и Telegram PDF-ссылок могут указывать на старый fallback-домен.

### Обязательные для первой продажи через Telegram Stars

```env
TELEGRAM_BOT_TOKEN=""
TELEGRAM_WEBHOOK_SECRET=""
TELEGRAM_STARS_AMOUNT="450"
PAYMENT_ACCESS_SECRET=""
NEXT_PUBLIC_APP_URL="https://your-project.vercel.app"
```

Зачем нужны:

- `TELEGRAM_BOT_TOKEN` - создание invoice, подтверждение pre-checkout и отправка ссылки на PDF.
- `TELEGRAM_WEBHOOK_SECRET` - защита webhook от посторонних запросов.
- `TELEGRAM_STARS_AMOUNT` - цена PDF в Telegram Stars.
- `PAYMENT_ACCESS_SECRET` - подпись paid PDF token.
- `NEXT_PUBLIC_APP_URL` - абсолютная ссылка на полный PDF после оплаты.

### Обязательные для сбора email и работы админки

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/DATABASE?schema=public"
```

Если `DATABASE_URL` не задан:

- подбор бизнесов продолжит работать;
- каталог и SEO-страницы продолжат работать;
- email-лиды не будут сохраняться постоянно;
- админское добавление бизнес-идей не будет работать;
- API подписки вернет demo-ответ без записи в базу.

### Необязательные, но полезные

```env
NEXT_PUBLIC_GA_ID=""
OPENAI_API_KEY=""
OPENAI_MODEL="gpt-4o-mini"
```

Зачем нужны:

- `NEXT_PUBLIC_GA_ID` - Google Analytics.
- `OPENAI_API_KEY` - AI-планы запуска.
- `OPENAI_MODEL` - модель для AI-планов.

Если `OPENAI_API_KEY` не задан, проект использует локальный fallback-генератор плана.

## 4. Полный пример ENV для Vercel

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/DATABASE?schema=public"
NEXT_PUBLIC_APP_URL="https://your-project.vercel.app"
NEXT_PUBLIC_GA_ID=""
OPENAI_API_KEY=""
OPENAI_MODEL="gpt-4o-mini"
TELEGRAM_BOT_TOKEN="123456789:telegram_bot_token"
TELEGRAM_WEBHOOK_SECRET="long-random-webhook-secret"
TELEGRAM_STARS_AMOUNT="450"
PAYMENT_ACCESS_SECRET="long-random-payment-secret"
```

Рекомендации по секретам:

- `TELEGRAM_WEBHOOK_SECRET` сделать длинной случайной строкой.
- `PAYMENT_ACCESS_SECRET` сделать длинной случайной строкой и не менять после старта продаж, иначе старые paid PDF ссылки перестанут проходить проверку.

## 5. PostgreSQL и Prisma

Для MVP в production можно использовать Vercel Postgres, Supabase, Neon или любой PostgreSQL-compatible провайдер.

После создания базы:

1. Скопировать connection string в `DATABASE_URL`.
2. Добавить `DATABASE_URL` в Vercel Environment Variables.
3. Локально или через одноразовую команду применить схему:

```bash
npm run db:push
```

4. Если нужно заполнить базу seed-данными:

```bash
npm run db:seed
```

Примечание: сейчас в проекте нет папки `prisma/migrations`, поэтому для MVP используется `prisma db push`. Перед более серьезным production-релизом лучше перейти на Prisma migrations.

## 6. Telegram Stars setup

### 6.1. Подготовить бота

1. Создать или открыть Telegram bot через BotFather.
2. Получить bot token.
3. Добавить token в Vercel как:

```env
TELEGRAM_BOT_TOKEN=""
```

4. Проверить, что бот может отправлять сообщения пользователю после оплаты.

### 6.2. Настроить webhook

Production webhook endpoint:

```text
https://your-project.vercel.app/api/telegram/webhook
```

Если используется `TELEGRAM_WEBHOOK_SECRET`, webhook должен быть зарегистрирован с таким же `secret_token`.

Пример команды:

```bash
curl -X POST "https://api.telegram.org/bot<TELEGRAM_BOT_TOKEN>/setWebhook" \
  -H "Content-Type: application/json" \
  -d "{\"url\":\"https://your-project.vercel.app/api/telegram/webhook\",\"secret_token\":\"<TELEGRAM_WEBHOOK_SECRET>\"}"
```

Проверка webhook:

```bash
curl "https://api.telegram.org/bot<TELEGRAM_BOT_TOKEN>/getWebhookInfo"
```

## 7. Как работает покупка PDF

1. Пользователь открывает страницу бизнес-идеи, например:

```text
/business/ozon-pvz
```

2. Нажимает:

```text
Купить PDF бизнес-план за $9
```

3. Попадает на:

```text
/checkout?business=ozon-pvz
```

4. Нажимает оплату Telegram Stars.
5. Frontend вызывает:

```text
POST /api/checkout
```

6. API создает invoice link через Telegram Bot API.
7. Пользователь оплачивает invoice в Telegram.
8. Telegram отправляет webhook на:

```text
POST /api/telegram/webhook
```

9. Webhook проверяет платеж, создает paid PDF token и отправляет пользователю ссылку:

```text
/business/ozon-pvz/pdf?access=paid&token=...
```

10. PDF route проверяет token и отдает полный PDF.

## 8. Проверка после деплоя

После первого Vercel deploy открыть:

```text
https://your-project.vercel.app/
https://your-project.vercel.app/product
https://your-project.vercel.app/pricing
https://your-project.vercel.app/business/ozon-pvz
https://your-project.vercel.app/business/ozon-pvz/plan
https://your-project.vercel.app/business/ozon-pvz/pdf
https://your-project.vercel.app/checkout?business=ozon-pvz
https://your-project.vercel.app/sitemap.xml
https://your-project.vercel.app/robots.txt
```

Ожидаемое поведение:

- Главная открывается.
- Product объясняет PDF бизнес-планы.
- Pricing показывает тарифы.
- Business page показывает только 2 главных CTA.
- Plan page открывает бесплатный план запуска.
- PDF без token отдает preview.
- Checkout показывает Telegram Stars flow.
- Sitemap не содержит `/checkout`, `/order`, `/success`.
- Robots открывается.

## 9. Smoke test первой продажи

Перед тем как давать ссылку покупателю:

1. Проверить, что Vercel deploy успешен.
2. Проверить `NEXT_PUBLIC_APP_URL`.
3. Проверить `TELEGRAM_BOT_TOKEN`.
4. Проверить `TELEGRAM_WEBHOOK_SECRET`.
5. Проверить `PAYMENT_ACCESS_SECRET`.
6. Проверить `TELEGRAM_STARS_AMOUNT`.
7. Открыть `/checkout?business=ozon-pvz`.
8. Нажать оплату Telegram Stars.
9. Убедиться, что открывается Telegram invoice.
10. Провести тестовую оплату.
11. Убедиться, что бот отправил ссылку на PDF.
12. Открыть ссылку и проверить, что PDF полный, а не preview.
13. Проверить, что ссылка работает 7 дней и содержит `access=paid&token=`.

## 10. Список действий для запуска первой продажи

1. Сделать deploy на Vercel из `main`.
2. Добавить все production ENV.
3. Подключить PostgreSQL и применить схему через `npm run db:push`.
4. Настроить Telegram webhook.
5. Проверить `/checkout?business=ozon-pvz`.
6. Провести тестовую оплату Telegram Stars.
7. Проверить получение paid PDF ссылки от бота.
8. Проверить PDF на телефоне и desktop.
9. Открыть `/product` и убедиться, что покупатель понимает состав продукта.
10. Открыть `/business/ozon-pvz` и убедиться, что есть понятная кнопка покупки.
11. Опубликовать ссылку на один конкретный оффер:

```text
https://your-project.vercel.app/business/ozon-pvz
```

12. Первые продажи вести вручную в таблице:
    - дата;
    - business slug;
    - Telegram username;
    - сумма Stars;
    - PDF link;
    - статус выдачи;
    - обратная связь.

## 11. Что не забыть перед рекламой

- Убедиться, что цена в интерфейсе не конфликтует с `TELEGRAM_STARS_AMOUNT`.
- Проверить актуальность Telegram contact link.
- Проверить `/privacy` и `/terms`.
- Проверить, что `/admin` не виден в публичной навигации.
- Проверить, что `.env` не попал в GitHub.
- Проверить, что GitHub latest commit задеплоен Vercel.

## 12. Полезные ссылки

- Vercel Next.js docs: https://vercel.com/docs/frameworks/nextjs
- Vercel Environment Variables docs: https://vercel.com/docs/projects/environment-variables
- Telegram Bot API payments: https://core.telegram.org/bots/api#payments
- Telegram Stars payments: https://core.telegram.org/bots/payments-stars

# Публикация на GitHub и Vercel

## 1. Загрузить проект на GitHub

```bash
git init
git add .
git commit -m "Initial MVP"
git branch -M main
git remote add origin https://github.com/USERNAME/business-by-budget.git
git push -u origin main
```

Перед `git add .` проверьте, что в проекте нет файла `.env`. В репозиторий должен попадать только `.env.example`.

## 2. Подключить GitHub к Vercel

1. Откройте Vercel Dashboard.
2. Нажмите `Add New` -> `Project`.
3. Выберите GitHub-репозиторий `business-by-budget`.
4. Framework Preset: `Next.js`.
5. Build Command: `npm run build`.
6. Install Command: `npm install`.
7. Output Directory оставьте пустым.

## 3. Environment Variables в Vercel

Обязательные:

```bash
NEXT_PUBLIC_APP_URL=https://your-project.vercel.app
```

Для базы и сохранения email:

```bash
DATABASE_URL=postgresql://USER:PASSWORD@HOST:PORT/DATABASE?schema=public
```

Для AI-планов:

```bash
OPENAI_API_KEY=your_openai_api_key
OPENAI_MODEL=gpt-4o-mini
```

Без `DATABASE_URL` формы работают в демо-режиме. Без `OPENAI_API_KEY` AI-планы используют локальный fallback-генератор.

## 4. Получить production URL

После первого деплоя Vercel покажет домен вида:

```bash
https://business-by-budget.vercel.app
```

Скопируйте этот URL, добавьте его в `NEXT_PUBLIC_APP_URL` и сделайте redeploy, чтобы sitemap и metadata использовали production-домен.

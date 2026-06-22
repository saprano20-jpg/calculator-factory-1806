# Google Analytics 4

## Where To Put The Measurement ID

1. Open Google Analytics.
2. Go to `Admin` -> `Data streams` -> select the web stream.
3. Copy the `Measurement ID`. It looks like `G-XXXXXXXXXX`.
4. Add it to the project environment variables:

```env
NEXT_PUBLIC_GA_ID="G-XXXXXXXXXX"
```

## Local Development

Create or update `.env.local`:

```env
NEXT_PUBLIC_GA_ID="G-XXXXXXXXXX"
```

Restart the dev server after changing environment variables.

## Netlify

1. Open the Netlify site dashboard.
2. Go to `Site configuration` -> `Environment variables`.
3. Add:

```env
NEXT_PUBLIC_GA_ID=G-XXXXXXXXXX
```

4. Redeploy the site.

If `NEXT_PUBLIC_GA_ID` is empty, the Google Analytics component renders nothing.

## Implementation

The analytics component is connected in `src/app/layout.tsx`.

Files:

- `src/components/GoogleAnalytics.tsx`
- `src/components/GoogleAnalyticsPageView.tsx`

The component loads the GA4 `gtag.js` script and sends page views for App Router navigation.

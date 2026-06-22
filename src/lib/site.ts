export const productionSiteUrl = process.env.SITE_URL?.trim() || "https://calculator-factory-1806.netlify.app";

export function getSiteUrl() {
  const siteUrl = process.env.SITE_URL?.trim() || process.env.NEXT_PUBLIC_SITE_URL?.trim() || process.env.NEXT_PUBLIC_APP_URL?.trim();

  return (siteUrl && siteUrl.length > 0 ? siteUrl : productionSiteUrl).replace(/\/$/, "");
}

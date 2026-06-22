import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = getSiteUrl();

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/admin",
          "/api",
          "/business",
          "/business-for-",
          "/business-under-",
          "/catalog",
          "/checkout",
          "/order",
          "/pricing",
          "/product",
          "/projects",
          "/success"
        ]
      }
    ],
    sitemap: `${baseUrl}/sitemap.xml`
  };
}

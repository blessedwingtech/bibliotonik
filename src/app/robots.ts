import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://biblio.bittonik.com";

  return {
    rules: [
      {
        userAgent: "*",
        allow: [
          "/",
          "/documents/",
          "/explorer",
          "/disciplines",
          "/institutions",
          "/recherche",
          "/soutenir",
          "/transparence",
          "/legal/",
          "/api/documents/",
          "/api/oai",
        ],
        disallow: [
          "/admin/",
          "/mes-documents/",
          "/profil/",
          "/depot/",
          "/api/auth/",
          "/api/reports/",
          "/api/user/",
        ],
      },
      {
        userAgent: ["Googlebot", "Google-Extended", "Googlebot-Image"],
        allow: [
          "/",
          "/documents/",
          "/api/documents/",
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}

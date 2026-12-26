import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl =
    process.env.NEXT_PUBLIC_APP_URL || "https://biblio.bittonik.com";

  const publicAllow = [
    "/",
    "/documents/",
    "/explorer",
    "/disciplines",
    "/institutions",
    "/recherche",
    "/numerisation",
    "/faq",
    "/soutenir",
    "/transparence",
    "/legal/",
    "/api/documents/",
    "/api/oai",
    "/llms.txt",
  ];

  const privateDisallow = [
    "/admin/",
    "/mes-documents/",
    "/profil/",
    "/depot/",
    "/connexion",
    "/inscription",
    "/signaler",
    "/api/auth/",
    "/api/admin/",
    "/api/reports/",
    "/api/user/",
    "/api/webhooks/",
    "/api/health",
  ];

  return {
    rules: [
      {
        userAgent: "*",
        allow: publicAllow,
        disallow: privateDisallow,
      },
      {
        userAgent: [
          "Googlebot",
          "Google-Extended",
          "Googlebot-Image",
          "OAI-SearchBot",
          "GPTBot",
          "ClaudeBot",
          "PerplexityBot",
        ],
        allow: publicAllow,
        disallow: privateDisallow,
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}

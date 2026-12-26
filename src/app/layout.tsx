import type { Metadata } from "next";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { AuthProvider } from "@/components/providers/AuthProvider";
import { ToastProvider } from "@/components/ui/Toast";

const appUrl =
  process.env.NEXT_PUBLIC_APP_URL || "https://biblio.bittonik.com";
const defaultTitle =
  "BiblioTonik — Dépôt Numérique Académique et Patrimonial Ouvert";
const defaultDescription =
  "Plateforme indépendante, ouverte et gratuite de conservation, valorisation et diffusion des écrits intellectuels, mémoires, thèses, livres et archives historiques.";

export const metadata: Metadata = {
  title: {
    template: "%s | BiblioTonik",
    default: defaultTitle,
  },
  description: defaultDescription,
  metadataBase: new URL(appUrl),
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "fr_FR",
    url: appUrl,
    siteName: "BiblioTonik",
    title: defaultTitle,
    description: defaultDescription,
  },
  twitter: {
    card: "summary_large_image",
    title: defaultTitle,
    description: defaultDescription,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },
};

const globalJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${appUrl}/#organization`,
      name: "BiblioTonik",
      url: appUrl,
      description: defaultDescription,
      logo: `${appUrl}/icon.svg`,
      parentOrganization: {
        "@type": "Organization",
        name: "Blessed Wing Technology",
        url: "https://bittonik.com",
      },
      founder: {
        "@type": "Person",
        name: "Louis Bentzky",
        url: "https://bittonik.com/fondateur/",
        sameAs: ["https://bittonik.com/fondateur/", "https://bentz.bittonik.com"],
      },
      sameAs: [
        "https://bittonik.com",
        "https://shop.bittonik.com",
        "https://press.bittonik.com",
        "https://memo.bittonik.com",
        "https://pay.bittonik.com",
      ],
    },
    {
      "@type": "WebSite",
      "@id": `${appUrl}/#website`,
      url: appUrl,
      name: "BiblioTonik",
      inLanguage: "fr",
      publisher: {
        "@id": `${appUrl}/#organization`,
      },
      potentialAction: {
        "@type": "SearchAction",
        target: `${appUrl}/recherche?q={search_term_string}`,
        "query-input": "required name=search_term_string",
      },
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" className="h-full">
      <body className="flex flex-col min-h-screen bg-[#FAF8F5] text-slate-900 font-sans antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(globalJsonLd) }}
        />
        <AuthProvider>
          <ToastProvider>
            <Header />
            <main className="flex-1">{children}</main>
            <Footer />
          </ToastProvider>
        </AuthProvider>
      </body>
    </html>
  );
}

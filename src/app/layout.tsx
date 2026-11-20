import type { Metadata } from "next";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { AuthProvider } from "@/components/providers/AuthProvider";
import { ToastProvider } from "@/components/ui/Toast";

export const metadata: Metadata = {
  title: {
    template: "%s | BiblioTonik",
    default: "BiblioTonik — Dépôt Numérique Académique et Patrimonial Ouvert",
  },
  description:
    "Plateforme indépendante, ouverte et gratuite de conservation, valorisation et diffusion des écrits intellectuels, mémoires, thèses, livres et archives historiques.",
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL || "https://bibliotonik.org",
  ),
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" className="h-full">
      <body className="flex flex-col min-h-screen bg-[#FDFDFC] text-slate-900 font-sans antialiased">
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

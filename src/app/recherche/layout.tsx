import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Recherche avancée",
  description:
    "Recherchez en plein texte dans les thèses, livres, rapports et archives historiques indexés sur BiblioTonik.",
  alternates: {
    canonical: "/recherche",
  },
};

export default function RechercheLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}

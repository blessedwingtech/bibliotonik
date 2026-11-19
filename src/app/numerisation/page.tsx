import React from "react";
import { ScannerClient } from "./ScannerClient";

export const metadata = {
  title: "Numérisation par smartphone — BiblioTonik",
  description:
    "Numérisez facilement vos travaux de recherche, thèses et mémoires depuis votre smartphone.",
};

export default function NumerisationPage() {
  return (
    <div className="min-h-[80vh] bg-slate-50">
      <ScannerClient />
    </div>
  );
}

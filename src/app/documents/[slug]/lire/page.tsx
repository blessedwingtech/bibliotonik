import React from "react";
import { notFound } from "next/navigation";
import prisma from "@/lib/db";
import { PdfReader } from "@/components/reader/PdfReader";

interface ReaderPageProps {
  params: Promise<{ slug: string }>;
}

export default async function ReaderPage({ params }: ReaderPageProps) {
  const { slug } = await params;

  const doc = await prisma.document.findFirst({
    where: {
      OR: [{ slug }, { permanentIdentifier: slug }],
    },
  });

  if (!doc) {
    notFound();
  }

  // Access check
  if (
    doc.accessLevel !== "OPEN_ACCESS" &&
    doc.accessLevel !== "ONLINE_READING_ONLY"
  ) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-serif font-bold text-xl text-slate-900">
          Lecture en ligne restreinte
        </h1>
        <p className="text-xs text-slate-600">
          Ce document est actuellement réservé sous notice seule ou embargo par
          son auteur.
        </p>
      </div>
    );
  }

  return (
    <PdfReader
      documentTitle={doc.title}
      permanentIdentifier={doc.permanentIdentifier}
      pdfUrl={`/api/documents/${doc.permanentIdentifier}/pdf`}
    />
  );
}

import React from "react";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth/config";
import prisma from "@/lib/db";
import { EditDocumentClient } from "./EditDocumentClient";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function EditDocumentPage({ params }: PageProps) {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/connexion");
  }

  const { id } = await params;
  const doc = await prisma.document.findUnique({
    where: { id },
  });

  if (!doc) {
    notFound();
  }

  const isOwner = doc.ownerId === session.user.id;
  const isAdmin = session.user.role === "ADMIN";

  if (!isOwner && !isAdmin) {
    redirect("/mes-documents");
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <EditDocumentClient
        document={{
          id: doc.id,
          permanentIdentifier: doc.permanentIdentifier,
          title: doc.title,
          abstract: doc.abstract,
          language: doc.language,
          publicationYear: doc.publicationYear,
          institutionName: doc.institutionName,
          defenseInstitution: doc.defenseInstitution,
          accessLevel: doc.accessLevel,
          status: doc.status,
        }}
      />
    </div>
  );
}

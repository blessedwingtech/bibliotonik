import React from "react";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth/config";
import prisma from "@/lib/db";
import { NewVersionClient } from "./NewVersionClient";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function NewVersionPage({ params }: PageProps) {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/connexion");
  }

  const { id } = await params;
  const doc = await prisma.document.findUnique({
    where: { id },
    include: {
      versions: {
        orderBy: { versionNumber: "desc" },
        take: 1,
      },
    },
  });

  if (!doc) {
    notFound();
  }

  const isOwner = doc.ownerId === session.user.id;
  const isAdmin = session.user.role === "ADMIN";

  if (!isOwner && !isAdmin) {
    redirect("/mes-documents");
  }

  const latestVersionNumber = doc.versions[0]?.versionNumber || 1;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <NewVersionClient
        document={{
          id: doc.id,
          permanentIdentifier: doc.permanentIdentifier,
          title: doc.title,
          latestVersionNumber,
        }}
      />
    </div>
  );
}

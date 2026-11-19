import React from "react";
import prisma from "@/lib/db";
import { ReportsModerationClient } from "./ReportsModerationClient";

export default async function AdminReportsPage() {
  const reports = await prisma.report.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      reporter: {
        select: { name: true, email: true },
      },
      document: {
        select: {
          id: true,
          permanentIdentifier: true,
          title: true,
          status: true,
          slug: true,
          owner: {
            select: { name: true, email: true },
          },
        },
      },
    },
  });

  const formattedReports = reports.map((r) => ({
    id: r.id,
    reason: r.reason,
    explanation: r.details,
    reporterEmail: r.reporterEmail || r.reporter?.email || null,
    reporterName: r.reporter?.name || null,
    status: r.status as any,
    adminNotes: r.moderatorNote,
    createdAt: r.createdAt.toISOString(),
    document: r.document,
  }));

  return <ReportsModerationClient initialReports={formattedReports} />;
}

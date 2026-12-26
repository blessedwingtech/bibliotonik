import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { auth } from "@/lib/auth/config";
import prisma from "@/lib/db";
import { canAccessByStatus } from "@/lib/services/storage/documentAccess";
import { getPlatformSettings } from "@/lib/services/settings/platformSettings";
import { Badge } from "@/components/ui/Badge";
import { getLicenseDetails } from "@/lib/licenses";
import { DocumentCitationsBox } from "@/components/citation/DocumentCitationsBox";
import {
  buildAcademicMetaTags,
  buildSchemaOrgJsonLd,
  buildDocumentBreadcrumbJsonLd,
} from "@/lib/metadata/academicMetadata";
import {
  BookOpen,
  Download,
  ShieldAlert,
  Calendar,
  Building,
  Globe,
  ExternalLink,
} from "lucide-react";

interface DocumentPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: DocumentPageProps): Promise<Metadata> {
  const { slug } = await params;

  let doc = null;
  try {
    doc = await prisma.document.findFirst({
      where: {
        OR: [{ slug }, { permanentIdentifier: slug }],
      },
      include: {
        contributors: { orderBy: { order: "asc" } },
      },
    });
  } catch (err) {
    console.warn("[DocumentNoticePage:generateMetadata] DB error:", err);
    return {};
  }

  if (!doc) return {};

  const licenseDetails = getLicenseDetails(doc.license as any);
  const { metaTags, canonicalUrl } = buildAcademicMetaTags({
    title: doc.title,
    abstract: doc.abstract,
    type: doc.type,
    publicationYear: doc.publicationYear,
    language: doc.language,
    institutionName: doc.institutionName,
    defenseInstitution: doc.defenseInstitution,
    permanentIdentifier: doc.permanentIdentifier,
    accessLevel: doc.accessLevel,
    licenseUrl: licenseDetails.url,
    contributors: doc.contributors,
    createdAt: doc.createdAt,
  });

  // Flatten array tags for other metadata fields
  const otherRecord: Record<string, string | number | (string | number)[]> = {};
  for (const [key, val] of Object.entries(metaTags)) {
    otherRecord[key] = val;
  }

  return {
    title: doc.title,
    description: doc.abstract.slice(0, 200),
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      type: "article",
      title: doc.title,
      description: doc.abstract.slice(0, 200),
      url: canonicalUrl,
    },
    twitter: {
      card: "summary",
      title: doc.title,
      description: doc.abstract.slice(0, 200),
    },
    other: otherRecord,
  };
}

export default async function DocumentNoticePage({ params }: DocumentPageProps) {
  const { slug } = await params;

  let doc = null;
  try {
    doc = await prisma.document.findFirst({
      where: {
        OR: [{ slug }, { permanentIdentifier: slug }],
      },
      include: {
        contributors: { orderBy: { order: "asc" } },
        versions: {
          orderBy: { versionNumber: "desc" },
          include: { files: true },
        },
      },
    });
  } catch (err) {
    console.warn("[DocumentNoticePage] DB error:", err);
  }

  if (!doc) {
    notFound();
  }

  if (doc.isSeed) {
    const settings = await getPlatformSettings();
    if (!settings.showSeedData) {
      const session = await auth();
      const role = (session?.user as { role?: string } | undefined)?.role;
      if (role !== "ADMIN" && role !== "MODERATOR") {
        notFound();
      }
    }
  }

  if (doc.status !== "PUBLISHED" && doc.status !== "WITHDRAWN") {
    const session = await auth();
    const access = canAccessByStatus(doc.status, doc.ownerId, session as any);
    if (!access.allowed) {
      notFound();
    }
  }

  // Tombstone notice for withdrawn documents
  if (doc.status === "WITHDRAWN") {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-4">
        <div className="p-4 bg-amber-50 border border-amber-200 text-amber-900 rounded max-w-xl mx-auto space-y-2">
          <ShieldAlert className="w-8 h-8 text-amber-700 mx-auto" />
          <h1 className="font-serif font-bold text-xl">Document retiré de la diffusion</h1>
          <p className="text-xs">
            Cette notice est conservée conformément aux règles de préservation bibliographique pour
            garantir la stabilité des citations scientifiques.
          </p>
          <p className="text-xs font-mono font-medium pt-2">
            Identifiant pérenne : {doc.permanentIdentifier}
          </p>
          {doc.withdrawnReason && (
            <p className="text-xs text-slate-600 italic pt-1">
              Motif : &laquo; {doc.withdrawnReason} &raquo;
            </p>
          )}
        </div>
      </div>
    );
  }

  const licenseDetails = getLicenseDetails(doc.license as any);
  const currentVersion = doc.versions[0];
  const authors = doc.contributors.map((c) => c.name);
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://biblio.bittonik.com";
  const canonicalUrl = `${appUrl}/documents/${doc.permanentIdentifier}`;

  const schemaJsonLd = buildSchemaOrgJsonLd({
    title: doc.title,
    abstract: doc.abstract,
    type: doc.type,
    publicationYear: doc.publicationYear,
    language: doc.language,
    institutionName: doc.institutionName,
    defenseInstitution: doc.defenseInstitution,
    permanentIdentifier: doc.permanentIdentifier,
    accessLevel: doc.accessLevel,
    licenseUrl: licenseDetails.url,
    contributors: doc.contributors,
    createdAt: doc.createdAt,
  });
  const breadcrumbJsonLd = buildDocumentBreadcrumbJsonLd(
    doc.title,
    doc.permanentIdentifier,
  );

  return (
    <>
      {/* Schema.org Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
        {/* Top Banner & Permanent ID */}
        <div className="border-b border-slate-200 pb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <Badge variant="default">{doc.type}</Badge>
              <Badge variant={doc.accessLevel === "OPEN_ACCESS" ? "success" : "neutral"}>
                {doc.accessLevel === "OPEN_ACCESS" ? "Accès libre" : "Lecture en ligne seule"}
              </Badge>
              <span className="text-slate-400">•</span>
              <span className="text-slate-500 font-mono text-[11px] select-all">
                {doc.permanentIdentifier}
              </span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-serif font-bold text-slate-950 leading-tight">
              {doc.title}
            </h1>
          </div>

          {/* Action CTAs: Read & Download */}
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href={`/documents/${doc.permanentIdentifier}/lire`}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-brand-900 hover:bg-brand-800 text-white text-xs sm:text-sm font-semibold transition-colors shadow-2xs"
            >
              <BookOpen className="w-4 h-4" />
              <span>Lire en ligne</span>
            </Link>

            {doc.accessLevel === "OPEN_ACCESS" && (
              <a
                href={`/api/documents/${doc.permanentIdentifier}/telecharger`}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded bg-paper-100 hover:bg-paper-200 border border-paper-300 text-slate-800 text-xs sm:text-sm font-semibold transition-colors"
              >
                <Download className="w-4 h-4 text-slate-600" />
                <span>Télécharger le PDF</span>
              </a>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left 2 Cols: Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Authors and Affiliations */}
            <div className="space-y-2">
              <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Auteur(s) et contribution
              </h3>
              <div className="flex flex-wrap gap-4 text-sm font-medium text-slate-900">
                {doc.contributors.map((author) => (
                  <div key={author.id} className="flex items-center gap-1.5">
                    <span className="font-serif">{author.name}</span>
                    {author.orcid && (
                      <a
                        href={`https://orcid.org/${author.orcid}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[10px] text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded font-mono"
                        title={`ORCID: ${author.orcid}`}
                      >
                        ORCID
                      </a>
                    )}
                  </div>
                ))}
              </div>
              {doc.institutionName && (
                <p className="text-xs text-slate-600 flex items-center gap-1.5 pt-1">
                  <Building className="w-3.5 h-3.5 text-slate-400" />
                  <span>{doc.institutionName}</span>
                  {doc.defenseInstitution && <span>({doc.defenseInstitution})</span>}
                </p>
              )}
            </div>

            {/* Abstract */}
            <div className="space-y-3">
              <h2 className="font-serif font-bold text-lg text-slate-900 border-b border-slate-100 pb-2">
                Résumé
              </h2>
              <p className="text-sm text-slate-700 leading-relaxed font-sans whitespace-pre-line">
                {doc.abstract}
              </p>
            </div>

            {/* Automated Citations Component */}
            <DocumentCitationsBox
              metadata={{
                title: doc.title,
                authors,
                year: doc.publicationYear,
                type: doc.type,
                institution: doc.institutionName,
                permanentIdentifier: doc.permanentIdentifier,
                url: canonicalUrl,
              }}
            />

            {/* Versions History (EF-10) */}
            <div className="space-y-3 pt-4 border-t border-slate-100">
              <h3 className="font-serif font-bold text-sm text-slate-900">
                Historique des versions
              </h3>
              <div className="space-y-2 text-xs">
                {doc.versions.map((v) => (
                  <div
                    key={v.id}
                    className="p-3 bg-white border border-slate-200 rounded flex items-center justify-between"
                  >
                    <div className="space-y-0.5">
                      <span className="font-semibold text-slate-800">
                        Version {v.versionNumber} {v.isCurrent && "(actuelle)"}
                      </span>
                      <span className="text-slate-500 block text-[11px]">
                        Déposée le {new Date(v.createdAt).toLocaleDateString("fr-FR")}
                      </span>
                    </div>
                    <Badge variant="neutral">
                      {v.files.length} fichier{v.files.length > 1 ? "s" : ""}
                    </Badge>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right 1 Col: Metadata Sidebar */}
          <aside className="space-y-6">
            {/* License Box */}
            <div className="bg-white p-5 border border-slate-200 rounded space-y-3">
              <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Licence de diffusion
              </h3>
              <div className="space-y-2">
                <span className="font-serif font-bold text-sm text-slate-900 block">
                  {licenseDetails.name}
                </span>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {licenseDetails.description}
                </p>
                <div className="pt-1">
                  <a
                    href={licenseDetails.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-brand-900 font-semibold hover:underline inline-flex items-center gap-1"
                  >
                    <span>Consulter le contrat officiel</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </div>

            {/* Bibliographic Details Box */}
            <div className="bg-paper-50 p-5 border border-paper-300 rounded space-y-3 text-xs">
              <h3 className="font-serif font-bold text-sm text-slate-900 border-b border-paper-300/60 pb-2">
                Détails bibliographiques
              </h3>
              <div className="space-y-2 text-slate-700">
                <div className="flex justify-between">
                  <span className="text-slate-500">Année :</span>
                  <span className="font-semibold">{doc.publicationYear}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Langue :</span>
                  <span className="font-semibold">{doc.language.toUpperCase()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Dépôt initial :</span>
                  <span>{new Date(doc.createdAt).toLocaleDateString("fr-FR")}</span>
                </div>
              </div>
            </div>

            {/* Report Button (Notice & Takedown EF-34) */}
            <div className="p-4 bg-slate-50 border border-slate-200 rounded text-center space-y-2">
              <span className="text-xs text-slate-500 block">
                Une anomalie, atteinte au droit d&apos;auteur ou donnée personnelle ?
              </span>
              <Link
                href={`/signaler?docId=${doc.id}&permanentId=${doc.permanentIdentifier}`}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-800 hover:text-rose-950 underline underline-offset-2"
              >
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>Signaler ce document</span>
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}

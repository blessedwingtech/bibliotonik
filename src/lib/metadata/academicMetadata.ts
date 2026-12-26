export interface AcademicMetadataInput {
  title: string;
  abstract: string;
  type: string;
  publicationYear: number;
  language: string;
  institutionName?: string | null;
  defenseInstitution?: string | null;
  permanentIdentifier: string;
  accessLevel: string;
  licenseUrl: string;
  contributors: Array<{ name: string; role?: string; orcid?: string | null }>;
  createdAt: Date;
  updatedAt?: Date;
}

/**
 * Builds Highwire Press (<meta name="citation_*" ...>) and Dublin Core tags for HTML head.
 */
export function buildAcademicMetaTags(input: AcademicMetadataInput) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://biblio.bittonik.com";
  const canonicalUrl = `${appUrl}/documents/${input.permanentIdentifier}`;
  const pdfUrl = `${appUrl}/api/documents/${input.permanentIdentifier}/pdf`;

  const metaTags: Record<string, string | string[]> = {};

  // Highwire Press Citation Tags (Google Scholar primary parser)
  metaTags["citation_title"] = input.title;
  metaTags["citation_publication_date"] = `${input.publicationYear}/01/01`;
  metaTags["citation_language"] = input.language;
  metaTags["citation_abstract"] = input.abstract;
  metaTags["citation_public_url"] = canonicalUrl;

  // Multiple authors
  metaTags["citation_author"] = input.contributors.map((c) => c.name);

  // Type-specific institution tags
  if (input.type === "THESIS_DISSERTATION") {
    metaTags["citation_dissertation_institution"] =
      input.defenseInstitution || input.institutionName || "Institution académique";
  } else if (input.type === "REPORT_STUDY") {
    metaTags["citation_technical_report_institution"] =
      input.institutionName || "Institution émettrice";
  }

  // PDF access URL: Google Scholar strictly requires a direct accessible PDF for full-text indexing
  if (input.accessLevel === "OPEN_ACCESS") {
    metaTags["citation_pdf_url"] = pdfUrl;
  }

  // Dublin Core Tags
  metaTags["DC.title"] = input.title;
  metaTags["DC.creator"] = input.contributors.map((c) => c.name);
  metaTags["DC.date"] = input.publicationYear.toString();
  metaTags["DC.description"] = input.abstract;
  metaTags["DC.type"] = input.type;
  metaTags["DC.language"] = input.language;
  metaTags["DC.identifier"] = canonicalUrl;
  metaTags["DC.rights"] = input.licenseUrl;
  if (input.institutionName) {
    metaTags["DC.publisher"] = input.institutionName;
  }

  return { metaTags, canonicalUrl, pdfUrl };
}

/**
 * Builds Schema.org JSON-LD structured data.
 */
export function buildSchemaOrgJsonLd(input: AcademicMetadataInput) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://biblio.bittonik.com";
  const canonicalUrl = `${appUrl}/documents/${input.permanentIdentifier}`;
  const pdfUrl = `${appUrl}/api/documents/${input.permanentIdentifier}/pdf`;

  // Map to specific Schema.org type
  const schemaType =
    input.type === "THESIS_DISSERTATION"
      ? "Thesis"
      : input.type === "BOOK_ESSAY"
      ? "Book"
      : input.type === "ARTICLE_PAPER"
      ? "ScholarlyArticle"
      : input.type === "REPORT_STUDY"
      ? "Report"
      : "CreativeWork";

  const jsonLd: any = {
    "@context": "https://schema.org",
    "@type": schemaType,
    name: input.title,
    headline: input.title,
    description: input.abstract,
    inLanguage: input.language,
    datePublished: `${input.publicationYear}-01-01`,
    url: canonicalUrl,
    identifier: input.permanentIdentifier,
    license: input.licenseUrl,
    author: input.contributors.map((c) => ({
      "@type": "Person",
      name: c.name,
      ...(c.orcid ? { "@id": `https://orcid.org/${c.orcid}` } : {}),
    })),
    publisher: input.institutionName
      ? {
          "@type": "Organization",
          name: input.institutionName,
        }
      : {
          "@id": `${appUrl}/#organization`,
        },
    isPartOf: {
      "@id": `${appUrl}/#website`,
    },
  };

  if (input.accessLevel === "OPEN_ACCESS") {
    jsonLd.encoding = {
      "@type": "MediaObject",
      contentUrl: pdfUrl,
      encodingFormat: "application/pdf",
    };
  }

  return jsonLd;
}

export function buildDocumentBreadcrumbJsonLd(
  title: string,
  permanentIdentifier: string,
) {
  const appUrl =
    process.env.NEXT_PUBLIC_APP_URL || "https://biblio.bittonik.com";
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Accueil",
        item: appUrl,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Explorer",
        item: `${appUrl}/explorer`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: title,
        item: `${appUrl}/documents/${permanentIdentifier}`,
      },
    ],
  };
}

import prisma from "@/lib/db";
import { getLicenseDetails } from "@/lib/licenses";

export interface OaiParams {
  verb?: string | null;
  identifier?: string | null;
  metadataPrefix?: string | null;
  from?: string | null;
  until?: string | null;
  set?: string | null;
  resumptionToken?: string | null;
}

export function escapeXml(str: string | null | undefined): string {
  if (!str) return "";
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function formatOaiIdentifier(permanentIdentifier: string): string {
  return `oai:biblio.bittonik.com:${permanentIdentifier}`;
}

export function parseOaiIdentifier(oaiId: string): string {
  const prefix = "oai:biblio.bittonik.com:";
  if (oaiId.startsWith(prefix)) {
    return oaiId.slice(prefix.length);
  }
  return oaiId;
}

export function renderOaiEnvelope(
  requestXml: string,
  contentXml: string,
  responseDate: Date = new Date()
): string {
  const isoDate = responseDate.toISOString();
  return `<?xml version="1.0" encoding="UTF-8"?>
<OAI-PMH xmlns="http://www.openarchives.org/OAI/2.0/"
         xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:schemaLocation="http://www.openarchives.org/OAI/2.0/ http://www.openarchives.org/OAI/2.0/OAI-PMH.xsd">
  <responseDate>${isoDate}</responseDate>
  ${requestXml}
  ${contentXml}
</OAI-PMH>`;
}

export function renderOaiError(code: string, message: string): string {
  return `<error code="${escapeXml(code)}">${escapeXml(message)}</error>`;
}

export function renderIdentify(baseUrl: string): string {
  return `<Identify>
    <repositoryName>BiblioTonik</repositoryName>
    <baseURL>${escapeXml(baseUrl)}</baseURL>
    <protocolVersion>2.0</protocolVersion>
    <adminEmail>contact@bittonik.com</adminEmail>
    <earliestDatestamp>2024-01-01T00:00:00Z</earliestDatestamp>
    <deletedRecord>no</deletedRecord>
    <granularity>YYYY-MM-DDThh:mm:ssZ</granularity>
  </Identify>`;
}

export function renderListMetadataFormats(): string {
  return `<ListMetadataFormats>
    <metadataFormat>
      <metadataPrefix>oai_dc</metadataPrefix>
      <schema>http://www.openarchives.org/OAI/2.0/oai_dc.xsd</schema>
      <metadataNamespace>http://www.openarchives.org/OAI/2.0/oai_dc/</metadataNamespace>
    </metadataFormat>
  </ListMetadataFormats>`;
}

export const OAI_SETS = [
  { spec: "THESIS_DISSERTATION", name: "Thèses et mémoires universitaires" },
  { spec: "BOOK_ESSAY", name: "Livres, essais et monographies" },
  { spec: "ARTICLE_PAPER", name: "Articles académiques et communications" },
  { spec: "REPORT_STUDY", name: "Rapports techniques et études" },
  { spec: "HISTORICAL_ARCHIVE", name: "Archives et manuscrits patrimoniaux" },
];

export function renderListSets(): string {
  const setsXml = OAI_SETS.map(
    (s) => `    <set>
      <setSpec>${escapeXml(s.spec)}</setSpec>
      <setName>${escapeXml(s.name)}</setName>
    </set>`
  ).join("\n");

  return `<ListSets>\n${setsXml}\n  </ListSets>`;
}

export interface DocumentOaiData {
  permanentIdentifier: string;
  slug?: string | null;
  title: string;
  abstract: string;
  type: string;
  publicationYear: number;
  language: string;
  institutionName?: string | null;
  license: string;
  updatedAt: Date;
  contributors: Array<{ name: string; role?: string }>;
  subjects?: Array<{ subject?: { name: string }; label?: string }>;
}

export function renderRecordHeader(doc: DocumentOaiData): string {
  return `<header>
      <identifier>${escapeXml(formatOaiIdentifier(doc.permanentIdentifier))}</identifier>
      <datestamp>${doc.updatedAt.toISOString()}</datestamp>
      <setSpec>${escapeXml(doc.type)}</setSpec>
    </header>`;
}

export function renderDublinCoreMetadata(doc: DocumentOaiData, appUrl: string): string {
  const canonicalUrl = `${appUrl}/documents/${doc.slug || doc.permanentIdentifier}`;
  const licenseDetails = getLicenseDetails(doc.license as any);

  const creators = doc.contributors
    .map((c) => `      <dc:creator>${escapeXml(c.name)}</dc:creator>`)
    .join("\n");

  const subjects = (doc.subjects || [])
    .map((s) => {
      const label = s.subject?.name || s.label;
      return label ? `      <dc:subject>${escapeXml(label)}</dc:subject>` : "";
    })
    .filter(Boolean)
    .join("\n");

  const publisher = doc.institutionName
    ? `      <dc:publisher>${escapeXml(doc.institutionName)}</dc:publisher>\n`
    : "";

  return `<metadata>
      <oai_dc:dc xmlns:oai_dc="http://www.openarchives.org/OAI/2.0/oai_dc/"
                 xmlns:dc="http://purl.org/dc/elements/1.1/"
                 xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
                 xsi:schemaLocation="http://www.openarchives.org/OAI/2.0/oai_dc/ http://www.openarchives.org/OAI/2.0/oai_dc.xsd">
        <dc:title>${escapeXml(doc.title)}</dc:title>
${creators}
${subjects}
        <dc:description>${escapeXml(doc.abstract)}</dc:description>
${publisher}        <dc:date>${doc.publicationYear}</dc:date>
        <dc:type>${escapeXml(doc.type)}</dc:type>
        <dc:identifier>${escapeXml(canonicalUrl)}</dc:identifier>
        <dc:identifier>${escapeXml(formatOaiIdentifier(doc.permanentIdentifier))}</dc:identifier>
        <dc:language>${escapeXml(doc.language)}</dc:language>
        <dc:rights>${escapeXml(licenseDetails.url)}</dc:rights>
      </oai_dc:dc>
    </metadata>`;
}

export function renderRecord(doc: DocumentOaiData, appUrl: string): string {
  return `  <record>
    ${renderRecordHeader(doc)}
    ${renderDublinCoreMetadata(doc, appUrl)}
  </record>`;
}

/**
 * Main query dispatcher for OAI-PMH requests
 */
export async function handleOaiRequest(params: OaiParams): Promise<string> {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://biblio.bittonik.com";
  const baseUrl = `${appUrl}/api/oai`;

  const verb = params.verb;

  // Build the <request> tag
  const attrList: string[] = [];
  if (verb) attrList.push(`verb="${escapeXml(verb)}"`);
  if (params.metadataPrefix) attrList.push(`metadataPrefix="${escapeXml(params.metadataPrefix)}"`);
  if (params.identifier) attrList.push(`identifier="${escapeXml(params.identifier)}"`);
  if (params.set) attrList.push(`set="${escapeXml(params.set)}"`);
  if (params.from) attrList.push(`from="${escapeXml(params.from)}"`);
  if (params.until) attrList.push(`until="${escapeXml(params.until)}"`);

  const requestXml = `<request ${attrList.join(" ")}>${escapeXml(baseUrl)}</request>`;

  if (!verb) {
    return renderOaiEnvelope(
      requestXml,
      renderOaiError("badVerb", "Missing required OAI-PMH verb parameter.")
    );
  }

  switch (verb) {
    case "Identify": {
      return renderOaiEnvelope(requestXml, renderIdentify(baseUrl));
    }

    case "ListMetadataFormats": {
      if (params.identifier) {
        const rawId = parseOaiIdentifier(params.identifier);
        const doc = await prisma.document.findFirst({
          where: {
            OR: [{ permanentIdentifier: rawId }, { slug: rawId }],
            status: "PUBLISHED",
          },
          select: { id: true },
        });

        if (!doc) {
          return renderOaiEnvelope(
            requestXml,
            renderOaiError("idDoesNotExist", "No matching document found for identifier.")
          );
        }
      }

      return renderOaiEnvelope(requestXml, renderListMetadataFormats());
    }

    case "ListSets": {
      return renderOaiEnvelope(requestXml, renderListSets());
    }

    case "GetRecord": {
      if (!params.identifier) {
        return renderOaiEnvelope(
          requestXml,
          renderOaiError("badArgument", "Missing required identifier parameter.")
        );
      }
      if (!params.metadataPrefix) {
        return renderOaiEnvelope(
          requestXml,
          renderOaiError("badArgument", "Missing required metadataPrefix parameter.")
        );
      }
      if (params.metadataPrefix !== "oai_dc") {
        return renderOaiEnvelope(
          requestXml,
          renderOaiError(
            "cannotDisseminateFormat",
            `Format '${params.metadataPrefix}' is not supported. Only 'oai_dc' is supported.`
          )
        );
      }

      const rawId = parseOaiIdentifier(params.identifier);
      const doc = await prisma.document.findFirst({
        where: {
          OR: [{ permanentIdentifier: rawId }, { slug: rawId }],
          status: "PUBLISHED",
        },
        include: {
          contributors: { orderBy: { order: "asc" } },
          subjects: { include: { subject: { select: { name: true } } } },
        },
      });

      if (!doc) {
        return renderOaiEnvelope(
          requestXml,
          renderOaiError("idDoesNotExist", "The specified record does not exist or is not published.")
        );
      }

      const recordXml = renderRecord(doc as any, appUrl);
      return renderOaiEnvelope(requestXml, `<GetRecord>\n${recordXml}\n</GetRecord>`);
    }

    case "ListIdentifiers":
    case "ListRecords": {
      if (!params.metadataPrefix) {
        return renderOaiEnvelope(
          requestXml,
          renderOaiError("badArgument", "Missing required metadataPrefix parameter.")
        );
      }
      if (params.metadataPrefix !== "oai_dc") {
        return renderOaiEnvelope(
          requestXml,
          renderOaiError(
            "cannotDisseminateFormat",
            `Format '${params.metadataPrefix}' is not supported. Only 'oai_dc' is supported.`
          )
        );
      }

      const where: any = {
        status: "PUBLISHED",
      };

      if (params.set) {
        where.type = params.set;
      }

      if (params.from || params.until) {
        where.updatedAt = {};
        if (params.from) {
          const fromDate = new Date(params.from);
          if (isNaN(fromDate.getTime())) {
            return renderOaiEnvelope(
              requestXml,
              renderOaiError("badArgument", "Invalid 'from' datestamp.")
            );
          }
          where.updatedAt.gte = fromDate;
        }
        if (params.until) {
          const untilDate = new Date(params.until);
          if (isNaN(untilDate.getTime())) {
            return renderOaiEnvelope(
              requestXml,
              renderOaiError("badArgument", "Invalid 'until' datestamp.")
            );
          }
          where.updatedAt.lte = untilDate;
        }
      }

      const documents = await prisma.document.findMany({
        where,
        include: {
          contributors: { orderBy: { order: "asc" } },
          subjects: { include: { subject: { select: { name: true } } } },
        },
        orderBy: { updatedAt: "desc" },
        take: 100,
      });

      if (documents.length === 0) {
        return renderOaiEnvelope(
          requestXml,
          renderOaiError("noRecordsMatch", "No published records match the specified criteria.")
        );
      }

      if (verb === "ListIdentifiers") {
        const headersXml = documents
          .map((doc) => `    ${renderRecordHeader(doc as any)}`)
          .join("\n");
        return renderOaiEnvelope(requestXml, `<ListIdentifiers>\n${headersXml}\n  </ListIdentifiers>`);
      } else {
        const recordsXml = documents
          .map((doc) => renderRecord(doc as any, appUrl))
          .join("\n");
        return renderOaiEnvelope(requestXml, `<ListRecords>\n${recordsXml}\n  </ListRecords>`);
      }
    }

    default: {
      return renderOaiEnvelope(
        requestXml,
        renderOaiError("badVerb", `Illegal or unsupported OAI verb: '${verb}'.`)
      );
    }
  }
}

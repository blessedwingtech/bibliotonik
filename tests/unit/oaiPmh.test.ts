import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  escapeXml,
  formatOaiIdentifier,
  parseOaiIdentifier,
  renderIdentify,
  renderListMetadataFormats,
  renderListSets,
  renderDublinCoreMetadata,
  handleOaiRequest,
  DocumentOaiData,
} from "@/lib/services/oai/oaiPmhService";
import prisma from "@/lib/db";

// Mock prisma for handleOaiRequest tests
vi.mock("@/lib/db", () => {
  return {
    default: {
      document: {
        findFirst: vi.fn(),
        findMany: vi.fn(),
      },
    },
  };
});

describe("OAI-PMH 2.0 Harvester Service (EF-29)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should escape XML special characters properly", () => {
    const raw = `L'analyse des "données" & <modèles> > standard`;
    const escaped = escapeXml(raw);
    expect(escaped).toBe("L&apos;analyse des &quot;données&quot; &amp; &lt;modèles&gt; &gt; standard");
  });

  it("should correctly format and parse OAI identifiers", () => {
    const id = "btk-2026-x9z2p8q1";
    const oaiId = formatOaiIdentifier(id);
    expect(oaiId).toBe("oai:biblio.bittonik.com:btk-2026-x9z2p8q1");
    expect(parseOaiIdentifier(oaiId)).toBe(id);
    expect(parseOaiIdentifier("bare-id")).toBe("bare-id");
  });

  it("should render compliant Identify response", () => {
    const xml = renderIdentify("https://biblio.bittonik.com/api/oai");
    expect(xml).toContain("<repositoryName>BiblioTonik</repositoryName>");
    expect(xml).toContain("<protocolVersion>2.0</protocolVersion>");
    expect(xml).toContain("<granularity>YYYY-MM-DDThh:mm:ssZ</granularity>");
  });

  it("should render compliant ListMetadataFormats response", () => {
    const xml = renderListMetadataFormats();
    expect(xml).toContain("<metadataPrefix>oai_dc</metadataPrefix>");
    expect(xml).toContain("http://www.openarchives.org/OAI/2.0/oai_dc.xsd");
  });

  it("should render sets for document typologies", () => {
    const xml = renderListSets();
    expect(xml).toContain("<setSpec>THESIS_DISSERTATION</setSpec>");
    expect(xml).toContain("<setSpec>HISTORICAL_ARCHIVE</setSpec>");
  });

  it("should render Dublin Core metadata XML with DC elements", () => {
    const docData: DocumentOaiData = {
      permanentIdentifier: "btk-2026-ab12cd34",
      slug: "etude-des-eaux-artibonite",
      title: "Étude des eaux de l'Artibonite",
      abstract: "Recherche sur l'impact agricole et sédimentaire dans la vallée.",
      type: "REPORT_STUDY",
      publicationYear: 2025,
      language: "fra",
      institutionName: "Ministère de l'Agriculture",
      license: "CC_BY_4",
      updatedAt: new Date("2025-06-15T12:00:00Z"),
      contributors: [{ name: "Jean Valme", role: "Auteur principal" }],
      subjects: [{ label: "Agronomie" }, { label: "Hydrologie" }],
    };

    const xml = renderDublinCoreMetadata(docData, "https://biblio.bittonik.com");
    expect(xml).toContain("<dc:title>Étude des eaux de l&apos;Artibonite</dc:title>");
    expect(xml).toContain("<dc:creator>Jean Valme</dc:creator>");
    expect(xml).toContain("<dc:subject>Agronomie</dc:subject>");
    expect(xml).toContain("<dc:subject>Hydrologie</dc:subject>");
    expect(xml).toContain("<dc:date>2025</dc:date>");
    expect(xml).toContain("<dc:type>REPORT_STUDY</dc:type>");
    expect(xml).toContain("<dc:rights>https://creativecommons.org/licenses/by/4.0/</dc:rights>");
  });

  it("should return badVerb error when verb is missing or invalid", async () => {
    const resNoVerb = await handleOaiRequest({});
    expect(resNoVerb).toContain('code="badVerb"');

    const resUnknownVerb = await handleOaiRequest({ verb: "UnknownAction" });
    expect(resUnknownVerb).toContain('code="badVerb"');
  });

  it("should return cannotDisseminateFormat error when prefix is not oai_dc", async () => {
    const res = await handleOaiRequest({
      verb: "GetRecord",
      identifier: "oai:biblio.bittonik.com:btk-2026-0001",
      metadataPrefix: "marc21",
    });
    expect(res).toContain('code="cannotDisseminateFormat"');
  });

  it("should return idDoesNotExist when document is not found", async () => {
    (prisma.document.findFirst as any).mockResolvedValue(null);

    const res = await handleOaiRequest({
      verb: "GetRecord",
      identifier: "oai:biblio.bittonik.com:non-existent",
      metadataPrefix: "oai_dc",
    });

    expect(res).toContain('code="idDoesNotExist"');
  });

  it("should return record XML for valid GetRecord call", async () => {
    (prisma.document.findFirst as any).mockResolvedValue({
      id: "doc-1",
      permanentIdentifier: "btk-2026-demo1234",
      slug: "demo-thesis",
      title: "Thèse de démonstration",
      abstract: "Ceci est un résumé démonstratif.",
      type: "THESIS_DISSERTATION",
      publicationYear: 2026,
      language: "fra",
      institutionName: "Université Quisqueya",
      license: "CC_BY_4",
      updatedAt: new Date("2026-01-01T00:00:00Z"),
      contributors: [{ name: "Dr. Paul", order: 1 }],
      subjects: [{ label: "Histoire" }],
    });

    const res = await handleOaiRequest({
      verb: "GetRecord",
      identifier: "oai:biblio.bittonik.com:btk-2026-demo1234",
      metadataPrefix: "oai_dc",
    });

    expect(res).toContain("<GetRecord>");
    expect(res).toContain("<identifier>oai:biblio.bittonik.com:btk-2026-demo1234</identifier>");
    expect(res).toContain("<dc:title>Thèse de démonstration</dc:title>");
  });
});

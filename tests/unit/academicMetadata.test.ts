import { describe, it, expect } from "vitest";
import {
  buildAcademicMetaTags,
  buildSchemaOrgJsonLd,
  AcademicMetadataInput,
} from "@/lib/metadata/academicMetadata";

describe("Academic Metadata & Google Scholar SEO (EF-30)", () => {
  const sampleThesis: AcademicMetadataInput = {
    title: "Analyse hydrogéologique de la plaine du Cul-de-Sac",
    abstract: "Étude approfondie des aquifères côtiers en Haïti et modélisation de l'intrusion saline.",
    type: "THESIS_DISSERTATION",
    publicationYear: 2024,
    language: "fra",
    institutionName: "Université d'État d'Haïti",
    defenseInstitution: "Faculté des Sciences (FDS-UEH)",
    permanentIdentifier: "btk-2024-k9x2m4p1",
    accessLevel: "OPEN_ACCESS",
    licenseUrl: "https://creativecommons.org/licenses/by/4.0/",
    contributors: [
      { name: "Jean-Baptiste Dupont", role: "Auteur", orcid: "0000-0002-1825-0097" },
      { name: "Prof. Marie Celian", role: "Directeur de recherche" },
    ],
    createdAt: new Date("2024-05-12T10:00:00Z"),
  };

  it("should generate compliant Highwire Press citation tags for Google Scholar", () => {
    const { metaTags, canonicalUrl, pdfUrl } = buildAcademicMetaTags(sampleThesis);

    expect(metaTags["citation_title"]).toBe("Analyse hydrogéologique de la plaine du Cul-de-Sac");
    expect(metaTags["citation_publication_date"]).toBe("2024/01/01");
    expect(metaTags["citation_language"]).toBe("fra");
    expect(metaTags["citation_abstract"]).toContain("aquifères côtiers");
    expect(metaTags["citation_author"]).toEqual(["Jean-Baptiste Dupont", "Prof. Marie Celian"]);
    expect(metaTags["citation_dissertation_institution"]).toBe("Faculté des Sciences (FDS-UEH)");
    expect(metaTags["citation_pdf_url"]).toBe(pdfUrl);
    expect(canonicalUrl).toContain("/documents/btk-2024-k9x2m4p1");
  });

  it("should omit citation_pdf_url if document is not OPEN_ACCESS", () => {
    const closedDoc = { ...sampleThesis, accessLevel: "ONLINE_READING_ONLY" };
    const { metaTags } = buildAcademicMetaTags(closedDoc);

    expect(metaTags["citation_pdf_url"]).toBeUndefined();
  });

  it("should generate Dublin Core metadata tags", () => {
    const { metaTags } = buildAcademicMetaTags(sampleThesis);

    expect(metaTags["DC.title"]).toBe("Analyse hydrogéologique de la plaine du Cul-de-Sac");
    expect(metaTags["DC.creator"]).toEqual(["Jean-Baptiste Dupont", "Prof. Marie Celian"]);
    expect(metaTags["DC.date"]).toBe("2024");
    expect(metaTags["DC.rights"]).toBe("https://creativecommons.org/licenses/by/4.0/");
    expect(metaTags["DC.publisher"]).toBe("Université d'État d'Haïti");
  });

  it("should generate valid Schema.org JSON-LD structure", () => {
    const jsonLd = buildSchemaOrgJsonLd(sampleThesis);

    expect(jsonLd["@context"]).toBe("https://schema.org");
    expect(jsonLd["@type"]).toBe("Thesis");
    expect(jsonLd.name).toBe(sampleThesis.title);
    expect(jsonLd.author[0]["@type"]).toBe("Person");
    expect(jsonLd.author[0].name).toBe("Jean-Baptiste Dupont");
    expect(jsonLd.author[0]["@id"]).toBe("https://orcid.org/0000-0002-1825-0097");
    expect(jsonLd.encoding).toBeDefined();
    expect(jsonLd.encoding.encodingFormat).toBe("application/pdf");
  });
});

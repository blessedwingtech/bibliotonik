import { describe, it, expect } from "vitest";
import {
  formatAPA,
  formatMLA,
  formatChicago,
  formatHarvard,
  formatISO690,
  formatBibTeX,
  formatRIS,
  CitationMetadata,
} from "@/lib/citations/citationGenerator";

describe("Academic Citations Generator", () => {
  const sampleMeta: CitationMetadata = {
    title: "Histoire du droit constitutionnel haïtien : de la Révolution à nos jours",
    authors: ["Jean Baptiste", "Marie Célestin"],
    year: 2026,
    type: "THESIS_DISSERTATION",
    institution: "Université d'État d'Haïti",
    permanentIdentifier: "btk-2026-7w9q2x5m",
    url: "https://bibliotonik.org/documents/btk-2026-7w9q2x5m",
  };

  it("should generate valid APA citation", () => {
    const apa = formatAPA(sampleMeta);
    expect(apa).toContain("Baptiste, Jean & Célestin, Marie (2026).");
    expect(apa).toContain("Histoire du droit constitutionnel haïtien");
    expect(apa).toContain("BiblioTonik");
    expect(apa).toContain("https://bibliotonik.org/documents/btk-2026-7w9q2x5m");
  });

  it("should generate valid MLA citation", () => {
    const mla = formatMLA(sampleMeta);
    expect(mla).toContain("Baptiste, Jean, et Marie Célestin");
    expect(mla).toContain('"Histoire du droit constitutionnel haïtien : de la Révolution à nos jours."');
    expect(mla).toContain("2026");
  });

  it("should generate valid Chicago citation", () => {
    const chicago = formatChicago(sampleMeta);
    expect(chicago).toContain("Baptiste, Jean; Célestin, Marie. 2026.");
  });

  it("should generate valid ISO 690 citation", () => {
    const iso = formatISO690(sampleMeta);
    expect(iso).toContain("JEAN BAPTISTE, MARIE CÉLESTIN");
    expect(iso).toContain("[En ligne]");
  });

  it("should generate valid BibTeX entry", () => {
    const bib = formatBibTeX(sampleMeta);
    expect(bib).toContain("@phdthesis{");
    expect(bib).toContain("title = {Histoire du droit constitutionnel haïtien : de la Révolution à nos jours}");
    expect(bib).toContain("author = {Jean Baptiste and Marie Célestin}");
    expect(bib).toContain("school = {Université d'État d'Haïti}");
  });

  it("should generate valid RIS entry", () => {
    const ris = formatRIS(sampleMeta);
    expect(ris).toContain("TY  - THES");
    expect(ris).toContain("TI  - Histoire du droit constitutionnel haïtien : de la Révolution à nos jours");
    expect(ris).toContain("AU  - Baptiste, Jean");
    expect(ris).toContain("AU  - Célestin, Marie");
    expect(ris).toContain("PY  - 2026");
    expect(ris).toContain("ER  - ");
  });
});

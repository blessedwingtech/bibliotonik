import { describe, it, expect } from "vitest";

function normalizeString(str: string): string {
  return str
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

function findMatchingInstitution(
  input: string,
  institutions: Array<{
    id: string;
    name: string;
    acronym?: string | null;
    aliases: string[];
  }>
) {
  const normInput = normalizeString(input);
  return (
    institutions.find((inst) => {
      if (normalizeString(inst.name) === normInput) return true;
      if (inst.acronym && normalizeString(inst.acronym) === normInput) return true;
      if (inst.aliases.some((a) => normalizeString(a) === normInput)) return true;
      return false;
    }) || null
  );
}

function computeMergedAliases(
  source: { name: string; acronym?: string | null; aliases: string[] },
  target: { name: string; acronym?: string | null; aliases: string[] }
): string[] {
  const aliasSet = new Set(target.aliases || []);
  aliasSet.add(source.name);
  if (source.acronym) aliasSet.add(source.acronym);
  (source.aliases || []).forEach((a) => aliasSet.add(a));
  aliasSet.delete(target.name);
  return Array.from(aliasSet);
}

describe("Institutions Normalization & Deduplication System", () => {
  const existingCatalog = [
    {
      id: "inst-ueh",
      name: "Université d'État d'Haïti (UEH)",
      acronym: "UEH",
      aliases: ["Universite d'Etat d'Haiti", "U.E.H.", "FDSE", "FAMV"],
    },
    {
      id: "inst-uniq",
      name: "Université Quisqueya (UniQ)",
      acronym: "UniQ",
      aliases: ["Universite Quisqueya", "Uni-Q"],
    },
  ];

  it("matches an exact institution name", () => {
    const match = findMatchingInstitution("Université Quisqueya (UniQ)", existingCatalog);
    expect(match).not.toBeNull();
    expect(match?.id).toBe("inst-uniq");
  });

  it("resolves by acronym automatically", () => {
    const match = findMatchingInstitution("UEH", existingCatalog);
    expect(match).not.toBeNull();
    expect(match?.name).toBe("Université d'État d'Haïti (UEH)");
  });

  it("resolves by alternate spelling without accents or punctuation (anti-typo / anti-abuse)", () => {
    const match1 = findMatchingInstitution("universite d'etat d'haiti", existingCatalog);
    expect(match1?.id).toBe("inst-ueh");

    const match2 = findMatchingInstitution("U.E.H.", existingCatalog);
    expect(match2?.id).toBe("inst-ueh");
  });

  it("returns null when an institution is genuinely new and unlisted", () => {
    const match = findMatchingInstitution("Université Publique du Nord au Cap-Haïtien", existingCatalog);
    expect(match).toBeNull();
  });

  it("correctly computes merged aliases when an admin fuses duplicates", () => {
    const duplicateSource = {
      name: "Univ. d'Etat d'Haiti",
      acronym: "UEH-Port-au-Prince",
      aliases: ["UEH-PAP", "Faculte des Sciences"],
    };

    const targetCanonical = {
      name: "Université d'État d'Haïti (UEH)",
      acronym: "UEH",
      aliases: ["Universite d'Etat d'Haiti", "U.E.H."],
    };

    const mergedAliases = computeMergedAliases(duplicateSource, targetCanonical);

    expect(mergedAliases).toContain("Univ. d'Etat d'Haiti");
    expect(mergedAliases).toContain("UEH-Port-au-Prince");
    expect(mergedAliases).toContain("UEH-PAP");
    expect(mergedAliases).toContain("Faculte des Sciences");
    expect(mergedAliases).toContain("Universite d'Etat d'Haiti");
    // Target's own name should never be inside its own aliases
    expect(mergedAliases).not.toContain(targetCanonical.name);
  });
});

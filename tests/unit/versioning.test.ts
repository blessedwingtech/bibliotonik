import { describe, it, expect } from "vitest";

describe("Document Versioning & Immutability (EF-27)", () => {
  interface Version {
    versionNumber: number;
    isCurrent: boolean;
    sha256: string;
    changelog: string;
  }

  function createNextVersion(
    existingVersions: Version[],
    newSha256: string,
    changelog: string
  ): { versions: Version[]; error?: string } {
    const current = existingVersions.find((v) => v.isCurrent);
    if (current && current.sha256 === newSha256) {
      return { versions: existingVersions, error: "Identical file to current master." };
    }

    const nextVersionNumber = (current ? current.versionNumber : 0) + 1;

    const updated = existingVersions.map((v) => ({ ...v, isCurrent: false }));
    updated.push({
      versionNumber: nextVersionNumber,
      isCurrent: true,
      sha256: newSha256,
      changelog,
    });

    return { versions: updated };
  }

  it("should increment version number and set isCurrent=true while unsetting previous version", () => {
    const v1: Version = {
      versionNumber: 1,
      isCurrent: true,
      sha256: "aaa111",
      changelog: "Dépôt initial",
    };

    const res = createNextVersion([v1], "bbb222", "Errata corrigés");
    expect(res.error).toBeUndefined();
    expect(res.versions.length).toBe(2);

    const oldV = res.versions.find((v) => v.versionNumber === 1);
    const newV = res.versions.find((v) => v.versionNumber === 2);

    expect(oldV?.isCurrent).toBe(false);
    expect(newV?.isCurrent).toBe(true);
    expect(newV?.versionNumber).toBe(2);
    expect(newV?.changelog).toBe("Errata corrigés");
  });

  it("should reject uploading an identical file with the same sha256", () => {
    const v1: Version = {
      versionNumber: 1,
      isCurrent: true,
      sha256: "same-hash-12345",
      changelog: "Dépôt initial",
    };

    const res = createNextVersion([v1], "same-hash-12345", "Tentative sans changement");
    expect(res.error).toBe("Identical file to current master.");
    expect(res.versions.length).toBe(1);
  });
});

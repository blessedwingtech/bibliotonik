export interface CitationMetadata {
  title: string;
  authors: string[];
  year: number;
  type: string;
  institution?: string | null;
  permanentIdentifier: string;
  url: string;
  publisher?: string;
}

/**
 * Cleanly formats author names for citations (Last, First).
 */
function formatAuthor(name: string, reverse: boolean = true): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0];
  if (!reverse) return name.trim();
  const lastName = parts[parts.length - 1];
  const firstNames = parts.slice(0, parts.length - 1).join(" ");
  return `${lastName}, ${firstNames}`;
}

function formatAuthorsList(
  authors: string[],
  style: "apa" | "mla" | "chicago" | "iso",
): string {
  if (!authors || authors.length === 0) return "Auteur indéterminé";
  if (authors.length === 1) return formatAuthor(authors[0]);

  if (style === "apa") {
    if (authors.length === 2)
      return `${formatAuthor(authors[0])} & ${formatAuthor(authors[1])}`;
    return `${formatAuthor(authors[0])} et al.`;
  }

  if (style === "mla") {
    if (authors.length === 2)
      return `${formatAuthor(authors[0])}, et ${authors[1]}`;
    return `${formatAuthor(authors[0])}, et al.`;
  }

  return authors.map((a) => formatAuthor(a)).join("; ");
}

/**
 * APA 7th Edition Citation
 */
export function formatAPA(meta: CitationMetadata): string {
  const authorStr = formatAuthorsList(meta.authors, "apa");
  const instStr = meta.institution
    ? ` [Thèse/Mémoire, ${meta.institution}]`
    : "";
  return `${authorStr} (${meta.year}). ${meta.title}${instStr}. BiblioTonik. ${meta.url}`;
}

/**
 * MLA 9th Edition Citation
 */
export function formatMLA(meta: CitationMetadata): string {
  const authorStr = formatAuthorsList(meta.authors, "mla");
  const instStr = meta.institution ? `${meta.institution}, ` : "";
  return `${authorStr}. "${meta.title}." ${instStr}${meta.year}, BiblioTonik, ${meta.url}.`;
}

/**
 * Chicago 17th Edition (Author-Date) Citation
 */
export function formatChicago(meta: CitationMetadata): string {
  const authorStr = formatAuthorsList(meta.authors, "chicago");
  const instStr = meta.institution
    ? `Thèse/Mémoire, ${meta.institution}. `
    : "";
  return `${authorStr}. ${meta.year}. "${meta.title}." ${instStr}BiblioTonik. ${meta.url}.`;
}

/**
 * Harvard Citation Style
 */
export function formatHarvard(meta: CitationMetadata): string {
  const authorStr = formatAuthorsList(meta.authors, "apa");
  const instStr = meta.institution ? `${meta.institution}. ` : "";
  return `${authorStr}, ${meta.year}. ${meta.title}. ${instStr}Disponible sur: <${meta.url}> [Consulté le ${new Date().toLocaleDateString("fr-FR")}].`;
}

/**
 * ISO 690 Citation Style
 */
export function formatISO690(meta: CitationMetadata): string {
  const authorStr = meta.authors.map((a) => a.toUpperCase()).join(", ");
  const instStr = meta.institution
    ? ` [En ligne]. ${meta.institution}`
    : " [En ligne]";
  return `${authorStr}. ${meta.title}.${instStr}, ${meta.year}. Disponible à l'adresse: ${meta.url}`;
}

/**
 * BibTeX Citation Export (.bib)
 */
export function formatBibTeX(meta: CitationMetadata): string {
  const entryType =
    meta.type === "THESIS_DISSERTATION"
      ? "phdthesis"
      : meta.type === "BOOK_ESSAY"
        ? "book"
        : meta.type === "ARTICLE_PAPER"
          ? "article"
          : "misc";

  const citeKey = `${meta.authors[0]?.split(" ").pop()?.toLowerCase() || "doc"}${meta.year}_${meta.permanentIdentifier.replace(/[^a-zA-Z0-9]/g, "")}`;
  const authorsBib = meta.authors.join(" and ");

  let extra = "";
  if (meta.institution) {
    extra += `  school = {${meta.institution}},\n`;
  }

  return `@${entryType}{${citeKey},
  title = {${meta.title}},
  author = {${authorsBib}},
  year = {${meta.year}},
${extra}  publisher = {BiblioTonik},
  url = {${meta.url}},
  note = {Identifiant: ${meta.permanentIdentifier}}
}`;
}

/**
 * RIS Citation Export (.ris)
 */
export function formatRIS(meta: CitationMetadata): string {
  const risType =
    meta.type === "THESIS_DISSERTATION"
      ? "THES"
      : meta.type === "BOOK_ESSAY"
        ? "BOOK"
        : meta.type === "ARTICLE_PAPER"
          ? "JOUR"
          : "GEN";

  const lines: string[] = [`TY  - ${risType}`, `TI  - ${meta.title}`];

  for (const author of meta.authors) {
    lines.push(`AU  - ${formatAuthor(author)}`);
  }

  lines.push(`PY  - ${meta.year}`);
  if (meta.institution) {
    lines.push(`PB  - ${meta.institution}`);
  }
  lines.push(`DP  - BiblioTonik`);
  lines.push(`UR  - ${meta.url}`);
  lines.push(`ID  - ${meta.permanentIdentifier}`);
  lines.push("ER  - ");

  return lines.join("\r\n");
}

import { customAlphabet } from "nanoid";

// 32-character safe alphanumeric alphabet without ambiguous characters (no 0, O, I, l)
const alphabet = "123456789abcdefghjkmnpqrstuvwxyz";
const nanoid = customAlphabet(alphabet, 8);

/**
 * Generates a persistent, uniform scholarly identifier for documents.
 * Format: btk-[YEAR]-[SAFE_NANOID] (e.g. btk-2026-7w9q2x5m)
 */
export function generatePermanentIdentifier(
  year: number = new Date().getFullYear(),
): string {
  const prefix = process.env.PERMANENT_ID_PREFIX || "btk";
  return `${prefix}-${year}-${nanoid()}`;
}

/**
 * Validates whether an identifier conforms to the BiblioTonik permanent ID format.
 */
export function isValidPermanentIdentifier(id: string): boolean {
  const prefix = process.env.PERMANENT_ID_PREFIX || "btk";
  const regex = new RegExp(`^${prefix}-\\d{4}-[1-9a-km-z]{8}$`);
  return regex.test(id);
}

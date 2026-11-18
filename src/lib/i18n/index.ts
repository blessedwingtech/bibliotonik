import fr from "../../../messages/fr.json";
import ht from "../../../messages/ht.json";
import en from "../../../messages/en.json";

export type Locale = "fr" | "ht" | "en";
export const defaultLocale: Locale = "fr";
export const supportedLocales: Locale[] = ["fr", "ht", "en"];

const translations: Record<Locale, any> = {
  fr,
  ht,
  en,
};

type NestedKeyOf<ObjectType extends object> = {
  [Key in keyof ObjectType & (string | number)]: ObjectType[Key] extends object
    ? `${Key}.${NestedKeyOf<ObjectType[Key]>}`
    : `${Key}`;
}[keyof ObjectType & (string | number)];

export type TranslationKey = NestedKeyOf<typeof fr>;

/**
 * Retrieves a translated string given a key path (e.g. "common.appName").
 * Defaults to French if missing or if locale is not specified.
 */
export function getTranslation(
  key: string,
  locale: Locale = defaultLocale,
): string {
  const keys = key.split(".");
  let current: any = translations[locale] || translations[defaultLocale];

  for (const k of keys) {
    if (current && typeof current === "object" && k in current) {
      current = current[k];
    } else {
      // Fallback to French
      let fallbackCurrent: any = translations[defaultLocale];
      for (const fallbackK of keys) {
        if (
          fallbackCurrent &&
          typeof fallbackCurrent === "object" &&
          fallbackK in fallbackCurrent
        ) {
          fallbackCurrent = fallbackCurrent[fallbackK];
        } else {
          return key;
        }
      }
      return typeof fallbackCurrent === "string" ? fallbackCurrent : key;
    }
  }

  return typeof current === "string" ? current : key;
}

export const t = getTranslation;

export const LOCALES = ["pt", "en"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "pt";

export interface LocalizedText {
  pt: string;
  en: string;
}

export function isLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value);
}

export function pickText(text: LocalizedText, locale: Locale): string {
  return text[locale];
}

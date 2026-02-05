export type LocaleDirection = "ltr" | "rtl";

export type LocaleRecord = {
  code: string;
  direction: LocaleDirection;
};

const LOCALES: LocaleRecord[] = [
  { code: "ar", direction: "rtl" },
  { code: "en", direction: "ltr" },
  { code: "fr", direction: "ltr" },
  { code: "de", direction: "ltr" },
  { code: "es", direction: "ltr" },
  { code: "it", direction: "ltr" },
  { code: "pt", direction: "ltr" },
  { code: "tr", direction: "ltr" },
  { code: "ru", direction: "ltr" },
  { code: "uk", direction: "ltr" },
  { code: "fa", direction: "rtl" },
  { code: "ur", direction: "rtl" },
  { code: "hi", direction: "ltr" },
  { code: "bn", direction: "ltr" },
  { code: "zh", direction: "ltr" },
  { code: "ja", direction: "ltr" },
  { code: "ko", direction: "ltr" },
  { code: "id", direction: "ltr" },
  { code: "ms", direction: "ltr" },
  { code: "th", direction: "ltr" },
  { code: "vi", direction: "ltr" },
  { code: "nl", direction: "ltr" },
  { code: "sv", direction: "ltr" },
  { code: "pl", direction: "ltr" },
  { code: "ro", direction: "ltr" },
  { code: "he", direction: "rtl" },
  { code: "cs", direction: "ltr" },
  { code: "da", direction: "ltr" },
  { code: "no", direction: "ltr" },
  { code: "fi", direction: "ltr" }
];

const DEFAULT_LOCALE = "en";

export const listLocales = (): LocaleRecord[] => LOCALES;

export const resolveLocale = (locale?: string): LocaleRecord =>
  LOCALES.find((entry) => entry.code === locale) ?? LOCALES.find((entry) => entry.code === DEFAULT_LOCALE)!;

import { DEFAULT_LOCALE, SUPPORTED_LOCALES, isRtlLocale } from "../config/languages";

export type I18nKey =
  | "app.title"
  | "nav.feed"
  | "nav.explore"
  | "nav.create"
  | "nav.reels"
  | "nav.messages"
  | "nav.profile"
  | "common.loading";

type Dictionary = Record<I18nKey, string>;

const EN_DICTIONARY: Dictionary = {
  "app.title": "Vision Social",
  "nav.feed": "Feed",
  "nav.explore": "Explore",
  "nav.create": "Create",
  "nav.reels": "Reels",
  "nav.messages": "Messages",
  "nav.profile": "Profile",
  "common.loading": "Loading..."
};

const AR_DICTIONARY: Dictionary = {
  "app.title": "فيجن سوشال",
  "nav.feed": "الرئيسية",
  "nav.explore": "استكشاف",
  "nav.create": "إنشاء",
  "nav.reels": "ريلز",
  "nav.messages": "الرسائل",
  "nav.profile": "الملف الشخصي",
  "common.loading": "جاري التحميل..."
};

const dictionaries: Record<string, Dictionary> = {
  en: EN_DICTIONARY,
  ar: AR_DICTIONARY
};

for (const locale of SUPPORTED_LOCALES.map((entry) => entry.code)) {
  if (!dictionaries[locale]) {
    dictionaries[locale] = {
      ...EN_DICTIONARY,
      "app.title": `Vision Social (${locale})`
    };
  }
}

export const getSupportedLocaleCodes = (): string[] => SUPPORTED_LOCALES.map((locale) => locale.code);

export const getDirection = (locale: string): "rtl" | "ltr" => (isRtlLocale(locale) ? "rtl" : "ltr");

export const translate = (key: I18nKey, locale?: string): string => {
  const selectedLocale = locale && dictionaries[locale] ? locale : DEFAULT_LOCALE;
  return dictionaries[selectedLocale]?.[key] ?? dictionaries[DEFAULT_LOCALE][key];
};

export const i18nMeta = (locale?: string): { locale: string; direction: "rtl" | "ltr" } => {
  const selectedLocale = getSupportedLocaleCodes().includes(String(locale)) ? String(locale) : DEFAULT_LOCALE;
  return {
    locale: selectedLocale,
    direction: getDirection(selectedLocale)
  };
};

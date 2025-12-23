import enTranslations from "@/translations/en.json";
import esTranslations from "@/translations/es.json";

export type Language = "en" | "es";

const translations: Record<Language, typeof enTranslations> = {
  en: enTranslations,
  es: esTranslations,
};

function getNestedValue(obj: unknown, path: string): string {
  const keys = path.split(".");
  let current: unknown = obj;

  for (const key of keys) {
    if (current === null || current === undefined) {
      return path;
    }
    if (typeof current === "object" && key in current) {
      current = (current as Record<string, unknown>)[key];
    } else {
      return path;
    }
  }

  return typeof current === "string" ? current : path;
}

export function createTranslator(language: Language) {
  return function t(key: string): string {
    const currentTranslations = translations[language];
    let value = getNestedValue(currentTranslations, key);
    
    if (value === key && language !== "en") {
      value = getNestedValue(translations.en, key);
    }
    
    return value;
  };
}

export function getTranslations(language: Language) {
  return translations[language];
}

export { enTranslations, esTranslations };

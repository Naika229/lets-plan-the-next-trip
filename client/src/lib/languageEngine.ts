/**
 * Language Engine for Bilingual Partner Content
 * 
 * This module provides utilities for translating dynamic partner content
 * that follows the _en / _es field pattern (e.g., title_en, title_es).
 * 
 * HOW TO ADD MORE LANGUAGES:
 * 1. Add the new language code to the SupportedLanguage type (e.g., "fr" | "pt")
 * 2. Update the SUPPORTED_LANGUAGES array with the new language
 * 3. Add the language option to the LanguageToggle component
 * 4. For each content field, add the new suffix (e.g., field_fr, field_pt)
 * 5. Update translateField to include the new language fallback chain
 * 
 * Example for adding French:
 *   type SupportedLanguage = "en" | "es" | "fr";
 *   const SUPPORTED_LANGUAGES = ["en", "es", "fr"] as const;
 *   // In partner data: welcomeText_fr: "Bienvenue!"
 */

export type SupportedLanguage = "en" | "es";

export const SUPPORTED_LANGUAGES: readonly SupportedLanguage[] = ["en", "es"] as const;

export const LANGUAGE_NAMES: Record<SupportedLanguage, string> = {
  en: "English",
  es: "Espanol",
  // HOW TO ADD: fr: "Francais", pt: "Portugues"
};

export const LANGUAGE_FLAGS: Record<SupportedLanguage, string> = {
  en: "US",
  es: "ES",
  // HOW TO ADD: fr: "FR", pt: "BR"
};

/**
 * Bilingual field interface for content that supports multiple languages.
 * Each text field should have both _en and _es versions.
 * 
 * HOW TO ADD MORE LANGUAGES:
 * Extend this interface to include additional language suffixes:
 *   field_fr?: string;
 *   field_pt?: string;
 */
export interface BilingualText {
  _en: string;
  _es: string;
  // HOW TO ADD: _fr?: string; _pt?: string;
}

/**
 * Translates a field that follows the _en / _es naming pattern.
 * 
 * @param data - Object containing the bilingual fields
 * @param fieldName - Base field name (e.g., "welcomeText" for welcomeText_en/welcomeText_es)
 * @param language - Target language code
 * @param fallbackToEnglish - Whether to fall back to English if translation missing (default: true)
 * @returns The translated string, or empty string if not found
 * 
 * HOW TO ADD MORE LANGUAGES:
 * Update the fallback chain in this function to include new languages.
 * For example, to add French with fallback to Spanish then English:
 *   if (language === "fr") {
 *     return data[`${fieldName}_fr`] || data[`${fieldName}_es`] || data[`${fieldName}_en`] || "";
 *   }
 */
export function translateField<T extends Record<string, unknown>>(
  data: T,
  fieldName: string,
  language: SupportedLanguage,
  fallbackToEnglish: boolean = true
): string {
  const langKey = `${fieldName}_${language}` as keyof T;
  const enKey = `${fieldName}_en` as keyof T;
  
  const value = data[langKey];
  
  if (typeof value === "string" && value.length > 0) {
    return value;
  }
  
  // Fallback to English if allowed
  if (fallbackToEnglish && language !== "en") {
    const enValue = data[enKey];
    if (typeof enValue === "string") {
      return enValue;
    }
  }
  
  // Final fallback: try the base field name (for backward compatibility)
  const baseValue = data[fieldName as keyof T];
  if (typeof baseValue === "string") {
    return baseValue;
  }
  
  return "";
}

/**
 * Translates multiple fields at once for convenience.
 * 
 * @param data - Object containing the bilingual fields
 * @param fieldNames - Array of base field names to translate
 * @param language - Target language code
 * @returns Object with field names as keys and translated values
 */
export function translateFields<T extends Record<string, unknown>>(
  data: T,
  fieldNames: string[],
  language: SupportedLanguage
): Record<string, string> {
  const result: Record<string, string> = {};
  for (const field of fieldNames) {
    result[field] = translateField(data, field, language);
  }
  return result;
}

/**
 * Creates a bilingual text object with both language versions.
 * Useful for creating new content entries.
 * 
 * @param en - English text
 * @param es - Spanish text (defaults to English if not provided)
 * @returns Object with _en and _es keys
 * 
 * HOW TO ADD MORE LANGUAGES:
 * Extend the function parameters and return object:
 *   export function createBilingualText(en: string, es?: string, fr?: string): BilingualText {
 *     return { _en: en, _es: es || en, _fr: fr || en };
 *   }
 */
export function createBilingualText(en: string, es?: string): BilingualText {
  return {
    _en: en,
    _es: es || en,
    // HOW TO ADD: _fr: fr || en, _pt: pt || en
  };
}

/**
 * Checks if an object has bilingual versions of a field.
 * 
 * @param data - Object to check
 * @param fieldName - Base field name
 * @returns True if both _en and _es versions exist
 */
export function hasBilingualField<T extends Record<string, unknown>>(
  data: T,
  fieldName: string
): boolean {
  const enKey = `${fieldName}_en` as keyof T;
  const esKey = `${fieldName}_es` as keyof T;
  
  return (
    typeof data[enKey] === "string" &&
    typeof data[esKey] === "string"
  );
}

/**
 * Gets the completion status of bilingual content.
 * Useful for showing translation progress in dashboards.
 * 
 * @param data - Object with bilingual fields
 * @param fieldNames - Array of base field names to check
 * @returns Object with completion percentage and missing translations
 */
export function getBilingualCompletionStatus<T extends Record<string, unknown>>(
  data: T,
  fieldNames: string[]
): { percentage: number; missingFields: { field: string; lang: SupportedLanguage }[] } {
  const missingFields: { field: string; lang: SupportedLanguage }[] = [];
  let totalFields = 0;
  let completedFields = 0;
  
  for (const field of fieldNames) {
    for (const lang of SUPPORTED_LANGUAGES) {
      totalFields++;
      const key = `${field}_${lang}` as keyof T;
      if (typeof data[key] === "string" && (data[key] as string).length > 0) {
        completedFields++;
      } else {
        missingFields.push({ field, lang });
      }
    }
  }
  
  return {
    percentage: totalFields > 0 ? Math.round((completedFields / totalFields) * 100) : 0,
    missingFields,
  };
}

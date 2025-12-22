/**
 * Hook for translating partner content using the bilingual field pattern.
 * 
 * This hook works with objects that have _en/_es suffixed fields and
 * automatically selects the correct language version based on the
 * current language setting.
 * 
 * HOW TO ADD MORE LANGUAGES:
 * The translateField function in languageEngine.ts handles fallback logic.
 * Just add new _fr, _pt fields to your data and they'll be picked up automatically.
 */

import { useLanguage } from "@/contexts/LanguageContext";
import { translateField, translateFields, type SupportedLanguage } from "@/lib/languageEngine";

/**
 * Hook that provides translation utilities for partner content.
 * 
 * @returns Object with translate function and current language
 * 
 * @example
 * const { translate, translateMultiple, language } = usePartnerTranslation();
 * 
 * // Translate a single field
 * const title = translate(category, "title"); // Gets title_en or title_es
 * 
 * // Translate multiple fields
 * const { title, description } = translateMultiple(category, ["title", "description"]);
 */
export function usePartnerTranslation() {
  const { language } = useLanguage();
  const lang = language as SupportedLanguage;

  /**
   * Translates a single field from an object with bilingual fields.
   * 
   * @param data - Object containing fields like title_en, title_es
   * @param fieldName - Base field name (e.g., "title" for title_en/title_es)
   * @returns The translated string
   */
  function translate<T extends Record<string, unknown>>(
    data: T,
    fieldName: string
  ): string {
    return translateField(data, fieldName, lang);
  }

  /**
   * Translates multiple fields at once.
   * 
   * @param data - Object containing bilingual fields
   * @param fieldNames - Array of base field names to translate
   * @returns Object with field names as keys and translated values
   */
  function translateMultiple<T extends Record<string, unknown>>(
    data: T,
    fieldNames: string[]
  ): Record<string, string> {
    return translateFields(data, fieldNames, lang);
  }

  /**
   * Gets the correct field key for the current language.
   * Useful when you need to access the raw field name.
   * 
   * @param fieldName - Base field name
   * @returns The full field key (e.g., "title_en" or "title_es")
   */
  function getFieldKey(fieldName: string): string {
    return `${fieldName}_${lang}`;
  }

  return {
    translate,
    translateMultiple,
    getFieldKey,
    language: lang,
  };
}

export default usePartnerTranslation;

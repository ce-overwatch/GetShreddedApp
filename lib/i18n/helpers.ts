import type { Messages } from "./messages/en";

/**
 * Overlay translated labels/descriptions on top of a constants array.
 * The constants keep their `value` keys; display text comes from translations.
 *
 * @example
 * translateOptions(ACTIVITY_LEVELS, t.onboarding.constants.activityLevels)
 */
export function translateOptions<
  T extends { value: string; label: string; description?: string; detailedDescription?: string },
  K extends string,
>(
  options: readonly T[],
  translations: Record<K, { label: string; description?: string; detailed?: string }>,
): T[] {
  return options.map((opt) => {
    const tr = translations[opt.value as K];
    if (!tr) return { ...opt };
    return {
      ...opt,
      label: tr.label,
      ...(tr.description !== undefined && { description: tr.description }),
      ...(tr.detailed !== undefined && { detailedDescription: tr.detailed }),
    };
  });
}

/**
 * Translate a flat array of { value, label } items using a Record<value, label>.
 */
export function translateSimpleOptions<
  T extends { value: string; label: string },
>(
  options: readonly T[],
  translations: Record<string, string>,
): T[] {
  return options.map((opt) => ({
    ...opt,
    label: translations[opt.value] ?? opt.label,
  }));
}

/**
 * Russian plural rules.
 * 1 яблоко, 2-4 яблока, 5-20 яблок
 */
export function pluralRu(count: number, one: string, few: string, many: string): string {
  const abs = Math.abs(count);
  const mod10 = abs % 10;
  const mod100 = abs % 100;

  if (mod10 === 1 && mod100 !== 11) return `${count} ${one}`;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return `${count} ${few}`;
  return `${count} ${many}`;
}

// Re-export Messages type for convenience
export type { Messages };

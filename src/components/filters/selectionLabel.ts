import type { TFunction } from 'i18next'

/** "Repair" for one picked option, "Repair +2" for several; undefined while nothing is picked (the pill stays off). */
export function selectionLabel(
  options: { id: string; label: string }[],
  selectedIds: string[],
  t: TFunction,
): string | undefined {
  if (selectedIds.length === 0) {
    return undefined
  }

  const names = options.filter((option) => selectedIds.includes(option.id)).map((option) => option.label)

  return names.length > 1
    ? t('filters.andMore', { first: names[0], count: names.length - 1 })
    : (names[0] ?? String(selectedIds.length))
}

/** The first day of a priority: the previous one's upper bound plus one, 0 for the first. */
export function priorityFromDays(upToDaysOfPrevious: number | null | undefined): number {
  return upToDaysOfPrevious == null ? 0 : upToDaysOfPrevious + 1
}

/** "0–30" or, for the open-ended last one, "121+". */
export function priorityIntervalLabel(from: number, upToDays: number | null): string {
  return upToDays == null ? `${from}+` : `${from}–${upToDays}`
}

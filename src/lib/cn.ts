/** Joins truthy class names. Small enough that a dependency isn't justified. */
export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ')
}

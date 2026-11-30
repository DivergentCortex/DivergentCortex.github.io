/**
 * The word that goes with a served count, as screen text: "1 file", "2 files".
 * The count comes from the view; this only picks the singular or plural word.
 */
export function countNoun(count: number | string | null | undefined, one: string, many = `${one}s`): string {
  return Number(count) === 1 ? one : many
}

import FIELD_LABELS from './fieldLabels.json'

/** The one display-label map. A served column keeps the same name in SQL, the view, the API and the page;
    only this map relabels it for a reader. A column with no entry shows under its own name. */
const labels: Readonly<Record<string, string>> = FIELD_LABELS

export function fieldLabel(column: string): string {
  return labels[column] ?? column
}

/** True when the display label differs from the column name, so a provenance view shows both. */
export function isRelabelled(column: string): boolean {
  return labels[column] !== undefined && labels[column] !== column
}

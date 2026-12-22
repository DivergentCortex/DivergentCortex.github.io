/** The name an entry's public address uses: its `slug` when it has one, its id otherwise. */
export function publicSlug(entry: { id: string; slug?: string }) {
  return entry.slug ?? entry.id
}

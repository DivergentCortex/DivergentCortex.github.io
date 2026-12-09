/** The technical reference for a Flow Storm config, as plain semantic HTML. */
export function referenceHtml(config: object, options: {
  markdown: (text: string | string[]) => string
  headingLevel?: number
  idPrefix?: string
}): string

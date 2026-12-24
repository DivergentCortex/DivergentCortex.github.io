import { Button } from '@/core/components/Button'
import { PageHeader } from '@/core/components/PageHeader'
import { Card } from '@/core/components/Surface'
import { PageSection } from '@/core/layout/Page'
import { ControlRow } from '@/core/layout/Workspace'
import library from './library.public.json'
/** A technology page or engineering article, resolved at build time from the sources that hold
    its content (ops/library-publication.mjs). The crawlable index.html renders the same sections. */
export type Publication = {
  id: string
  kind: 'project' | 'software' | 'article'
  name: string
  subtitle: string
  intro: string
  sections: { id: string; title: string; html: string }[]
}

declare const __LIBRARY_PUBLICATION__: Record<string, Publication> | undefined
export const publications: Record<string, Publication> = typeof __LIBRARY_PUBLICATION__ === 'undefined' ? {} : __LIBRARY_PUBLICATION__

export function PublicationArticle({ page }: { page: Publication }) {
  return (
    <div className="cortex-engineering-article cortex-library-product">
      <PageHeader title={page.name} description={page.subtitle} />
      <div className="cortex-library-product__intro">
        <p>{page.intro}</p>
        <ControlRow>
          <Button href="/library/" variant="quiet">Library home</Button>
        </ControlRow>
      </div>
      {page.sections.map(section => (
        <PageSection key={section.id} id={section.id} title={section.title}>
          <Card><div className="cortex-library-reference__body" dangerouslySetInnerHTML={{ __html: section.html }} /></Card>
        </PageSection>
      ))}
      <footer className="cortex-library-product__credit">Created and engineered by {library.author.name}</footer>
    </div>
  )
}

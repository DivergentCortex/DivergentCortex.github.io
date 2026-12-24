import { Button } from '@/core/components/Button'
import { PageHeader } from '@/core/components/PageHeader'
import { Card } from '@/core/components/Surface'
import { PageSection } from '@/core/layout/Page'
import { ControlRow } from '@/core/layout/Workspace'
import library from './library.public.json'
import { FlowStage } from './workspace/FlowReference'
import type { ReferenceStage } from './workspace/flowReference.js'
import { LibraryWorkspace, type WorkspaceSpec } from './workspace/LibraryWorkspace'

/** A technology page or engineering article, resolved at build time from the sources that hold
    its content (ops/library-publication.mjs). The crawlable index.html renders the same sections. */
export type Publication = {
  id: string
  kind: 'project' | 'software' | 'article'
  name: string
  subtitle: string
  intro: string
  demo: { label: string; href: string } | null
  workspace: (WorkspaceSpec & { demo?: { label: string; href: string } }) | null
  embed: { src: string; label: string; title: string } | null
  /** Each section is prose (html) or one stage of a flow. */
  sections: { id: string; title: string; html: string; stage?: ReferenceStage }[]
  related: { href: string; title: string; text: string }[]
}

declare const __LIBRARY_PUBLICATION__: Record<string, Publication> | undefined
export const publications: Record<string, Publication> = typeof __LIBRARY_PUBLICATION__ === 'undefined' ? {} : __LIBRARY_PUBLICATION__

export function PublicationArticle({ page }: { page: Publication }) {
  const demo = page.demo ?? page.workspace?.demo
  return (
    <div className="cortex-engineering-article cortex-library-product">
      <PageHeader title={page.name} description={page.subtitle} />
      <div className="cortex-library-product__intro">
        <p>{page.intro}</p>
        <ControlRow>
          {demo && <Button href={demo.href}>{demo.label}</Button>}
          {page.embed && <Button href={page.embed.src} variant="secondary">{page.embed.label}</Button>}
          <Button href="/library/" variant="quiet">Library home</Button>
        </ControlRow>
      </div>
      {page.workspace && <LibraryWorkspace spec={page.workspace} label={page.name} />}
      {page.embed && <iframe className="cortex-library-embed" src={page.embed.src} title={page.embed.title} loading="lazy" />}
      {page.sections.map(section => (
        <PageSection key={section.id} id={section.id} title={section.title}>
          {section.stage
            ? <FlowStage stage={section.stage} headingLevel={3} />
            : <Card><div className="cortex-library-reference__body" dangerouslySetInnerHTML={{ __html: section.html }} /></Card>}
        </PageSection>
      ))}
      {page.related.length > 0 && <PageSection title="Related">
        <div className="cortex-article-topics">
          {page.related.map(item => <Card key={item.href} title={item.title}
            footer={<Button href={item.href} variant="secondary" size="small">Read</Button>}><p>{item.text}</p></Card>)}
        </div>
      </PageSection>}
      <footer className="cortex-library-product__credit">Created and engineered by {library.author.name}</footer>
    </div>
  )
}

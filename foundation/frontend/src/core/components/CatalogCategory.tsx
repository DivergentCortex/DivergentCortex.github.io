import { Boxes, CodeXml, Database, Network, Shield, Workflow } from 'lucide-react'
import type { ComponentProps } from 'react'
import { Button } from './Button'
import './ChoiceTile.css'

const categoryGlyphs = new Map([
  ['database', Database],
  ['code-xml', CodeXml],
  ['network', Network],
  ['boxes', Boxes],
  ['workflow', Workflow],
  ['shield', Shield],
])

const categoryIdentities = new Set(['aggregation', 'engineering', 'infrastructure', 'leadership-quality', 'platform-operations', 'security'])

export function catalogCategoryIdentity(identity_key?: string) {
  return identity_key && categoryIdentities.has(identity_key) ? identity_key : undefined
}

export function catalogCategoryMark(glyph_key?: string) {
  const Glyph = glyph_key ? categoryGlyphs.get(glyph_key) : undefined
  return Glyph ? <Glyph size={24} aria-hidden="true" /> : undefined
}

type CatalogCategoryButtonProps = Omit<ComponentProps<'button'>, 'aria-pressed'> & {
  identity_key?: string
  selected: boolean
}

/** A catalog filter uses Button for selection and a served identity for its ink. */
export function CatalogCategoryButton({ identity_key, selected, ...props }: CatalogCategoryButtonProps) {
  return <Button {...props} data-catalog-category={catalogCategoryIdentity(identity_key)} variant={selected ? 'primary' : 'secondary'} aria-pressed={selected} />
}

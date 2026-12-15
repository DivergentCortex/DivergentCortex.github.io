import { useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { splitClauses } from './formattedClauses'
import { RecessedWell } from './RecessedWell'
import './FormattedText.css'

interface ListItem { text: string; value?: number; lists: ListBlock[] }
interface ListBlock { kind: 'list'; ordered: boolean; items: ListItem[] }

type Block =
  | { kind: 'heading'; text: string }
  | { kind: 'code'; language: string; text: string }
  | ListBlock
  | { kind: 'paragraph'; text: string }

const HEADING = /^#{1,6}\s+(.*\S)\s*$/
const LIST_ITEM = /^(\s*)(?:([-*])|(\d+)[.)])\s+(.*)$/
// A fence is a line holding nothing but the backticks and, when opening, a language tag.
const OPEN_FENCE = /^\s*```([\w+#.-]*)\s*$/
const CLOSE_FENCE = /^\s*```\s*$/
const PATH = String.raw`(?<![\w/.~@:-])(?:(?:\/[\w.@~-]+){2,}|\.[\w-]+(?:\/[\w.@~-]+)+|[\w@~-][\w.@~-]*(?:\/[\w.@~-]+){2,}|[\w@~-][\w.@~-]*\/[\w@~-]+\.\w+)\/?`
const NAMESPACED = String.raw`\b[a-z][\w-]*:[a-z][\w-]+\b(?!\/)`
const INLINE = new RegExp(String.raw`(\x60[^\x60\n]+\x60)|(\*\*[^*\n]+\*\*)|(${PATH})|(${NAMESPACED})`, 'g')

/** Splits served text into headings, lists, fenced code and paragraphs without changing a word of it. */
function parseBlocks(text: string): Block[] {
  const blocks: Block[] = []
  let paragraph: string[] = []
  /** The lists still open, outermost first, each with the indentation of its markers. */
  let open: { indent: number; list: ListBlock }[] = []
  let code: { language: string; lines: string[] } | null = null
  const flushParagraph = () => { if (paragraph.length) blocks.push({ kind: 'paragraph', text: paragraph.join('\n') }); paragraph = [] }
  const closeLists = () => { open = [] }
  const lastItem = () => open.at(-1)?.list.items.at(-1)
  const addItem = (indent: number, ordered: boolean, item: ListItem) => {
    while (open.length && open[open.length - 1].indent > indent) open.pop()
    const level = open.at(-1)
    if (level?.indent === indent && level.list.ordered !== ordered) open.pop()
    let target = open.at(-1)
    if (!target || target.indent < indent) {
      const list: ListBlock = { kind: 'list', ordered, items: [] }
      const parent = lastItem()
      if (parent) parent.lists.push(list); else blocks.push(list)
      target = { indent, list }
      open.push(target)
    }
    target.list.items.push(item)
  }
  const closeCode = () => { if (code) blocks.push({ kind: 'code', language: code.language, text: code.lines.join('\n') }); code = null }
  for (const line of text.split('\n')) {
    if (code) { if (CLOSE_FENCE.test(line)) closeCode(); else code.lines.push(line); continue }
    const fence = OPEN_FENCE.exec(line)
    const heading = HEADING.exec(line)
    const item = LIST_ITEM.exec(line)
    const continued = lastItem()
    if (fence) { flushParagraph(); closeLists(); code = { language: fence[1], lines: [] } }
    else if (line.trim() === '') { flushParagraph(); closeLists() }
    else if (heading) { flushParagraph(); closeLists(); blocks.push({ kind: 'heading', text: heading[1] }) }
    else if (item) { flushParagraph(); const ordered = item[3] !== undefined; addItem(item[1].length, ordered, { text: item[4], value: ordered ? Number(item[3]) : undefined, lists: [] }) }
    else if (continued && /^\s+\S/.test(line)) continued.text += `\n${line.trim()}`
    else { closeLists(); paragraph.push(line) }
  }
  closeCode()
  flushParagraph()
  return blocks
}

/** Inline code, absolute and relative paths and namespace:name identifiers become chips, bold becomes emphasis; every other character prints as served. */
function inline(text: string): ReactNode[] {
  const parts: ReactNode[] = []
  let last = 0
  for (const match of text.matchAll(INLINE)) {
    const at = match.index
    if (at > last) parts.push(text.slice(last, at))
    if (match[1]) parts.push(<code key={at} className="cortex-formatted__code">{match[1].slice(1, -1)}</code>)
    else if (match[2]) parts.push(<strong key={at}>{match[2].slice(2, -2)}</strong>)
    else parts.push(<code key={at} className="cortex-formatted__code" data-path="">{match[3] ?? match[4]}</code>)
    last = at + match[0].length
  }
  if (last < text.length) parts.push(text.slice(last))
  return parts
}

/** Each labelled clause and sentence run sits in its own well, the label as a chip. */
function clauses(text: string): ReactNode[] {
  return splitClauses(text).map((clause, at) => <div key={at} className="cortex-formatted__clause" data-labelled={clause.label ? '' : undefined}>
    {clause.label && <><RecessedWell tone="frost">{clause.label}</RecessedWell>{' '}</>}
    {clause.value && <span className="cortex-formatted__value">{inline(clause.value)}</span>}
  </div>)
}

/** A list keeps the number each item was served with, and holds its indented sub-lists. */
function listOf(block: ListBlock, key: number, conversation = false): ReactNode {
  const Tag = block.ordered ? 'ol' : 'ul'
  return <Tag key={key} className="cortex-formatted__list">
    {block.items.map((item, at) => <li key={at} value={item.value}>{conversation ? <span className="cortex-formatted__value">{inline(item.text)}</span> : clauses(item.text)}{item.lists.map((list, index) => listOf(list, index, conversation))}</li>)}
  </Tag>
}

interface FormattedTextProps {
  /** The text exactly as the service served it. */
  text: string
  /** Shows only the opening of the text, fading out, until the reader expands it. */
  collapsed?: boolean
  /** Presents conversation prose without individual clause wells. */
  conversation?: boolean
  id?: string
  /** Called with true once the collapsed text turns out to be longer than the space it is given. */
  onClamped?: (clamped: boolean) => void
}

/** Served written text laid out as headings, lists, code and paragraphs, so a long record can be scanned. */
export function FormattedText({ text, collapsed = false, conversation = false, id, onClamped }: FormattedTextProps) {
  const blocks = useMemo(() => parseBlocks(text), [text])
  const frame = useRef<HTMLDivElement>(null)
  const [clipped, setClipped] = useState(false)
  useLayoutEffect(() => {
    const element = frame.current
    const overflows = collapsed && element !== null && element.scrollHeight > element.clientHeight
    setClipped(overflows)
    if (overflows) onClamped?.(true)
  }, [collapsed, text, onClamped])
  return <div ref={frame} id={id} className="cortex-formatted" data-collapsed={collapsed ? '' : undefined} data-clipped={clipped ? '' : undefined}>
    {blocks.map((block, index) => {
      if (block.kind === 'heading') return <h4 key={index} className="cortex-formatted__heading">{block.text}</h4>
      if (block.kind === 'code') return <div key={index}>
        {block.language && <RecessedWell tone="quiet" title="Code language">{block.language}</RecessedWell>}
        <pre className="cortex-formatted__block"><code>{block.text}</code></pre>
      </div>
      if (block.kind === 'list') return listOf(block, index, conversation)
      return <div key={index} className="cortex-formatted__paragraph">{conversation ? <span className="cortex-formatted__value">{inline(block.text)}</span> : clauses(block.text)}</div>
    })}
  </div>
}

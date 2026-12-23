/* The Library's publications: technology pages and engineering articles assembled at build
 * time from the sources that already hold their content, so nothing is written twice.
 * library.json `publications` names each page's sources; this module resolves them to
 * sections of semantic HTML. The React page (through a Vite define) and the crawlable
 * index.html both render these same sections.
 *
 * Source kinds, each one object in a section's `from` list:
 *   { doc, heading?, exclude? }   Markdown from the Mindmap docs copy (web/pages/library/mindmap/):
 *                                 the section under `heading`, or the text before the first `##`.
 *   { flow, domain }              A Flow Storm config's domain: its introduction, groups and steps.
 *   { flow, scenario }            One of a config's scenarios: description, narrative and steps.
 *   { product, list, item }       One titled item from a product's `detail` list in library.json.
 *   { article, section }          One section of a Library article in library.json.
 *   { schema }                    A JSON Schema as field tables (Mindmap copy or the engine copy).
 *   { files }                     Downloadable files: [{ href, label }], published by the build.
 *   { links }                     Links to pages: [{ href, label }].
 */
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { referenceModel, titleOf } from '../web/pages/library/workspace/flowReference.js'

const read = path => readFileSync(new URL(`../web/pages/library/${path}`, import.meta.url), 'utf8')
const library = JSON.parse(read('library.json'))
createRequire(import.meta.url)('../web/pages/library/flow-storm/flow-storm.js')
const { markdown: flowMarkdown } = globalThis.FlowStorm

export const escape = value => String(value ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
export const slug = text => String(text).toLowerCase().replace(/`/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

/* Mindmap documents link to each other by file name; on the site those become the page that
   publishes them. A link with no published page keeps its text and loses the link. */
const DOC_PAGES = {
  'TOOLS.md': '/library/flow-storm/#javascript-api-reference',
  'ARCHITECTURE.md': '/library/flow-storm/#how-the-engine-works',
  'ROADMAP.md': '/library/mindmap/#roadmap-and-planned-distribution',
  'README.md': '/library/mindmap/',
  'flow-storm/README.md': '/library/flow-storm/',
}
function docLink(href) {
  if (/^https:\/\//.test(href)) return href
  const file = href.split('#')[0].replace(/^(\.\.\/)+/, '')
  return DOC_PAGES[file] ?? null
}

function inline(text) {
  const codes = []
  let out = text.replace(/`([^`]+)`/g, (_, code) => `\u0000${codes.push(code) - 1}\u0000`)
  out = escape(out)
  out = out.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, href) => {
    const target = docLink(href.replaceAll('&amp;', '&'))
    return target ? `<a href="${escape(target)}">${label}</a>` : label
  })
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/(^|[^\w*])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>')
  return out.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${escape(codes[i])}</code>`)
}

/** GitHub-flavoured markdown as used in the Mindmap docs: headings, paragraphs, nested lists,
    fenced code, tables and inline marks. Everything is escaped; no HTML passes through. */
export function renderMarkdown(source, { headingShift = 0 } = {}) {
  const lines = source.replace(/\r/g, '').split('\n')
  let html = ''
  let i = 0
  const cells = row => row.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map(cell => cell.trim().replace(/\\\|/g, '|'))
  while (i < lines.length) {
    const line = lines[i]
    if (!line.trim()) { i++; continue }
    const fence = line.match(/^```(\w*)/)
    if (fence) {
      const body = []
      for (i++; i < lines.length && !lines[i].startsWith('```'); i++) body.push(lines[i])
      i++
      html += `<pre><code${fence[1] ? ` data-language="${escape(fence[1])}"` : ''}>${escape(body.join('\n'))}</code></pre>`
      continue
    }
    const heading = line.match(/^(#{1,6})\s+(.*)$/)
    if (heading) {
      const level = Math.min(6, heading[1].length + headingShift)
      html += `<h${level} id="${slug(heading[2])}">${inline(heading[2])}</h${level}>`
      i++
      continue
    }
    if (/^\s*\|/.test(line) && /^\s*\|?\s*:?-{3,}/.test(lines[i + 1] ?? '')) {
      const head = cells(line)
      i += 2
      const rows = []
      for (; i < lines.length && /^\s*\|/.test(lines[i]); i++) rows.push(cells(lines[i]))
      html += `<div class="cortex-library-table"><table><thead><tr>${head.map(c => `<th scope="col">${inline(c)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`
      continue
    }
    if (/^\s*([-*]|\d+\.)\s+/.test(line)) {
      const items = []
      for (; i < lines.length; i++) {
        const m = lines[i].match(/^(\s*)([-*]|\d+\.)\s+(.*)$/)
        if (m) { items.push({ depth: Math.floor(m[1].length / 2), ordered: /\d/.test(m[2]), text: m[3] }); continue }
        if (lines[i].trim() && /^\s{2,}/.test(lines[i]) && items.length) { items[items.length - 1].text += ' ' + lines[i].trim(); continue }
        break
      }
      const build = (from, depth) => {
        const tag = items[from].ordered ? 'ol' : 'ul'
        let out = `<${tag}>`
        let k = from
        while (k < items.length && items[k].depth >= depth) {
          out += `<li>${inline(items[k].text)}`
          k++
          if (k < items.length && items[k].depth > depth) {
            const [nested, next] = build(k, items[k].depth)
            out += nested
            k = next
          }
          out += '</li>'
        }
        return [out + `</${tag}>`, k]
      }
      html += build(0, items[0].depth)[0]
      continue
    }
    const para = []
    for (; i < lines.length && lines[i].trim() && !/^(#{1,6}\s|```|\s*([-*]|\d+\.)\s|\s*\|)/.test(lines[i]); i++) para.push(lines[i].trim())
    if (!para.length) { html += `<p>${inline(line.trim())}</p>`; i++; continue }
    html += `<p>${inline(para.join(' '))}</p>`
  }
  return html
}

/** The part of a markdown document under one heading (its whole subtree), or the text
    before the first `##` when no heading is named. `exclude` drops named subsections. */
export function docSection(source, heading, exclude = []) {
  const lines = source.replace(/\r/g, '').split('\n')
  const clean = text => text.replace(/`/g, '').trim()
  let start = 0
  let level = 1
  let inFence = false
  const headings = lines.map(line => {
    if (line.startsWith('```')) inFence = !inFence
    const m = !inFence && line.match(/^(#{1,6})\s+(.*)$/)
    return m ? { level: m[1].length, text: clean(m[2]) } : null
  })
  if (heading) {
    start = headings.findIndex(h => h && h.text === clean(heading))
    if (start < 0) throw new Error(`Heading not found: ${heading}`)
    level = headings[start].level
    start++
  } else {
    start = headings.findIndex(h => h?.level === 1) + 1
  }
  const out = []
  let skipping = 0
  for (let k = start; k < lines.length; k++) {
    const h = headings[k]
    if (h && (heading ? h.level <= level : h.level <= 2)) break
    if (h && skipping && h.level <= skipping) skipping = 0
    if (h && exclude.map(clean).includes(h.text)) skipping = h.level
    if (!skipping) out.push(lines[k])
  }
  return { text: out.join('\n'), level: heading ? level : 1 }
}

/** The first paragraph of a document part, as plain text, for a page's lead and description. */
export function leadText(source) {
  const para = source.split(/\n\s*\n/).map(p => p.trim()).find(p => p && !/^(#|```|\||[-*]\s|\d+\.\s)/.test(p))
  return (para ?? '').replace(/\s+/g, ' ').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/[`*]/g, '')
}

const doc = path => read(`mindmap/${path}`)
const flowConfig = file => JSON.parse(read(`flow-storm/configs/${file}`))
/** The Library page that carries a config's full technical reference, if one does. */
const referencePage = file => [...library.products, ...library.articles].find(item => item.workspace?.config === file)

function schemaHtml(path) {
  const schema = JSON.parse(path.startsWith('mindmap/') ? read(path) : read(`flow-storm/${path}`))
  const defs = schema.$defs ?? schema.definitions ?? {}
  const type = p => {
    if (!p) return ''
    if (p.$ref) return p.$ref.split('/').pop()
    if (p.enum) return p.enum.map(v => JSON.stringify(v)).join(' | ')
    if (p.oneOf || p.anyOf) return (p.oneOf ?? p.anyOf).map(type).join(' | ')
    if (p.type === 'array') return `array of ${type(p.items) || 'any'}`
    return Array.isArray(p.type) ? p.type.join(' | ') : (p.type ?? (p.const !== undefined ? JSON.stringify(p.const) : 'any'))
  }
  const table = (title, node) => {
    const props = node?.properties
    if (!props) return ''
    const required = new Set(node.required ?? [])
    const rows = Object.entries(props).map(([name, p]) => `<tr><td><code>${escape(name)}</code>${required.has(name) ? ' (required)' : ''}</td><td><code>${escape(type(p))}</code></td><td>${escape(p.description ?? '')}</td></tr>`).join('')
    return `<h3 id="${slug('schema-' + title)}"><code>${escape(title)}</code></h3>${node.description ? `<p>${escape(node.description)}</p>` : ''}<div class="cortex-library-table"><table><thead><tr><th scope="col">Field</th><th scope="col">Type</th><th scope="col">Meaning</th></tr></thead><tbody>${rows}</tbody></table></div>`
  }
  // Each object in the schema gets its own table: the top level, nested objects and the
  // items of arrays of objects (`nodes[]`), then each shared definition.
  let html = schema.description ? `<p>${escape(schema.description)}</p>` : ''
  const walk = (title, node, depth) => {
    if (!node?.properties) return
    html += table(title, node)
    if (depth > 2) return
    for (const [name, p] of Object.entries(node.properties)) {
      if (p.properties) walk(`${title === 'Config' ? '' : title + '.'}${name}`, p, depth + 1)
      else if (p.items?.properties) walk(`${title === 'Config' ? '' : title + '.'}${name}[]`, p.items, depth + 1)
      else if (p.additionalProperties?.properties) walk(`${title === 'Config' ? '' : title + '.'}${name}.<id>`, p.additionalProperties, depth + 1)
    }
  }
  walk('Config', schema, 0)
  for (const [name, def] of Object.entries(defs)) walk(name, def, 1)
  return html
}

function scenarioHtml(config, label) {
  const scenario = config.scenarios.find(s => s.label === label)
  if (!scenario) throw new Error(`Scenario not found: ${label}`)
  const nodes = new Map(config.nodes.map(node => [node.id, node]))
  const steps = scenario.steps.map(step => {
    const id = typeof step === 'string' ? step : step.node
    const caption = typeof step === 'string' ? '' : step.caption ?? ''
    const name = nodes.has(id) ? titleOf(nodes.get(id)) : id
    return `<li><a href="#ref-${escape(id)}">${escape(name)}</a>${caption ? ': ' + escape(caption) : ''}</li>`
  }).join('')
  return `${scenario.description ? `<p>${escape(scenario.description)}</p>` : ''}${scenario.narrative ? `<p>${escape(scenario.narrative)}</p>` : ''}<ol class="cortex-library-sequence">${steps}</ol>`
}

function detailItem(entry, list, title) {
  const item = entry.detail?.[list]?.find(x => x.title === title)
  if (!item) throw new Error(`No ${list} item "${title}" in ${entry.id}`)
  return `<h3>${escape(item.title)}</h3><p>${escape(item.text)}</p>${item.points?.length ? `<ul>${item.points.map(p => `<li>${escape(p)}</li>`).join('')}</ul>` : ''}`
}

function resolve(source) {
  if (source.doc) {
    const { text, level } = docSection(doc(source.doc), source.heading, source.exclude)
    // The section's own heading is the page section's h2, so its subheadings start at h3.
    return renderMarkdown(text, { headingShift: 2 - level })
  }
  if (source.flow && source.domain) {
    const config = flowConfig(source.flow)
    const only = { ...config, overview: undefined, scenarios: [], domains: { [source.domain]: config.domains[source.domain] } }
    if (!only.domains[source.domain]) throw new Error(`Domain not found: ${source.domain}`)
    // A domain is drawn as its stage of the flow, the same as on the product page.
    return referenceModel(only, { markdown: flowMarkdown }).stages[0]
  }
  if (source.flow && source.scenario) return scenarioHtml(flowConfig(source.flow), source.scenario)
  if (source.product) return detailItem(library.products.find(p => p.id === source.product), source.list, source.item)
  if (source.article) {
    const section = library.articles.find(a => a.id === source.article)?.sections.find(([title]) => title === source.section)
    if (!section) throw new Error(`Article section not found: ${source.article} / ${source.section}`)
    return `<p>${escape(section[1])}</p>`
  }
  if (source.schema) return schemaHtml(source.schema)
  if (source.files) return `<ul>${source.files.map(f => `<li><a href="${escape(f.href)}" download>${escape(f.label)}</a></li>`).join('')}</ul>`
  if (source.links) return `<ul>${source.links.map(f => `<li><a href="${escape(f.href)}">${escape(f.label)}</a></li>`).join('')}</ul>`
  throw new Error('Unknown publication source: ' + JSON.stringify(source))
}

function introText(intro) {
  if (typeof intro === 'string') return intro
  if (intro.doc) return leadText(docSection(doc(intro.doc), intro.heading).text)
  if (intro.schema) return JSON.parse(read(intro.schema)).description
  if (intro.flow && intro.domain) return leadText(flowConfig(intro.flow).domains[intro.domain].detail.body)
  if (intro.flow && intro.scenario) return flowConfig(intro.flow).scenarios.find(s => s.label === intro.scenario).description
  throw new Error('Unknown intro source: ' + JSON.stringify(intro))
}

/* A step link into a config whose step is not on this page goes to the step in that
   config's full technical reference on its product page. */
function linkSteps(sections, sources) {
  const stages = sections.flatMap(section => section.stage ?? [])
  const steps = stages.flatMap(stage => stage.groups.flatMap(group => group.steps))
  const anchors = new Set([...stages, ...steps].map(item => item.anchor))
  const flow = sources.find(s => s.flow)?.flow
  const page = flow && referencePage(flow)
  const href = id => anchors.has(id) || !page ? `#${id}` : `/library/${page.id}/#${id}`
  const relink = html => html.replace(/<a href="#(ref-[^"]+)">/g, (_, id) => `<a href="${href(id)}">`)
  for (const item of [...sections, ...steps, ...stages.flatMap(stage => stage.notes)]) item.html = relink(item.html)
  for (const stage of stages) {
    stage.intro = relink(stage.intro)
    stage.background = relink(stage.background)
  }
  for (const target of steps.flatMap(step => step.outcomes.flatMap(outcome => outcome.targets))) target.href = href(target.href.slice(1))
}

const entryOf = id => [...library.products, ...library.articles, ...library.publications].find(e => e.id === id)
const routeOf = id => library.products.some(p => p.id === id) || entryOf(id) ? `/library/${id}/` : null

/** Every publication, resolved: what both the React page and the crawlable HTML render. */
export function publicationPages() {
  return library.publications.map(entry => {
    const sources = entry.sections.flatMap(section => section.from)
    // A section is either prose (html) or one stage of a flow.
    const sections = entry.sections.map(section => {
      const parts = section.from.map(resolve)
      return { id: section.id ?? slug(section.title), title: section.title, html: parts.filter(part => typeof part === 'string').join(''), stage: parts.find(part => typeof part !== 'string') }
    })
    linkSteps(sections, sources)
    const related = (entry.related ?? []).map(id => {
      const target = entryOf(id)
      if (!target || !routeOf(id)) throw new Error(`Unknown related page: ${id}`)
      return { href: routeOf(id), title: target.name, text: typeof target.intro === 'string' ? target.intro : introText(target.intro) }
    })
    return {
      id: entry.id, kind: entry.kind, name: entry.name, subtitle: entry.subtitle,
      nav_group: entry.nav_group, nav_title: entry.nav_title,
      intro: introText(entry.intro), demo: entry.demo ?? null, workspace: entry.workspace ?? null, embed: entry.embed ?? null,
      sections, related,
    }
  })
}

/** A publication as the crawlable page body: the same sections, in the same order, as the React page. */
export function publicationHtml(page, breadcrumb) {
  const link = (href, text) => `<a href="${escape(href)}">${escape(text)}</a>`
  const entry = page.demo ?? page.workspace?.demo
  const demo = entry ? `<p>${link(entry.href, entry.label)}</p>` : ''
  const embed = page.embed ? `<p>${link(page.embed.src, page.embed.label)}</p>` : ''
  const sections = page.sections.map(s => `<section id="${escape(s.id)}"><h2>${escape(s.title)}</h2>${s.html}</section>`).join('')
  const related = page.related.length ? `<section><h2>Related</h2><ul>${page.related.map(r => `<li>${link(r.href, r.title)}: ${escape(r.text)}</li>`).join('')}</ul></section>` : ''
  return `<main>${breadcrumb}<h1>${escape(page.name)}</h1><p>${escape(page.subtitle)}</p><p>${escape(page.intro)}</p>${demo}${embed}${sections}${related}<p>Created and engineered by ${escape(library.author.name)}.</p><p>${link('/library/', 'Library home')}</p></main>`
}

import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'

const requireFromScript = createRequire(import.meta.url)
const { joinPath } = requireFromScript('../_modules/js/jspaths')
const { loadProjectPaths } = requireFromScript('../_modules/js/jspaths/load-project-paths')
const { log } = requireFromScript('../_modules/js/jslogger')
const { WEB } = loadProjectPaths(fileURLToPath(import.meta.url))
const overviewRoot = joinPath(WEB, 'pages', 'library', 'mindmap')

export const escape = value => String(value ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
export const slug = text => String(text).toLowerCase().replace(/`/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

function docLink(href) {
  return href.startsWith('https://') ? href : null
}

function inline(text) {
  const codes = []
  /* A code span closes on as many backticks as opened it, so a span can hold backticks. */
  let out = text.replace(/(?<!`)(`+)(?!`)([\s\S]*?[^`])\1(?!`)/g, (_, _ticks, code) => `\u0000${codes.push(code.replace(/^ ([\s\S]*[^ ][\s\S]*) $/, '$1')) - 1}\u0000`)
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

function readOverview(name) {
  if (name !== 'public-overview.md') throw new Error(`Unsupported public Library document: ${name}`)
  return readFileSync(joinPath(overviewRoot, name), 'utf8')
}

/** Public references resolve from the same approved document in React and static HTML. */
export function publicationPages(catalog) {
  try {
    return catalog.publications.map(entry => ({
      id: entry.id,
      kind: entry.kind,
      name: entry.name,
      subtitle: entry.subtitle,
      nav_group: entry.nav_group,
      nav_title: entry.nav_title,
      intro: leadText(docSection(readOverview(entry.intro.doc)).text),
      sections: entry.sections.map(section => ({
        id: section.id ?? slug(section.title),
        title: section.title,
        html: section.from.map(source => {
          const { text, level } = docSection(readOverview(source.doc), source.heading)
          return renderMarkdown(text, { headingShift: 2 - level })
        }).join(''),
      })),
    }))
  } catch (error) {
    log(`Public Library publication could not be read: ${error.message}`, 'error')
    throw error
  }
}

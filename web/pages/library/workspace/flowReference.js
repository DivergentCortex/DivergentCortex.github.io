/* The technical reference for a Flow Storm config, as plain semantic HTML.
 * Runs in Node (the build's crawlable pages) and in the browser (the Library's
 * collapsed reference), so both read the same config the chart draws.
 * Interim: replaced by the engine's FlowStorm.reference once Flow Storm ships it. */

const escape = value => String(value ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')

/**
 * @param {any} config A Flow Storm config.
 * @param {{ markdown: (text: string | string[]) => string, headingLevel?: number, idPrefix?: string }} options
 * @returns {string}
 */
export function referenceHtml(config, { markdown, headingLevel = 2, idPrefix = 'ref' }) {
  const h = (level, text, id) => {
    const n = Math.min(6, headingLevel + level)
    return `<h${n}${id ? ` id="${escape(id)}"` : ''}>${escape(text)}</h${n}>`
  }
  const anchor = id => `${idPrefix}-${id}`
  // Links that select a step in the chart become links to that step's entry here.
  const md = text => markdown(text).replace(/<a href="#" class="fs-node-link" data-fs-node="([^"]+)">/g, (_, id) => `<a href="#${escape(anchor(id))}">`)
  const nodes = new Map((config.nodes ?? []).map(node => [node.id, node]))
  const nodeLink = id => nodes.has(id) ? `<a href="#${escape(anchor(id))}">${escape(nodes.get(id).label)}</a>` : escape(id)

  function content(c, level) {
    let out = ''
    if (c.body) out += md(c.body)
    if (c.list?.length) out += `<${c.ordered ? 'ol' : 'ul'}>${c.list.map(item => `<li>${md(String(item)).replace(/^<p>|<\/p>$/g, '')}</li>`).join('')}</${c.ordered ? 'ol' : 'ul'}>`
    if (c.fields?.length) out += `<dl>${c.fields.map(f => Array.isArray(f) ? { label: f[0], value: f[1] } : f).map(f => `<dt>${escape(f.label)}</dt><dd>${md(String(f.value)).replace(/^<p>|<\/p>$/g, '')}</dd>`).join('')}</dl>`
    if (c.table?.rows?.length) {
      const head = c.table.headers?.length ? `<thead><tr>${c.table.headers.map(x => `<th scope="col">${escape(x)}</th>`).join('')}</tr></thead>` : ''
      out += `<table>${c.table.caption ? `<caption>${escape(c.table.caption)}</caption>` : ''}${head}<tbody>${c.table.rows.map(row => `<tr>${row.map(cell => `<td>${escape(cell ?? '')}</td>`).join('')}</tr>`).join('')}</tbody></table>`
    }
    if (c.code) out += `<pre><code>${escape(Array.isArray(c.code) ? c.code.join('\n') : c.code)}</code></pre>`
    for (const m of c.media ?? []) if ((m.type ?? 'image') === 'image') out += `<figure><img src="${escape(m.src)}" alt="${escape(m.alt ?? '')}" loading="lazy">${m.caption ? `<figcaption>${escape(m.caption)}</figcaption>` : ''}</figure>`
    // A node section copied from its domain's article text is already rendered with the domain.
    for (const sec of (c.sections ?? []).filter(sec => !sec.article)) out += `<section>${sec.title ? h(level, sec.title) : ''}${content(sec, level + 1)}</section>`
    if (c.related?.length) out += `<p>See also: ${c.related.map(r => typeof r === 'string' ? nodeLink(r) : nodeLink(r.node) + (r.label ? ` (${escape(r.label)})` : '')).join(', ')}.</p>`
    if (c.links?.length) out += `<ul>${c.links.map(l => `<li><a href="${escape(l.href)}">${escape(l.label ?? l.href)}</a></li>`).join('')}</ul>`
    return out
  }

  let html = ''
  if (config.overview) html += `<section>${h(0, 'Overview')}${config.overview.meta ? `<p>${escape(config.overview.meta)}</p>` : ''}${content(config.overview, 1)}</section>`
  const groups = config.groups ?? []
  for (const [id, domain] of Object.entries(config.domains ?? {})) {
    let part = h(0, domain.label ?? id, anchor('domain-' + id))
    if (domain.description) part += `<p>${escape(domain.description)}</p>`
    if (domain.detail) part += (domain.detail.meta ? `<p><strong>${escape(domain.detail.meta)}</strong></p>` : '') + content(domain.detail, 1)
    for (const group of groups.filter(g => g.domain === id)) {
      const members = (config.nodes ?? []).filter(node => node.group === group.id && ((node.kind !== 'fork' && node.kind !== 'join') || node.detail))
      if (!members.length) continue
      part += `<section>${h(1, group.label ?? group.id)}`
      for (const node of members) {
        const d = node.detail ?? {}
        part += `<article>${h(2, d.title ?? node.label, anchor(node.id))}`
        const meta = [node.sub, d.title && node.label !== d.title ? node.label : null, d.meta].filter(Boolean).filter((v, i, a) => a.indexOf(v) === i)
        if (meta.length) part += `<p><em>${escape(meta.join(' · '))}</em></p>`
        part += content(d, 3) + '</article>'
      }
      part += '</section>'
    }
    html += `<section>${part}</section>`
  }
  if (config.scenarios?.length) {
    html += `<section>${h(0, 'Scenarios')}`
    for (const s of config.scenarios) {
      html += `<section>${h(1, s.label)}${s.description ? `<p>${escape(s.description)}</p>` : ''}${s.narrative ? `<p>${escape(s.narrative)}</p>` : ''}<ol>${s.steps.map(step => {
        const id = typeof step === 'string' ? step : step.node
        const caption = typeof step === 'string' ? '' : step.caption ?? ''
        return `<li>${nodeLink(id)}${caption ? ': ' + escape(caption) : ''}</li>`
      }).join('')}</ol></section>`
    }
    html += '</section>'
  }
  return html
}

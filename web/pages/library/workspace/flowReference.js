/* The technical reference for a Flow Storm config, as stages of ordered steps.
 * Runs in Node (the showcase build) and in the browser (a dev server without the
 * build), so both read the same config the chart draws. FlowReference.tsx renders it. */

const escape = value => String(value ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')

/* The chart's own tone colours, so a stage reads the same in both places. */
const TONES = {
  threshold: 'var(--cortex-threshold-luminous)',
  frost: 'var(--cortex-data-frost)',
  verdant: 'var(--cortex-door-light-verdant)',
  sodium: 'var(--cortex-far-sodium)',
  nebula: 'var(--cortex-door-light-nebula)',
  ok: 'var(--cortex-status-ok)',
  warning: 'var(--cortex-status-warning)',
  critical: 'var(--cortex-status-critical-bright)',
  steel: 'var(--cortex-steel-bright)',
}

/* Terms for people working on the code; the chart's details panel still shows them. */
const HIDDEN_SECTION = 'Implementation terminology'
const DECISION_NOTE = /^Engineering decision:/
/* A stored state ("state: review") or a code identifier ("context_sweep_loop"). */
const isRaw = value => /^states?:/i.test(value) || /^[a-z0-9]+(_[a-z0-9]+)+$/.test(value)
const sentence = text => text.charAt(0).toUpperCase() + text.slice(1)
const union = (a, b) => [...new Set([a ?? [], b ?? []].flat())]
/** The title a step goes by on its card and in every link to it. */
export const titleOf = node => sentence(node.detail?.title ?? node.label)

/**
 * The order the steps of one group run in: a step follows the steps that lead to it,
 * loops back to an earlier step aside, and a step's first edge is taken first.
 */
function runOrder(members, edges) {
  const ids = new Set(members.map(node => node.id))
  const next = new Map(members.map(node => [node.id, edges.filter(e => e.from === node.id && !e.back && ids.has(e.to)).map(e => e.to)]))
  const entered = new Set([...next.values()].flat())
  const seen = new Set()
  const finished = []
  const visit = id => {
    if (seen.has(id)) return
    seen.add(id)
    for (const to of next.get(id).toReversed()) visit(to)
    finished.push(id)
  }
  for (const node of members.filter(n => !entered.has(n.id)).toReversed()) visit(node.id)
  for (const node of members.toReversed()) visit(node.id)
  const byId = new Map(members.map(node => [node.id, node]))
  return finished.toReversed().map(id => byId.get(id))
}

/**
 * @param {any} config A Flow Storm config.
 * @param {{ markdown: (text: string | string[]) => string }} options
 * @returns {import('./flowReference.js').ReferenceModel}
 */
export function referenceModel(config, { markdown }) {
  const nodes = new Map((config.nodes ?? []).map(node => [node.id, node]))
  const edges = config.edges ?? []
  const groups = config.groups ?? []
  const target = id => ({ href: `#ref-${id}`, label: nodes.has(id) ? titleOf(nodes.get(id)) : id })
  const stepLink = id => `<a href="#ref-${escape(id)}">${escape(target(id).label)}</a>`
  // Links that select a step in the chart become links to that step's card here.
  const md = text => markdown(text).replace(/<a href="#" class="fs-node-link" data-fs-node="([^"]+)">/g, (_, id) => `<a href="#ref-${escape(id)}">`)
  const inline = text => md(String(text)).replace(/^<p>|<\/p>$/g, '')

  /* One detail or section as HTML. `level` is the heading level of its subsections. */
  function content(c, level, skip = () => false) {
    let out = ''
    if (c.body) out += md(c.body)
    if (c.list?.length) out += `<${c.ordered ? 'ol' : 'ul'}>${c.list.map(item => `<li>${inline(item)}</li>`).join('')}</${c.ordered ? 'ol' : 'ul'}>`
    if (c.fields?.length) out += `<dl>${c.fields.map(f => Array.isArray(f) ? { label: f[0], value: f[1] } : f).map(f => `<dt>${escape(f.label)}</dt><dd>${inline(f.value)}</dd>`).join('')}</dl>`
    if (c.table?.rows?.length) {
      const head = c.table.headers?.length ? `<thead><tr>${c.table.headers.map(x => `<th scope="col">${escape(x)}</th>`).join('')}</tr></thead>` : ''
      out += `<table>${c.table.caption ? `<caption>${escape(c.table.caption)}</caption>` : ''}${head}<tbody>${c.table.rows.map(row => `<tr>${row.map(cell => `<td>${escape(cell ?? '')}</td>`).join('')}</tr>`).join('')}</tbody></table>`
    }
    if (c.code) out += `<pre><code>${escape(Array.isArray(c.code) ? c.code.join('\n') : c.code)}</code></pre>`
    for (const m of c.media ?? []) if ((m.type ?? 'image') === 'image') out += `<figure><img src="${escape(m.src)}" alt="${escape(m.alt ?? '')}" loading="lazy">${m.caption ? `<figcaption>${escape(m.caption)}</figcaption>` : ''}</figure>`
    // A node section copied from its domain's article text is already rendered with the domain.
    for (const sec of (c.sections ?? []).filter(sec => !sec.article && sec.title !== HIDDEN_SECTION && !skip(sec))) {
      const n = Math.min(6, level)
      out += `<section>${sec.title ? `<h${n}>${escape(sec.title)}</h${n}>` : ''}${content(sec, level + 1)}</section>`
    }
    if (c.related?.length) out += `<p>See also: ${c.related.map(r => typeof r === 'string' ? stepLink(r) : stepLink(r.node) + (r.label ? ` (${escape(r.label)})` : '')).join(', ')}.</p>`
    if (c.links?.length) out += `<ul>${c.links.map(l => `<li><a href="${escape(l.href)}">${escape(l.label ?? l.href)}</a></li>`).join('')}</ul>`
    return out
  }

  /* A decision's outgoing paths, or the steps a parallel split starts. */
  function outcomes(node) {
    const out = edges.filter(e => e.from === node.id)
    if (node.kind === 'fork') return [{ answer: 'In parallel', targets: out.filter(e => e.kind === 'parallel').map(e => target(e.to)) }]
    if (node.kind !== 'gate') return []
    // A "who" or "which" question is answered by the path's own words, not by yes or no.
    const open = /^(who|which|what|where|how)\b/i.test(node.label)
    return out.map(e => ({
      answer: sentence([!open && (e.kind === 'yes' || e.kind === 'no') ? e.kind : null, e.label].filter(Boolean).join(', ') || 'next'),
      targets: [target(e.to)],
    }))
  }

  /* A longer account: each titled section is drawn as its own card, the rest reads as prose. */
  function account(detail) {
    const titled = (detail.sections ?? []).filter(sec => !sec.article && sec.title && sec.title !== HIDDEN_SECTION)
    return {
      html: content({ ...detail, sections: (detail.sections ?? []).filter(sec => !titled.includes(sec)) }, 3),
      sections: titled.map(sec => ({ title: sec.title, html: content(sec, 4) })),
    }
  }

  function stage(id, domain) {
    const longer = account(domain.detail ?? {})
    const notes = new Map()
    let number = 0
    const stageGroups = groups.filter(group => group.domain === id).map(group => {
      // A fork or join without details is a connector of the drawing, not a step.
      const members = (config.nodes ?? []).filter(node => node.group === group.id && ((node.kind !== 'fork' && node.kind !== 'join') || node.detail))
      const steps = runOrder(members, edges).map(node => {
        const d = node.detail ?? {}
        // One callout per decision: each step that records it adds its own points.
        for (const sec of (d.sections ?? []).filter(sec => !sec.article && DECISION_NOTE.test(sec.title ?? ''))) {
          const kept = notes.get(sec.title)
          notes.set(sec.title, kept ? { ...kept, body: union(kept.body, sec.body), list: union(kept.list, sec.list) } : sec)
        }
        number += 1
        const line = [node.sub, d.title && node.label !== d.title ? node.label : null, d.meta]
          .filter(value => value && !isRaw(value)).filter((v, i, a) => a.indexOf(v) === i).join(' · ')
        return {
          anchor: `ref-${node.id}`, number, title: titleOf(node), line,
          decision: node.kind === 'gate', outcomes: outcomes(node),
          html: content(d, 4, sec => DECISION_NOTE.test(sec.title ?? '')),
        }
      })
      return { id: group.id, label: sentence(group.label ?? group.id), steps }
    }).filter(group => group.steps.length)
    return {
      anchor: `ref-domain-${id}`,
      label: sentence(domain.label ?? id),
      accent: TONES[domain.tone],
      meta: domain.detail?.meta ?? '',
      // One sentence leads the stage; the longer account follows its steps.
      intro: domain.description ? `<p>${escape(domain.description)}</p>` : '',
      background: longer.html,
      sections: longer.sections,
      groups: stageGroups,
      notes: [...notes.values()].map(sec => ({ title: sec.title, html: content(sec, 4) })),
    }
  }

  const overview = config.overview
  return {
    overview: overview ? { meta: overview.meta ?? '', ...account(overview) } : null,
    stages: Object.entries(config.domains ?? {}).map(([id, domain]) => stage(id, domain)),
    scenarios: (config.scenarios ?? []).map(s => ({
      label: sentence(s.label),
      html: (s.description ? `<p>${escape(s.description)}</p>` : '') + (s.narrative ? `<p>${escape(s.narrative)}</p>` : '')
        + `<ol>${s.steps.map(step => {
          const id = typeof step === 'string' ? step : step.node
          const caption = typeof step === 'string' ? '' : step.caption ?? ''
          return `<li>${nodes.has(id) ? stepLink(id) : escape(id)}${caption ? ': ' + escape(caption) : ''}</li>`
        }).join('')}</ol>`,
    })),
  }
}

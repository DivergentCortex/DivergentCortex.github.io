import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { resolve, join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const origin = 'https://divergentcortex.github.io'
const { products, articles } = JSON.parse(readFileSync(join(root, 'web/public-docs/library.json'), 'utf8'))
const pages = [...products, ...articles]
const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
const route = id => '/docs/' + id + '/'
const link = (href, text) => '<a href="' + escape(href) + '">' + escape(text) + '</a>'

function tile(p) {
  return '<article class="tile" data-tone="' + escape(p.tone) + '"><div class="eyebrow">' + escape(p.subtitle) + '</div><h3>' + escape(p.name) + '</h3><p>' + escape(p.intro) + '</p>' + link(route(p.id), 'Read ' + p.name + ' documentation') + '</article>'
}

function diagram() {
  const nodes = [[240,15,'Human operator','threshold'],[240,100,'Synapse','frost'],[20,195,'MyelinDrite','threshold'],[240,195,'Axon','verdant'],[460,195,'Palimpsest','nebula'],[240,290,'Telemetry','sodium']]
  return '<figure class="diagram"><svg viewBox="0 0 700 360" role="img" aria-labelledby="diagram-title"><title id="diagram-title">Divergent Cortex system responsibilities</title><path d="M350 65V100 M350 150V172H130V195 M350 172V195 M350 172H570V195 M130 245V268H350V290 M350 245V290 M570 245V268H350" fill="none" stroke="var(--cortex-control-edge)" stroke-width="2"/>' + nodes.map(([x,y,name,tone]) => '<g data-tone="'+tone+'"><rect x="'+x+'" y="'+y+'" width="220" height="50" rx="6" fill="var(--cortex-surface)" stroke="var(--accent)"/><text x="'+(x+110)+'" y="'+(y+31)+'" text-anchor="middle" fill="var(--cortex-text-primary)" font-size="17">'+escape(name)+'</text></g>').join('') + '</svg><figcaption>Conceptual responsibilities, not a literal service dependency diagram.</figcaption></figure>'
}

function documentHtml(path, title, description, body, current) {
  const nav = [{id:'',name:'Library home'},...pages].map(p => '<a href="'+(p.id ? route(p.id) : '/docs/')+'"'+(p.id === current ? ' aria-current="page"' : '')+'>'+escape(p.name)+'</a>').join('')
  const fullTitle = title + ' | Divergent Cortex'
  return '<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+escape(fullTitle)+'</title><meta name="description" content="'+escape(description)+'"><link rel="canonical" href="'+origin+path+'"><meta property="og:title" content="'+escape(fullTitle)+'"><meta property="og:description" content="'+escape(description)+'"><meta property="og:url" content="'+origin+path+'"><meta property="og:type" content="website"><link rel="stylesheet" href="/docs/assets/tokens.css"><link rel="stylesheet" href="/docs/assets/library.css"></head><body><header><a class="brand" href="/">Divergent Cortex</a><nav aria-label="Site">'+link('/','Portal')+link('/docs/','Engineering library')+link('/synapse/?tour=1','Guided demonstration')+'</nav></header><div class="layout"><aside><nav aria-label="Documentation">'+nav+'</nav></aside><main>'+body+'</main></div><footer>Engineering documentation | '+link('/','Return to portal')+' | Demonstrations use representative data.</footer></body></html>\n'
}

export function installPublicDocs(destination) {
  const output = resolve(destination)
  const write = (name, value) => {
    const path = join(output, name)
    mkdirSync(dirname(path), { recursive: true })
    writeFileSync(path, value)
  }
  write('docs/assets/tokens.css', readFileSync(join(root,'foundation/frontend/src/core/theme/tokens.css')))
  write('docs/assets/library.css', readFileSync(join(root,'web/public-docs/library.css')))
  const intro = 'Technical documentation for coordinated AI engineering, process-bound identity, governed execution, historical evidence and infrastructure observability.'
  write('docs/index.html', documentHtml('/docs/','Engineering library',intro,'<div class="hero"><div class="eyebrow">Systems / Architecture / Engineering</div><h1>Engineering library</h1><p class="lead">'+escape(intro)+'</p><div class="actions">'+link('/synapse/?tour=1','Experience the guided demonstration')+link('/','Explore the portal')+'</div></div><h2>How the systems work together</h2>'+diagram()+'<h2>Explore the systems</h2><div class="grid">'+products.map(tile).join('')+'</div><h2>Engineering practice</h2><div class="grid">'+articles.map(tile).join('')+'</div>',''))
  for (const p of pages) {
    const body = '<div class="hero" data-tone="'+escape(p.tone)+'"><div class="eyebrow">'+escape(p.subtitle)+'</div><h1>'+escape(p.name)+'</h1><p class="lead">'+escape(p.intro)+'</p><div class="actions">'+(products.includes(p) ? link('/'+p.id+'/','Open interactive demonstration') : '')+(p.id === 'synapse' ? link('/synapse/?tour=1','Start guided scenario') : '')+'</div></div><h2>Architecture and engineering</h2><div class="grid" data-tone="'+escape(p.tone)+'">'+p.sections.map(([title,text])=>'<section class="tile"><h3>'+escape(title)+'</h3><p>'+escape(text)+'</p></section>').join('')+'</div><h2>Current scope</h2><div class="status"><p>'+escape(p.status)+'</p></div><h2>Related systems</h2><div class="grid">'+products.filter(q=>q.id!==p.id).map(tile).join('')+'</div>'
    write('docs/'+p.id+'/index.html',documentHtml(route(p.id),p.name+' | '+p.subtitle,p.intro,body,p.id))
  }
  const metadata = JSON.parse(readFileSync(join(root,'web/config/showcase-metadata.json'),'utf8'))
  const routes = [...new Set([...Object.keys(metadata.pages),'/docs/',...pages.map(p=>route(p.id))])]
  write('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+routes.map(r=>'<url><loc>'+escape(origin+r)+'</loc></url>').join('')+'</urlset>\n')
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) installPublicDocs(process.argv[2] || '.')

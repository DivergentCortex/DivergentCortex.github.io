// Cortex Visage icon primitives. Returns ordinary DOM nodes; no framework required.
// Brand marks: Lobe Icons static SVG collection, original third-party marks.
// For production, copy installed @lobehub/icons-static-svg assets to /icons/providers/.
const BRAND_SLUG = Object.freeze({claude:'claude-color',codex:'codex',grok:'grok',gemini:'gemini-color',deepseek:'deepseek-color'});
const BRANDS = Object.keys(BRAND_SLUG);
const STATE = Object.freeze({working:'Working',reviewing:'Reviewing',idle:'Idle',stalled:'Stalled',attention:'Needs attention',queued:'Queued',starting:'Starting',offline:'Offline',paused:'Paused',completed:'Completed',rework:'Needs rework',blocked:'Blocked'});
const SVG_NS = 'http://www.w3.org/2000/svg';
const PATHS = {
  agent:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21v-2a8 8 0 0 1 16 0v2',
  task:'M8 4h11v16H5V7l3-3ZM8 4v4h-3M9 13l2 2 4-4',
  terminal:'M3 5h18v14H3zM7 9l3 3-3 3m6 0h4',
  moving:'M3 16h4l3-8 4 15 3-8h4',
  static:'M5 7h14M5 12h14M5 17h14',
  tokens:'M6 7h12M3 12h18M6 17h12M9 3v18m6-18v18',
  session:'M12 3a9 9 0 1 0 9 9M12 7v5l4 3',
  heartbeat:'M3 12h4l3-6 4 12 3-6h4',
  thread:'M4 5h16v12H9l-5 4V5zM8 9h8m-8 4h5',
  reviewer:'M4 6h16v12H4zM8 10h8M8 14h5M16 20l3 2 3-3',
  maestro:'M3 17l3-10 6 5 6-5 3 10-9 4z',
  builder:'M4 20l7-7m-2-5 5-5 6 6-5 5-6-6z',
  advisor:'M12 3l8 4v6c0 4-3 7-8 9-5-2-8-5-8-9V7zM9 12l2 2 4-4',
  blocker:'M12 3l10 18H2zM12 9v5m0 3v1',
  ownership:'M5 7h14l-3 5 3 5H5z',
  reassign:'M4 7h15l-3-3m3 3-3 3M20 17H5l3-3m-3 3 3 3',
  skill:'M4 6h16v12H4zM8 10l3 2-3 2m6 0h3',
  whisper:'M3 12c4-6 14-6 18 0-4 6-14 6-18 0zM10 12h4',
  evidence:'M5 4h14v16H5zM8 9h8M8 13h8M8 17h5',
  reviewAttempts:'M6 7a8 8 0 1 1-2 7M3 5v5h5',
  priority:'M12 3l9 18H3zM12 9v5m0 3v1',
  history:'M12 4a8 8 0 1 1-7 4M3 4v5h5M12 8v5l4 2',
  forYou:'M12 3l3 7 7 2-7 3-3 7-3-7-7-3 7-2z',
  queue:'M5 7h14M5 12h14M5 17h10',
  complete:'M4 12l5 5L20 6',
  noCapture:'M4 5l16 14M5 9v10h14M5 5h14v10',
  docs:'M6 3h10l4 4v14H6zM16 3v5h4M9 12h8M9 16h8',
  sync:'M4 8a8 8 0 0 1 14-3l3 3m0-4v4h-4M20 16a8 8 0 0 1-14 3l-3-3m0 4v-4h4'
};
const svgFromPath = path => {
  const svg = document.createElementNS(SVG_NS,'svg');
  svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('fill','none');
  svg.setAttribute('stroke','currentColor');svg.setAttribute('stroke-width','1.7');
  svg.setAttribute('stroke-linecap','round');svg.setAttribute('stroke-linejoin','round');
  const p = document.createElementNS(SVG_NS,'path');p.setAttribute('d',path);svg.append(p);return svg;
};
function root(type, title){const span=document.createElement('span');span.className=`vi vi--${type}`;span.title=title;span.setAttribute('role','img');span.setAttribute('aria-label',title);return span;}
export function utilityIcon(name,{label=name}={}){
  const node=root('utility',label);if(!PATHS[name])throw Error(`Unknown glyph: ${name}`);
  node.append(svgFromPath(PATHS[name]));return node;
}
export function providerIcon(name,{baseUrl='https://unpkg.com/@lobehub/icons-static-svg@latest/icons/'}={}){
  const normalized=String(name).toLowerCase().trim();if(!BRANDS.includes(normalized))throw Error(`Unknown provider: ${name}`);
  const node=root('provider',normalized==='codex'?'OpenAI Codex':normalized);
  const img=document.createElement('img');img.alt='';img.decoding='async';img.loading='eager';
  img.src=`${baseUrl}${BRAND_SLUG[normalized]}.svg`;
  node.append(img);return node;
}
export function statusIcon(name,{duration=null,label=null}={}){
  if(!STATE[name])throw Error(`Unknown state: ${name}`);
  const title=label||STATE[name];const node=root('status',duration===null?title:`${title}, ${duration}`);
  node.dataset.state=name;const img=document.createElement('img');img.src=`./status/${name}.svg`;img.alt='';
  // SVGs use their own internal CSS for motion and also work in <img> elements.
  node.append(img);
  if(duration!==null){const time=document.createElement('span');time.className='vi-time';time.textContent=String(duration);node.append(time);}
  return node;
}
export function formatDuration(totalSeconds){
  const seconds=Math.max(0,Math.floor(totalSeconds));
  if(seconds<60)return `${seconds}s`;
  if(seconds<3600)return `${Math.floor(seconds/60)}m`;
  const hours=Math.floor(seconds/3600),minutes=Math.floor(seconds%3600/60);
  return minutes?`${hours}h ${minutes}m`:`${hours}h`;
}
export const providerNames=BRANDS;
export const statusNames=Object.keys(STATE);
export const utilityNames=Object.keys(PATHS);

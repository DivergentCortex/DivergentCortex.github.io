// Static mockup shell: the same markup and classes as Foundation AppShell.tsx, so every mockup
// references one navigation. The site supplies its doors and pages (site-config attribute). Page content is
// slotted into <main>; global page controls go in slot="tray" at the
// right of the top bar. The sidebar holds the whole site's navigation (current area first, then Portal and every
// other area); the brand shows and hides it. The choice is remembered across pages.

class CortexAppShell extends HTMLElement {
  static get observedAttributes() { return ['current', 'page', 'site-config', 'siteconfig', 'root']; }
  constructor() { super(); this.attachShadow({ mode: 'open' }); }
  connectedCallback() { this.load(); }
  attributeChangedCallback() { if (this.isConnected) this.load(); }
  rootUrl() { return new URL(this.getAttribute('root') || './', document.baseURI); }
  coreUrl() {
    const root = this.rootUrl();
    return new URL((this.site?.foundation?.dir || '../foundation') + '/frontend/src/core/', new URL('web/', root));
  }
  logEvent(message, level, error) {
    if (!this.loggerLoad) {
      const logger = new URL('_modules/js/jslogger/browser.js', this.rootUrl());
      this.loggerLoad = import(logger.href).then(() => {
        globalThis.JsLogger.initBrowserLog({ endpoint: '/api/client-log', context: 'mockup.app-shell' });
        return globalThis.JsLogger;
      });
    }
    void this.loggerLoad.then((logger) => {
      if (!logger.log(message, level) && error) globalThis.reportError(error);
    }).catch((loggerError) => {
      if (error) globalThis.reportError(error);
      if (this.loggerFailureReported) return;
      this.loggerFailureReported = true;
      globalThis.reportError(loggerError);
    });
  }
  async load() {
    const cfgUrl = this.getAttribute('site-config') || this.getAttribute('siteconfig');
    if (this.loadedFrom === cfgUrl && this.site) { this.render(); return; }
    this.loadedFrom = cfgUrl;
    if (!cfgUrl) return;
    try {
      this.logEvent(`Reading site configuration ${cfgUrl}`, 'verbose');
      const res = await fetch(new URL(cfgUrl, document.baseURI));
      if (!res.ok) throw new Error(`Site configuration request failed: ${res.status}`);
      this.site = await res.json();
      this.logEvent(`Site configuration read ${cfgUrl}`, 'verbose');
    } catch (e) {
      this.logEvent(`Site configuration read failed ${cfgUrl}: ${String(e)}`, 'warning', e);
      this.site = { site: { name: 'Divergent Cortex' }, portal: { doors: [] }, pages: [] };
    }
    this.render();
  }
  render() {
    const root = this.rootUrl().href;
    const CORE = this.coreUrl().href;
    const HERE = CORE + 'layout/';
    const pageBase = /\/mockup\//.test(new URL(document.baseURI).pathname) ? new URL('../', document.baseURI).href : new URL('./', document.baseURI).href;
    const at = (p) => new URL(p, pageBase).href;
    const cur = this.getAttribute('current') || '';
    const page = this.getAttribute('page') || '';
    const doors = (this.site.portal && this.site.portal.doors) || [];
    const pages = (this.site.pages || []).filter((p) => p.door === cur);
    const door = doors.find((d) => d.id === cur);
    const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const link = (p, current) => `<a class="app-shell__link" href="${at(p.href || '#')}"${current ? ' aria-current="page"' : ''}>${esc(p.title)}</a>`;
    const homeDoor = doors.some((d) => d.id === this.site.home_door) ? this.site.home_door : null;
    const portal = `<a class="app-shell__link" href="${at(this.site.home || '../portal/')}">Portal</a>`;
    const others = doors.filter((d) => d.id !== cur).map((d) => {
      const ps = (this.site.pages || []).filter((p) => p.door === d.id);
      return `<div class="app-shell__group" data-light="${esc(d.light)}"><span class="app-shell__group-heading">${esc(d.display_name)}</span>${ps.map((p) => link(p, false)).join('')}${homeDoor === d.id ? portal : ''}</div>`;
    }).join('');
    this.shadowRoot.innerHTML = `
      <link rel="stylesheet" href="${CORE}theme/tokens.css">
      <link rel="stylesheet" href="${CORE}components/BrandMark.css">
      <link rel="stylesheet" href="${HERE}AppShell.css">
      <link rel="stylesheet" href="${HERE}Backdrop.css">
      <style>:host{display:block}</style>
      <link rel="stylesheet" href="${CORE}theme/base.css">
      <div class="app-shell" data-light="${door ? esc(door.light) : ''}">
        <a class="app-shell__skip" href="#workspace">Skip to workspace</a>
        <header class="app-shell__header">
          <button type="button" class="app-shell__brand" aria-expanded="true" aria-controls="site-nav" data-site-toggle="" title="Show or hide the site navigation"><span class="app-shell__mark"><img class="cortex-brand-mark" src="${root}brand-media/site/brand-mark.png" alt="" aria-hidden="true" draggable="false"></span>${esc(this.site.site.name)}<span class="app-shell__brand-caret" aria-hidden="true"></span></button>
          <nav class="app-shell__doors" aria-label="Projects">
            ${doors.map((d) => `<a class="app-shell__door" data-light="${esc(d.light)}" href="${at(d.href || '#')}"${d.id === cur ? ' aria-current="location"' : ''}><span class="app-shell__door-name">${esc(d.display_name)}</span></a>`).join('')}
          </nav>
          <div class="app-shell__tray"><slot name="tray"></slot></div>
        </header>
        <div class="app-shell__body">
          <nav class="app-shell__sidebar" id="site-nav" aria-label="Site navigation">
            <div class="app-shell__group" data-light="${door ? esc(door.light) : ''}">${door ? `<span class="app-shell__group-heading">${esc(door.display_name)}</span>` : ''}${pages.map((p) => link(p, p.id === page)).join('')}${door && !pages.length ? link({ href: door.href || '#', title: door.display_name }, true) : ''}${homeDoor === cur ? portal : ''}</div>
            <div class="app-shell__site">${homeDoor === null ? portal : ''}${others}</div>
          </nav>
          <main id="workspace" tabindex="-1" class="app-shell__main"><slot></slot></main>
        </div>
      </div>`;
    const nav = this.shadowRoot.getElementById('site-nav');
    const toggle = this.shadowRoot.querySelector('[data-site-toggle]');
    const KEY = 'cortex-shell.sidebar';
    const setOpen = (open) => {
      nav.hidden = !open;
      toggle.setAttribute('aria-expanded', String(open));
      const value = open ? 'shown' : 'hidden';
      try {
        this.logEvent(`Writing sidebar preference ${value}`, 'info');
        localStorage.setItem(KEY, value);
        this.logEvent(`Sidebar preference written ${value}`, 'success');
      } catch (e) { this.logEvent(`Sidebar preference write failed: ${String(e)}`, 'warning', e); }
    };
    let start = true;
    try {
      this.logEvent('Reading sidebar preference', 'verbose');
      start = localStorage.getItem(KEY) !== 'hidden';
      this.logEvent('Sidebar preference read', 'verbose');
    } catch (e) { this.logEvent(`Sidebar preference read failed: ${String(e)}`, 'warning', e); }
    nav.hidden = !start; toggle.setAttribute('aria-expanded', String(start));
    toggle.addEventListener('click', () => setOpen(nav.hidden));
  }
}
if (!customElements.get('cortex-app-shell')) customElements.define('cortex-app-shell', CortexAppShell);

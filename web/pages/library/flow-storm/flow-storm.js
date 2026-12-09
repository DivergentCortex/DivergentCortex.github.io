/*!
 * Flow Storm: config-driven engineering flowcharts.
 * Created and engineered by Curtis Leggett. MIT License.
 *
 * A chart is a JSON config: groups (panels), nodes, edges, scenarios.
 * The engine lays every group out on its own, places the groups on a grid,
 * routes every connector around the nodes, and draws the legend, the
 * details panel and the scenario player from the same config.
 * No build step and no dependencies. Load flow-storm-icons.js first for icons.
 */
(function (root) {
  "use strict";

  var SVGNS = "http://www.w3.org/2000/svg";
  // The changelog entry (docs/CHANGELOG.md) that last changed the engine.
  var VERSION = "2026.12.09.017";

  /* ------------------------------------------------------------------ vocabulary */

  var KINDS = {
    start: { shape: "pill", label: "Start" },
    end: { shape: "pill", label: "End state" },
    step: { shape: "rect", label: "Process step" },
    gate: { shape: "diamond", label: "Decision" },
    store: { shape: "store", label: "Record or store" },
    document: { shape: "doc", label: "Evidence or document" },
    fork: { shape: "bar", label: "Parallel split" },
    join: { shape: "bar", label: "Parallel join" },
    note: { shape: "note", label: "Note" }
  };

  var EDGE_KINDS = {
    flow: { label: "Primary flow" },
    yes: { label: "Condition met" },
    no: { label: "Condition not met" },
    parallel: { label: "Parallel branch" },
    rework: { label: "Rework or return", back: true },
    wait: { label: "Wait and re-check", back: true },
    evidence: { label: "Evidence movement", soft: true },
    telemetry: { label: "Telemetry or report", soft: true },
    reference: { label: "Reads or refers to", soft: true },
    handoff: { label: "Handoff of custody" },
    delivery: { label: "Delivery or state update" }
  };

  var TONES = ["threshold", "frost", "verdant", "sodium", "nebula", "ok", "warning", "critical", "steel"];

  var DEFAULT_TONE_FOR_KIND = { start: "frost", end: "ok", gate: "threshold", store: "verdant", document: "verdant", note: "steel" };

  var GROUP_LAYOUTS = ["TB", "LR", "grid"];

  var LH = { title: 18, sub: 15 };
  var DOCK_WIDTH = 340;
  // A chart too big to read whole on the page gets a narrower dock, so the chart keeps the width.
  var SCREEN_DOCK_WIDTH = 288;

  var METRICS = {
    groupPad: 22,
    groupTitle: 46,
    rankGap: 40,
    labelRankGap: 56,
    orderGap: 30,
    sideGap: 40,
    inflate: 12,
    canvasPad: 18,
    gridGap: 26,
    bendCost: 28,
    reuseCost: 2.5
  };

  /* ------------------------------------------------------------------ small helpers */

  function el(tag, attrs, parent) {
    var node = document.createElementNS(SVGNS, tag);
    if (attrs) for (var key in attrs) if (attrs[key] !== undefined && attrs[key] !== null) node.setAttribute(key, attrs[key]);
    if (parent) parent.appendChild(node);
    return node;
  }

  function h(tag, attrs, parent, text) {
    var node = document.createElement(tag);
    if (attrs) for (var key in attrs) {
      if (attrs[key] === undefined || attrs[key] === null || attrs[key] === false) continue;
      if (key === "className") node.className = attrs[key];
      else node.setAttribute(key, attrs[key] === true ? "" : attrs[key]);
    }
    if (text !== undefined) node.textContent = text;
    if (parent) parent.appendChild(node);
    return node;
  }

  function escapeHtml(text) {
    return String(text).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  /* Inline text: `code`, **strong**. Everything else is escaped. */
  /* A link target a config may use: http(s), mailto, a page-relative path or an in-page anchor.
     Anything else, such as a javascript: URL, is dropped. */
  function safeUrl(url) {
    url = String(url || "").trim();
    if (!url) return "";
    if (/^(https?:|mailto:)/i.test(url)) return url;
    if (/^[a-z][a-z0-9+.-]*:/i.test(url)) return "";
    return url;
  }
  /* Resolve a path in a config against the config file's own address. */
  function resolveUrl(url, base) {
    url = safeUrl(url);
    if (!url || !base || /^([a-z][a-z0-9+.-]*:|\/|#)/i.test(url)) return url;
    try { return new URL(url, new URL(base, root.location ? root.location.href : undefined)).href; } catch (err) { return url; }
  }

  /* Inline marks: `code`, **strong**, *emphasis*, [text](url) and [text](#node:id), which selects
     that step of the chart. */
  function inline(text, base) {
    return escapeHtml(text)
      .replace(/`([^`]+)`/g, "<code>$1</code>")
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/(^|[^*\w])\*([^*\s][^*]*)\*(?!\w)/g, "$1<em>$2</em>")
      .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, function (all, label, href) {
        href = href.replace(/&amp;/g, "&");
        var node = /^#node:(.+)$/.exec(href);
        if (node) return '<a href="#" class="fs-node-link" data-fs-node="' + escapeHtml(node[1]) + '">' + label + "</a>";
        var url = resolveUrl(href, base);
        if (!url) return label;
        var external = /^https?:/i.test(url) && !(root.location && url.indexOf(root.location.origin) === 0);
        return '<a href="' + escapeHtml(url) + '"' + (external ? ' target="_blank" rel="noopener noreferrer"' : "") + ">" + label + "</a>";
      });
  }

  /* Body text: paragraphs split on blank lines; "- " and "1. " lines become lists, "#" lines
     headings, and ``` fences code blocks. */
  function markdown(text, base) {
    if (Array.isArray(text)) text = text.join("\n");
    if (!text) return "";
    var out = [], para = [], list = null, fence = null;
    function flush() {
      if (para.length) { out.push("<p>" + inline(para.join(" "), base) + "</p>"); para = []; }
      if (list) { out.push("<" + list.tag + ">" + list.items.map(function (i) { return "<li>" + inline(i, base) + "</li>"; }).join("") + "</" + list.tag + ">"); list = null; }
    }
    String(text).split("\n").forEach(function (line) {
      if (fence) {
        if (/^\s*```/.test(line)) { out.push('<pre class="fs-code">' + escapeHtml(fence.join("\n")) + "</pre>"); fence = null; }
        else fence.push(line);
        return;
      }
      var m;
      if (/^\s*```/.test(line)) { flush(); fence = []; return; }
      if (!line.trim()) { flush(); return; }
      if ((m = /^\s*(#{1,3})\s+(.*)$/.exec(line))) { flush(); out.push('<h4 class="fs-md-h' + m[1].length + '">' + inline(m[2], base) + "</h4>"); return; }
      if ((m = /^\s*(-|\*|\d+\.)\s+(.*)$/.exec(line))) {
        var tag = /\d/.test(m[1]) ? "ol" : "ul";
        if (para.length || (list && list.tag !== tag)) flush();
        if (!list) list = { tag: tag, items: [] };
        list.items.push(m[2]);
        return;
      }
      if (list && /^\s{2,}\S/.test(line)) { list.items[list.items.length - 1] += " " + line.trim(); return; }
      if (list) flush();
      para.push(line.trim());
    });
    if (fence) out.push('<pre class="fs-code">' + escapeHtml(fence.join("\n")) + "</pre>");
    flush();
    return out.join("");
  }

  /* ------------------------------------------------------------------ static reference */

  /* The whole config as plain semantic HTML: the overview, each domain with its introduction,
     each group and each step with its full detail, the scenarios and the legend. No scripts and no
     inline styles, and no DOM: it runs in Node for a page's crawlable copy and in the browser for a
     folded reference beside the chart. Links that select a step in the chart become links to that
     step's entry here, so the text reads on its own. */
  function reference(config, options) {
    options = options || {};
    config = config || {};
    var base = options.base, prefix = options.idPrefix || "fs";
    var intro = options.intro !== false;
    var top = Math.max(1, Math.min(6, options.headingLevel || 2)), level0 = intro ? top + 1 : top;
    var nodes = config.nodes || [], groups = config.groups || [], domains = config.domains || {};
    var nodeById = {};
    nodes.forEach(function (n) { if (n && n.id) nodeById[n.id] = n; });
    function bar(n) { return n && KINDS[n.kind] && KINDS[n.kind].shape === "bar"; }
    function anchor(kind, id) { return prefix + "-" + (kind ? kind + "-" : "") + id; }
    function head(level, text, id) {
      var n = Math.min(6, level);
      return "<h" + n + (id ? ' id="' + escapeHtml(id) + '"' : "") + ">" + ln(text) + "</h" + n + ">";
    }
    function nodeLinks(html) {
      return html.replace(/<a href="#" class="fs-node-link" data-fs-node="([^"]*)">/g, function (all, id) {
        return '<a href="#' + escapeHtml(anchor("", id.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">"))) + '">';
      });
    }
    function md(text) { return nodeLinks(markdown(text, base)); }
    function ln(text) { return nodeLinks(inline(String(text == null ? "" : text), base)); }
    function nodeLink(id, label) {
      var n = nodeById[id];
      return n ? '<a href="#' + escapeHtml(anchor("", id)) + '">' + escapeHtml(label || n.label || id) + "</a>" : escapeHtml(label || id);
    }
    function href(url) { return resolveUrl(url, base); }

    /* A domain introduction's text, so a step section that repeats it word for word is not
       printed twice: the reader finds it once, with its domain. */
    var shared = {};
    function collect(c) {
      if (!c) return;
      if (c.body) shared[[].concat(c.body).join("\n")] = true;
      (c.list || []).forEach(function (item) { shared[String(item)] = true; });
      (c.sections || []).forEach(collect);
    }
    Object.keys(domains).forEach(function (d) { collect(domains[d] && domains[d].detail); });
    function repeated(sec) {
      if (sec.fields || sec.table || sec.code || (sec.media && sec.media.length) || (sec.sections && sec.sections.length)) return false;
      var texts = (sec.body ? [[].concat(sec.body).join("\n")] : []).concat((sec.list || []).map(String));
      return texts.length > 0 && texts.every(function (t) { return shared[t]; });
    }

    function content(c, level, skipRepeats) {
      var out = "";
      if (!c) return out;
      if (c.body) out += md(c.body);
      if (c.list && c.list.length) {
        var tag = c.ordered ? "ol" : "ul";
        out += "<" + tag + ">" + c.list.map(function (item) { return "<li>" + ln(item) + "</li>"; }).join("") + "</" + tag + ">";
      }
      if (c.fields && c.fields.length) {
        out += "<dl>" + c.fields.map(function (f) {
          var p = Array.isArray(f) ? { label: f[0], value: f[1] } : f;
          return "<dt>" + escapeHtml(p.label) + "</dt><dd>" + ln(p.value) + "</dd>";
        }).join("") + "</dl>";
      }
      if (c.table && c.table.rows && c.table.rows.length) {
        out += "<table>" + (c.table.caption ? "<caption>" + ln(c.table.caption) + "</caption>" : "");
        if (c.table.headers && c.table.headers.length) out += "<thead><tr>" + c.table.headers.map(function (x) { return '<th scope="col">' + ln(x) + "</th>"; }).join("") + "</tr></thead>";
        out += "<tbody>" + c.table.rows.map(function (row) {
          return "<tr>" + [].concat(row).map(function (x) { return "<td>" + ln(x) + "</td>"; }).join("") + "</tr>";
        }).join("") + "</tbody></table>";
      }
      if (c.code) out += "<pre><code" + (c.language ? ' class="language-' + escapeHtml(c.language) + '"' : "") + ">" + escapeHtml([].concat(c.code).join("\n")) + "</code></pre>";
      (c.media || []).forEach(function (m) {
        var src = href(m.src);
        if (!src) return;
        var video = (m.type || (/\.(mp4|webm|ogv|mov)(\?|#|$)/i.test(src) ? "video" : "image")) === "video";
        var size = m.width && m.height ? ' width="' + escapeHtml(m.width) + '" height="' + escapeHtml(m.height) + '"' : "";
        out += "<figure>" + (video
          ? '<video src="' + escapeHtml(src) + '" controls preload="none"' + (m.poster && href(m.poster) ? ' poster="' + escapeHtml(href(m.poster)) + '"' : "") + (m.alt ? ' aria-label="' + escapeHtml(m.alt) + '"' : "") + size + "></video>"
          : '<img src="' + escapeHtml(src) + '" alt="' + escapeHtml(m.alt || "") + '" loading="lazy"' + size + ">")
          + (m.caption ? "<figcaption>" + ln(m.caption) + "</figcaption>" : "") + "</figure>";
      });
      (c.sections || []).forEach(function (sec) {
        if (skipRepeats && repeated(sec)) return;
        out += "<section>" + (sec.title ? head(level, sec.title) : "") + content(sec, level + 1) + "</section>";
      });
      if (c.related && c.related.length) {
        out += "<p>See also: " + c.related.map(function (r) {
          return typeof r === "string" ? nodeLink(r) : nodeLink(r.node) + (r.label ? " (" + escapeHtml(r.label) + ")" : "");
        }).join(", ") + ".</p>";
      }
      if (c.workflows && c.workflows.length) {
        out += "<p>Other workflows:</p><ul>" + c.workflows.map(function (w) {
          var url = href(w.href || "");
          var label = escapeHtml(w.label || w.config || w.href || "");
          return "<li>" + (url ? '<a href="' + escapeHtml(url) + '">' + label + "</a>" : label) + "</li>";
        }).join("") + "</ul>";
      }
      if (c.links && c.links.length) {
        out += "<ul>" + c.links.map(function (l) {
          var url = href(l.href);
          var label = (l.kind ? escapeHtml(l.kind) + ": " : "") + escapeHtml(l.label || l.href || "");
          return "<li>" + (url ? '<a href="' + escapeHtml(url) + '">' + label + "</a>" : label) + "</li>";
        }).join("") + "</ul>";
      }
      if (c.source) out += "<p>Source: " + ln(c.source) + "</p>";
      return out;
    }

    /* Where a step goes next, looking through parallel splits and joins to the steps beyond. */
    var outs = {};
    (config.edges || []).forEach(function (e) { (outs[e.from] = outs[e.from] || []).push(e); });
    function next(id) {
      var seen = {}, found = [];
      (function walk(from, via) {
        (outs[from] || []).forEach(function (e) {
          var to = nodeById[e.to];
          if (bar(to)) { if (!seen[e.to]) { seen[e.to] = true; walk(e.to, e); } }
          else found.push({ to: e.to, edge: via || e });
        });
      })(id, null);
      return found;
    }
    function step(n, level) {
      var d = n.detail || {};
      var out = '<article id="' + escapeHtml(anchor("", n.id)) + '">' + head(level, d.title || n.label || n.id);
      // The kind, the card's subtitle and the panel's meta line, each fact once.
      var meta = [];
      [d.kind || (KINDS[n.kind] && KINDS[n.kind].label), n.sub, d.meta].forEach(function (v) {
        String(v || "").split(" · ").forEach(function (part) { part = part.trim(); if (part && meta.indexOf(part) < 0) meta.push(part); });
      });
      if (meta.length) out += "<p><em>" + ln(meta.join(" · ")) + "</em></p>";
      out += content(d, level + 1, true);
      var to = next(n.id);
      if (to.length) {
        out += "<p>Leads to: " + to.map(function (t) {
          return nodeLink(t.to) + (t.edge.label ? " (" + escapeHtml(t.edge.label) + ")" : "");
        }).join(", ") + ".</p>";
      }
      return out + "</article>";
    }
    function groupDomain(g) { return groupDomainId(config, g); }
    function group(g, level) {
      var members = nodes.filter(function (n) { return n.group === g.id && !bar(n); });
      if (!members.length) return "";
      return '<section id="' + escapeHtml(anchor("group", g.id)) + '">' + head(level, g.label || g.id)
        + members.map(function (n) { return step(n, level + 1); }).join("") + "</section>";
    }

    var html = "";
    if (intro) {
      if (config.title) html += head(top, config.title);
      if (config.lead) html += md(config.lead);
    }
    if (config.overview) {
      var ov = config.overview;
      html += '<section id="' + escapeHtml(anchor("", "overview")) + '">' + head(level0, ov.title || "Overview")
        + (ov.meta ? "<p><em>" + escapeHtml(ov.meta) + "</em></p>" : "") + content(ov, level0 + 1) + "</section>";
    }
    var domainIds = Object.keys(domains);
    var placed = {};
    domainIds.forEach(function (id) {
      var dm = domains[id] || {}, dd = dm.detail;
      var mine = groups.filter(function (g) { return groupDomain(g) === id; });
      mine.forEach(function (g) { placed[g.id] = true; });
      html += '<section id="' + escapeHtml(anchor("domain", id)) + '">' + head(level0, dm.label || id)
        + (dm.description ? "<p>" + escapeHtml(dm.description) + "</p>" : "")
        + (dd ? (dd.meta ? "<p><em>" + escapeHtml(dd.meta) + "</em></p>" : "") + content(dd, level0 + 1) : "")
        + mine.map(function (g) { return group(g, level0 + 1); }).join("") + "</section>";
    });
    var rest = groups.filter(function (g) { return !placed[g.id]; });
    var loose = nodes.filter(function (n) { return !bar(n) && !groups.some(function (g) { return g.id === n.group; }); });
    if (rest.length || loose.length) {
      var lv = domainIds.length ? level0 + 1 : level0;
      var body = rest.map(function (g) { return group(g, lv); }).join("") + loose.map(function (n) { return step(n, lv); }).join("");
      html += domainIds.length ? "<section>" + head(level0, "Other steps") + body + "</section>" : body;
    }
    if (config.scenarios && config.scenarios.length) {
      html += '<section id="' + escapeHtml(anchor("", "scenarios")) + '">' + head(level0, "Scenarios");
      config.scenarios.forEach(function (s) {
        html += "<section>" + head(level0 + 1, s.label || "Scenario")
          + (s.description ? "<p>" + escapeHtml(s.description) + "</p>" : "")
          + (s.narrative ? md(s.narrative) : "")
          + "<ol>" + (s.steps || []).map(function (st) {
            var id = typeof st === "string" ? st : st.node;
            var cap = typeof st === "string" ? "" : st.caption || "";
            return "<li>" + nodeLink(id) + (cap ? ": " + ln(cap) : "") + "</li>";
          }).join("") + "</ol></section>";
      });
      html += "</section>";
    }
    if (config.legend !== false) {
      var lg = config.legend || {}, labels = lg.labels || {};
      var kinds = Object.keys(KINDS).filter(function (k) { return nodes.some(function (n) { return n.kind === k; }); });
      var edgeKinds = Object.keys(EDGE_KINDS).filter(function (k) { return (config.edges || []).some(function (e) { return (e.kind || "flow") === k; }); });
      var rows = function (title, items) {
        return items.length ? "<dt>" + escapeHtml(title) + "</dt>" + items.map(function (i) { return "<dd>" + i + "</dd>"; }).join("") : "";
      };
      var dl = rows(lg.shapesTitle || "Shapes", kinds.map(function (k) { return escapeHtml(labels[k] || KINDS[k].label); }))
        + rows(lg.edgesTitle || "Connectors", edgeKinds.map(function (k) { return escapeHtml(labels[k] || EDGE_KINDS[k].label); }))
        + rows(lg.domainsTitle || "Domains", domainIds.map(function (d) {
          var dm = domains[d] || {};
          return '<a href="#' + escapeHtml(anchor("domain", d)) + '">' + escapeHtml(dm.label || d) + "</a>" + (dm.description ? ": " + escapeHtml(dm.description) : "");
        }));
      if (dl) html += '<section id="' + escapeHtml(anchor("", "legend")) + '">' + head(level0, "Legend") + "<dl>" + dl + "</dl></section>";
    }
    return html;
  }

  var measureCtx = null;
  function measure(text, font) {
    if (!measureCtx) measureCtx = document.createElement("canvas").getContext("2d");
    measureCtx.font = font;
    return measureCtx.measureText(text).width;
  }

  function wrap(text, font, maxWidth) {
    if (!text) return [];
    var out = [];
    String(text).split("\n").forEach(function (raw) {
      var words = raw.split(/\s+/).filter(Boolean);
      var line = "";
      words.forEach(function (word) {
        var test = line ? line + " " + word : word;
        if (line && measure(test, font) > maxWidth) { out.push(line); line = word; }
        else line = test;
      });
      if (line) out.push(line);
    });
    return out;
  }

  function widest(lines, font) {
    return lines.reduce(function (m, l) { return Math.max(m, measure(l, font)); }, 0);
  }

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  /* The chart's height in screen view: one screen less the controls above it. */
  // Scale at which node labels read comfortably; a chart smaller than this on screen opens here.
  function readScale(cfg) { return cfg.readScale || 0.8; }
  function screenHeight() { return clamp((root.innerHeight || 900) - 130, 520, 1100); }

  function prefersReducedMotion() {
    return root.matchMedia && root.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  /* ------------------------------------------------------------------ config validation */

  function validate(config) {
    var errors = [];
    var warnings = [];
    if (!config || typeof config !== "object" || Array.isArray(config)) {
      return { errors: ["The config must be a JSON object."], warnings: warnings };
    }
    if (!Array.isArray(config.nodes) || !config.nodes.length) errors.push("`nodes` must be a list with at least one node.");
    var groupIds = {};
    (config.groups || []).forEach(function (g, i) {
      if (!g || !g.id) { errors.push("Group " + (i + 1) + " has no `id`."); return; }
      if (groupIds[g.id]) errors.push("Group id `" + g.id + "` is used twice.");
      groupIds[g.id] = true;
      if (g.layout && GROUP_LAYOUTS.indexOf(g.layout) < 0) errors.push("Group `" + g.id + "` has layout `" + g.layout + "`; use TB, LR or grid.");
      if (g.tone && TONES.indexOf(g.tone) < 0 && !(config.domains && config.domains[g.tone])) warnings.push("Group `" + g.id + "` has unknown tone `" + g.tone + "`.");
      if (g.domain && !(config.domains && config.domains[g.domain])) warnings.push("Group `" + g.id + "` names domain `" + g.domain + "`, which `domains` does not define.");
    });
    var nodeIds = {};
    (config.nodes || []).forEach(function (n, i) {
      if (!n || !n.id) { errors.push("Node " + (i + 1) + " has no `id`."); return; }
      if (nodeIds[n.id]) errors.push("Node id `" + n.id + "` is used twice.");
      nodeIds[n.id] = true;
      if (!n.label && n.kind !== "fork" && n.kind !== "join") warnings.push("Node `" + n.id + "` has no `label`.");
      if (n.kind && !KINDS[n.kind]) errors.push("Node `" + n.id + "` has kind `" + n.kind + "`; use one of " + Object.keys(KINDS).join(", ") + ".");
      if (n.group && !groupIds[n.group]) errors.push("Node `" + n.id + "` is in group `" + n.group + "`, which `groups` does not define.");
      if (n.tone && TONES.indexOf(n.tone) < 0) warnings.push("Node `" + n.id + "` has unknown tone `" + n.tone + "`.");
      if (n.domain && !(config.domains && config.domains[n.domain])) warnings.push("Node `" + n.id + "` names domain `" + n.domain + "`, which `domains` does not define.");
      if (n.icon && root.FlowStormIcons && !root.FlowStormIcons[n.icon]) warnings.push("Node `" + n.id + "` names icon `" + n.icon + "`, which is not in the icon set.");
    });
    (config.edges || []).forEach(function (e, i) {
      var name = "Edge " + (i + 1) + (e && e.from ? " (" + e.from + " to " + e.to + ")" : "");
      if (!e || !e.from || !e.to) { errors.push(name + " needs `from` and `to`."); return; }
      if (!nodeIds[e.from]) errors.push(name + ": node `" + e.from + "` does not exist.");
      if (!nodeIds[e.to]) errors.push(name + ": node `" + e.to + "` does not exist.");
      if (e.kind && !EDGE_KINDS[e.kind]) errors.push(name + " has kind `" + e.kind + "`; use one of " + Object.keys(EDGE_KINDS).join(", ") + ".");
      ["fromSide", "toSide"].forEach(function (k) {
        if (e[k] && ["top", "bottom", "left", "right"].indexOf(e[k]) < 0) errors.push(name + ": `" + k + "` must be top, bottom, left or right.");
      });
    });
    (config.scenarios || []).forEach(function (s, i) {
      if (!s || !Array.isArray(s.steps)) { errors.push("Scenario " + (i + 1) + " needs a `steps` list."); return; }
      s.steps.forEach(function (step, j) {
        var id = typeof step === "string" ? step : step && step.node;
        if (!nodeIds[id]) errors.push("Scenario `" + (s.label || i + 1) + "` step " + (j + 1) + " names node `" + id + "`, which does not exist.");
      });
    });
    // Every detail the panel can show: a step's, a domain's introduction and the overview.
    function checkDetail(d, who) {
      if (d == null) return;
      if (typeof d !== "object" || Array.isArray(d)) { errors.push(who + " has a `detail` that is not an object."); return; }
      (d.related || []).forEach(function (r) {
        var id = typeof r === "string" ? r : r && r.node;
        if (!nodeIds[id]) warnings.push(who + " lists related node `" + id + "`, which does not exist.");
      });
      (d.workflows || []).forEach(function (w) { if (!w || (!w.config && !w.href)) warnings.push(who + " has a workflow link with no `config` or `href`."); });
      [d].concat(d.sections || []).forEach(function (c) {
        (c && c.media || []).forEach(function (m) { if (m && m.type === "image" && !m.alt) warnings.push(who + " has a picture with no `alt` text."); });
      });
    }
    (config.nodes || []).forEach(function (n) { if (n) checkDetail(n.detail, "Node `" + n.id + "`"); });
    Object.keys(config.domains || {}).forEach(function (id) { checkDetail(config.domains[id] && config.domains[id].detail, "Domain `" + id + "`"); });
    if (config.overview != null) {
      if (typeof config.overview !== "object" || Array.isArray(config.overview)) errors.push("`overview` must be an object with the same fields as a step's `detail`.");
      else checkDetail(config.overview, "The overview");
    }
    var pres = config.presentation;
    if (pres && pres.panel && ["dock", "below", "overlay"].indexOf(pres.panel) < 0) warnings.push("`presentation.panel` must be dock, below or overlay.");
    if (pres && pres.density && !DENSITY[pres.density]) warnings.push("`presentation.density` must be compact, comfortable or spacious.");
    var pz = pres && pres.zoom;
    if (pz && ["read", "min", "max", "tiles", "detail"].some(function (k) { return pz[k] != null && typeof pz[k] !== "number"; })) warnings.push("`presentation.zoom` values must be numbers.");
    if (pz && typeof pz.tiles === "number" && typeof pz.detail === "number" && pz.detail < pz.tiles) warnings.push("`presentation.zoom.detail` should not be below `presentation.zoom.tiles`.");
    return { errors: errors, warnings: warnings };
  }

  /* ------------------------------------------------------------------ model */

  function buildModel(config, fonts) {
    var model = { config: config, groups: [], groupById: {}, nodes: [], nodeById: {}, edges: [] };
    var groups = (config.groups || []).slice();
    var needsRoot = config.nodes.some(function (n) { return !n.group; });
    if (needsRoot) groups.push({ id: "__root", frame: false });
    groups.forEach(function (g, index) {
      var group = {
        id: g.id, index: index, cfg: g, label: g.label || "", icon: g.icon,
        layout: g.layout || (config.direction === "LR" ? "LR" : "TB"),
        tone: resolveTone(config, g.tone, g.domain, "threshold"),
        frame: g.frame !== false, nodes: [], area: normalizeArea(g.area)
      };
      model.groups.push(group);
      model.groupById[group.id] = group;
    });
    config.nodes.forEach(function (n, index) {
      var kind = KINDS[n.kind] ? n.kind : "step";
      var group = model.groupById[n.group || "__root"];
      var node = {
        id: n.id, index: index, cfg: n, kind: kind, shape: KINDS[kind].shape,
        label: n.label || "", sub: n.sub || "", icon: n.icon, group: group,
        tone: resolveTone(config, n.tone, n.domain, n.domain ? null : (DEFAULT_TONE_FOR_KIND[kind] || null)) || group.tone || "frost",
        ins: [], outs: []
      };
      model.nodes.push(node);
      model.nodeById[node.id] = node;
      group.nodes.push(node);
    });
    (config.edges || []).forEach(function (e, index) {
      var kind = EDGE_KINDS[e.kind] ? e.kind : "flow";
      var edge = {
        id: e.id || ("e" + index), index: index, cfg: e, kind: kind,
        from: model.nodeById[e.from], to: model.nodeById[e.to], label: e.label || "",
        soft: !!EDGE_KINDS[kind].soft, back: e.back === true || !!EDGE_KINDS[kind].back,
        tone: e.tone && TONES.indexOf(e.tone) >= 0 ? e.tone : null
      };
      if (e.back === false) edge.back = false;
      edge.internal = edge.from.group === edge.to.group;
      model.edges.push(edge);
      edge.from.outs.push(edge);
      edge.to.ins.push(edge);
    });
    model.fonts = fonts;
    return model;
  }

  /* The domain a group belongs to: its own `domain`, or a tone that names a domain. */
  function groupDomainId(config, g) {
    var domains = config.domains || {};
    if (g && g.domain && domains[g.domain]) return g.domain;
    if (g && g.tone && domains[g.tone]) return g.tone;
    return null;
  }

  function resolveTone(config, tone, domain, fallback) {
    if (tone && TONES.indexOf(tone) >= 0) return tone;
    var d = domain && config.domains && config.domains[domain];
    if (d && TONES.indexOf(d.tone) >= 0) return d.tone;
    if (tone && config.domains && config.domains[tone] && TONES.indexOf(config.domains[tone].tone) >= 0) return config.domains[tone].tone;
    return fallback;
  }

  function normalizeArea(area) {
    if (!area) return null;
    if (Array.isArray(area)) area = { col: area[0], row: area[1], colSpan: area[2], rowSpan: area[3] };
    return { col: Math.max(1, area.col | 0 || 1), row: Math.max(1, area.row | 0 || 1), colSpan: Math.max(1, area.colSpan | 0 || 1), rowSpan: Math.max(1, area.rowSpan | 0 || 1) };
  }

  /* ------------------------------------------------------------------ node sizes */

  function sizeNodes(model) {
    var f = model.fonts;
    model.groups.forEach(function (group) {
      var maxText = group.cfg.nodeWidth || model.config.nodeWidth || 216;
      group.nodes.forEach(function (n) {
        var iconW = n.icon && root.FlowStormIcons && root.FlowStormIcons[n.icon] ? 28 : 0;
        if (n.shape === "bar") { n.w = 60; n.h = 6; return; }
        if (n.shape === "diamond") {
          n.titleLines = wrap(n.label, f.title, n.cfg.width ? n.cfg.width * 0.62 : 132);
          var tw = widest(n.titleLines, f.title);
          n.w = n.cfg.width || Math.max(tw * 1.6 + 44, 110);
          n.h = Math.max(n.titleLines.length * LH.title + 40, n.w * 0.52);
          n.subLines = [];
          return;
        }
        if (n.shape === "note") {
          var nw = n.cfg.width || 224;
          n.titleLines = wrap(n.label, f.title, nw - 24 - iconW);
          n.subLines = wrap(n.sub, f.sub, nw - 24 - iconW);
          n.w = nw;
          n.h = 20 + n.titleLines.length * LH.title + (n.subLines.length ? 4 + n.subLines.length * LH.sub : 0);
          return;
        }
        var padX = n.shape === "pill" ? 22 : 17;
        var limit = (n.cfg.width || maxText) - padX * 2 - iconW;
        n.titleLines = wrap(n.label, f.title, limit);
        n.subLines = wrap(n.sub, f.sub, limit);
        var content = Math.max(widest(n.titleLines, f.title), widest(n.subLines, f.sub));
        n.w = n.cfg.width || Math.max(content + padX * 2 + iconW, n.shape === "pill" ? 136 : 150);
        n.h = 22 + n.titleLines.length * LH.title + (n.subLines.length ? 3 + n.subLines.length * LH.sub : 0);
        if (n.shape === "pill") n.h = Math.max(n.h, 40);
        if (n.shape === "doc") n.h += 6;
      });
      if (group.cfg.uniform !== false && group.layout !== "LR") {
        var uniform = group.nodes.filter(function (n) { return (n.shape === "rect" || n.shape === "store" || n.shape === "pill") && !n.cfg.width; });
        var w = uniform.reduce(function (m, n) { return Math.max(m, n.w); }, 0);
        uniform.forEach(function (n) { n.w = n.shape === "pill" ? Math.max(n.w, Math.min(w, n.w + 40)) : w; });
      }
    });
  }

  /* ------------------------------------------------------------------ group layout */

  function layoutGroup(group, model) {
    var nodes = group.nodes;
    var LR = group.layout === "LR";
    var mainSize = function (n) { return LR ? n.w : n.h; };
    var crossSize = function (n) { return LR ? n.h : n.w; };
    var inGroup = {};
    nodes.forEach(function (n) { inGroup[n.id] = true; n.rank = 0; n.side = null; });

    var internal = model.edges.filter(function (e) { return e.internal && e.from.group === group && e.from !== e.to; });
    var flowEdges = internal.filter(function (e) { return !e.soft; });

    if (group.layout === "grid" || !flowEdges.length) return layoutStack(group, LR);

    // Side nodes: attached to the flow only through soft edges.
    nodes.forEach(function (n) {
      var hard = flowEdges.some(function (e) { return e.from === n || e.to === n; });
      if (hard) return;
      var anchorId = n.cfg.near;
      if (!anchorId) {
        var soft = internal.filter(function (e) { return e.soft && (e.from === n || e.to === n); })[0];
        if (soft) anchorId = soft.from === n ? soft.to.id : soft.from.id;
      }
      n.side = anchorId && inGroup[anchorId] ? model.nodeById[anchorId] : "free";
    });

    // Back edges: declared ones, then any cycle found by depth-first search.
    flowEdges.forEach(function (e) { e.isBack = e.back; });
    var state = {};
    function dfs(n) {
      state[n.id] = 1;
      flowEdges.forEach(function (e) {
        if (e.from !== n || e.isBack) return;
        if (state[e.to.id] === 1) e.isBack = true;
        else if (!state[e.to.id]) dfs(e.to);
      });
      state[n.id] = 2;
    }
    var flowNodes = nodes.filter(function (n) { return !n.side; });
    flowNodes.filter(function (n) { return !flowEdges.some(function (e) { return e.to === n && !e.isBack; }); }).forEach(function (n) { if (!state[n.id]) dfs(n); });
    flowNodes.forEach(function (n) { if (!state[n.id]) dfs(n); });
    var forward = flowEdges.filter(function (e) { return !e.isBack; });

    // Ranks: longest path from the roots.
    var indeg = {};
    flowNodes.forEach(function (n) { indeg[n.id] = 0; n.rank = n.cfg.rank | 0; });
    forward.forEach(function (e) { indeg[e.to.id]++; });
    var queue = flowNodes.filter(function (n) { return !indeg[n.id]; });
    while (queue.length) {
      var cur = queue.shift();
      forward.forEach(function (e) {
        if (e.from !== cur) return;
        e.to.rank = Math.max(e.to.rank, cur.rank + 1, e.to.cfg.rank | 0);
        if (--indeg[e.to.id] === 0) queue.push(e.to);
      });
    }
    var maxRank = flowNodes.reduce(function (m, n) { return Math.max(m, n.rank); }, 0);
    nodes.forEach(function (n) {
      if (n.side === "free") n.rank = ++maxRank;
      else if (n.side) n.rank = n.side.rank;
    });

    var ranks = [];
    nodes.forEach(function (n) { (ranks[n.rank] = ranks[n.rank] || []).push(n); });
    ranks = ranks.map(function (r) { return r || []; });

    // Order inside ranks: barycenter sweeps over forward edges.
    var pos = {};
    function index() { ranks.forEach(function (r) { r.forEach(function (n, i) { pos[n.id] = i; }); }); }
    index();
    function sweep(down) {
      var order = down ? ranks.map(function (_, i) { return i; }) : ranks.map(function (_, i) { return ranks.length - 1 - i; });
      order.forEach(function (ri) {
        var r = ranks[ri];
        var bary = {};
        r.forEach(function (n) {
          var nb = forward.filter(function (e) { return down ? e.to === n : e.from === n; }).map(function (e) { return down ? e.from : e.to; });
          bary[n.id] = nb.length ? nb.reduce(function (s, m) { return s + pos[m.id]; }, 0) / nb.length : pos[n.id];
        });
        r.sort(function (a, b) { return bary[a.id] - bary[b.id] || pos[a.id] - pos[b.id]; });
        r.forEach(function (n, i) { pos[n.id] = i; });
      });
    }
    for (var s = 0; s < 3; s++) { sweep(true); sweep(false); }

    // Cross coordinates, rank by rank.
    var gap = group.cfg.gap || METRICS.orderGap;
    var pinned = {};
    ranks.forEach(function (r, ri) {
      var desired = {};
      r.forEach(function (n) {
        if (n.side) return;
        var preds = forward.filter(function (e) { return e.to === n; });
        if (!preds.length) { desired[n.id] = null; return; }
        var sum = 0;
        preds.forEach(function (e) { sum += childOffset(e, forward, crossSize, gap); });
        desired[n.id] = sum / preds.length;
        if (preds.length === 1 && Math.abs(desired[n.id] - preds[0].from.cross) < 0.5) pinned[n.id] = true;
      });
      // Roots without a parent spread in order around zero.
      var roots = r.filter(function (n) { return !n.side && desired[n.id] === null; });
      if (roots.length) {
        var total = roots.reduce(function (t, n) { return t + crossSize(n); }, 0) + gap * (roots.length - 1);
        var at = -total / 2;
        roots.forEach(function (n) { desired[n.id] = at + crossSize(n) / 2; at += crossSize(n) + gap; });
      }
      r.forEach(function (n) {
        if (!n.side || n.side === "free") return;
        var a = n.side;
        var dir = n.cfg.side === "left" || n.cfg.side === "top" ? -1 : 1;
        var base = desired[a.id] !== undefined ? desired[a.id] : a.cross;
        desired[n.id] = base + dir * (crossSize(a) / 2 + METRICS.sideGap + crossSize(n) / 2);
      });
      r.forEach(function (n) { if (n.side === "free") desired[n.id] = 0; });
      if (r.length) resolveOverlap(r, desired, crossSize, gap, pinned);
    });

    // Parallel bars span what they split or join.
    nodes.forEach(function (n) {
      if (n.shape !== "bar") return;
      var linked = (n.kind === "fork" ? forward.filter(function (e) { return e.from === n; }).map(function (e) { return e.to; })
        : forward.filter(function (e) { return e.to === n; }).map(function (e) { return e.from; }));
      if (!linked.length) return;
      var lo = Math.min.apply(null, linked.map(function (m) { return m.cross; }));
      var hi = Math.max.apply(null, linked.map(function (m) { return m.cross; }));
      var len = Math.max(hi - lo + 36, 48);
      if (LR) n.h = len; else n.w = len;
      n.cross = (lo + hi) / 2;
    });

    // Main coordinates: stack the ranks.
    var labelled = {};
    flowEdges.forEach(function (e) { if (e.label && !e.isBack) labelled[e.from.rank] = true; });
    var at2 = 0;
    ranks.forEach(function (r, ri) {
      var size = r.reduce(function (m, n) { return Math.max(m, mainSize(n)); }, 0);
      r.forEach(function (n) { n.main = at2 + size / 2; });
      at2 += size + (labelled[ri] ? METRICS.labelRankGap : (group.cfg.rankGap || METRICS.rankGap));
    });

    var spineNode = flowNodes.filter(function (n) { return n.rank === 0; })[0];
    finishGroup(group, LR, group.cfg.align === "box" || !spineNode ? null : spineNode.cross);
  }

  /* Where a child wants to sit across the flow, relative to its parent. */
  function childOffset(edge, forward, crossSize, gap) {
    var p = edge.from;
    var kids = forward.filter(function (e) { return e.from === p && !e.to.side; });
    if (kids.length <= 1) return p.cross;
    var spread = p.kind === "fork" || kids.every(function (e) { return e.kind === "parallel"; });
    if (spread) {
      var total = kids.reduce(function (t, e) { return t + crossSize(e.to); }, 0) + gap * (kids.length - 1);
      var at = p.cross - total / 2;
      for (var i = 0; i < kids.length; i++) {
        if (kids[i] === edge) return at + crossSize(edge.to) / 2;
        at += crossSize(kids[i].to) + gap;
      }
    }
    var primary = kids.filter(function (e) { return !e.cfg.side && (e.kind === "yes" || e.kind === "flow" || e.kind === "delivery"); })[0] ||
      kids.filter(function (e) { return !e.cfg.side; })[0] || kids[0];
    if (edge === primary) return p.cross;
    var others = kids.filter(function (e) { return e !== primary; });
    var n = others.indexOf(edge);
    var dir = edge.cfg.side === "left" || edge.cfg.side === "top" ? -1 : edge.cfg.side ? 1 : (n % 2 === 0 ? 1 : -1);
    var step = Math.floor(n / 2) + 1;
    return p.cross + dir * (crossSize(p) / 2 + gap + 16 + crossSize(edge.to) / 2) * step;
  }

  /* One-dimensional overlap removal that keeps the order and stays close to the wish. */
  function resolveOverlap(rank, desired, crossSize, gap, pinned) {
    var items = rank.slice().sort(function (a, b) { return desired[a.id] - desired[b.id]; });
    var blocks = [];
    items.forEach(function (n) {
      var block = { items: [{ n: n, off: 0 }], width: crossSize(n) };
      block.pos = desired[n.id];
      blocks.push(block);
      while (blocks.length > 1) {
        var b = blocks[blocks.length - 1], a = blocks[blocks.length - 2];
        var aEnd = a.pos - crossSize(a.items[0].n) / 2 + a.width;
        var bStart = b.pos - crossSize(b.items[0].n) / 2;
        if (aEnd + gap <= bStart) break;
        var shift = a.width + gap - crossSize(a.items[0].n) / 2 + crossSize(b.items[0].n) / 2;
        b.items.forEach(function (it) { a.items.push({ n: it.n, off: it.off + shift }); });
        a.width = a.width + gap + b.width;
        var sum = 0;
        a.items.forEach(function (it) { sum += desired[it.n.id] - it.off; });
        a.pos = sum / a.items.length;
        blocks.pop();
      }
    });
    blocks.forEach(function (b) { b.items.forEach(function (it) { it.n.cross = b.pos + it.off; }); });
    // Keep the main line straight: a pinned node sits exactly under its parent, the others give way.
    pinned = pinned || {};
    items.forEach(function (n) { if (pinned[n.id]) n.cross = desired[n.id]; });
    var sorted = items.slice().sort(function (a, b) { return a.cross - b.cross; });
    var pinIndex = sorted.map(function (n) { return !!pinned[n.id]; });
    for (var i = 1; i < sorted.length; i++) {
      var need = sorted[i - 1].cross + crossSize(sorted[i - 1]) / 2 + gap + crossSize(sorted[i]) / 2;
      if (sorted[i].cross < need && !pinIndex[i]) sorted[i].cross = need;
    }
    for (var j = sorted.length - 2; j >= 0; j--) {
      var limit = sorted[j + 1].cross - crossSize(sorted[j + 1]) / 2 - gap - crossSize(sorted[j]) / 2;
      if (sorted[j].cross > limit && !pinIndex[j]) sorted[j].cross = limit;
    }
  }

  function layoutStack(group, LR) {
    var nodes = group.nodes;
    var columns = group.cfg.columns || (group.layout === "grid" ? Math.ceil(Math.sqrt(nodes.length)) : (LR ? nodes.length : 1));
    var gapX = group.cfg.gap || 24, gapY = group.cfg.rankGap || 22;
    var cellW = nodes.reduce(function (m, n) { return Math.max(m, n.w); }, 0);
    var rows = [];
    nodes.forEach(function (n, i) { (rows[Math.floor(i / columns)] = rows[Math.floor(i / columns)] || []).push(n); });
    var y = 0;
    rows.forEach(function (row) {
      var rh = row.reduce(function (m, n) { return Math.max(m, n.h); }, 0);
      row.forEach(function (n, i) {
        var x = i * (cellW + gapX) + cellW / 2;
        if (LR) { n.main = x; n.cross = y + rh / 2; } else { n.cross = x; n.main = y + rh / 2; }
        n.rank = 0;
      });
      y += rh + gapY;
    });
    finishGroup(group, LR);
  }

  function finishGroup(group, LR, spine) {
    var minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    group.nodes.forEach(function (n) {
      n.lx = LR ? n.main : n.cross;
      n.ly = LR ? n.cross : n.main;
      minX = Math.min(minX, n.lx - n.w / 2); maxX = Math.max(maxX, n.lx + n.w / 2);
      minY = Math.min(minY, n.ly - n.h / 2); maxY = Math.max(maxY, n.ly + n.h / 2);
    });
    // Centre the group on its main line, so stacked groups line up with each other.
    if (spine !== null && spine !== undefined) {
      if (LR) { var hy = Math.max(spine - minY, maxY - spine); minY = spine - hy; maxY = spine + hy; }
      else { var hx = Math.max(spine - minX, maxX - spine); minX = spine - hx; maxX = spine + hx; }
    }
    group.nodes.forEach(function (n) { n.lx -= minX; n.ly -= minY; });
    group.cw = maxX - minX;
    group.ch = maxY - minY;
    group.LR = LR;
  }

  /* ------------------------------------------------------------------ canvas grid */

  function layoutCanvas(model) {
    var groups = model.groups.filter(function (g) { return g.nodes.length; });
    var hasGrid = groups.some(function (g) { return g.area; });
    var cols = 1;
    if (hasGrid) {
      var row = 0;
      groups.forEach(function (g) {
        if (!g.area) g.area = { col: 1, row: ++row + 100, colSpan: 99, rowSpan: 1 };
        else row = Math.max(row, g.area.row + g.area.rowSpan - 1);
      });
      cols = groups.reduce(function (m, g) { return Math.max(m, g.area.colSpan < 99 ? g.area.col + g.area.colSpan - 1 : 1); }, 1);
      groups.forEach(function (g) { if (g.area.colSpan === 99) g.area.colSpan = cols; });
      var rowsUsed = {};
      groups.forEach(function (g) { for (var r = g.area.row; r < g.area.row + g.area.rowSpan; r++) rowsUsed[r] = true; });
      var rowMap = {}, ri = 1;
      Object.keys(rowsUsed).map(Number).sort(function (a, b) { return a - b; }).forEach(function (r) { rowMap[r] = ri++; });
      groups.forEach(function (g) {
        var end = g.area.row + g.area.rowSpan - 1;
        g.area.row = rowMap[g.area.row];
        g.area.rowSpan = rowMap[end] - g.area.row + 1;
      });
    } else {
      groups.forEach(function (g, i) { g.area = { col: 1, row: i + 1, colSpan: 1, rowSpan: 1 }; });
    }
    var rows = groups.reduce(function (m, g) { return Math.max(m, g.area.row + g.area.rowSpan - 1); }, 1);
    groups.forEach(function (g) {
      var pad = g.frame ? METRICS.groupPad : 4;
      g.needW = g.cw + pad * 2;
      g.needH = g.ch + pad * 2 + (g.frame && g.label ? METRICS.groupTitle : 0);
      if (g.frame && g.label) g.needW = Math.max(g.needW, measure(g.label, model.fonts.group) + 80);
    });
    var gap = model.config.gridGap || METRICS.gridGap;
    var colW = tracks(groups, cols, "col", "colSpan", "needW", gap);
    var rowH = tracks(groups, rows, "row", "rowSpan", "needH", gap);
    var minWidth = model.config.width || 0;
    var totalW = colW.reduce(function (a, b) { return a + b; }, 0) + gap * (cols - 1);
    if (minWidth > totalW) colW = colW.map(function (w) { return w + (minWidth - totalW) / cols; });
    var pad = METRICS.canvasPad;
    var colX = [pad], rowY = [pad];
    colW.forEach(function (w, i) { colX[i + 1] = colX[i] + w + gap; });
    rowH.forEach(function (hh, i) { rowY[i + 1] = rowY[i] + hh + gap; });
    groups.forEach(function (g) {
      var a = g.area;
      g.x = colX[a.col - 1];
      g.y = rowY[a.row - 1];
      g.w = colX[a.col - 1 + a.colSpan] - gap - g.x;
      g.h = rowY[a.row - 1 + a.rowSpan] - gap - g.y;
      var top = g.frame && g.label ? METRICS.groupTitle : 0;
      var ox = g.x + (g.w - g.cw) / 2;
      var va = g.cfg.valign || model.config.valign || "top";
      var slack = g.h - top - g.ch;
      var padY = g.frame ? METRICS.groupPad : 4;
      var oy = g.y + top + (va === "center" ? slack / 2 : va === "bottom" ? slack - padY : Math.min(padY, slack / 2));
      g.nodes.forEach(function (n) { n.x = ox + n.lx; n.y = oy + n.ly; });
    });
    model.width = colX[cols] - gap + pad;
    model.height = rowY[rows] - gap + pad;
    model.visibleGroups = groups;
  }

  function tracks(groups, count, start, span, need, gap) {
    var size = [];
    for (var i = 0; i < count; i++) size[i] = 0;
    groups.filter(function (g) { return g.area[span] === 1; }).forEach(function (g) {
      size[g.area[start] - 1] = Math.max(size[g.area[start] - 1], g[need]);
    });
    groups.filter(function (g) { return g.area[span] > 1; }).sort(function (a, b) { return a.area[span] - b.area[span]; }).forEach(function (g) {
      var s = g.area[start] - 1, have = gap * (g.area[span] - 1);
      for (var k = s; k < s + g.area[span]; k++) have += size[k];
      if (have < g[need]) {
        var extra = (g[need] - have) / g.area[span];
        for (var k2 = s; k2 < s + g.area[span]; k2++) size[k2] += extra;
      }
    });
    return size.map(function (v) { return v || 40; });
  }

  /* ------------------------------------------------------------------ connector routing */

  var DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]]; // up, right, down, left
  var SIDE_DIR = { top: 0, right: 1, bottom: 2, left: 3 };

  function portPoint(n, side, toward) {
    if (n.shape === "bar") {
      var horizontal = n.w >= n.h;
      if (horizontal && (side === "top" || side === "bottom")) {
        var x = toward ? clamp(toward.x, n.x - n.w / 2 + 6, n.x + n.w / 2 - 6) : n.x;
        return { x: x, y: side === "top" ? n.y - n.h / 2 : n.y + n.h / 2 };
      }
      if (!horizontal && (side === "left" || side === "right")) {
        var y = toward ? clamp(toward.y, n.y - n.h / 2 + 6, n.y + n.h / 2 - 6) : n.y;
        return { x: side === "left" ? n.x - n.w / 2 : n.x + n.w / 2, y: y };
      }
    }
    if (side === "top") return { x: n.x, y: n.y - n.h / 2 };
    if (side === "bottom") return { x: n.x, y: n.y + n.h / 2 };
    if (side === "left") return { x: n.x - n.w / 2, y: n.y };
    return { x: n.x + n.w / 2, y: n.y };
  }

  /* Cost of leaving or entering a node by each side, from the flow direction. */
  function sideCosts(edge, isSource) {
    var n = isSource ? edge.from : edge.to;
    var explicit = edge.cfg[isSource ? "fromSide" : "toSide"];
    if (explicit) { var only = {}; only[explicit] = 0; return only; }
    var LR = n.group.LR;
    var fwd = LR ? (isSource ? "right" : "left") : (isSource ? "bottom" : "top");
    var bwd = LR ? (isSource ? "left" : "right") : (isSource ? "top" : "bottom");
    var lat = LR ? ["top", "bottom"] : ["left", "right"];
    var c = {};
    if (n.shape === "bar") {
      var flow = n.kind === "fork" ? isSource : !isSource;
      if (flow) { c[fwd] = 0; return c; }
      c[bwd] = 0; return c;
    }
    if (!edge.internal) {
      c[fwd] = 10; c[bwd] = 10; c[lat[0]] = 0; c[lat[1]] = 0;
      return c;
    }
    if (edge.soft) { c[lat[0]] = 0; c[lat[1]] = 0; c[fwd] = 30; c[bwd] = 30; return c; }
    if (edge.isBack) { c[lat[0]] = 0; c[lat[1]] = 0; c[bwd] = 60; c[fwd] = 60; return c; }
    var src = edge.from;
    var sidewaysExit = isSource && src.shape === "diamond" && Math.abs((LR ? edge.to.y - src.y : edge.to.x - src.x)) > 4;
    if (sidewaysExit) { c[lat[0]] = 0; c[lat[1]] = 0; c[fwd] = 40; return c; }
    c[fwd] = 0; c[lat[0]] = 45; c[lat[1]] = 45; c[bwd] = 120;
    return c;
  }

  function Router(model) {
    this.model = model;
    var inflate = METRICS.inflate;
    var obstacles = [];
    model.nodes.forEach(function (n) {
      obstacles.push({ x1: n.x - n.w / 2 - inflate, y1: n.y - n.h / 2 - inflate, x2: n.x + n.w / 2 + inflate, y2: n.y + n.h / 2 + inflate, node: n });
    });
    model.visibleGroups.forEach(function (g) {
      if (g.frame && g.label) obstacles.push({ x1: g.x + 6, y1: g.y + 4, x2: g.x + 26 + measure(g.label, model.fonts.group) + 34, y2: g.y + METRICS.groupTitle - 10, title: true });
      // A connector only enters the groups it starts or ends in; others it goes around.
      if (model.groupObstacles && g.frame) obstacles.push({ x1: g.x - 8, y1: g.y - 8, x2: g.x + g.w + 8, y2: g.y + g.h + 8, group: g });
    });
    this.obstacles = obstacles;
    var xs = {}, ys = {};
    function add(set, v) { set[Math.round(v * 2) / 2] = true; }
    add(xs, 2); add(ys, 2); add(xs, model.width - 2); add(ys, model.height - 2);
    obstacles.forEach(function (o) { add(xs, o.x1); add(xs, o.x2); add(ys, o.y1); add(ys, o.y2); });
    model.visibleGroups.forEach(function (g) {
      var half = (model.gutter || METRICS.gridGap) / 2;
      add(xs, g.x - half); add(xs, g.x + g.w + half);
      add(ys, g.y - half); add(ys, g.y + g.h + half);
    });
    model.nodes.forEach(function (n) {
      add(xs, n.x); add(ys, n.y);
    });
    this.baseXs = xs; this.baseYs = ys;
    this.used = {};
  }

  Router.prototype.route = function (edge) {
    var self = this;
    var from = edge.from, to = edge.to;
    var srcSides = sideCosts(edge, true), dstSides = sideCosts(edge, false);
    var inflate = METRICS.inflate;
    var starts = [], goals = [];
    Object.keys(srcSides).forEach(function (side) {
      var p = portPoint(from, side, to);
      var d = DIRS[SIDE_DIR[side]];
      starts.push({ port: p, stub: { x: p.x + d[0] * inflate, y: p.y + d[1] * inflate }, dir: SIDE_DIR[side], cost: srcSides[side] });
    });
    Object.keys(dstSides).forEach(function (side) {
      var p = portPoint(to, side, from);
      var d = DIRS[SIDE_DIR[side]];
      goals.push({ port: p, stub: { x: p.x + d[0] * inflate, y: p.y + d[1] * inflate }, dir: (SIDE_DIR[side] + 2) % 4, cost: dstSides[side] });
    });
    // Grid lines: shared ones plus this edge's own ports and midpoints between stubs.
    var xs = Object.assign({}, this.baseXs), ys = Object.assign({}, this.baseYs);
    function add(set, v) { set[Math.round(v * 2) / 2] = true; }
    starts.concat(goals).forEach(function (s) { add(xs, s.stub.x); add(ys, s.stub.y); add(xs, s.port.x); add(ys, s.port.y); });
    starts.forEach(function (s) { goals.forEach(function (g) { add(xs, (s.stub.x + g.stub.x) / 2); add(ys, (s.stub.y + g.stub.y) / 2); }); });
    var X = Object.keys(xs).map(Number).sort(function (a, b) { return a - b; });
    var Y = Object.keys(ys).map(Number).sort(function (a, b) { return a - b; });
    var xi = {}, yi = {};
    X.forEach(function (v, i) { xi[v] = i; });
    Y.forEach(function (v, i) { yi[v] = i; });
    var NX = X.length, NY = Y.length;
    var obstacles = this.obstacles.filter(function (o) { return !o.group || (o.group !== from.group && o.group !== to.group); });

    function inside(x, y) {
      for (var i = 0; i < obstacles.length; i++) {
        var o = obstacles[i];
        if (x > o.x1 + 0.5 && x < o.x2 - 0.5 && y > o.y1 + 0.5 && y < o.y2 - 0.5) return true;
      }
      return false;
    }
    // A connector between groups leaves its own groups by the short way and travels in the gutters.
    var own = this.model.groupObstacles && from.group !== to.group ? [from.group, to.group].filter(function (g) { return g.frame && g.w; }) : [];
    function inOwn(x, y) {
      for (var i = 0; i < own.length; i++) {
        var g = own[i];
        if (x > g.x && x < g.x + g.w && y > g.y && y < g.y + g.h) return true;
      }
      return false;
    }
    var blockedPoint = new Uint8Array(NX * NY);
    for (var i = 0; i < NX; i++) for (var j = 0; j < NY; j++) if (inside(X[i], Y[j])) blockedPoint[j * NX + i] = 1;
    function segBlocked(i, j, d) {
      var ni = i + DIRS[d][0], nj = j + DIRS[d][1];
      if (ni < 0 || nj < 0 || ni >= NX || nj >= NY) return true;
      if (blockedPoint[nj * NX + ni]) return true;
      return inside((X[i] + X[ni]) / 2, (Y[j] + Y[nj]) / 2);
    }
    function key(i, j) { return j * NX + i; }
    var goalAt = {};
    goals.forEach(function (g) { goalAt[key(xi[Math.round(g.stub.x * 2) / 2], yi[Math.round(g.stub.y * 2) / 2])] = g; });

    var heap = new Heap();
    var best = new Float64Array(NX * NY * 4).fill(Infinity);
    var prev = new Int32Array(NX * NY * 4).fill(-1);
    function hcost(i, j) {
      var m = Infinity;
      goals.forEach(function (g) { m = Math.min(m, Math.abs(X[i] - g.stub.x) + Math.abs(Y[j] - g.stub.y)); });
      return m;
    }
    starts.forEach(function (s, si) {
      var i = xi[Math.round(s.stub.x * 2) / 2], j = yi[Math.round(s.stub.y * 2) / 2];
      var st = key(i, j) * 4 + s.dir;
      var c = s.cost + inflate;
      if (c < best[st]) { best[st] = c; prev[st] = -2 - si; heap.push(st, c + hcost(i, j)); }
    });
    var found = -1, foundGoal = null, bestTotal = Infinity;
    var used = this.used;
    while (heap.size()) {
      var top = heap.pop();
      var st = top.v;
      var g0 = best[st];
      if (top.p - hcost((st >> 2) % NX, Math.floor((st >> 2) / NX)) > g0 + 1e-6) continue;
      if (g0 >= bestTotal) break;
      var cell = st >> 2, dir = st & 3;
      var ci = cell % NX, cj = Math.floor(cell / NX);
      var goal = goalAt[cell];
      if (goal) {
        var total = g0 + goal.cost + inflate + (dir === goal.dir ? 0 : METRICS.bendCost * (dir === (goal.dir + 2) % 4 ? 2 : 1));
        if (total < bestTotal) { bestTotal = total; found = st; foundGoal = goal; }
      }
      for (var d = 0; d < 4; d++) {
        if (d === (dir + 2) % 4) continue;
        if (segBlocked(ci, cj, d)) continue;
        var ni = ci + DIRS[d][0], nj = cj + DIRS[d][1];
        var len = Math.abs(X[ni] - X[ci]) + Math.abs(Y[nj] - Y[cj]);
        var sk = d % 2 === 0 ? "v" + X[ci] + ":" + Math.min(Y[cj], Y[nj]) : "h" + Y[cj] + ":" + Math.min(X[ci], X[ni]);
        var reuse = used[sk] && used[sk] !== edge.from.id + ">" && used[sk] !== ">" + edge.to.id ? METRICS.reuseCost * len : 0;
        var c2 = g0 + len + reuse + (d === dir ? 0 : METRICS.bendCost);
        if (own.length && inOwn((X[ci] + X[ni]) / 2, (Y[cj] + Y[nj]) / 2)) c2 += len * 2.5;
        var ns = key(ni, nj) * 4 + d;
        if (c2 < best[ns]) { best[ns] = c2; prev[ns] = st; heap.push(ns, c2 + hcost(ni, nj)); }
      }
    }
    if (found < 0) {
      var a = starts[0], b = goals[0];
      return [a.port, a.stub, { x: b.stub.x, y: a.stub.y }, b.stub, b.port];
    }
    var cells = [];
    var cursor = found, startIndex = 0;
    while (cursor >= 0) { cells.push(cursor); var p = prev[cursor]; if (p < -1) { startIndex = -2 - p; break; } cursor = p; }
    cells.reverse();
    var pts = [starts[startIndex].port];
    cells.forEach(function (s2) { var c3 = s2 >> 2; pts.push({ x: X[c3 % NX], y: Y[Math.floor(c3 / NX)] }); });
    pts.push(foundGoal.port);
    pts = simplify(pts);
    // Record what this connector occupies so later ones prefer free channels.
    for (var k = 1; k < pts.length; k++) {
      var a2 = pts[k - 1], b2 = pts[k];
      markUsed(used, a2, b2, X, Y, edge);
    }
    edge.fromPort = starts[startIndex];
    edge.toPort = foundGoal;
    return pts;
  };

  function markUsed(used, a, b, X, Y, edge) {
    var tag = edge.from.id + ">" + edge.to.id;
    if (a.x === b.x) {
      var lo = Math.min(a.y, b.y), hi = Math.max(a.y, b.y);
      Y.forEach(function (y) { if (y >= lo && y < hi) used["v" + a.x + ":" + y] = tag; });
    } else if (a.y === b.y) {
      var lo2 = Math.min(a.x, b.x), hi2 = Math.max(a.x, b.x);
      X.forEach(function (x) { if (x >= lo2 && x < hi2) used["h" + a.y + ":" + x] = tag; });
    }
  }

  function simplify(pts) {
    var out = [];
    pts.forEach(function (p) {
      var last = out[out.length - 1];
      if (last && Math.abs(last.x - p.x) < 0.01 && Math.abs(last.y - p.y) < 0.01) return;
      out.push({ x: p.x, y: p.y });
      while (out.length >= 3) {
        var a = out[out.length - 3], b = out[out.length - 2], c = out[out.length - 1];
        var col = (Math.abs(a.x - b.x) < 0.01 && Math.abs(b.x - c.x) < 0.01) || (Math.abs(a.y - b.y) < 0.01 && Math.abs(b.y - c.y) < 0.01);
        if (!col) break;
        out.splice(out.length - 2, 1);
      }
    });
    return out;
  }

  function Heap() { this.a = []; }
  Heap.prototype.size = function () { return this.a.length; };
  Heap.prototype.push = function (v, p) {
    var a = this.a; a.push({ v: v, p: p });
    var i = a.length - 1;
    while (i > 0) { var j = (i - 1) >> 1; if (a[j].p <= a[i].p) break; var t = a[i]; a[i] = a[j]; a[j] = t; i = j; }
  };
  Heap.prototype.pop = function () {
    var a = this.a, top = a[0], last = a.pop();
    if (a.length) {
      a[0] = last;
      var i = 0;
      for (;;) {
        var l = 2 * i + 1, r = l + 1, m = i;
        if (l < a.length && a[l].p < a[m].p) m = l;
        if (r < a.length && a[r].p < a[m].p) m = r;
        if (m === i) break;
        var t = a[i]; a[i] = a[m]; a[m] = t; i = m;
      }
    }
    return top;
  };

  /* Spread connectors that ended up on the same line so each stays readable. */
  function nudge(edges) {
    var segs = [];
    edges.forEach(function (e) {
      for (var k = 2; k < e.points.length - 1; k++) {
        var a = e.points[k - 1], b = e.points[k];
        var vertical = Math.abs(a.x - b.x) < 0.01;
        segs.push({ e: e, k: k, vertical: vertical, at: vertical ? a.x : a.y, lo: vertical ? Math.min(a.y, b.y) : Math.min(a.x, b.x), hi: vertical ? Math.max(a.y, b.y) : Math.max(a.x, b.x) });
      }
    });
    var groups = {};
    segs.forEach(function (s) { var key = (s.vertical ? "v" : "h") + Math.round(s.at); (groups[key] = groups[key] || []).push(s); });
    Object.keys(groups).forEach(function (key) {
      var list = groups[key];
      if (list.length < 2) return;
      var clusters = [];
      list.sort(function (a, b) { return a.lo - b.lo; }).forEach(function (s) {
        var c = clusters.filter(function (cl) { return cl.hi > s.lo + 1 && cl.items.every(function (it) { return !shareEnd(it.e, s.e); }); })[0];
        if (c) { c.items.push(s); c.hi = Math.max(c.hi, s.hi); } else clusters.push({ items: [s], hi: s.hi });
      });
      clusters.forEach(function (cl) {
        var unique = [];
        cl.items.forEach(function (s) { if (unique.indexOf(s.e) < 0) unique.push(s.e); });
        if (unique.length < 2) return;
        cl.items.forEach(function (s) {
          var off = (unique.indexOf(s.e) - (unique.length - 1) / 2) * 6;
          var a = s.e.points[s.k - 1], b = s.e.points[s.k];
          if (s.vertical) { a.x += off; b.x += off; } else { a.y += off; b.y += off; }
        });
      });
    });
  }

  function shareEnd(a, b) { return a.from === b.from || a.to === b.to; }

  function roundedPath(pts, radius) {
    if (!pts.length) return "";
    var d = "M" + pts[0].x.toFixed(1) + "," + pts[0].y.toFixed(1);
    for (var i = 1; i < pts.length - 1; i++) {
      var p = pts[i], a = pts[i - 1], b = pts[i + 1];
      var r = Math.min(radius, dist(a, p) / 2, dist(p, b) / 2);
      var p1 = toward(p, a, r), p2 = toward(p, b, r);
      d += " L" + p1.x.toFixed(1) + "," + p1.y.toFixed(1) + " Q" + p.x.toFixed(1) + "," + p.y.toFixed(1) + " " + p2.x.toFixed(1) + "," + p2.y.toFixed(1);
    }
    var last = pts[pts.length - 1];
    return d + " L" + last.x.toFixed(1) + "," + last.y.toFixed(1);
  }
  function dist(a, b) { return Math.abs(a.x - b.x) + Math.abs(a.y - b.y); }
  function toward(p, q, r) { var d = dist(p, q) || 1; return { x: p.x + (q.x - p.x) * r / d, y: p.y + (q.y - p.y) * r / d }; }

  /* ------------------------------------------------------------------ ELK layout
   * When ELK (Eclipse Layout Kernel, elkjs) is loaded, the whole chart, groups
   * included, is laid out in one layered pass with orthogonal routing across the
   * group hierarchy. Without it the engine falls back to its own layout above. */

  var elkInstance = null;
  function elkAvailable() { return !!(root.ELK && root.FlowStormUseElk !== false); }
  function getElk() { if (!elkInstance) elkInstance = new root.ELK(); return elkInstance; }

  /* Node order with declared back edges excluded, so ELK's model-order cycle
   * breaking reverses exactly the edges the config calls rework, wait or back. */
  function flowOrder(model) {
    var forward = model.edges.filter(function (e) { return !e.back && !e.soft && e.from !== e.to; });
    var indeg = {}, out = [], seen = {};
    model.nodes.forEach(function (n) { indeg[n.id] = 0; });
    forward.forEach(function (e) { indeg[e.to.id]++; });
    var ready = model.nodes.filter(function (n) { return !indeg[n.id]; });
    while (out.length < model.nodes.length) {
      if (!ready.length) {
        var rest = model.nodes.filter(function (n) { return !seen[n.id]; });
        ready.push(rest[0]);
      }
      ready.sort(function (a, b) { return a.index - b.index; });
      var n = ready.shift();
      if (seen[n.id]) continue;
      seen[n.id] = true; out.push(n);
      forward.forEach(function (e) {
        if (e.from !== n || seen[e.to.id]) return;
        if (--indeg[e.to.id] === 0) ready.push(e.to);
      });
    }
    var rank = {};
    out.forEach(function (n, i) { rank[n.id] = i; });
    return rank;
  }

  /* ELK options shared by every group's layout. */
  function elkOptions(model, LR) {
    var cfg = model.config, spacing = cfg.spacing || {};
    var o = {
      "elk.algorithm": "layered",
      "elk.direction": LR ? "RIGHT" : "DOWN",
      "elk.edgeRouting": "ORTHOGONAL",
      "elk.layered.cycleBreaking.strategy": "MODEL_ORDER",
      "elk.layered.considerModelOrder.strategy": "NODES_AND_EDGES",
      "elk.layered.crossingMinimization.strategy": "LAYER_SWEEP",
      "elk.layered.thoroughness": 40,
      "elk.layered.nodePlacement.strategy": "BRANDES_KOEPF",
      "elk.layered.nodePlacement.bk.fixedAlignment": "BALANCED",
      "elk.layered.unnecessaryBendpoints": true,
      "elk.layered.mergeEdges": false,
      "elk.layered.feedbackEdges": true,
      "elk.spacing.nodeNode": spacing.node || Math.round(30 * (model.density || 1)),
      "elk.layered.spacing.nodeNodeBetweenLayers": spacing.layer || Math.round(38 * (model.density || 1)),
      "elk.spacing.edgeNode": 14,
      "elk.spacing.edgeEdge": 10,
      "elk.layered.spacing.edgeNodeBetweenLayers": 14,
      "elk.layered.spacing.edgeEdgeBetweenLayers": 10,
      "elk.spacing.edgeLabel": 3,
      "elk.spacing.componentComponent": 30,
      "elk.spacing.portPort": 10,
      "elk.padding": "[top=0,left=0,bottom=0,right=0]"
    };
    // Authors and pages can tune ELK: config.layoutOptions, then a page-wide override.
    [cfg.layoutOptions, root.FlowStormElkOptions].forEach(function (x) { if (x) Object.keys(x).forEach(function (k) { o[k] = x[k]; }); });
    return o;
  }

  /* Lay out one group's nodes and the hard connectors between them with ELK,
   * in the group's own coordinates (n.lx, n.ly, group.cw, group.ch). */
  function layoutGroupElk(group, model, order) {
    var LR = group.layout === "LR";
    var down = !LR;
    var sides = down ? { into: "NORTH", out: "SOUTH", a: "EAST", b: "WEST" } : { into: "WEST", out: "EAST", a: "SOUTH", b: "NORTH" };
    var edges = model.edges.filter(function (e) { return e.from.group === group && e.to.group === group && e.from !== e.to && !e.soft; });
    group.LR = LR;
    if (group.layout === "grid" || !edges.length) { layoutStack(group, LR); return Promise.resolve(); }
    var inSet = {};
    edges.forEach(function (e) { inSet[e.id] = true; });
    var portOf = {};
    function elkNode(n) {
      var w = n.w, hh = n.h;
      if (n.shape === "bar") {
        var linked = n.kind === "fork" ? n.outs.map(function (e) { return e.to; }) : n.ins.map(function (e) { return e.from; });
        var span = linked.reduce(function (t, m) { return t + (down ? m.w : m.h); }, 0) + 30 * Math.max(0, linked.length - 1);
        if (down) { w = Math.max(60, span * 0.75); hh = 6; } else { w = 6; hh = Math.max(60, span * 0.75); }
        n.w = w; n.h = hh;
      }
      var node = { id: n.id, width: w, height: hh, layoutOptions: {} };
      if (n.shape === "diamond") {
        // Fixed ports on the four points of the diamond, so branches leave from corners.
        var pts = { NORTH: [w / 2, 0], SOUTH: [w / 2, hh], EAST: [w, hh / 2], WEST: [0, hh / 2] };
        node.layoutOptions["elk.portConstraints"] = "FIXED_POS";
        node.ports = Object.keys(pts).map(function (side) {
          return { id: n.id + "::" + side, x: pts[side][0], y: pts[side][1], width: 0, height: 0, layoutOptions: { "elk.port.side": side } };
        });
        var outs = n.outs.filter(function (e) { return inSet[e.id]; });
        var primary = outs.filter(function (e) { return !e.cfg.side && !e.back && (e.kind === "yes" || e.kind === "flow" || e.kind === "delivery" || e.kind === "parallel"); })[0] ||
          outs.filter(function (e) { return !e.cfg.side && !e.back; })[0];
        var alt = 0;
        outs.forEach(function (e) {
          var side;
          if (e === primary) side = sides.out;
          else if (e.cfg.side) side = ({ left: "WEST", right: "EAST", top: "NORTH", bottom: "SOUTH" })[e.cfg.side];
          else side = (alt++ % 2 === 0) ? sides.a : sides.b;
          portOf[e.id + ":from"] = n.id + "::" + side;
        });
        n.ins.forEach(function (e) {
          if (!inSet[e.id]) return;
          portOf[e.id + ":to"] = n.id + "::" + (e.back ? sides.a : sides.into);
        });
      }
      return node;
    }
    var children = group.nodes.slice().sort(function (a, b) { return order[a.id] - order[b.id]; }).map(elkNode);
    var elkEdges = edges.slice().sort(function (a, b) { return order[a.from.id] - order[b.from.id] || a.index - b.index; }).map(function (e) {
      var opts = {};
      if (!e.back) { opts["elk.layered.priority.straightness"] = e.kind === "flow" || e.kind === "yes" || e.kind === "delivery" ? 6 : 2; opts["elk.layered.priority.direction"] = 2; }
      var edge = { id: e.id, sources: [portOf[e.id + ":from"] || e.from.id], targets: [portOf[e.id + ":to"] || e.to.id], layoutOptions: opts };
      if (e.label) {
        var lines = wrap(e.label, model.fonts.edge, 150);
        e.labelLines = lines;
        var place = e.from.shape === "diamond" || e.cfg.labelAt === "start" ? "TAIL" : e.cfg.labelAt === "end" ? "HEAD" : "CENTER";
        edge.labels = [{ id: e.id + "::label", text: e.label, width: widest(lines, model.fonts.edge) + 12, height: lines.length * 13 + 6,
          layoutOptions: { "elk.edgeLabels.placement": place } }];
      }
      return edge;
    });
    var graph = { id: "g::" + group.id, layoutOptions: elkOptions(model, LR), children: children, edges: elkEdges };
    return getElk().layout(graph).then(function (out) {
      var byId = {}, edgeById = {};
      (out.children || []).forEach(function (c) { byId[c.id] = c; });
      (out.edges || []).forEach(function (e) { edgeById[e.id] = e; });
      var minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      function grow(x1, y1, x2, y2) { minX = Math.min(minX, x1); minY = Math.min(minY, y1); maxX = Math.max(maxX, x2); maxY = Math.max(maxY, y2); }
      group.nodes.forEach(function (n) {
        var c = byId[n.id];
        n.lx = c.x + c.width / 2; n.ly = c.y + c.height / 2;
        n.rank = Math.round(down ? n.ly : n.lx);
        grow(c.x, c.y, c.x + c.width, c.y + c.height);
      });
      edges.forEach(function (e) {
        var r = edgeById[e.id];
        e.local = null; e.localLabel = null;
        if (!r || !r.sections || !r.sections.length) return;
        var pts = [];
        r.sections.forEach(function (sec) {
          pts.push(sec.startPoint);
          (sec.bendPoints || []).forEach(function (b) { pts.push(b); });
          pts.push(sec.endPoint);
        });
        e.local = simplify(pts.map(function (p) { return { x: p.x, y: p.y }; }));
        e.local.forEach(function (p) { grow(p.x, p.y, p.x, p.y); });
        var lab = r.labels && r.labels[0];
        if (lab && e.labelLines) { e.localLabel = { x1: lab.x, y1: lab.y, x2: lab.x + lab.width, y2: lab.y + lab.height }; grow(lab.x, lab.y, lab.x + lab.width, lab.y + lab.height); }
      });
      group.nodes.forEach(function (n) { n.lx -= minX; n.ly -= minY; });
      edges.forEach(function (e) {
        if (e.local) e.local.forEach(function (p) { p.x -= minX; p.y -= minY; });
        if (e.localLabel) { e.localLabel.x1 -= minX; e.localLabel.x2 -= minX; e.localLabel.y1 -= minY; e.localLabel.y2 -= minY; }
      });
      group.cw = maxX - minX; group.ch = maxY - minY;
      group.elkEdges = edges;
    });
  }

  /* Place laid-out groups on the canvas. Groups keep their flow order: they fill
   * stacks up to a height, and stacks fill rows up to a width. Every combination
   * tried is scored on how large the chart can be drawn in the space it has and
   * how little of the canvas is left empty; the best one wins. */
  function arrangeGroups(model, groups) {
    var cfg = model.config;
    var gap = cfg.gridGap || Math.round(44 * (model.density || 1));
    groups.forEach(function (g) {
      var pad = g.frame ? METRICS.groupPad : 4;
      g.pad = pad;
      g.top = g.frame && g.label ? METRICS.groupTitle : 0;
      g.needW = g.cw + pad * 2;
      g.needH = g.ch + pad * 2 + g.top;
      if (g.frame && g.label) g.needW = Math.max(g.needW, measure(g.label, model.fonts.group) + (g.icon ? 84 : 56));
    });
    var viewW = Math.max(480, model.viewW || 1100);
    var viewH = Math.max(500, model.viewH || 800);
    var maxScale = cfg.maxScale || 1.1;
    var area = groups.reduce(function (t, g) { return t + g.needW * g.needH; }, 0);
    var edgePad = METRICS.canvasPad * 2;
    // Screen view: a chart whose parts would fill more than about a screen and a half
    // at full size is arranged to the screen's shape and shown whole, with zoom for detail.
    var screen = cfg.view === "screen" || (cfg.view !== "page" && viewW >= 640 && area > viewW * viewH * 1.5);
    model.screen = screen;
    if (screen && model.docked) { viewW += DOCK_WIDTH - SCREEN_DOCK_WIDTH; model.viewW = viewW; }
    if (screen && !cfg.gridGap) gap = Math.round(32 * (model.density || 1));
    // In screen view the best arrangement is the one that fits the screen at the largest scale.
    function screenScore(W, H, fill) {
      var s = Math.min(maxScale, viewW / W, viewH / H);
      return s * Math.pow(fill, 0.25);
    }

    function build(stackH, rowW) {
      var stacks = [], cur = null;
      groups.forEach(function (g) {
        if (cur && cur.h + gap + g.needH <= stackH) { cur.groups.push(g); cur.h += gap + g.needH; cur.w = Math.max(cur.w, g.needW); }
        else { cur = { groups: [g], h: g.needH, w: g.needW }; stacks.push(cur); }
      });
      var rows = [], row = null;
      stacks.forEach(function (s) {
        if (row && row.w + gap + s.w <= rowW) { row.stacks.push(s); row.w += gap + s.w; row.h = Math.max(row.h, s.h); }
        else { row = { stacks: [s], w: s.w, h: s.h }; rows.push(row); }
      });
      var W = rows.reduce(function (m, r) { return Math.max(m, r.w); }, 0) + edgePad;
      var H = rows.reduce(function (t, r, i) { return t + r.h + (i ? gap : 0); }, 0) + edgePad;
      var s = Math.min(maxScale, viewW / W);
      var readable = s >= 0.9 ? 1 : Math.pow(s / 0.9, 4);
      var fill = area / (W * H);
      var tall = (H * s) / viewH;
      var shape = tall > 2.2 ? Math.pow(2.2 / tall, 0.6) : 1;
      // Fewer, longer jumps between rows read worse than a tidy grid; prefer fewer rows at equal score.
      // A chart that leaves most of its width empty wastes the page.
      var use = Math.pow(Math.min(1, (W * s) / viewW), 0.5);
      if (screen) return { rows: rows, W: W, H: H, score: screenScore(W, H, fill) * (1 - 0.005 * rows.length) };
      return { rows: rows, W: W, H: H, score: readable * fill * shape * use * (1 - 0.01 * rows.length) };
    }
    var tallest = groups.reduce(function (m, g) { return Math.max(m, g.needH); }, 0);
    var widest = groups.reduce(function (m, g) { return Math.max(m, g.needW); }, 0);
    var totalH = groups.reduce(function (t, g) { return t + g.needH + gap; }, 0);
    var mode = cfg.arrange || "auto";
    var heights = mode === "rows" ? [0] : [0, tallest, tallest * 1.25, tallest * 1.5];
    if (mode !== "rows") for (var k = 1; k <= Math.min(groups.length, 6); k++) heights.push(Math.max(tallest, totalH / k));
    var widths = mode === "columns" ? [Infinity] : [1.1, 1, 0.95, 0.9, 0.8, 0.7].map(function (s) { return Math.max(widest, viewW / s - edgePad); }).concat([widest]);
    if (screen) {
      var aspect = viewW / viewH, side = Math.sqrt(area * 1.35);
      [0.7, 0.85, 1, 1.15, 1.3, 1.5].forEach(function (f) { widths.push(Math.max(widest, side * Math.sqrt(aspect) * f)); });
      [0.6, 0.75, 0.9, 1.05, 1.2].forEach(function (f) { heights.push(Math.max(tallest, side / Math.sqrt(aspect) * f)); });
    }
    // Masonry: each group, in flow order, joins the column that is shortest so far.
    function masonry(k) {
      var cols = [];
      for (var i = 0; i < k; i++) cols.push({ groups: [], h: 0, w: 0 });
      groups.forEach(function (g) {
        var c = cols.slice().sort(function (a, b) { return a.h - b.h || cols.indexOf(a) - cols.indexOf(b); })[0];
        c.groups.push(g); c.h += (c.groups.length > 1 ? gap : 0) + g.needH; c.w = Math.max(c.w, g.needW);
      });
      cols = cols.filter(function (c) { return c.groups.length; });
      var row = { stacks: cols, w: cols.reduce(function (t, c, i) { return t + c.w + (i ? gap : 0); }, 0), h: cols.reduce(function (m, c) { return Math.max(m, c.h); }, 0) };
      var W = row.w + edgePad, H = row.h + edgePad;
      var s = Math.min(maxScale, viewW / W);
      var readable = s >= 0.9 ? 1 : Math.pow(s / 0.9, 4);
      var tall = (H * s) / viewH;
      var shape = tall > 2.2 ? Math.pow(2.2 / tall, 0.6) : 1;
      var use = Math.pow(Math.min(1, (W * s) / viewW), 0.5);
      if (screen) return { rows: [row], W: W, H: H, score: screenScore(W, H, area / (W * H)) * 0.99 };
      return { rows: [row], W: W, H: H, score: readable * (area / (W * H)) * shape * use * 0.98 };
    }
    var best = null;
    if (mode === "auto" || mode === "masonry") for (var m = 2; m <= Math.min(groups.length, screen ? 7 : 5); m++) {
      var mc = masonry(m);
      if (!best || mc.score > best.score) best = mc;
    }
    heights.forEach(function (sh) {
      widths.forEach(function (rw) {
        var c = build(sh, rw);
        if (!best || c.score > best.score + 1e-9) best = c;
      });
    });

    var y = METRICS.canvasPad;
    best.rows.forEach(function (row) {
      var x = METRICS.canvasPad;
      row.stacks.forEach(function (st) {
        var yy = y;
        st.groups.forEach(function (g, i) {
          var last = i === st.groups.length - 1;
          g.x = x; g.y = yy; g.w = st.w;
          // The last group in a stack reaches the bottom of the row so frames line up,
          // unless that would leave a mostly empty frame.
          var reach = y + row.h - yy;
          g.h = last && (reach - g.needH <= 160 || reach <= g.needH * 1.3) ? reach : g.needH;
          yy += g.h + gap;
        });
        x += st.w + gap;
      });
      y += row.h + gap;
    });
    groups.forEach(function (g) {
      g.ox = g.x + (g.w - g.cw) / 2;
      g.oy = g.y + g.top + g.pad;
    });
    model.width = best.W; model.height = best.H;
    model.gutter = gap;
  }

  function layoutElk(model) {
    var order = flowOrder(model);
    var groups = model.groups.filter(function (g) { return g.nodes.length; });
    var jobs = groups.map(function (g) { return layoutGroupElk(g, model, order); });
    return Promise.all(jobs).then(function () {
      var mode = model.config.arrange;
      var gridded = mode === "grid" || (!mode && groups.some(function (g) { return g.area; }));
      if (gridded) {
        layoutCanvas(model);
        groups.forEach(function (g) { g.ox = g.nodes[0].x - g.nodes[0].lx; g.oy = g.nodes[0].y - g.nodes[0].ly; });
      } else {
        arrangeGroups(model, groups);
        groups.forEach(function (g) { g.nodes.forEach(function (n) { n.x = g.ox + n.lx; n.y = g.oy + n.ly; }); });
      }
      model.visibleGroups = groups;
      model.groupObstacles = true;
      // Connectors inside a group keep ELK's routes, moved to the group's place.
      groups.forEach(function (g) {
        (g.elkEdges || []).forEach(function (e) {
          if (!e.local) return;
          e.points = e.local.map(function (p) { return { x: p.x + g.ox, y: p.y + g.oy }; });
          if (e.localLabel) e.labelBox = { x1: e.localLabel.x1 + g.ox, y1: e.localLabel.y1 + g.oy, x2: e.localLabel.x2 + g.ox, y2: e.localLabel.y2 + g.oy };
        });
      });
      fitBars(model, model.config.direction !== "LR");
      // Connectors between groups, and evidence lines, run in the gutters around other groups.
      model.edges.forEach(function (e) { e.internal = e.from.group === e.to.group; e.isBack = e.back; });
      var router = new Router(model);
      var rest = model.edges.filter(function (e) { return !e.points && e.from !== e.to; }).sort(function (a, b) {
        var w = function (e) { return (e.soft ? 2 : 0) + (e.isBack ? 1 : 0); };
        return w(a) - w(b) || dist(a.from, a.to) - dist(b.from, b.to);
      });
      rest.forEach(function (e) { e.points = router.route(e); });
      nudge(rest);
      placeLabels(model);
      model.elk = true;
      return model;
    });
  }

  /* Stretch a parallel bar to cover the connectors that meet it. */
  function fitBars(model, down) {
    model.nodes.forEach(function (n) {
      if (n.shape !== "bar") return;
      var at = [];
      model.edges.forEach(function (e) {
        if (!e.points) return;
        if (e.from === n) at.push(e.points[0]);
        if (e.to === n) at.push(e.points[e.points.length - 1]);
      });
      if (!at.length) return;
      var vals = at.map(function (p) { return n.group.LR ? p.y : p.x; });
      var lo = Math.min.apply(null, vals) - 16, hi = Math.max.apply(null, vals) + 16;
      if (!n.group.LR) { n.w = Math.max(48, hi - lo); n.x = (lo + hi) / 2; }
      else { n.h = Math.max(48, hi - lo); n.y = (lo + hi) / 2; }
    });
  }

  /* ------------------------------------------------------------------ edge labels */

  function placeLabels(model) {
    var boxes = model.nodes.map(function (n) { return { x1: n.x - n.w / 2 - 2, y1: n.y - n.h / 2 - 2, x2: n.x + n.w / 2 + 2, y2: n.y + n.h / 2 + 2 }; });
    model.edges.forEach(function (e) { if (e.labelBox) boxes.push(e.labelBox); });
    model.edges.forEach(function (e) {
      if (!e.label || !e.points || e.labelBox) return;
      var lines = wrap(e.label, model.fonts.edge, 150);
      var w = widest(lines, model.fonts.edge) + 12, hh = lines.length * 13 + 6;
      var segs = [];
      for (var k = 1; k < e.points.length; k++) segs.push({ a: e.points[k - 1], b: e.points[k], k: k });
      var nearStart = e.from.shape === "diamond" || e.cfg.labelAt === "start";
      var order = nearStart ? segs : segs.slice().sort(function (s, t) { return dist(t.a, t.b) - dist(s.a, s.b); });
      var placed = null;
      for (var i = 0; i < order.length && !placed; i++) {
        var s = order[i], len = dist(s.a, s.b);
        var vertical = Math.abs(s.a.x - s.b.x) < 0.01;
        var candidates = [];
        if (nearStart && i === 0 && len < 26) continue;
        [0.5, 0.3, 0.7].forEach(function (t) {
          if (nearStart) t = Math.min(0.5, (Math.min(len, 60) / 2 + 6) / Math.max(len, 1));
          var cx = s.a.x + (s.b.x - s.a.x) * t, cy = s.a.y + (s.b.y - s.a.y) * t;
          if (vertical) { candidates.push({ x: cx + 6, y: cy - hh / 2 }); candidates.push({ x: cx - 6 - w, y: cy - hh / 2 }); }
          else { candidates.push({ x: cx - w / 2, y: cy - hh - 3 }); candidates.push({ x: cx - w / 2, y: cy + 3 }); }
        });
        for (var c = 0; c < candidates.length; c++) {
          var box = { x1: candidates[c].x, y1: candidates[c].y, x2: candidates[c].x + w, y2: candidates[c].y + hh };
          if (!boxes.some(function (b) { return box.x1 < b.x2 && box.x2 > b.x1 && box.y1 < b.y2 && box.y2 > b.y1; })) { placed = box; break; }
        }
      }
      if (!placed) {
        var mid = segs[Math.floor(segs.length / 2)];
        var mx = (mid.a.x + mid.b.x) / 2, my = (mid.a.y + mid.b.y) / 2;
        placed = { x1: mx - w / 2, y1: my - hh / 2, x2: mx + w / 2, y2: my + hh / 2 };
      }
      boxes.push(placed);
      e.labelBox = placed;
      e.labelLines = lines;
    });
  }

  /* ------------------------------------------------------------------ drawing */

  function iconInto(parent, name, x, y, size, cls) {
    var paths = root.FlowStormIcons && root.FlowStormIcons[name];
    if (!paths) return null;
    var g = el("svg", { x: x, y: y, width: size, height: size, viewBox: "0 0 24 24", "class": cls || "fs-icon", "aria-hidden": "true" }, parent);
    g.innerHTML = paths;
    return g;
  }

  function iconHtml(name, cls) {
    var paths = root.FlowStormIcons && root.FlowStormIcons[name];
    if (!paths) return "";
    return '<svg class="' + (cls || "fs-icon") + '" viewBox="0 0 24 24" aria-hidden="true">' + paths + "</svg>";
  }

  // Outline of a step's plate, inset by d: the plate (0), the jamb (3) and the stone face (5).
  function plateShape(n, d) {
    var x = n.x - n.w / 2 + d, y = n.y - n.h / 2 + d, w = n.w - 2 * d, hh = n.h - 2 * d;
    if (n.shape === "diamond") {
      var a = n.w / 2, b = n.h / 2, k = Math.max(0.1, 1 - d * Math.sqrt(1 / (a * a) + 1 / (b * b)));
      return "M" + n.x + "," + (n.y - b * k) + " L" + (n.x + a * k) + "," + n.y + " L" + n.x + "," + (n.y + b * k) + " L" + (n.x - a * k) + "," + n.y + " Z";
    }
    if (n.shape === "doc") {
      var f = Math.max(4, 10 - d * 0.6);
      return "M" + x + "," + y + " H" + (x + w - f) + " L" + (x + w) + "," + (y + f) + " V" + (y + hh) + " H" + x + " Z";
    }
    var r = n.shape === "pill" ? hh / 2 : Math.max(1.5, 5 - d * 0.6);
    return "M" + (x + r) + "," + y + " H" + (x + w - r) + " A" + r + "," + r + " 0 0 1 " + (x + w) + "," + (y + r) +
      " V" + (y + hh - r) + " A" + r + "," + r + " 0 0 1 " + (x + w - r) + "," + (y + hh) +
      " H" + (x + r) + " A" + r + "," + r + " 0 0 1 " + x + "," + (y + hh - r) +
      " V" + (y + r) + " A" + r + "," + r + " 0 0 1 " + (x + r) + "," + y + " Z";
  }

  // The bevel: light along the top and left of the face, shade along the bottom and right.
  function bevelLines(n, d) {
    if (n.shape === "diamond") {
      var a = n.w / 2, b = n.h / 2, k = Math.max(0.1, 1 - d * Math.sqrt(1 / (a * a) + 1 / (b * b)));
      return {
        lit: "M" + (n.x - a * k) + "," + n.y + " L" + n.x + "," + (n.y - b * k) + " L" + (n.x + a * k) + "," + n.y,
        dark: "M" + (n.x - a * k) + "," + n.y + " L" + n.x + "," + (n.y + b * k) + " L" + (n.x + a * k) + "," + n.y
      };
    }
    var x = n.x - n.w / 2 + d, y = n.y - n.h / 2 + d, w = n.w - 2 * d, hh = n.h - 2 * d;
    var r = n.shape === "pill" ? hh / 2 : 2;
    var f = n.shape === "doc" ? Math.max(4, 10 - d * 0.6) : 0;
    return {
      lit: "M" + x + "," + (y + hh - r) + " V" + (y + r) + " Q" + x + "," + y + " " + (x + r) + "," + y + " H" + (x + w - Math.max(r, f)),
      dark: "M" + (x + w) + "," + (y + Math.max(r, f)) + " V" + (y + hh - r) + " Q" + (x + w) + "," + (y + hh) + " " + (x + w - r) + "," + (y + hh) + " H" + (x + r)
    };
  }

  function drawChart(model, svg) {
    var uid = model.uid;
    var defs = el("defs", null, svg);
    var marker = el("marker", { id: uid + "-arrow", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse", markerUnits: "userSpaceOnUse" }, defs);
    el("path", { d: "M0,0.6 L10,5 L0,9.4 Z", fill: "context-stroke" }, marker);
    var grad = el("linearGradient", { id: uid + "-panel", x1: 0, y1: 0, x2: 0.55, y2: 1 }, defs);
    el("stop", { offset: "0", "class": "fs-panel-stop-a" }, grad);
    el("stop", { offset: "1", "class": "fs-panel-stop-b" }, grad);
    // The Portal stone: lit at the top left, falling to the plate (155deg in Button.css).
    var stone = el("linearGradient", { id: uid + "-stone", x1: 0, y1: 0, x2: 0.42, y2: 1 }, defs);
    el("stop", { offset: "0", "class": "fs-stone-a" }, stone);
    el("stop", { offset: "0.6", "class": "fs-stone-b" }, stone);
    el("stop", { offset: "1", "class": "fs-stone-c" }, stone);

    var layerGroups = el("g", { "class": "fs-groups" }, svg);
    var layerEdges = el("g", { "class": "fs-edges" }, svg);
    var layerLabels = el("g", { "class": "fs-edge-labels" }, svg);
    var layerNodes = el("g", { "class": "fs-nodes" }, svg);

    model.visibleGroups.forEach(function (g) {
      if (!g.frame) return;
      var gg = el("g", { "class": "fs-group fs-tone-" + g.tone, "data-group": g.id }, layerGroups);
      // A raised plane: its shadow falls on the void, the plane is the translucent panel surface, and a lip of light runs along its top edge.
      el("rect", { x: g.x + 6, y: g.y + 16, width: Math.max(0, g.w - 12), height: Math.max(0, g.h - 10), rx: 14, "class": "fs-group-shadow" }, gg);
      el("rect", { x: g.x, y: g.y, width: g.w, height: g.h, rx: 10, "class": "fs-group-panel", fill: "url(#" + uid + "-panel)" }, gg);
      el("path", { d: "M" + (g.x + 10) + "," + (g.y + 0.5) + " H" + (g.x + g.w - 10), "class": "fs-group-lip" }, gg);
      if (g.label) {
        el("rect", { x: g.x, y: g.y + 13, width: 2, height: 20, "class": "fs-group-stripe" }, gg);
        var tx = g.x + 18;
        if (g.icon && iconInto(gg, g.icon, tx, g.y + 13, 20, "fs-icon fs-group-icon")) tx += 28;
        var t = el("text", { x: tx, y: g.y + 30, "class": "fs-group-title" }, gg);
        t.textContent = g.label;
        // A group whose domain has an introduction opens it from the plane's title.
        var dom = groupDomainId(model.config, g.cfg);
        if (dom && model.config.domains[dom].detail) {
          t.setAttribute("class", "fs-group-title fs-group-title-link");
          t.setAttribute("data-domain", dom);
          t.setAttribute("role", "button");
          t.setAttribute("tabindex", "0");
          t.setAttribute("aria-label", "About " + (model.config.domains[dom].label || dom));
        }
        el("line", { x1: g.x + 14, x2: g.x + g.w - 14, y1: g.y + METRICS.groupTitle - 4, y2: g.y + METRICS.groupTitle - 4, "class": "fs-group-rule" }, gg);
      }
    });

    model.edges.forEach(function (e) {
      if (!e.points) return;
      var cls = "fs-edge fs-edge-" + e.kind + (e.tone ? " fs-tone-" + e.tone + " fs-edge-toned" : "");
      var gEdge = el("g", { "class": cls, "data-edge": e.id }, layerEdges);
      var d = roundedPath(e.points, 7);
      el("path", { d: d, "class": "fs-edge-hit" }, gEdge);
      var line = el("path", { d: d, "class": "fs-edge-line", "marker-end": "url(#" + uid + "-arrow)" }, gEdge);
      if (e.cfg.both) line.setAttribute("marker-start", "url(#" + uid + "-arrow)");
      e.el = gEdge;
      if (e.labelBox) {
        var lg = el("g", { "class": "fs-edge-label fs-edge-label-" + e.kind + (e.tone ? " fs-tone-" + e.tone : ""), "data-edge": e.id }, layerLabels);
        var b = e.labelBox;
        el("rect", { x: b.x1, y: b.y1, width: b.x2 - b.x1, height: b.y2 - b.y1, rx: 2 }, lg);
        e.labelLines.forEach(function (ln, i) {
          var t2 = el("text", { x: (b.x1 + b.x2) / 2, y: b.y1 + 12 + i * 13, "text-anchor": "middle" }, lg);
          t2.textContent = ln;
        });
        e.labelEl = lg;
      }
    });

    model.nodes.forEach(function (n) {
      var nodeEl = el("g", {
        "class": "fs-node fs-shape-" + n.shape + " fs-kind-" + n.kind + " fs-tone-" + n.tone,
        "data-node": n.id, tabindex: n.shape === "bar" ? -1 : 0, role: "button", "aria-pressed": "false",
        "aria-label": (n.label || KINDS[n.kind].label) + (n.sub ? ". " + n.sub : "")
      }, layerNodes);
      var g = nodeEl;
      var x = n.x - n.w / 2, y = n.y - n.h / 2;
      if (n.shape === "bar" || n.shape === "note") {
        // Joins, forks and notes stay flat: a bar is a junction and a note is an annotation, not a step.
        if (n.shape === "bar") el("rect", { x: x, y: y, width: n.w, height: n.h, rx: 2, "class": "fs-node-body" }, g);
        else el("rect", { x: x, y: y, width: n.w, height: n.h, rx: 4, "class": "fs-node-body" }, g);
      } else {
        // A carved plate. The plate outline is the port boundary; the lift group moves inside it.
        el("path", { d: plateShape(n, 0), "class": "fs-node-shadow" }, g);
        el("path", { d: plateShape(n, 0), "class": "fs-node-plate" }, g);
        g = el("g", { "class": "fs-node-lift" }, g);
        el("path", { d: plateShape(n, 3), "class": "fs-node-halo" }, g);
        el("path", { d: plateShape(n, 3), "class": "fs-node-jamb" }, g);
        el("path", { d: plateShape(n, 5), "class": "fs-node-face", fill: "url(#" + uid + "-stone)" }, g);
        el("path", { d: plateShape(n, 5), "class": "fs-node-tint" }, g);
        var bevel = bevelLines(n, 5.5);
        el("path", { d: bevel.lit, "class": "fs-node-bevel-lit" }, g);
        el("path", { d: bevel.dark, "class": "fs-node-bevel-dark" }, g);
        if (n.shape === "doc") el("path", { d: "M" + (x + n.w - 5 - 8) + "," + (y + 5) + " V" + (y + 5 + 8) + " H" + (x + n.w - 5), "class": "fs-node-fold" }, g);
        if (n.shape === "store") el("path", { d: "M" + (x + 10) + "," + (y + 9) + " H" + (x + n.w - 10), "class": "fs-node-fold" }, g);
      }
      if (n.shape === "bar") { n.el = nodeEl; return; }
      var hasIcon = n.icon && root.FlowStormIcons && root.FlowStormIcons[n.icon];
      if (n.shape === "note") {
        var ty = y + 20;
        if (hasIcon) iconInto(g, n.icon, x + 10, y + 7, 15, "fs-icon fs-node-icon");
        var left = x + 12 + (hasIcon ? 22 : 0);
        n.titleLines.forEach(function (l) { var t = el("text", { x: left, y: ty, "class": "fs-node-title" }, g); t.textContent = l; ty += LH.title; });
        ty += 2;
        n.subLines.forEach(function (l) { var t = el("text", { x: left, y: ty, "class": "fs-node-sub" }, g); t.textContent = l; ty += LH.sub; });
        n.el = nodeEl; return;
      }
      var block = n.titleLines.length * LH.title + (n.subLines.length ? 3 + n.subLines.length * LH.sub : 0);
      var top = n.y - block / 2 + 13;
      var center = n.x, anchor = "middle";
      if (hasIcon && n.shape !== "diamond") {
        var ix = x + (n.shape === "pill" ? 14 : 11);
        iconInto(g, n.icon, ix, n.y - 10, 20, "fs-icon fs-node-icon");
        center = (ix + 26 + x + n.w - 10) / 2;
      }
      // When semantic zoom hides the identifier lines, the title drops to the middle of the step.
      var shift = n.subLines.length ? ((3 + n.subLines.length * LH.sub) / 2).toFixed(1) + "px" : "";
      n.titleLines.forEach(function (l, i) {
        var t = el("text", { x: center, y: top + i * LH.title, "text-anchor": anchor, "class": "fs-node-title" }, g);
        if (shift) t.style.setProperty("--fs-sub-shift", shift);
        t.textContent = l;
      });
      var sy = top + n.titleLines.length * LH.title + 2;
      n.subLines.forEach(function (l, i) { var t = el("text", { x: center, y: sy + i * LH.sub, "text-anchor": anchor, "class": "fs-node-sub" }, g); t.textContent = l; });
      n.el = nodeEl;
    });

    // Semantic zoom: each named domain also has a summary tile, shown in place of its steps
    // when the chart is drawn too small to read them. The tile is a Portal plate the size of
    // the domain, carrying its name and how many steps and decisions it holds.
    var layerTiles = el("g", { "class": "fs-tiles", "aria-hidden": "true" }, svg);
    model.visibleGroups.forEach(function (g) {
      if (!g.frame || !g.label) return;
      var steps = g.nodes.filter(function (n) { return n.shape !== "bar" && n.shape !== "note"; });
      if (!steps.length) return;
      var decisions = steps.filter(function (n) { return n.shape === "diamond"; }).length;
      var tile = el("g", { "class": "fs-group-tile fs-tone-" + g.tone, "data-group": g.id }, layerTiles);
      el("rect", { x: g.x, y: g.y, width: g.w, height: g.h, rx: 10, "class": "fs-tile-plate" }, tile);
      el("rect", { x: g.x + 4, y: g.y + 4, width: g.w - 8, height: g.h - 8, rx: 8, "class": "fs-tile-halo" }, tile);
      el("rect", { x: g.x + 4, y: g.y + 4, width: g.w - 8, height: g.h - 8, rx: 8, "class": "fs-tile-jamb" }, tile);
      el("rect", { x: g.x + 8, y: g.y + 8, width: g.w - 16, height: g.h - 16, rx: 6, "class": "fs-tile-face", fill: "url(#" + uid + "-stone)" }, tile);
      el("rect", { x: g.x + 8, y: g.y + 8, width: g.w - 16, height: g.h - 16, rx: 6, "class": "fs-tile-tint" }, tile);
      var room = g.w - 72, wd = measure(g.label, model.fonts.group) || 1;
      var hasIcon = g.icon && root.FlowStormIcons && root.FlowStormIcons[g.icon];
      var size = clamp(19 * room / wd, 26, 48);
      var font = model.fonts.group.replace(/^[\d.]+px/, size + "px");
      var lines = size * wd / 19 > room ? wrap(g.label, font, room) : [g.label];
      var per = lines.length * 1.18 + 1.1 + (hasIcon ? 1.5 : 0);
      if (size * per > g.h - 48) { size = Math.max(16, (g.h - 48) / per); }
      var subSize = Math.round(size * 0.58);
      var y = g.y + g.h / 2 - size * per / 2, cx = g.x + g.w / 2;
      if (hasIcon) { iconInto(tile, g.icon, cx - size * 0.55, y, size * 1.1, "fs-icon fs-tile-icon"); y += size * 1.5; }
      lines.forEach(function (l) {
        y += size * 0.95;
        var t = el("text", { x: cx, y: y, "text-anchor": "middle", "class": "fs-tile-title" }, tile);
        t.style.fontSize = size + "px"; t.textContent = l;
        y += size * 0.23;
      });
      var t2 = el("text", { x: cx, y: y + subSize * 1.7, "text-anchor": "middle", "class": "fs-tile-sub" }, tile);
      t2.style.fontSize = subSize + "px";
      t2.textContent = steps.length + (steps.length === 1 ? " step" : " steps") + (decisions ? ", " + decisions + (decisions === 1 ? " decision" : " decisions") : "");
      g.tileEl = tile;
    });
    // Connectors between domains stay visible over the tiles: while the tiles show, the chart
    // lifts them into this layer, and the mask cuts them away inside each tile, so what shows is
    // the real route between the domains, running in the gutters and meeting the tiles' edges.
    var pad = 60, mask = el("mask", { id: uid + "-tiles", maskUnits: "userSpaceOnUse", x: -pad, y: -pad, width: model.width + pad * 2, height: model.height + pad * 2 }, defs);
    el("rect", { x: -pad, y: -pad, width: model.width + pad * 2, height: model.height + pad * 2, fill: "#fff" }, mask);
    model.visibleGroups.forEach(function (g) {
      if (g.tileEl) el("rect", { x: g.x + 3, y: g.y + 3, width: g.w - 6, height: g.h - 6, rx: 8, fill: "#000" }, mask);
    });
    model.layers = { edges: layerEdges, links: el("g", { "class": "fs-domain-links", mask: "url(#" + uid + "-tiles)" }, svg) };
    model.edges.forEach(function (e) { e.crossDomain = !!(e.el && e.from.group !== e.to.group && (e.from.group.tileEl || e.to.group.tileEl)); });
  }

  /* ------------------------------------------------------------------ legend and outline */

  function buildLegend(model, container, chart) {
    var cfg = model.config.legend || {};
    if (cfg === false) return;
    var labels = cfg.labels || {};
    var kindsUsed = [], edgesUsed = [], domainsUsed = [];
    model.nodes.forEach(function (n) { if (kindsUsed.indexOf(n.kind) < 0) kindsUsed.push(n.kind); });
    model.edges.forEach(function (e) { if (edgesUsed.indexOf(e.kind) < 0) edgesUsed.push(e.kind); });
    var domains = model.config.domains || {};
    Object.keys(domains).forEach(function (d) {
      var used = model.nodes.some(function (n) { return n.cfg.domain === d; }) || model.groups.some(function (g) { return g.cfg.domain === d || g.cfg.tone === d; });
      if (used) domainsUsed.push(d);
    });
    var wrapEl = h("div", { className: "fs-legend", role: "list", "aria-label": "Legend" }, container);
    function section(title) {
      var s = h("div", { className: "fs-legend-section", role: "listitem" }, wrapEl);
      h("div", { className: "fs-legend-title" }, s, title);
      return h("ul", { className: "fs-legend-items" }, s);
    }
    var shapes = section(cfg.shapesTitle || "Shapes");
    Object.keys(KINDS).filter(function (k) { return kindsUsed.indexOf(k) >= 0; }).forEach(function (k) {
      var li = h("li", null, shapes);
      var sample = model.nodes.filter(function (n) { return n.kind === k; })[0];
      li.innerHTML = glyphNode(KINDS[k].shape, sample ? sample.tone : (DEFAULT_TONE_FOR_KIND[k] || "frost")) + "<span>" + escapeHtml(labels[k] || KINDS[k].label) + "</span>";
    });
    var lines = section(cfg.edgesTitle || "Connectors");
    Object.keys(EDGE_KINDS).filter(function (k) { return edgesUsed.indexOf(k) >= 0; }).forEach(function (k) {
      var li = h("li", null, lines);
      li.innerHTML = '<svg class="fs-legend-glyph" viewBox="0 0 34 12" aria-hidden="true"><g class="fs-edge fs-edge-' + k + '"><path class="fs-edge-line" d="M2,6 H26"/><path class="fs-legend-arrow" d="M25,2.5 L32,6 L25,9.5 Z"/></g></svg><span>' + escapeHtml(labels[k] || EDGE_KINDS[k].label) + "</span>";
    });
    if (domainsUsed.length) {
      var dom = section(cfg.domainsTitle || "Domains");
      domainsUsed.forEach(function (d) {
        var li = h("li", null, dom);
        li.innerHTML = glyphNode("rect", domains[d].tone || "frost") + "<span>" + escapeHtml(domains[d].label || d) + (domains[d].description ? ' <em>' + escapeHtml(domains[d].description) + "</em>" : "") + "</span>";
        // A domain with an introduction: its name opens it in the details panel.
        if (chart && domains[d].detail) {
          var name = li.lastChild, b = h("button", { type: "button", className: "fs-legend-link", "aria-label": "About " + (domains[d].label || d) }, li);
          while (name.firstChild) b.appendChild(name.firstChild);
          li.replaceChild(b, name);
          b.addEventListener("click", function () { chart.pause(); chart.showDomain(d); });
        }
      });
    }
  }

  function glyphNode(shape, tone) {
    var body;
    if (shape === "diamond") body = '<path class="fs-node-body" d="M17,1 L31,7 L17,13 L3,7 Z"/>';
    else if (shape === "bar") body = '<rect class="fs-node-body" x="3" y="5" width="28" height="4" rx="1"/>';
    else if (shape === "pill") body = '<rect class="fs-node-body" x="2" y="2" width="30" height="10" rx="5"/>';
    else if (shape === "doc") body = '<path class="fs-node-body" d="M3,2 H25 L31,6 V12 H3 Z"/>';
    else if (shape === "note") body = '<rect class="fs-node-body" x="2" y="2" width="30" height="10" rx="2"/>';
    else body = '<rect class="fs-node-body" x="2" y="2" width="30" height="10" rx="2"/>';
    return '<svg class="fs-legend-glyph" viewBox="0 0 34 14" aria-hidden="true"><g class="fs-node fs-shape-' + shape + " fs-tone-" + tone + '">' + body + "</g></svg>";
  }

  function buildOutline(model, container) {
    var details = h("details", { className: "fs-outline" }, container);
    h("summary", null, details, "Read this flow as text");
    model.groups.forEach(function (g) {
      if (!g.nodes.length) return;
      if (g.label) h("h4", null, details, g.label);
      var ol = h("ol", null, details);
      g.nodes.forEach(function (n) {
        if (n.shape === "bar") return;
        var li = h("li", null, ol);
        li.innerHTML = "<strong>" + escapeHtml(n.label) + "</strong>" + (n.sub ? ", " + escapeHtml(n.sub) : "");
        var outs = n.outs.filter(function (e) { return e.to.shape !== "bar"; }).concat(
          n.outs.filter(function (e) { return e.to.shape === "bar"; }).reduce(function (acc, e) { return acc.concat(e.to.outs); }, []));
        if (outs.length) {
          var ul = h("ul", null, li);
          outs.forEach(function (e) {
            h("li", null, ul, (e.label ? e.label + ": " : "") + EDGE_KINDS[e.kind].label.toLowerCase() + " to " + (e.to.label || e.to.id));
          });
        }
      });
    });
  }

  /* ------------------------------------------------------------------ instance */

  var counter = 0;

  /* How a chart sits in its host. standalone is the full page with its own
     heading; expanded fills an article or panel without one; compact sits
     beside prose with fewer controls. The details dock follows the chart. */
  var PRESENTATIONS = {
    standalone: {},
    expanded: { header: false },
    compact: { header: false, legend: false, outline: false, controls: { zoom: false, fit: false } }
  };
  var CONTROLS = { scenarios: true, playback: true, zoom: true, fit: true, fullscreen: true };

  /* Host options win over the host's presentation preset, which wins over the config's own
     presentation block, so a page can always override what a config asks for. */
  function resolveOptions(options, pres) {
    pres = pres || {};
    var name = PRESENTATIONS[options.presentation] ? options.presentation : "standalone";
    var preset = PRESENTATIONS[name];
    var fromConfig = {};
    ["legend", "outline", "minimap"].forEach(function (k) { if (typeof pres[k] === "boolean") fromConfig[k] = pres[k]; });
    var out = Object.assign(fromConfig, preset, options, { presentation: name });
    if (options.controls === false || (options.controls === undefined && preset.controls === undefined && pres.controls === false)) out.controls = false;
    else out.controls = Object.assign({}, CONTROLS, typeof pres.controls === "object" ? pres.controls : null, preset.controls, options.controls);
    return out;
  }
  /* The config's presentation block: zoom settings fill the matching top-level fields. */
  function withPresentation(config) {
    var pres = config.presentation;
    if (!pres || typeof pres !== "object") return config;
    var out = Object.assign({}, config), zoom = pres.zoom || {};
    if (out.view === undefined && pres.view) out.view = pres.view;
    if (out.readScale === undefined && zoom.read) out.readScale = zoom.read;
    if (out.minScale === undefined && zoom.min != null) out.minScale = zoom.min;
    if (out.maxScale === undefined && zoom.max) out.maxScale = zoom.max;
    if (out.tileScale === undefined && zoom.tiles != null) out.tileScale = zoom.tiles;
    if (out.detailScale === undefined && zoom.detail) out.detailScale = zoom.detail;
    return out;
  }
  var DENSITY = { compact: 0.72, comfortable: 1, spacious: 1.25 };

  function FlowChart(host, config, options) {
    this.host = host;
    this.options = options || {};
    this.uid = "fs" + (++counter);
    this.selected = null;
    this.render(config);
  }

  FlowChart.prototype.render = function (config) {
    var self = this;
    this.stop();
    this.unbind();
    this.destroyed = false;
    config = withPresentation(config);
    var pres = config.presentation || {};
    this.opts = resolveOptions(this.options, pres);
    this.panel = pres.panel === "below" || pres.panel === "overlay" ? pres.panel : "dock";
    this.host.classList.toggle("fs-panel-below", this.panel === "below");
    this.host.classList.toggle("fs-panel-overlay", this.panel === "overlay");
    this.host.classList.add("fs-root");
    this.host.setAttribute("data-fs-presentation", this.opts.presentation);
    var report = validate(config);
    this.report = report;
    if (report.errors.length) {
      this.renderToken = (this.renderToken || 0) + 1;
      this.host.innerHTML = "";
      var box = h("div", { className: "fs-error", role: "alert" }, this.host);
      h("strong", null, box, "This flow config has problems:");
      var ul = h("ul", null, box);
      report.errors.forEach(function (m) { h("li", null, ul).innerHTML = inline(m); });
      if (this.options.onReport) this.options.onReport(report);
      return;
    }
    var cs = getComputedStyle(this.host);
    var sans = cs.getPropertyValue("--cortex-font-sans").trim() || "ui-sans-serif, system-ui, sans-serif";
    var mono = cs.getPropertyValue("--cortex-font-mono").trim() || "ui-monospace, Menlo, Consolas, monospace";
    var display = cs.getPropertyValue("--cortex-font-display").trim() || "Almendra, Georgia, serif";
    var model = buildModel(config, {
      title: "500 14px " + sans, sub: "11.5px " + mono, edge: "11px " + mono, group: "19px " + display
    });
    model.uid = this.uid;
    // The space the chart will have, so groups can be arranged to read at a good size.
    var hostW = this.host.clientWidth || (root.innerWidth || 1200);
    model.docked = this.panel === "dock" && hostW >= 960;
    model.density = DENSITY[pres.density] || 1;
    model.viewW = (model.docked ? hostW - DOCK_WIDTH : hostW) - 4;
    model.viewH = screenHeight();
    this.model = model;
    sizeNodes(model);
    var token = this.renderToken = (this.renderToken || 0) + 1;
    if (elkAvailable()) {
      if (!this.drawn) { this.host.innerHTML = ""; h("div", { className: "fs-loading", role: "status" }, this.host, "Laying out the chart\u2026"); }
      layoutElk(model).then(function () {
        if (token !== self.renderToken) return;
        self.host.innerHTML = "";
        self.draw(config, model, report);
      }, function (err) {
        if (token !== self.renderToken) return;
        if (root.console) console.warn("Flow Storm: ELK layout failed, using the built-in layout.", err);
        self.host.innerHTML = "";
        self.legacyLayout(model);
        self.draw(config, model, report);
      });
      return;
    }
    this.host.innerHTML = "";
    this.legacyLayout(model);
    this.draw(config, model, report);
  };

  FlowChart.prototype.legacyLayout = function (model) {
    model.groups.forEach(function (g) { if (g.nodes.length) layoutGroup(g, model); });
    layoutCanvas(model);
    var router = new Router(model);
    var order = model.edges.slice().sort(function (a, b) {
      var w = function (e) { return (e.internal ? 0 : 2) + (e.soft ? 1 : 0) + (e.isBack ? 1 : 0); };
      return w(a) - w(b) || dist(a.from, a.to) - dist(b.from, b.to);
    });
    order.forEach(function (e) { e.points = router.route(e); });
    nudge(model.edges);
    placeLabels(model);
  };

  FlowChart.prototype.draw = function (config, model, report) {
    var self = this;
    this.drawn = true;
    this.config = config;
    this.model = model;
    this.stepIndex = -1;

    // Page chrome around the chart.
    if (config.title && this.opts.header !== false) {
      var head = h("header", { className: "fs-header" }, this.host);
      if (config.eyebrow) h("div", { className: "fs-eyebrow" }, head, config.eyebrow);
      var h1 = h(this.options.headingLevel || "h2", { className: "fs-title" }, head);
      h1.innerHTML = inline(config.title);
      if (config.lead) { var lead = h("div", { className: "fs-lead" }, head); lead.innerHTML = markdown(config.lead); }
    }
    var layout = h("div", { className: "fs-layout" }, this.host);
    var main = h("div", { className: "fs-main" }, layout);
    this.main = main;
    this.toolbar = h("div", { className: "fs-toolbar", role: "toolbar", "aria-label": "Chart controls" }, main);
    this.caption = h("div", { className: "fs-caption", "aria-live": "polite", hidden: true }, main);
    // The chart and its details dock share one frame.
    var stage = h("div", { className: "fs-stage" }, main);
    this.stage = stage;
    var figure = h("figure", { className: "fs-figure" }, stage);
    this.viewport = h("div", { className: "fs-viewport" }, figure);
    // In screen view the step caption floats over the chart, so playback never pushes it off screen.
    if (model.screen) { figure.appendChild(this.caption); this.caption.classList.add("fs-caption-float"); }
    else this.caption.classList.add("fs-caption-sticky");
    var svg = el("svg", { "class": "fs-svg", role: "group", "aria-label": config.ariaLabel || config.title || "Flowchart", xmlns: SVGNS }, this.viewport);
    this.svg = svg;
    drawChart(model, svg);
    if (config.caption) { var fc = h("figcaption", { className: "fs-figcaption" }, figure); fc.innerHTML = inline(config.caption); }
    var aside = h("aside", { className: "fs-dock", "aria-label": "Step details" }, stage);
    // The map sits at the head of the dock, outside the chart, so it never covers a step.
    if (model.screen && this.opts.minimap !== false) this.buildMinimap(aside);
    this.details = h("div", { className: "fs-details", "aria-live": "polite" }, aside);
    // A [text](#node:id) link in a detail selects that step.
    this.details.addEventListener("click", function (ev) {
      var a = ev.target.closest && ev.target.closest("[data-fs-node]");
      if (!a) return;
      ev.preventDefault();
      self.showNode(self.model.nodeById[a.getAttribute("data-fs-node")]);
    });
    var below = h("div", { className: "fs-below" }, main);
    if (this.opts.legend !== false) buildLegend(model, below, this);
    if (this.opts.outline !== false) buildOutline(model, below);

    this.view = { x: 0, y: 0, w: model.width, h: model.height };
    // The toolbar comes first: the frame is sized so the two fit the window together.
    this.buildToolbar();
    this.fit();
    this.bind();
    // A config with an overview and no `select` opens on the overview; otherwise on a step.
    if (!(config.select && model.nodeById[config.select]) && config.overview) this.showOverview();
    else {
      var first = (config.select && model.nodeById[config.select]) || model.nodes.filter(function (n) { return n.kind === "start"; })[0] || model.nodes[0];
      this.select(first.id, { quiet: true });
    }
    if (this.options.onReport) this.options.onReport(report);
    if (this.options.onRender) this.options.onRender(this);
    if (config.autoplay && config.scenarios && config.scenarios.length && !prefersReducedMotion()) this.play();
  };

  FlowChart.prototype.buildToolbar = function () {
    var self = this, bar = this.toolbar, cfg = this.config, show = this.opts.controls || {};
    if (!this.opts.controls) bar.hidden = true;
    function button(label, icon, onClick, variant, extra) {
      var attrs = { type: "button", className: "cortex-button fs-button", "data-variant": variant || "primary", "data-size": "small" };
      if (!label) attrs["data-icon-only"] = "";
      var b = h("button", Object.assign(attrs, extra || {}), bar);
      var face = h("span", { className: "cortex-button__face" }, b);
      if (icon) face.innerHTML = iconHtml(icon, "fs-icon");
      if (label) h("span", null, face, label);
      b.addEventListener("click", onClick);
      return b;
    }
    var scenarios = cfg.scenarios || [];
    this.scenarioIndex = 0;
    this.scenarioNote = null;
    if (scenarios.length && show.scenarios) {
      var group = h("div", { className: "cortex-radio-group fs-segment", role: "radiogroup", "aria-label": "Scenario", "data-segmented": "true" }, bar);
      this.scenarioButtons = scenarios.map(function (s, i) {
        var name = s.label || "Scenario " + (i + 1);
        var choice = h("label", { className: "cortex-choice", title: s.description || "" }, group);
        var b = h("button", { type: "button", role: "radio", className: "cortex-radio", "aria-label": name, "aria-checked": i === 0 ? "true" : "false", "data-state": i === 0 ? "checked" : "unchecked", tabIndex: i === 0 ? 0 : -1 }, choice);
        h("span", null, choice, name);
        b.addEventListener("click", function () { self.useScenario(i); });
        return b;
      });
      group.addEventListener("keydown", function (ev) {
        var forward = ev.key === "ArrowRight" || ev.key === "ArrowDown";
        if (!forward && ev.key !== "ArrowLeft" && ev.key !== "ArrowUp") return;
        var list = self.scenarioButtons, at = list.indexOf(ev.target);
        if (at < 0) return;
        ev.preventDefault();
        var next = list[(at + (forward ? 1 : -1) + list.length) % list.length];
        next.focus(); next.click();
      });
      // The picked scenario's description, on its own line under the picker.
      if (scenarios.some(function (s) { return s.description; })) {
        var noteId = this.uid + "-scenario-note";
        this.scenarioNote = h("div", { className: "fs-scenario-note", id: noteId }, bar);
        h("p", null, this.scenarioNote);
        group.setAttribute("aria-describedby", noteId);
        this.showScenarioNote();
      }
    }
    if (scenarios.length && show.playback) {
      this.playButton = button("Play", "play", function () { self.playing ? self.pause() : self.play(); }, "primary");
      button("", "step-back", function () { self.step(-1); }, "primary", { "aria-label": "Previous step", title: "Previous step" });
      button("", "step-forward", function () { self.step(1); }, "primary", { "aria-label": "Next step", title: "Next step" });
      button("", "rotate-ccw", function () { self.restart(); }, "primary", { "aria-label": "Reset scenario", title: "Reset scenario" });
      this.counter = h("span", { className: "fs-counter", "aria-live": "off" }, bar, "");
    }
    h("span", { className: "fs-toolbar-spacer" }, bar);
    if (show.zoom) {
      button("", "zoom-in", function () { self.zoom(1 / 1.25); }, "primary", { "aria-label": "Zoom in", title: "Zoom in" });
      button("", "zoom-out", function () { self.zoom(1.25); }, "primary", { "aria-label": "Zoom out", title: "Zoom out" });
    }
    if (show.fit) button("Fit", "scan", function () { self.fit(true, "whole"); }, "primary", { title: "Fit the whole chart" });
    if (this.opts.expandHref) {
      // Icon only, like full screen, so the toolbar keeps one row while a scenario plays.
      var expandLabel = this.opts.expandLabel || "Open the full chart";
      var link = h("a", { className: "cortex-button fs-button", href: this.opts.expandHref, "data-variant": "primary", "data-size": "small", "data-icon-only": "", title: expandLabel, "aria-label": expandLabel }, bar);
      h("span", { className: "cortex-button__face" }, link).innerHTML = iconHtml("external-link", "fs-icon");
    }
    if (show.fullscreen && this.host.requestFullscreen) button("", "maximize", function () { self.fullscreen(); }, "primary", { "aria-label": "Full screen", title: "Full screen" });
    if (this.options.toolbarExtra) this.options.toolbarExtra(bar, button);
  };

  /* Viewport: fit, zoom, pan. */
  FlowChart.prototype.applyView = function () {
    var v = this.view;
    this.svg.setAttribute("viewBox", v.x.toFixed(1) + " " + v.y.toFixed(1) + " " + v.w.toFixed(1) + " " + v.h.toFixed(1));
    this.updateZoomTier();
    var o = this.model.screen && this.overview;
    this.viewport.classList.toggle("fs-zoomed", o ? v.w < o.w - 1 : (v.w < this.model.width - 1 || v.h < this.model.height - 1));
    if (this.minimap) {
      var whole = !o || v.w >= o.w - 1;
      this.minimap.hidden = whole;
      this.mapView.setAttribute("x", v.x.toFixed(1)); this.mapView.setAttribute("y", v.y.toFixed(1));
      this.mapView.setAttribute("width", v.w.toFixed(1)); this.mapView.setAttribute("height", v.h.toFixed(1));
    }
  };
  /* Semantic zoom, off unless a config asks for it. By default every zoom level, fit included,
     draws the whole flowchart in full detail. A config that sets presentation.zoom.tiles
     collapses each named domain to one summary tile below that scale; one that sets
     presentation.zoom.detail hides the identifiers and connector labels below that scale. */
  FlowChart.prototype.zoomTier = function () {
    var cfg = this.config, v = this.view;
    var k = (this.viewport.clientWidth || v.w) / v.w;
    if (cfg.tileScale != null && k < cfg.tileScale) return "domains";
    if (cfg.detailScale != null && k < cfg.detailScale) return "steps";
    return "detail";
  };
  FlowChart.prototype.updateZoomTier = function () {
    var tier = this.zoomTier();
    if (tier === this.tier) return;
    var lift = tier === "domains", layers = this.model.layers;
    if (layers && (lift || this.tier === "domains")) {
      this.model.edges.forEach(function (e) { if (e.crossDomain) (lift ? layers.links : layers.edges).appendChild(e.el); });
    }
    this.tier = tier;
    this.svg.setAttribute("data-zoom", tier);
    this.markTiles();
  };
  /* The tile of the domain holding the selected or playing step is lit. */
  FlowChart.prototype.markTiles = function () {
    var g = this.selected && this.selected.group;
    this.model.visibleGroups.forEach(function (x) { if (x.tileEl) x.tileEl.classList.toggle("is-active", x === g); });
  };
  /* Open a domain: bring it up to a scale where its steps read, centred, or anchored at its
     top-left corner (or on the given step) when it is larger than the view. */
  FlowChart.prototype.zoomToGroup = function (g, n) {
    var m = this.model, v = this.view, cfg = this.config, pad = 40;
    var W = this.viewport.clientWidth || v.w, H = W * v.h / v.w;
    var detail = Math.min(cfg.detailScale || 0.66, cfg.minScale == null ? 0.7 : cfg.minScale);
    var k = Math.min(W / (g.w + pad * 2), H / (g.h + pad * 2));
    k = clamp(k, Math.max(detail * 1.02, readScale(cfg)), cfg.maxScale || 1.1);
    var w = W / k, hh = H / k;
    var x = g.w + pad * 2 <= w ? g.x + g.w / 2 - w / 2 : n ? clamp(n.x - w / 2, g.x - pad, g.x + g.w + pad - w) : g.x - pad;
    var y = g.h + pad * 2 <= hh ? g.y + g.h / 2 - hh / 2 : n ? clamp(n.y - hh / 2, g.y - pad, g.y + g.h + pad - hh) : g.y - pad;
    this.wideFit = false;
    this.viewport.classList.remove("fs-wide");
    this.setView({ x: clamp(x, Math.min(0, m.width - w), Math.max(0, m.width - w)), y: clamp(y, Math.min(0, m.height - hh), Math.max(0, m.height - hh)), w: w, h: hh }, true);
  };
  FlowChart.prototype.fit = function (animate, mode) {
    if (this.destroyed || !this.viewport) return;
    var m = this.model;
    this.view = { x: 0, y: 0, w: m.width, h: m.height };
    var full = this.host.matches(":fullscreen");
    var maxScale = this.config.maxScale || 1.1;
    this.host.classList.toggle("fs-screen", !!m.screen);
    if (m.screen) return this.fitScreen(full, animate, mode);
    // A chart narrower than the page keeps its frame tight around it, details dock alongside.
    var hostW = this.host.clientWidth || m.width;
    var docked = hostW >= 960;
    var dockW = docked ? DOCK_WIDTH : 0;
    if (!full && m.width * maxScale + dockW + 2 < hostW) this.main.style.maxWidth = Math.ceil(m.width * maxScale + dockW + 2) + "px";
    else this.main.style.maxWidth = "";
    var box = this.viewport.getBoundingClientRect();
    var width = box.width || m.width;
    var scale = Math.min(maxScale, width / m.width);
    if (full) scale = Math.min(scale, ((root.innerHeight || 900) - 120) / m.height);
    // A chart too wide to read at this width keeps a readable scale and pans sideways.
    // Only a config that sets a minimum scale keeps a wide chart at it and pans sideways.
    var minScale = this.config.minScale;
    this.wideFit = !full && minScale != null && scale < minScale;
    if (this.wideFit) {
      scale = minScale;
      this.view.w = width / scale;
      var focus = this.selected || (this.config.select && this.model.nodeById[this.config.select]);
      if (focus) this.view.x = clamp(focus.x - this.view.w / 2, 0, m.width - this.view.w);
    }
    this.viewport.classList.toggle("fs-wide", this.wideFit);
    this.viewport.style.height = Math.round(m.height * scale) + "px";
    this.applyView();
  };
  /* Screen view. The frame is never taller than the chart at its whole-chart scale, so a fitted
     chart has no empty band above or below it. Every chart opens whole; where its labels are too
     small to read, semantic zoom shows each domain as a summary tile, and playback brings each
     step up to reading scale. mode "whole" fits the chart, "read" shows reading scale. */
  FlowChart.prototype.fitScreen = function (full, animate, mode) {
    var m = this.model, cfg = this.config;
    this.main.style.maxWidth = "";
    this.wideFit = false;
    this.viewport.classList.remove("fs-wide");
    var box = this.viewport.getBoundingClientRect();
    var width = box.width || m.width;
    var limit = full ? (root.innerHeight || 900) - 120 : this.frameLimit();
    var scale = Math.min(cfg.maxScale || 1.1, width / m.width, limit / m.height);
    var height = full ? limit : Math.min(limit, Math.ceil(m.height * scale));
    this.viewport.style.height = Math.round(height) + "px";
    var vw = width / scale, vh = height / scale;
    this.overview = { x: (m.width - vw) / 2, y: 0, w: vw, h: vh };
    this.overviewScale = scale;
    var read = readScale(cfg);
    mode = mode || this.screenMode || "whole";
    if (scale >= read * 0.85) mode = "whole";
    this.screenMode = mode;
    if (mode === "whole") return this.setView(this.overview, !!animate);
    // Reading scale, anchored on the selected step's group so its neighbours sit in view.
    var rw = width / read, rh = height / read;
    var n = this.selected || (cfg.select && m.nodeById[cfg.select]) || m.nodes.filter(function (x) { return x.kind === "start"; })[0] || m.nodes[0];
    var g = n && n.group && n.group.frame ? n.group : null;
    var ax = g ? Math.min(g.x - 16, n.x - rw / 2) : n.x - rw / 2;
    var ay = g ? Math.min(g.y - 16, n.y - rh / 2) : n.y - rh / 2;
    this.setView({ x: clamp(ax, 0, Math.max(0, m.width - rw)), y: clamp(ay, 0, Math.max(0, m.height - rh)), w: rw, h: rh }, !!animate);
  };
  /* The map of the whole chart, shown in the dock while the view is closer than the whole chart. */
  FlowChart.prototype.buildMinimap = function (dock) {
    var self = this, m = this.model;
    var wrap = h("div", { className: "fs-minimap", "aria-hidden": "true", title: "Map of the whole chart: click or drag to move the view" }, dock);
    wrap.style.aspectRatio = m.width + " / " + m.height;
    var svg = el("svg", { viewBox: "0 0 " + m.width + " " + m.height, preserveAspectRatio: "xMidYMid meet" }, wrap);
    m.visibleGroups.forEach(function (g) {
      if (g.frame) el("rect", { x: g.x, y: g.y, width: g.w, height: g.h, rx: 14, "class": "fs-minimap-group fs-tone-" + g.tone }, svg);
    });
    m.nodes.forEach(function (n) {
      if (n.shape === "bar") return;
      n.mapEl = el("rect", { x: n.x - n.w / 2, y: n.y - n.h / 2, width: n.w, height: n.h, rx: 6, "class": "fs-minimap-node fs-tone-" + n.tone }, svg);
    });
    this.mapView = el("rect", { "class": "fs-minimap-view", rx: 10 }, svg);
    this.minimap = wrap;
    var moving = false;
    function go(ev) {
      var r = svg.getBoundingClientRect();
      var k = Math.max(m.width / r.width, m.height / r.height);
      var ox = (r.width - m.width / k) / 2, oy = (r.height - m.height / k) / 2;
      var x = (ev.clientX - r.left - ox) * k, y = (ev.clientY - r.top - oy) * k;
      var v = self.view;
      cancelAnimationFrame(self._anim);
      self.view = { x: clamp(x - v.w / 2, Math.min(0, m.width - v.w), Math.max(0, m.width - v.w)), y: clamp(y - v.h / 2, Math.min(0, m.height - v.h), Math.max(0, m.height - v.h)), w: v.w, h: v.h };
      self.applyView();
    }
    wrap.addEventListener("pointerdown", function (ev) { if (ev.button !== 0) return; moving = true; self.pause(); wrap.setPointerCapture(ev.pointerId); go(ev); ev.preventDefault(); });
    wrap.addEventListener("pointermove", function (ev) { if (moving) go(ev); });
    wrap.addEventListener("pointerup", function () { moving = false; });
    wrap.addEventListener("pointercancel", function () { moving = false; });
  };
  /* Move the view, easing between the old and new box unless motion is reduced. */
  FlowChart.prototype.setView = function (target, animate) {
    var self = this, from = this.view;
    cancelAnimationFrame(this._anim);
    if (!animate || !from || prefersReducedMotion()) { this.view = Object.assign({}, target); this.applyView(); return; }
    var t0 = null, dur = 420;
    var step = function (t) {
      if (self.destroyed || !self.svg) return;
      if (t0 === null) t0 = t;
      var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      self.view = {
        x: from.x + (target.x - from.x) * e, y: from.y + (target.y - from.y) * e,
        w: from.w + (target.w - from.w) * e, h: from.h + (target.h - from.h) * e
      };
      self.applyView();
      if (k < 1) self._anim = requestAnimationFrame(step);
    };
    this._anim = requestAnimationFrame(step);
  };
  /* Where the page lets the reader see: the nearest scrolling ancestor, less any bar fixed or
     stuck to the top of the window that is not part of the chart. */
  function scrollParent(node) {
    for (var e = node && node.parentElement; e && e !== document.body && e !== document.documentElement; e = e.parentElement) {
      var oy = getComputedStyle(e).overflowY;
      if ((oy === "auto" || oy === "scroll" || oy === "overlay") && e.scrollHeight > e.clientHeight + 1) return e;
    }
    return document.scrollingElement || document.documentElement;
  }
  function topInset(host) {
    var inset = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    var hits = document.elementsFromPoint ? document.elementsFromPoint((root.innerWidth || 800) / 2, 1) : [];
    hits.forEach(function (e) {
      if (host.contains(e)) return;
      for (var a = e; a && a !== document.body; a = a.parentElement) {
        var pos = getComputedStyle(a).position;
        if (pos !== "fixed" && pos !== "sticky") continue;
        var r = a.getBoundingClientRect();
        if (r.top <= 1 && r.bottom < (root.innerHeight || 800) / 3) inset = Math.max(inset, r.bottom);
        break;
      }
    });
    return inset;
  }
  function visibleRegion(scroller, host) {
    var H = root.innerHeight || 800, inset = topInset(host);
    if (scroller === document.scrollingElement || scroller === document.documentElement) return { top: inset, bottom: H };
    var r = scroller.getBoundingClientRect();
    return { top: Math.max(0, r.top, inset), bottom: Math.min(H, r.bottom) };
  }

  /* The tallest screen frame that fits the part of the page the reader sees with the toolbar
     above it, so the controls and the whole frame are in view together. */
  FlowChart.prototype.frameLimit = function () {
    if (!this.stage) return screenHeight();
    var R = visibleRegion(scrollParent(this.stage), this.host);
    var bar = this.toolbar ? this.toolbar.offsetHeight + 12 : 0;
    return clamp(R.bottom - R.top - bar - 24, 420, 1100);
  };
  /* A playback step must be readable where the reader is looking: the step, the line into it
     and its caption all in the window. The camera brings the step up to reading size and clear
     of the caption inside the frame; then, if the frame does not sit in the window, the page
     scrolls it there. Nothing moves the page while the chart is entirely out of view. */
  var STEP_PAD = 16, STEP_LEAD = 44;
  FlowChart.prototype.followStep = function (n, legs) {
    if (!n || !this.viewport) return;
    var full = this.host.matches(":fullscreen");
    var scroller = full ? null : scrollParent(this.stage);
    var R = full ? { top: 0, bottom: root.innerHeight || 800 } : visibleRegion(scroller, this.host);
    this.host.style.setProperty("--fs-sticky-top", (scroller && scroller !== document.scrollingElement && scroller !== document.documentElement ? Math.max(0, R.top - scroller.getBoundingClientRect().top) : R.top) + "px");
    var F = this.viewport.getBoundingClientRect();
    var tv = this.stepView(n, legs, F, R);
    if (tv) this.setView(tv, true); else tv = this.view;
    var stage = this.stage.getBoundingClientRect();
    if (full || stage.bottom <= R.top || stage.top >= R.bottom) return this.placeCaption();
    var k = F.width / tv.w;
    var top = F.top + (n.y - n.h / 2 - tv.y) * k - STEP_LEAD, bottom = F.top + (n.y + n.h / 2 - tv.y) * k + STEP_PAD;
    var floating = this.caption.classList.contains("fs-caption-float");
    var capH = this.caption.hidden ? 0 : this.caption.offsetHeight + 14;
    var room = R.bottom - R.top, d = 0;
    var T = this.toolbar ? Math.min(this.toolbar.getBoundingClientRect().top, F.top) : F.top;
    if (floating && F.height <= room) {
      // The frame fits the window: bring the whole frame in, caption and all, and the
      // toolbar above it when the two fit together.
      var head = F.bottom - T <= room - 16 ? T : F.top;
      if (head < R.top + 8) d = head - R.top - 8;
      else if (F.bottom > R.bottom - 8) d = Math.min(F.bottom - R.bottom + 8, head - R.top - 8);
    } else {
      // Taller than the window: bring the step in, clear of the caption.
      var lo = R.top + (floating ? 0 : capH), hi = R.bottom - (floating ? capH : 0);
      if (top < lo || bottom > hi) d = (top + bottom) / 2 - (lo + hi) / 2;
      if (floating) d = clamp(d, F.top - R.top, Math.max(F.top - R.top, F.bottom - R.bottom));
    }
    if (Math.abs(d) >= 1) {
      var opts = { top: d, behavior: prefersReducedMotion() ? "auto" : "smooth" };
      if (scroller === document.scrollingElement || scroller === document.documentElement) root.scrollBy(opts); else scroller.scrollBy(opts);
    }
    this.placeCaption();
  };
  /* The view that shows step n at reading size, with the line into it in view and nothing of it
     under the floating caption. Null when the current view already does. */
  FlowChart.prototype.stepView = function (n, legs, F, R) {
    var m = this.model, v = this.view, cfg = this.config;
    if (!F.width || !v) return null;
    var o = this.overview || { x: 0, y: 0, w: m.width, h: m.height };
    var read = readScale(cfg), k = F.width / v.w;
    var w = v.w, h = v.h;
    if (k < read * 0.85) {
      // Too small to read: come in to reading size, or as close as the whole chart allows.
      w = Math.min(v.w, F.width / read);
      h = w * (F.height / F.width);
      k = F.width / w;
    }
    // The part of the frame the reader will see, in frame pixels.
    var floating = this.caption.classList.contains("fs-caption-float") && !this.caption.hidden;
    var capW = floating ? this.caption.offsetWidth + 28 : 0, capH = floating ? this.caption.offsetHeight + 28 : 0;
    var visTop = 0, visBottom = F.height;
    if (F.height > R.bottom - R.top) visBottom = Math.min(F.height, R.bottom - R.top);
    // The step and the bend just before it, so the line into it shows.
    var box = { x1: n.x - n.w / 2, y1: n.y - n.h / 2, x2: n.x + n.w / 2, y2: n.y + n.h / 2 };
    var last = legs && legs.length ? legs[legs.length - 1] : null;
    var into = last && last.filter(function (e) { return e.to === n; })[0];
    if (into && into.points && into.points.length > 1) {
      var bend = into.points[into.points.length - 2], reach = (STEP_LEAD * 3) / k;
      box.x1 = Math.min(box.x1, clamp(bend.x, n.x - reach, n.x + reach)); box.x2 = Math.max(box.x2, clamp(bend.x, n.x - reach, n.x + reach));
      box.y1 = Math.min(box.y1, clamp(bend.y, n.y - reach, n.y + reach)); box.y2 = Math.max(box.y2, clamp(bend.y, n.y - reach, n.y + reach));
    }
    var x = w === v.w ? v.x : n.x - w / 2, y = w === v.w ? v.y : n.y - h / 2;
    var pad = STEP_PAD / k;
    var left = box.x1 - pad, right = box.x2 + pad, topY = box.y1 - pad, botY = box.y2 + pad;
    // Horizontal: inside the frame.
    if (right - left > w) x = (box.x1 + box.x2) / 2 - w / 2;
    else if (left < x) x = left; else if (right > x + w) x = right - w;
    // Vertical: inside what the reader sees, and above the caption where the two would overlap.
    var under = floating && (left - x) * k < capW;
    var visH = (visBottom - visTop - (under ? capH : 0)) / k;
    var vy = y + visTop / k;
    if (botY - topY > visH) vy = (box.y1 + box.y2) / 2 - visH / 2;
    else if (topY < vy) vy = topY; else if (botY > vy + visH) vy = botY - visH;
    y = vy - visTop / k;
    // Keep the chart in the frame, with room past its foot for the caption.
    x = clamp(x, Math.min(0, o.x, m.width - w), Math.max(0, m.width - w));
    y = clamp(y, Math.min(0, o.y), Math.max(0, m.height - h) + capH / k);
    if (w === v.w && Math.abs(x - v.x) < 0.5 && Math.abs(y - v.y) < 0.5) return null;
    return { x: x, y: y, w: w, h: h };
  };
  /* The floating caption sits at the foot of the part of the frame the reader sees, so a frame
     taller than the window still shows it. It is placed from the top of the box it is
     positioned in, which starts with the frame, so the details panel growing the figure below
     the frame cannot push it down. The reader's view ends at the foot of the scrolling area or
     the window, whichever comes first. */
  FlowChart.prototype.placeCaption = function () {
    var cap = this.caption;
    if (!cap || !cap.classList.contains("fs-caption-float")) return;
    var F = this.viewport.getBoundingClientRect();
    var P = (cap.offsetParent || this.viewport).getBoundingClientRect();
    var H = root.innerHeight || 800, viewBottom = H;
    if (!this.host.matches(":fullscreen")) {
      var sc = scrollParent(this.stage);
      if (sc !== document.scrollingElement && sc !== document.documentElement) viewBottom = Math.min(H, sc.getBoundingClientRect().bottom);
    }
    var capH = cap.offsetHeight, foot = Math.min(F.bottom, viewBottom);
    var highest = F.top - P.top + 14, lowest = F.bottom - P.top - capH - 14;
    cap.style.top = Math.round(clamp(foot - P.top - capH - 14, highest, Math.max(highest, lowest))) + "px";
    cap.style.bottom = "auto";
  };
  FlowChart.prototype.zoom = function (factor, cx, cy) {
    var v = this.view, m = this.model;
    this.wideFit = false;
    cancelAnimationFrame(this._anim);
    var nw = clamp(v.w * factor, m.width / 8, Math.max(m.width * 1.05, this.overview && m.screen ? this.overview.w : 0));
    var nh = nw * (v.h / v.w);
    if (cx === undefined) { cx = v.x + v.w / 2; cy = v.y + v.h / 2; }
    v.x = cx - (cx - v.x) * (nw / v.w);
    v.y = cy - (cy - v.y) * (nh / v.h);
    v.w = nw; v.h = nh;
    this.applyView();
  };
  FlowChart.prototype.centerOn = function (n) {
    var v = this.view, m = this.model;
    if (m.screen) {
      if (!this.overview || v.w >= this.overview.w - 1) return;
      return this.setView({ x: clamp(n.x - v.w / 2, 0, Math.max(0, m.width - v.w)), y: clamp(n.y - v.h / 2, 0, Math.max(0, m.height - v.h)), w: v.w, h: v.h }, true);
    }
    if (v.w >= m.width - 1 && v.h >= m.height - 1) return;
    // A wide chart shown at reading scale pans sideways only; the page scrolls it vertically.
    if (this.wideFit) { v.x = clamp(n.x - v.w / 2, 0, Math.max(0, m.width - v.w)); return this.applyView(); }
    v.x = clamp(n.x - v.w / 2, -v.w * 0.25, m.width - v.w * 0.75);
    v.y = clamp(n.y - v.h / 2, -v.h * 0.25, m.height - v.h * 0.75);
    this.applyView();
  };
  FlowChart.prototype.fullscreen = function () {
    var self = this;
    if (document.fullscreenElement) document.exitFullscreen();
    else this.host.requestFullscreen().then(function () { setTimeout(function () { self.fit(); }, 60); });
  };

  FlowChart.prototype.bind = function () {
    var self = this, svg = this.svg, model = this.model;
    model.nodes.forEach(function (n) {
      if (!n.el || n.shape === "bar") return;
      n.el.addEventListener("click", function (ev) { if (!self.dragged) { self.pause(); self.select(n.id); } ev.stopPropagation(); });
      n.el.addEventListener("keydown", function (ev) { self.onKey(ev, n); });
    });
    model.edges.forEach(function (e) {
      if (!e.el) return;
      var show = function () { self.hoverEdge(e, true); }, hide = function () { self.hoverEdge(e, false); };
      e.el.addEventListener("mouseenter", show); e.el.addEventListener("mouseleave", hide);
      if (e.labelEl) { e.labelEl.addEventListener("mouseenter", show); e.labelEl.addEventListener("mouseleave", hide); }
      e.el.addEventListener("click", function () { self.selectEdge(e); });
    });
    model.visibleGroups.forEach(function (g) {
      if (!g.tileEl) return;
      g.tileEl.addEventListener("click", function (ev) { ev.stopPropagation(); if (self.dragged) return; self.pause(); self.zoomToGroup(g); });
    });
    Array.prototype.forEach.call(svg.querySelectorAll(".fs-group-title-link"), function (t) {
      var id = t.getAttribute("data-domain");
      t.addEventListener("click", function (ev) { ev.stopPropagation(); if (self.dragged) return; self.pause(); self.showDomain(id); });
      t.addEventListener("keydown", function (ev) {
        if (ev.key !== "Enter" && ev.key !== " ") return;
        ev.preventDefault(); self.pause(); self.showDomain(id);
      });
    });
    // Escape in the chart leaves the selected step and shows the overview, when the config has one.
    this.viewport.addEventListener("keydown", function (ev) {
      if (ev.key !== "Escape" || !self.config.overview || !self.selected) return;
      self.pause(); self.showOverview();
    });
    // Tabbing onto a step that sits under its domain's tile opens the domain, so focus is never hidden.
    svg.addEventListener("focusin", function (ev) {
      if (self.tier !== "domains") return;
      var id = ev.target && ev.target.getAttribute && ev.target.getAttribute("data-node");
      var n = id && model.nodeById[id];
      if (n && n.group.tileEl) self.zoomToGroup(n.group, n);
    });
    var drag = null;
    this.viewport.addEventListener("pointerdown", function (ev) {
      if (!self.viewport.classList.contains("fs-zoomed") || ev.button !== 0) return;
      drag = { x: ev.clientX, y: ev.clientY, vx: self.view.x, vy: self.view.y, moved: false };
      self.dragged = false;
    });
    root.addEventListener("pointermove", this._move = function (ev) {
      if (!drag) return;
      var box = self.viewport.getBoundingClientRect();
      var k = self.view.w / box.width;
      var dx = ev.clientX - drag.x, dy = ev.clientY - drag.y;
      if (Math.abs(dx) + Math.abs(dy) > 4) { drag.moved = true; self.dragged = true; self.viewport.classList.add("fs-panning"); }
      if (!drag.moved) return;
      self.view.x = drag.vx - dx * k;
      if (self.wideFit) self.view.x = clamp(self.view.x, -40, self.model.width - self.view.w + 40);
      else self.view.y = drag.vy - dy * k;
      self.applyView();
    });
    root.addEventListener("pointerup", this._up = function () {
      if (!drag) return;
      drag = null;
      self.viewport.classList.remove("fs-panning");
      setTimeout(function () { self.dragged = false; }, 0);
    });
    this.viewport.addEventListener("wheel", function (ev) {
      if (!ev.ctrlKey && !ev.metaKey) return;
      ev.preventDefault();
      var box = self.viewport.getBoundingClientRect();
      var cx = self.view.x + (ev.clientX - box.left) / box.width * self.view.w;
      var cy = self.view.y + (ev.clientY - box.top) / box.height * self.view.h;
      self.zoom(ev.deltaY > 0 ? 1.12 : 1 / 1.12, cx, cy);
    }, { passive: false });
    // Refit when the room the chart has changes: the host's width (a panel opening, an article
    // column narrowing) or the height of the window or of the area that scrolls it. Until the
    // reader first touches the chart, every change, late fonts and page layout included, fits
    // the whole chart again, so it always opens whole and in view.
    this.touched = false;
    var touch = function () { self.touched = true; };
    this.host.addEventListener("pointerdown", touch, true);
    this.host.addEventListener("keydown", touch, true);
    this.host.addEventListener("wheel", touch, { capture: true, passive: true });
    var refit = function () {
      clearTimeout(self._rt);
      self._rt = setTimeout(function () {
        if (self.destroyed) return;
        if (!self.touched) self.fit(false, "whole");
        else if (self.model.screen || self.wideFit || !self.viewport.classList.contains("fs-zoomed")) self.fit();
      }, 120);
    };
    var roomKey = function () {
      var sc = scrollParent(self.stage);
      return self.host.clientWidth + "x" + Math.round(sc === document.scrollingElement || sc === document.documentElement ? (root.innerHeight || 0) : sc.clientHeight);
    };
    var lastRoom = roomKey();
    var check = function () { var k = roomKey(); if (k === lastRoom) return; lastRoom = k; refit(); };
    if (root.ResizeObserver) {
      this._observer = new root.ResizeObserver(check);
      this._observer.observe(this.host);
      var sc = scrollParent(this.stage);
      if (sc !== document.scrollingElement && sc !== document.documentElement) this._observer.observe(sc);
    }
    root.addEventListener("resize", this._resize = check);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (!self.touched) refit(); });
    // The page may still be settling when the chart first draws: fit once more after it does.
    requestAnimationFrame(function () { requestAnimationFrame(function () { if (!self.touched) refit(); }); });
    // Keep a floating caption at the foot of the part of the frame in the window.
    var queued = false;
    document.addEventListener("scroll", this._scroll = function () {
      if (queued || self.caption.hidden) return;
      queued = true;
      requestAnimationFrame(function () { queued = false; if (!self.destroyed) self.placeCaption(); });
    }, { capture: true, passive: true });
  };

  FlowChart.prototype.unbind = function () {
    clearTimeout(this._rt);
    if (this._scroll) document.removeEventListener("scroll", this._scroll, { capture: true });
    if (this._observer) this._observer.disconnect();
    if (this._move) root.removeEventListener("pointermove", this._move);
    if (this._up) root.removeEventListener("pointerup", this._up);
    if (this._resize) root.removeEventListener("resize", this._resize);
    this._observer = this._move = this._up = this._resize = null;
  };

  /* Safe to call more than once, and while an ELK layout is still running. */
  FlowChart.prototype.destroy = function () {
    if (this.destroyed) return;
    this.destroyed = true;
    this.stop();
    this.renderToken = (this.renderToken || 0) + 1;
    this.unbind();
    var doc = this.host.ownerDocument;
    if (doc && doc.fullscreenElement === this.host && doc.exitFullscreen) doc.exitFullscreen().catch(function () {});
    this.host.innerHTML = "";
    this.host.classList.remove("fs-root");
    this.host.removeAttribute("data-fs-presentation");
    this.model = this.svg = this.viewport = this.details = null;
  };

  FlowChart.prototype.onKey = function (ev, n) {
    var target = null;
    var LR = n.group.LR;
    var next = n.outs.filter(function (e) { return !e.soft; }).map(function (e) { return e.to; });
    var prev = n.ins.filter(function (e) { return !e.soft; }).map(function (e) { return e.from; });
    function skipBars(list, forward) {
      var out = [];
      list.forEach(function (m) {
        if (m.shape !== "bar") { out.push(m); return; }
        (forward ? m.outs.map(function (e) { return e.to; }) : m.ins.map(function (e) { return e.from; })).forEach(function (k) { out.push(k); });
      });
      return out;
    }
    if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); this.pause(); this.select(n.id); return; }
    if (ev.key === (LR ? "ArrowRight" : "ArrowDown")) target = skipBars(next, true)[0];
    if (ev.key === (LR ? "ArrowLeft" : "ArrowUp")) target = skipBars(prev, false)[0];
    if (ev.key === (LR ? "ArrowDown" : "ArrowRight") || ev.key === (LR ? "ArrowUp" : "ArrowLeft")) {
      var dir = ev.key === "ArrowRight" || ev.key === "ArrowDown" ? 1 : -1;
      var peers = n.group.nodes.filter(function (m) { return m.rank === n.rank && m.shape !== "bar"; }).sort(function (a, b) { return LR ? a.y - b.y : a.x - b.x; });
      target = peers[peers.indexOf(n) + dir];
    }
    if (target) { ev.preventDefault(); this.pause(); this.select(target.id); target.el.focus(); }
  };

  FlowChart.prototype.hoverEdge = function (e, on) {
    if (e.el) e.el.classList.toggle("is-hover", on);
    if (e.labelEl) e.labelEl.classList.toggle("is-hover", on);
  };

  FlowChart.prototype.select = function (id, opts) {
    var self = this, model = this.model, n = model.nodeById[id];
    if (!n || n.shape === "bar") return;
    opts = opts || {};
    this.selected = n;
    // Leaving a scenario to look at another step: pause, and say so where the step caption was.
    if (!opts.scenario && !opts.quiet && this.stepIndex >= 0 && this.scenario()) this.showDetour(n);
    this.svg.classList.add("has-selection");
    model.nodes.forEach(function (m) {
      var on = m === n;
      m.el.classList.toggle("is-selected", on);
      if (m.mapEl) m.mapEl.classList.toggle("is-selected", on);
      m.el.classList.remove("is-related");
      if (m.shape !== "bar") m.el.setAttribute("aria-pressed", on ? "true" : "false");
    });
    model.edges.forEach(function (e) {
      var rel = e.from === n || e.to === n;
      if (e.el) e.el.classList.toggle("is-related", rel);
      if (e.labelEl) e.labelEl.classList.toggle("is-related", rel);
      if (rel) { (e.from === n ? e.to : e.from).el.classList.add("is-related"); }
    });
    // Treat a bar next to the selection as a pass-through so its far side lights too.
    model.edges.forEach(function (e) {
      if (e.from.shape === "bar" && e.from.el.classList.contains("is-related") && (e.from.ins.some(function (x) { return x.from === n; }))) { if (e.el) e.el.classList.add("is-related"); e.to.el.classList.add("is-related"); }
      if (e.to.shape === "bar" && e.to.el.classList.contains("is-related") && (e.to.outs.some(function (x) { return x.to === n; }))) { if (e.el) e.el.classList.add("is-related"); e.from.el.classList.add("is-related"); }
    });
    this.renderDetails(n);
    this.markTiles();
    // A playback step is placed by followStep, which sees the caption and the page.
    if (!opts.quiet && !opts.scenario) {
      if (this.tier === "domains" && n.group.tileEl) this.zoomToGroup(n.group, n);
      else this.centerOn(n);
    }
    if (this.options.onSelect) this.options.onSelect(n, this);
  };

  FlowChart.prototype.showDetour = function (n) {
    var self = this, s = this.scenario(), index = this.stepIndex;
    this.pause();
    this.caption.hidden = false;
    this.caption.classList.add("is-detour");
    this.caption.innerHTML = '<span class="fs-caption-step">' + escapeHtml(s.label || "Scenario") + " · paused at step " + (index + 1) + " of " + s.steps.length + "</span>";
    var p = h("p", null, this.caption);
    p.appendChild(document.createTextNode("Showing " + n.label + ". "));
    var back = h("button", { type: "button", className: "fs-caption-back" }, p, "Back to step " + (index + 1));
    back.addEventListener("click", function () { self.goTo(index); self.setPlayLabel(); });
  };

  /* Keep the current scenario step on screen while it plays, if the chart is in view. */
  /* Select a step from the details panel and bring it into view. */
  FlowChart.prototype.showNode = function (n) {
    if (!n) return;
    this.pause();
    this.select(n.id);
    this.centerOn(n);
    this.revealNode(n);
    if (n.el) n.el.focus({ preventScroll: true });
  };
  FlowChart.prototype.revealNode = function (n) {
    if (!n.el || !this.stage) return;
    var r = this.stage.getBoundingClientRect(), vh = root.innerHeight || 800;
    if (r.bottom < 0 || r.top > vh) return;
    var b = n.el.getBoundingClientRect();
    if (b.top >= 60 && b.bottom <= vh - 20) return;
    n.el.scrollIntoView({ block: "center", inline: "nearest", behavior: prefersReducedMotion() ? "auto" : "smooth" });
  };

  FlowChart.prototype.selectEdge = function (e) {
    var d = this.details;
    d.innerHTML = "";
    this.dockHead(d);
    h("div", { className: "fs-details-eyebrow" }, d, EDGE_KINDS[e.kind].label);
    h("h3", { className: "fs-details-title" }, d, e.label || (e.from.label + " to " + e.to.label));
    var body = e.cfg.detail || {};
    if (body.body) h("div", { className: "fs-details-body" }, d).innerHTML = markdown(body.body);
    this.renderLinks(d, [{ dir: "From", node: e.from }, { dir: "To", node: e.to }]);
  };

  FlowChart.prototype.renderDetails = function (n) {
    var self = this, d = this.details, detail = n.cfg.detail || {}, base = this.options.configUrl;
    var eyebrow = [n.group.label, detail.kind || KINDS[n.kind].label].filter(Boolean).join(" / ");
    this.panelHead(eyebrow, n.tone, n.icon, detail.title || n.label, detail.meta || n.sub);
    this.detailBlocks(d, detail);
    var links = [];
    function hop(e, forward) {
      var other = forward ? e.to : e.from;
      if (other.shape === "bar") {
        (forward ? other.outs : other.ins).forEach(function (x) { links.push({ dir: forward ? "Next" : "From", edge: x, node: forward ? x.to : x.from, via: other }); });
      } else links.push({ dir: forward ? "Next" : "From", edge: e, node: other });
    }
    n.ins.forEach(function (e) { hop(e, false); });
    n.outs.forEach(function (e) { hop(e, true); });
    this.renderLinks(d, links);
    if (detail.source) { var src = h("div", { className: "fs-details-source" }, d); src.innerHTML = "Source: " + inline(detail.source, base); }
  };

  /* The panel's head: eyebrow, title and meta line, over an emptied panel. */
  FlowChart.prototype.panelHead = function (eyebrow, tone, icon, title, meta) {
    var d = this.details;
    d.innerHTML = "";
    this.dockHead(d);
    var eb = h("div", { className: "fs-details-eyebrow" + (tone ? " fs-tone-" + tone : "") }, d);
    eb.innerHTML = (icon ? iconHtml(icon, "fs-icon") : "") + "<span>" + escapeHtml(eyebrow) + "</span>";
    h("h3", { className: "fs-details-title" }, d, title);
    if (meta) h("div", { className: "fs-details-meta" }, d, meta);
  };

  /* No step selected: the chart's overview in the panel. */
  FlowChart.prototype.showOverview = function () {
    var ov = this.config.overview;
    if (!ov) return false;
    this.clearSelection();
    this.panelHead("Overview", null, null, ov.title || this.config.title || "Overview", ov.meta);
    this.detailBlocks(this.details, ov);
    if (ov.source) h("div", { className: "fs-details-source" }, this.details).innerHTML = "Source: " + inline(ov.source, this.options.configUrl);
    return true;
  };

  /* A domain's introduction in the panel, picked from a group plane's title or the legend. */
  FlowChart.prototype.showDomain = function (id) {
    var dm = (this.config.domains || {})[id], dd = dm && dm.detail;
    if (!dd) return false;
    this.clearSelection();
    this.panelHead("Domain", resolveTone(this.config, dm.tone, null, "threshold"), null, dd.title || dm.label || id, dd.meta || dm.description);
    this.detailBlocks(this.details, dd);
    if (dd.source) h("div", { className: "fs-details-source" }, this.details).innerHTML = "Source: " + inline(dd.source, this.options.configUrl);
    return true;
  };

  /* Nothing selected: no step lit, the panel left to whatever shows next. */
  FlowChart.prototype.clearSelection = function () {
    this.selected = null;
    if (this.svg) this.svg.classList.remove("has-selection");
    this.model.nodes.forEach(function (m) {
      if (!m.el) return;
      m.el.classList.remove("is-selected", "is-related");
      if (m.mapEl) m.mapEl.classList.remove("is-selected");
      if (m.shape !== "bar") m.el.setAttribute("aria-pressed", "false");
    });
    this.model.edges.forEach(function (e) {
      if (e.el) e.el.classList.remove("is-related");
      if (e.labelEl) e.labelEl.classList.remove("is-related");
    });
    this.markTiles();
  };

  /* A detail's content, sections, related steps, other workflows and links: the same for a
     step, a domain's introduction and the overview. */
  FlowChart.prototype.detailBlocks = function (d, detail) {
    var self = this, base = this.options.configUrl;
    detailContent(d, detail, base);
    (detail.sections || []).forEach(function (sec) {
      var box;
      if (sec.collapsible) {
        box = h("details", { className: "fs-section", open: !!sec.open }, d);
        h("summary", { className: "fs-section-title" }, box, sec.title || "More");
      } else {
        box = h("section", { className: "fs-section" }, d);
        if (sec.title) h("h4", { className: "fs-section-title" }, box, sec.title);
      }
      detailContent(box, sec, base);
    });
    // Related steps, other workflows and outside links the config names.
    var related = (detail.related || []).map(function (r) {
      var id = typeof r === "string" ? r : r.node;
      var node = self.model.nodeById[id];
      return node ? { dir: "See", node: node, note: typeof r === "string" ? "" : r.label || "" } : null;
    }).filter(Boolean);
    if (related.length) this.renderLinks(d, related);
    if (detail.workflows && detail.workflows.length) {
      var wf = h("div", { className: "fs-links" }, d);
      h("div", { className: "fs-links-title" }, wf, "Other workflows");
      var wul = h("ul", null, wf);
      detail.workflows.forEach(function (w) {
        var li = h("li", null, wul);
        var href = w.href ? resolveUrl(w.href, base) : "";
        var b = href && !w.config ? h("a", { className: "fs-link fs-link-out", href: href }, li) : h("button", { type: "button", className: "fs-link fs-link-out" }, li);
        b.innerHTML = iconHtml("workflow", "fs-icon") + "<span>" + escapeHtml(w.label || w.config || w.href) + "</span>";
        if (w.config) b.addEventListener("click", function () { self.openWorkflow(w); });
      });
    }
    if (detail.links && detail.links.length) {
      var lk = h("div", { className: "fs-links" }, d);
      h("div", { className: "fs-links-title" }, lk, "Links");
      var lul = h("ul", null, lk);
      detail.links.forEach(function (l) {
        var url = resolveUrl(l.href, base);
        if (!url) return;
        var external = /^https?:/i.test(url) && !(root.location && url.indexOf(root.location.origin) === 0);
        var a = h("a", { className: "fs-link fs-link-out", href: url, target: external ? "_blank" : null, rel: external ? "noopener noreferrer" : null }, h("li", null, lul));
        var kind = l.kind ? '<span class="fs-link-kind">' + escapeHtml(l.kind) + "</span>" : "";
        a.innerHTML = kind + "<span>" + escapeHtml(l.label || url) + "</span>";
      });
    }
  };

  /* Body, fields, code and media: the content a detail and each of its sections can hold. */
  function detailContent(parent, c, base) {
    if (c.body) h("div", { className: "fs-details-body" }, parent).innerHTML = markdown(c.body, base);
    if (c.list && c.list.length) {
      var ul = h(c.ordered ? "ol" : "ul", { className: "fs-details-body fs-list" }, parent);
      c.list.forEach(function (item) { h("li", null, ul).innerHTML = inline(String(item), base); });
    }
    if (c.fields && c.fields.length) {
      var dl = h("dl", { className: "fs-fields" }, parent);
      c.fields.forEach(function (f) {
        var pair = Array.isArray(f) ? { label: f[0], value: f[1] } : f;
        var row = h("div", { className: "fs-field" + (pair.tone ? " fs-tone-" + pair.tone : "") }, dl);
        h("dt", null, row, pair.label);
        h("dd", null, row).innerHTML = inline(String(pair.value), base);
      });
    }
    if (c.table && c.table.rows && c.table.rows.length) {
      var wrapT = h("div", { className: "fs-table-wrap" }, parent);
      var table = h("table", { className: "fs-table" }, wrapT);
      if (c.table.caption) h("caption", null, table).innerHTML = inline(c.table.caption, base);
      if (c.table.headers && c.table.headers.length) {
        var hr = h("tr", null, h("thead", null, table));
        c.table.headers.forEach(function (x) { h("th", { scope: "col" }, hr).innerHTML = inline(String(x), base); });
      }
      var tb = h("tbody", null, table);
      c.table.rows.forEach(function (row) {
        var tr = h("tr", null, tb);
        (Array.isArray(row) ? row : [row]).forEach(function (x) { h("td", null, tr).innerHTML = inline(String(x == null ? "" : x), base); });
      });
    }
    if (c.code) {
      var pre = h("pre", { className: "fs-code" }, parent, Array.isArray(c.code) ? c.code.join("\n") : c.code);
      if (c.language) pre.setAttribute("data-language", c.language);
    }
    (c.media || []).forEach(function (m) {
      var src = resolveUrl(m.src, base);
      if (!src) return;
      var fig = h("figure", { className: "fs-media" }, parent);
      var type = m.type || (/\.(mp4|webm|ogv|mov)(\?|#|$)/i.test(src) ? "video" : "image");
      if (type === "video") {
        var v = h("video", { className: "fs-media-video", controls: true, preload: "metadata", playsinline: true, loop: !!m.loop, "aria-label": m.alt || m.caption || null }, fig);
        if (m.poster) v.poster = resolveUrl(m.poster, base);
        if (m.autoplay && !prefersReducedMotion()) { v.muted = true; v.autoplay = true; }
        v.src = src;
      } else {
        var a = h("a", { href: src, target: "_blank", rel: "noopener", className: "fs-media-open", title: "Open full size" }, fig);
        var img = h("img", { className: "fs-media-img", alt: m.alt || "", loading: "lazy", decoding: "async" }, a);
        if (m.width && m.height) { img.width = m.width; img.height = m.height; }
        img.src = src;
      }
      if (m.caption) h("figcaption", null, fig).innerHTML = inline(m.caption, base);
    });
  }

  /* The overlay panel's own control: collapse it to give the chart the room. */
  FlowChart.prototype.dockHead = function (d) {
    if (this.panel !== "overlay") return;
    var self = this, aside = d.parentNode;
    var b = h("button", { type: "button", className: "fs-dock-toggle", "aria-expanded": aside.classList.contains("is-closed") ? "false" : "true" }, d);
    b.innerHTML = iconHtml("panel-right", "fs-icon") + "<span>" + (aside.classList.contains("is-closed") ? "Details" : "Hide") + "</span>";
    b.addEventListener("click", function () {
      var closed = aside.classList.toggle("is-closed");
      b.setAttribute("aria-expanded", closed ? "false" : "true");
      b.lastChild.textContent = closed ? "Details" : "Hide";
    });
  };

  /* Open another workflow named in a step's details: the page's own tab for it when it has one,
     otherwise the host's handler, otherwise in place of this chart. */
  FlowChart.prototype.openWorkflow = function (w) {
    var self = this, src = resolveUrl(w.config, this.options.configUrl);
    if (this.options.openWorkflow && this.options.openWorkflow(src, w) !== false) return;
    loadConfig(src).then(function (config) {
      self.options = Object.assign({}, self.options, { configUrl: src });
      if (w.select) config = Object.assign({}, config, { select: w.select });
      self.render(config);
    }).catch(function (err) { if (root.console) console.warn("Flow Storm:", err.message); });
  };

  FlowChart.prototype.renderLinks = function (d, links) {
    var self = this;
    if (!links.length) return;
    var wrapEl = h("div", { className: "fs-links" }, d);
    ["See", "From", "Next", "To"].forEach(function (dir) {
      var list = links.filter(function (l) { return l.dir === dir; });
      if (!list.length) return;
      h("div", { className: "fs-links-title" }, wrapEl, dir === "Next" ? "Leads to" : dir === "To" ? "To" : dir === "See" ? "Related steps" : "Comes from");
      var ul = h("ul", null, wrapEl);
      list.forEach(function (l) {
        var li = h("li", null, ul);
        var b = h("button", { type: "button", className: "fs-link fs-tone-" + l.node.tone }, li);
        var kind = l.edge ? l.edge : null;
        b.innerHTML = (kind ? '<span class="fs-link-kind fs-edge-' + kind.kind + '">' + escapeHtml(kind.label || EDGE_KINDS[kind.kind].label) + "</span>" : l.note ? '<span class="fs-link-kind">' + escapeHtml(l.note) + "</span>" : "") + "<span>" + escapeHtml(l.node.label) + "</span>";
        b.addEventListener("click", function () { self.showNode(l.node); });
      });
    });
  };

  /* ------------------------------------------------------------------ scenarios */

  FlowChart.prototype.useScenario = function (i) {
    this.stop();
    this.scenarioIndex = i;
    (this.scenarioButtons || []).forEach(function (b, k) {
      b.setAttribute("aria-checked", k === i ? "true" : "false");
      b.setAttribute("data-state", k === i ? "checked" : "unchecked");
      b.tabIndex = k === i ? 0 : -1;
    });
    this.stepIndex = -1;
    this.clearTrail();
    this.updateCounter();
    this.showScenarioNote();
    this.caption.hidden = true;
    this.setPlayLabel();
    this.returnToFit();
  };

  FlowChart.prototype.showScenarioNote = function () {
    var note = this.scenarioNote, s = this.scenario();
    if (!note) return;
    note.firstChild.textContent = (s && s.description) || "";
    note.hidden = !(s && s.description);
  };

  FlowChart.prototype.scenario = function () {
    return (this.config.scenarios || [])[this.scenarioIndex || 0];
  };

  FlowChart.prototype.clearTrail = function () {
    this.model.nodes.forEach(function (n) { if (n.el) n.el.classList.remove("is-visited", "is-current"); });
    this.model.edges.forEach(function (e) { if (e.el) e.el.classList.remove("is-traversed", "is-current"); if (e.labelEl) e.labelEl.classList.remove("is-traversed"); });
    this.svg.classList.remove("is-playing");
    this.clearPulse();
  };

  /* ------------------------------------------------------------------ light on lines */

  // Chart units per second the pulse travels, the length of its lit stretch, the time
  // bounds for one leg, and the most a whole step's pulse may take (steps last 2.8 s or more).
  var PULSE = { speed: 760, seg: 110, min: 560, max: 1400, total: 2200 };

  FlowChart.prototype.clearPulse = function () {
    (this.pulses || []).forEach(function (p) {
      if (p.anim) p.anim.cancel();
      if (p.el.parentNode) p.el.parentNode.removeChild(p.el);
    });
    this.pulses = [];
  };

  /* One pass of light along the step's routed path. Each leg starts where the last ended;
     legs that leave the same parallel bar start together. It runs once and never loops. */
  FlowChart.prototype.pulse = function (legs) {
    this.clearPulse();
    if (!legs.length || prefersReducedMotion()) return;
    var self = this, at = 0, total = 0;
    var timed = legs.map(function (leg) {
      var runs = [];
      leg.forEach(function (e) {
        var line = e.el && e.el.querySelector(".fs-edge-line");
        var len = line && line.getTotalLength ? line.getTotalLength() : 0;
        if (len > 0) runs.push({ line: line, len: len, ms: clamp(len / PULSE.speed * 1000, PULSE.min, PULSE.max) });
      });
      var ms = runs.reduce(function (m, r) { return Math.max(m, r.ms); }, 0);
      total += ms;
      return { runs: runs, ms: ms };
    });
    var fit = total > PULSE.total ? PULSE.total / total : 1;
    timed.forEach(function (leg) {
      leg.runs.forEach(function (r) {
        if (!r.line.animate) return;
        var g = el("g", { "class": "fs-edge-pulse", "aria-hidden": "true" }, r.line.parentNode);
        var d = r.line.getAttribute("d");
        el("path", { d: d, "class": "fs-pulse-halo" }, g);
        el("path", { d: d, "class": "fs-pulse-core" }, g);
        var seg = Math.min(PULSE.seg, r.len);
        g.style.setProperty("--fs-pulse-dash", seg + " " + (r.len + seg));
        var p = { el: g };
        p.anim = g.animate([
          { strokeDashoffset: seg, opacity: 0 },
          { opacity: 1, offset: 0.1 },
          { opacity: 1, offset: 0.82 },
          { strokeDashoffset: -r.len, opacity: 0 }
        ], { duration: r.ms * fit, delay: at, easing: "cubic-bezier(0.45, 0, 0.55, 1)", fill: "both" });
        p.anim.onfinish = function () { if (g.parentNode) g.parentNode.removeChild(g); };
        self.pulses.push(p);
      });
      at += leg.ms * fit;
    });
  };

  FlowChart.prototype.updateCounter = function () {
    var s = this.scenario();
    if (!this.counter || !s) return;
    this.counter.textContent = (Math.max(0, this.stepIndex) + (this.stepIndex >= 0 ? 1 : 0)) + " / " + s.steps.length;
  };

  FlowChart.prototype.goTo = function (index) {
    var s = this.scenario(), model = this.model;
    if (!s) return;
    index = clamp(index, 0, s.steps.length - 1);
    this.clearTrail();
    this.svg.classList.add("is-playing");
    var prevNode = null, legs = [];
    for (var i = 0; i <= index; i++) {
      var step = s.steps[i];
      var id = typeof step === "string" ? step : step.node;
      var n = model.nodeById[id];
      n.el.classList.add("is-visited");
      if (prevNode) {
        var path = findPath(model, prevNode, n, step.edge);
        path.forEach(function (e) {
          e.el.classList.add("is-traversed");
          if (e.labelEl) e.labelEl.classList.add("is-traversed");
          if (i === index) e.el.classList.add("is-current");
          e.from.el.classList.add("is-visited");
        });
        if (i === index) legs = pulseLegs(path);
      }
      prevNode = n;
    }
    var cur = s.steps[index];
    var node = model.nodeById[typeof cur === "string" ? cur : cur.node];
    node.el.classList.add("is-current");
    this.stepIndex = index;
    this.caption.classList.remove("is-detour");
    this.select(node.id, { scenario: true });
    this.svg.classList.add("is-playing");
    var text = typeof cur === "string" ? "" : cur.caption || "";
    this.caption.hidden = !text;
    this.caption.innerHTML = '<span class="fs-caption-step">' + escapeHtml(s.label || "Scenario") + " · step " + (index + 1) + " of " + s.steps.length + "</span>" + markdown(text);
    this.followStep(node, legs);
    this.pulse(legs);
    // The panel carries the same step, so it reads right when the caption has scrolled away.
    var box = document.createElement("div");
    box.className = "fs-details-step";
    box.innerHTML = '<span class="fs-caption-step">Step ' + (index + 1) + " of " + s.steps.length + "</span>" + (text ? markdown(text) : "");
    this.details.insertBefore(box, this.details.firstChild);
    this.updateCounter();
    return cur;
  };

  /* The step's path as timed legs. A leg leaving a parallel bar carries the bar's other
     branches with it, so a fork lights all its routes at once. */
  function pulseLegs(path) {
    return path.map(function (e) {
      var from = e.from;
      if (from.shape === "bar" && from.outs.length > 1) return from.outs.filter(function (o) { return o.el; });
      return [e];
    });
  }

  /* Connectors between two scenario steps, passing through parallel bars if needed. */
  function findPath(model, a, b, edgeId) {
    if (edgeId) { var named = model.edges.filter(function (e) { return e.id === edgeId; }); if (named.length) return named; }
    var direct = model.edges.filter(function (e) { return e.from === a && e.to === b; });
    if (direct.length) return direct.slice(0, 1);
    var seen = {}, queue = [{ n: a, path: [] }];
    while (queue.length) {
      var cur = queue.shift();
      for (var i = 0; i < cur.n.outs.length; i++) {
        var e = cur.n.outs[i];
        if (e.to === b) return cur.path.concat([e]);
        if (e.to.shape === "bar" && !seen[e.to.id] && cur.path.length < 3) { seen[e.to.id] = true; queue.push({ n: e.to, path: cur.path.concat([e]) }); }
      }
    }
    return routeBetween(a, b);
  }

  /* A scenario may skip steps the work still passes through. The shortest route along
     the chart's working connectors fills the gap; side links that only point at records
     (evidence, telemetry, reference) are not routes. The route never passes through a
     decision, since that would pick an outcome the scenario didn't state. No route within
     six hops, no path. */
  var NOT_ROUTES = { evidence: true, telemetry: true, reference: true };
  function routeBetween(a, b) {
    var seen = {}, queue = [{ n: a, path: [] }];
    seen[a.id] = true;
    while (queue.length) {
      var cur = queue.shift();
      if (cur.path.length >= 6) continue;
      for (var i = 0; i < cur.n.outs.length; i++) {
        var e = cur.n.outs[i];
        if (NOT_ROUTES[e.kind] || !e.el) continue;
        if (e.to === b) return cur.path.concat([e]);
        if (!seen[e.to.id] && e.to.shape !== "diamond") { seen[e.to.id] = true; queue.push({ n: e.to, path: cur.path.concat([e]) }); }
      }
    }
    return [];
  }

  FlowChart.prototype.play = function () {
    var self = this, s = this.scenario();
    if (!s) return;
    this.playing = true;
    this.setPlayLabel();
    if (this.stepIndex === undefined || this.stepIndex < 0 || this.stepIndex >= s.steps.length - 1) this.goTo(0);
    var tick = function () {
      var step = s.steps[self.stepIndex];
      var text = typeof step === "string" ? "" : (step.caption || "");
      var ms = (step && step.ms) || s.stepMs || self.config.stepMs || clamp(2400 + text.length * 38, 2800, 9000);
      self.timer = setTimeout(function () {
        if (!self.playing) return;
        if (self.stepIndex >= s.steps.length - 1) { self.finish(); return; }
        self.goTo(self.stepIndex + 1);
        tick();
      }, ms);
    };
    tick();
  };
  FlowChart.prototype.pause = function () {
    this.playing = false;
    clearTimeout(this.timer);
    this.setPlayLabel();
  };
  FlowChart.prototype.stop = function () { this.playing = false; clearTimeout(this.timer); };
  FlowChart.prototype.setPlayLabel = function () {
    if (!this.playButton) return;
    this.playButton.querySelector(".cortex-button__face").innerHTML = iconHtml(this.playing ? "pause" : "play", "fs-icon") + "<span>" + (this.playing ? "Pause" : (this.stepIndex >= 0 ? "Resume" : "Play")) + "</span>";
  };
  FlowChart.prototype.step = function (delta) {
    var s = this.scenario();
    if (!s) return;
    this.pause();
    this.goTo((this.stepIndex === undefined || this.stepIndex < 0 ? (delta > 0 ? -1 : 0) : this.stepIndex) + delta);
    this.setPlayLabel();
  };
  /* The scenario has played through: back to the whole chart, its route still lit. */
  FlowChart.prototype.finish = function () {
    var s = this.scenario();
    this.pause();
    if (s && !this.caption.hidden) {
      this.caption.classList.remove("is-detour");
      this.caption.innerHTML = '<span class="fs-caption-step">' + escapeHtml(s.label || "Scenario") + " · " + s.steps.length + " steps played</span>";
    }
    this.returnToFit();
  };
  /* Reset: the scenario from the top, with nothing lit, in the fitted view. */
  FlowChart.prototype.restart = function () {
    this.pause();
    this.stepIndex = -1;
    this.clearTrail();
    this.updateCounter();
    this.caption.hidden = true;
    this.setPlayLabel();
    this.returnToFit();
  };
  FlowChart.prototype.returnToFit = function () {
    if (this.destroyed || !this.viewport) return;
    this.fit(true, "whole");
    this.placeCaption();
  };

  /* ------------------------------------------------------------------ loading */

  function loadConfig(source) {
    if (typeof source === "object") return Promise.resolve(source);
    var inlineEl = source.charAt(0) === "#" && document.querySelector(source);
    if (inlineEl) {
      try { return Promise.resolve(JSON.parse(inlineEl.textContent)); }
      catch (err) { return Promise.reject(new Error("The inline config is not valid JSON: " + err.message)); }
    }
    return fetch(source, { cache: "no-cache" }).then(function (r) {
      if (!r.ok) throw new Error("Could not load " + source + " (" + r.status + ").");
      return r.text();
    }).then(function (text) {
      try { return JSON.parse(text); } catch (err) { throw new Error(source + " is not valid JSON: " + err.message); }
    });
  }

  /* <div data-flow-storm data-config="flows/a.json"> or
     data-configs='[{"label":"A","src":"flows/a.json"},{"label":"B","src":"#inline-id"}]' */
  function mount(host, options) {
    options = options || {};
    var list = host.getAttribute("data-configs");
    var entries = list ? JSON.parse(list) : [{ src: host.getAttribute("data-config") }];
    var chartHost;
    var instance = null;
    if (entries.length > 1) {
      var tabs = h("div", { className: "fs-tabs", role: "tablist", "aria-label": host.getAttribute("data-tabs-label") || "Flowcharts" }, host);
      chartHost = h("div", { className: "fs-tab-panel", role: "tabpanel" }, host);
      var buttons = entries.map(function (entry, i) {
        var b = h("button", { type: "button", role: "tab", className: "fs-tab", "aria-selected": i === 0 ? "true" : "false", id: "fs-tab-" + (++counter) }, tabs, entry.label || "Flow " + (i + 1));
        b.addEventListener("click", function () { open(i); });
        b.addEventListener("keydown", function (ev) {
          var k = ev.key === "ArrowRight" ? 1 : ev.key === "ArrowLeft" ? -1 : 0;
          if (k) { ev.preventDefault(); var j = (i + k + entries.length) % entries.length; buttons[j].focus(); open(j); }
        });
        return b;
      });
      var open = function (i, select) {
        buttons.forEach(function (b, k) { b.setAttribute("aria-selected", k === i ? "true" : "false"); b.tabIndex = k === i ? 0 : -1; });
        chartHost.setAttribute("aria-labelledby", buttons[i].id);
        show(entries[i].src, select);
      };
      ready().then(function () { open(0); });
    } else {
      chartHost = h("div", null, host);
      ready().then(function () { show(entries[0].src); });
    }
    // A step's details can open another workflow: its tab here when it has one.
    function openWorkflow(src, w) {
      if (options.openWorkflow && options.openWorkflow(src, w) !== false) return true;
      for (var i = 0; i < entries.length; i++) {
        if (entries.length > 1 && samePath(entries[i].src, src)) { open(i, w.select); return true; }
      }
      return false;
    }
    // A page may version its config files with a query string; the path alone names the file.
    function samePath(a, b) {
      function path(u) { try { return new URL(u, root.location.href).href.split(/[?#]/)[0]; } catch (err) { return String(u); } }
      return path(a) === path(b);
    }
    function show(src, select) {
      return loadConfig(src).then(function (config) {
        if (instance) instance.destroy();
        if (select) config = Object.assign({}, config, { select: select });
        var own = typeof src === "string" && src.charAt(0) !== "#" ? src : options.configUrl;
        instance = new FlowChart(chartHost, config, Object.assign({}, options, { configUrl: own, openWorkflow: openWorkflow }));
        host.flowChart = instance;
        return instance;
      }).catch(function (err) {
        chartHost.innerHTML = "";
        var box = h("div", { className: "fs-error", role: "alert" }, chartHost);
        box.textContent = err.message;
      });
    }
    return host;
  }

  function ready() {
    return document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  }

  function mountAll(options) {
    Array.prototype.forEach.call(document.querySelectorAll("[data-flow-storm]"), function (host) { mount(host, options); });
  }

  root.FlowStorm = {
    version: VERSION,
    kinds: KINDS,
    edgeKinds: EDGE_KINDS,
    tones: TONES,
    validate: validate,
    render: function (host, config, options) { return new FlowChart(host, config, options); },
    loadConfig: loadConfig,
    mount: mount,
    mountAll: mountAll,
    ready: ready,
    markdown: markdown,
    reference: reference
  };
})(typeof window !== "undefined" ? window : globalThis);

/*!
 * Flow Storm builder: edit a chart's JSON config beside the live chart.
 * Created and engineered by Curtis Leggett. MIT License.
 *
 * The page needs:
 *   <div id="fs-builder" data-default="#flow-config" data-storage="flow-storm-config-v1"></div>
 *   <script type="application/json" id="flow-config">{ ...config... }</script>
 * ?config=path/to/file.json loads a config file instead (when served over http).
 */
(function (root) {
  "use strict";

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

  function lineOf(text, index) { return text.slice(0, index).split("\n").length; }

  /* Turn a JSON.parse message into a line number where the engine gives a position. */
  function parseError(text, err) {
    var m = /position (\d+)/.exec(err.message);
    var line = m ? lineOf(text, +m[1]) : null;
    var lm = /line (\d+)/.exec(err.message);
    if (!line && lm) line = +lm[1];
    return (line ? "Line " + line + ": " : "") + err.message.replace(/^JSON\.parse: /, "");
  }

  function Builder(host) {
    var self = this;
    this.host = host;
    this.storageKey = host.getAttribute("data-storage") || "flow-storm-config-v1";
    this.defaultSource = host.getAttribute("data-default") || "#flow-config";
    host.classList.add("fsb");

    var bar = h("div", { className: "fsb-bar" }, host);
    h("span", { className: "fsb-title" }, bar, "Flow Storm builder");
    var actions = h("div", { className: "fsb-actions" }, bar);
    function action(label, onClick, variant) {
      var b = h("button", { type: "button", className: "cortex-button", "data-variant": variant || "quiet", "data-size": "small" }, actions);
      h("span", { className: "cortex-button__face" }, b, label);
      b.addEventListener("click", onClick);
      return b;
    }
    this.toggle = action("Edit config", function () { self.setEditing(!self.editing); }, "secondary");
    action("Open file", function () { self.fileInput.click(); });
    action("Download", function () { self.download(); });
    action("Copy", function () { self.copy(); });
    action("Reset", function () { self.reset(); });
    this.fileInput = h("input", { type: "file", accept: ".json,application/json", hidden: true }, host);
    this.fileInput.addEventListener("change", function () { if (self.fileInput.files[0]) self.readFile(self.fileInput.files[0]); self.fileInput.value = ""; });

    var split = h("div", { className: "fsb-split" }, host);
    this.editorPane = h("section", { className: "fsb-editor", hidden: true, "aria-label": "Chart config" }, split);
    var head = h("div", { className: "fsb-editor-head" }, this.editorPane);
    h("span", null, head, "Config (JSON)");
    this.status = h("span", { className: "fsb-status", role: "status", "aria-live": "polite" }, head);
    this.textarea = h("textarea", { className: "fsb-text", spellcheck: "false", autocomplete: "off", "aria-label": "Chart config JSON" }, this.editorPane);
    this.problems = h("ul", { className: "fsb-problems" }, this.editorPane);
    h("p", { className: "fsb-help" }, this.editorPane).innerHTML =
      "Edits redraw the chart as you type and are kept in this browser. Drop a <code>.json</code> file anywhere on the page to load it. Click a node to find it here.";
    this.chartHost = h("div", { className: "fsb-chart" }, split);

    this.textarea.addEventListener("input", function () {
      clearTimeout(self.timer);
      self.timer = setTimeout(function () { self.apply(self.textarea.value, true); }, 350);
    });
    this.textarea.addEventListener("keydown", function (ev) {
      if (ev.key !== "Tab") return;
      ev.preventDefault();
      var t = self.textarea, s = t.selectionStart;
      t.setRangeText("  ", s, t.selectionEnd, "end");
    });
    document.addEventListener("dragover", function (ev) { ev.preventDefault(); host.classList.add("fsb-drop"); });
    document.addEventListener("dragleave", function (ev) { if (!ev.relatedTarget) host.classList.remove("fsb-drop"); });
    document.addEventListener("drop", function (ev) {
      ev.preventDefault();
      host.classList.remove("fsb-drop");
      var file = ev.dataTransfer && ev.dataTransfer.files[0];
      if (file) self.readFile(file);
    });

    var params = new URLSearchParams(root.location.search);
    var fromUrl = params.get("config");
    var start = fromUrl || this.defaultSource;
    // Paths inside a config, such as pictures and other workflows, resolve against its own file.
    this.configUrl = typeof start === "string" && start.charAt(0) !== "#" ? start : undefined;
    var saved = !fromUrl && root.localStorage && localStorage.getItem(this.storageKey);
    if (params.has("edit")) this.setEditing(true);
    FlowStorm.ready().then(function () {
      if (saved) { self.apply(saved, false); self.note("Showing your saved edits. Reset brings back the default."); return; }
      FlowStorm.loadConfig(fromUrl || self.defaultSource).then(function (config) {
        self.apply(JSON.stringify(config, null, 2), false);
      }).catch(function (err) { self.note(err.message, true); });
    });
  }

  Builder.prototype.setEditing = function (on) {
    this.editing = on;
    this.editorPane.hidden = !on;
    this.host.classList.toggle("fsb-editing", on);
    this.toggle.querySelector(".cortex-button__face").textContent = on ? "Close editor" : "Edit config";
    if (this.chart) this.chart.fit();
  };

  Builder.prototype.note = function (text, bad) {
    this.status.textContent = text;
    this.status.classList.toggle("is-bad", !!bad);
  };

  Builder.prototype.apply = function (text, persist) {
    var self = this;
    if (this.textarea.value !== text) this.textarea.value = text;
    this.problems.innerHTML = "";
    var config;
    try { config = JSON.parse(text); }
    catch (err) { this.note(parseError(text, err), true); return; }
    var report = FlowStorm.validate(config);
    report.errors.concat(report.warnings).forEach(function (m, i) {
      var li = h("li", { className: i < report.errors.length ? "is-bad" : "" }, self.problems);
      li.innerHTML = FlowStorm.markdown(m).replace(/^<p>|<\/p>$/g, "");
    });
    if (report.errors.length) { this.note(report.errors.length + " problem" + (report.errors.length > 1 ? "s" : "") + "; the chart shows the last good version.", true); return; }
    this.note(config.nodes.length + " nodes, " + (config.edges || []).length + " connectors" + (report.warnings.length ? ", " + report.warnings.length + " warning" + (report.warnings.length > 1 ? "s" : "") : ""));
    if (persist && root.localStorage) localStorage.setItem(this.storageKey, text);
    this.config = config;
    var options = {
      headingLevel: "h1",
      onSelect: function (node) { if (self.editing) self.reveal(node.id); },
      configUrl: this.configUrl,
      // Another workflow opens here in the editor, so the JSON beside the chart stays in step.
      openWorkflow: function (src, w) {
        FlowStorm.loadConfig(src).then(function (next) {
          if (w.select) next.select = w.select;
          self.configUrl = src;
          self.apply(JSON.stringify(next, null, 2), false);
        }).catch(function (err) { self.note(err.message, true); });
        return true;
      }
    };
    if (this.chart) { this.chart.options = Object.assign(this.chart.options, options); this.chart.render(config); }
    else this.chart = FlowStorm.render(this.chartHost, config, options);
    document.title = (config.title || "Flow").replace(/`/g, "") + " | Flow Storm";
  };

  Builder.prototype.reveal = function (id) {
    var t = this.textarea, text = t.value;
    var at = text.search(new RegExp('"id"\\s*:\\s*"' + id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + '"'));
    if (at < 0) return;
    var lineStart = text.lastIndexOf("{", at);
    t.focus({ preventScroll: true });
    t.setSelectionRange(lineStart, at + id.length + 8);
    var line = lineOf(text, lineStart);
    var lh = parseFloat(getComputedStyle(t).lineHeight) || 18;
    t.scrollTop = Math.max(0, (line - 4) * lh);
  };

  Builder.prototype.readFile = function (file) {
    var self = this, reader = new FileReader();
    reader.onload = function () { self.apply(String(reader.result), true); self.note("Loaded " + file.name + "."); };
    reader.readAsText(file);
  };

  Builder.prototype.download = function () {
    var blob = new Blob([this.textarea.value], { type: "application/json" });
    var a = h("a", { href: URL.createObjectURL(blob), download: slug(this.config && this.config.title) + ".json" }, document.body);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  };

  Builder.prototype.copy = function () {
    var self = this;
    if (navigator.clipboard) navigator.clipboard.writeText(this.textarea.value).then(function () { self.note("Copied the config."); });
  };

  Builder.prototype.reset = function () {
    var self = this;
    if (root.localStorage) localStorage.removeItem(this.storageKey);
    FlowStorm.loadConfig(this.defaultSource).then(function (config) {
      self.apply(JSON.stringify(config, null, 2), false);
      self.note("Back to the default config.");
    });
  };

  function slug(text) {
    return String(text || "flow").replace(/`/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "flow";
  }

  root.FlowStormBuilder = { create: function (host) { return new Builder(host); } };
  document.addEventListener("DOMContentLoaded", function () {
    var host = document.getElementById("fs-builder");
    if (host) root.FlowStormBuilder.create(host);
  });
})(window);

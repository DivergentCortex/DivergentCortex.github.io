// ../../../../modules/js/jslogger/browser.js
var e = /* @__PURE__ */ ((e, t) => () => (t || (e((t = { exports: {} }).exports, t, t.exports), e = null), t.exports))((() => {
	(function(e) {
		let t = /* @__PURE__ */ new Set([
			"info",
			"success",
			"warning",
			"error",
			"verbose",
			"debug"
		]), n = "/api/log", r = "browser";
		function i(e) {
			e && typeof e.endpoint == "string" && e.endpoint && (n = e.endpoint), e && typeof e.context == "string" && e.context && (r = e.context);
		}
		function a(e, n) {
			return {
				level: t.has(n) ? n : "error",
				context: r,
				message: String(e ?? "").slice(0, 1e3)
			};
		}
		function o(t, r) {
			let i = a(t, r);
			try {
				if (e.navigator && typeof e.navigator.sendBeacon == "function" && typeof e.Blob == "function") return e.navigator.sendBeacon(n, new e.Blob([JSON.stringify(i)], { type: "application/json" })), !0;
			} catch {}
			return !1;
		}
		e.JsLogger = {
			initBrowserLog: i,
			log: o,
			buildRecord: a
		};
	})(typeof globalThis < "u" ? globalThis : window);
}));
export default e();

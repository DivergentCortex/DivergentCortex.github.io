// ../../../../modules/ts/tslogger/dist/delivery-core.js
function e(e) {
	let t = {};
	function n(e) {
		t = {
			...e,
			stderrLevels: [...e.stderrLevels ?? []],
			sinks: [...new Set(e.sinks ?? [])]
		};
	}
	function r(t) {
		try {
			e.writeError(`[tslogger] ${t} failed`);
		} catch {}
	}
	function i() {
		try {
			return t.context?.();
		} catch {
			r("context provider");
			return;
		}
	}
	function a(e) {
		try {
			return t.target?.(e);
		} catch {
			r("target provider");
			return;
		}
	}
	function o(n) {
		if (t.stderrLevels?.includes(n.level)) try {
			e.writeError(`[${n.component}] ${n.level.toUpperCase()}: ${n.message}`);
		} catch {
			r("stderr mirror");
		}
		if (e.inSinkScope()) return;
		let i = t.sinks ?? [];
		e.runInSinkScope(() => {
			i.forEach((e, t) => {
				let i = `sink[${t}]`;
				try {
					Promise.resolve(e(n)).catch(() => r(i));
				} catch {
					r(i);
				}
			});
		});
	}
	return {
		configureLogging: n,
		reportLogFailure: r,
		configuredContext: i,
		configuredTarget: a,
		deliverRecord: o
	};
}
// ../../../../modules/ts/tslogger/dist/delivery-browser.js
var t = 0, { configureLogging: n, reportLogFailure: r, configuredContext: i, configuredTarget: a, deliverRecord: o } = e({
	writeError: (e) => {
		console.error(e);
	},
	runInSinkScope: (e) => {
		t++;
		try {
			return e();
		} finally {
			t--;
		}
	},
	inSinkScope: () => t > 0
}), s = "[REDACTED]", c = /* @__PURE__ */ RegExp("(?:gh[pousr]_[A-Za-z0-9]{16,}|github_pat_[A-Za-z0-9_]{20,}|AKIA[0-9A-Z]{16}|xox[baprs]-[A-Za-z0-9-]{10,}|-----BEGIN[ A-Z]*PRIVATE KEY(?:-----[^-]{0,4096})?|Bearer\\s+[A-Za-z0-9._~+/-]{20,})", "g"), l = "[a-zA-Z][a-zA-Z0-9+.\\-]{0,31}://", u = RegExp("(" + l + ")([^/\\s:@]+):([^/\\s@]+)@", "g"), d = RegExp("(" + l + ")([^/\\s:@]{20,})@", "g");
function f(e) {
	return e.replace(u, (e, t, n) => `${t}${n}:${s}@`).replace(d, (e, t) => `${t}${s}@`).replace(c, s);
}
var p = "[unserializable]";
function m(e) {
	try {
		return JSON.parse(JSON.stringify(e, (e, t) => typeof t == "string" ? f(t) : typeof t == "bigint" ? f(t.toString()) : t));
	} catch {
		return p;
	}
}
var h = /^\s*at\s+(?:(.+?)\s+\()?(?:.*?):(\d+):\d+\)?\s*$/, g = /^(.*?)@.*?:(\d+):\d+\s*$/;
function _(e) {
	let t = h.exec(e);
	if (t) return {
		func: (t[1] || "anonymous").trim(),
		line: parseInt(t[2], 10) || 0
	};
	let n = g.exec(e);
	return n ? {
		func: (n[1] || "anonymous").trim(),
		line: parseInt(n[2], 10) || 0
	} : {
		func: "Unknown",
		line: 0
	};
}
function v(e) {
	let t = (/* @__PURE__ */ Error()).stack;
	if (!t) return {
		func: "Unknown",
		line: 0
	};
	let n = t.split("\n").filter((e) => e.trim() !== "");
	return n.length > 0 && !/^\s*at\s/.test(n[0]) && !n[0].includes("@") && n.shift(), _(n[3 + e] ?? n[n.length - 1] ?? "");
}
function y(e, t, n) {
	try {
		let r = f(String(e)), { func: a, line: s } = v(n.depth ?? 0), c = n.context || i() || "browser";
		o(Object.freeze({
			message: r,
			level: t,
			target: n.target ?? "default",
			component: n.component || a,
			context: c,
			source: a,
			line: s,
			...n.data ? { data: Object.freeze({ ...n.data }) } : {}
		}));
	} catch {
		r("record delivery");
	}
}
function b(e, t = "info", n = {}) {
	y(e, t, n);
}
// ../../../../modules/ts/tslogger/dist/levels.js
var x = {
	info: "info",
	success: "success",
	warning: "warning",
	error: "error",
	verbose: "verbose",
	debug: "debug",
	notice: "info",
	emergency: "error",
	alert: "error",
	critical: "error"
}, S = {
	debug: 10,
	verbose: 15,
	info: 20,
	success: 25,
	warning: 30,
	error: 40
}, C = [
	"debug",
	"verbose",
	"info"
], w = 1e3, T = 6e4;
function E(e, t) {
	let n = globalThis;
	return n.navigator?.sendBeacon && n.Blob && n.navigator.sendBeacon(e, new n.Blob([t], { type: "application/json" })) ? !0 : n.fetch ? (n.fetch(e, {
		method: "POST",
		keepalive: !0,
		headers: { "content-type": "application/json" },
		body: t
	}).catch(() => r("beacon fetch")), !0) : !1;
}
function D(e) {
	if (e === void 0) return S.info;
	if (!C.includes(e)) throw RangeError("Unknown sink log level.");
	return S[e];
}
function O(e, t) {
	let n = {
		level: t,
		context: e.context,
		component: e.component,
		source: e.source,
		line: e.line,
		target: e.target,
		message: e.message.slice(0, w)
	};
	if (e.data) {
		let t = JSON.stringify({
			...n,
			data: m(e.data)
		});
		if (t.length <= T) return t;
	}
	return JSON.stringify(n);
}
function k(e) {
	if (typeof e.endpoint != "string" || !e.endpoint) throw TypeError("endpoint must be a non-empty string.");
	let t = D(e.level), n = e.transport ?? E;
	return (i) => {
		let a = x[i.level];
		S[a] < t || n(e.endpoint, O(i, a)) === !1 && r("beacon transport");
	};
}
var A = {
	info: "info",
	success: "info",
	warning: "warn",
	error: "error",
	verbose: "debug",
	debug: "debug"
};
function j() {
	return (e) => {
		let t = x[e.level];
		console[A[t]](`[${e.component}] ${t.toUpperCase()}: ${e.message}`);
	};
}
function M(e) {
	let t = [k({
		endpoint: e.endpoint,
		level: e.level
	})];
	e.console && t.push(j());
	let r = e.context || "browser";
	n({
		context: () => r,
		sinks: t
	});
}
// ../../../../modules/ts/tslogger/dist/browser-errors.js
function N(e) {
	if (typeof e == "object" && e && "message" in e) {
		let t = e;
		return {
			name: typeof t.name == "string" && t.name ? t.name : "Error",
			message: String(t.message),
			stack: typeof t.stack == "string" ? t.stack : void 0
		};
	}
	return {
		name: "Error",
		message: String(e)
	};
}
function P(e, t = {}) {
	let n = N(e), r = {
		...t.data,
		error_name: n.name
	};
	n.stack && (r.stack = f(n.stack)), t.componentStack && (r.component_stack = f(t.componentStack)), y(`${n.name}: ${n.message}`, t.level ?? "error", {
		component: t.source ?? "browser",
		target: t.target,
		data: r
	});
}
var F = /* @__PURE__ */ new WeakMap();
function I(e = globalThis) {
	let t = F.get(e);
	if (t) return t;
	let n = (e) => {
		P(e.error ?? e.message ?? "Script error", {
			source: "window.onerror",
			data: {
				filename: typeof e.filename == "string" ? f(e.filename) : void 0,
				lineno: e.lineno,
				colno: e.colno
			}
		});
	}, r = (e) => {
		P(e.reason ?? "Unhandled promise rejection", { source: "window.unhandledrejection" });
	};
	e.addEventListener("error", n), e.addEventListener("unhandledrejection", r);
	let i = () => {
		e.removeEventListener("error", n), e.removeEventListener("unhandledrejection", r), F.delete(e);
	};
	return F.set(e, i), i;
}
var L = {
	endpoint: "/api/client-log",
	context: "myelindrite.page"
};
export { b as a, M as i, I as n, P as r, L as t };

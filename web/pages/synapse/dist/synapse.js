// \0rolldown/runtime.js
var e = Object.create, t = Object.defineProperty, n = Object.getOwnPropertyDescriptor, r = Object.getOwnPropertyNames, i = Object.getPrototypeOf, a = Object.prototype.hasOwnProperty, o = (e, t, n) => () => {
	if (n) throw n[0];
	try {
		return e && (t = e(e = 0)), t;
	} catch (e) {
		throw n = [e], e;
	}
}, s = (e, t) => () => (t || (e((t = { exports: {} }).exports, t, t.exports), e = null), t.exports), c = (e, n) => {
	let r = {};
	for (var i in e) t(r, i, {
		get: e[i],
		enumerable: !0
	});
	return n || t(r, Symbol.toStringTag, { value: "Module" }), r;
}, l = (e, i, o, s) => {
	if (i && typeof i == "object" || typeof i == "function") for (var c = r(i), l = 0, u = c.length, d; l < u; l++) d = c[l], !a.call(e, d) && d !== o && t(e, d, {
		get: ((e) => i[e]).bind(null, d),
		enumerable: !(s = n(i, d)) || s.enumerable
	});
	return e;
}, u = (n, r, o) => (o = n == null ? {} : e(i(n)), l(r || !n || !n.__esModule || !a.call(n, "default") ? t(o, "default", {
	value: n,
	enumerable: !0
}) : o, n)), d = /* @__PURE__ */ s(((e) => {
	function t(e, t) {
		var n = e.length;
		e.push(t);
		a: for (; 0 < n;) {
			var r = n - 1 >>> 1, a = e[r];
			if (0 < i(a, t)) e[r] = t, e[n] = a, n = r;
			else break a;
		}
	}
	function n(e) {
		return e.length === 0 ? null : e[0];
	}
	function r(e) {
		if (e.length === 0) return null;
		var t = e[0], n = e.pop();
		if (n !== t) {
			e[0] = n;
			a: for (var r = 0, a = e.length, o = a >>> 1; r < o;) {
				var s = 2 * (r + 1) - 1, c = e[s], l = s + 1, u = e[l];
				if (0 > i(c, n)) l < a && 0 > i(u, c) ? (e[r] = u, e[l] = n, r = l) : (e[r] = c, e[s] = n, r = s);
				else if (l < a && 0 > i(u, n)) e[r] = u, e[l] = n, r = l;
				else break a;
			}
		}
		return t;
	}
	function i(e, t) {
		var n = e.sortIndex - t.sortIndex;
		return n === 0 ? e.id - t.id : n;
	}
	if (e.unstable_now = void 0, typeof performance == "object" && typeof performance.now == "function") {
		var a = performance;
		e.unstable_now = function() {
			return a.now();
		};
	} else {
		var o = Date, s = o.now();
		e.unstable_now = function() {
			return o.now() - s;
		};
	}
	var c = [], l = [], u = 1, d = null, f = 3, p = !1, m = !1, h = !1, g = !1, _ = typeof setTimeout == "function" ? setTimeout : null, v = typeof clearTimeout == "function" ? clearTimeout : null, y = typeof setImmediate < "u" ? setImmediate : null;
	function b(e) {
		for (var i = n(l); i !== null;) {
			if (i.callback === null) r(l);
			else if (i.startTime <= e) r(l), i.sortIndex = i.expirationTime, t(c, i);
			else break;
			i = n(l);
		}
	}
	function x(e) {
		if (h = !1, b(e), !m) {
			if (n(c) !== null) m = !0, S || (S = !0, ee());
			else {
				var t = n(l);
				t !== null && ne(x, t.startTime - e);
			}
		}
	}
	var S = !1, C = -1, w = 5, T = -1;
	function E() {
		return g ? !0 : !(e.unstable_now() - T < w);
	}
	function D() {
		if (g = !1, S) {
			var t = e.unstable_now();
			T = t;
			var i = !0;
			try {
				a: {
					m = !1, h && (h = !1, v(C), C = -1), p = !0;
					var a = f;
					try {
						b: {
							for (b(t), d = n(c); d !== null && !(d.expirationTime > t && E());) {
								var o = d.callback;
								if (typeof o == "function") {
									d.callback = null, f = d.priorityLevel;
									var s = o(d.expirationTime <= t);
									if (t = e.unstable_now(), typeof s == "function") {
										d.callback = s, b(t), i = !0;
										break b;
									}
									d === n(c) && r(c), b(t);
								} else r(c);
								d = n(c);
							}
							if (d !== null) i = !0;
							else {
								var u = n(l);
								u !== null && ne(x, u.startTime - t), i = !1;
							}
						}
						break a;
					} finally {
						d = null, f = a, p = !1;
					}
					i = void 0;
				}
			} finally {
				i ? ee() : S = !1;
			}
		}
	}
	var ee;
	if (typeof y == "function") ee = function() {
		y(D);
	};
	else if (typeof MessageChannel < "u") {
		var O = new MessageChannel(), te = O.port2;
		O.port1.onmessage = D, ee = function() {
			te.postMessage(null);
		};
	} else ee = function() {
		_(D, 0);
	};
	function ne(t, n) {
		C = _(function() {
			t(e.unstable_now());
		}, n);
	}
	e.unstable_IdlePriority = 5, e.unstable_ImmediatePriority = 1, e.unstable_LowPriority = 4, e.unstable_NormalPriority = 3, e.unstable_Profiling = null, e.unstable_UserBlockingPriority = 2, e.unstable_cancelCallback = function(e) {
		e.callback = null;
	}, e.unstable_forceFrameRate = function(e) {
		0 > e || 125 < e ? console.error("forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported") : w = 0 < e ? Math.floor(1e3 / e) : 5;
	}, e.unstable_getCurrentPriorityLevel = function() {
		return f;
	}, e.unstable_next = function(e) {
		switch (f) {
			case 1:
			case 2:
			case 3:
				var t = 3;
				break;
			default: t = f;
		}
		var n = f;
		f = t;
		try {
			return e();
		} finally {
			f = n;
		}
	}, e.unstable_requestPaint = function() {
		g = !0;
	}, e.unstable_runWithPriority = function(e, t) {
		switch (e) {
			case 1:
			case 2:
			case 3:
			case 4:
			case 5: break;
			default: e = 3;
		}
		var n = f;
		f = e;
		try {
			return t();
		} finally {
			f = n;
		}
	}, e.unstable_scheduleCallback = function(r, i, a) {
		var o = e.unstable_now();
		switch (typeof a == "object" && a ? (a = a.delay, a = typeof a == "number" && 0 < a ? o + a : o) : a = o, r) {
			case 1:
				var s = -1;
				break;
			case 2:
				s = 250;
				break;
			case 5:
				s = 1073741823;
				break;
			case 4:
				s = 1e4;
				break;
			default: s = 5e3;
		}
		return s = a + s, r = {
			id: u++,
			callback: i,
			priorityLevel: r,
			startTime: a,
			expirationTime: s,
			sortIndex: -1
		}, a > o ? (r.sortIndex = a, t(l, r), n(c) === null && r === n(l) && (h ? (v(C), C = -1) : h = !0, ne(x, a - o))) : (r.sortIndex = s, t(c, r), m || p || (m = !0, S || (S = !0, ee()))), r;
	}, e.unstable_shouldYield = E, e.unstable_wrapCallback = function(e) {
		var t = f;
		return function() {
			var n = f;
			f = t;
			try {
				return e.apply(this, arguments);
			} finally {
				f = n;
			}
		};
	};
})), f = /* @__PURE__ */ s(((e, t) => {
	t.exports = d();
})), p = /* @__PURE__ */ s(((e) => {
	var t = Symbol.for("react.transitional.element"), n = Symbol.for("react.portal"), r = Symbol.for("react.fragment"), i = Symbol.for("react.strict_mode"), a = Symbol.for("react.profiler"), o = Symbol.for("react.consumer"), s = Symbol.for("react.context"), c = Symbol.for("react.forward_ref"), l = Symbol.for("react.suspense"), u = Symbol.for("react.memo"), d = Symbol.for("react.lazy"), f = Symbol.for("react.activity"), p = Symbol.for("react.view_transition"), m = Symbol.iterator;
	function h(e) {
		return typeof e != "object" || !e ? null : (e = m && e[m] || e["@@iterator"], typeof e == "function" ? e : null);
	}
	var g = {
		isMounted: function() {
			return !1;
		},
		enqueueForceUpdate: function() {},
		enqueueReplaceState: function() {},
		enqueueSetState: function() {}
	}, _ = Object.assign, v = {};
	function y(e, t, n) {
		this.props = e, this.context = t, this.refs = v, this.updater = n || g;
	}
	y.prototype.isReactComponent = {}, y.prototype.setState = function(e, t) {
		if (typeof e != "object" && typeof e != "function" && e != null) throw Error("takes an object of state variables to update or a function which returns an object of state variables.");
		this.updater.enqueueSetState(this, e, t, "setState");
	}, y.prototype.forceUpdate = function(e) {
		this.updater.enqueueForceUpdate(this, e, "forceUpdate");
	};
	function b() {}
	b.prototype = y.prototype;
	function x(e, t, n) {
		this.props = e, this.context = t, this.refs = v, this.updater = n || g;
	}
	var S = x.prototype = new b();
	S.constructor = x, _(S, y.prototype), S.isPureReactComponent = !0;
	var C = Array.isArray;
	function w() {}
	var T = {
		H: null,
		A: null,
		T: null,
		S: null
	}, E = Object.prototype.hasOwnProperty;
	function D(e, n, r) {
		var i = r.ref;
		return {
			$$typeof: t,
			type: e,
			key: n,
			ref: i === void 0 ? null : i,
			props: r
		};
	}
	function ee(e, t) {
		return D(e.type, t, e.props);
	}
	function O(e) {
		return typeof e == "object" && !!e && e.$$typeof === t;
	}
	function te(e) {
		var t = {
			"=": "=0",
			":": "=2"
		};
		return "$" + e.replace(/[=:]/g, function(e) {
			return t[e];
		});
	}
	var ne = /\/+/g;
	function re(e, t) {
		return typeof e == "object" && e && e.key != null ? te("" + e.key) : t.toString(36);
	}
	function ie(e) {
		switch (e.status) {
			case "fulfilled": return e.value;
			case "rejected": throw e.reason;
			default: switch (typeof e.status == "string" ? e.then(w, w) : (e.status = "pending", e.then(function(t) {
				e.status === "pending" && (e.status = "fulfilled", e.value = t);
			}, function(t) {
				e.status === "pending" && (e.status = "rejected", e.reason = t);
			})), e.status) {
				case "fulfilled": return e.value;
				case "rejected": throw e.reason;
			}
		}
		throw e;
	}
	function ae(e, r, i, a, o) {
		var s = typeof e;
		(s === "undefined" || s === "boolean") && (e = null);
		var c = !1;
		if (e === null) c = !0;
		else switch (s) {
			case "bigint":
			case "string":
			case "number":
				c = !0;
				break;
			case "object": switch (e.$$typeof) {
				case t:
				case n:
					c = !0;
					break;
				case d: return c = e._init, ae(c(e._payload), r, i, a, o);
			}
		}
		if (c) return o = o(e), c = a === "" ? "." + re(e, 0) : a, C(o) ? (i = "", c != null && (i = c.replace(ne, "$&/") + "/"), ae(o, r, i, "", function(e) {
			return e;
		})) : o != null && (O(o) && (o = ee(o, i + (o.key == null || e && e.key === o.key ? "" : ("" + o.key).replace(ne, "$&/") + "/") + c)), r.push(o)), 1;
		c = 0;
		var l = a === "" ? "." : a + ":";
		if (C(e)) for (var u = 0; u < e.length; u++) a = e[u], s = l + re(a, u), c += ae(a, r, i, s, o);
		else if (u = h(e), typeof u == "function") for (e = u.call(e), u = 0; !(a = e.next()).done;) a = a.value, s = l + re(a, u++), c += ae(a, r, i, s, o);
		else if (s === "object") {
			if (typeof e.then == "function") return ae(ie(e), r, i, a, o);
			throw r = String(e), Error("Objects are not valid as a React child (found: " + (r === "[object Object]" ? "object with keys {" + Object.keys(e).join(", ") + "}" : r) + "). If you meant to render a collection of children, use an array instead.");
		}
		return c;
	}
	function oe(e, t, n) {
		if (e == null) return e;
		var r = [], i = 0;
		return ae(e, r, "", "", function(e) {
			return t.call(n, e, i++);
		}), r;
	}
	function se(e) {
		if (e._status === -1) {
			var t = e._result, n = t();
			n.then(function(t) {
				(e._status === 0 || e._status === -1) && (e._status = 1, e._result = t, n.status === void 0 && (n.status = "fulfilled", n.value = t));
			}, function(t) {
				(e._status === 0 || e._status === -1) && (e._status = 2, e._result = t, n.status === void 0 && (n.status = "rejected", n.reason = t));
			}), e._status === -1 && (e._status = 0, e._result = n);
		}
		if (e._status === 1) return e._result.default;
		throw e._result;
	}
	var ce = typeof reportError == "function" ? reportError : function(e) {
		if (typeof window == "object" && typeof window.ErrorEvent == "function") {
			var t = new window.ErrorEvent("error", {
				bubbles: !0,
				cancelable: !0,
				message: typeof e == "object" && e && typeof e.message == "string" ? String(e.message) : String(e),
				error: e
			});
			if (!window.dispatchEvent(t)) return;
		} else if (typeof process == "object" && typeof process.emit == "function") {
			process.emit("uncaughtException", e);
			return;
		}
		console.error(e);
	};
	function le(e) {
		var t = T.T, n = {};
		n.types = t === null ? null : t.types, T.T = n;
		try {
			var r = e(), i = T.S;
			i !== null && i(n, r), typeof r == "object" && r && typeof r.then == "function" && r.then(w, ce);
		} catch (e) {
			ce(e);
		} finally {
			t !== null && n.types !== null && (t.types = n.types), T.T = t;
		}
	}
	function ue(e) {
		var t = T.T;
		if (t !== null) {
			var n = t.types;
			n === null ? t.types = [e] : n.indexOf(e) === -1 && n.push(e);
		} else le(ue.bind(null, e));
	}
	var de = {
		map: oe,
		forEach: function(e, t, n) {
			oe(e, function() {
				t.apply(this, arguments);
			}, n);
		},
		count: function(e) {
			var t = 0;
			return oe(e, function() {
				t++;
			}), t;
		},
		toArray: function(e) {
			return oe(e, function(e) {
				return e;
			}) || [];
		},
		only: function(e) {
			if (!O(e)) throw Error("React.Children.only expected to receive a single React element child.");
			return e;
		}
	};
	e.Activity = f, e.Children = de, e.Component = y, e.Fragment = r, e.Profiler = a, e.PureComponent = x, e.StrictMode = i, e.Suspense = l, e.ViewTransition = p, e.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = T, e.__COMPILER_RUNTIME = {
		__proto__: null,
		c: function(e) {
			return T.H.useMemoCache(e);
		}
	}, e.addTransitionType = ue, e.cache = function(e) {
		return function() {
			return e.apply(null, arguments);
		};
	}, e.cacheSignal = function() {
		return null;
	}, e.cloneElement = function(e, t, n) {
		if (e == null) throw Error("The argument must be a React element, but you passed " + e + ".");
		var r = _({}, e.props), i = e.key;
		if (t != null) for (a in t.key !== void 0 && (i = "" + t.key), t) !E.call(t, a) || a === "key" || a === "__self" || a === "__source" || a === "ref" && t.ref === void 0 || (r[a] = t[a]);
		var a = arguments.length - 2;
		if (a === 1) r.children = n;
		else if (1 < a) {
			for (var o = Array(a), s = 0; s < a; s++) o[s] = arguments[s + 2];
			r.children = o;
		}
		return D(e.type, i, r);
	}, e.createContext = function(e) {
		return e = {
			$$typeof: s,
			_currentValue: e,
			_currentValue2: e,
			_threadCount: 0,
			Provider: null,
			Consumer: null
		}, e.Provider = e, e.Consumer = {
			$$typeof: o,
			_context: e
		}, e;
	}, e.createElement = function(e, t, n) {
		var r, i = {}, a = null;
		if (t != null) for (r in t.key !== void 0 && (a = "" + t.key), t) E.call(t, r) && r !== "key" && r !== "__self" && r !== "__source" && (i[r] = t[r]);
		var o = arguments.length - 2;
		if (o === 1) i.children = n;
		else if (1 < o) {
			for (var s = Array(o), c = 0; c < o; c++) s[c] = arguments[c + 2];
			i.children = s;
		}
		if (e && e.defaultProps) for (r in o = e.defaultProps, o) i[r] === void 0 && (i[r] = o[r]);
		return D(e, a, i);
	}, e.createRef = function() {
		return { current: null };
	}, e.forwardRef = function(e) {
		return {
			$$typeof: c,
			render: e
		};
	}, e.isValidElement = O, e.lazy = function(e) {
		return {
			$$typeof: d,
			_payload: {
				_status: -1,
				_result: e
			},
			_init: se
		};
	}, e.memo = function(e, t) {
		return {
			$$typeof: u,
			type: e,
			compare: t === void 0 ? null : t
		};
	}, e.startTransition = le, e.unstable_useCacheRefresh = function() {
		return T.H.useCacheRefresh();
	}, e.use = function(e) {
		return T.H.use(e);
	}, e.useActionState = function(e, t, n) {
		return T.H.useActionState(e, t, n);
	}, e.useCallback = function(e, t) {
		return T.H.useCallback(e, t);
	}, e.useContext = function(e) {
		return T.H.useContext(e);
	}, e.useDebugValue = function() {}, e.useDeferredValue = function(e, t) {
		return T.H.useDeferredValue(e, t);
	}, e.useEffect = function(e, t) {
		return T.H.useEffect(e, t);
	}, e.useEffectEvent = function(e) {
		return T.H.useEffectEvent(e);
	}, e.useId = function() {
		return T.H.useId();
	}, e.useImperativeHandle = function(e, t, n) {
		return T.H.useImperativeHandle(e, t, n);
	}, e.useInsertionEffect = function(e, t) {
		return T.H.useInsertionEffect(e, t);
	}, e.useLayoutEffect = function(e, t) {
		return T.H.useLayoutEffect(e, t);
	}, e.useMemo = function(e, t) {
		return T.H.useMemo(e, t);
	}, e.useOptimistic = function(e, t) {
		return T.H.useOptimistic(e, t);
	}, e.useReducer = function(e, t, n) {
		return T.H.useReducer(e, t, n);
	}, e.useRef = function(e) {
		return T.H.useRef(e);
	}, e.useState = function(e) {
		return T.H.useState(e);
	}, e.useSyncExternalStore = function(e, t, n) {
		return T.H.useSyncExternalStore(e, t, n);
	}, e.useTransition = function() {
		return T.H.useTransition();
	}, e.version = "19.3.1";
})), m = /* @__PURE__ */ s(((e, t) => {
	t.exports = p();
})), h = /* @__PURE__ */ s(((e) => {
	var t = m();
	function n(e) {
		var t = "https://react.dev/errors/" + e;
		if (1 < arguments.length) {
			t += "?args[]=" + encodeURIComponent(arguments[1]);
			for (var n = 2; n < arguments.length; n++) t += "&args[]=" + encodeURIComponent(arguments[n]);
		}
		return "Minified React error #" + e + "; visit " + t + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
	}
	function r() {}
	var i = {
		d: {
			f: r,
			r: function() {
				throw Error(n(522));
			},
			D: r,
			C: r,
			L: r,
			m: r,
			X: r,
			S: r,
			M: r
		},
		p: 0,
		findDOMNode: null
	}, a = Symbol.for("react.portal"), o = Symbol.for("react.recoverable"), s = Symbol.for("react.optimistic_key");
	function c(e, t, n) {
		var r = 3 < arguments.length && arguments[3] !== void 0 ? arguments[3] : null;
		return {
			$$typeof: a,
			key: r == null ? null : r === s ? s : "" + r,
			children: e,
			containerInfo: t,
			implementation: n
		};
	}
	var l = t.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
	function u(e, t) {
		if (e === "font") return "";
		if (typeof t == "string") return t === "use-credentials" ? t : "";
	}
	e.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = i, e.browser = function(e) {
		return {
			$$typeof: o,
			_reason: e
		};
	}, e.createPortal = function(e, t) {
		var r = 2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : null;
		if (!t || t.nodeType !== 1 && t.nodeType !== 9 && t.nodeType !== 11) throw Error(n(299));
		return c(e, t, null, r);
	}, e.flushSync = function(e) {
		var t = l.T, n = i.p;
		try {
			if (l.T = null, i.p = 2, e) return e();
		} finally {
			l.T = t, i.p = n, i.d.f();
		}
	}, e.preconnect = function(e, t) {
		typeof e == "string" && (t ? (t = t.crossOrigin, t = typeof t == "string" ? t === "use-credentials" ? t : "" : void 0) : t = null, i.d.C(e, t));
	}, e.prefetchDNS = function(e) {
		typeof e == "string" && i.d.D(e);
	}, e.preinit = function(e, t) {
		if (typeof e == "string" && t && typeof t.as == "string") {
			var n = t.as, r = u(n, t.crossOrigin), a = typeof t.integrity == "string" ? t.integrity : void 0, o = typeof t.fetchPriority == "string" ? t.fetchPriority : void 0;
			n === "style" ? i.d.S(e, typeof t.precedence == "string" ? t.precedence : void 0, {
				crossOrigin: r,
				integrity: a,
				fetchPriority: o
			}) : n === "script" && i.d.X(e, {
				crossOrigin: r,
				integrity: a,
				fetchPriority: o,
				nonce: typeof t.nonce == "string" ? t.nonce : void 0
			});
		}
	}, e.preinitModule = function(e, t) {
		if (typeof e == "string") {
			if (typeof t == "object" && t) {
				if (t.as == null || t.as === "script") {
					var n = u(t.as, t.crossOrigin);
					i.d.M(e, {
						crossOrigin: n,
						integrity: typeof t.integrity == "string" ? t.integrity : void 0,
						nonce: typeof t.nonce == "string" ? t.nonce : void 0,
						fetchPriority: typeof t.fetchPriority == "string" ? t.fetchPriority : void 0
					});
				}
			} else t ?? i.d.M(e);
		}
	}, e.preload = function(e, t) {
		if (typeof e == "string" && typeof t == "object" && t && typeof t.as == "string") {
			var n = t.as, r = u(n, t.crossOrigin);
			i.d.L(e, n, {
				crossOrigin: r,
				integrity: typeof t.integrity == "string" ? t.integrity : void 0,
				nonce: typeof t.nonce == "string" ? t.nonce : void 0,
				type: typeof t.type == "string" ? t.type : void 0,
				fetchPriority: typeof t.fetchPriority == "string" ? t.fetchPriority : void 0,
				referrerPolicy: typeof t.referrerPolicy == "string" ? t.referrerPolicy : void 0,
				imageSrcSet: typeof t.imageSrcSet == "string" ? t.imageSrcSet : void 0,
				imageSizes: typeof t.imageSizes == "string" ? t.imageSizes : void 0,
				media: typeof t.media == "string" ? t.media : void 0
			});
		}
	}, e.preloadModule = function(e, t) {
		if (typeof e == "string") {
			if (t) {
				var n = u(t.as, t.crossOrigin);
				i.d.m(e, {
					as: typeof t.as == "string" && t.as !== "script" ? t.as : void 0,
					crossOrigin: n,
					integrity: typeof t.integrity == "string" ? t.integrity : void 0,
					nonce: typeof t.nonce == "string" ? t.nonce : void 0,
					fetchPriority: typeof t.fetchPriority == "string" ? t.fetchPriority : void 0
				});
			} else i.d.m(e);
		}
	}, e.requestFormReset = function(e) {
		i.d.r(e);
	}, e.unstable_batchedUpdates = function(e, t) {
		return e(t);
	}, e.useFormState = function(e, t, n) {
		return l.H.useFormState(e, t, n);
	}, e.useFormStatus = function() {
		return l.H.useHostTransitionStatus();
	}, e.version = "19.3.1";
})), g = /* @__PURE__ */ s(((e, t) => {
	function n() {
		if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < "u" && typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE == "function") try {
			__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(n);
		} catch (e) {
			console.error(e);
		}
	}
	n(), t.exports = h();
})), _ = /* @__PURE__ */ s(((e) => {
	var t = f(), n = m(), r = g();
	function i(e) {
		var t = "https://react.dev/errors/" + e;
		if (1 < arguments.length) {
			t += "?args[]=" + encodeURIComponent(arguments[1]);
			for (var n = 2; n < arguments.length; n++) t += "&args[]=" + encodeURIComponent(arguments[n]);
		}
		return "Minified React error #" + e + "; visit " + t + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
	}
	function a(e) {
		return !(!e || e.nodeType !== 1 && e.nodeType !== 9 && e.nodeType !== 11);
	}
	function o(e) {
		for (var t = e, n = t; n && !n.alternate;) t = n, t.flags & 4098 && (e = t.return), n = t.return;
		for (; t.return;) t = t.return;
		return t.tag === 3 ? e : null;
	}
	function s(e) {
		if (e.tag === 13) {
			var t = e.memoizedState;
			if (t === null && (e = e.alternate, e !== null && (t = e.memoizedState)), t !== null) return t.dehydrated;
		}
		return null;
	}
	function c(e) {
		if (e.tag === 31) {
			var t = e.memoizedState;
			if (t === null && (e = e.alternate, e !== null && (t = e.memoizedState)), t !== null) return t.dehydrated;
		}
		return null;
	}
	function l(e) {
		if (o(e) !== e) throw Error(i(188));
	}
	function u(e) {
		var t = e.alternate;
		if (!t) {
			if (t = o(e), t === null) throw Error(i(188));
			return t === e ? e : null;
		}
		for (var n = e, r = t;;) {
			var a = n.return;
			if (a === null) break;
			var s = a.alternate;
			if (s === null) {
				if (r = a.return, r !== null) {
					n = r;
					continue;
				}
				break;
			}
			if (a.child === s.child) {
				for (s = a.child; s;) {
					if (s === n) return l(a), e;
					if (s === r) return l(a), t;
					s = s.sibling;
				}
				throw Error(i(188));
			}
			if (n.return !== r.return) n = a, r = s;
			else {
				for (var c = !1, u = a.child; u;) {
					if (u === n) {
						c = !0, n = a, r = s;
						break;
					}
					if (u === r) {
						c = !0, r = a, n = s;
						break;
					}
					u = u.sibling;
				}
				if (!c) {
					for (u = s.child; u;) {
						if (u === n) {
							c = !0, n = s, r = a;
							break;
						}
						if (u === r) {
							c = !0, r = s, n = a;
							break;
						}
						u = u.sibling;
					}
					if (!c) throw Error(i(189));
				}
			}
			if (n.alternate !== r) throw Error(i(190));
		}
		if (n.tag !== 3) throw Error(i(188));
		return n.stateNode.current === n ? e : t;
	}
	function d(e) {
		var t = e.tag;
		if (t === 5 || t === 26 || t === 27 || t === 6) return e;
		for (e = e.child; e !== null;) {
			if (t = d(e), t !== null) return t;
			e = e.sibling;
		}
		return null;
	}
	function p(e, t, n, r, i, a) {
		for (; e !== null;) {
			if ((e.tag === 5 || e.tag === 27 || e.tag === 6) && n(e, r, i, a) || (e.tag !== 22 || e.memoizedState === null) && (t || e.tag !== 5 && e.tag !== 27) && p(e.child, t, n, r, i, a)) return !0;
			e = e.sibling;
		}
		return !1;
	}
	function h(e) {
		for (e = e.return; e !== null;) {
			if (e.tag === 3 || e.tag === 5 || e.tag === 27) return e;
			e = e.return;
		}
		return null;
	}
	function _(e) {
		var t = !1;
		for (e = e.return; e !== null && (e.tag === 4 && (t = !0), e.tag !== 3 && e.tag !== 5 && e.tag !== 27);) e = e.return;
		return t;
	}
	function v(e) {
		var t = [null, null], n = h(e);
		return n === null || y(t, e, n.child, { foundSelf: !1 }), t;
	}
	function y(e, t, n, r) {
		for (; n !== null;) {
			if (n === t) r.foundSelf = !0;
			else if (n.tag === 5 || n.tag === 27 || n.tag === 6) {
				if (r.foundSelf) return e[1] = n, !0;
				e[0] = n;
			} else if ((n.tag !== 22 || n.memoizedState === null) && y(e, t, n.child, r)) return !0;
			n = n.sibling;
		}
		return !1;
	}
	function b(e) {
		switch (e.tag) {
			case 5:
			case 27:
			case 6: return e.stateNode;
			case 3: return e.stateNode.containerInfo;
			default: throw Error(i(559));
		}
	}
	var x = null, S = null;
	function C(e, t, n) {
		return e === n || e === t && (x = e, !0);
	}
	function w(e, t, n) {
		return e === n ? (S = e, !1) : e === t && (S !== null && (x = e), !0);
	}
	function T(e) {
		if (e === null) return null;
		do
			e = e === null ? null : e.return;
		while (e && e.tag !== 5 && e.tag !== 27 && e.tag !== 3);
		return e || null;
	}
	function E(e, t, n) {
		for (var r = 0, i = e; i; i = n(i)) r++;
		i = 0;
		for (var a = t; a; a = n(a)) i++;
		for (; 0 < r - i;) e = n(e), r--;
		for (; 0 < i - r;) t = n(t), i--;
		for (; r--;) {
			if (e === t || t !== null && e === t.alternate) return e;
			e = n(e), t = n(t);
		}
		return null;
	}
	var D = Object.assign, ee = Symbol.for("react.element"), O = Symbol.for("react.transitional.element"), te = Symbol.for("react.portal"), ne = Symbol.for("react.fragment"), re = Symbol.for("react.strict_mode"), ie = Symbol.for("react.profiler"), ae = Symbol.for("react.consumer"), oe = Symbol.for("react.context"), se = Symbol.for("react.forward_ref"), ce = Symbol.for("react.suspense"), le = Symbol.for("react.suspense_list"), ue = Symbol.for("react.memo"), de = Symbol.for("react.lazy"), fe = Symbol.for("react.activity"), pe = Symbol.for("react.legacy_hidden"), me = Symbol.for("react.memo_cache_sentinel"), he = Symbol.for("react.view_transition"), ge = Symbol.for("react.recoverable"), _e = Symbol.iterator;
	function ve(e) {
		return typeof e != "object" || !e ? null : (e = _e && e[_e] || e["@@iterator"], typeof e == "function" ? e : null);
	}
	var ye = Symbol.for("react.client.reference");
	function be(e) {
		if (e == null) return null;
		if (typeof e == "function") return e.$$typeof === ye ? null : e.displayName || e.name || null;
		if (typeof e == "string") return e;
		switch (e) {
			case ne: return "Fragment";
			case ie: return "Profiler";
			case re: return "StrictMode";
			case ce: return "Suspense";
			case le: return "SuspenseList";
			case fe: return "Activity";
			case he: return "ViewTransition";
		}
		if (typeof e == "object") switch (e.$$typeof) {
			case te: return "Portal";
			case oe: return e.displayName || "Context";
			case ae: return (e._context.displayName || "Context") + ".Consumer";
			case se:
				var t = e.render;
				return e = e.displayName, e ||= (e = t.displayName || t.name || "", e === "" ? "ForwardRef" : "ForwardRef(" + e + ")"), e;
			case ue: return t = e.displayName || null, t === null ? be(e.type) || "Memo" : t;
			case de:
				t = e._payload, e = e._init;
				try {
					return be(e(t));
				} catch {}
		}
		return null;
	}
	var xe = Array.isArray, k = n.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, Se = r.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, Ce = {
		pending: !1,
		data: null,
		method: null,
		action: null
	}, we = [], Te = -1;
	function Ee(e) {
		return { current: e };
	}
	function De(e) {
		0 > Te || (e.current = we[Te], we[Te] = null, Te--);
	}
	function Oe(e, t) {
		Te++, we[Te] = e.current, e.current = t;
	}
	var ke = Ee(null), Ae = Ee(null), je = Ee(null), Me = Ee(null);
	function Ne(e, t) {
		switch (Oe(je, t), Oe(Ae, e), Oe(ke, null), t.nodeType) {
			case 9:
			case 11:
				e = (e = t.documentElement) && (e = e.namespaceURI) ? Sp(e) : 0;
				break;
			default: if (e = t.tagName, t = t.namespaceURI) t = Sp(t), e = Cp(t, e);
			else switch (e) {
				case "svg":
					e = 1;
					break;
				case "math":
					e = 2;
					break;
				default: e = 0;
			}
		}
		De(ke), Oe(ke, e);
	}
	function Pe() {
		De(ke), De(Ae), De(je);
	}
	function Fe(e) {
		var t = e.memoizedState;
		t !== null && (_h._currentValue = t.memoizedState, Oe(Me, e)), t = ke.current;
		var n = Cp(t, e.type);
		t !== n && (Oe(Ae, e), Oe(ke, n));
	}
	function Ie(e) {
		Ae.current === e && (De(ke), De(Ae)), Me.current === e && (De(Me), _h._currentValue = Ce);
	}
	var Le, Re;
	function ze(e) {
		if (Le === void 0) try {
			throw Error();
		} catch (e) {
			var t = e.stack.trim().match(/\n( *(at )?)/);
			Le = t && t[1] || "", Re = -1 < e.stack.indexOf("\n    at") ? " (<anonymous>)" : -1 < e.stack.indexOf("@") ? "@unknown:0:0" : "";
		}
		return "\n" + Le + e + Re;
	}
	var Be = !1;
	function Ve(e, t) {
		if (!e || Be) return "";
		Be = !0;
		var n = Error.prepareStackTrace;
		Error.prepareStackTrace = void 0;
		try {
			var r = { DetermineComponentFrameRoot: function() {
				try {
					if (t) {
						var n = function() {
							throw Error();
						};
						if (Object.defineProperty(n.prototype, "props", { set: function() {
							throw Error();
						} }), typeof Reflect == "object" && Reflect.construct) {
							try {
								Reflect.construct(n, []);
							} catch (e) {
								var r = e;
							}
							Reflect.construct(e, [], n);
						} else {
							try {
								n.call();
							} catch (e) {
								r = e;
							}
							n = !1;
							try {
								var i = Object.getOwnPropertyDescriptor(e.prototype, "props");
								Object.defineProperty(e.prototype, "props", {
									configurable: !0,
									set: function() {
										throw Error();
									}
								}), n = !0, new e();
							} finally {
								n && (i === void 0 ? delete e.prototype.props : Object.defineProperty(e.prototype, "props", i));
							}
						}
					} else {
						try {
							throw Error();
						} catch (e) {
							r = e;
						}
						(n = e()) && typeof n.catch == "function" && n.catch(function() {});
					}
				} catch (e) {
					if (e && r && typeof e.stack == "string") return [e.stack, r.stack];
				}
				return [null, null];
			} };
			r.DetermineComponentFrameRoot.displayName = "DetermineComponentFrameRoot";
			var i = Object.getOwnPropertyDescriptor(r.DetermineComponentFrameRoot, "name");
			i && i.configurable && Object.defineProperty(r.DetermineComponentFrameRoot, "name", { value: "DetermineComponentFrameRoot" });
			var a = r.DetermineComponentFrameRoot(), o = a[0], s = a[1];
			if (o && s) {
				var c = o.split("\n"), l = s.split("\n");
				for (i = r = 0; r < c.length && !c[r].includes("DetermineComponentFrameRoot");) r++;
				for (; i < l.length && !l[i].includes("DetermineComponentFrameRoot");) i++;
				if (r === c.length || i === l.length) for (r = c.length - 1, i = l.length - 1; 1 <= r && 0 <= i && c[r] !== l[i];) i--;
				for (; 1 <= r && 0 <= i; r--, i--) if (c[r] !== l[i]) {
					if (r !== 1 || i !== 1) do
						if (r--, i--, 0 > i || c[r] !== l[i]) {
							var u = "\n" + c[r].replace(" at new ", " at ");
							return e.displayName && u.includes("<anonymous>") && (u = u.replace("<anonymous>", e.displayName)), u;
						}
					while (1 <= r && 0 <= i);
					break;
				}
			}
		} finally {
			Be = !1, Error.prepareStackTrace = n;
		}
		return (n = e ? e.displayName || e.name : "") ? ze(n) : "";
	}
	function He(e, t) {
		switch (e.tag) {
			case 26:
			case 27:
			case 5: return ze(e.type);
			case 16: return ze("Lazy");
			case 13: return e.child !== t && t !== null ? ze("Suspense Fallback") : ze("Suspense");
			case 19: return ze("SuspenseList");
			case 0:
			case 15: return Ve(e.type, !1);
			case 11: return Ve(e.type.render, !1);
			case 1: return Ve(e.type, !0);
			case 31: return ze("Activity");
			case 30: return ze("ViewTransition");
			default: return "";
		}
	}
	function Ue(e) {
		try {
			var t = "", n = null;
			do
				t += He(e, n), n = e, e = e.return;
			while (e);
			return t;
		} catch (e) {
			return "\nError generating stack: " + e.message + "\n" + e.stack;
		}
	}
	var We = Object.prototype.hasOwnProperty, Ge = t.unstable_scheduleCallback, Ke = t.unstable_cancelCallback, qe = t.unstable_shouldYield, Je = t.unstable_requestPaint, Ye = t.unstable_now, Xe = t.unstable_getCurrentPriorityLevel, Ze = t.unstable_ImmediatePriority, Qe = t.unstable_UserBlockingPriority, $e = t.unstable_NormalPriority, et = t.unstable_LowPriority, tt = t.unstable_IdlePriority, nt = t.log, rt = t.unstable_setDisableYieldValue, it = null, at = null;
	function ot(e) {
		if (typeof nt == "function" && rt(e), at && typeof at.setStrictMode == "function") try {
			at.setStrictMode(it, e);
		} catch {}
	}
	var st = Math.clz32 ? Math.clz32 : ut, ct = Math.log, lt = Math.LN2;
	function ut(e) {
		return e >>>= 0, e === 0 ? 32 : 31 - (ct(e) / lt | 0) | 0;
	}
	var dt = 256, ft = 262144, pt = 4194304;
	function mt(e) {
		var t = e & 42;
		if (t !== 0) return t;
		switch (e & -e) {
			case 1: return 1;
			case 2: return 2;
			case 4: return 4;
			case 8: return 8;
			case 16: return 16;
			case 32: return 32;
			case 64: return 64;
			case 128: return 128;
			case 256:
			case 512:
			case 1024:
			case 2048:
			case 4096:
			case 8192:
			case 16384:
			case 32768:
			case 65536:
			case 131072: return e & -e;
			case 262144:
			case 524288:
			case 1048576:
			case 2097152: return e & 3932160;
			case 4194304:
			case 8388608:
			case 16777216:
			case 33554432: return e & 62914560;
			case 67108864: return 67108864;
			case 134217728: return 134217728;
			case 268435456: return 268435456;
			case 536870912: return 536870912;
			case 1073741824: return 0;
			default: return e;
		}
	}
	function ht(e, t, n) {
		var r = e.pendingLanes;
		if (r === 0) return 0;
		var i = 0, a = e.suspendedLanes, o = e.pingedLanes;
		e = e.warmLanes;
		var s = r & 134217727;
		return s === 0 ? (s = r & ~a, s === 0 ? o === 0 ? n || (n = r & ~e, n !== 0 && (i = mt(n))) : i = mt(o) : i = mt(s)) : (r = s & ~a, r === 0 ? (o &= s, o === 0 ? n || (n = s & ~e, n !== 0 && (i = mt(n))) : i = mt(o)) : i = mt(r)), i === 0 ? 0 : t !== 0 && t !== i && (t & a) === 0 && (a = i & -i, n = t & -t, a >= n || a === 32 && n & 4194048) ? t : i;
	}
	function gt(e, t) {
		return (e.pendingLanes & ~(e.suspendedLanes & ~e.pingedLanes) & t) === 0;
	}
	function _t(e, t) {
		t & 8 && (t |= t & 32);
		var n = e.entangledLanes;
		if (n !== 0) for (e = e.entanglements, n &= t; 0 < n;) {
			var r = 31 - st(n), i = 1 << r;
			t |= e[r], n &= ~i;
		}
		return t;
	}
	function vt(e, t) {
		switch (e) {
			case 1:
			case 2:
			case 4:
			case 8:
			case 64: return t + 250;
			case 16:
			case 32:
			case 128:
			case 256:
			case 512:
			case 1024:
			case 2048:
			case 4096:
			case 8192:
			case 16384:
			case 32768:
			case 65536:
			case 131072:
			case 262144:
			case 524288:
			case 1048576:
			case 2097152: return t + 5e3;
			case 4194304:
			case 8388608:
			case 16777216:
			case 33554432: return -1;
			case 67108864:
			case 134217728:
			case 268435456:
			case 536870912:
			case 1073741824: return -1;
			default: return -1;
		}
	}
	function yt() {
		var e = pt;
		return pt <<= 1, !(pt & 62914560) && (pt = 4194304), e;
	}
	function bt(e) {
		for (var t = [], n = 0; 31 > n; n++) t.push(e);
		return t;
	}
	function xt(e, t) {
		e.pendingLanes |= t, t !== 268435456 && (e.suspendedLanes = 0, e.pingedLanes = 0, e.warmLanes = 0);
	}
	function St(e, t, n, r, i, a) {
		var o = e.pendingLanes;
		e.pendingLanes = n, e.suspendedLanes = 0, e.pingedLanes = 0, e.warmLanes = 0, e.expiredLanes &= n, e.entangledLanes &= n, e.errorRecoveryDisabledLanes &= n, e.shellSuspendCounter = 0;
		var s = e.entanglements, c = e.expirationTimes, l = e.hiddenUpdates;
		for (n = o & ~n; 0 < n;) {
			var u = 31 - st(n), d = 1 << u;
			s[u] = 0, c[u] = -1;
			var f = l[u];
			if (f !== null) for (l[u] = null, u = 0; u < f.length; u++) {
				var p = f[u];
				p !== null && (p.lane &= -536870913);
			}
			n &= ~d;
		}
		r !== 0 && A(e, r, 0), a !== 0 && i === 0 && e.tag !== 0 && (e.suspendedLanes |= a & ~(o & ~t));
	}
	function A(e, t, n) {
		e.pendingLanes |= t, e.suspendedLanes &= ~t;
		var r = 31 - st(t);
		e.entangledLanes |= t, e.entanglements[r] = e.entanglements[r] | 1073741824 | n & 261930;
	}
	function Ct(e, t) {
		var n = e.entangledLanes |= t;
		for (e = e.entanglements; n;) {
			var r = 31 - st(n), i = 1 << r;
			i & t | e[r] & t && (e[r] |= t), n &= ~i;
		}
	}
	function wt(e, t) {
		var n = t & -t;
		return n = n & 42 ? 1 : Tt(n), (n & (e.suspendedLanes | t)) === 0 ? n : 0;
	}
	function Tt(e) {
		switch (e) {
			case 2:
				e = 1;
				break;
			case 8:
				e = 4;
				break;
			case 32:
				e = 16;
				break;
			case 256:
			case 512:
			case 1024:
			case 2048:
			case 4096:
			case 8192:
			case 16384:
			case 32768:
			case 65536:
			case 131072:
			case 262144:
			case 524288:
			case 1048576:
			case 2097152:
			case 4194304:
			case 8388608:
			case 16777216:
			case 33554432:
				e = 128;
				break;
			case 268435456:
				e = 134217728;
				break;
			default: e = 0;
		}
		return e;
	}
	function Et(e) {
		return e &= -e, 2 < e ? 8 < e ? e & 134217727 ? 32 : 268435456 : 8 : 2;
	}
	function Dt() {
		var e = Se.p;
		return e === 0 ? (e = window.event, e === void 0 ? 32 : Nh(e.type)) : e;
	}
	function Ot(e, t) {
		var n = Se.p;
		try {
			return Se.p = e, t();
		} finally {
			Se.p = n;
		}
	}
	var kt = Math.random().toString(36).slice(2), At = "__reactFiber$" + kt, jt = "__reactProps$" + kt, Mt = "__reactContainer$" + kt, Nt = "__reactEvents$" + kt, Pt = "__reactListeners$" + kt, Ft = "__reactHandles$" + kt, It = "__reactResources$" + kt, Lt = "__reactMarker$" + kt, Rt = "__reactLoad$" + kt;
	function zt(e) {
		delete e[At], delete e[jt], delete e[Pt], delete e[Ft];
	}
	function Bt(e) {
		var t;
		if (t = e[At]) return t;
		for (var n = e.parentNode; n;) {
			if (t = n[Mt] || n[At]) {
				if (n = t.alternate, t.child !== null || n !== null && n.child !== null) for (e = Cm(e); e !== null;) {
					if (n = e[At]) return n;
					e = Cm(e);
				}
				return t;
			}
			e = n, n = e.parentNode;
		}
		return null;
	}
	function j(e) {
		if (e = e[At] || e[Mt]) {
			var t = e.tag;
			if (t === 5 || t === 6 || t === 13 || t === 31 || t === 26 || t === 27 || t === 3) return e;
		}
		return null;
	}
	function Vt(e) {
		var t = e.tag;
		if (t === 5 || t === 26 || t === 27 || t === 6) return e.stateNode;
		throw Error(i(33));
	}
	function Ht(e) {
		var t = e[It];
		return t ||= e[It] = {
			hoistableStyles: /* @__PURE__ */ new Map(),
			hoistableScripts: /* @__PURE__ */ new Map()
		}, t;
	}
	function M(e) {
		e[Lt] = !0;
	}
	function Ut(e) {
		e[Rt] = void 0;
	}
	var Wt = /* @__PURE__ */ new Set(), Gt = {};
	function Kt(e, t) {
		qt(e, t), qt(e + "Capture", t);
	}
	function qt(e, t) {
		for (Gt[e] = t, e = 0; e < t.length; e++) Wt.add(t[e]);
	}
	var Jt = RegExp("^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$"), Yt = {}, Xt = {};
	function Zt(e) {
		return We.call(Xt, e) ? !0 : We.call(Yt, e) ? !1 : Jt.test(e) ? Xt[e] = !0 : (Yt[e] = !0, !1);
	}
	var Qt = !1;
	function $t() {
		var e = Qt;
		return Qt = !1, e;
	}
	function en(e, t, n) {
		if (Zt(t)) {
			if (n === null) e.removeAttribute(t);
			else {
				switch (typeof n) {
					case "undefined":
					case "function":
					case "symbol":
						e.removeAttribute(t);
						return;
					case "boolean":
						var r = t.toLowerCase().slice(0, 5);
						if (r !== "data-" && r !== "aria-") {
							e.removeAttribute(t);
							return;
						}
				}
				e.setAttribute(t, n);
			}
		}
	}
	function tn(e, t, n) {
		if (n === null) e.removeAttribute(t);
		else {
			switch (typeof n) {
				case "undefined":
				case "function":
				case "symbol":
				case "boolean":
					e.removeAttribute(t);
					return;
			}
			e.setAttribute(t, n);
		}
	}
	function nn(e, t, n, r) {
		if (r === null) e.removeAttribute(n);
		else {
			switch (typeof r) {
				case "undefined":
				case "function":
				case "symbol":
				case "boolean":
					e.removeAttribute(n);
					return;
			}
			e.setAttributeNS(t, n, r);
		}
	}
	function rn(e) {
		switch (typeof e) {
			case "bigint":
			case "boolean":
			case "number":
			case "string":
			case "undefined": return e;
			case "object": return e;
			default: return "";
		}
	}
	function an(e) {
		var t = e.type;
		return (e = e.nodeName) && e.toLowerCase() === "input" && (t === "checkbox" || t === "radio");
	}
	function on(e, t, n) {
		var r = Object.getOwnPropertyDescriptor(e.constructor.prototype, t);
		if (!e.hasOwnProperty(t) && r !== void 0 && typeof r.get == "function" && typeof r.set == "function") {
			var i = r.get, a = r.set;
			return Object.defineProperty(e, t, {
				configurable: !0,
				get: function() {
					return i.call(this);
				},
				set: function(e) {
					n = "" + e, a.call(this, e);
				}
			}), Object.defineProperty(e, t, { enumerable: r.enumerable }), {
				getValue: function() {
					return n;
				},
				setValue: function(e) {
					n = "" + e;
				},
				stopTracking: function() {
					e._valueTracker = null, delete e[t];
				}
			};
		}
	}
	function sn(e) {
		if (!e._valueTracker) {
			var t = an(e) ? "checked" : "value";
			e._valueTracker = on(e, t, "" + e[t]);
		}
	}
	function cn(e) {
		if (!e) return !1;
		var t = e._valueTracker;
		if (!t) return !0;
		var n = t.getValue(), r = "";
		return e && (r = an(e) ? e.checked ? "true" : "false" : e.value), e = r, e !== n && (t.setValue(e), !0);
	}
	var ln = /[\n"\\]/g;
	function un(e) {
		return e.replace(ln, function(e) {
			return "\\" + e.charCodeAt(0).toString(16) + " ";
		});
	}
	function dn(e, t, n, r, i, a, o, s) {
		e.name = "", o != null && typeof o != "function" && typeof o != "symbol" && typeof o != "boolean" ? e.type = o : e.removeAttribute("type"), t == null ? o !== "submit" && o !== "reset" || e.removeAttribute("value") : o === "number" ? (t === 0 && e.value === "" || e.value != t) && (e.value = "" + rn(t)) : e.value !== "" + rn(t) && (e.value = "" + rn(t)), t == null ? n == null ? r != null && e.removeAttribute("value") : pn(e, rn(n)) : o === "number" && e.value == t ? pn(e, rn(e.value)) : pn(e, rn(t)), i == null && a != null && (e.defaultChecked = !!a), i != null && (e.checked = i && typeof i != "function" && typeof i != "symbol"), s != null && typeof s != "function" && typeof s != "symbol" && typeof s != "boolean" ? e.name = "" + rn(s) : e.removeAttribute("name");
	}
	function fn(e, t, n, r, i, a, o, s) {
		if (a != null && typeof a != "function" && typeof a != "symbol" && typeof a != "boolean" && (e.type = a), t != null || n != null) {
			if (!(a !== "submit" && a !== "reset" || t != null)) {
				sn(e);
				return;
			}
			n = n == null ? "" : "" + rn(n), t = t == null ? n : "" + rn(t), s || t === e.value || (e.value = t), e.defaultValue = t;
		}
		r ??= i, r = typeof r != "function" && typeof r != "symbol" && !!r, e.checked = s ? e.checked : !!r, e.defaultChecked = !!r, o != null && typeof o != "function" && typeof o != "symbol" && typeof o != "boolean" && (e.name = o), sn(e);
	}
	function pn(e, t) {
		e.defaultValue !== "" + t && (e.defaultValue = "" + t);
	}
	function mn(e, t, n, r) {
		if (e = e.options, t) {
			t = {};
			for (var i = 0; i < n.length; i++) t["$" + n[i]] = !0;
			for (n = 0; n < e.length; n++) i = t.hasOwnProperty("$" + e[n].value), e[n].selected !== i && (e[n].selected = i), i && r && (e[n].defaultSelected = !0);
		} else {
			for (n = "" + rn(n), t = null, i = 0; i < e.length; i++) {
				if (e[i].value === n) {
					e[i].selected = !0, r && (e[i].defaultSelected = !0);
					return;
				}
				t !== null || e[i].disabled || (t = e[i]);
			}
			t !== null && (t.selected = !0);
		}
	}
	function hn(e, t, n) {
		t != null && (t = "" + rn(t), t !== e.value && (e.value = t), n == null) ? e.defaultValue !== t && (e.defaultValue = t) : e.defaultValue = n == null ? "" : "" + rn(n);
	}
	function gn(e, t, n, r) {
		if (t == null) {
			if (r != null) {
				if (n != null) throw Error(i(92));
				if (xe(r)) {
					if (1 < r.length) throw Error(i(93));
					r = r[0];
				}
				n = r;
			}
			n ??= "", t = n;
		}
		n = rn(t), e.defaultValue = n, r = e.textContent, r === n && r !== "" && r !== null && (e.value = r), sn(e);
	}
	function _n(e, t) {
		if (t) {
			var n = e.firstChild;
			if (n && n === e.lastChild && n.nodeType === 3) {
				n.nodeValue = t;
				return;
			}
		}
		e.textContent = t;
	}
	var vn = new Set("animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp".split(" "));
	function yn(e, t, n) {
		var r = t.indexOf("--") === 0;
		n == null || typeof n == "boolean" || n === "" ? r ? e.setProperty(t, "") : t === "float" ? e.cssFloat = "" : e[t] = "" : r ? e.setProperty(t, n) : typeof n != "number" || n === 0 || vn.has(t) ? t === "float" ? e.cssFloat = n : e[t] = ("" + n).trim() : e[t] = n + "px";
	}
	function bn(e, t, n) {
		if (t != null && typeof t != "object") throw Error(i(62));
		if (e = e.style, n != null) {
			for (var r in n) !n.hasOwnProperty(r) || t != null && t.hasOwnProperty(r) || (r.indexOf("--") === 0 ? e.setProperty(r, "") : r === "float" ? e.cssFloat = "" : e[r] = "", Qt = !0);
			for (var a in t) r = t[a], t.hasOwnProperty(a) && n[a] !== r && (yn(e, a, r), Qt = !0);
		} else for (var o in t) t.hasOwnProperty(o) && yn(e, o, t[o]);
	}
	function xn(e) {
		if (e.indexOf("-") === -1) return !1;
		switch (e) {
			case "annotation-xml":
			case "color-profile":
			case "font-face":
			case "font-face-src":
			case "font-face-uri":
			case "font-face-format":
			case "font-face-name":
			case "missing-glyph": return !1;
			default: return !0;
		}
	}
	var Sn = /* @__PURE__ */ new Map([
		["acceptCharset", "accept-charset"],
		["htmlFor", "for"],
		["httpEquiv", "http-equiv"],
		["crossOrigin", "crossorigin"],
		["accentHeight", "accent-height"],
		["alignmentBaseline", "alignment-baseline"],
		["arabicForm", "arabic-form"],
		["baselineShift", "baseline-shift"],
		["capHeight", "cap-height"],
		["clipPath", "clip-path"],
		["clipRule", "clip-rule"],
		["colorInterpolation", "color-interpolation"],
		["colorInterpolationFilters", "color-interpolation-filters"],
		["colorProfile", "color-profile"],
		["colorRendering", "color-rendering"],
		["dominantBaseline", "dominant-baseline"],
		["enableBackground", "enable-background"],
		["fillOpacity", "fill-opacity"],
		["fillRule", "fill-rule"],
		["floodColor", "flood-color"],
		["floodOpacity", "flood-opacity"],
		["fontFamily", "font-family"],
		["fontSize", "font-size"],
		["fontSizeAdjust", "font-size-adjust"],
		["fontStretch", "font-stretch"],
		["fontStyle", "font-style"],
		["fontVariant", "font-variant"],
		["fontWeight", "font-weight"],
		["glyphName", "glyph-name"],
		["glyphOrientationHorizontal", "glyph-orientation-horizontal"],
		["glyphOrientationVertical", "glyph-orientation-vertical"],
		["horizAdvX", "horiz-adv-x"],
		["horizOriginX", "horiz-origin-x"],
		["imageRendering", "image-rendering"],
		["letterSpacing", "letter-spacing"],
		["lightingColor", "lighting-color"],
		["markerEnd", "marker-end"],
		["markerMid", "marker-mid"],
		["markerStart", "marker-start"],
		["maskType", "mask-type"],
		["overlinePosition", "overline-position"],
		["overlineThickness", "overline-thickness"],
		["paintOrder", "paint-order"],
		["panose-1", "panose-1"],
		["pointerEvents", "pointer-events"],
		["renderingIntent", "rendering-intent"],
		["shapeRendering", "shape-rendering"],
		["stopColor", "stop-color"],
		["stopOpacity", "stop-opacity"],
		["strikethroughPosition", "strikethrough-position"],
		["strikethroughThickness", "strikethrough-thickness"],
		["strokeDasharray", "stroke-dasharray"],
		["strokeDashoffset", "stroke-dashoffset"],
		["strokeLinecap", "stroke-linecap"],
		["strokeLinejoin", "stroke-linejoin"],
		["strokeMiterlimit", "stroke-miterlimit"],
		["strokeOpacity", "stroke-opacity"],
		["strokeWidth", "stroke-width"],
		["textAnchor", "text-anchor"],
		["textDecoration", "text-decoration"],
		["textRendering", "text-rendering"],
		["transformOrigin", "transform-origin"],
		["underlinePosition", "underline-position"],
		["underlineThickness", "underline-thickness"],
		["unicodeBidi", "unicode-bidi"],
		["unicodeRange", "unicode-range"],
		["unitsPerEm", "units-per-em"],
		["vAlphabetic", "v-alphabetic"],
		["vHanging", "v-hanging"],
		["vIdeographic", "v-ideographic"],
		["vMathematical", "v-mathematical"],
		["vectorEffect", "vector-effect"],
		["vertAdvY", "vert-adv-y"],
		["vertOriginX", "vert-origin-x"],
		["vertOriginY", "vert-origin-y"],
		["wordSpacing", "word-spacing"],
		["writingMode", "writing-mode"],
		["xmlnsXlink", "xmlns:xlink"],
		["xHeight", "x-height"]
	]), Cn = /^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;
	function wn(e) {
		return Cn.test("" + e) ? "javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')" : e;
	}
	function Tn() {}
	var En = null;
	function Dn(e) {
		return e = e.target || e.srcElement || window, e.correspondingUseElement && (e = e.correspondingUseElement), e.nodeType === 3 ? e.parentNode : e;
	}
	var On = null, kn = null;
	function An(e) {
		var t = j(e);
		if (t && (e = t.stateNode)) {
			var n = e[jt] || null;
			a: switch (e = t.stateNode, t.type) {
				case "input":
					if (dn(e, n.value, n.defaultValue, n.defaultValue, n.checked, n.defaultChecked, n.type, n.name), t = n.name, n.type === "radio" && t != null) {
						for (n = e; n.parentNode;) n = n.parentNode;
						for (n = n.querySelectorAll("input[name=\"" + un("" + t) + "\"][type=\"radio\"]"), t = 0; t < n.length; t++) {
							var r = n[t];
							if (r !== e && r.form === e.form) {
								var a = r[jt] || null;
								if (!a) throw Error(i(90));
								dn(r, a.value, a.defaultValue, a.defaultValue, a.checked, a.defaultChecked, a.type, a.name);
							}
						}
						for (t = 0; t < n.length; t++) r = n[t], r.form === e.form && cn(r);
					}
					break a;
				case "textarea":
					hn(e, n.value, n.defaultValue);
					break a;
				case "select": t = n.value, t != null && mn(e, !!n.multiple, t, !1);
			}
		}
	}
	var jn = !1;
	function Mn(e, t, n) {
		if (jn) return e(t, n);
		jn = !0;
		try {
			return e(t);
		} finally {
			if (jn = !1, (On !== null || kn !== null) && (Zd(), On && (t = On, e = kn, kn = On = null, An(t), e))) for (t = 0; t < e.length; t++) An(e[t]);
		}
	}
	function Nn(e, t) {
		var n = e.stateNode;
		if (n === null) return null;
		var r = n[jt] || null;
		if (r === null) return null;
		n = r[t];
		a: switch (t) {
			case "onClick":
			case "onClickCapture":
			case "onDoubleClick":
			case "onDoubleClickCapture":
			case "onMouseDown":
			case "onMouseDownCapture":
			case "onMouseMove":
			case "onMouseMoveCapture":
			case "onMouseUp":
			case "onMouseUpCapture":
			case "onMouseEnter":
				(r = !r.disabled) || (e = e.type, r = e !== "button" && e !== "input" && e !== "select" && e !== "textarea"), e = !r;
				break a;
			default: e = !1;
		}
		if (e) return null;
		if (n && typeof n != "function") throw Error(i(231, t, typeof n));
		return n;
	}
	var Pn = typeof window < "u" && window.document !== void 0 && window.document.createElement !== void 0, Fn = !1;
	if (Pn) try {
		var In = {};
		Object.defineProperty(In, "passive", { get: function() {
			Fn = !0;
		} }), window.addEventListener("test", In, In), window.removeEventListener("test", In, In);
	} catch {
		Fn = !1;
	}
	var Ln = null, Rn = null, zn = null;
	function Bn() {
		if (zn) return zn;
		var e, t = Rn, n = t.length, r, i = "value" in Ln ? Ln.value : Ln.textContent, a = i.length;
		for (e = 0; e < n && t[e] === i[e]; e++);
		var o = n - e;
		for (r = 1; r <= o && t[n - r] === i[a - r]; r++);
		return zn = i.slice(e, 1 < r ? 1 - r : void 0);
	}
	function Vn(e) {
		var t = e.keyCode;
		return "charCode" in e ? (e = e.charCode, e === 0 && t === 13 && (e = 13)) : e = t, e === 10 && (e = 13), 32 <= e || e === 13 ? e : 0;
	}
	function Hn() {
		return !0;
	}
	function Un() {
		return !1;
	}
	function Wn(e) {
		function t(t, n, r, i, a) {
			for (var o in this._reactName = t, this._targetInst = r, this.type = n, this.nativeEvent = i, this.target = a, this.currentTarget = null, e) e.hasOwnProperty(o) && (t = e[o], this[o] = t ? t(i) : i[o]);
			return this.isDefaultPrevented = (i.defaultPrevented == null ? !1 === i.returnValue : i.defaultPrevented) ? Hn : Un, this.isPropagationStopped = Un, this;
		}
		return D(t.prototype, {
			preventDefault: function() {
				this.defaultPrevented = !0;
				var e = this.nativeEvent;
				e && (e.preventDefault ? e.preventDefault() : typeof e.returnValue != "unknown" && (e.returnValue = !1), this.isDefaultPrevented = Hn);
			},
			stopPropagation: function() {
				var e = this.nativeEvent;
				e && (e.stopPropagation ? e.stopPropagation() : typeof e.cancelBubble != "unknown" && (e.cancelBubble = !0), this.isPropagationStopped = Hn);
			},
			persist: function() {},
			isPersistent: Hn
		}), t;
	}
	var Gn = {
		eventPhase: 0,
		bubbles: 0,
		cancelable: 0,
		timeStamp: function(e) {
			return e.timeStamp || Date.now();
		},
		defaultPrevented: 0,
		isTrusted: 0
	}, Kn = Wn(Gn), qn = D({}, Gn, {
		view: 0,
		detail: 0
	}), Jn = Wn(qn), Yn, Xn, Zn, Qn = D({}, qn, {
		screenX: 0,
		screenY: 0,
		clientX: 0,
		clientY: 0,
		pageX: 0,
		pageY: 0,
		ctrlKey: 0,
		shiftKey: 0,
		altKey: 0,
		metaKey: 0,
		getModifierState: lr,
		button: 0,
		buttons: 0,
		relatedTarget: function(e) {
			return e.relatedTarget === void 0 ? e.fromElement === e.srcElement ? e.toElement : e.fromElement : e.relatedTarget;
		},
		movementX: function(e) {
			return "movementX" in e ? e.movementX : (e !== Zn && (Zn && e.type === "mousemove" ? (Yn = e.screenX - Zn.screenX, Xn = e.screenY - Zn.screenY) : Xn = Yn = 0, Zn = e), Yn);
		},
		movementY: function(e) {
			return "movementY" in e ? e.movementY : Xn;
		}
	}), $n = Wn(Qn), er = Wn(D({}, Qn, { dataTransfer: 0 })), tr = Wn(D({}, qn, { relatedTarget: 0 })), nr = Wn(D({}, Gn, {
		animationName: 0,
		elapsedTime: 0,
		pseudoElement: 0
	})), rr = Wn(D({}, Gn, { clipboardData: function(e) {
		return "clipboardData" in e ? e.clipboardData : window.clipboardData;
	} })), ir = Wn(D({}, Gn, { data: 0 })), ar = {
		Esc: "Escape",
		Spacebar: " ",
		Left: "ArrowLeft",
		Up: "ArrowUp",
		Right: "ArrowRight",
		Down: "ArrowDown",
		Del: "Delete",
		Win: "OS",
		Menu: "ContextMenu",
		Apps: "ContextMenu",
		Scroll: "ScrollLock",
		MozPrintableKey: "Unidentified"
	}, or = {
		8: "Backspace",
		9: "Tab",
		12: "Clear",
		13: "Enter",
		16: "Shift",
		17: "Control",
		18: "Alt",
		19: "Pause",
		20: "CapsLock",
		27: "Escape",
		32: " ",
		33: "PageUp",
		34: "PageDown",
		35: "End",
		36: "Home",
		37: "ArrowLeft",
		38: "ArrowUp",
		39: "ArrowRight",
		40: "ArrowDown",
		45: "Insert",
		46: "Delete",
		112: "F1",
		113: "F2",
		114: "F3",
		115: "F4",
		116: "F5",
		117: "F6",
		118: "F7",
		119: "F8",
		120: "F9",
		121: "F10",
		122: "F11",
		123: "F12",
		144: "NumLock",
		145: "ScrollLock",
		224: "Meta"
	}, sr = {
		Alt: "altKey",
		Control: "ctrlKey",
		Meta: "metaKey",
		Shift: "shiftKey"
	};
	function cr(e) {
		var t = this.nativeEvent;
		return t.getModifierState ? t.getModifierState(e) : (e = sr[e]) ? !!t[e] : !1;
	}
	function lr() {
		return cr;
	}
	var ur = Wn(D({}, qn, {
		key: function(e) {
			if (e.key) {
				var t = ar[e.key] || e.key;
				if (t !== "Unidentified") return t;
			}
			return e.type === "keypress" ? (e = Vn(e), e === 13 ? "Enter" : String.fromCharCode(e)) : e.type === "keydown" || e.type === "keyup" ? or[e.keyCode] || "Unidentified" : "";
		},
		code: 0,
		location: 0,
		ctrlKey: 0,
		shiftKey: 0,
		altKey: 0,
		metaKey: 0,
		repeat: 0,
		locale: 0,
		getModifierState: lr,
		charCode: function(e) {
			return e.type === "keypress" ? Vn(e) : 0;
		},
		keyCode: function(e) {
			return e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
		},
		which: function(e) {
			return e.type === "keypress" ? Vn(e) : e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
		}
	})), dr = Wn(D({}, Qn, {
		pointerId: 0,
		width: 0,
		height: 0,
		pressure: 0,
		tangentialPressure: 0,
		tiltX: 0,
		tiltY: 0,
		twist: 0,
		pointerType: 0,
		isPrimary: 0
	})), fr = Wn(D({}, Gn, { submitter: 0 })), pr = Wn(D({}, qn, {
		touches: 0,
		targetTouches: 0,
		changedTouches: 0,
		altKey: 0,
		metaKey: 0,
		ctrlKey: 0,
		shiftKey: 0,
		getModifierState: lr
	})), mr = Wn(D({}, Gn, {
		propertyName: 0,
		elapsedTime: 0,
		pseudoElement: 0
	})), hr = Wn(D({}, Qn, {
		deltaX: function(e) {
			return "deltaX" in e ? e.deltaX : "wheelDeltaX" in e ? -e.wheelDeltaX : 0;
		},
		deltaY: function(e) {
			return "deltaY" in e ? e.deltaY : "wheelDeltaY" in e ? -e.wheelDeltaY : "wheelDelta" in e ? -e.wheelDelta : 0;
		},
		deltaZ: 0,
		deltaMode: 0
	})), gr = Wn(D({}, Gn, {
		newState: 0,
		oldState: 0,
		source: 0
	})), _r = [
		9,
		13,
		27,
		32
	], vr = Pn && "CompositionEvent" in window, yr = null;
	Pn && "documentMode" in document && (yr = document.documentMode);
	var br = Pn && "TextEvent" in window && !yr, xr = Pn && (!vr || yr && 8 < yr && 11 >= yr), Sr = " ", Cr = !1;
	function wr(e, t) {
		switch (e) {
			case "keyup": return _r.indexOf(t.keyCode) !== -1;
			case "keydown": return t.keyCode !== 229;
			case "keypress":
			case "mousedown":
			case "focusout": return !0;
			default: return !1;
		}
	}
	function Tr(e) {
		return e = e.detail, typeof e == "object" && "data" in e ? e.data : null;
	}
	var Er = !1;
	function N(e, t) {
		switch (e) {
			case "compositionend": return Tr(t);
			case "keypress": return t.which === 32 ? (Cr = !0, Sr) : null;
			case "textInput": return e = t.data, e === Sr && Cr ? null : e;
			default: return null;
		}
	}
	function Dr(e, t) {
		if (Er) return e === "compositionend" || !vr && wr(e, t) ? (e = Bn(), zn = Rn = Ln = null, Er = !1, e) : null;
		switch (e) {
			case "paste": return null;
			case "keypress":
				if (!(t.ctrlKey || t.altKey || t.metaKey) || t.ctrlKey && t.altKey) {
					if (t.char && 1 < t.char.length) return t.char;
					if (t.which) return String.fromCharCode(t.which);
				}
				return null;
			case "compositionend": return xr && t.locale !== "ko" ? null : t.data;
			default: return null;
		}
	}
	var Or = {
		color: !0,
		date: !0,
		datetime: !0,
		"datetime-local": !0,
		email: !0,
		month: !0,
		number: !0,
		password: !0,
		range: !0,
		search: !0,
		tel: !0,
		text: !0,
		time: !0,
		url: !0,
		week: !0
	};
	function kr(e) {
		var t = e && e.nodeName && e.nodeName.toLowerCase();
		return t === "input" ? !!Or[e.type] : t === "textarea";
	}
	function Ar(e, t, n, r) {
		On ? kn ? kn.push(r) : kn = [r] : On = r, t = ap(t, "onChange"), 0 < t.length && (n = new Kn("onChange", "change", null, n, r), e.push({
			event: n,
			listeners: t
		}));
	}
	var jr = null, Mr = null;
	function Nr(e) {
		Qf(e, 0);
	}
	function Pr(e) {
		if (cn(Vt(e))) return e;
	}
	function Fr(e, t) {
		if (e === "change") return t;
	}
	var Ir = !1;
	if (Pn) {
		var Lr;
		if (Pn) {
			var Rr = "oninput" in document;
			if (!Rr) {
				var zr = document.createElement("div");
				zr.setAttribute("oninput", "return;"), Rr = typeof zr.oninput == "function";
			}
			Lr = Rr;
		} else Lr = !1;
		Ir = Lr && (!document.documentMode || 9 < document.documentMode);
	}
	function Br() {
		jr && (jr.detachEvent("onpropertychange", Vr), Mr = jr = null);
	}
	function Vr(e) {
		if (e.propertyName === "value" && Pr(Mr)) {
			var t = [];
			Ar(t, Mr, e, Dn(e)), Mn(Nr, t);
		}
	}
	function Hr(e, t, n) {
		e === "focusin" ? (Br(), jr = t, Mr = n, jr.attachEvent("onpropertychange", Vr)) : e === "focusout" && Br();
	}
	function Ur(e) {
		if (e === "selectionchange" || e === "keyup" || e === "keydown") return Pr(Mr);
	}
	function Wr(e, t) {
		if (e === "click") return Pr(t);
	}
	function Gr(e, t) {
		if (e === "input" || e === "change") return Pr(t);
	}
	function Kr(e, t) {
		return e === t && (e !== 0 || 1 / e == 1 / t) || e !== e && t !== t;
	}
	var qr = typeof Object.is == "function" ? Object.is : Kr;
	function Jr(e, t) {
		if (qr(e, t)) return !0;
		if (typeof e != "object" || !e || typeof t != "object" || !t) return !1;
		var n = Object.keys(e), r = Object.keys(t);
		if (n.length !== r.length) return !1;
		for (r = 0; r < n.length; r++) {
			var i = n[r];
			if (!We.call(t, i) || !qr(e[i], t[i])) return !1;
		}
		return !0;
	}
	function Yr(e) {
		if (e ||= typeof document < "u" ? document : void 0, e === void 0) return null;
		try {
			return e.activeElement || e.body;
		} catch {
			return e.body;
		}
	}
	function Xr(e) {
		for (; e && e.firstChild;) e = e.firstChild;
		return e;
	}
	function Zr(e, t) {
		var n = Xr(e);
		e = 0;
		for (var r; n;) {
			if (n.nodeType === 3) {
				if (r = e + n.textContent.length, e <= t && r >= t) return {
					node: n,
					offset: t - e
				};
				e = r;
			}
			a: {
				for (; n;) {
					if (n.nextSibling) {
						n = n.nextSibling;
						break a;
					}
					n = n.parentNode;
				}
				n = void 0;
			}
			n = Xr(n);
		}
	}
	function Qr(e, t) {
		return e && t ? e === t ? !0 : e && e.nodeType === 3 ? !1 : t && t.nodeType === 3 ? Qr(e, t.parentNode) : "contains" in e ? e.contains(t) : e.compareDocumentPosition ? !!(e.compareDocumentPosition(t) & 16) : !1 : !1;
	}
	function $r(e) {
		e = e != null && e.ownerDocument != null && e.ownerDocument.defaultView != null ? e.ownerDocument.defaultView : window;
		for (var t = Yr(e.document); t instanceof e.HTMLIFrameElement;) {
			try {
				var n = typeof t.contentWindow.location.href == "string";
			} catch {
				n = !1;
			}
			if (n) e = t.contentWindow;
			else break;
			t = Yr(e.document);
		}
		return t;
	}
	function ei(e) {
		var t = e && e.nodeName && e.nodeName.toLowerCase();
		return t && (t === "input" && (e.type === "text" || e.type === "search" || e.type === "tel" || e.type === "url" || e.type === "password") || t === "textarea" || e.contentEditable === "true");
	}
	var ti = Pn && "documentMode" in document && 11 >= document.documentMode, ni = null, ri = null, ii = null, ai = !1;
	function oi(e, t, n) {
		var r = n.window === n ? n.document : n.nodeType === 9 ? n : n.ownerDocument;
		ai || ni == null || ni !== Yr(r) || (r = ni, "selectionStart" in r && ei(r) ? r = {
			start: r.selectionStart,
			end: r.selectionEnd
		} : (r = (r.ownerDocument && r.ownerDocument.defaultView || window).getSelection(), r = {
			anchorNode: r.anchorNode,
			anchorOffset: r.anchorOffset,
			focusNode: r.focusNode,
			focusOffset: r.focusOffset
		}), ii && Jr(ii, r) || (ii = r, r = ap(ri, "onSelect"), 0 < r.length && (t = new Kn("onSelect", "select", null, t, n), e.push({
			event: t,
			listeners: r
		}), t.target = ni)));
	}
	function si(e, t) {
		var n = {};
		return n[e.toLowerCase()] = t.toLowerCase(), n["Webkit" + e] = "webkit" + t, n["Moz" + e] = "moz" + t, n;
	}
	var ci = {
		animationend: si("Animation", "AnimationEnd"),
		animationiteration: si("Animation", "AnimationIteration"),
		animationstart: si("Animation", "AnimationStart"),
		transitionrun: si("Transition", "TransitionRun"),
		transitionstart: si("Transition", "TransitionStart"),
		transitioncancel: si("Transition", "TransitionCancel"),
		transitionend: si("Transition", "TransitionEnd")
	}, li = {}, ui = {};
	Pn && (ui = document.createElement("div").style, "AnimationEvent" in window || (delete ci.animationend.animation, delete ci.animationiteration.animation, delete ci.animationstart.animation), "TransitionEvent" in window || delete ci.transitionend.transition);
	function di(e) {
		if (li[e]) return li[e];
		if (!ci[e]) return e;
		var t = ci[e], n;
		for (n in t) if (t.hasOwnProperty(n) && n in ui) return li[e] = t[n];
		return e;
	}
	var fi = di("animationend"), pi = di("animationiteration"), mi = di("animationstart"), hi = di("transitionrun"), gi = di("transitionstart"), _i = di("transitioncancel"), vi = di("transitionend"), yi = /* @__PURE__ */ new Map(), bi = "abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error fullscreenChange fullscreenError gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(" ");
	bi.push("scrollEnd");
	function xi(e, t) {
		yi.set(e, t), Kt(t, [e]);
	}
	var Si = 0;
	function Ci(e, t) {
		if (e.name != null && e.name !== "auto") return e.name;
		if (t.autoName !== null) return t.autoName;
		e = Md.identifierPrefix;
		var n = Si++;
		return e = "_" + e + "t_" + n.toString(32) + "_", t.autoName = e;
	}
	function wi(e) {
		if (e == null || typeof e == "string") return e;
		var t = null, n = Bd;
		if (n !== null) for (var r = 0; r < n.length; r++) {
			var i = e[n[r]];
			if (i != null) {
				if (i === "none") return "none";
				t = t == null ? i : t + (" " + i);
			}
		}
		return t ?? e.default;
	}
	function Ti(e, t) {
		return e = wi(e), t = wi(t), t == null ? e === "auto" ? null : e : t === "auto" ? null : t;
	}
	var Ei = typeof reportError == "function" ? reportError : function(e) {
		if (typeof window == "object" && typeof window.ErrorEvent == "function") {
			var t = new window.ErrorEvent("error", {
				bubbles: !0,
				cancelable: !0,
				message: typeof e == "object" && e && typeof e.message == "string" ? String(e.message) : String(e),
				error: e
			});
			if (!window.dispatchEvent(t)) return;
		} else if (typeof process == "object" && typeof process.emit == "function") {
			process.emit("uncaughtException", e);
			return;
		}
		console.error(e);
	}, Di = [], Oi = 0, ki = 0;
	function Ai() {
		for (var e = Oi, t = ki = Oi = 0; t < e;) {
			var n = Di[t];
			Di[t++] = null;
			var r = Di[t];
			Di[t++] = null;
			var i = Di[t];
			Di[t++] = null;
			var a = Di[t];
			if (Di[t++] = null, r !== null && i !== null) {
				var o = r.pending;
				o === null ? i.next = i : (i.next = o.next, o.next = i), r.pending = i;
			}
			a !== 0 && Pi(n, i, a);
		}
	}
	function ji(e, t, n, r) {
		Di[Oi++] = e, Di[Oi++] = t, Di[Oi++] = n, Di[Oi++] = r, ki |= r, e.lanes |= r, e = e.alternate, e !== null && (e.lanes |= r);
	}
	function Mi(e, t, n, r) {
		return ji(e, t, n, r), Fi(e);
	}
	function Ni(e, t) {
		return ji(e, null, null, t), Fi(e);
	}
	function Pi(e, t, n) {
		e.lanes |= n;
		var r = e.alternate;
		r !== null && (r.lanes |= n);
		for (var i = !1, a = e.return; a !== null;) a.childLanes |= n, r = a.alternate, r !== null && (r.childLanes |= n), a.tag === 22 && (e = a.stateNode, e === null || e._visibility & 1 || (i = !0)), e = a, a = a.return;
		return e.tag === 3 ? (a = e.stateNode, i && t !== null && (i = 31 - st(n), e = a.hiddenUpdates, r = e[i], r === null ? e[i] = [t] : r.push(t), t.lane = n | 536870912), a) : null;
	}
	function Fi(e) {
		if (50 < Vd) throw Vd = 0, Hd = null, Error(i(185));
		for (var t = e.return; t !== null;) e = t, t = e.return;
		return e.tag === 3 ? e.stateNode : null;
	}
	var Ii = {};
	function Li(e, t, n, r) {
		this.tag = e, this.key = n, this.sibling = this.child = this.return = this.stateNode = this.type = this.elementType = null, this.index = 0, this.refCleanup = this.ref = null, this.pendingProps = t, this.dependencies = this.memoizedState = this.updateQueue = this.memoizedProps = null, this.mode = r, this.subtreeFlags = this.flags = 0, this.deletions = null, this.childLanes = this.lanes = 0, this.alternate = null;
	}
	function Ri(e, t, n, r) {
		return new Li(e, t, n, r);
	}
	function zi(e) {
		return e = e.prototype, !(!e || !e.isReactComponent);
	}
	function Bi(e, t) {
		var n = e.alternate;
		return n === null ? (n = Ri(e.tag, t, e.key, e.mode), n.elementType = e.elementType, n.type = e.type, n.stateNode = e.stateNode, n.alternate = e, e.alternate = n) : (n.pendingProps = t, n.type = e.type, n.flags = 0, n.subtreeFlags = 0, n.deletions = null), n.flags = e.flags & 1206910976, n.childLanes = e.childLanes, n.lanes = e.lanes, n.child = e.child, n.memoizedProps = e.memoizedProps, n.memoizedState = e.memoizedState, n.updateQueue = e.updateQueue, t = e.dependencies, n.dependencies = t === null ? null : {
			lanes: t.lanes,
			firstContext: t.firstContext
		}, n.sibling = e.sibling, n.index = e.index, n.ref = e.ref, n.refCleanup = e.refCleanup, n;
	}
	function Vi(e, t) {
		e.flags &= 1206910978;
		var n = e.alternate;
		return n === null ? (e.childLanes = 0, e.lanes = t, e.child = null, e.subtreeFlags = 0, e.memoizedProps = null, e.memoizedState = null, e.updateQueue = null, e.dependencies = null, e.stateNode = null) : (e.childLanes = n.childLanes, e.lanes = n.lanes, e.child = n.child, e.subtreeFlags = 0, e.deletions = null, e.memoizedProps = n.memoizedProps, e.memoizedState = n.memoizedState, e.updateQueue = n.updateQueue, e.type = n.type, t = n.dependencies, e.dependencies = t === null ? null : {
			lanes: t.lanes,
			firstContext: t.firstContext
		}), e;
	}
	function Hi(e, t, n, r, a, o) {
		var s = 0;
		if (r = e, typeof r == "function") zi(r) && (s = 1);
		else if (typeof r == "string") s = rh(e, n, ke.current) ? 26 : e === "html" || e === "head" || e === "body" ? 27 : 5;
		else a: switch (r) {
			case fe: return e = Ri(31, n, t, a), e.elementType = fe, e.lanes = o, e;
			case ne: return Ui(n.children, a, o, t);
			case re:
				s = 8, a |= 24;
				break;
			case ie: return e = Ri(12, n, t, a | 2), e.elementType = ie, e.lanes = o, e;
			case ce: return e = Ri(13, n, t, a), e.elementType = ce, e.lanes = o, e;
			case le: return e = Ri(19, n, t, a), e.elementType = le, e.lanes = o, e;
			case pe:
			case he: return e = a | 32, e = Ri(30, n, t, e), e.elementType = he, e.lanes = o, e.stateNode = {
				autoName: null,
				paired: null,
				clones: null,
				ref: null
			}, e;
			default:
				if (typeof r == "object" && r) switch (r.$$typeof) {
					case oe:
						s = 10;
						break a;
					case ae:
						s = 9;
						break a;
					case se:
						s = 11;
						break a;
					case ue:
						s = 14;
						break a;
					case de:
						s = 16, r = null;
						break a;
				}
				s = 29, n = Error(i(130, e === null ? "null" : typeof e, "")), r = null;
		}
		return t = Ri(s, n, t, a), t.elementType = e, t.type = r, t.lanes = o, t;
	}
	function Ui(e, t, n, r) {
		return e = Ri(7, e, r, t), e.lanes = n, e;
	}
	function Wi(e, t, n) {
		return e = Ri(6, e, null, t), e.lanes = n, e;
	}
	function Gi(e) {
		var t = Ri(18, null, null, 0);
		return t.stateNode = e, t;
	}
	function Ki(e, t, n) {
		return t = Ri(4, e.children === null ? [] : e.children, e.key, t), t.lanes = n, t.stateNode = {
			containerInfo: e.containerInfo,
			pendingChildren: null,
			implementation: e.implementation
		}, t;
	}
	var qi = /* @__PURE__ */ new WeakMap();
	function Ji(e, t) {
		if (typeof e == "object" && e) {
			var n = qi.get(e);
			return n === void 0 ? (t = {
				value: e,
				source: t,
				stack: Ue(t)
			}, qi.set(e, t), t) : n;
		}
		return {
			value: e,
			source: t,
			stack: Ue(t)
		};
	}
	var Yi = [], Xi = 0, Zi = null, Qi = 0, $i = [], ea = 0, ta = null, na = 1, ra = "";
	function ia(e, t) {
		Yi[Xi++] = Qi, Yi[Xi++] = Zi, Zi = e, Qi = t;
	}
	function aa(e, t, n) {
		$i[ea++] = na, $i[ea++] = ra, $i[ea++] = ta, ta = e;
		var r = na;
		e = ra;
		var i = 32 - st(r) - 1;
		r &= ~(1 << i), n += 1;
		var a = 32 - st(t) + i;
		if (30 < a) {
			var o = i - i % 5;
			a = (r & (1 << o) - 1).toString(32), r >>= o, i -= o, na = 1 << 32 - st(t) + i | n << i | r, ra = a + e;
		} else na = 1 << a | n << i | r, ra = e;
	}
	function oa(e) {
		e.return !== null && (ia(e, 1), aa(e, 1, 0));
	}
	function sa(e) {
		for (; e === Zi;) Zi = Yi[--Xi], Yi[Xi] = null, Qi = Yi[--Xi], Yi[Xi] = null;
		for (; e === ta;) ta = $i[--ea], $i[ea] = null, ra = $i[--ea], $i[ea] = null, na = $i[--ea], $i[ea] = null;
	}
	function ca(e, t) {
		$i[ea++] = na, $i[ea++] = ra, $i[ea++] = ta, na = t.id, ra = t.overflow, ta = e;
	}
	var la = null, ua = null, P = !1, da = null, fa = !1, pa = Error(i(519));
	function ma(e) {
		throw ba(Ji(Error(i(418, 1 < arguments.length && arguments[1] !== void 0 && arguments[1] ? "text" : "HTML", "")), e)), pa;
	}
	function ha(e) {
		var t = e.stateNode, n = e.type, r = e.memoizedProps;
		switch (t[At] = e, t[jt] = r, n) {
			case "dialog":
				V("cancel", t), V("close", t);
				break;
			case "iframe":
			case "object":
			case "embed":
				V("load", t);
				break;
			case "video":
			case "audio":
				for (n = 0; n < Xf.length; n++) V(Xf[n], t);
				break;
			case "source":
				V("error", t);
				break;
			case "img":
			case "image":
			case "link":
				V("error", t), V("load", t);
				break;
			case "details":
				V("toggle", t);
				break;
			case "input":
				V("invalid", t), fn(t, r.value, r.defaultValue, r.checked, r.defaultChecked, r.type, r.name, !0);
				break;
			case "select":
				V("invalid", t);
				break;
			case "textarea": V("invalid", t), gn(t, r.value, r.defaultValue, r.children);
		}
		n = r.children, typeof n != "string" && typeof n != "number" && typeof n != "bigint" || t.textContent === "" + n || !0 === r.suppressHydrationWarning || dp(t.textContent, n) ? (r.popover != null && (V("beforetoggle", t), V("toggle", t)), r.onScroll != null && V("scroll", t), r.onScrollEnd != null && V("scrollend", t), r.onClick != null && (t.onclick = Tn), t = !0) : t = !1, t || ma(e, !0);
	}
	function ga(e) {
		for (la = e.return; la;) switch (la.tag) {
			case 5:
			case 31:
			case 13:
				fa = !1;
				return;
			case 27:
			case 3:
				fa = !0;
				return;
			default: la = la.return;
		}
	}
	function _a(e) {
		if (e !== la) return !1;
		if (!P) return ga(e), P = !0, !1;
		var t = e.tag, n;
		if ((n = t !== 3 && t !== 27) && ((n = t === 5) && (n = e.type, n = n === "form" || n === "button" || Tp(e.type, e.memoizedProps)), n = !n), n && ua && ma(e), ga(e), t === 13) {
			if (e = e.memoizedState, e = e === null ? null : e.dehydrated, !e) throw Error(i(317));
			ua = Sm(e);
		} else if (t === 31) {
			if (e = e.memoizedState, e = e === null ? null : e.dehydrated, !e) throw Error(i(317));
			ua = Sm(e);
		} else t === 27 ? (t = ua, Np(e.type) ? (e = xm, xm = null, ua = e) : ua = t) : ua = la ? bm(e.stateNode.nextSibling) : null;
		return !0;
	}
	function va() {
		ua = la = null, P = !1;
	}
	function ya() {
		var e = da;
		return e !== null && (wd === null ? wd = e : wd.push.apply(wd, e), da = null), e;
	}
	function ba(e) {
		da === null ? da = [e] : da.push(e);
	}
	var xa = Ee(null), Sa = null, Ca = null;
	function wa(e, t, n) {
		Oe(xa, t._currentValue), t._currentValue = n;
	}
	function Ta(e) {
		e._currentValue = xa.current, De(xa);
	}
	function Ea(e, t, n) {
		for (; e !== null;) {
			var r = e.alternate;
			if ((e.childLanes & t) === t ? r !== null && (r.childLanes & t) !== t && (r.childLanes |= t) : (e.childLanes |= t, r !== null && (r.childLanes |= t)), e === n) break;
			e = e.return;
		}
	}
	function Da(e, t, n, r) {
		var a = e.child;
		for (a !== null && (a.return = e); a !== null;) {
			var o = a.dependencies;
			if (o !== null) {
				var s = a.child;
				o = o.firstContext;
				a: for (; o !== null;) {
					var c = o;
					o = a;
					for (var l = 0; l < t.length; l++) if (c.context === t[l]) {
						o.lanes |= n, c = o.alternate, c !== null && (c.lanes |= n), Ea(o.return, n, e), r || (s = null);
						break a;
					}
					o = c.next;
				}
			} else if (a.tag === 18) {
				if (s = a.return, s === null) throw Error(i(341));
				s.lanes |= n, o = s.alternate, o !== null && (o.lanes |= n), Ea(s, n, e), s = null;
			} else a.tag === 13 && a.memoizedState !== null && a.memoizedState.dehydrated === null ? (a.lanes |= n, s = a.alternate, s !== null && (s.lanes |= n), Ea(a.return, n, e), s = a.child, s = s === null ? null : s.sibling) : s = a.child;
			if (s !== null) s.return = a;
			else for (s = a; s !== null;) {
				if (s === e) {
					s = null;
					break;
				}
				if (a = s.sibling, a !== null) {
					a.return = s.return, s = a;
					break;
				}
				s = s.return;
			}
			a = s;
		}
	}
	function Oa(e, t, n, r) {
		e = null;
		for (var a = t, o = !1; a !== null;) {
			if (!o) {
				if (a.flags & 524288) o = !0;
				else if (a.flags & 262144) break;
			}
			if (a.tag === 10) {
				var s = a.alternate;
				if (s === null) throw Error(i(387));
				if (s = s.memoizedProps, s !== null) {
					var c = a.type;
					qr(a.pendingProps.value, s.value) || (e === null ? e = [c] : e.push(c));
				}
			} else if (a === Me.current) {
				if (s = a.alternate, s === null) throw Error(i(387));
				s.memoizedState.memoizedState !== a.memoizedState.memoizedState && (e === null ? e = [_h] : e.push(_h));
			}
			a = a.return;
		}
		return e !== null && Da(t, e, n, r), t.flags |= 262144, e !== null;
	}
	function ka(e) {
		for (e = e.firstContext; e !== null;) {
			if (!qr(e.context._currentValue, e.memoizedValue)) return !0;
			e = e.next;
		}
		return !1;
	}
	function Aa(e) {
		Sa = e, Ca = null, e = e.dependencies, e !== null && (e.firstContext = null);
	}
	function ja(e) {
		return Na(Sa, e);
	}
	function Ma(e, t) {
		return Sa === null && Aa(e), Na(e, t);
	}
	function Na(e, t) {
		var n = t._currentValue;
		if (t = {
			context: t,
			memoizedValue: n,
			next: null
		}, Ca === null) {
			if (e === null) throw Error(i(308));
			Ca = t, e.dependencies = {
				lanes: 0,
				firstContext: t
			}, e.flags |= 524288;
		} else Ca = Ca.next = t;
		return n;
	}
	var Pa = typeof AbortController < "u" ? AbortController : function() {
		var e = [], t = this.signal = {
			aborted: !1,
			addEventListener: function(t, n) {
				e.push(n);
			}
		};
		this.abort = function() {
			t.aborted = !0, e.forEach(function(e) {
				return e();
			});
		};
	}, Fa = t.unstable_scheduleCallback, Ia = t.unstable_NormalPriority, La = {
		$$typeof: oe,
		Consumer: null,
		Provider: null,
		_currentValue: null,
		_currentValue2: null,
		_threadCount: 0
	};
	function Ra() {
		return {
			controller: new Pa(),
			data: /* @__PURE__ */ new Map(),
			refCount: 0
		};
	}
	function za(e) {
		e.refCount--, e.refCount === 0 && Fa(Ia, function() {
			e.controller.abort();
		});
	}
	function Ba(e, t) {
		if (e.pendingLanes & 4194048) {
			var n = e.transitionTypes;
			for (n === null && (n = e.transitionTypes = []), e = 0; e < t.length; e++) {
				var r = t[e];
				n.indexOf(r) === -1 && n.push(r);
			}
		}
	}
	var Va = null;
	function Ha(e) {
		var t = e.transitionTypes;
		return e.transitionTypes = null, t;
	}
	var Ua = null, Wa = 0, Ga = 0, Ka = null;
	function qa(e, t) {
		if (Ua === null) {
			var n = Ua = [];
			Wa = 0, Ga = Gf(), Ka = {
				status: "pending",
				value: void 0,
				then: function(e) {
					n.push(e);
				}
			};
		}
		return Wa++, t.then(Ja, Ja), t;
	}
	function Ja() {
		if (--Wa === 0 && (Va = null, Ua !== null)) {
			Ka !== null && (Ka.status = "fulfilled");
			var e = Ua;
			Ua = null, Ga = 0, Ka = null;
			for (var t = 0; t < e.length; t++) (0, e[t])();
		}
	}
	function Ya(e, t) {
		var n = [], r = {
			status: "pending",
			value: null,
			reason: null,
			then: function(e) {
				n.push(e);
			}
		};
		return e.then(function() {
			r.status = "fulfilled", r.value = t;
			for (var e = 0; e < n.length; e++) (0, n[e])(t);
		}, function(e) {
			for (r.status = "rejected", r.reason = e, e = 0; e < n.length; e++) (0, n[e])(void 0);
		}), r;
	}
	var Xa = k.S;
	k.S = function(e, t) {
		if (Dd = Ye(), typeof t == "object" && t && typeof t.then == "function" && qa(e, t), Va !== null) for (var n = jf; n !== null;) Ba(n, Va), n = n.next;
		if (n = e.types, n !== null) {
			for (var r = jf; r !== null;) Ba(r, n), r = r.next;
			if (Ga !== 0) {
				r = Va, r === null && (r = Va = []);
				for (var i = 0; i < n.length; i++) {
					var a = n[i];
					r.indexOf(a) === -1 && r.push(a);
				}
			}
		}
		Xa !== null && Xa(e, t);
	};
	var Za = Ee(null);
	function Qa() {
		var e = Za.current;
		return e === null ? dd.pooledCache : e;
	}
	function $a(e, t) {
		t === null ? Oe(Za, Za.current) : Oe(Za, t.pool);
	}
	function eo() {
		var e = Qa();
		return e === null ? null : {
			parent: La._currentValue,
			pool: e
		};
	}
	var to = Error(i(460)), no = Error(i(474)), ro = Error(i(542)), io = { then: function() {} };
	function ao(e) {
		return e = e.status, e === "fulfilled" || e === "rejected";
	}
	function oo(e, t, n) {
		switch (n = e[n], n === void 0 ? e.push(t) : n !== t && (t.then(Tn, Tn), t = n), t.status) {
			case "fulfilled": return t.value;
			case "rejected": throw e = t.reason, uo(e), e === void 0 && !("reason" in t) ? Error(i(600)) : e;
			default:
				if (typeof t.status == "string") t.then(Tn, Tn);
				else {
					if (e = dd, e !== null && 100 < e.shellSuspendCounter) throw Error(i(482));
					e = t, e.status = "pending", e.then(function(e) {
						if (t.status === "pending") {
							var n = t;
							n.status = "fulfilled", n.value = e;
						}
					}, function(e) {
						if (t.status === "pending") {
							var n = t;
							n.status = "rejected", n.reason = e;
						}
					});
				}
				switch (t.status) {
					case "fulfilled": return t.value;
					case "rejected": throw e = t.reason, uo(e), e;
				}
				throw co = t, to;
		}
	}
	function so(e) {
		try {
			var t = e._init;
			return t(e._payload);
		} catch (e) {
			throw typeof e == "object" && e && typeof e.then == "function" ? (co = e, to) : e;
		}
	}
	var co = null;
	function lo() {
		if (co === null) throw Error(i(459));
		var e = co;
		return co = null, e;
	}
	function uo(e) {
		if (e === to || e === ro) throw Error(i(483));
	}
	var fo = null, po = 0;
	function mo(e) {
		var t = po;
		return po += 1, fo === null && (fo = []), oo(fo, e, t);
	}
	function ho(e, t) {
		t = t.props.ref, e.ref = t === void 0 ? null : t;
	}
	function go(e, t) {
		throw t.$$typeof === ee ? Error(i(525)) : (e = Object.prototype.toString.call(t), Error(i(31, e === "[object Object]" ? "object with keys {" + Object.keys(t).join(", ") + "}" : e)));
	}
	function _o(e) {
		function t(t, n) {
			if (e) {
				var r = t.deletions;
				r === null ? (t.deletions = [n], t.flags |= 16) : r.push(n);
			}
		}
		function n(n, r) {
			if (!e) return null;
			for (; r !== null;) t(n, r), r = r.sibling;
			return null;
		}
		function r(e) {
			for (var t = /* @__PURE__ */ new Map(); e !== null;) e.key === null ? t.set(e.index, e) : t.set(e.key, e), e = e.sibling;
			return t;
		}
		function a(e, t) {
			return e = Bi(e, t), e.index = 0, e.sibling = null, e;
		}
		function o(t, n, r) {
			return t.index = r, e ? (r = t.alternate, r === null ? (t.flags |= 134217730, n) : (r = r.index, r < n ? (t.flags |= 2, n) : r)) : (t.flags |= 1048576, n);
		}
		function s(t) {
			return e && t.alternate === null && (t.flags |= 134217730), t;
		}
		function c(e, t, n, r) {
			return t === null || t.tag !== 6 ? (t = Wi(n, e.mode, r), t.return = e, t) : (t = a(t, n), t.return = e, t);
		}
		function l(e, t, n, r) {
			var i = n.type;
			return i === ne ? (e = d(e, t, n.props.children, r, n.key), ho(e, n), e) : t !== null && (t.elementType === i || typeof i == "object" && i && i.$$typeof === de && so(i) === t.type) ? (t = a(t, n.props), ho(t, n), t.return = e, t) : (t = Hi(n.type, n.key, n.props, null, e.mode, r), ho(t, n), t.return = e, t);
		}
		function u(e, t, n, r) {
			return t === null || t.tag !== 4 || t.stateNode.containerInfo !== n.containerInfo || t.stateNode.implementation !== n.implementation ? (t = Ki(n, e.mode, r), t.return = e, t) : (t = a(t, n.children || []), t.return = e, t);
		}
		function d(e, t, n, r, i) {
			return t === null || t.tag !== 7 ? (t = Ui(n, e.mode, r, i), t.return = e, t) : (t = a(t, n), t.return = e, t);
		}
		function f(e, t, n) {
			if (typeof t == "string" && t !== "" || typeof t == "number" || typeof t == "bigint") return t = Wi("" + t, e.mode, n), t.return = e, t;
			if (typeof t == "object" && t) {
				switch (t.$$typeof) {
					case O: return n = Hi(t.type, t.key, t.props, null, e.mode, n), ho(n, t), n.return = e, n;
					case te: return t = Ki(t, e.mode, n), t.return = e, t;
					case de: return t = so(t), f(e, t, n);
				}
				if (xe(t) || ve(t)) return t = Ui(t, e.mode, n, null), t.return = e, t;
				if (typeof t.then == "function") return f(e, mo(t), n);
				if (t.$$typeof === oe) return f(e, Ma(e, t), n);
				go(e, t);
			}
			return null;
		}
		function p(e, t, n, r) {
			var i = t === null ? null : t.key;
			if (typeof n == "string" && n !== "" || typeof n == "number" || typeof n == "bigint") return i === null ? c(e, t, "" + n, r) : null;
			if (typeof n == "object" && n) {
				switch (n.$$typeof) {
					case O: return n.key === i ? l(e, t, n, r) : null;
					case te: return n.key === i ? u(e, t, n, r) : null;
					case de: return n = so(n), p(e, t, n, r);
				}
				if (xe(n) || ve(n)) return i === null ? d(e, t, n, r, null) : null;
				if (typeof n.then == "function") return p(e, t, mo(n), r);
				if (n.$$typeof === oe) return p(e, t, Ma(e, n), r);
				go(e, n);
			}
			return null;
		}
		function m(e, t, n, r, i) {
			if (typeof r == "string" && r !== "" || typeof r == "number" || typeof r == "bigint") return e = e.get(n) || null, c(t, e, "" + r, i);
			if (typeof r == "object" && r) {
				switch (r.$$typeof) {
					case O: return e = e.get(r.key === null ? n : r.key) || null, l(t, e, r, i);
					case te: return e = e.get(r.key === null ? n : r.key) || null, u(t, e, r, i);
					case de: return r = so(r), m(e, t, n, r, i);
				}
				if (xe(r) || ve(r)) return e = e.get(n) || null, d(t, e, r, i, null);
				if (typeof r.then == "function") return m(e, t, n, mo(r), i);
				if (r.$$typeof === oe) return m(e, t, n, Ma(t, r), i);
				go(t, r);
			}
			return null;
		}
		function h(i, a, s, c) {
			for (var l = null, u = null, d = a, h = a = 0, g = null; d !== null && h < s.length; h++) {
				d.index > h ? (g = d, d = null) : g = d.sibling;
				var _ = p(i, d, s[h], c);
				if (_ === null) {
					d === null && (d = g);
					break;
				}
				e && d && _.alternate === null && t(i, d), a = o(_, a, h), u === null ? l = _ : u.sibling = _, u = _, d = g;
			}
			if (h === s.length) return n(i, d), P && ia(i, h), l;
			if (d === null) {
				for (; h < s.length; h++) d = f(i, s[h], c), d !== null && (a = o(d, a, h), u === null ? l = d : u.sibling = d, u = d);
				return P && ia(i, h), l;
			}
			for (d = r(d); h < s.length; h++) g = m(d, i, h, s[h], c), g !== null && (e && (_ = g.alternate, _ !== null && d.delete(_.key === null ? h : _.key)), a = o(g, a, h), u === null ? l = g : u.sibling = g, u = g);
			return e && d.forEach(function(e) {
				return t(i, e);
			}), P && ia(i, h), l;
		}
		function g(a, s, c, l) {
			if (c == null) throw Error(i(151));
			for (var u = null, d = null, h = s, g = s = 0, _ = null, v = c.next(); h !== null && !v.done; g++, v = c.next()) {
				h.index > g ? (_ = h, h = null) : _ = h.sibling;
				var y = p(a, h, v.value, l);
				if (y === null) {
					h === null && (h = _);
					break;
				}
				e && h && y.alternate === null && t(a, h), s = o(y, s, g), d === null ? u = y : d.sibling = y, d = y, h = _;
			}
			if (v.done) return n(a, h), P && ia(a, g), u;
			if (h === null) {
				for (; !v.done; g++, v = c.next()) v = f(a, v.value, l), v !== null && (s = o(v, s, g), d === null ? u = v : d.sibling = v, d = v);
				return P && ia(a, g), u;
			}
			for (h = r(h); !v.done; g++, v = c.next()) v = m(h, a, g, v.value, l), v !== null && (e && (_ = v.alternate, _ !== null && h.delete(_.key === null ? g : _.key)), s = o(v, s, g), d === null ? u = v : d.sibling = v, d = v);
			return e && h.forEach(function(e) {
				return t(a, e);
			}), P && ia(a, g), u;
		}
		function _(e, r, o, c) {
			if (typeof o == "object" && o && o.type === ne && o.key === null && o.props.ref === void 0 && (o = o.props.children), typeof o == "object" && o) {
				switch (o.$$typeof) {
					case O:
						a: {
							for (var l = o.key; r !== null;) {
								if (r.key === l) {
									if (l = o.type, l === ne) {
										if (r.tag === 7) {
											n(e, r.sibling), c = a(r, o.props.children), ho(c, o), c.return = e, e = c;
											break a;
										}
									} else if (r.elementType === l || typeof l == "object" && l && l.$$typeof === de && so(l) === r.type) {
										n(e, r.sibling), c = a(r, o.props), ho(c, o), c.return = e, e = c;
										break a;
									}
									n(e, r);
									break;
								}
								t(e, r), r = r.sibling;
							}
							o.type === ne ? (c = Ui(o.props.children, e.mode, c, o.key), ho(c, o), c.return = e, e = c) : (c = Hi(o.type, o.key, o.props, null, e.mode, c), ho(c, o), c.return = e, e = c);
						}
						return s(e);
					case te:
						a: {
							for (l = o.key; r !== null;) {
								if (r.key === l) {
									if (r.tag === 4 && r.stateNode.containerInfo === o.containerInfo && r.stateNode.implementation === o.implementation) {
										n(e, r.sibling), c = a(r, o.children || []), c.return = e, e = c;
										break a;
									}
									n(e, r);
									break;
								}
								t(e, r), r = r.sibling;
							}
							c = Ki(o, e.mode, c), c.return = e, e = c;
						}
						return s(e);
					case de: return o = so(o), _(e, r, o, c);
				}
				if (xe(o)) return h(e, r, o, c);
				if (ve(o)) {
					if (l = ve(o), typeof l != "function") throw Error(i(150));
					return o = l.call(o), g(e, r, o, c);
				}
				if (typeof o.then == "function") return _(e, r, mo(o), c);
				if (o.$$typeof === oe) return _(e, r, Ma(e, o), c);
				go(e, o);
			}
			return typeof o == "string" && o !== "" || typeof o == "number" || typeof o == "bigint" ? (o = "" + o, r !== null && r.tag === 6 ? (n(e, r.sibling), c = a(r, o), c.return = e, e = c) : (n(e, r), c = Wi(o, e.mode, c), c.return = e, e = c), s(e)) : n(e, r);
		}
		return function(e, t, n, r) {
			try {
				po = 0;
				var i = _(e, t, n, r);
				return fo = null, i;
			} catch (t) {
				if (t === to || t === ro) throw t;
				var a = Ri(29, t, null, e.mode);
				return a.lanes = r, a.return = e, a;
			}
		};
	}
	var vo = _o(!0), yo = _o(!1), bo = !1;
	function xo(e) {
		e.updateQueue = {
			baseState: e.memoizedState,
			firstBaseUpdate: null,
			lastBaseUpdate: null,
			shared: {
				pending: null,
				lanes: 0,
				hiddenCallbacks: null
			},
			callbacks: null
		};
	}
	function So(e, t) {
		e = e.updateQueue, t.updateQueue === e && (t.updateQueue = {
			baseState: e.baseState,
			firstBaseUpdate: e.firstBaseUpdate,
			lastBaseUpdate: e.lastBaseUpdate,
			shared: e.shared,
			callbacks: null
		});
	}
	function Co(e) {
		return {
			lane: e,
			tag: 0,
			payload: null,
			callback: null,
			next: null
		};
	}
	function wo(e, t, n) {
		var r = e.updateQueue;
		if (r === null) return null;
		if (r = r.shared, ud & 2) {
			var i = r.pending;
			return i === null ? t.next = t : (t.next = i.next, i.next = t), r.pending = t, t = Fi(e), Pi(e, null, n), t;
		}
		return ji(e, r, t, n), Fi(e);
	}
	function To(e, t, n) {
		if (t = t.updateQueue, t !== null && (t = t.shared, n & 4194048)) {
			var r = t.lanes;
			r &= e.pendingLanes, n |= r, t.lanes = n, Ct(e, n);
		}
	}
	function Eo(e, t) {
		var n = e.updateQueue, r = e.alternate;
		if (r !== null && (r = r.updateQueue, n === r)) {
			var i = null, a = null;
			if (n = n.firstBaseUpdate, n !== null) {
				do {
					var o = {
						lane: n.lane,
						tag: n.tag,
						payload: n.payload,
						callback: null,
						next: null
					};
					a === null ? i = a = o : a = a.next = o, n = n.next;
				} while (n !== null);
				a === null ? i = a = t : a = a.next = t;
			} else i = a = t;
			n = {
				baseState: r.baseState,
				firstBaseUpdate: i,
				lastBaseUpdate: a,
				shared: r.shared,
				callbacks: r.callbacks
			}, e.updateQueue = n;
		} else e = n.lastBaseUpdate, e === null ? n.firstBaseUpdate = t : e.next = t, n.lastBaseUpdate = t;
	}
	var Do = !1;
	function Oo() {
		if (Do) {
			var e = Ka;
			if (e !== null) throw e;
		}
	}
	function ko(e, t, n, r) {
		Do = !1;
		var i = e.updateQueue;
		bo = !1;
		var a = i.firstBaseUpdate, o = i.lastBaseUpdate, s = i.shared.pending;
		if (s !== null) {
			i.shared.pending = null;
			var c = s, l = c.next;
			c.next = null, o === null ? a = l : o.next = l, o = c;
			var u = e.alternate;
			u !== null && (u = u.updateQueue, s = u.lastBaseUpdate, s !== o && (s === null ? u.firstBaseUpdate = l : s.next = l, u.lastBaseUpdate = c));
		}
		if (a !== null) {
			var d = i.baseState;
			o = 0, u = l = c = null, s = a;
			do {
				var f = s.lane & -536870913, p = f !== s.lane;
				if (p ? (L & f) === f : (r & f) === f) {
					f !== 0 && f === Ga && (Do = !0), u !== null && (u = u.next = {
						lane: 0,
						tag: s.tag,
						payload: s.payload,
						callback: null,
						next: null
					});
					a: {
						var m = e, h = s;
						f = t;
						var g = n;
						switch (h.tag) {
							case 1:
								if (m = h.payload, typeof m == "function") {
									d = m.call(g, d, f);
									break a;
								}
								d = m;
								break a;
							case 3: m.flags = m.flags & -65537 | 128;
							case 0:
								if (m = h.payload, f = typeof m == "function" ? m.call(g, d, f) : m, f == null) break a;
								d = D({}, d, f);
								break a;
							case 2: bo = !0;
						}
					}
					f = s.callback, f !== null && (e.flags |= 64, p && (e.flags |= 8192), p = i.callbacks, p === null ? i.callbacks = [f] : p.push(f));
				} else p = {
					lane: f,
					tag: s.tag,
					payload: s.payload,
					callback: s.callback,
					next: null
				}, u === null ? (l = u = p, c = d) : u = u.next = p, o |= f;
				if (s = s.next, s === null) {
					if (s = i.shared.pending, s === null) break;
					p = s, s = p.next, p.next = null, i.lastBaseUpdate = p, i.shared.pending = null;
				}
			} while (1);
			u === null && (c = d), i.baseState = c, i.firstBaseUpdate = l, i.lastBaseUpdate = u, a === null && (i.shared.lanes = 0), vd |= o, e.lanes = o, e.memoizedState = d;
		}
	}
	function Ao(e, t) {
		if (typeof e != "function") throw Error(i(191, e));
		e.call(t);
	}
	function jo(e, t) {
		var n = e.callbacks;
		if (n !== null) for (e.callbacks = null, e = 0; e < n.length; e++) Ao(n[e], t);
	}
	var Mo = Ee(null), No = Ee(0);
	function Po(e, t) {
		e = gd, Oe(No, e), Oe(Mo, t), gd = e | t.baseLanes;
	}
	function Fo() {
		Oe(No, gd), Oe(Mo, Mo.current);
	}
	function Io() {
		gd = No.current, De(Mo), De(No);
	}
	var Lo = Ee(null), Ro = null;
	function zo(e) {
		var t = e.alternate;
		Oe(Wo, Wo.current & 1), Oe(Lo, e), Ro === null && (t === null || Mo.current !== null || t.memoizedState !== null) && (Ro = e);
	}
	function Bo(e) {
		Oe(Wo, Wo.current), Oe(Lo, e), Ro === null && (Ro = e);
	}
	function Vo(e) {
		e.tag === 22 ? (Oe(Wo, Wo.current), Oe(Lo, e), Ro === null && (Ro = e)) : Ho();
	}
	function Ho() {
		Oe(Wo, Wo.current), Oe(Lo, Lo.current);
	}
	function Uo(e) {
		De(Lo), Ro === e && (Ro = null), De(Wo);
	}
	var Wo = Ee(0);
	function Go(e, t) {
		Oe(Lo, Lo.current), Oe(Wo, t);
	}
	function Ko(e) {
		De(Wo), De(Lo), Ro === e && (Ro = null);
	}
	function qo(e) {
		for (var t = e; t !== null;) {
			if (t.tag === 13) {
				var n = t.memoizedState;
				if (n !== null && (n = n.dehydrated, n === null || _m(n) || vm(n))) return t;
			} else if (t.tag === 19 && t.memoizedProps.revealOrder !== "independent") {
				if (t.flags & 128) return t;
			} else if (t.child !== null) {
				t.child.return = t, t = t.child;
				continue;
			}
			if (t === e) break;
			for (; t.sibling === null;) {
				if (t.return === null || t.return === e) return null;
				t = t.return;
			}
			t.sibling.return = t.return, t = t.sibling;
		}
		return null;
	}
	var Jo = 0, F = null, Yo = null, Xo = null, Zo = !1, Qo = !1, $o = !1, es = 0, ts = 0, ns = null, rs = 0;
	function is() {
		throw Error(i(321));
	}
	function as(e, t) {
		if (t === null) return !1;
		for (var n = 0; n < t.length && n < e.length; n++) if (!qr(e[n], t[n])) return !1;
		return !0;
	}
	function os(e, t, n, r, i, a) {
		return Jo = a, F = t, t.memoizedState = null, t.updateQueue = null, t.lanes = 0, k.H = e === null || e.memoizedState === null ? Cc : wc, $o = !1, a = n(r, i), $o = !1, Qo && (a = cs(t, n, r, i)), ss(e), a;
	}
	function ss(e) {
		k.H = Sc;
		var t = Yo !== null && Yo.next !== null;
		if (Jo = 0, Xo = Yo = F = null, Zo = !1, ts = 0, ns = null, t) throw Error(i(300));
		e === null || Vc || (e = e.dependencies, e !== null && ka(e) && (Vc = !0));
	}
	function cs(e, t, n, r) {
		F = e;
		var a = 0;
		do {
			if (Qo && (ns = null), ts = 0, Qo = !1, 25 <= a) throw Error(i(301));
			if (a += 1, Xo = Yo = null, e.updateQueue != null) {
				var o = e.updateQueue;
				o.lastEffect = null, o.events = null, o.stores = null, o.memoCache != null && (o.memoCache.index = 0);
			}
			k.H = Tc, o = t(n, r);
		} while (Qo);
		return o;
	}
	function ls() {
		var e = k.H, t = e.useState()[0];
		return t = typeof t.then == "function" ? gs(t) : t, e = e.useState()[0], (Yo === null ? null : Yo.memoizedState) !== e && (F.flags |= 1024), t;
	}
	function us() {
		var e = es !== 0;
		return es = 0, e;
	}
	function ds(e, t, n) {
		t.updateQueue = e.updateQueue, t.flags &= -2053, e.lanes &= ~n;
	}
	function fs(e) {
		if (Zo) {
			for (e = e.memoizedState; e !== null;) {
				var t = e.queue;
				t !== null && (t.pending = null), e = e.next;
			}
			Zo = !1;
		}
		Jo = 0, Xo = Yo = F = null, Qo = !1, ts = es = 0, ns = null;
	}
	function ps() {
		var e = {
			memoizedState: null,
			baseState: null,
			baseQueue: null,
			queue: null,
			next: null
		};
		return Xo === null ? F.memoizedState = Xo = e : Xo = Xo.next = e, Xo;
	}
	function ms() {
		if (Yo === null) {
			var e = F.alternate;
			e = e === null ? null : e.memoizedState;
		} else e = Yo.next;
		var t = Xo === null ? F.memoizedState : Xo.next;
		if (t !== null) Xo = t, Yo = e;
		else {
			if (e === null) throw F.alternate === null ? Error(i(467)) : Error(i(310));
			Yo = e, e = {
				memoizedState: Yo.memoizedState,
				baseState: Yo.baseState,
				baseQueue: Yo.baseQueue,
				queue: Yo.queue,
				next: null
			}, Xo === null ? F.memoizedState = Xo = e : Xo = Xo.next = e;
		}
		return Xo;
	}
	function hs() {
		return {
			lastEffect: null,
			events: null,
			stores: null,
			memoCache: null
		};
	}
	function gs(e) {
		var t = ts;
		return ts += 1, ns === null && (ns = []), e = oo(ns, e, t), t = F, (Xo === null ? t.memoizedState : Xo.next) === null && (t = t.alternate, k.H = t === null || t.memoizedState === null ? Cc : wc), e;
	}
	function _s(e) {
		if (typeof e == "object" && e) {
			if (typeof e.then == "function") return gs(e);
			if (e.$$typeof === ge) return;
			if (e.$$typeof === oe) return ja(e);
		}
		throw Error(i(438, String(e)));
	}
	function vs(e) {
		var t = null, n = F.updateQueue;
		if (n !== null && (t = n.memoCache), t == null) {
			var r = F.alternate;
			r !== null && (r = r.updateQueue, r !== null && (r = r.memoCache, r != null && (t = {
				data: r.data.map(function(e) {
					return e.slice();
				}),
				index: 0
			})));
		}
		if (t ??= {
			data: [],
			index: 0
		}, n === null && (n = hs(), F.updateQueue = n), n.memoCache = t, n = t.data[t.index], n === void 0) for (n = t.data[t.index] = Array(e), r = 0; r < e; r++) n[r] = me;
		return t.index++, n;
	}
	function ys(e, t) {
		return typeof t == "function" ? t(e) : t;
	}
	function bs(e) {
		return xs(ms(), Yo, e);
	}
	function xs(e, t, n) {
		var r = e.queue;
		if (r === null) throw Error(i(311));
		r.lastRenderedReducer = n;
		var a = e.baseQueue, o = r.pending;
		if (o !== null) {
			if (a !== null) {
				var s = a.next;
				a.next = o.next, o.next = s;
			}
			t.baseQueue = a = o, r.pending = null;
		}
		if (o = e.baseState, a === null) e.memoizedState = o;
		else {
			t = a.next;
			var c = s = null, l = null, u = t, d = !1;
			do {
				var f = u.lane & -536870913;
				if (f === u.lane ? (Jo & f) === f : (L & f) === f) {
					var p = u.revertLane;
					if (p === 0) l !== null && (l = l.next = {
						lane: 0,
						revertLane: 0,
						gesture: null,
						action: u.action,
						hasEagerState: u.hasEagerState,
						eagerState: u.eagerState,
						next: null
					}), f === Ga && (d = !0);
					else if ((Jo & p) === p) {
						u = u.next, p === Ga && (d = !0);
						continue;
					} else f = {
						lane: 0,
						revertLane: u.revertLane,
						gesture: null,
						action: u.action,
						hasEagerState: u.hasEagerState,
						eagerState: u.eagerState,
						next: null
					}, l === null ? (c = l = f, s = o) : l = l.next = f, F.lanes |= p, vd |= p;
					f = u.action, $o && n(o, f), o = u.hasEagerState ? u.eagerState : n(o, f);
				} else p = {
					lane: f,
					revertLane: u.revertLane,
					gesture: u.gesture,
					action: u.action,
					hasEagerState: u.hasEagerState,
					eagerState: u.eagerState,
					next: null
				}, l === null ? (c = l = p, s = o) : l = l.next = p, F.lanes |= f, vd |= f;
				u = u.next;
			} while (u !== null && u !== t);
			if (l === null ? s = o : l.next = c, !qr(o, e.memoizedState) && (Vc = !0, d && (n = Ka, n !== null))) throw n;
			e.memoizedState = o, e.baseState = s, e.baseQueue = l, r.lastRenderedState = o;
		}
		return a === null && (r.lanes = 0), [e.memoizedState, r.dispatch];
	}
	function Ss(e) {
		var t = ms(), n = t.queue;
		if (n === null) throw Error(i(311));
		n.lastRenderedReducer = e;
		var r = n.dispatch, a = n.pending, o = t.memoizedState;
		if (a !== null) {
			n.pending = null;
			var s = a = a.next;
			do
				o = e(o, s.action), s = s.next;
			while (s !== a);
			qr(o, t.memoizedState) || (Vc = !0), t.memoizedState = o, t.baseQueue === null && (t.baseState = o), n.lastRenderedState = o;
		}
		return [o, r];
	}
	function Cs(e, t, n) {
		var r = F, a = ms(), o = P;
		if (o) {
			if (n === void 0) throw Error(i(407));
			n = n();
		} else n = t();
		var s = !qr((Yo || a).memoizedState, n);
		if (s && (a.memoizedState = n, Vc = !0), a = a.queue, Js(Es.bind(null, r, a, e), [e]), e = a.getSnapshot !== t || s || Xo !== null && !!(Xo.memoizedState.tag & 1), Us(e ? 9 : 8, { destroy: void 0 }, Ts.bind(null, r, a, n, t), null), e) {
			if (r.flags |= 2048, dd === null) throw Error(i(349));
			o || Jo & 127 || ws(r, t, n);
		}
		return n;
	}
	function ws(e, t, n) {
		e.flags |= 16384, e = {
			getSnapshot: t,
			value: n
		}, t = F.updateQueue, t === null ? (t = hs(), F.updateQueue = t, t.stores = [e]) : (n = t.stores, n === null ? t.stores = [e] : n.push(e));
	}
	function Ts(e, t, n, r) {
		t.value = n, t.getSnapshot = r, Ds(t) && Os(e);
	}
	function Es(e, t, n) {
		return n(function() {
			Ds(t) && Os(e);
		});
	}
	function Ds(e) {
		var t = e.getSnapshot;
		e = e.value;
		try {
			var n = t();
			return !qr(e, n);
		} catch {
			return !0;
		}
	}
	function Os(e) {
		var t = Ni(e, 2);
		t !== null && Kd(t, e, 2);
	}
	function ks(e) {
		var t = ps();
		if (typeof e == "function") {
			var n = e;
			if (e = n(), $o) {
				ot(!0);
				try {
					n();
				} finally {
					ot(!1);
				}
			}
		}
		return t.memoizedState = t.baseState = e, t.queue = {
			pending: null,
			lanes: 0,
			dispatch: null,
			lastRenderedReducer: ys,
			lastRenderedState: e
		}, t;
	}
	function As(e, t, n, r) {
		return e.baseState = n, xs(e, Yo, typeof r == "function" ? r : ys);
	}
	function js(e, t, n, r, a) {
		if (yc(e)) throw Error(i(485));
		if (e = t.action, e !== null) {
			var o = {
				payload: a,
				action: e,
				next: null,
				isTransition: !0,
				status: "pending",
				value: null,
				reason: null,
				listeners: [],
				then: function(e) {
					o.listeners.push(e);
				}
			};
			k.T === null ? o.isTransition = !1 : n(!0), r(o), n = t.pending, n === null ? (o.next = t.pending = o, Ms(t, o)) : (o.next = n.next, t.pending = n.next = o);
		}
	}
	function Ms(e, t) {
		var n = t.action, r = t.payload, i = e.state;
		if (t.isTransition) {
			var a = k.T, o = {};
			o.types = a === null ? null : a.types, k.T = o;
			try {
				var s = n(i, r), c = k.S;
				c !== null && c(o, s), Ns(e, t, s);
			} catch (n) {
				Fs(e, t, n);
			} finally {
				a !== null && o.types !== null && (a.types = o.types), k.T = a;
			}
		} else try {
			a = n(i, r), Ns(e, t, a);
		} catch (n) {
			Fs(e, t, n);
		}
	}
	function Ns(e, t, n) {
		typeof n == "object" && n && typeof n.then == "function" ? n.then(function(n) {
			Ps(e, t, n);
		}, function(n) {
			return Fs(e, t, n);
		}) : Ps(e, t, n);
	}
	function Ps(e, t, n) {
		t.status = "fulfilled", t.value = n, Is(t), e.state = n, t = e.pending, t !== null && (n = t.next, n === t ? e.pending = null : (n = n.next, t.next = n, Ms(e, n)));
	}
	function Fs(e, t, n) {
		var r = e.pending;
		if (e.pending = null, r !== null) {
			r = r.next;
			do
				t.status = "rejected", t.reason = n, Is(t), t = t.next;
			while (t !== r);
		}
		e.action = null;
	}
	function Is(e) {
		e = e.listeners;
		for (var t = 0; t < e.length; t++) (0, e[t])();
	}
	function Ls(e, t) {
		return t;
	}
	function Rs(e, t) {
		if (P) {
			var n = dd.formState;
			if (n !== null) {
				a: {
					var r = F;
					if (P) {
						if (ua) {
							b: {
								for (var i = ua, a = fa; i.nodeType !== 8;) if (!a || (i = bm(i.nextSibling), i === null)) {
									i = null;
									break b;
								}
								a = i.data, i = a === "F!" || a === "F" ? i : null;
							}
							if (i) {
								ua = bm(i.nextSibling), r = i.data === "F!";
								break a;
							}
						}
						ma(r);
					}
					r = !1;
				}
				r && (t = n[0]);
			}
		}
		return n = ps(), n.memoizedState = n.baseState = t, r = {
			pending: null,
			lanes: 0,
			dispatch: null,
			lastRenderedReducer: Ls,
			lastRenderedState: t
		}, n.queue = r, n = gc.bind(null, F, r), r.dispatch = n, r = ks(!1), a = vc.bind(null, F, !1, r.queue), r = ps(), i = {
			state: t,
			dispatch: null,
			action: e,
			pending: null
		}, r.queue = i, n = js.bind(null, F, i, a, n), i.dispatch = n, r.memoizedState = e, [
			t,
			n,
			!1
		];
	}
	function zs(e) {
		return Bs(ms(), Yo, e);
	}
	function Bs(e, t, n) {
		if (t = xs(e, t, Ls)[0], e = bs(ys)[0], typeof t == "object" && t && typeof t.then == "function") try {
			var r = gs(t);
		} catch (e) {
			throw e === to ? ro : e;
		}
		else r = t;
		t = ms();
		var i = t.queue, a = i.dispatch;
		return n !== t.memoizedState && (F.flags |= 2048, Us(9, { destroy: void 0 }, Vs.bind(null, i, n), null)), [
			r,
			a,
			e
		];
	}
	function Vs(e, t) {
		e.action = t;
	}
	function Hs(e) {
		var t = ms(), n = Yo;
		if (n !== null) return Bs(t, n, e);
		ms(), t = t.memoizedState, n = ms();
		var r = n.queue.dispatch;
		return n.memoizedState = e, [
			t,
			r,
			!1
		];
	}
	function Us(e, t, n, r) {
		return e = {
			tag: e,
			create: n,
			deps: r,
			inst: t,
			next: null
		}, t = F.updateQueue, t === null && (t = hs(), F.updateQueue = t), n = t.lastEffect, n === null ? t.lastEffect = e.next = e : (r = n.next, n.next = e, e.next = r, t.lastEffect = e), e;
	}
	function Ws() {
		return ms().memoizedState;
	}
	function Gs(e, t, n, r) {
		var i = ps();
		F.flags |= e, i.memoizedState = Us(1 | t, { destroy: void 0 }, n, r === void 0 ? null : r);
	}
	function Ks(e, t, n, r) {
		var i = ms();
		r = r === void 0 ? null : r;
		var a = i.memoizedState.inst;
		Yo !== null && r !== null && as(r, Yo.memoizedState.deps) ? i.memoizedState = Us(t, a, n, r) : (F.flags |= e, i.memoizedState = Us(1 | t, a, n, r));
	}
	function qs(e, t) {
		Gs(8390656, 8, e, t);
	}
	function Js(e, t) {
		Ks(2048, 8, e, t);
	}
	function Ys(e) {
		F.flags |= 4;
		var t = F.updateQueue;
		if (t === null) t = hs(), F.updateQueue = t, t.events = [e];
		else {
			var n = t.events;
			n === null ? t.events = [e] : n.push(e);
		}
	}
	function Xs(e) {
		var t = ms().memoizedState;
		return Ys({
			ref: t,
			nextImpl: e
		}), function() {
			if (ud & 2) throw Error(i(440));
			return t.impl.apply(void 0, arguments);
		};
	}
	function Zs(e, t) {
		return Ks(4, 2, e, t);
	}
	function Qs(e, t) {
		return Ks(4, 4, e, t);
	}
	function $s(e, t) {
		if (typeof t == "function") {
			e = e();
			var n = t(e);
			return function() {
				typeof n == "function" ? n() : t(null);
			};
		}
		if (t != null) return e = e(), t.current = e, function() {
			t.current = null;
		};
	}
	function ec(e, t, n) {
		n = n == null ? null : n.concat([e]), Ks(4, 4, $s.bind(null, t, e), n);
	}
	function tc() {}
	function nc(e, t) {
		var n = ms();
		t = t === void 0 ? null : t;
		var r = n.memoizedState;
		return t !== null && as(t, r[1]) ? r[0] : (n.memoizedState = [e, t], e);
	}
	function rc(e, t) {
		var n = ms();
		t = t === void 0 ? null : t;
		var r = n.memoizedState;
		if (t !== null && as(t, r[1])) return r[0];
		if (r = e(), $o) {
			ot(!0);
			try {
				e();
			} finally {
				ot(!1);
			}
		}
		return n.memoizedState = [r, t], r;
	}
	function ic(e, t, n) {
		return n === void 0 || Jo & 1073741824 && !(L & 261930) ? e.memoizedState = t : (e.memoizedState = n, e = Wd(), F.lanes |= e, vd |= e, n);
	}
	function ac(e, t, n, r) {
		return qr(n, t) ? n : Mo.current === null ? !(Jo & 106) || Jo & 1073741824 && !(L & 261930) ? (Vc = !0, e.memoizedState = n) : (e = Wd(), F.lanes |= e, vd |= e, t) : (e = ic(e, n, r), qr(e, t) || (Vc = !0), e);
	}
	function oc(e, t, n, r, i) {
		var a = Se.p;
		Se.p = a !== 0 && 8 > a ? a : 8;
		var o = k.T, s = {};
		s.types = o === null ? null : o.types, k.T = s, vc(e, !1, t, n);
		try {
			var c = i(), l = k.S;
			l !== null && l(s, c), typeof c == "object" && c && typeof c.then == "function" ? _c(e, t, Ya(c, r), Ud(e)) : _c(e, t, r, Ud(e));
		} catch (n) {
			_c(e, t, {
				then: function() {},
				status: "rejected",
				reason: n
			}, Ud());
		} finally {
			Se.p = a, o !== null && s.types !== null && (o.types = s.types), k.T = o;
		}
	}
	function sc() {}
	function cc(e, t, n, r) {
		if (e.tag !== 5) throw Error(i(476));
		var a = lc(e).queue;
		oc(e, a, t, Ce, n === null ? sc : function() {
			return uc(e), n(r);
		});
	}
	function lc(e) {
		var t = e.memoizedState;
		if (t !== null) return t;
		t = {
			memoizedState: Ce,
			baseState: Ce,
			baseQueue: null,
			queue: {
				pending: null,
				lanes: 0,
				dispatch: null,
				lastRenderedReducer: ys,
				lastRenderedState: Ce
			},
			next: null
		};
		var n = {};
		return t.next = {
			memoizedState: n,
			baseState: n,
			baseQueue: null,
			queue: {
				pending: null,
				lanes: 0,
				dispatch: null,
				lastRenderedReducer: ys,
				lastRenderedState: n
			},
			next: null
		}, e.memoizedState = t, e = e.alternate, e !== null && (e.memoizedState = t), t;
	}
	function uc(e) {
		var t = lc(e);
		t.next === null && (t = e.alternate.memoizedState), _c(e, t.next.queue, {}, Ud());
	}
	function dc() {
		return ja(_h);
	}
	function fc() {
		return ms().memoizedState;
	}
	function pc() {
		return ms().memoizedState;
	}
	function mc(e) {
		for (var t = e.return; t !== null;) {
			switch (t.tag) {
				case 24:
				case 3:
					var n = Ud();
					e = Co(n);
					var r = wo(t, e, n);
					r !== null && (Kd(r, t, n), To(r, t, n)), t = { cache: Ra() }, e.payload = t;
					return;
			}
			t = t.return;
		}
	}
	function hc(e, t, n) {
		var r = Ud();
		n = {
			lane: r,
			revertLane: 0,
			gesture: null,
			action: n,
			hasEagerState: !1,
			eagerState: null,
			next: null
		}, yc(e) ? bc(t, n) : (n = Mi(e, t, n, r), n !== null && (Kd(n, e, r), xc(n, t, r)));
	}
	function gc(e, t, n) {
		_c(e, t, n, Ud());
	}
	function _c(e, t, n, r) {
		var i = {
			lane: r,
			revertLane: 0,
			gesture: null,
			action: n,
			hasEagerState: !1,
			eagerState: null,
			next: null
		};
		if (yc(e)) bc(t, i);
		else {
			var a = e.alternate;
			if (e.lanes === 0 && (a === null || a.lanes === 0) && (a = t.lastRenderedReducer, a !== null)) try {
				var o = t.lastRenderedState, s = a(o, n);
				if (i.hasEagerState = !0, i.eagerState = s, qr(s, o)) return ji(e, t, i, 0), dd === null && Ai(), !1;
			} catch {}
			if (n = Mi(e, t, i, r), n !== null) return Kd(n, e, r), xc(n, t, r), !0;
		}
		return !1;
	}
	function vc(e, t, n, r) {
		if (r = {
			lane: 2,
			revertLane: Gf(),
			gesture: null,
			action: r,
			hasEagerState: !1,
			eagerState: null,
			next: null
		}, yc(e)) {
			if (t) throw Error(i(479));
		} else t = Mi(e, n, r, 2), t !== null && Kd(t, e, 2);
	}
	function yc(e) {
		var t = e.alternate;
		return e === F || t !== null && t === F;
	}
	function bc(e, t) {
		Qo = Zo = !0;
		var n = e.pending;
		n === null ? t.next = t : (t.next = n.next, n.next = t), e.pending = t;
	}
	function xc(e, t, n) {
		if (n & 4194048) {
			var r = t.lanes;
			r &= e.pendingLanes, n |= r, t.lanes = n, Ct(e, n);
		}
	}
	var Sc = {
		readContext: ja,
		use: _s,
		useCallback: is,
		useContext: is,
		useEffect: is,
		useImperativeHandle: is,
		useLayoutEffect: is,
		useInsertionEffect: is,
		useMemo: is,
		useReducer: is,
		useRef: is,
		useState: is,
		useDebugValue: is,
		useDeferredValue: is,
		useTransition: is,
		useSyncExternalStore: is,
		useId: is,
		useHostTransitionStatus: is,
		useFormState: is,
		useActionState: is,
		useOptimistic: is,
		useMemoCache: is,
		useCacheRefresh: is,
		useEffectEvent: is
	}, Cc = {
		readContext: ja,
		use: _s,
		useCallback: function(e, t) {
			return ps().memoizedState = [e, t === void 0 ? null : t], e;
		},
		useContext: ja,
		useEffect: qs,
		useImperativeHandle: function(e, t, n) {
			n = n == null ? null : n.concat([e]), Gs(4194308, 4, $s.bind(null, t, e), n);
		},
		useLayoutEffect: function(e, t) {
			return Gs(4194308, 4, e, t);
		},
		useInsertionEffect: function(e, t) {
			Gs(4, 2, e, t);
		},
		useMemo: function(e, t) {
			var n = ps();
			t = t === void 0 ? null : t;
			var r = e();
			if ($o) {
				ot(!0);
				try {
					e();
				} finally {
					ot(!1);
				}
			}
			return n.memoizedState = [r, t], r;
		},
		useReducer: function(e, t, n) {
			var r = ps();
			if (n !== void 0) {
				var i = n(t);
				if ($o) {
					ot(!0);
					try {
						n(t);
					} finally {
						ot(!1);
					}
				}
			} else i = t;
			return r.memoizedState = r.baseState = i, e = {
				pending: null,
				lanes: 0,
				dispatch: null,
				lastRenderedReducer: e,
				lastRenderedState: i
			}, r.queue = e, e = e.dispatch = hc.bind(null, F, e), [r.memoizedState, e];
		},
		useRef: function(e) {
			var t = ps();
			return e = { current: e }, t.memoizedState = e;
		},
		useState: function(e) {
			e = ks(e);
			var t = e.queue, n = gc.bind(null, F, t);
			return t.dispatch = n, [e.memoizedState, n];
		},
		useDebugValue: tc,
		useDeferredValue: function(e, t) {
			return ic(ps(), e, t);
		},
		useTransition: function() {
			var e = ks(!1);
			return e = oc.bind(null, F, e.queue, !0, !1), ps().memoizedState = e, [!1, e];
		},
		useSyncExternalStore: function(e, t, n) {
			var r = F, a = ps();
			if (P) {
				if (n === void 0) throw Error(i(407));
				n = n();
			} else {
				if (n = t(), dd === null) throw Error(i(349));
				L & 127 || ws(r, t, n);
			}
			a.memoizedState = n;
			var o = {
				value: n,
				getSnapshot: t
			};
			return a.queue = o, qs(Es.bind(null, r, o, e), [e]), r.flags |= 2048, Us(9, { destroy: void 0 }, Ts.bind(null, r, o, n, t), null), n;
		},
		useId: function() {
			var e = ps(), t = dd.identifierPrefix;
			if (P) {
				var n = ra, r = na;
				n = (r & ~(1 << 32 - st(r) - 1)).toString(32) + n, t = "_" + t + "R_" + n, n = es++, 0 < n && (t += "H" + n.toString(32)), t += "_";
			} else n = rs++, t = "_" + t + "r_" + n.toString(32) + "_";
			return e.memoizedState = t;
		},
		useHostTransitionStatus: dc,
		useFormState: Rs,
		useActionState: Rs,
		useOptimistic: function(e) {
			var t = ps();
			t.memoizedState = t.baseState = e;
			var n = {
				pending: null,
				lanes: 0,
				dispatch: null,
				lastRenderedReducer: null,
				lastRenderedState: null
			};
			return t.queue = n, t = vc.bind(null, F, !0, n), n.dispatch = t, [e, t];
		},
		useMemoCache: vs,
		useCacheRefresh: function() {
			return ps().memoizedState = mc.bind(null, F);
		},
		useEffectEvent: function(e) {
			var t = ps(), n = { impl: e };
			return t.memoizedState = n, function() {
				if (ud & 2) throw Error(i(440));
				return n.impl.apply(void 0, arguments);
			};
		}
	}, wc = {
		readContext: ja,
		use: _s,
		useCallback: nc,
		useContext: ja,
		useEffect: Js,
		useImperativeHandle: ec,
		useInsertionEffect: Zs,
		useLayoutEffect: Qs,
		useMemo: rc,
		useReducer: bs,
		useRef: Ws,
		useState: function() {
			return bs(ys);
		},
		useDebugValue: tc,
		useDeferredValue: function(e, t) {
			return ac(ms(), Yo.memoizedState, e, t);
		},
		useTransition: function() {
			var e = bs(ys)[0], t = ms().memoizedState;
			return [typeof e == "boolean" ? e : gs(e), t];
		},
		useSyncExternalStore: Cs,
		useId: fc,
		useHostTransitionStatus: dc,
		useFormState: zs,
		useActionState: zs,
		useOptimistic: function(e, t) {
			return As(ms(), Yo, e, t);
		},
		useMemoCache: vs,
		useCacheRefresh: pc,
		useEffectEvent: Xs
	}, Tc = {
		readContext: ja,
		use: _s,
		useCallback: nc,
		useContext: ja,
		useEffect: Js,
		useImperativeHandle: ec,
		useInsertionEffect: Zs,
		useLayoutEffect: Qs,
		useMemo: rc,
		useReducer: Ss,
		useRef: Ws,
		useState: function() {
			return Ss(ys);
		},
		useDebugValue: tc,
		useDeferredValue: function(e, t) {
			var n = ms();
			return Yo === null ? ic(n, e, t) : ac(n, Yo.memoizedState, e, t);
		},
		useTransition: function() {
			var e = Ss(ys)[0], t = ms().memoizedState;
			return [typeof e == "boolean" ? e : gs(e), t];
		},
		useSyncExternalStore: Cs,
		useId: fc,
		useHostTransitionStatus: dc,
		useFormState: Hs,
		useActionState: Hs,
		useOptimistic: function(e, t) {
			var n = ms();
			return Yo === null ? (n.baseState = e, [e, n.queue.dispatch]) : As(n, Yo, e, t);
		},
		useMemoCache: vs,
		useCacheRefresh: pc,
		useEffectEvent: Xs
	};
	function Ec(e, t, n, r) {
		t = e.memoizedState, n = n(r, t), n = n == null ? t : D({}, t, n), e.memoizedState = n, e.lanes === 0 && (e.updateQueue.baseState = n);
	}
	var Dc = {
		enqueueSetState: function(e, t, n) {
			e = e._reactInternals;
			var r = Ud(), i = Co(r);
			i.payload = t, n != null && (i.callback = n), t = wo(e, i, r), t !== null && (Kd(t, e, r), To(t, e, r));
		},
		enqueueReplaceState: function(e, t, n) {
			e = e._reactInternals;
			var r = Ud(), i = Co(r);
			i.tag = 1, i.payload = t, n != null && (i.callback = n), t = wo(e, i, r), t !== null && (Kd(t, e, r), To(t, e, r));
		},
		enqueueForceUpdate: function(e, t) {
			e = e._reactInternals;
			var n = Ud(), r = Co(n);
			r.tag = 2, t != null && (r.callback = t), t = wo(e, r, n), t !== null && (Kd(t, e, n), To(t, e, n));
		}
	};
	function Oc(e, t, n, r, i, a, o) {
		return e = e.stateNode, typeof e.shouldComponentUpdate == "function" ? e.shouldComponentUpdate(r, a, o) : t.prototype && t.prototype.isPureReactComponent ? !Jr(n, r) || !Jr(i, a) : !0;
	}
	function kc(e, t, n, r) {
		e = t.state, typeof t.componentWillReceiveProps == "function" && t.componentWillReceiveProps(n, r), typeof t.UNSAFE_componentWillReceiveProps == "function" && t.UNSAFE_componentWillReceiveProps(n, r), t.state !== e && Dc.enqueueReplaceState(t, t.state, null);
	}
	function Ac(e, t) {
		var n = t;
		if ("ref" in t) for (var r in n = {}, t) r !== "ref" && (n[r] = t[r]);
		if (e = e.defaultProps) for (var i in n === t && (n = D({}, n)), e) n[i] === void 0 && (n[i] = e[i]);
		return n;
	}
	function jc(e) {
		Ei(e);
	}
	function Mc(e) {
		console.error(e);
	}
	function Nc(e) {
		Ei(e);
	}
	function Pc(e, t) {
		try {
			var n = e.onUncaughtError;
			n(t.value, { componentStack: t.stack });
		} catch (e) {
			setTimeout(function() {
				throw e;
			});
		}
	}
	function Fc(e, t, n) {
		try {
			var r = e.onCaughtError;
			r(n.value, {
				componentStack: n.stack,
				errorBoundary: t.tag === 1 ? t.stateNode : null
			});
		} catch (e) {
			setTimeout(function() {
				throw e;
			});
		}
	}
	function Ic(e, t, n) {
		return n = Co(n), n.tag = 3, n.payload = { element: null }, n.callback = function() {
			Pc(e, t);
		}, n;
	}
	function Lc(e) {
		return e = Co(e), e.tag = 3, e;
	}
	function Rc(e, t, n, r) {
		var i = n.type.getDerivedStateFromError;
		if (typeof i == "function") {
			var a = r.value;
			e.payload = function() {
				return i(a);
			}, e.callback = function() {
				Fc(t, n, r);
			};
		}
		var o = n.stateNode;
		o !== null && typeof o.componentDidCatch == "function" && (e.callback = function() {
			Fc(t, n, r), typeof i != "function" && (Ad === null ? Ad = /* @__PURE__ */ new Set([this]) : Ad.add(this));
			var e = r.stack;
			this.componentDidCatch(r.value, { componentStack: e === null ? "" : e });
		});
	}
	function zc(e, t, n, r, a) {
		if (n.flags |= 32768, typeof r == "object" && r && typeof r.then == "function") {
			if (t = n.alternate, t !== null && Oa(t, n, a, !0), n = Lo.current, n !== null) {
				switch (n.tag) {
					case 31:
					case 13:
					case 19: return Ro === null ? af() : n.alternate === null && _d === 0 && (_d = 3), n.flags &= -257, n.flags |= 65536, n.lanes = a, r === io ? n.flags |= 16384 : (t = n.updateQueue, t === null ? n.updateQueue = /* @__PURE__ */ new Set([r]) : t.add(r), Ef(e, r, a)), !1;
					case 22: return n.flags |= 65536, r === io ? n.flags |= 16384 : (t = n.updateQueue, t === null ? (t = {
						transitions: null,
						markerInstances: null,
						retryQueue: /* @__PURE__ */ new Set([r])
					}, n.updateQueue = t) : (n = t.retryQueue, n === null ? t.retryQueue = /* @__PURE__ */ new Set([r]) : n.add(r)), Ef(e, r, a)), !1;
				}
				throw Error(i(435, n.tag));
			}
			return Ef(e, r, a), af(), !1;
		}
		if (P) return t = Lo.current, t === null ? (r !== pa && (t = Error(i(423), { cause: r }), ba(Ji(t, n))), e = e.current.alternate, e.flags |= 65536, a &= -a, e.lanes |= a, r = Ji(r, n), a = Ic(e.stateNode, r, a), Eo(e, a), _d !== 4 && (_d = 2)) : (!(t.flags & 65536) && (t.flags |= 256), t.flags |= 65536, t.lanes = a, r !== pa && (e = Error(i(422), { cause: r }), ba(Ji(e, n)))), !1;
		var o = Error(i(520), { cause: r });
		if (o = Ji(o, n), Cd === null ? Cd = [o] : Cd.push(o), _d !== 4 && (_d = 2), t === null) return !0;
		r = Ji(r, n), n = t;
		do {
			switch (n.tag) {
				case 3: return n.flags |= 65536, e = a & -a, n.lanes |= e, e = Ic(n.stateNode, r, e), Eo(n, e), !1;
				case 1:
					if (t = n.type, o = n.stateNode, !(n.flags & 128) && (typeof t.getDerivedStateFromError == "function" || o !== null && typeof o.componentDidCatch == "function" && (Ad === null || !Ad.has(o)))) return n.flags |= 65536, a &= -a, n.lanes |= a, a = Lc(a), Rc(a, e, n, r), Eo(n, a), !1;
					break;
				case 22: if (n.memoizedState !== null) return n.flags |= 65536, !1;
			}
			n = n.return;
		} while (n !== null);
		return !1;
	}
	var Bc = Error(i(461)), Vc = !1;
	function Hc(e, t, n, r) {
		t.child = e === null ? yo(t, null, n, r) : vo(t, e.child, n, r);
	}
	function Uc(e, t, n, r, i) {
		n = n.render;
		var a = t.ref;
		if ("ref" in r) {
			var o = {};
			for (var s in r) s !== "ref" && (o[s] = r[s]);
		} else o = r;
		return Aa(t), r = os(e, t, n, o, a, i), s = us(), e !== null && !Vc ? (ds(e, t, i), _l(e, t, i)) : (P && s && oa(t), t.flags |= 1, Hc(e, t, r, i), t.child);
	}
	function Wc(e, t, n, r, i) {
		if (e === null) {
			var a = n.type;
			return typeof a == "function" && !zi(a) && a.defaultProps === void 0 && n.compare === null ? (t.tag = 15, t.type = a, Gc(e, t, a, r, i)) : (e = Hi(n.type, null, r, t, t.mode, i), e.ref = t.ref, e.return = t, t.child = e);
		}
		if (a = e.child, !vl(e, i)) {
			var o = a.memoizedProps;
			if (n = n.compare, n = n === null ? Jr : n, n(o, r) && e.ref === t.ref) return _l(e, t, i);
		}
		return t.flags |= 1, e = Bi(a, r), e.ref = t.ref, e.return = t, t.child = e;
	}
	function Gc(e, t, n, r, i) {
		if (e !== null) {
			var a = e.memoizedProps;
			if (Jr(a, r) && e.ref === t.ref) {
				if (Vc = !1, t.pendingProps = r = a, vl(e, i)) e.flags & 131072 && (Vc = !0);
				else return t.lanes = e.lanes, _l(e, t, i);
			}
		}
		return $c(e, t, n, r, i);
	}
	function Kc(e, t, n, r) {
		var i = r.children, a = e === null ? null : e.memoizedState;
		if (e === null && t.stateNode === null && (t.stateNode = {
			_visibility: 1,
			_pendingMarkers: null,
			_retryCache: null,
			_transitions: null
		}), r.mode === "hidden") {
			if (t.flags & 128) {
				if (a = a === null ? n : a.baseLanes | n, e !== null) {
					for (r = t.child = e.child, i = 0; r !== null;) i = i | r.lanes | r.childLanes, r = r.sibling;
					r = i & ~a;
				} else r = 0, t.child = null;
				return Jc(e, t, a, n, r);
			}
			if (n & 536870912) t.memoizedState = {
				baseLanes: 0,
				cachePool: null
			}, e !== null && $a(t, a === null ? null : a.cachePool), a === null ? Fo() : Po(t, a), Vo(t);
			else return r = t.lanes = 536870912, Jc(e, t, a === null ? n : a.baseLanes | n, n, r);
		} else a === null ? (e !== null && $a(t, null), Fo(), Ho()) : ($a(t, a.cachePool), Po(t, a), Ho(), t.memoizedState = null);
		return Hc(e, t, i, n), t.child;
	}
	function qc(e, t) {
		return e !== null && e.tag === 22 || t.stateNode !== null || (t.stateNode = {
			_visibility: 1,
			_pendingMarkers: null,
			_retryCache: null,
			_transitions: null
		}), t.sibling;
	}
	function Jc(e, t, n, r, i) {
		var a = Qa();
		return a = a === null ? null : {
			parent: La._currentValue,
			pool: a
		}, t.memoizedState = {
			baseLanes: n,
			cachePool: a
		}, e !== null && $a(t, null), Fo(), Vo(t), e !== null && Oa(e, t, r, !0), t.childLanes = i, null;
	}
	function Yc(e, t) {
		return t = cl({
			mode: t.mode,
			children: t.children
		}, e.mode), t.ref = e.ref, e.child = t, t.return = e, t;
	}
	function Xc(e, t, n) {
		return vo(t, e.child, null, n), e = Yc(t, t.pendingProps), e.flags |= 2, Uo(t), t.memoizedState = null, e;
	}
	function Zc(e, t, n) {
		var r = t.pendingProps, a = !!(t.flags & 128);
		if (t.flags &= -129, e === null) {
			if (P) {
				if (r.mode === "hidden") return e = Yc(t, r), t.lanes = 536870912, e.memoizedState = {
					baseLanes: 0,
					cachePool: null
				}, qc(null, e);
				if (Bo(t), (e = ua) ? (e = gm(e, fa), e = e !== null && e.data === "&" ? e : null, e !== null && (t.memoizedState = {
					dehydrated: e,
					treeContext: ta === null ? null : {
						id: na,
						overflow: ra
					},
					retryLane: 536870912,
					hydrationErrors: null
				}, n = Gi(e), n.return = t, t.child = n, la = t, ua = null)) : e = null, e === null) throw ma(t);
				return t.lanes = 536870912, null;
			}
			return Yc(t, r);
		}
		var o = e.memoizedState;
		if (o !== null) {
			var s = o.dehydrated;
			if (Bo(t), a) {
				if (t.flags & 256) t.flags &= -257, t = Xc(e, t, n);
				else if (t.memoizedState !== null) t.child = e.child, t.flags |= 128, t = null;
				else throw Error(i(558));
			} else if (Vc || Oa(e, t, n, !1), a = (n & e.childLanes) !== 0, Vc || a) {
				if (Mo.current === null) {
					if (r = dd, r !== null && (s = wt(r, n), s !== 0 && s !== o.retryLane)) throw o.retryLane = s, Ni(e, s), Kd(r, e, s), Bc;
					af();
				}
				t = Xc(e, t, n);
			} else e = o.treeContext, ua = bm(s.nextSibling), la = t, P = !0, da = null, fa = !1, e !== null && ca(t, e), t = Yc(t, r), t.flags |= 134221824;
			return t;
		}
		return e = Bi(e.child, {
			mode: r.mode,
			children: r.children
		}), e.ref = t.ref, t.child = e, e.return = t, e;
	}
	function Qc(e, t) {
		var n = t.ref;
		if (n === null) e !== null && e.ref !== null && (t.flags |= 4194816);
		else {
			if (typeof n != "function" && typeof n != "object") throw Error(i(284));
			(e === null || e.ref !== n) && (t.flags |= 4194816);
		}
	}
	function $c(e, t, n, r, i) {
		return Aa(t), n = os(e, t, n, r, void 0, i), r = us(), e !== null && !Vc ? (ds(e, t, i), _l(e, t, i)) : (P && r && oa(t), t.flags |= 1, Hc(e, t, n, i), t.child);
	}
	function el(e, t, n, r, i, a) {
		return Aa(t), t.updateQueue = null, n = cs(t, r, n, i), ss(e), r = us(), e !== null && !Vc ? (ds(e, t, a), _l(e, t, a)) : (P && r && oa(t), t.flags |= 1, Hc(e, t, n, a), t.child);
	}
	function tl(e, t, n, r, i) {
		if (Aa(t), t.stateNode === null) {
			var a = Ii, o = n.contextType;
			typeof o == "object" && o && (a = ja(o)), a = new n(r, a), t.memoizedState = a.state !== null && a.state !== void 0 ? a.state : null, a.updater = Dc, t.stateNode = a, a._reactInternals = t, a = t.stateNode, a.props = r, a.state = t.memoizedState, a.refs = {}, xo(t), o = n.contextType, a.context = typeof o == "object" && o ? ja(o) : Ii, a.state = t.memoizedState, o = n.getDerivedStateFromProps, typeof o == "function" && (Ec(t, n, o, r), a.state = t.memoizedState), typeof n.getDerivedStateFromProps == "function" || typeof a.getSnapshotBeforeUpdate == "function" || typeof a.UNSAFE_componentWillMount != "function" && typeof a.componentWillMount != "function" || (o = a.state, typeof a.componentWillMount == "function" && a.componentWillMount(), typeof a.UNSAFE_componentWillMount == "function" && a.UNSAFE_componentWillMount(), o !== a.state && Dc.enqueueReplaceState(a, a.state, null), ko(t, r, a, i), Oo(), a.state = t.memoizedState), typeof a.componentDidMount == "function" && (t.flags |= 4194308), r = !0;
		} else if (e === null) {
			a = t.stateNode;
			var s = t.memoizedProps, c = Ac(n, s);
			a.props = c;
			var l = a.context, u = n.contextType;
			o = Ii, typeof u == "object" && u && (o = ja(u));
			var d = n.getDerivedStateFromProps;
			u = typeof d == "function" || typeof a.getSnapshotBeforeUpdate == "function", s = t.pendingProps !== s, u || typeof a.UNSAFE_componentWillReceiveProps != "function" && typeof a.componentWillReceiveProps != "function" || (s || l !== o) && kc(t, a, r, o), bo = !1;
			var f = t.memoizedState;
			a.state = f, ko(t, r, a, i), Oo(), l = t.memoizedState, s || f !== l || bo ? (typeof d == "function" && (Ec(t, n, d, r), l = t.memoizedState), (c = bo || Oc(t, n, c, r, f, l, o)) ? (u || typeof a.UNSAFE_componentWillMount != "function" && typeof a.componentWillMount != "function" || (typeof a.componentWillMount == "function" && a.componentWillMount(), typeof a.UNSAFE_componentWillMount == "function" && a.UNSAFE_componentWillMount()), typeof a.componentDidMount == "function" && (t.flags |= 4194308)) : (typeof a.componentDidMount == "function" && (t.flags |= 4194308), t.memoizedProps = r, t.memoizedState = l), a.props = r, a.state = l, a.context = o, r = c) : (typeof a.componentDidMount == "function" && (t.flags |= 4194308), r = !1);
		} else {
			a = t.stateNode, So(e, t), o = t.memoizedProps, u = Ac(n, o), a.props = u, d = t.pendingProps, f = a.context, l = n.contextType, c = Ii, typeof l == "object" && l && (c = ja(l)), s = n.getDerivedStateFromProps, (l = typeof s == "function" || typeof a.getSnapshotBeforeUpdate == "function") || typeof a.UNSAFE_componentWillReceiveProps != "function" && typeof a.componentWillReceiveProps != "function" || (o !== d || f !== c) && kc(t, a, r, c), bo = !1, f = t.memoizedState, a.state = f, ko(t, r, a, i), Oo();
			var p = t.memoizedState;
			o !== d || f !== p || bo || e !== null && e.dependencies !== null && ka(e.dependencies) ? (typeof s == "function" && (Ec(t, n, s, r), p = t.memoizedState), (u = bo || Oc(t, n, u, r, f, p, c) || e !== null && e.dependencies !== null && ka(e.dependencies)) ? (l || typeof a.UNSAFE_componentWillUpdate != "function" && typeof a.componentWillUpdate != "function" || (typeof a.componentWillUpdate == "function" && a.componentWillUpdate(r, p, c), typeof a.UNSAFE_componentWillUpdate == "function" && a.UNSAFE_componentWillUpdate(r, p, c)), typeof a.componentDidUpdate == "function" && (t.flags |= 4), typeof a.getSnapshotBeforeUpdate == "function" && (t.flags |= 1024)) : (typeof a.componentDidUpdate != "function" || o === e.memoizedProps && f === e.memoizedState || (t.flags |= 4), typeof a.getSnapshotBeforeUpdate != "function" || o === e.memoizedProps && f === e.memoizedState || (t.flags |= 1024), t.memoizedProps = r, t.memoizedState = p), a.props = r, a.state = p, a.context = c, r = u) : (typeof a.componentDidUpdate != "function" || o === e.memoizedProps && f === e.memoizedState || (t.flags |= 4), typeof a.getSnapshotBeforeUpdate != "function" || o === e.memoizedProps && f === e.memoizedState || (t.flags |= 1024), r = !1);
		}
		return a = r, Qc(e, t), r = !!(t.flags & 128), a || r ? (a = t.stateNode, n = r && typeof n.getDerivedStateFromError != "function" ? null : a.render(), t.flags |= 1, e !== null && r ? (t.child = vo(t, e.child, null, i), t.child = vo(t, null, n, i)) : Hc(e, t, n, i), t.memoizedState = a.state, e = t.child) : e = _l(e, t, i), e;
	}
	function nl(e, t, n, r) {
		return va(), t.flags |= 256, Hc(e, t, n, r), t.child;
	}
	var rl = {
		dehydrated: null,
		treeContext: null,
		retryLane: 0,
		hydrationErrors: null
	};
	function il(e) {
		return {
			baseLanes: e,
			cachePool: eo()
		};
	}
	function al(e, t, n) {
		return e = e === null ? 0 : e.childLanes & ~n, t && (e |= xd), e;
	}
	function ol(e, t, n) {
		var r = t.pendingProps, i = !1, a = !!(t.flags & 128), o;
		if ((o = a) || (o = e !== null && e.memoizedState === null ? !1 : !!(Wo.current & 2)), o && (i = !0, t.flags &= -129), o = !!(t.flags & 32), t.flags &= -33, e === null) {
			if (P) {
				if (i ? zo(t) : Ho(), (e = ua) ? (e = gm(e, fa), e = e !== null && e.data !== "&" ? e : null, e !== null && (t.memoizedState = {
					dehydrated: e,
					treeContext: ta === null ? null : {
						id: na,
						overflow: ra
					},
					retryLane: 536870912,
					hydrationErrors: null
				}, n = Gi(e), n.return = t, t.child = n, la = t, ua = null)) : e = null, e === null) throw ma(t);
				return t.lanes = vm(e) ? 32 : 536870912, null;
			}
			return a = r.children, r = r.fallback, i ? (Ho(), i = t.mode, a = cl({
				mode: "hidden",
				children: a
			}, i), r = Ui(r, i, n, null), a.return = t, r.return = t, a.sibling = r, t.child = a, r = t.child, r.memoizedState = il(n), r.childLanes = al(e, o, n), t.memoizedState = rl, qc(null, r)) : (zo(t), sl(t, a));
		}
		var s = e.memoizedState;
		if (s !== null) {
			var c = s.dehydrated;
			if (c !== null) return ul(e, t, a, o, r, c, s, n);
		}
		return i ? (Ho(), i = r.fallback, a = t.mode, s = e.child, c = s.sibling, r = Bi(s, {
			mode: "hidden",
			children: r.children
		}), r.subtreeFlags = s.subtreeFlags & 1206910976, c === null ? (i = Ui(i, a, n, null), i.flags |= 2) : i = Bi(c, i), i.return = t, r.return = t, r.sibling = i, t.child = r, qc(null, r), r = t.child, i = e.child.memoizedState, i === null ? i = il(n) : (a = i.cachePool, a === null ? a = eo() : (s = La._currentValue, a = a.parent === s ? a : {
			parent: s,
			pool: s
		}), i = {
			baseLanes: i.baseLanes | n,
			cachePool: a
		}), r.memoizedState = i, r.childLanes = al(e, o, n), t.memoizedState = rl, qc(e.child, r)) : (zo(t), n = e.child, e = n.sibling, n = Bi(n, {
			mode: "visible",
			children: r.children
		}), n.return = t, n.sibling = null, e !== null && (o = t.deletions, o === null ? (t.deletions = [e], t.flags |= 16) : o.push(e)), t.child = n, t.memoizedState = null, n);
	}
	function sl(e, t) {
		return t = cl({
			mode: "visible",
			children: t
		}, e.mode), t.return = e, e.child = t;
	}
	function cl(e, t) {
		return e = Ri(22, e, null, t), e.lanes = 0, e;
	}
	function ll(e, t, n) {
		return vo(t, e.child, null, n), e = sl(t, t.pendingProps.children), e.flags |= 2, t.memoizedState = null, e;
	}
	function ul(e, t, n, r, a, o, s, c) {
		if (n) return t.flags & 256 ? (zo(t), t.flags &= -257, ll(e, t, c)) : t.memoizedState === null ? (Ho(), o = a.fallback, s = t.mode, a = cl({
			mode: "visible",
			children: a.children
		}, s), o = Ui(o, s, c, null), o.flags |= 2, a.return = t, o.return = t, a.sibling = o, t.child = a, vo(t, e.child, null, c), a = t.child, a.memoizedState = il(c), a.childLanes = al(e, r, c), t.memoizedState = rl, qc(null, a)) : (Ho(), t.child = e.child, t.flags |= 128, null);
		if (zo(t), vm(o)) {
			if (r = o.nextSibling && o.nextSibling.dataset, r) var l = r.dgst;
			return r = l, r !== "" && (a = Error(i(419)), a.stack = "", a.digest = r, ba({
				value: a,
				source: null,
				stack: null
			})), ll(e, t, c);
		}
		if (Vc || Oa(e, t, c, !1), r = (c & e.childLanes) !== 0, Vc || r) {
			if (Mo.current !== null) return ll(e, t, c);
			if (r = dd, r !== null && (a = wt(r, c), a !== 0 && a !== s.retryLane)) throw s.retryLane = a, Ni(e, a), Kd(r, e, a), Bc;
			return _m(o) || af(), ll(e, t, c);
		}
		return _m(o) ? (t.flags |= 192, t.child = e.child, null) : (e = s.treeContext, ua = bm(o.nextSibling), la = t, P = !0, da = null, fa = !1, e !== null && ca(t, e), t = sl(t, a.children), t.flags |= 134221824, t);
	}
	function dl(e, t, n) {
		e.lanes |= t;
		var r = e.alternate;
		r !== null && (r.lanes |= t), Ea(e.return, t, n);
	}
	function fl(e) {
		for (var t = null; e !== null;) {
			var n = e.alternate;
			n !== null && qo(n) === null && (t = e), e = e.sibling;
		}
		return t;
	}
	function pl(e, t, n, r, i, a) {
		var o = e.memoizedState;
		o === null ? e.memoizedState = {
			isBackwards: t,
			rendering: null,
			renderingStartTime: 0,
			last: r,
			tail: n,
			tailMode: i,
			treeForkCount: a
		} : (o.isBackwards = t, o.rendering = null, o.renderingStartTime = 0, o.last = r, o.tail = n, o.tailMode = i, o.treeForkCount = a);
	}
	function ml(e) {
		var t = e.child;
		for (e.child = null; t !== null;) {
			var n = t.sibling;
			t.sibling = e.child, e.child = t, t = n;
		}
	}
	function hl(e, t, n) {
		var r = t.pendingProps, i = r.revealOrder, a = r.tail;
		r = r.children;
		var o = Wo.current;
		if (t.flags & 128) return Go(t, o), null;
		var s = !!(o & 2);
		if (s ? (o = o & 1 | 2, t.flags |= 128) : o &= 1, Go(t, o), i === "backwards" && e !== null ? (ml(e), Hc(e, t, r, n), ml(e)) : Hc(e, t, r, n), r = P ? Qi : 0, !s && e !== null && e.flags & 128) a: for (e = t.child; e !== null;) {
			if (e.tag === 13) e.memoizedState !== null && dl(e, n, t);
			else if (e.tag === 19) dl(e, n, t);
			else if (e.child !== null) {
				e.child.return = e, e = e.child;
				continue;
			}
			if (e === t) break a;
			for (; e.sibling === null;) {
				if (e.return === null || e.return === t) break a;
				e = e.return;
			}
			e.sibling.return = e.return, e = e.sibling;
		}
		switch (i) {
			case "backwards":
				n = fl(t.child), n === null ? (i = t.child, t.child = null) : (i = n.sibling, n.sibling = null, ml(t)), pl(t, !0, i, null, a, r);
				break;
			case "unstable_legacy-backwards":
				for (n = null, i = t.child, t.child = null; i !== null;) {
					if (e = i.alternate, e !== null && qo(e) === null) {
						t.child = i;
						break;
					}
					e = i.sibling, i.sibling = n, n = i, i = e;
				}
				pl(t, !0, n, null, a, r);
				break;
			case "together":
				pl(t, !1, null, null, void 0, r);
				break;
			case "independent":
				t.memoizedState = null;
				break;
			default: n = fl(t.child), n === null ? (i = t.child, t.child = null) : (i = n.sibling, n.sibling = null), pl(t, !1, i, n, a, r);
		}
		return t.child;
	}
	function gl(e, t, n) {
		var r = t.pendingProps;
		return wa(t, t.type, r.value), Hc(e, t, r.children, n), t.child;
	}
	function _l(e, t, n) {
		if (e !== null && (t.dependencies = e.dependencies), vd |= t.lanes, (n & t.childLanes) === 0) {
			if (e !== null) {
				if (Oa(e, t, n, !1), (n & t.childLanes) === 0) return null;
			} else return null;
		}
		if (e !== null && t.child !== e.child) throw Error(i(153));
		if (t.child !== null) {
			for (e = t.child, n = Bi(e, e.pendingProps), t.child = n, n.return = t; e.sibling !== null;) e = e.sibling, n = n.sibling = Bi(e, e.pendingProps), n.return = t;
			n.sibling = null;
		}
		return t.child;
	}
	function vl(e, t) {
		return (e.lanes & t) !== 0 || (e = e.dependencies, !!(e !== null && ka(e)));
	}
	function yl(e, t, n) {
		switch (t.tag) {
			case 3:
				Ne(t, t.stateNode.containerInfo), wa(t, La, e.memoizedState.cache), va();
				break;
			case 27:
			case 5:
				Fe(t);
				break;
			case 4:
				Ne(t, t.stateNode.containerInfo);
				break;
			case 10:
				wa(t, t.type, t.memoizedProps.value);
				break;
			case 31:
				if (t.memoizedState !== null) return t.flags |= 128, Bo(t), null;
				break;
			case 13:
				var r = t.memoizedState;
				if (r !== null) {
					if (r.dehydrated !== null) return zo(t), t.flags |= 128, null;
					r = Oa(e, t, n, !1);
					var i = t.child.childLanes;
					return r || (n & i) !== 0 ? ol(e, t, n) : (zo(t), e = _l(e, t, n), e === null ? null : e.sibling);
				}
				zo(t);
				break;
			case 19:
				if (t.flags & 128) return hl(e, t, n);
				if (i = !!(e.flags & 128), r = (n & t.childLanes) !== 0, r ||= (Oa(e, t, n, !1), (n & t.childLanes) !== 0), i) {
					if (r) return hl(e, t, n);
					t.flags |= 128;
				}
				if (i = t.memoizedState, i !== null && (i.rendering = null, i.tail = null, i.lastEffect = null), Go(t, Wo.current), r) break;
				return null;
			case 22: return t.lanes = 0, Kc(e, t, n, t.pendingProps);
			case 24: wa(t, La, e.memoizedState.cache);
		}
		return _l(e, t, n);
	}
	function bl(e, t, n) {
		if (e !== null) {
			if (e.memoizedProps !== t.pendingProps) Vc = !0;
			else {
				if (!vl(e, n) && !(t.flags & 128)) return Vc = !1, yl(e, t, n);
				Vc = !!(e.flags & 131072);
			}
		} else Vc = !1, P && t.flags & 1048576 && aa(t, Qi, t.index);
		switch (t.lanes = 0, t.tag) {
			case 16:
				a: {
					var r = t.pendingProps;
					if (e = so(t.elementType), t.type = e, typeof e == "function") zi(e) ? (r = Ac(e, r), t.tag = 1, t = tl(null, t, e, r, n)) : (t.tag = 0, t = $c(null, t, e, r, n));
					else {
						if (e != null) {
							var a = e.$$typeof;
							if (a === se) {
								t.tag = 11, t = Uc(null, t, e, r, n);
								break a;
							}
							if (a === ue) {
								t.tag = 14, t = Wc(null, t, e, r, n);
								break a;
							}
							if (a === oe) {
								t.tag = 10, t.type = e, t = gl(null, t, n);
								break a;
							}
						}
						throw t = be(e) || e, Error(i(306, t, ""));
					}
				}
				return t;
			case 0: return $c(e, t, t.type, t.pendingProps, n);
			case 1: return r = t.type, a = Ac(r, t.pendingProps), tl(e, t, r, a, n);
			case 3:
				a: {
					if (Ne(t, t.stateNode.containerInfo), e === null) throw Error(i(387));
					r = t.pendingProps;
					var o = t.memoizedState;
					a = o.element, So(e, t), ko(t, r, null, n);
					var s = t.memoizedState;
					if (r = s.cache, wa(t, La, r), r !== o.cache && Da(t, [La], n, !0), Oo(), r = s.element, o.isDehydrated) {
						if (o = {
							element: r,
							isDehydrated: !1,
							cache: s.cache
						}, t.updateQueue.baseState = o, t.memoizedState = o, t.flags & 256) {
							t = nl(e, t, r, n);
							break a;
						}
						if (r !== a) {
							a = Ji(Error(i(424)), t), ba(a), t = nl(e, t, r, n);
							break a;
						}
						switch (e = t.stateNode.containerInfo, e.nodeType) {
							case 9:
								e = e.body;
								break;
							default: e = e.nodeName === "HTML" ? e.ownerDocument.body : e;
						}
						for (ua = bm(e.firstChild), la = t, P = !0, da = null, fa = !0, n = yo(t, null, r, n), t.child = n; n;) n.flags = n.flags & -3 | 134221824, n = n.sibling;
					} else {
						if (va(), r === a) {
							t = _l(e, t, n);
							break a;
						}
						Hc(e, t, r, n);
					}
					t = t.child;
				}
				return t;
			case 26: return Qc(e, t), e === null ? (n = Um(t.type, null, t.pendingProps, null)) ? t.memoizedState = n : P || (t.stateNode = wp(t.type, t.pendingProps, je.current, t)) : t.memoizedState = Um(t.type, e.memoizedProps, t.pendingProps, e.memoizedState), null;
			case 27: return Fe(t), e === null && P && (r = t.stateNode = Em(t.type, t.pendingProps, je.current), la = t, fa = !0, a = ua, Np(t.type) ? (xm = a, ua = bm(r.firstChild)) : ua = a), Hc(e, t, t.pendingProps.children, n), Qc(e, t), e === null && (t.flags |= 4194304), t.child;
			case 5: return e === null && P && ((a = r = ua) && (r = mm(r, t.type, t.pendingProps, fa), r === null ? a = !1 : (t.stateNode = r, la = t, ua = bm(r.firstChild), fa = !1, a = !0)), a || ma(t)), Fe(t), a = t.type, o = t.pendingProps, s = e === null ? null : e.memoizedProps, r = o.children, Tp(a, o) ? r = null : s !== null && Tp(a, s) && (t.flags |= 32), t.memoizedState !== null && (a = os(e, t, ls, null, null, n), _h._currentValue = a), Qc(e, t), Hc(e, t, r, n), t.child;
			case 6: return e === null && P && ((e = n = ua) && (n = hm(n, t.pendingProps, fa), n === null ? e = !1 : (t.stateNode = n, la = t, ua = null, e = !0)), e || ma(t)), null;
			case 13: return ol(e, t, n);
			case 4: return Ne(t, t.stateNode.containerInfo), r = t.pendingProps, e === null ? t.child = vo(t, null, r, n) : Hc(e, t, r, n), t.child;
			case 11: return Uc(e, t, t.type, t.pendingProps, n);
			case 7: return r = t.pendingProps, Qc(e, t), Hc(e, t, r, n), t.child;
			case 8: return Hc(e, t, t.pendingProps.children, n), t.child;
			case 12: return Hc(e, t, t.pendingProps.children, n), t.child;
			case 10: return gl(e, t, n);
			case 9: return a = t.type._context, r = t.pendingProps.children, Aa(t), a = ja(a), r = r(a), t.flags |= 1, Hc(e, t, r, n), t.child;
			case 14: return Wc(e, t, t.type, t.pendingProps, n);
			case 15: return Gc(e, t, t.type, t.pendingProps, n);
			case 19: return hl(e, t, n);
			case 31: return Zc(e, t, n);
			case 22: return Kc(e, t, n, t.pendingProps);
			case 24: return Aa(t), r = ja(La), e === null ? (a = Qa(), a === null && (a = dd, o = Ra(), a.pooledCache = o, o.refCount++, o !== null && (a.pooledCacheLanes |= n), a = o), t.memoizedState = {
				parent: r,
				cache: a
			}, xo(t), wa(t, La, a)) : ((e.lanes & n) !== 0 && (So(e, t), ko(t, null, null, n), Oo()), a = e.memoizedState, o = t.memoizedState, a.parent === r ? (r = o.cache, wa(t, La, r), r !== a.cache && Da(t, [La], n, !0)) : (a = {
				parent: r,
				cache: r
			}, t.memoizedState = a, t.lanes === 0 && (t.memoizedState = t.updateQueue.baseState = a), wa(t, La, r))), Hc(e, t, t.pendingProps.children, n), t.child;
			case 30: return t.stateNode === null && (t.stateNode = {
				autoName: null,
				paired: null,
				clones: null,
				ref: null
			}), r = t.pendingProps, r.name != null && r.name !== "auto" ? t.flags |= e === null ? 18882560 : 18874368 : P && oa(t), e !== null && e.memoizedProps.name !== r.name ? t.flags |= 4194816 : Qc(e, t), Hc(e, t, r.children, n), t.child;
			case 29: throw t.pendingProps;
		}
		throw Error(i(156, t.tag));
	}
	function xl(e) {
		e.flags |= 4;
	}
	function Sl(e, t, n, r, i) {
		var a;
		if ((a = !!(e.mode & 32)) && (a = n === null ? ih(t, r) : ih(t, r) && (r.src !== n.src || r.srcSet !== n.srcSet)), a) {
			if (e.flags |= 16777216, (i & 335544128) === i) {
				if (e.stateNode.complete) e.flags |= 8192;
				else if (tf()) e.flags |= 8192;
				else throw co = io, no;
			}
		} else e.flags &= -16777217;
	}
	function Cl(e, t) {
		if (t.type !== "stylesheet" || t.state.loading & 4) e.flags &= -16777217;
		else if (e.flags |= 16777216, !ah(t)) {
			if (tf()) e.flags |= 8192;
			else throw co = io, no;
		}
	}
	function wl(e, t) {
		t !== null && (e.flags |= 4), e.flags & 16384 && (t = e.tag === 22 ? 536870912 : yt(), e.lanes |= t, Sd |= t);
	}
	function Tl(e, t) {
		if (!P) switch (e.tailMode) {
			case "visible": break;
			case "collapsed":
				for (var n = e.tail, r = null; n !== null;) n.alternate !== null && (r = n), n = n.sibling;
				r === null ? t || e.tail === null ? e.tail = null : e.tail.sibling = null : r.sibling = null;
				break;
			default:
				for (t = e.tail, n = null; t !== null;) t.alternate !== null && (n = t), t = t.sibling;
				n === null ? e.tail = null : n.sibling = null;
		}
	}
	function El(e) {
		var t = e.alternate !== null && e.alternate.child === e.child, n = 0, r = 0;
		if (t) for (var i = e.child; i !== null;) n |= i.lanes | i.childLanes, r |= i.subtreeFlags & 1206910976, r |= i.flags & 1206910976, i.return = e, i = i.sibling;
		else for (i = e.child; i !== null;) n |= i.lanes | i.childLanes, r |= i.subtreeFlags, r |= i.flags, i.return = e, i = i.sibling;
		return e.subtreeFlags |= r, e.childLanes = n, t;
	}
	function Dl(e, t, n) {
		var r = t.pendingProps;
		switch (sa(t), t.tag) {
			case 16:
			case 15:
			case 0:
			case 11:
			case 7:
			case 8:
			case 12:
			case 9:
			case 14: return El(t), null;
			case 1: return El(t), null;
			case 3: return n = t.stateNode, r = null, e !== null && (r = e.memoizedState.cache), t.memoizedState.cache !== r && (t.flags |= 2048), Ta(La), Pe(), n.pendingContext && (n.context = n.pendingContext, n.pendingContext = null), (e === null || e.child === null) && (_a(t) ? xl(t) : e === null || e.memoizedState.isDehydrated && !(t.flags & 256) || (t.flags |= 1024, ya())), El(t), null;
			case 26:
				var a = t.type, o = t.memoizedState;
				return e === null ? (xl(t), o === null ? (El(t), Sl(t, a, null, r, n)) : (El(t), Cl(t, o))) : o ? o === e.memoizedState ? (El(t), t.flags &= -16777217) : (xl(t), El(t), Cl(t, o)) : (e = e.memoizedProps, e !== r && xl(t), El(t), Sl(t, a, e, r, n)), null;
			case 27:
				if (Ie(t), n = je.current, a = t.type, e !== null && t.stateNode != null) e.memoizedProps !== r && xl(t);
				else {
					if (!r) {
						if (t.stateNode === null) throw Error(i(166));
						return El(t), t.subtreeFlags &= -33554433, null;
					}
					e = ke.current, _a(t) ? ha(t, e) : (e = Em(a, r, n), t.stateNode = e, xl(t));
				}
				return El(t), t.subtreeFlags &= -33554433, null;
			case 5:
				if (Ie(t), a = t.type, e !== null && t.stateNode != null) e.memoizedProps !== r && xl(t);
				else {
					if (!r) {
						if (t.stateNode === null) throw Error(i(166));
						return El(t), t.subtreeFlags &= -33554433, null;
					}
					if (o = ke.current, _a(t)) ha(t, o);
					else {
						var s = xp(je.current);
						switch (o) {
							case 1:
								o = s.createElementNS("http://www.w3.org/2000/svg", a);
								break;
							case 2:
								o = s.createElementNS("http://www.w3.org/1998/Math/MathML", a);
								break;
							default: switch (a) {
								case "svg":
									o = s.createElementNS("http://www.w3.org/2000/svg", a);
									break;
								case "math":
									o = s.createElementNS("http://www.w3.org/1998/Math/MathML", a);
									break;
								case "script":
									o = s.createElement("div"), o.innerHTML = "<script><\/script>", o = o.removeChild(o.firstChild);
									break;
								case "select":
									o = typeof r.is == "string" ? s.createElement("select", { is: r.is }) : s.createElement("select"), r.multiple ? o.multiple = !0 : r.size && (o.size = r.size);
									break;
								default: o = typeof r.is == "string" ? s.createElement(a, { is: r.is }) : s.createElement(a);
							}
						}
						o[At] = t, o[jt] = r;
						a: for (s = t.child; s !== null;) {
							if (s.tag === 5 || s.tag === 6) o.appendChild(s.stateNode);
							else if (s.tag !== 4 && s.tag !== 27 && s.child !== null) {
								s.child.return = s, s = s.child;
								continue;
							}
							if (s === t) break a;
							for (; s.sibling === null;) {
								if (s.return === null || s.return === t) break a;
								s = s.return;
							}
							s.sibling.return = s.return, s = s.sibling;
						}
						t.stateNode = o;
						a: switch (mp(o, a, r), a) {
							case "button":
							case "input":
							case "select":
							case "textarea":
								r = !!r.autoFocus;
								break a;
							case "img":
								r = !0;
								break a;
							default: r = !1;
						}
						r && xl(t);
					}
				}
				return El(t), t.subtreeFlags &= -33554433, Sl(t, t.type, e === null ? null : e.memoizedProps, t.pendingProps, n), null;
			case 6:
				if (e && t.stateNode != null) e.memoizedProps !== r && xl(t);
				else {
					if (typeof r != "string" && t.stateNode === null) throw Error(i(166));
					if (e = je.current, _a(t)) {
						if (e = t.stateNode, n = t.memoizedProps, r = null, a = la, a !== null) switch (a.tag) {
							case 27:
							case 5: r = a.memoizedProps;
						}
						e[At] = t, e = !!(e.nodeValue === n || r !== null && !0 === r.suppressHydrationWarning || dp(e.nodeValue, n)), e || ma(t, !0);
					} else e = xp(e).createTextNode(r), e[At] = t, t.stateNode = e;
				}
				return El(t), null;
			case 31:
				if (n = t.memoizedState, e === null || e.memoizedState !== null) {
					if (r = _a(t), n !== null) {
						if (e === null) {
							if (!r) throw Error(i(318));
							if (e = t.memoizedState, e = e === null ? null : e.dehydrated, !e) throw Error(i(557));
							e[At] = t;
						} else va(), !(t.flags & 128) && (t.memoizedState = null), t.flags |= 4;
						El(t), e = !1;
					} else n = ya(), e !== null && e.memoizedState !== null && (e.memoizedState.hydrationErrors = n), e = !0;
					if (!e) return t.flags & 256 ? (Uo(t), t) : (Uo(t), null);
					if (t.flags & 128) throw Error(i(558));
				}
				return El(t), null;
			case 13:
				if (r = t.memoizedState, e === null || e.memoizedState !== null && e.memoizedState.dehydrated !== null) {
					if (a = _a(t), r !== null && r.dehydrated !== null) {
						if (e === null) {
							if (!a) throw Error(i(318));
							if (a = t.memoizedState, a = a === null ? null : a.dehydrated, !a) throw Error(i(317));
							a[At] = t;
						} else va(), !(t.flags & 128) && (t.memoizedState = null), t.flags |= 4;
						El(t), a = !1;
					} else a = ya(), e !== null && e.memoizedState !== null && (e.memoizedState.hydrationErrors = a), a = !0;
					if (!a) return t.flags & 256 ? (Uo(t), t) : (Uo(t), null);
				}
				return Uo(t), t.flags & 128 ? (t.lanes = n, t) : (n = r !== null, e = e !== null && e.memoizedState !== null, n && (r = t.child, a = null, r.alternate !== null && r.alternate.memoizedState !== null && r.alternate.memoizedState.cachePool !== null && (a = r.alternate.memoizedState.cachePool.pool), o = null, r.memoizedState !== null && r.memoizedState.cachePool !== null && (o = r.memoizedState.cachePool.pool), o !== a && (r.flags |= 2048)), n !== e && n && (t.child.flags |= 8192), wl(t, t.updateQueue), El(t), null);
			case 4: return Pe(), e === null && tp(t.stateNode.containerInfo), t.flags |= 67108864, El(t), null;
			case 10: return Ta(t.type), El(t), null;
			case 19:
				if (Ko(t), r = t.memoizedState, r === null) return El(t), null;
				if (a = !!(t.flags & 128), o = r.rendering, o === null) {
					if (a) Tl(r, !1);
					else {
						if (_d !== 0 || e !== null && e.flags & 128) for (e = t.child; e !== null;) {
							if (o = qo(e), o !== null) {
								for (t.flags |= 128, Tl(r, !1), e = o.updateQueue, t.updateQueue = e, wl(t, e), t.subtreeFlags = 0, e = n, n = t.child; n !== null;) Vi(n, e), n = n.sibling;
								return Go(t, Wo.current & 1 | 2), P && ia(t, r.treeForkCount), t.child;
							}
							e = e.sibling;
						}
						r.tail !== null && Ye() > Od && (t.flags |= 128, a = !0, Tl(r, !1), t.lanes = 4194304);
					}
				} else {
					if (!a) {
						if (e = qo(o), e !== null) {
							if (t.flags |= 128, a = !0, e = e.updateQueue, t.updateQueue = e, wl(t, e), Tl(r, !0), r.tail === null && r.tailMode !== "collapsed" && r.tailMode !== "visible" && !o.alternate && !P) return El(t), null;
						} else 2 * Ye() - r.renderingStartTime > Od && n !== 536870912 && (t.flags |= 128, a = !0, Tl(r, !1), t.lanes = 4194304);
					}
					r.isBackwards ? (o.sibling = t.child, t.child = o) : (e = r.last, e === null ? t.child = o : e.sibling = o, r.last = o);
				}
				if (r.tail !== null) {
					e = r.tail;
					a: {
						for (n = e; n !== null;) {
							if (n.alternate !== null) {
								n = !1;
								break a;
							}
							n = n.sibling;
						}
						n = !0;
					}
					return r.rendering = e, r.tail = e.sibling, r.renderingStartTime = Ye(), e.sibling = null, o = Wo.current, o = a ? o & 1 | 2 : o & 1, r.tailMode === "visible" || r.tailMode === "collapsed" || !n || P ? Go(t, o) : (n = o, Oe(Lo, t), Oe(Wo, n), Ro === null && (Ro = t)), P && ia(t, r.treeForkCount), e;
				}
				return El(t), null;
			case 22:
			case 23: return Uo(t), Io(), r = t.memoizedState !== null, e === null ? r && (t.flags |= 8192) : e.memoizedState !== null !== r && (t.flags |= 8192), r ? n & 536870912 && !(t.flags & 128) && (El(t), t.subtreeFlags & 6 && (t.flags |= 8192)) : El(t), n = t.updateQueue, n !== null && wl(t, n.retryQueue), n = null, e !== null && e.memoizedState !== null && e.memoizedState.cachePool !== null && (n = e.memoizedState.cachePool.pool), r = null, t.memoizedState !== null && t.memoizedState.cachePool !== null && (r = t.memoizedState.cachePool.pool), r !== n && (t.flags |= 2048), e !== null && De(Za), null;
			case 24: return n = null, e !== null && (n = e.memoizedState.cache), t.memoizedState.cache !== n && (t.flags |= 2048), Ta(La), El(t), null;
			case 25: return null;
			case 30: return t.flags |= 33554432, El(t), null;
		}
		throw Error(i(156, t.tag));
	}
	function Ol(e, t) {
		switch (sa(t), t.tag) {
			case 1: return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
			case 3: return Ta(La), Pe(), e = t.flags, e & 65536 && !(e & 128) ? (t.flags = e & -65537 | 128, t) : null;
			case 26:
			case 27:
			case 5: return Ie(t), null;
			case 31:
				if (t.memoizedState !== null) {
					if (Uo(t), t.alternate === null) throw Error(i(340));
					va();
				}
				return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
			case 13:
				if (Uo(t), e = t.memoizedState, e !== null && e.dehydrated !== null) {
					if (t.alternate === null) throw Error(i(340));
					va();
				}
				return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
			case 19: return Ko(t), e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, e = t.memoizedState, e !== null && (e.rendering = null, e.tail = null), t.flags |= 4, t) : null;
			case 4: return Pe(), null;
			case 10: return Ta(t.type), null;
			case 22:
			case 23: return Uo(t), Io(), e !== null && De(Za), e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
			case 24: return Ta(La), null;
			case 25: return null;
			default: return null;
		}
	}
	function kl(e, t) {
		switch (sa(t), t.tag) {
			case 3:
				Ta(La), Pe();
				break;
			case 26:
			case 27:
			case 5:
				Ie(t);
				break;
			case 4:
				Pe();
				break;
			case 31:
				t.memoizedState !== null && Uo(t);
				break;
			case 13:
				Uo(t);
				break;
			case 19:
				Ko(t);
				break;
			case 10:
				Ta(t.type);
				break;
			case 22:
			case 23:
				Uo(t), Io(), e !== null && De(Za);
				break;
			case 24: Ta(La);
		}
	}
	function Al(e, t) {
		try {
			var n = t.updateQueue, r = n === null ? null : n.lastEffect;
			if (r !== null) {
				var i = r.next;
				n = i;
				do {
					if ((n.tag & e) === e) {
						r = void 0;
						var a = n.create, o = n.inst;
						r = a(), o.destroy = r;
					}
					n = n.next;
				} while (n !== i);
			}
		} catch (e) {
			z(t, t.return, e);
		}
	}
	function jl(e, t, n) {
		try {
			var r = t.updateQueue, i = r === null ? null : r.lastEffect;
			if (i !== null) {
				var a = i.next;
				r = a;
				do {
					if ((r.tag & e) === e) {
						var o = r.inst, s = o.destroy;
						if (s !== void 0) {
							o.destroy = void 0, i = t;
							var c = n, l = s;
							try {
								l();
							} catch (e) {
								z(i, c, e);
							}
						}
					}
					r = r.next;
				} while (r !== a);
			}
		} catch (e) {
			z(t, t.return, e);
		}
	}
	function Ml(e) {
		var t = e.updateQueue;
		if (t !== null) {
			var n = e.stateNode;
			try {
				jo(t, n);
			} catch (t) {
				z(e, e.return, t);
			}
		}
	}
	function Nl(e, t, n) {
		n.props = Ac(e.type, e.memoizedProps), n.state = e.memoizedState;
		try {
			n.componentWillUnmount();
		} catch (n) {
			z(e, t, n);
		}
	}
	function Pl(e, t) {
		try {
			var n = e.ref;
			if (n !== null) {
				switch (e.tag) {
					case 26:
					case 27:
					case 5:
						var r = e.stateNode;
						break;
					case 30:
						var i = e.stateNode, a = Ci(e.memoizedProps, i);
						(i.ref === null || i.ref.name !== a) && (i.ref = Gp(a)), r = i.ref;
						break;
					case 7:
						if (e.stateNode === null) {
							var o = new Kp(e);
							p(e.child, !1, lm, o, void 0, void 0), e.stateNode = o;
						}
						r = e.stateNode;
						break;
					default: r = e.stateNode;
				}
				typeof n == "function" ? e.refCleanup = n(r) : n.current = r;
			}
		} catch (n) {
			z(e, t, n);
		}
	}
	function Fl(e, t) {
		var n = e.ref, r = e.refCleanup;
		if (n !== null) {
			if (typeof r == "function") try {
				r();
			} catch (n) {
				z(e, t, n);
			} finally {
				e.refCleanup = null, e = e.alternate, e != null && (e.refCleanup = null);
			}
			else if (typeof n == "function") try {
				n(null);
			} catch (n) {
				z(e, t, n);
			}
			else n.current = null;
		}
	}
	function Il(e, t) {
		if ((e.tag === 5 || e.tag === 27 || e.tag === 6) && e.alternate === null && t !== null) for (var n = 0; n < t.length; n++) dm(e.stateNode, t[n]);
	}
	function Ll(e) {
		for (var t = e.return; t !== null && (Bl(t) && dm(e.stateNode, t.stateNode), !zl(t));) t = t.return;
	}
	function Rl(e) {
		for (var t = e.return; t !== null && (Bl(t) && fm(e.stateNode, t.stateNode), !zl(t));) t = t.return;
	}
	function zl(e) {
		return e.tag === 5 || e.tag === 3 || e.tag === 27;
	}
	function Bl(e) {
		return e && e.tag === 7 && e.stateNode !== null;
	}
	function Vl(e) {
		var t = e.type, n = e.memoizedProps, r = e.stateNode;
		try {
			a: switch (t) {
				case "button":
				case "input":
				case "select":
				case "textarea":
					n.autoFocus && r.focus();
					break a;
				case "img": n.src ? r.src = n.src : n.srcSet && (r.srcset = n.srcSet);
			}
		} catch (t) {
			z(e, e.return, t);
		}
	}
	function Hl(e, t, n) {
		try {
			var r = e.stateNode;
			gp(r, e.type, n, t), r[jt] = t;
		} catch (t) {
			z(e, e.return, t);
		}
	}
	function Ul(e) {
		return e.tag === 5 || e.tag === 3 || e.tag === 26 || e.tag === 27 && Np(e.type) || e.tag === 4;
	}
	function Wl(e) {
		a: for (;;) {
			for (; e.sibling === null;) {
				if (e.return === null || Ul(e.return)) return null;
				e = e.return;
			}
			for (e.sibling.return = e.return, e = e.sibling; e.tag !== 5 && e.tag !== 6 && e.tag !== 18;) {
				if (e.tag === 27 && Np(e.type) || e.flags & 2 || e.child === null || e.tag === 4) continue a;
				e.child.return = e, e = e.child;
			}
			if (!(e.flags & 2)) return e.stateNode;
		}
	}
	function Gl(e, t, n, r) {
		var i = e.tag;
		if (i === 5 || i === 6) i = e.stateNode, t ? (n.nodeType === 9 ? n.body : n.nodeName === "HTML" ? n.ownerDocument.body : n).insertBefore(i, t) : (t = n.nodeType === 9 ? n.body : n.nodeName === "HTML" ? n.ownerDocument.body : n, t.appendChild(i), n = n._reactRootContainer, n != null || t.onclick !== null || (t.onclick = Tn)), Il(e, r), Qt = !0;
		else if (i !== 4 && (i === 27 && (Il(e, r), r = null, Np(e.type) && (n = e.stateNode, t = null)), e = e.child, e !== null)) for (Gl(e, t, n, r), e = e.sibling; e !== null;) Gl(e, t, n, r), e = e.sibling;
	}
	function Kl(e, t, n, r) {
		var i = e.tag;
		if (i === 5 || i === 6) i = e.stateNode, t ? n.insertBefore(i, t) : n.appendChild(i), Il(e, r), Qt = !0;
		else if (i !== 4 && (i === 27 && (Il(e, r), r = null, Np(e.type) && (n = e.stateNode)), e = e.child, e !== null)) for (Kl(e, t, n, r), e = e.sibling; e !== null;) Kl(e, t, n, r), e = e.sibling;
	}
	function ql(e) {
		var t = e.stateNode, n = e.memoizedProps;
		try {
			for (var r = e.type, i = t.attributes; i.length;) t.removeAttributeNode(i[0]);
			mp(t, r, n), t[At] = e, t[jt] = n;
		} catch (t) {
			z(e, e.return, t);
		}
	}
	var Jl = !1, Yl = null;
	function Xl(e) {
		(e.tag === 30 || e.subtreeFlags & 33554432) && (Jl = !0);
	}
	var Zl = null;
	function Ql() {
		var e = Zl;
		return Zl = null, e;
	}
	var $l = 0;
	function eu(e, t, n, r, i) {
		return $l = 0, tu(e.child, t, n, r, i);
	}
	function tu(e, t, n, r, i) {
		for (var a = !1; e !== null;) {
			if (e.tag === 5) {
				var o = e.stateNode;
				if (r !== null) {
					var s = zp(o);
					r.push(s), s.view && (a = !0);
				} else a || zp(o).view && (a = !0);
				Jl = !0, Ip(o, $l === 0 ? t : t + "_" + $l, n), $l++;
			} else e.tag === 22 && e.memoizedState !== null || e.tag === 30 && i || tu(e.child, t, n, r, i) && (a = !0);
			e = e.sibling;
		}
		return a;
	}
	function nu(e, t) {
		for (; e !== null;) e.tag === 5 ? Lp(e.stateNode, e.memoizedProps) : e.tag === 22 && e.memoizedState !== null || e.tag === 30 && t || nu(e.child, t), e = e.sibling;
	}
	function ru(e) {
		if (e.subtreeFlags & 18874368) for (e = e.child; e !== null;) {
			if ((e.tag !== 22 || e.memoizedState === null) && (ru(e), e.tag === 30 && e.flags & 18874368 && e.stateNode.paired)) {
				var t = e.memoizedProps;
				if (t.name == null || t.name === "auto") throw Error(i(544));
				var n = t.name;
				t = Ti(t.default, t.share), t !== "none" && (eu(e, n, t, null, !1) || nu(e.child, !1));
			}
			e = e.sibling;
		}
	}
	function iu(e, t) {
		if (e.tag === 30) {
			var n = e.stateNode, r = e.memoizedProps, i = Ci(r, n), a = Ti(r.default, n.paired ? r.share : r.enter);
			a === "none" ? ru(e) : eu(e, i, a, null, !1) ? (ru(e), n.paired || t || Gd(e, r.onEnter)) : nu(e.child, !1);
		} else if (e.subtreeFlags & 33554432) for (e = e.child; e !== null;) iu(e, t), e = e.sibling;
		else ru(e);
	}
	function au(e) {
		if (Yl !== null && Yl.size !== 0) {
			var t = Yl;
			if (e.subtreeFlags & 18874368) for (e = e.child; e !== null;) {
				if (e.tag !== 22 || e.memoizedState === null) {
					if (e.tag === 30 && e.flags & 18874368) {
						var n = e.memoizedProps, r = n.name;
						if (r != null && r !== "auto") {
							var i = t.get(r);
							if (i !== void 0) {
								var a = Ti(n.default, n.share);
								if (a !== "none" && (eu(e, r, a, null, !1) ? (a = e.stateNode, i.paired = a, a.paired = i, Gd(e, n.onShare)) : nu(e.child, !1)), t.delete(r), t.size === 0) break;
							}
						}
					}
					au(e);
				}
				e = e.sibling;
			}
		}
	}
	function ou(e) {
		if (e.tag === 30) {
			var t = e.memoizedProps, n = Ci(t, e.stateNode), r = Yl === null ? void 0 : Yl.get(n), i = Ti(t.default, r === void 0 ? t.exit : t.share);
			i !== "none" && (eu(e, n, i, null, !1) ? r === void 0 ? Gd(e, t.onExit) : (i = e.stateNode, r.paired = i, i.paired = r, Yl.delete(n), Gd(e, t.onShare)) : nu(e.child, !1)), Yl !== null && au(e);
		} else if (e.subtreeFlags & 33554432) for (e = e.child; e !== null;) ou(e), e = e.sibling;
		else Yl !== null && au(e);
	}
	function su(e) {
		for (e = e.child; e !== null;) {
			if (e.tag === 30) {
				var t = e.memoizedProps, n = Ci(t, e.stateNode);
				t = Ti(t.default, t.update), e.flags &= -5, t !== "none" && eu(e, n, t, e.memoizedState = [], !1);
			} else e.subtreeFlags & 33554432 && su(e);
			e = e.sibling;
		}
	}
	function cu(e) {
		if (e.subtreeFlags & 18874368) for (e = e.child; e !== null;) {
			if (e.tag !== 22 || e.memoizedState === null) {
				if (e.tag === 30 && e.flags & 18874368) {
					var t = e.stateNode;
					t.paired !== null && (t.paired = null, nu(e.child, !1));
				}
				cu(e);
			}
			e = e.sibling;
		}
	}
	function lu(e) {
		if (e.tag === 30) e.stateNode.paired = null, nu(e.child, !1), cu(e);
		else if (e.subtreeFlags & 33554432) for (e = e.child; e !== null;) lu(e), e = e.sibling;
		else cu(e);
	}
	function uu(e) {
		for (e = e.child; e !== null;) e.tag === 30 ? nu(e.child, !1) : e.subtreeFlags & 33554432 && uu(e), e = e.sibling;
	}
	function du(e, t, n, r, i, a, o) {
		for (var s = !1; t !== null;) {
			if (t.tag === 5) {
				var c = t.stateNode;
				if (a !== null && $l < a.length) {
					var l = a[$l], u = zp(c);
					(l.view || u.view) && (s = !0);
					var d;
					if (d = !(e.flags & 4)) {
						if (u.clip) d = !0;
						else {
							d = l.rect;
							var f = u.rect;
							d = d.y !== f.y || d.x !== f.x || d.height !== f.height || d.width !== f.width;
						}
					}
					d && (e.flags |= 4), u.abs ? u = !l.abs : (l = l.rect, u = u.rect, u = l.height !== u.height || l.width !== u.width), u && (e.flags |= 32);
				} else e.flags |= 32;
				e.flags & 4 && Ip(c, $l === 0 ? n : n + "_" + $l, i), s && e.flags & 4 || (Zl === null && (Zl = []), Zl.push(c, $l === 0 ? r : r + "_" + $l, t.memoizedProps)), $l++;
			} else (t.tag !== 22 || t.memoizedState === null) && (t.tag === 30 && o ? e.flags |= t.flags & 32 : du(e, t.child, n, r, i, a, o) && (s = !0));
			t = t.sibling;
		}
		return s;
	}
	function fu(e, t) {
		for (e = e.child; e !== null;) {
			if (e.tag === 30) {
				var n = e.memoizedProps, r = e.stateNode, i = Ci(n, r), a = Ti(n.default, n.update);
				if (t) {
					r = r.clones;
					var o = r === null ? null : r.map(Bp);
				} else o = e.memoizedState, e.memoizedState = null;
				r = e;
				var s = e.child;
				$l = 0, i = du(r, s, i, i, a, o, !1), e.flags & 4 && i && (t || Gd(e, n.onUpdate));
			} else e.subtreeFlags & 33554432 && fu(e, t);
			e = e.sibling;
		}
	}
	var pu = !1, mu = !1, hu = !1, gu = !1, _u = typeof WeakSet == "function" ? WeakSet : Set, vu = null, yu = !1, bu = !1, xu = !1, Su = !1;
	function Cu(e, t, n) {
		if (e = e.containerInfo, yp = Eh, e = $r(e), ei(e)) {
			if ("selectionStart" in e) var r = {
				start: e.selectionStart,
				end: e.selectionEnd
			};
			else a: {
				r = (r = e.ownerDocument) && r.defaultView || window;
				var i = r.getSelection && r.getSelection();
				if (i && i.rangeCount !== 0) {
					r = i.anchorNode;
					var a = i.anchorOffset, o = i.focusNode;
					i = i.focusOffset;
					try {
						r.nodeType, o.nodeType;
					} catch {
						r = null;
						break a;
					}
					var s = 0, c = -1, l = -1, u = 0, d = 0, f = e, p = null;
					b: for (;;) {
						for (var m; f !== r || a !== 0 && f.nodeType !== 3 || (c = s + a), f !== o || i !== 0 && f.nodeType !== 3 || (l = s + i), f.nodeType === 3 && (s += f.nodeValue.length), (m = f.firstChild) !== null;) p = f, f = m;
						for (;;) {
							if (f === e) break b;
							if (p === r && ++u === a && (c = s), p === o && ++d === i && (l = s), (m = f.nextSibling) !== null) break;
							f = p, p = f.parentNode;
						}
						f = m;
					}
					r = c === -1 || l === -1 ? null : {
						start: c,
						end: l
					};
				} else r = null;
			}
			r ||= {
				start: 0,
				end: 0
			};
		} else r = null;
		for (bp = {
			focusedElem: e,
			selectionRange: r
		}, Eh = !1, n = (n & 335544064) === n, vu = t, t = n ? 9270 : 1024; vu !== null;) {
			if (e = vu, n && (r = e.deletions, r !== null)) for (a = 0; a < r.length; a++) n && ou(r[a]);
			if (e.alternate === null && e.flags & 2) n && Xl(e), wu(n);
			else {
				if (e.tag === 22) {
					if (r = e.alternate, e.memoizedState !== null) {
						r !== null && r.memoizedState === null && n && ou(r), wu(n);
						continue;
					}
					if (r !== null && r.memoizedState !== null) {
						n && Xl(e), wu(n);
						continue;
					}
				}
				r = e.child, (e.subtreeFlags & t) !== 0 && r !== null ? (r.return = e, vu = r) : (n && su(e), wu(n));
			}
		}
		Yl = null;
	}
	function wu(e) {
		for (; vu !== null;) {
			var t = vu, n = e, r = t.alternate, a = t.flags;
			switch (t.tag) {
				case 0:
				case 11:
				case 15: break;
				case 1:
					if (a & 1024 && r !== null) {
						n = void 0, a = r.memoizedProps, r = r.memoizedState;
						var o = t.stateNode;
						try {
							var s = Ac(t.type, a);
							n = o.getSnapshotBeforeUpdate(s, r), o.__reactInternalSnapshotBeforeUpdate = n;
						} catch (e) {
							z(t, t.return, e);
						}
					}
					break;
				case 3:
					if (a & 1024) {
						if (r = t.stateNode.containerInfo, n = r.nodeType, n === 9) pm(r);
						else if (n === 1) switch (r.nodeName) {
							case "HEAD":
							case "HTML":
							case "BODY":
								pm(r);
								break;
							default: r.textContent = "";
						}
					}
					break;
				case 5:
				case 26:
				case 27:
				case 6:
				case 4:
				case 17: break;
				case 30:
					n && r !== null && (n = Ci(r.memoizedProps, r.stateNode), a = t.memoizedProps, a = Ti(a.default, a.update), a !== "none" && eu(r, n, a, r.memoizedState = [], !0));
					break;
				default: if (a & 1024) throw Error(i(163));
			}
			if (r = t.sibling, r !== null) {
				r.return = t.return, vu = r;
				break;
			}
			vu = t.return;
		}
	}
	function Tu(e, t, n) {
		var r = n.flags;
		switch (n.tag) {
			case 0:
			case 11:
			case 15:
				Gu(e, n), r & 4 && Al(5, n);
				break;
			case 1:
				if (Gu(e, n), r & 4) {
					if (e = n.stateNode, t === null) try {
						e.componentDidMount();
					} catch (e) {
						z(n, n.return, e);
					}
					else {
						var i = Ac(n.type, t.memoizedProps);
						t = t.memoizedState;
						try {
							e.componentDidUpdate(i, t, e.__reactInternalSnapshotBeforeUpdate);
						} catch (e) {
							z(n, n.return, e);
						}
					}
				}
				r & 64 && Ml(n), r & 512 && Pl(n, n.return);
				break;
			case 3:
				if (Gu(e, n), r & 64 && (e = n.updateQueue, e !== null)) {
					if (t = null, n.child !== null) switch (n.child.tag) {
						case 27:
						case 5:
							t = n.child.stateNode;
							break;
						case 1: t = n.child.stateNode;
					}
					try {
						jo(e, t);
					} catch (e) {
						z(n, n.return, e);
					}
				}
				break;
			case 27: t === null && r & 4 && ql(n);
			case 26:
			case 5:
				Gu(e, n), t === null && r & 4 && Vl(n), r & 512 && Pl(n, n.return);
				break;
			case 12:
				Gu(e, n);
				break;
			case 31:
				Gu(e, n), r & 4 && Pu(e, n);
				break;
			case 13:
				Gu(e, n), r & 4 && Fu(e, n), r & 64 && (e = n.memoizedState, e !== null && (e = e.dehydrated, e !== null && (n = Of.bind(null, n), ym(e, n))));
				break;
			case 22:
				if (r = n.memoizedState !== null || pu, !r) {
					var a = t !== null && t.memoizedState !== null || mu;
					t = pu, i = mu, pu = r, (mu = a) && !i ? (r = 2, n.subtreeFlags & 8772 && (r |= 1), qu(e, n, r)) : Gu(e, n), pu = t, mu = i;
				}
				break;
			case 30:
				Gu(e, n), r & 512 && Pl(n, n.return);
				break;
			case 7: r & 512 && Pl(n, n.return);
			default: Gu(e, n);
		}
	}
	function Eu(e, t) {
		for (e = e.child; e !== null;) Du(e, t), e = e.sibling;
	}
	function Du(e, t) {
		switch (e.tag) {
			case 5:
			case 26:
				try {
					var n = e.stateNode;
					if (t) {
						var r = n.style;
						typeof r.setProperty == "function" ? r.setProperty("display", "none", "important") : r.display = "none";
					} else {
						var i = e.stateNode, a = e.memoizedProps.style, o = a != null && a.hasOwnProperty("display") ? a.display : null;
						i.style.display = o == null || typeof o == "boolean" ? "" : ("" + o).trim();
					}
				} catch (t) {
					z(e, e.return, t);
				}
				Ou(e, t);
				break;
			case 6:
				try {
					e.stateNode.nodeValue = t ? "" : e.memoizedProps, Qt = !0;
				} catch (t) {
					z(e, e.return, t);
				}
				break;
			case 18:
				try {
					var s = e.stateNode;
					t ? Fp(s, !0) : Fp(e.stateNode, !1);
				} catch (t) {
					z(e, e.return, t);
				}
				break;
			case 22:
			case 23:
				e.memoizedState === null && Eu(e, t);
				break;
			default: Eu(e, t);
		}
	}
	function Ou(e, t) {
		if (e.subtreeFlags & 67108864) for (e = e.child; e !== null;) {
			a: {
				var n = e, r = t;
				switch (n.tag) {
					case 4:
						Du(n, r);
						break a;
					case 22:
						n.memoizedState === null && Ou(n, r);
						break a;
					default: Ou(n, r);
				}
			}
			e = e.sibling;
		}
	}
	function ku(e) {
		var t = e.alternate;
		t !== null && (e.alternate = null, ku(t)), e.child = null, e.deletions = null, e.sibling = null, e.tag === 5 && (t = e.stateNode, t !== null && zt(t)), e.stateNode = null, e.return = null, e.dependencies = null, e.memoizedProps = null, e.memoizedState = null, e.pendingProps = null, e.stateNode = null, e.updateQueue = null;
	}
	var Au = null, ju = !1;
	function Mu(e, t, n) {
		for (n = n.child; n !== null;) Nu(e, t, n), n = n.sibling;
	}
	function Nu(e, t, n) {
		if (at && typeof at.onCommitFiberUnmount == "function") try {
			at.onCommitFiberUnmount(it, n);
		} catch {}
		switch (n.tag) {
			case 26:
				mu || Fl(n, t), Mu(e, t, n), n.memoizedState ? n.memoizedState.count-- : n.stateNode && !mu && (n = n.stateNode, n.parentNode.removeChild(n));
				break;
			case 27:
				mu || Fl(n, t), Rl(n);
				var r = Au, i = ju;
				Np(n.type) && (Au = n.stateNode, ju = !1), Mu(e, t, n), Dm(n.stateNode, n.type, n.memoizedProps), Au = r, ju = i;
				break;
			case 5: mu || Fl(n, t), Rl(n);
			case 6:
				if (n.tag === 6 && Rl(n), r = Au, i = ju, Au = null, Mu(e, t, n), Au = r, ju = i, Au !== null) {
					if (ju) try {
						(Au.nodeType === 9 ? Au.body : Au.nodeName === "HTML" ? Au.ownerDocument.body : Au).removeChild(n.stateNode), Qt = !0;
					} catch (e) {
						z(n, t, e);
					}
					else try {
						Au.removeChild(n.stateNode), Qt = !0;
					} catch (e) {
						z(n, t, e);
					}
				}
				break;
			case 18:
				Au !== null && (ju ? (e = Au, Pp(e.nodeType === 9 ? e.body : e.nodeName === "HTML" ? e.ownerDocument.body : e, n.stateNode), Qh(e)) : Pp(Au, n.stateNode));
				break;
			case 4:
				r = Au, i = ju, Au = n.stateNode.containerInfo, ju = !0, Mu(e, t, n), Au = r, ju = i;
				break;
			case 0:
			case 11:
			case 14:
			case 15:
				jl(2, n, t), mu || jl(4, n, t), Mu(e, t, n);
				break;
			case 1:
				mu || (Fl(n, t), r = n.stateNode, typeof r.componentWillUnmount == "function" && Nl(n, t, r)), Mu(e, t, n);
				break;
			case 21:
				Mu(e, t, n);
				break;
			case 22:
				mu = (r = mu) || n.memoizedState !== null, Mu(e, t, n), mu = r;
				break;
			case 30:
				Fl(n, t), Mu(e, t, n);
				break;
			case 7:
				mu || Fl(n, t), Mu(e, t, n);
				break;
			default: Mu(e, t, n);
		}
	}
	function Pu(e, t) {
		if (t.memoizedState === null && (e = t.alternate, e !== null && (e = e.memoizedState, e !== null))) {
			e = e.dehydrated;
			try {
				Qh(e);
			} catch (e) {
				z(t, t.return, e);
			}
		}
	}
	function Fu(e, t) {
		if (t.memoizedState === null && (e = t.alternate, e !== null && (e = e.memoizedState, e !== null && (e = e.dehydrated, e !== null)))) try {
			Qh(e);
		} catch (e) {
			z(t, t.return, e);
		}
	}
	function Iu(e) {
		switch (e.tag) {
			case 31:
			case 13:
			case 19:
				var t = e.stateNode;
				return t === null && (t = e.stateNode = new _u()), t;
			case 22: return e = e.stateNode, t = e._retryCache, t === null && (t = e._retryCache = new _u()), t;
			default: throw Error(i(435, e.tag));
		}
	}
	function Lu(e, t) {
		var n = Iu(e);
		t.forEach(function(t) {
			if (!n.has(t)) {
				n.add(t);
				var r = kf.bind(null, e, t);
				t.then(r, r);
			}
		});
	}
	function Ru(e, t, n) {
		var r = t.deletions;
		if (r !== null) for (var a = 0; a < r.length; a++) {
			var o = r[a], s = e, c = t, l = c;
			a: for (; l !== null;) {
				switch (l.tag) {
					case 27:
						if (Np(l.type)) {
							Au = l.stateNode, ju = !1;
							break a;
						}
						break;
					case 5:
						Au = l.stateNode, ju = !1;
						break a;
					case 3:
					case 4:
						Au = l.stateNode.containerInfo, ju = !0;
						break a;
				}
				l = l.return;
			}
			if (Au === null) throw Error(i(160));
			Nu(s, c, o), Au = null, ju = !1, s = o.alternate, s !== null && (s.return = null), o.return = null;
		}
		if (t.subtreeFlags & 13886) for (t = t.child; t !== null;) Bu(t, e, n), t = t.sibling;
	}
	var zu = null;
	function Bu(e, t, n) {
		var r = e.alternate, a = e.flags;
		switch (e.tag) {
			case 0:
			case 11:
			case 14:
			case 15:
				if (a & 4 && (r = e.updateQueue, r = r === null ? null : r.events, r !== null)) for (var o = 0; o < r.length; o++) {
					var s = r[o];
					s.ref.impl = s.nextImpl;
				}
				Ru(t, e, n), Vu(e), a & 4 && (jl(3, e, e.return), Al(3, e), jl(5, e, e.return));
				break;
			case 1:
				Ru(t, e, n), Vu(e), a & 512 && (mu || r === null || Fl(r, r.return)), a & 64 && pu && (e = e.updateQueue, e !== null && (t = e.callbacks, t !== null && (n = e.shared.hiddenCallbacks, e.shared.hiddenCallbacks = n === null ? t : n.concat(t))));
				break;
			case 26:
				if (o = zu, Ru(t, e, n), Vu(e), a & 512 && (mu || r === null || Fl(r, r.return)), a & 4) {
					if (a = r === null ? null : r.memoizedState, n = e.memoizedState, r === null) {
						if (n === null) {
							if (e.stateNode === null) {
								if (pu) e.stateNode = wp(e.type, e.memoizedProps, t.containerInfo, e);
								else {
									a: {
										t = e.type, n = e.memoizedProps, a = o.ownerDocument || o;
										b: switch (t) {
											case "title":
												r = a.getElementsByTagName("title")[0], (!r || r[Lt] || r[At] || r.namespaceURI === "http://www.w3.org/2000/svg" || r.hasAttribute("itemprop")) && (r = a.createElement(t), a.head.insertBefore(r, a.querySelector("head > title"))), mp(r, t, n), r[At] = e, M(r), t = r;
												break a;
											case "link":
												if (o = th("link", "href", a).get(t + (n.href || ""))) {
													for (s = 0; s < o.length; s++) if (r = o[s], r.getAttribute("href") === (n.href == null || n.href === "" ? null : n.href) && r.getAttribute("rel") === (n.rel == null ? null : n.rel) && r.getAttribute("title") === (n.title == null ? null : n.title) && r.getAttribute("crossorigin") === (n.crossOrigin == null ? null : n.crossOrigin)) {
														o.splice(s, 1);
														break b;
													}
												}
												r = a.createElement(t), mp(r, t, n), a.head.appendChild(r);
												break;
											case "meta":
												if (o = th("meta", "content", a).get(t + (n.content || ""))) {
													for (s = 0; s < o.length; s++) if (r = o[s], r.getAttribute("content") === (n.content == null ? null : "" + n.content) && r.getAttribute("name") === (n.name == null ? null : n.name) && r.getAttribute("property") === (n.property == null ? null : n.property) && r.getAttribute("http-equiv") === (n.httpEquiv == null ? null : n.httpEquiv) && r.getAttribute("charset") === (n.charSet == null ? null : n.charSet)) {
														o.splice(s, 1);
														break b;
													}
												}
												r = a.createElement(t), mp(r, t, n), a.head.appendChild(r);
												break;
											default: throw Error(i(468, t));
										}
										r[At] = e, M(r), t = r;
									}
									e.stateNode = t;
								}
							} else pu || nh(o, e.type, e.stateNode);
						} else e.stateNode = Xm(o, n, e.memoizedProps);
					} else a === n ? n === null && e.stateNode !== null && Hl(e, e.memoizedProps, r.memoizedProps) : (a === null ? (t = r.stateNode, t === null || mu || t.parentNode.removeChild(t)) : a.count--, n === null ? pu || nh(o, e.type, e.stateNode) : Xm(o, n, e.memoizedProps));
				}
				break;
			case 27:
				Ru(t, e, n), Vu(e), a & 512 && (mu || r === null || Fl(r, r.return)), r !== null && a & 4 && Hl(e, e.memoizedProps, r.memoizedProps);
				break;
			case 5:
				if (o = hu, hu = !1, Ru(t, e, n), hu = o, Vu(e), a & 512 && (mu || r === null || Fl(r, r.return)), e.flags & 32) {
					t = e.stateNode;
					try {
						_n(t, ""), Qt = !0;
					} catch (t) {
						z(e, e.return, t);
					}
				}
				a & 4 && e.stateNode != null && (t = e.memoizedProps, Hl(e, t, r === null ? t : r.memoizedProps)), a & 1024 && (gu = !0);
				break;
			case 6:
				if (Ru(t, e, n), Vu(e), a & 4) {
					if (e.stateNode === null) throw Error(i(162));
					t = e.memoizedProps, n = e.stateNode;
					try {
						n.nodeValue = t, Qt = !0;
					} catch (t) {
						z(e, e.return, t);
					}
				}
				break;
			case 3:
				if (Qt = !1, eh = null, o = zu, zu = Am(t.containerInfo), Ru(t, e, n), zu = o, Vu(e), a & 4 && r !== null && r.memoizedState.isDehydrated) try {
					Qh(t.containerInfo);
				} catch (t) {
					z(e, e.return, t);
				}
				gu && (gu = !1, Hu(e)), Qt = !1;
				break;
			case 4:
				a = hu, hu = pu, r = $t(), o = zu, zu = Am(e.stateNode.containerInfo), Ru(t, e, n), Vu(e), zu = o, Qt && bu && (xu = !0), Qt = r, hu = a;
				break;
			case 12:
				Ru(t, e, n), Vu(e);
				break;
			case 31:
				Ru(t, e, n), Vu(e), a & 4 && (t = e.updateQueue, t !== null && (e.updateQueue = null, Lu(e, t)));
				break;
			case 13:
				Ru(t, e, n), Vu(e), e.child.flags & 8192 && e.memoizedState !== null != (r !== null && r.memoizedState !== null) && (Ed = Ye()), a & 4 && (t = e.updateQueue, t !== null && (e.updateQueue = null, Lu(e, t)));
				break;
			case 22:
				o = e.memoizedState !== null, s = r !== null && r.memoizedState !== null;
				var c = pu, l = mu, u = hu;
				pu = c || o, hu = u || o, mu = l || s, Ru(t, e, n), mu = l, hu = u, pu = c, Vu(e), a & 8192 && (t = e.stateNode, t._visibility = o ? t._visibility & -2 : t._visibility | 1, !o || r === null || s || pu || mu || (t = s || mu, n = pu, r = mu, pu = o || pu, mu = t, Ku(e, 2), pu = n, mu = r), !o && hu || Eu(e, o)), a & 4 && (t = e.updateQueue, t !== null && (n = t.retryQueue, n !== null && (t.retryQueue = null, Lu(e, n))));
				break;
			case 19:
				Ru(t, e, n), Vu(e), a & 4 && (t = e.updateQueue, t !== null && (e.updateQueue = null, Lu(e, t)));
				break;
			case 30:
				a & 512 && (mu || r === null || Fl(r, r.return)), a = $t(), o = bu, s = (n & 335544064) === n, c = e.memoizedProps, bu = s && Ti(c.default, c.update) !== "none", Ru(t, e, n), Vu(e), s && r !== null && Qt && (e.flags |= 4), bu = o, Qt = a;
				break;
			case 21: break;
			case 7: a & 512 && (mu || r === null || Fl(r, r.return)), r && r.stateNode !== null && (r.stateNode._fragmentFiber = e);
			default: Ru(t, e, n), Vu(e);
		}
	}
	function Vu(e) {
		var t = e.flags;
		if (t & 2) {
			try {
				for (var n, r = e.return; r !== null;) {
					if (Ul(r)) {
						n = r;
						break;
					}
					r = r.return;
				}
				r = null;
				for (var a = e.return; a !== null;) {
					if (Bl(a)) {
						var o = a.stateNode;
						r === null ? r = [o] : r.push(o);
					}
					if (zl(a)) break;
					a = a.return;
				}
				var s = r;
				if (n == null) throw Error(i(160));
				switch (n.tag) {
					case 27:
						var c = n.stateNode;
						Kl(e, Wl(e), c, s);
						break;
					case 5:
						var l = n.stateNode;
						n.flags & 32 && (_n(l, ""), n.flags &= -33), Kl(e, Wl(e), l, s);
						break;
					case 3:
					case 4:
						var u = n.stateNode.containerInfo;
						Gl(e, Wl(e), u, s);
						break;
					default: throw Error(i(161));
				}
			} catch (t) {
				z(e, e.return, t);
			}
			e.flags &= -3;
		}
		t & 4096 && (e.flags &= -4097);
	}
	function Hu(e) {
		if (e.subtreeFlags & 1024) for (e = e.child; e !== null;) {
			var t = e;
			Hu(t), t.tag === 5 && t.flags & 1024 && (t = t.stateNode, Eh = !0, t.reset(), Eh = !1), e = e.sibling;
		}
	}
	function Uu(e, t) {
		if (t.subtreeFlags & 9270) for (t = t.child; t !== null;) Wu(t, e), t = t.sibling;
		else fu(t, !1);
	}
	function Wu(e, t) {
		var n = e.alternate;
		if (n === null) iu(e, !1);
		else switch (e.tag) {
			case 3:
				if (Su = yu = !1, Ql(), Uu(t, e), !yu && !xu) {
					if (e = Zl, e !== null) for (var r = 0; r < e.length; r += 3) {
						n = e[r];
						var i = e[r + 1];
						Lp(n, e[r + 2]), n = n.ownerDocument.documentElement, n !== null && n.animate({
							opacity: [0, 0],
							pointerEvents: ["none", "none"]
						}, {
							duration: 0,
							fill: "forwards",
							pseudoElement: "::view-transition-group(" + i + ")"
						});
					}
					e = t.containerInfo, e = e.nodeType === 9 ? e.documentElement : e.ownerDocument.documentElement, e !== null && e.style.viewTransitionName === "" && (e.style.viewTransitionName = "none", e.animate({
						opacity: [0, 0],
						pointerEvents: ["none", "none"]
					}, {
						duration: 0,
						fill: "forwards",
						pseudoElement: "::view-transition-group(root)"
					}), e.animate({
						width: [0, 0],
						height: [0, 0]
					}, {
						duration: 0,
						fill: "forwards",
						pseudoElement: "::view-transition"
					})), Su = !0;
				}
				Zl = null;
				break;
			case 5:
				Uu(t, e);
				break;
			case 4:
				r = yu, yu = !1, Uu(t, e), yu && (xu = !0), yu = r;
				break;
			case 22:
				e.memoizedState === null && (n.memoizedState === null ? Uu(t, e) : iu(e, !1));
				break;
			case 30:
				r = yu, i = Ql(), yu = !1, Uu(t, e), yu && (e.flags |= 4);
				var a = e.memoizedProps, o = e.stateNode;
				t = Ci(a, o), o = Ci(n.memoizedProps, o);
				var s = Ti(a.default, a.update);
				s === "none" ? t = !1 : (a = n.memoizedState, n.memoizedState = null, n = e.child, $l = 0, t = du(e, n, t, o, s, a, !0), $l !== (a === null ? 0 : a.length) && (e.flags |= 32)), e.flags & 4 && t ? (Gd(e, e.memoizedProps.onUpdate), Zl = i) : i !== null && (i.push.apply(i, Zl), Zl = i), yu = e.flags & 32 ? !0 : r;
				break;
			default: Uu(t, e);
		}
	}
	function Gu(e, t) {
		if (t.subtreeFlags & 8772) for (t = t.child; t !== null;) Tu(e, t.alternate, t), t = t.sibling;
	}
	function Ku(e, t) {
		for (e = e.child; e !== null;) {
			var n = e, r = t;
			switch (n.tag) {
				case 0:
				case 11:
				case 14:
				case 15:
					jl(4, n, n.return), Ku(n, r);
					break;
				case 1:
					Fl(n, n.return);
					var i = n.stateNode;
					typeof i.componentWillUnmount == "function" && Nl(n, n.return, i), Ku(n, r);
					break;
				case 27: r & 2 && Dm(n.stateNode, n.type, n.memoizedProps);
				case 5:
					Fl(n, n.return), n.tag !== 5 && n.tag !== 27 || Rl(n), Ku(n, r);
					break;
				case 6:
					Rl(n);
					break;
				case 26:
					Fl(n, n.return), i = n.stateNode, n.memoizedState !== null || i === null || mu || i.parentNode.removeChild(i), Ku(n, r);
					break;
				case 22:
					n.memoizedState === null && Ku(n, r);
					break;
				case 30:
					Fl(n, n.return), Ku(n, r);
					break;
				case 7: Fl(n, n.return);
				default: Ku(n, r);
			}
			e = e.sibling;
		}
	}
	function qu(e, t, n) {
		for (n = t.subtreeFlags & 8772 ? n : n & -2, t = t.child; t !== null;) {
			var r = t.alternate, i = e, a = t, o = a.flags, s = !!(n & 1);
			switch (a.tag) {
				case 0:
				case 11:
				case 15:
					qu(i, a, n), Al(4, a);
					break;
				case 1:
					if (qu(i, a, n), r = a, i = r.stateNode, typeof i.componentDidMount == "function") try {
						i.componentDidMount();
					} catch (e) {
						z(r, r.return, e);
					}
					if (r = a, i = r.updateQueue, i !== null) {
						var c = r.stateNode;
						try {
							var l = i.shared.hiddenCallbacks;
							if (l !== null) for (i.shared.hiddenCallbacks = null, i = 0; i < l.length; i++) Ao(l[i], c);
						} catch (e) {
							z(r, r.return, e);
						}
					}
					s && o & 64 && Ml(a), Pl(a, a.return);
					break;
				case 27: n & 2 && ql(a);
				case 5:
					a.tag !== 5 && a.tag !== 27 || Ll(a), qu(i, a, n), s && r === null && o & 4 && Vl(a), Pl(a, a.return);
					break;
				case 6:
					Ll(a);
					break;
				case 26:
					c = a.stateNode, a.memoizedState !== null || c === null || pu || nh(Am(c.ownerDocument), a.type, c), qu(i, a, n), s && r === null && o & 4 && Vl(a), Pl(a, a.return);
					break;
				case 12:
					qu(i, a, n);
					break;
				case 31:
					qu(i, a, n), s && o & 4 && Pu(i, a);
					break;
				case 13:
					qu(i, a, n), s && o & 4 && Fu(i, a);
					break;
				case 22:
					a.memoizedState === null && qu(i, a, n), Pl(a, a.return);
					break;
				case 30:
					qu(i, a, n), Pl(a, a.return);
					break;
				case 7: Pl(a, a.return);
				default: qu(i, a, n);
			}
			t = t.sibling;
		}
	}
	function Ju(e, t) {
		var n = null;
		e !== null && e.memoizedState !== null && e.memoizedState.cachePool !== null && (n = e.memoizedState.cachePool.pool), e = null, t.memoizedState !== null && t.memoizedState.cachePool !== null && (e = t.memoizedState.cachePool.pool), e !== n && (e != null && e.refCount++, n != null && za(n));
	}
	function Yu(e, t) {
		e = null, t.alternate !== null && (e = t.alternate.memoizedState.cache), t = t.memoizedState.cache, t !== e && (t.refCount++, e != null && za(e));
	}
	function Xu(e, t, n, r) {
		var i = (n & 335544064) === n;
		if (t.subtreeFlags & (i ? 10262 : 10256)) for (t = t.child; t !== null;) Zu(e, t, n, r), t = t.sibling;
		else i && uu(t);
	}
	function Zu(e, t, n, r) {
		var i = (n & 335544064) === n;
		i && t.alternate === null && t.return !== null && t.return.alternate !== null && lu(t);
		var a = t.flags;
		switch (t.tag) {
			case 0:
			case 11:
			case 15:
				Xu(e, t, n, r), a & 2048 && Al(9, t);
				break;
			case 1:
				Xu(e, t, n, r);
				break;
			case 3:
				Xu(e, t, n, r), i && Su && (e = e.containerInfo, e = e.nodeType === 9 ? e.body : e.nodeName === "HTML" ? e.ownerDocument.body : e, e.style.viewTransitionName === "root" && (e.style.viewTransitionName = ""), e = e.ownerDocument.documentElement, e !== null && e.style.viewTransitionName === "none" && (e.style.viewTransitionName = "")), a & 2048 && (a = null, t.alternate !== null && (a = t.alternate.memoizedState.cache), t = t.memoizedState.cache, t !== a && (t.refCount++, a != null && za(a)));
				break;
			case 12:
				if (a & 2048) {
					Xu(e, t, n, r), a = t.stateNode;
					try {
						var o = t.memoizedProps, s = o.id, c = o.onPostCommit;
						typeof c == "function" && c(s, t.alternate === null ? "mount" : "update", a.passiveEffectDuration, -0);
					} catch (e) {
						z(t, t.return, e);
					}
				} else Xu(e, t, n, r);
				break;
			case 31:
				Xu(e, t, n, r);
				break;
			case 13:
				Xu(e, t, n, r);
				break;
			case 23: break;
			case 22:
				o = t.stateNode, s = t.alternate, t.memoizedState === null ? (i && s !== null && s.memoizedState !== null && lu(t), o._visibility & 2 ? Xu(e, t, n, r) : (o._visibility |= 2, Qu(e, t, n, r, !!(t.subtreeFlags & 10256) || !1))) : (i && s !== null && s.memoizedState === null && lu(s), o._visibility & 2 ? Xu(e, t, n, r) : $u(e, t)), a & 2048 && Ju(s, t);
				break;
			case 24:
				Xu(e, t, n, r), a & 2048 && Yu(t.alternate, t);
				break;
			case 30:
				i && (a = t.alternate, a !== null && (nu(a.child, !0), nu(t.child, !0))), Xu(e, t, n, r);
				break;
			default: Xu(e, t, n, r);
		}
	}
	function Qu(e, t, n, r, i) {
		for (i &&= !!(t.subtreeFlags & 10256) || !1, t = t.child; t !== null;) {
			var a = e, o = t, s = n, c = r, l = o.flags;
			switch (o.tag) {
				case 0:
				case 11:
				case 15:
					Qu(a, o, s, c, i), Al(8, o);
					break;
				case 23: break;
				case 22:
					var u = o.stateNode;
					o.memoizedState === null ? (u._visibility |= 2, Qu(a, o, s, c, i)) : u._visibility & 2 ? Qu(a, o, s, c, i) : $u(a, o), i && l & 2048 && Ju(o.alternate, o);
					break;
				case 24:
					Qu(a, o, s, c, i), i && l & 2048 && Yu(o.alternate, o);
					break;
				default: Qu(a, o, s, c, i);
			}
			t = t.sibling;
		}
	}
	function $u(e, t) {
		if (t.subtreeFlags & 10256) for (t = t.child; t !== null;) {
			var n = e, r = t, i = r.flags;
			switch (r.tag) {
				case 22:
					$u(n, r), i & 2048 && Ju(r.alternate, r);
					break;
				case 24:
					$u(n, r), i & 2048 && Yu(r.alternate, r);
					break;
				default: $u(n, r);
			}
			t = t.sibling;
		}
	}
	var ed = 8192;
	function td(e, t, n) {
		if (e.subtreeFlags & ed) for (e = e.child; e !== null;) nd(e, t, n), e = e.sibling;
	}
	function nd(e, t, n) {
		switch (e.tag) {
			case 26:
				td(e, t, n), e.flags & ed && (e.memoizedState === null ? (e = e.stateNode, (t & 335544128) === t && sh(n, e)) : ch(n, zu, e.memoizedState, e.memoizedProps));
				break;
			case 5:
				td(e, t, n), e.flags & ed && (e = e.stateNode, (t & 335544128) === t && sh(n, e));
				break;
			case 3:
			case 4:
				var r = zu;
				zu = Am(e.stateNode.containerInfo), td(e, t, n), zu = r;
				break;
			case 22:
				e.memoizedState === null && (r = e.alternate, r !== null && r.memoizedState !== null ? (r = ed, ed = 16777216, td(e, t, n), ed = r) : td(e, t, n));
				break;
			case 30:
				if ((e.flags & ed) !== 0 && (r = e.memoizedProps.name, r != null && r !== "auto")) {
					var i = e.stateNode;
					i.paired = null, Yl === null && (Yl = /* @__PURE__ */ new Map()), Yl.set(r, i);
				}
				td(e, t, n);
				break;
			default: td(e, t, n);
		}
	}
	function rd(e) {
		var t = e.alternate;
		if (t !== null && (e = t.child, e !== null)) {
			t.child = null;
			do
				t = e.sibling, e.sibling = null, e = t;
			while (e !== null);
		}
	}
	function id(e) {
		var t = e.deletions;
		if (e.flags & 16) {
			if (t !== null) for (var n = 0; n < t.length; n++) {
				var r = t[n];
				vu = r, sd(r, e);
			}
			rd(e);
		}
		if (e.subtreeFlags & 10256) for (e = e.child; e !== null;) ad(e), e = e.sibling;
	}
	function ad(e) {
		switch (e.tag) {
			case 0:
			case 11:
			case 15:
				id(e), e.flags & 2048 && jl(9, e, e.return);
				break;
			case 3:
				id(e);
				break;
			case 12:
				id(e);
				break;
			case 22:
				var t = e.stateNode;
				e.memoizedState !== null && t._visibility & 2 && (e.return === null || e.return.tag !== 13) ? (t._visibility &= -3, od(e)) : id(e);
				break;
			default: id(e);
		}
	}
	function od(e) {
		var t = e.deletions;
		if (e.flags & 16) {
			if (t !== null) for (var n = 0; n < t.length; n++) {
				var r = t[n];
				vu = r, sd(r, e);
			}
			rd(e);
		}
		for (e = e.child; e !== null;) {
			switch (t = e, t.tag) {
				case 0:
				case 11:
				case 15:
					jl(8, t, t.return), od(t);
					break;
				case 22:
					n = t.stateNode, n._visibility & 2 && (n._visibility &= -3, od(t));
					break;
				default: od(t);
			}
			e = e.sibling;
		}
	}
	function sd(e, t) {
		for (; vu !== null;) {
			var n = vu;
			switch (n.tag) {
				case 0:
				case 11:
				case 15:
					jl(8, n, t);
					break;
				case 23:
				case 22:
					if (n.memoizedState !== null && n.memoizedState.cachePool !== null) {
						var r = n.memoizedState.cachePool.pool;
						r != null && r.refCount++;
					}
					break;
				case 24: za(n.memoizedState.cache);
			}
			if (r = n.child, r !== null) r.return = n, vu = r;
			else a: for (n = e; vu !== null;) {
				r = vu;
				var i = r.sibling, a = r.return;
				if (ku(r), r === n) {
					vu = null;
					break a;
				}
				if (i !== null) {
					i.return = a, vu = i;
					break a;
				}
				vu = a;
			}
		}
	}
	var cd = {
		getCacheForType: function(e) {
			var t = ja(La), n = t.data.get(e);
			return n === void 0 && (n = e(), t.data.set(e, n)), n;
		},
		cacheSignal: function() {
			return ja(La).controller.signal;
		}
	}, ld = typeof WeakMap == "function" ? WeakMap : Map, ud = 0, dd = null, I = null, L = 0, R = 0, fd = null, pd = !1, md = !1, hd = !1, gd = 0, _d = 0, vd = 0, yd = 0, bd = 0, xd = 0, Sd = 0, Cd = null, wd = null, Td = !1, Ed = 0, Dd = 0, Od = Infinity, kd = null, Ad = null, jd = 0, Md = null, Nd = null, Pd = 0, Fd = 0, Id = null, Ld = null, Rd = null, zd = null, Bd = null, Vd = 0, Hd = null;
	function Ud() {
		return ud & 2 && L !== 0 ? L & -L : k.T === null ? Dt() : Gf();
	}
	function Wd() {
		if (xd === 0) {
			if (!(L & 536870912) || P) {
				var e = ft;
				ft <<= 1, !(ft & 3932160) && (ft = 262144), xd = e;
			} else xd = 536870912;
		}
		return e = Lo.current, e !== null && (e.flags |= 32), xd;
	}
	function Gd(e, t) {
		if (t != null) {
			var n = e.stateNode, r = n.ref;
			r === null && (r = n.ref = Gp(Ci(e.memoizedProps, n))), zd === null && (zd = []), zd.push(t.bind(null, r));
		}
	}
	function Kd(e, t, n) {
		(e === dd && (R === 2 || R === 9) || e.cancelPendingCommit !== null) && ($d(e, 0), Xd(e, L, xd, !1)), xt(e, n), ud & 2 && e === dd || (e === dd && (!(ud & 2) && (yd |= n), _d === 4 && Xd(e, L, xd, !1)), Lf(e));
	}
	function qd(e, t, n) {
		if (ud & 6) throw Error(i(327));
		var r = !n && !(t & 127) && (t & e.expiredLanes) === 0 || gt(e, t), a = r ? cf(e, t) : of(e, t, !0), o = r;
		do {
			if (a === 0) {
				md && !r && Xd(e, t, 0, !1);
				break;
			}
			if (n = e.current.alternate, o && !Yd(n)) a = of(e, t, !1), o = !1;
			else {
				if (a === 2) {
					if (o = t, e.errorRecoveryDisabledLanes & o) var s = 0;
					else s = e.pendingLanes & -536870913, s = s === 0 ? s & 536870912 ? 536870912 : 0 : s;
					if (s !== 0) {
						t = s;
						a: {
							var c = e;
							a = Cd;
							var l = c.current.memoizedState.isDehydrated;
							if (l && ($d(c, s).flags |= 256), s = of(c, s, !1), s !== 2 && s !== 6) {
								if (hd && !l) {
									c.errorRecoveryDisabledLanes |= o, yd |= o, a = 4;
									break a;
								}
								o = wd, wd = a, o !== null && (wd === null ? wd = o : wd.push.apply(wd, o));
							}
							a = s;
						}
						if (o = !1, a !== 2) continue;
					}
				}
				if (a === 1) {
					$d(e, 0), Xd(e, t, 0, !0);
					break;
				}
				a: {
					switch (r = e, o = a, o) {
						case 0:
						case 1: throw Error(i(345));
						case 4: if ((t & 4194048) !== t && (t & 62914560) !== t) break;
						case 6:
							Xd(r, t, xd, !pd);
							break a;
						case 2:
							wd = null;
							break;
						case 3:
						case 5: break;
						default: throw Error(i(329));
					}
					if ((t & 62914560) === t && (a = Ed + 300 - Ye(), 10 < a)) {
						if (Xd(r, t, xd, !pd), ht(r, 0, !0) !== 0) break a;
						Pd = t, r.timeoutHandle = Op(Jd.bind(null, r, n, wd, kd, Td, t, xd, yd, Sd, pd, o, "Throttled", -0, 0), a);
						break a;
					}
					Jd(r, n, wd, kd, Td, t, xd, yd, Sd, pd, o, null, -0, 0);
				}
				break;
			}
		} while (1);
		Lf(e);
	}
	function Jd(e, t, n, r, i, a, o, s, c, l, u, d, f, p) {
		e.timeoutHandle = -1;
		var m = t.subtreeFlags, h = (a & 335544064) === a;
		d = null, (h || m & 8192 || (m & 16785408) == 16785408) && (d = {
			stylesheets: null,
			count: 0,
			imgCount: 0,
			imgBytes: 0,
			suspenseyImages: [],
			waitingForImages: !0,
			waitingForViewTransition: !1,
			unsuspend: Tn
		}, Yl = null, nd(t, a, d), h && (m = d, h = e.containerInfo, h = (h.nodeType === 9 ? h : h.ownerDocument).__reactViewTransition, h != null && (m.count++, m.waitingForViewTransition = !0, m = fh.bind(m), h.finished.then(m, m))), m = (a & 62914560) === a ? Ed - Ye() : (a & 4194048) === a ? Dd - Ye() : 0, m = uh(d, m), m !== null) ? (Pd = a, e.cancelPendingCommit = m(hf.bind(null, e, t, a, n, r, i, o, s, c, l, u, d, null, f, p)), Xd(e, a, o, !l)) : hf(e, t, a, n, r, i, o, s, c, l, u, d);
	}
	function Yd(e) {
		for (var t = e;;) {
			var n = t.tag;
			if ((n === 0 || n === 11 || n === 15) && t.flags & 16384 && (n = t.updateQueue, n !== null && (n = n.stores, n !== null))) for (var r = 0; r < n.length; r++) {
				var i = n[r], a = i.getSnapshot;
				i = i.value;
				try {
					if (!qr(a(), i)) return !1;
				} catch {
					return !1;
				}
			}
			if (n = t.child, t.subtreeFlags & 16384 && n !== null) n.return = t, t = n;
			else {
				if (t === e) break;
				for (; t.sibling === null;) {
					if (t.return === null || t.return === e) return !0;
					t = t.return;
				}
				t.sibling.return = t.return, t = t.sibling;
			}
		}
		return !0;
	}
	function Xd(e, t, n, r) {
		t = _t(e, t), t &= ~bd, t &= ~yd, e.suspendedLanes |= t, e.pingedLanes &= ~t, r && (e.warmLanes |= t), r = e.expirationTimes;
		for (var i = t; 0 < i;) {
			var a = 31 - st(i), o = 1 << a;
			r[a] = -1, i &= ~o;
		}
		n !== 0 && A(e, n, t);
	}
	function Zd() {
		return ud & 6 ? !0 : (Rf(0, !1), !1);
	}
	function Qd() {
		if (I !== null) {
			if (R === 0) var e = I.return;
			else e = I, Ca = Sa = null, fs(e), fo = null, po = 0, e = I;
			for (; e !== null;) kl(e.alternate, e), e = e.return;
			I = null;
		}
	}
	function $d(e, t) {
		var n = e.timeoutHandle;
		return n !== -1 && (e.timeoutHandle = -1, kp(n)), n = e.cancelPendingCommit, n !== null && (e.cancelPendingCommit = null, n()), Pd = 0, Qd(), dd = e, I = n = Bi(e.current, null), L = t, R = 0, fd = null, pd = !1, md = gt(e, t), hd = !1, Sd = xd = bd = yd = vd = _d = 0, wd = Cd = null, Td = !1, gd = _t(e, t), Ai(), n;
	}
	function ef(e, t) {
		F = null, k.H = Sc, t === to || t === ro ? (t = lo(), R = 3) : t === no ? (t = lo(), R = 4) : R = t === Bc ? 8 : typeof t == "object" && t && typeof t.then == "function" ? 6 : 1, fd = t, I === null && (_d = 1, Pc(e, Ji(t, e.current)));
	}
	function tf() {
		var e = Lo.current;
		return e === null ? !0 : (L & 4194048) === L ? Ro === null : (L & 62914560) === L || L & 536870912 ? e === Ro : !1;
	}
	function nf() {
		var e = k.H;
		return k.H = Sc, e === null ? Sc : e;
	}
	function rf() {
		var e = k.A;
		return k.A = cd, e;
	}
	function af() {
		_d = 4, pd || (L & 4194048) !== L && Lo.current !== null || (md = !0), !(vd & 134217727) && !(yd & 134217727) || dd === null || Xd(dd, L, xd, !1);
	}
	function of(e, t, n) {
		var r = ud;
		ud |= 2;
		var i = nf(), a = rf();
		(dd !== e || L !== t) && (kd = null, $d(e, t)), t = !1;
		var o = _d;
		a: do
			try {
				if (R !== 0 && I !== null) {
					var s = I, c = fd;
					switch (R) {
						case 8:
							Qd(), o = 6;
							break a;
						case 3:
						case 2:
						case 9:
						case 6:
							Lo.current === null && (t = !0);
							var l = R;
							if (R = 0, fd = null, ff(e, s, c, l), n && md) {
								o = 0;
								break a;
							}
							break;
						default: l = R, R = 0, fd = null, ff(e, s, c, l);
					}
				}
				sf(), o = _d;
				break;
			} catch (t) {
				ef(e, t);
			}
		while (1);
		return t && e.shellSuspendCounter++, Ca = Sa = null, ud = r, k.H = i, k.A = a, I === null && (dd = null, L = 0, Ai()), o;
	}
	function sf() {
		for (; I !== null;) uf(I);
	}
	function cf(e, t) {
		var n = ud;
		ud |= 2;
		var r = nf(), a = rf();
		dd !== e || L !== t ? (kd = null, Od = Ye() + 500, $d(e, t)) : md = gt(e, t);
		a: do
			try {
				if (R !== 0 && I !== null) {
					t = I;
					var o = fd;
					b: switch (R) {
						case 1:
							R = 0, fd = null, ff(e, t, o, 1);
							break;
						case 2:
						case 9:
							if (ao(o)) {
								R = 0, fd = null, df(t);
								break;
							}
							t = function() {
								R !== 2 && R !== 9 || dd !== e || (R = 7), Lf(e);
							}, o.then(t, t);
							break a;
						case 3:
							R = 7;
							break a;
						case 4:
							R = 5;
							break a;
						case 7:
							ao(o) ? (R = 0, fd = null, df(t)) : (R = 0, fd = null, ff(e, t, o, 7));
							break;
						case 5:
							var s = null;
							switch (I.tag) {
								case 26: s = I.memoizedState;
								case 5:
								case 27:
									var c = I;
									if (s ? ah(s) : c.stateNode.complete) {
										R = 0, fd = null;
										var l = c.sibling;
										if (l !== null) I = l;
										else {
											var u = c.return;
											u === null ? I = null : (I = u, pf(u));
										}
										break b;
									}
							}
							R = 0, fd = null, ff(e, t, o, 5);
							break;
						case 6:
							R = 0, fd = null, ff(e, t, o, 6);
							break;
						case 8:
							Qd(), _d = 6;
							break a;
						default: throw Error(i(462));
					}
				}
				lf();
				break;
			} catch (t) {
				ef(e, t);
			}
		while (1);
		return Ca = Sa = null, k.H = r, k.A = a, ud = n, I === null ? (dd = null, L = 0, Ai(), _d) : 0;
	}
	function lf() {
		for (; I !== null && !qe();) uf(I);
	}
	function uf(e) {
		var t = bl(e.alternate, e, gd);
		e.memoizedProps = e.pendingProps, t === null ? pf(e) : I = t;
	}
	function df(e) {
		var t = e, n = t.alternate;
		switch (t.tag) {
			case 15:
			case 0:
				t = el(n, t, t.pendingProps, t.type, void 0, L);
				break;
			case 11:
				t = el(n, t, t.pendingProps, t.type.render, t.ref, L);
				break;
			case 5:
				fs(t);
				var r = t;
				r === la && (P ? (ga(r), r.tag === 5 && r.stateNode != null && (ua = r.stateNode)) : (ga(r), P = !0));
			default: kl(n, t), t = I = Vi(t, gd), t = bl(n, t, gd);
		}
		e.memoizedProps = e.pendingProps, t === null ? pf(e) : I = t;
	}
	function ff(e, t, n, r) {
		Ca = Sa = null, fs(t), fo = null, po = 0;
		var i = t.return;
		try {
			if (zc(e, i, t, n, L)) {
				_d = 1, Pc(e, Ji(n, e.current)), I = null;
				return;
			}
		} catch (t) {
			if (i !== null) throw I = i, t;
			_d = 1, Pc(e, Ji(n, e.current)), I = null;
			return;
		}
		t.flags & 32768 ? (P || r === 1 ? e = !0 : md || L & 536870912 ? e = !1 : (pd = e = !0, (r === 2 || r === 9 || r === 3 || r === 6) && (r = Lo.current, r !== null && r.tag === 13 && (r.flags |= 16384))), mf(t, e)) : pf(t);
	}
	function pf(e) {
		var t = e;
		do {
			if (t.flags & 32768) {
				mf(t, pd);
				return;
			}
			e = t.return;
			var n = Dl(t.alternate, t, gd);
			if (n !== null) {
				I = n;
				return;
			}
			if (t = t.sibling, t !== null) {
				I = t;
				return;
			}
			I = t = e;
		} while (t !== null);
		_d === 0 && (_d = 5);
	}
	function mf(e, t) {
		do {
			var n = Ol(e.alternate, e);
			if (n !== null) {
				n.flags &= 32767, I = n;
				return;
			}
			if (n = e.return, n !== null && (n.flags |= 32768, n.subtreeFlags = 0, n.deletions = null), !t && (e = e.sibling, e !== null)) {
				I = e;
				return;
			}
			I = e = n;
		} while (e !== null);
		_d = 6, I = null;
	}
	function hf(e, t, n, r, a, o, s, c, l, u, d, f) {
		e.cancelPendingCommit = null;
		do
			Cf();
		while (jd !== 0);
		if (ud & 6) throw Error(i(327));
		if (t !== null) {
			if (t === e.current) throw Error(i(177));
			e === dd && (I = dd = null, L = 0), Nd = t, Md = e, Pd = n, Id = a, Ld = r, gf(e, t, n, s, c, l, f);
		}
	}
	function gf(e, t, n, r, i, a, o) {
		var s = t.lanes | t.childLanes;
		if (Fd = s, s |= ki, St(e, n, s, r, i, a), zd = null, (n & 335544064) === n ? (Bd = Ha(e), r = 10262) : (Bd = null, r = 10256), (t.subtreeFlags & r) !== 0 || (t.flags & r) !== 0 ? (e.callbackNode = null, e.callbackPriority = 0, Af($e, function() {
			return wf(), null;
		})) : (e.callbackNode = null, e.callbackPriority = 0), Jl = !1, r = !!(t.flags & 13878), t.subtreeFlags & 13878 || r) {
			r = k.T, k.T = null, i = Se.p, Se.p = 2, a = ud, ud |= 4;
			try {
				Cu(e, t, n);
			} finally {
				ud = a, Se.p = i, k.T = r;
			}
		}
		jd = 1, Jl ? Rd = Up(o, e.containerInfo, Bd, yf, bf, vf, xf, wf, _f, null, null) : (yf(), bf(), xf());
	}
	function _f(e) {
		if (jd !== 0) {
			var t = Md.onRecoverableError;
			t(e, { componentStack: null });
		}
	}
	function vf() {
		jd === 3 && (jd = 0, Wu(Nd, Md), jd = 4);
	}
	function yf() {
		if (jd === 1) {
			jd = 0;
			var e = Md, t = Nd, n = Pd, r = !!(t.flags & 13878);
			if (t.subtreeFlags & 13878 || r) {
				r = k.T, k.T = null;
				var i = Se.p;
				Se.p = 2;
				var a = ud;
				ud |= 4;
				try {
					bu = xu = !1, Bu(t, e, n), n = bp;
					var o = $r(e.containerInfo), s = n.focusedElem, c = n.selectionRange;
					if (o !== s && s && s.ownerDocument && Qr(s.ownerDocument.documentElement, s)) {
						if (c !== null && ei(s)) {
							var l = c.start, u = c.end;
							if (u === void 0 && (u = l), "selectionStart" in s) s.selectionStart = l, s.selectionEnd = Math.min(u, s.value.length);
							else {
								var d = s.ownerDocument || document, f = d && d.defaultView || window;
								if (f.getSelection) {
									var p = f.getSelection(), m = s.textContent.length, h = Math.min(c.start, m), g = c.end === void 0 ? h : Math.min(c.end, m);
									!p.extend && h > g && (o = g, g = h, h = o);
									var _ = Zr(s, h), v = Zr(s, g);
									if (_ && v && (p.rangeCount !== 1 || p.anchorNode !== _.node || p.anchorOffset !== _.offset || p.focusNode !== v.node || p.focusOffset !== v.offset)) {
										var y = d.createRange();
										y.setStart(_.node, _.offset), p.removeAllRanges(), h > g ? (p.addRange(y), p.extend(v.node, v.offset)) : (y.setEnd(v.node, v.offset), p.addRange(y));
									}
								}
							}
						}
						for (d = [], p = s; p = p.parentNode;) p.nodeType === 1 && d.push({
							element: p,
							left: p.scrollLeft,
							top: p.scrollTop
						});
						for (typeof s.focus == "function" && s.focus(), s = 0; s < d.length; s++) {
							var b = d[s];
							b.element.scrollLeft = b.left, b.element.scrollTop = b.top;
						}
					}
					Eh = !!yp, bp = yp = null;
				} finally {
					ud = a, Se.p = i, k.T = r;
				}
			}
			e.current = t, jd = 2;
		}
	}
	function bf() {
		if (jd === 2) {
			jd = 0;
			var e = Md, t = Nd, n = !!(t.flags & 8772);
			if (t.subtreeFlags & 8772 || n) {
				n = k.T, k.T = null;
				var r = Se.p;
				Se.p = 2;
				var i = ud;
				ud |= 4;
				try {
					Tu(e, t.alternate, t);
				} finally {
					ud = i, Se.p = r, k.T = n;
				}
			}
			jd = 3;
		}
	}
	function xf() {
		if (jd === 4 || jd === 3) {
			jd = 0;
			var e = Rd;
			Rd = null, Je();
			var t = Md, n = Nd, r = Pd, i = Ld, a = (r & 335544064) === r ? 10262 : 10256;
			if ((n.subtreeFlags & a) !== 0 || (n.flags & a) !== 0 ? jd = 5 : (jd = 0, Nd = Md = null, Sf(t, t.pendingLanes)), a = t.pendingLanes, a === 0 && (Ad = null), Et(r), n = n.stateNode, at && typeof at.onCommitFiberRoot == "function") try {
				at.onCommitFiberRoot(it, n, void 0, (n.current.flags & 128) == 128);
			} catch {}
			if (i !== null) {
				n = k.T, a = Se.p, Se.p = 2, k.T = null;
				try {
					for (var o = t.onRecoverableError, s = 0; s < i.length; s++) {
						var c = i[s];
						o(c.value, { componentStack: c.stack });
					}
				} finally {
					k.T = n, Se.p = a;
				}
			}
			if (i = zd, o = Bd, Bd = null, i !== null && (zd = null, o === null && (o = []), e !== null)) for (c = 0; c < i.length; c++) n = (0, i[c])(o), n !== void 0 && e.finished.finally(n);
			Pd & 3 && Cf(), Lf(t), a = t.pendingLanes, r & 261930 && a & 42 ? t === Hd ? Vd++ : (Vd = 0, Hd = t) : (Vd = 0, Hd = null), Rf(0, !1);
		}
	}
	function Sf(e, t) {
		(e.pooledCacheLanes &= t) === 0 && (t = e.pooledCache, t != null && (e.pooledCache = null, za(t)));
	}
	function Cf() {
		return Rd !== null && (Rd.skipTransition(), Rd = null), yf(), bf(), xf(), wf();
	}
	function wf() {
		if (jd !== 5) return !1;
		var e = Md, t = Fd;
		Fd = 0;
		var n = Et(Pd), r = k.T, a = Se.p;
		try {
			Se.p = 32 > n ? 32 : n, k.T = null, n = Id, Id = null;
			var o = Md, s = Pd;
			if (jd = 0, Nd = Md = null, Pd = 0, ud & 6) throw Error(i(331));
			var c = ud;
			if (ud |= 4, ad(o.current), Zu(o, o.current, s, n), ud = c, Rf(0, !1), at && typeof at.onPostCommitFiberRoot == "function") try {
				at.onPostCommitFiberRoot(it, o);
			} catch {}
			return !0;
		} finally {
			Se.p = a, k.T = r, Sf(e, t);
		}
	}
	function Tf(e, t, n) {
		t = Ji(n, t), t = Ic(e.stateNode, t, 2), e = wo(e, t, 2), e !== null && (xt(e, 2), Lf(e));
	}
	function z(e, t, n) {
		if (e.tag === 3) Tf(e, e, n);
		else for (; t !== null;) {
			if (t.tag === 3) {
				Tf(t, e, n);
				break;
			}
			if (t.tag === 1) {
				var r = t.stateNode;
				if (typeof t.type.getDerivedStateFromError == "function" || typeof r.componentDidCatch == "function" && (Ad === null || !Ad.has(r))) {
					e = Ji(n, e), n = Lc(2), r = wo(t, n, 2), r !== null && (Rc(n, r, t, e), xt(r, 2), Lf(r));
					break;
				}
			}
			t = t.return;
		}
	}
	function Ef(e, t, n) {
		var r = e.pingCache;
		if (r === null) {
			r = e.pingCache = new ld();
			var i = /* @__PURE__ */ new Set();
			r.set(t, i);
		} else i = r.get(t), i === void 0 && (i = /* @__PURE__ */ new Set(), r.set(t, i));
		i.has(n) || (hd = !0, i.add(n), e = B.bind(null, e, t, n), t.then(e, e));
	}
	function B(e, t, n) {
		var r = e.pingCache;
		r !== null && r.delete(t), e.pingedLanes |= e.suspendedLanes & n, e.warmLanes &= ~n, dd === e && (L & n) === n && (_d === 4 || _d === 3 && (L & 62914560) === L && 300 > Ye() - Ed ? ud & 2 ? bd |= n : $d(e, 0) : bd |= n, Sd === L && (Sd = 0)), Lf(e);
	}
	function Df(e, t) {
		t === 0 && (t = yt()), e = Ni(e, t), e !== null && (xt(e, t), Lf(e));
	}
	function Of(e) {
		var t = e.memoizedState, n = 0;
		t !== null && (n = t.retryLane), Df(e, n);
	}
	function kf(e, t) {
		var n = 0;
		switch (e.tag) {
			case 31:
			case 13:
				var r = e.stateNode, a = e.memoizedState;
				a !== null && (n = a.retryLane);
				break;
			case 19:
				r = e.stateNode;
				break;
			case 22:
				r = e.stateNode._retryCache;
				break;
			default: throw Error(i(314));
		}
		r !== null && r.delete(t), Df(e, n);
	}
	function Af(e, t) {
		return Ge(e, t);
	}
	var jf = null, Mf = null, Nf = !1, Pf = !1, Ff = !1, If = 0;
	function Lf(e) {
		e !== Mf && e.next === null && (Mf === null ? jf = Mf = e : Mf = Mf.next = e), Pf = !0, Nf || (Nf = !0, Wf());
	}
	function Rf(e, t) {
		if (!Ff && Pf) {
			Ff = !0;
			do
				for (var n = !1, r = jf; r !== null;) {
					if (!t) {
						if (e !== 0) {
							var i = r.pendingLanes;
							if (i === 0) var a = 0;
							else {
								var o = r.suspendedLanes, s = r.pingedLanes;
								a = (1 << 31 - st(42 | e) + 1) - 1, a &= i & ~(o & ~s), a = a & 201326741 ? a & 201326741 | 1 : a ? a | 2 : 0;
							}
							a !== 0 && (n = !0, Uf(r, a));
						} else a = L, a = ht(r, r === dd ? a : 0, r.cancelPendingCommit !== null || r.timeoutHandle !== -1), !(a & 3) || gt(r, a) || (n = !0, Uf(r, a));
					}
					r = r.next;
				}
			while (n);
			Ff = !1;
		}
	}
	function zf() {
		Bf();
	}
	function Bf() {
		Pf = Nf = !1;
		var e = 0;
		If !== 0 && Dp() && (e = If);
		for (var t = Ye(), n = null, r = jf; r !== null;) {
			var i = r.next, a = Vf(r, t);
			a === 0 ? (r.next = null, n === null ? jf = i : n.next = i, i === null && (Mf = n)) : (n = r, (e !== 0 || a & 3) && (Pf = !0)), r = i;
		}
		jd !== 0 && jd !== 5 || Rf(e, !1), If !== 0 && (If = 0);
	}
	function Vf(e, t) {
		for (var n = e.suspendedLanes, r = e.pingedLanes, i = e.expirationTimes, a = e.pendingLanes & -62914561; 0 < a;) {
			var o = 31 - st(a), s = 1 << o, c = i[o];
			c === -1 ? ((s & n) === 0 || (s & r) !== 0) && (i[o] = vt(s, t)) : c <= t && (e.expiredLanes |= s), a &= ~s;
		}
		if (t = dd, n = L, n = ht(e, e === t ? n : 0, e.cancelPendingCommit !== null || e.timeoutHandle !== -1), r = e.callbackNode, n === 0 || e === t && (R === 2 || R === 9) || e.cancelPendingCommit !== null) return r !== null && r !== null && Ke(r), e.callbackNode = null, e.callbackPriority = 0;
		if (!(n & 3) || gt(e, n)) {
			if (t = n & -n, t === e.callbackPriority) return t;
			switch (r !== null && Ke(r), Et(n)) {
				case 2:
				case 8:
					n = Qe;
					break;
				case 32:
					n = $e;
					break;
				case 268435456:
					n = tt;
					break;
				default: n = $e;
			}
			return r = Hf.bind(null, e), n = Ge(n, r), e.callbackPriority = t, e.callbackNode = n, t;
		}
		return r !== null && r !== null && Ke(r), e.callbackPriority = 2, e.callbackNode = null, 2;
	}
	function Hf(e, t) {
		if (jd !== 0 && jd !== 5) return e.callbackNode = null, e.callbackPriority = 0, null;
		var n = e.callbackNode;
		if (Cf() && e.callbackNode !== n) return null;
		var r = L;
		return r = ht(e, e === dd ? r : 0, e.cancelPendingCommit !== null || e.timeoutHandle !== -1), r === 0 ? null : (qd(e, r, t), Vf(e, Ye()), e.callbackNode != null && e.callbackNode === n ? Hf.bind(null, e) : null);
	}
	function Uf(e, t) {
		if (Cf()) return null;
		qd(e, t, !0);
	}
	function Wf() {
		H(function() {
			ud & 6 ? Ge(Ze, zf) : Bf();
		});
	}
	function Gf() {
		if (If === 0) {
			var e = Ga;
			e === 0 && (e = dt, dt <<= 1, !(dt & 261888) && (dt = 256)), If = e;
		}
		return If;
	}
	function Kf(e) {
		return e == null || typeof e == "symbol" || typeof e == "boolean" ? null : typeof e == "function" ? e : wn(e);
	}
	function qf(e, t, n, r, i) {
		if (t === "submit" && n && n.stateNode === i) {
			var a = Kf((i[jt] || null).action), o = r.submitter;
			o && (t = (t = o[jt] || null) ? Kf(t.formAction) : o.getAttribute("formAction"), t !== null && (a = t, o = null));
			var s = new Kn("action", "action", null, r, i);
			e.push({
				event: s,
				listeners: [{
					instance: null,
					listener: function() {
						if (r.defaultPrevented) {
							if (If !== 0) {
								var e = new FormData(i, o);
								cc(n, {
									pending: !0,
									data: e,
									method: i.method,
									action: a
								}, null, e);
							}
						} else typeof a == "function" && (s.preventDefault(), e = new FormData(i, o), cc(n, {
							pending: !0,
							data: e,
							method: i.method,
							action: a
						}, a, e));
					},
					currentTarget: i
				}]
			});
		}
	}
	for (var Jf = 0; Jf < bi.length; Jf++) {
		var Yf = bi[Jf];
		xi(Yf.toLowerCase(), "on" + (Yf[0].toUpperCase() + Yf.slice(1)));
	}
	xi(fi, "onAnimationEnd"), xi(pi, "onAnimationIteration"), xi(mi, "onAnimationStart"), xi("dblclick", "onDoubleClick"), xi("focusin", "onFocus"), xi("focusout", "onBlur"), xi(hi, "onTransitionRun"), xi(gi, "onTransitionStart"), xi(_i, "onTransitionCancel"), xi(vi, "onTransitionEnd"), qt("onMouseEnter", ["mouseout", "mouseover"]), qt("onMouseLeave", ["mouseout", "mouseover"]), qt("onPointerEnter", ["pointerout", "pointerover"]), qt("onPointerLeave", ["pointerout", "pointerover"]), Kt("onChange", "change click focusin focusout input keydown keyup selectionchange".split(" ")), Kt("onSelect", "focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" ")), Kt("onBeforeInput", [
		"compositionend",
		"keypress",
		"textInput",
		"paste"
	]), Kt("onCompositionEnd", "compositionend focusout keydown keypress keyup mousedown".split(" ")), Kt("onCompositionStart", "compositionstart focusout keydown keypress keyup mousedown".split(" ")), Kt("onCompositionUpdate", "compositionupdate focusout keydown keypress keyup mousedown".split(" "));
	var Xf = "abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(" "), Zf = new Set("beforetoggle cancel close invalid load scroll scrollend toggle".split(" ").concat(Xf));
	function Qf(e, t) {
		t = !!(t & 4);
		for (var n = 0; n < e.length; n++) {
			var r = e[n], i = r.event;
			r = r.listeners;
			a: {
				var a = void 0;
				if (t) for (var o = r.length - 1; 0 <= o; o--) {
					var s = r[o], c = s.instance, l = s.currentTarget;
					if (s = s.listener, c !== a && i.isPropagationStopped()) break a;
					a = s, i.currentTarget = l;
					try {
						a(i);
					} catch (e) {
						Ei(e);
					}
					i.currentTarget = null, a = c;
				}
				else for (o = 0; o < r.length; o++) {
					if (s = r[o], c = s.instance, l = s.currentTarget, s = s.listener, c !== a && i.isPropagationStopped()) break a;
					a = s, i.currentTarget = l;
					try {
						a(i);
					} catch (e) {
						Ei(e);
					}
					i.currentTarget = null, a = c;
				}
			}
		}
	}
	function V(e, t) {
		var n = t[Nt];
		n === void 0 && (n = t[Nt] = /* @__PURE__ */ new Set());
		var r = e + "__bubble";
		n.has(r) || (np(t, e, 2, !1), n.add(r));
	}
	function $f(e, t, n) {
		var r = 0;
		t && (r |= 4), np(n, e, r, t);
	}
	var ep = "_reactListening" + Math.random().toString(36).slice(2);
	function tp(e) {
		if (!e[ep]) {
			e[ep] = !0, Wt.forEach(function(t) {
				t !== "selectionchange" && (Zf.has(t) || $f(t, !1, e), $f(t, !0, e));
			});
			var t = e.nodeType === 9 ? e : e.ownerDocument;
			t === null || t[ep] || (t[ep] = !0, $f("selectionchange", !1, t));
		}
	}
	function np(e, t, n, r) {
		switch (Nh(t)) {
			case 2:
				var i = Dh;
				break;
			case 8:
				i = Oh;
				break;
			default: i = kh;
		}
		n = i.bind(null, t, n, e), i = void 0, !Fn || t !== "touchstart" && t !== "touchmove" && t !== "wheel" || (i = !0), r ? i === void 0 ? e.addEventListener(t, n, !0) : e.addEventListener(t, n, {
			capture: !0,
			passive: i
		}) : i === void 0 ? e.addEventListener(t, n, !1) : e.addEventListener(t, n, { passive: i });
	}
	function rp(e, t, n, r, i) {
		var a = r;
		if (!(t & 1) && !(t & 2) && r !== null) a: for (;;) {
			if (r === null) return;
			var s = r.tag;
			if (s === 3 || s === 4) {
				var c = r.stateNode.containerInfo;
				if (c === i) break;
				if (s === 4) for (s = r.return; s !== null;) {
					var l = s.tag;
					if ((l === 3 || l === 4) && s.stateNode.containerInfo === i) return;
					s = s.return;
				}
				for (; c !== null;) {
					if (s = Bt(c), s === null) return;
					if (l = s.tag, l === 5 || l === 6 || l === 26 || l === 27) {
						r = a = s;
						continue a;
					}
					c = c.parentNode;
				}
			}
			r = r.return;
		}
		Mn(function() {
			var r = a, i = Dn(n), s = [];
			a: {
				var c = yi.get(e);
				if (c !== void 0) {
					var l = Kn, u = e;
					switch (e) {
						case "keypress": if (Vn(n) === 0) break a;
						case "keydown":
						case "keyup":
							l = ur;
							break;
						case "focusin":
							u = "focus", l = tr;
							break;
						case "focusout":
							u = "blur", l = tr;
							break;
						case "beforeblur":
						case "afterblur":
							l = tr;
							break;
						case "click": if (n.button === 2) break a;
						case "auxclick":
						case "dblclick":
						case "mousedown":
						case "mousemove":
						case "mouseup":
						case "mouseout":
						case "mouseover":
						case "contextmenu":
							l = $n;
							break;
						case "drag":
						case "dragend":
						case "dragenter":
						case "dragexit":
						case "dragleave":
						case "dragover":
						case "dragstart":
						case "drop":
							l = er;
							break;
						case "touchcancel":
						case "touchend":
						case "touchmove":
						case "touchstart":
							l = pr;
							break;
						case fi:
						case pi:
						case mi:
							l = nr;
							break;
						case vi:
							l = mr;
							break;
						case "scroll":
						case "scrollend":
							l = Jn;
							break;
						case "wheel":
							l = hr;
							break;
						case "copy":
						case "cut":
						case "paste":
							l = rr;
							break;
						case "gotpointercapture":
						case "lostpointercapture":
						case "pointercancel":
						case "pointerdown":
						case "pointermove":
						case "pointerout":
						case "pointerover":
						case "pointerup":
							l = dr;
							break;
						case "submit":
							l = fr;
							break;
						case "toggle":
						case "beforetoggle": l = gr;
					}
					var d = !!(t & 4), f = !d && (e === "scroll" || e === "scrollend"), p = d ? c === null ? null : c + "Capture" : c;
					d = [];
					for (var m = r, h; m !== null;) {
						var g = m;
						if (h = g.stateNode, g = g.tag, g !== 5 && g !== 26 && g !== 27 || h === null || p === null || (g = Nn(m, p), g != null && d.push(ip(m, g, h))), f) break;
						m = m.return;
					}
					0 < d.length && (c = new l(c, u, null, n, i), s.push({
						event: c,
						listeners: d
					}));
				}
			}
			if (!(t & 7)) {
				a: {
					if (l = e === "mouseover" || e === "pointerover", c = e === "mouseout" || e === "pointerout", l && n !== En && (u = n.relatedTarget || n.fromElement) && (Bt(u) || u[Mt])) break a;
					(c || l) && (u = i.window === i ? i : (l = i.ownerDocument) ? l.defaultView || l.parentWindow : window, c ? (l = n.relatedTarget || n.toElement, c = r, l = l ? Bt(l) : null, l !== null && (f = o(l), d = l.tag, l !== f || d !== 5 && d !== 27 && d !== 6) && (l = null)) : (c = null, l = r), c !== l && (d = $n, g = "onMouseLeave", p = "onMouseEnter", m = "mouse", (e === "pointerout" || e === "pointerover") && (d = dr, g = "onPointerLeave", p = "onPointerEnter", m = "pointer"), f = c == null ? u : Vt(c), h = l == null ? u : Vt(l), u = new d(g, m + "leave", c, n, i), u.target = f, u.relatedTarget = h, g = null, Bt(i) === r && (d = new d(p, m + "enter", l, n, i), d.target = h, d.relatedTarget = f, g = d), f = g, d = c && l ? E(c, l, op) : null, c !== null && sp(s, u, c, d, !1), l !== null && f !== null && sp(s, f, l, d, !0)));
				}
				a: {
					if (c = r ? Vt(r) : window, l = c.nodeName && c.nodeName.toLowerCase(), l === "select" || l === "input" && c.type === "file") var _ = Fr;
					else if (kr(c)) {
						if (Ir) _ = Gr;
						else {
							_ = Ur;
							var v = Hr;
						}
					} else l = c.nodeName, !l || l.toLowerCase() !== "input" || c.type !== "checkbox" && c.type !== "radio" ? r && xn(r.elementType) && (_ = Fr) : _ = Wr;
					if (_ &&= _(e, r)) {
						Ar(s, _, n, i);
						break a;
					}
					v && v(e, c, r);
				}
				switch (v = r ? Vt(r) : window, e) {
					case "focusin":
						(kr(v) || v.contentEditable === "true") && (ni = v, ri = r, ii = null);
						break;
					case "focusout":
						ii = ri = ni = null;
						break;
					case "mousedown":
						ai = !0;
						break;
					case "contextmenu":
					case "mouseup":
					case "dragend":
						ai = !1, oi(s, n, i);
						break;
					case "selectionchange": if (ti) break;
					case "keydown":
					case "keyup": oi(s, n, i);
				}
				var y;
				if (vr) b: {
					switch (e) {
						case "compositionstart":
							var b = "onCompositionStart";
							break b;
						case "compositionend":
							b = "onCompositionEnd";
							break b;
						case "compositionupdate":
							b = "onCompositionUpdate";
							break b;
					}
					b = void 0;
				}
				else Er ? wr(e, n) && (b = "onCompositionEnd") : e === "keydown" && n.keyCode === 229 && (b = "onCompositionStart");
				b && (xr && n.locale !== "ko" && (Er || b !== "onCompositionStart" ? b === "onCompositionEnd" && Er && (y = Bn()) : (Ln = i, Rn = "value" in Ln ? Ln.value : Ln.textContent, Er = !0)), v = ap(r, b), 0 < v.length && (b = new ir(b, e, null, n, i), s.push({
					event: b,
					listeners: v
				}), y ? b.data = y : (y = Tr(n), y !== null && (b.data = y)))), (y = br ? N(e, n) : Dr(e, n)) && (b = ap(r, "onBeforeInput"), 0 < b.length && (v = new ir("onBeforeInput", "beforeinput", null, n, i), s.push({
					event: v,
					listeners: b
				}), v.data = y)), qf(s, e, r, n, i);
			}
			Qf(s, t);
		});
	}
	function ip(e, t, n) {
		return {
			instance: e,
			listener: t,
			currentTarget: n
		};
	}
	function ap(e, t) {
		for (var n = t + "Capture", r = []; e !== null;) {
			var i = e, a = i.stateNode;
			if (i = i.tag, i !== 5 && i !== 26 && i !== 27 || a === null || (i = Nn(e, n), i != null && r.unshift(ip(e, i, a)), i = Nn(e, t), i != null && r.push(ip(e, i, a))), e.tag === 3) return r;
			e = e.return;
		}
		return [];
	}
	function op(e) {
		if (e === null) return null;
		do
			e = e.return;
		while (e && e.tag !== 5 && e.tag !== 27);
		return e || null;
	}
	function sp(e, t, n, r, i) {
		for (var a = t._reactName, o = []; n !== null && n !== r;) {
			var s = n, c = s.alternate, l = s.stateNode;
			if (s = s.tag, c !== null && c === r) break;
			s !== 5 && s !== 26 && s !== 27 || l === null || (c = l, i ? (l = Nn(n, a), l != null && o.unshift(ip(n, l, c))) : i || (l = Nn(n, a), l != null && o.push(ip(n, l, c)))), n = n.return;
		}
		o.length !== 0 && e.push({
			event: t,
			listeners: o
		});
	}
	var cp = /\r\n?/g, lp = /\u0000|\uFFFD/g;
	function up(e) {
		return (typeof e == "string" ? e : "" + e).replace(cp, "\n").replace(lp, "");
	}
	function dp(e, t) {
		return t = up(t), up(e) === t;
	}
	function fp(e, t, n, r, a, o) {
		switch (n) {
			case "children":
				if (typeof r == "string") t === "body" || t === "textarea" && r === "" || _n(e, r);
				else if (typeof r == "number" || typeof r == "bigint") t !== "body" && _n(e, "" + r);
				else return;
				break;
			case "className":
				tn(e, "class", r);
				break;
			case "tabIndex":
				tn(e, "tabindex", r);
				break;
			case "dir":
			case "role":
			case "viewBox":
			case "width":
			case "height":
				tn(e, n, r);
				break;
			case "style":
				bn(e, r, o);
				return;
			case "data": if (t !== "object") {
				tn(e, "data", r);
				break;
			}
			case "src":
			case "href":
				if (r === "" && (t !== "a" || n !== "href") || r == null || typeof r == "function" || typeof r == "symbol" || typeof r == "boolean") {
					e.removeAttribute(n);
					break;
				}
				r = wn(r), e.setAttribute(n, r);
				break;
			case "action":
			case "formAction":
				if (typeof r == "function") {
					e.setAttribute(n, "javascript:throw new Error('A React form was unexpectedly submitted. If you called form.submit() manually, consider using form.requestSubmit() instead. If you\\'re trying to use event.stopPropagation() in a submit event handler, consider also calling event.preventDefault().')");
					break;
				}
				if (typeof o == "function" && (n === "formAction" ? (t !== "input" && fp(e, t, "name", a.name, a, null), fp(e, t, "formEncType", a.formEncType, a, null), fp(e, t, "formMethod", a.formMethod, a, null), fp(e, t, "formTarget", a.formTarget, a, null)) : (fp(e, t, "encType", a.encType, a, null), fp(e, t, "method", a.method, a, null), fp(e, t, "target", a.target, a, null))), r == null || typeof r == "symbol" || typeof r == "boolean") {
					e.removeAttribute(n);
					break;
				}
				r = wn(r), e.setAttribute(n, r);
				break;
			case "onClick":
				r != null && (e.onclick = Tn);
				return;
			case "onScroll":
				r != null && V("scroll", e);
				return;
			case "onScrollEnd":
				r != null && V("scrollend", e);
				return;
			case "dangerouslySetInnerHTML":
				if (r != null) {
					if (typeof r != "object" || !("__html" in r)) throw Error(i(61));
					if (n = r.__html, n != null) {
						if (a.children != null) throw Error(i(60));
						o?.__html !== n && (e.innerHTML = n);
					}
				}
				break;
			case "multiple":
				e.multiple = r && typeof r != "function" && typeof r != "symbol";
				break;
			case "muted":
				e.muted = r && typeof r != "function" && typeof r != "symbol";
				break;
			case "suppressContentEditableWarning":
			case "suppressHydrationWarning":
			case "defaultValue":
			case "defaultChecked":
			case "innerHTML":
			case "ref": break;
			case "autoFocus": break;
			case "xlinkHref":
				if (r == null || typeof r == "function" || typeof r == "boolean" || typeof r == "symbol") {
					e.removeAttribute("xlink:href");
					break;
				}
				n = wn(r), e.setAttributeNS("http://www.w3.org/1999/xlink", "xlink:href", n);
				break;
			case "contentEditable":
			case "spellCheck":
			case "draggable":
			case "value":
			case "autoReverse":
			case "externalResourcesRequired":
			case "focusable":
			case "preserveAlpha":
				r != null && typeof r != "function" && typeof r != "symbol" ? e.setAttribute(n, r) : e.removeAttribute(n);
				break;
			case "inert":
			case "allowFullScreen":
			case "async":
			case "autoPlay":
			case "controls":
			case "credentialless":
			case "default":
			case "defer":
			case "disabled":
			case "disablePictureInPicture":
			case "disableRemotePlayback":
			case "formNoValidate":
			case "hidden":
			case "loop":
			case "noModule":
			case "noValidate":
			case "open":
			case "playsInline":
			case "readOnly":
			case "required":
			case "reversed":
			case "scoped":
			case "seamless":
			case "itemScope":
				r && typeof r != "function" && typeof r != "symbol" ? e.setAttribute(n, "") : e.removeAttribute(n);
				break;
			case "capture":
			case "download":
				!0 === r ? e.setAttribute(n, "") : !1 !== r && r != null && typeof r != "function" && typeof r != "symbol" ? e.setAttribute(n, r) : e.removeAttribute(n);
				break;
			case "cols":
			case "rows":
			case "size":
			case "span":
				r != null && typeof r != "function" && typeof r != "symbol" && !isNaN(r) && 1 <= r ? e.setAttribute(n, r) : e.removeAttribute(n);
				break;
			case "rowSpan":
			case "start":
				r == null || typeof r == "function" || typeof r == "symbol" || isNaN(r) ? e.removeAttribute(n) : e.setAttribute(n, r);
				break;
			case "popover":
				V("beforetoggle", e), V("toggle", e), en(e, "popover", r);
				break;
			case "xlinkActuate":
				nn(e, "http://www.w3.org/1999/xlink", "xlink:actuate", r);
				break;
			case "xlinkArcrole":
				nn(e, "http://www.w3.org/1999/xlink", "xlink:arcrole", r);
				break;
			case "xlinkRole":
				nn(e, "http://www.w3.org/1999/xlink", "xlink:role", r);
				break;
			case "xlinkShow":
				nn(e, "http://www.w3.org/1999/xlink", "xlink:show", r);
				break;
			case "xlinkTitle":
				nn(e, "http://www.w3.org/1999/xlink", "xlink:title", r);
				break;
			case "xlinkType":
				nn(e, "http://www.w3.org/1999/xlink", "xlink:type", r);
				break;
			case "xmlBase":
				nn(e, "http://www.w3.org/XML/1998/namespace", "xml:base", r);
				break;
			case "xmlLang":
				nn(e, "http://www.w3.org/XML/1998/namespace", "xml:lang", r);
				break;
			case "xmlSpace":
				nn(e, "http://www.w3.org/XML/1998/namespace", "xml:space", r);
				break;
			case "is":
				en(e, "is", r);
				break;
			case "innerText":
			case "textContent": return;
			default: if (!(2 < n.length) || n[0] !== "o" && n[0] !== "O" || n[1] !== "n" && n[1] !== "N") n = Sn.get(n) || n, en(e, n, r);
			else return;
		}
		Qt = !0;
	}
	function pp(e, t, n, r, a, o) {
		switch (n) {
			case "style":
				bn(e, r, o);
				return;
			case "dangerouslySetInnerHTML":
				if (r != null) {
					if (typeof r != "object" || !("__html" in r)) throw Error(i(61));
					if (n = r.__html, n != null) {
						if (a.children != null) throw Error(i(60));
						o?.__html !== n && (e.innerHTML = n);
					}
				}
				break;
			case "children":
				if (typeof r == "string") _n(e, r);
				else if (typeof r == "number" || typeof r == "bigint") _n(e, "" + r);
				else return;
				break;
			case "onScroll":
				r != null && V("scroll", e);
				return;
			case "onScrollEnd":
				r != null && V("scrollend", e);
				return;
			case "onClick":
				r != null && (e.onclick = Tn);
				return;
			case "suppressContentEditableWarning":
			case "suppressHydrationWarning":
			case "innerHTML":
			case "ref": return;
			case "innerText":
			case "textContent": return;
			default:
				if (!Gt.hasOwnProperty(n)) a: {
					if (n[0] === "o" && n[1] === "n" && (a = n.endsWith("Capture"), o = n.slice(2, a ? n.length - 7 : void 0), t = e[jt] || null, t = t == null ? null : t[n], typeof t == "function" && e.removeEventListener(o, t, a), typeof r == "function")) {
						typeof t != "function" && t !== null && (n in e ? e[n] = null : e.hasAttribute(n) && e.removeAttribute(n)), e.addEventListener(o, r, a);
						break a;
					}
					Qt = !0, n in e ? e[n] = r : !0 === r ? e.setAttribute(n, "") : en(e, n, r);
				}
				return;
		}
		Qt = !0;
	}
	function mp(e, t, n) {
		switch (t) {
			case "div":
			case "span":
			case "svg":
			case "path":
			case "a":
			case "g":
			case "p":
			case "li": break;
			case "img":
				V("error", e), V("load", e);
				var r = !1, a = !1, o;
				for (o in n) if (n.hasOwnProperty(o)) {
					var s = n[o];
					if (s != null) switch (o) {
						case "src":
							r = !0;
							break;
						case "srcSet":
							a = !0;
							break;
						case "children":
						case "dangerouslySetInnerHTML": throw Error(i(137, t));
						default: fp(e, t, o, s, n, null);
					}
				}
				a && fp(e, t, "srcSet", n.srcSet, n, null), r && fp(e, t, "src", n.src, n, null);
				return;
			case "input":
				V("invalid", e);
				var c = o = s = a = null, l = null, u = null;
				for (r in n) if (n.hasOwnProperty(r)) {
					var d = n[r];
					if (d != null) switch (r) {
						case "name":
							a = d;
							break;
						case "type":
							s = d;
							break;
						case "checked":
							l = d;
							break;
						case "defaultChecked":
							u = d;
							break;
						case "value":
							o = d;
							break;
						case "defaultValue":
							c = d;
							break;
						case "children":
						case "dangerouslySetInnerHTML":
							if (d != null) throw Error(i(137, t));
							break;
						default: fp(e, t, r, d, n, null);
					}
				}
				fn(e, o, c, l, u, s, a, !1);
				return;
			case "select":
				for (a in V("invalid", e), r = s = o = null, n) if (n.hasOwnProperty(a) && (c = n[a], c != null)) switch (a) {
					case "value":
						o = c;
						break;
					case "defaultValue":
						s = c;
						break;
					case "multiple": r = c;
					default: fp(e, t, a, c, n, null);
				}
				t = o, n = s, e.multiple = !!r, t == null ? n != null && mn(e, !!r, n, !0) : mn(e, !!r, t, !1);
				return;
			case "textarea":
				for (s in V("invalid", e), o = a = r = null, n) if (n.hasOwnProperty(s) && (c = n[s], c != null)) switch (s) {
					case "value":
						r = c;
						break;
					case "defaultValue":
						a = c;
						break;
					case "children":
						o = c;
						break;
					case "dangerouslySetInnerHTML":
						if (c != null) throw Error(i(91));
						break;
					default: fp(e, t, s, c, n, null);
				}
				gn(e, r, a, o);
				return;
			case "option":
				for (l in n) if (n.hasOwnProperty(l) && (r = n[l], r != null)) switch (l) {
					case "selected":
						e.selected = r && typeof r != "function" && typeof r != "symbol";
						break;
					default: fp(e, t, l, r, n, null);
				}
				return;
			case "dialog":
				V("beforetoggle", e), V("toggle", e), V("cancel", e), V("close", e);
				break;
			case "iframe":
			case "object":
				V("load", e);
				break;
			case "video":
			case "audio":
				for (r = 0; r < Xf.length; r++) V(Xf[r], e);
				break;
			case "image":
				V("error", e), V("load", e);
				break;
			case "details":
				V("toggle", e);
				break;
			case "embed":
			case "source":
			case "link": V("error", e), V("load", e);
			case "area":
			case "base":
			case "br":
			case "col":
			case "hr":
			case "keygen":
			case "meta":
			case "param":
			case "track":
			case "wbr":
			case "menuitem":
				for (u in n) if (n.hasOwnProperty(u) && (r = n[u], r != null)) switch (u) {
					case "children":
					case "dangerouslySetInnerHTML": throw Error(i(137, t));
					default: fp(e, t, u, r, n, null);
				}
				return;
			default: if (xn(t)) {
				for (d in n) n.hasOwnProperty(d) && (r = n[d], r !== void 0 && pp(e, t, d, r, n, void 0));
				return;
			}
		}
		for (c in n) n.hasOwnProperty(c) && (r = n[c], r != null && fp(e, t, c, r, n, null));
	}
	var hp = {};
	function gp(e, t, n, r) {
		switch (t) {
			case "div":
			case "span":
			case "svg":
			case "path":
			case "a":
			case "g":
			case "p":
			case "li": break;
			case "input":
				var a = null, o = null, s = null, c = null, l = null, u = null, d = null;
				for (m in n) {
					var f = n[m];
					if (n.hasOwnProperty(m) && f != null) switch (m) {
						case "checked": break;
						case "value": break;
						case "defaultValue": l = f;
						default: r.hasOwnProperty(m) || fp(e, t, m, null, r, f);
					}
				}
				for (var p in r) {
					var m = r[p];
					if (f = n[p], r.hasOwnProperty(p) && (m != null || f != null)) switch (p) {
						case "type":
							m !== f && (Qt = !0), o = m;
							break;
						case "name":
							m !== f && (Qt = !0), a = m;
							break;
						case "checked":
							m !== f && (Qt = !0), u = m;
							break;
						case "defaultChecked":
							m !== f && (Qt = !0), d = m;
							break;
						case "value":
							m !== f && (Qt = !0), s = m;
							break;
						case "defaultValue":
							m !== f && (Qt = !0), c = m;
							break;
						case "children":
						case "dangerouslySetInnerHTML":
							if (m != null) throw Error(i(137, t));
							break;
						default: m !== f && fp(e, t, p, m, r, f);
					}
				}
				dn(e, s, c, l, u, d, o, a);
				return;
			case "select":
				for (o in m = s = c = p = null, n) if (l = n[o], n.hasOwnProperty(o) && l != null) switch (o) {
					case "value": break;
					case "multiple": m = l;
					default: r.hasOwnProperty(o) || fp(e, t, o, null, r, l);
				}
				for (a in r) if (o = r[a], l = n[a], r.hasOwnProperty(a) && (o != null || l != null)) switch (a) {
					case "value":
						o !== l && (Qt = !0), p = o;
						break;
					case "defaultValue":
						o !== l && (Qt = !0), c = o;
						break;
					case "multiple": o !== l && (Qt = !0), s = o;
					default: o !== l && fp(e, t, a, o, r, l);
				}
				t = c, n = s, r = m, p == null ? !!r != !!n && (t == null ? mn(e, !!n, n ? [] : "", !1) : mn(e, !!n, t, !0)) : mn(e, !!n, p, !1);
				return;
			case "textarea":
				for (c in m = p = null, n) if (a = n[c], n.hasOwnProperty(c) && a != null && !r.hasOwnProperty(c)) switch (c) {
					case "value": break;
					case "children": break;
					default: fp(e, t, c, null, r, a);
				}
				for (s in r) if (a = r[s], o = n[s], r.hasOwnProperty(s) && (a != null || o != null)) switch (s) {
					case "value":
						a !== o && (Qt = !0), p = a;
						break;
					case "defaultValue":
						a !== o && (Qt = !0), m = a;
						break;
					case "children": break;
					case "dangerouslySetInnerHTML":
						if (a != null) throw Error(i(91));
						break;
					default: a !== o && fp(e, t, s, a, r, o);
				}
				hn(e, p, m);
				return;
			case "option":
				for (var h in n) if (p = n[h], n.hasOwnProperty(h) && p != null && !r.hasOwnProperty(h)) switch (h) {
					case "selected":
						e.selected = !1;
						break;
					default: fp(e, t, h, null, r, p);
				}
				for (l in r) if (p = r[l], m = n[l], r.hasOwnProperty(l) && p !== m && (p != null || m != null)) switch (l) {
					case "selected":
						p !== m && (Qt = !0), e.selected = p && typeof p != "function" && typeof p != "symbol";
						break;
					default: fp(e, t, l, p, r, m);
				}
				return;
			case "img":
			case "link":
			case "area":
			case "base":
			case "br":
			case "col":
			case "embed":
			case "hr":
			case "keygen":
			case "meta":
			case "param":
			case "source":
			case "track":
			case "wbr":
			case "menuitem":
				for (var g in n) p = n[g], n.hasOwnProperty(g) && p != null && !r.hasOwnProperty(g) && fp(e, t, g, null, r, p);
				for (u in r) if (p = r[u], m = n[u], r.hasOwnProperty(u) && p !== m && (p != null || m != null)) switch (u) {
					case "children":
					case "dangerouslySetInnerHTML":
						if (p != null) throw Error(i(137, t));
						break;
					default: fp(e, t, u, p, r, m);
				}
				return;
			default: if (xn(t)) {
				for (var _ in n) p = n[_], n.hasOwnProperty(_) && p !== void 0 && !r.hasOwnProperty(_) && pp(e, t, _, void 0, r, p);
				for (d in r) p = r[d], m = n[d], !r.hasOwnProperty(d) || p === m || p === void 0 && m === void 0 || pp(e, t, d, p, r, m);
				return;
			}
		}
		for (var v in n) p = n[v], n.hasOwnProperty(v) && p != null && !r.hasOwnProperty(v) && fp(e, t, v, null, r, p);
		for (f in r) p = r[f], m = n[f], !r.hasOwnProperty(f) || p === m || p == null && m == null || fp(e, t, f, p, r, m);
	}
	function _p(e) {
		switch (e) {
			case "css":
			case "script":
			case "font":
			case "img":
			case "image":
			case "input":
			case "link": return !0;
			default: return !1;
		}
	}
	function vp() {
		if (typeof performance.getEntriesByType == "function") {
			for (var e = 0, t = 0, n = performance.getEntriesByType("resource"), r = 0; r < n.length; r++) {
				var i = n[r], a = i.transferSize, o = i.initiatorType, s = i.duration;
				if (a && s && _p(o)) {
					for (o = 0, s = i.responseEnd, r += 1; r < n.length; r++) {
						var c = n[r], l = c.startTime;
						if (l > s) break;
						var u = c.transferSize, d = c.initiatorType;
						u && _p(d) && (c = c.responseEnd, o += u * (c < s ? 1 : (s - l) / (c - l)));
					}
					if (--r, t += 8 * (a + o) / (i.duration / 1e3), e++, 10 < e) break;
				}
			}
			if (0 < e) return t / e / 1e6;
		}
		return navigator.connection && (e = navigator.connection.downlink, typeof e == "number") ? e : 5;
	}
	var yp = null, bp = null;
	function xp(e) {
		return e.nodeType === 9 ? e : e.ownerDocument;
	}
	function Sp(e) {
		switch (e) {
			case "http://www.w3.org/2000/svg": return 1;
			case "http://www.w3.org/1998/Math/MathML": return 2;
			default: return 0;
		}
	}
	function Cp(e, t) {
		if (e === 0) switch (t) {
			case "svg": return 1;
			case "math": return 2;
			default: return 0;
		}
		return e === 1 && t === "foreignObject" ? 0 : e;
	}
	function wp(e, t, n, r) {
		return n = xp(n).createElement(e), n[At] = r, n[jt] = t, mp(n, e, t), M(n), n;
	}
	function Tp(e, t) {
		return e === "textarea" || e === "noscript" || typeof t.children == "string" || typeof t.children == "number" || typeof t.children == "bigint" || typeof t.dangerouslySetInnerHTML == "object" && t.dangerouslySetInnerHTML !== null && t.dangerouslySetInnerHTML.__html != null;
	}
	var Ep = null;
	function Dp() {
		var e = window.event;
		return e && e.type === "popstate" ? e !== Ep && (Ep = e, !0) : (Ep = null, !1);
	}
	var Op = typeof setTimeout == "function" ? setTimeout : void 0, kp = typeof clearTimeout == "function" ? clearTimeout : void 0, Ap = typeof Promise == "function" ? Promise : void 0, jp = typeof requestAnimationFrame == "function" ? requestAnimationFrame : Op, H = typeof queueMicrotask == "function" ? queueMicrotask : Ap === void 0 ? Op : function(e) {
		return Ap.resolve(null).then(e).catch(Mp);
	};
	function Mp(e) {
		setTimeout(function() {
			throw e;
		});
	}
	function Np(e) {
		return e === "head";
	}
	function Pp(e, t) {
		var n = t, r = 0;
		do {
			var i = n.nextSibling;
			if (e.removeChild(n), i && i.nodeType === 8) {
				if (n = i.data, n === "/$" || n === "/&") {
					if (r === 0) {
						e.removeChild(i), Qh(t);
						return;
					}
					r--;
				} else if (n === "$" || n === "$?" || n === "$~" || n === "$!" || n === "&") r++;
				else if (n === "html") Om(e.ownerDocument.documentElement);
				else if (n === "head") {
					n = e.ownerDocument.head, Om(n);
					for (var a = n.firstChild; a;) {
						var o = a.nextSibling, s = a.nodeName;
						a[Lt] || s === "SCRIPT" || s === "STYLE" || s === "LINK" && a.rel.toLowerCase() === "stylesheet" || n.removeChild(a), a = o;
					}
				} else n === "body" && Om(e.ownerDocument.body);
			}
			n = i;
		} while (n);
		Qh(t);
	}
	function Fp(e, t) {
		var n = e;
		e = 0;
		do {
			var r = n.nextSibling;
			if (n.nodeType === 1 ? t ? (n._stashedDisplay = n.style.display, n.style.display = "none") : (n.style.display = n._stashedDisplay || "", n.getAttribute("style") === "" && n.removeAttribute("style")) : n.nodeType === 3 && (t ? (n._stashedText = n.nodeValue, n.nodeValue = "") : n.nodeValue = n._stashedText || ""), r && r.nodeType === 8) {
				if (n = r.data, n === "/$") {
					if (e === 0) break;
					e--;
				} else n !== "$" && n !== "$?" && n !== "$~" && n !== "$!" || e++;
			}
			n = r;
		} while (n);
	}
	function Ip(e, t, n) {
		if (t = CSS.escape(t) === t ? t : "r-" + btoa(t).replace(/=/g, ""), e.style.viewTransitionName = t, n != null && (e.style.viewTransitionClass = n), n = getComputedStyle(e), n.display === "inline") {
			if (t = e.getClientRects(), t.length === 1) var r = 1;
			else for (var i = r = 0; i < t.length; i++) {
				var a = t[i];
				0 < a.width && 0 < a.height && r++;
			}
			r === 1 && (e = e.style, e.display = t.length === 1 ? "inline-block" : "block", e.marginTop = "-" + n.paddingTop, e.marginBottom = "-" + n.paddingBottom);
		}
	}
	function Lp(e, t) {
		e = e.style, t = t.style;
		var n = t == null ? null : t.hasOwnProperty("viewTransitionName") ? t.viewTransitionName : t.hasOwnProperty("view-transition-name") ? t["view-transition-name"] : null;
		e.viewTransitionName = n == null || typeof n == "boolean" ? "" : ("" + n).trim(), n = t == null ? null : t.hasOwnProperty("viewTransitionClass") ? t.viewTransitionClass : t.hasOwnProperty("view-transition-class") ? t["view-transition-class"] : null, e.viewTransitionClass = n == null || typeof n == "boolean" ? "" : ("" + n).trim(), e.display === "inline-block" && (t == null ? e.display = e.margin = "" : (n = t.display, e.display = n == null || typeof n == "boolean" ? "" : n, n = t.margin, n == null ? (n = t.hasOwnProperty("marginTop") ? t.marginTop : t["margin-top"], e.marginTop = n == null || typeof n == "boolean" ? "" : n, t = t.hasOwnProperty("marginBottom") ? t.marginBottom : t["margin-bottom"], e.marginBottom = t == null || typeof t == "boolean" ? "" : t) : e.margin = n));
	}
	function Rp(e, t, n) {
		return n = n.ownerDocument.defaultView, {
			rect: e,
			abs: t.position === "absolute" || t.position === "fixed",
			clip: t.clipPath !== "none" || t.overflow !== "visible" || t.filter !== "none" || t.mask !== "none" || t.mask !== "none" || t.borderRadius !== "0px",
			view: 0 <= e.bottom && 0 <= e.right && e.top <= n.innerHeight && e.left <= n.innerWidth
		};
	}
	function zp(e) {
		return Rp(e.getBoundingClientRect(), getComputedStyle(e), e);
	}
	function Bp(e) {
		var t = e.getBoundingClientRect();
		t = new DOMRect(t.x + 2e4, t.y + 2e4, t.width, t.height);
		var n = getComputedStyle(e);
		return Rp(t, n, e);
	}
	function Vp(e) {
		return e.documentElement.clientHeight;
	}
	function Hp(e) {
		this.addEventListener("load", e), this.addEventListener("error", e);
	}
	function Up(e, t, n, r, i, a, o, s, c) {
		var l = t.nodeType === 9 ? t : t.ownerDocument;
		try {
			var u = l.startViewTransition({
				update: function() {
					var t = l.defaultView, n = t.navigation && t.navigation.transition, o = l.fonts.status;
					r();
					var s = [];
					if (o === "loaded" && (Vp(l), l.fonts.status === "loading" && s.push(l.fonts.ready)), o = s.length, e !== null) for (var c = e.suspenseyImages, u = 0, d = 0; d < c.length; d++) {
						var f = c[d];
						if (!f.complete) {
							var p = f.getBoundingClientRect();
							if (0 < p.bottom && 0 < p.right && p.top < t.innerHeight && p.left < t.innerWidth) {
								if (u += oh(f), u > lh) {
									s.length = o;
									break;
								}
								f = new Promise(Hp.bind(f)), s.push(f);
							}
						}
					}
					if (0 < s.length) return t = Promise.race([Promise.all(s), new Promise(function(e) {
						return setTimeout(e, 500);
					})]).then(i, i), (n ? Promise.allSettled([n.finished, t]) : t).then(a, a);
					if (i(), n) return n.finished.then(a, a);
					a();
				},
				types: n
			});
			l.__reactViewTransition = u;
			var d = [];
			return u.ready.then(function() {
				for (var e = l.documentElement.getAnimations({ subtree: !0 }), t = 0; t < e.length; t++) {
					var n = e[t], r = n.effect, i = r.pseudoElement;
					if (i != null && i.startsWith("::view-transition")) {
						d.push(n), n = r.getKeyframes();
						for (var a = i = void 0, s = !0, c = 0; c < n.length; c++) {
							var u = n[c], f = u.width;
							if (i === void 0) i = f;
							else if (i !== f) {
								s = !1;
								break;
							}
							if (f = u.height, a === void 0) a = f;
							else if (a !== f) {
								s = !1;
								break;
							}
							delete u.width, delete u.height, u.transform === "none" && delete u.transform;
						}
						s && i !== void 0 && a !== void 0 && (r.setKeyframes(n), s = getComputedStyle(r.target, r.pseudoElement), s.width !== i || s.height !== a) && (s = n[0], s.width = i, s.height = a, s = n[n.length - 1], s.width = i, s.height = a, r.setKeyframes(n));
					}
				}
				o();
			}, function(e) {
				l.__reactViewTransition === u && (l.__reactViewTransition = null);
				try {
					if (typeof e == "object" && e) switch (e.name) {
						case "InvalidStateError": (e.message === "View transition was skipped because document visibility state is hidden." || e.message === "Skipping view transition because document visibility state has become hidden." || e.message === "Skipping view transition because viewport size changed." || e.message === "Transition was aborted because of invalid state") && (e = null);
					}
					e !== null && c(e);
				} finally {
					r(), i(), o();
				}
			}), u.finished.finally(function() {
				for (var e = 0; e < d.length; e++) d[e].cancel();
				l.__reactViewTransition === u && (l.__reactViewTransition = null), s();
			}), u;
		} catch {
			return r(), i(), o(), null;
		}
	}
	function Wp(e, t) {
		this._scope = document.documentElement, this._selector = "::view-transition-" + e + "(" + t + ")";
	}
	Wp.prototype.animate = function(e, t) {
		return t = typeof t == "number" ? { duration: t } : D({}, t), t.pseudoElement = this._selector, this._scope.animate(e, t);
	}, Wp.prototype.getAnimations = function() {
		for (var e = this._scope, t = this._selector, n = e.getAnimations({ subtree: !0 }), r = [], i = 0; i < n.length; i++) {
			var a = n[i].effect;
			a !== null && a.target === e && a.pseudoElement === t && r.push(n[i]);
		}
		return r;
	}, Wp.prototype.getComputedStyle = function() {
		return getComputedStyle(this._scope, this._selector);
	};
	function Gp(e) {
		return {
			name: e,
			group: new Wp("group", e),
			imagePair: new Wp("image-pair", e),
			old: new Wp("old", e),
			new: new Wp("new", e)
		};
	}
	function Kp(e) {
		this._fragmentFiber = e, this._observers = this._eventListeners = null;
	}
	Kp.prototype.addEventListener = function(e, t, n) {
		var r = null, i = null;
		if (!(n != null && typeof n != "boolean" && (r = n.signal || null, r !== null && r.aborted))) {
			this._eventListeners === null && (this._eventListeners = []);
			var a = this._eventListeners;
			if (Zp(a, e, t, n) === -1) {
				var o = this, s = t;
				n != null && typeof n != "boolean" && !0 === n.once && (s = function(r) {
					o.removeEventListener(e, t, n), typeof t == "function" ? t.call(this, r) : t.handleEvent(r);
				}), r !== null && (i = o.removeEventListener.bind(o, e, t, n), r.addEventListener("abort", i, { once: !0 }), i = r.removeEventListener.bind(r, "abort", i)), r = Yp(n), a.push({
					type: e,
					listener: t,
					optionsOrUseCapture: n,
					attachedListener: s,
					cleanup: i
				}), p(this._fragmentFiber.child, !1, qp, e, s, r);
			}
			this._eventListeners = a;
		}
	};
	function qp(e, t, n, r) {
		return b(e).addEventListener(t, n, r), !1;
	}
	Kp.prototype.removeEventListener = function(e, t, n) {
		var r = this._eventListeners;
		if (r !== null && (t = Zp(r, e, t, n), t !== -1)) {
			var i = r[t];
			n = i.attachedListener;
			var a = i.cleanup;
			i = Yp(i.optionsOrUseCapture), p(this._fragmentFiber.child, !1, Jp, e, n, i), r.splice(t, 1), a !== null && a();
		}
	};
	function Jp(e, t, n, r) {
		return b(e).removeEventListener(t, n, r), !1;
	}
	function Yp(e) {
		return e != null && typeof e != "boolean" && (!0 === e.once || e.signal instanceof AbortSignal) ? {
			capture: e.capture,
			passive: e.passive
		} : e;
	}
	function Xp(e) {
		return e == null ? "c=0" : typeof e == "boolean" ? "c=" + (e ? "1" : "0") : "c=" + (e.capture ? "1" : "0");
	}
	function Zp(e, t, n, r) {
		if (e.length === 0) return -1;
		r = Xp(r);
		for (var i = 0; i < e.length; i++) {
			var a = e[i];
			if (a.type === t && a.listener === n && Xp(a.optionsOrUseCapture) === r) return i;
		}
		return -1;
	}
	Kp.prototype.dispatchEvent = function(e) {
		var t = h(this._fragmentFiber);
		if (t === null) return !0;
		t = b(t);
		var n = this._eventListeners;
		if (n !== null && 0 < n.length || !e.bubbles) {
			var r = t.nodeType === 9 ? t.createComment("") : document.createTextNode("");
			if (n) for (var i = 0; i < n.length; i++) {
				var a = n[i];
				r.addEventListener(a.type, a.attachedListener, Yp(a.optionsOrUseCapture));
			}
			if (t.appendChild(r), e = r.dispatchEvent(e), n) for (i = 0; i < n.length; i++) a = n[i], r.removeEventListener(a.type, a.attachedListener, Yp(a.optionsOrUseCapture));
			return t.removeChild(r), e;
		}
		return t.dispatchEvent(e);
	}, Kp.prototype.focus = function(e) {
		p(this._fragmentFiber.child, !0, Qp, e, void 0, void 0);
	};
	function Qp(e, t) {
		return e.tag !== 6 && (e = b(e), wm(e, t));
	}
	Kp.prototype.focusLast = function(e) {
		var t = [];
		p(this._fragmentFiber.child, !0, $p, t, void 0, void 0);
		for (var n = t.length - 1; 0 <= n && !Qp(t[n], e); n--);
	};
	function $p(e, t) {
		return t.push(e), !1;
	}
	Kp.prototype.blur = function() {
		var e = h(this._fragmentFiber);
		e !== null && (e = b(e), e = xp(e).activeElement, e !== null && p(this._fragmentFiber.child, !1, em, e, void 0, void 0));
	};
	function em(e, t) {
		return e.tag !== 6 && (e = b(e), e === t || e.contains(t) ? (t.blur(), !0) : !1);
	}
	Kp.prototype.observeUsing = function(e) {
		this._observers === null && (this._observers = /* @__PURE__ */ new Set()), this._observers.add(e), p(this._fragmentFiber.child, !1, tm, e, void 0, void 0);
	};
	function tm(e, t) {
		return e.tag === 6 || (e = b(e), t.observe(e)), !1;
	}
	Kp.prototype.unobserveUsing = function(e) {
		var t = this._observers;
		if (t !== null && t.has(e)) {
			t.delete(e), p(this._fragmentFiber.child, !1, nm, e, void 0, void 0);
			for (var n = t = 0; n < rm.length; n++) {
				var r = rm[n];
				r.fragmentInstance === this && r.observer === e ? e.unobserve(r.instance) : rm[t++] = r;
			}
			rm.length = t;
		}
	};
	function nm(e, t) {
		return e.tag === 6 || (e = b(e), t.unobserve(e)), !1;
	}
	var rm = [], im = !1;
	function am(e, t, n) {
		rm.push({
			fragmentInstance: e,
			observer: t,
			instance: n
		}), im || (im = !0, Tm(function() {
			im = !1;
			var e = rm;
			rm = [];
			for (var t = 0; t < e.length; t++) {
				var n = e[t];
				n.observer.unobserve(n.instance);
			}
		}));
	}
	Kp.prototype.getClientRects = function() {
		var e = [];
		return p(this._fragmentFiber.child, !1, om, e, void 0, void 0), e;
	};
	function om(e, t) {
		if (e.tag === 6) {
			e = e.stateNode;
			var n = e.ownerDocument.createRange();
			n.selectNodeContents(e), t.push.apply(t, n.getClientRects());
		} else e = b(e), t.push.apply(t, e.getClientRects());
		return !1;
	}
	Kp.prototype.getRootNode = function(e) {
		var t = h(this._fragmentFiber);
		return t === null ? this : b(t).getRootNode(e);
	}, Kp.prototype.compareDocumentPosition = function(e) {
		var t = h(this._fragmentFiber);
		if (t === null) return Node.DOCUMENT_POSITION_DISCONNECTED;
		var n = [];
		p(this._fragmentFiber.child, !1, $p, n, void 0, void 0);
		var r = b(t);
		if (n.length === 0) {
			if (n = r, _(this._fragmentFiber)) {
				a: {
					for (t = this._fragmentFiber.return; t !== null;) {
						if (t.tag === 4) {
							t = t.stateNode.containerInfo;
							break a;
						}
						if (t.tag === 3 || t.tag === 5 || t.tag === 27) break;
						t = t.return;
					}
					t = null;
				}
				t != null && (n = t);
			}
			t = this._fragmentFiber;
			var i = r = n.compareDocumentPosition(e);
			return n === e ? i = Node.DOCUMENT_POSITION_CONTAINS : r & Node.DOCUMENT_POSITION_CONTAINED_BY && (n = v(t)[1], n === null ? i = Node.DOCUMENT_POSITION_PRECEDING : (e = b(n).compareDocumentPosition(e), i = e === 0 || e & Node.DOCUMENT_POSITION_FOLLOWING ? Node.DOCUMENT_POSITION_FOLLOWING : Node.DOCUMENT_POSITION_PRECEDING)), i |= Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC;
		}
		t = b(n[0]), i = b(n[n.length - 1]);
		var a = _(this._fragmentFiber) ? t.parentElement : r;
		if (a == null) return Node.DOCUMENT_POSITION_DISCONNECTED;
		r = a.compareDocumentPosition(t) & Node.DOCUMENT_POSITION_CONTAINED_BY, a = a.compareDocumentPosition(i) & Node.DOCUMENT_POSITION_CONTAINED_BY;
		var o = t.compareDocumentPosition(e), s = i.compareDocumentPosition(e), c = o & Node.DOCUMENT_POSITION_CONTAINED_BY || s & Node.DOCUMENT_POSITION_CONTAINED_BY;
		return s = r && a && o & Node.DOCUMENT_POSITION_FOLLOWING && s & Node.DOCUMENT_POSITION_PRECEDING, t = r && t === e || a && i === e || c || s ? Node.DOCUMENT_POSITION_CONTAINED_BY : !r && t === e || !a && i === e ? Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC : o, t & Node.DOCUMENT_POSITION_DISCONNECTED || t & Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC || sm(t, this._fragmentFiber, n[0], n[n.length - 1], e) ? t : Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC;
	};
	function sm(e, t, n, r, i) {
		var a = Bt(i);
		if (e & Node.DOCUMENT_POSITION_CONTAINED_BY) {
			if (n = !!a) a: {
				for (; a !== null;) {
					if (a.tag === 7 && (a === t || a.alternate === t)) {
						n = !0;
						break a;
					}
					a = a.return;
				}
				n = !1;
			}
			return n;
		}
		if (e & Node.DOCUMENT_POSITION_CONTAINS) {
			if (a === null) return a = i.ownerDocument, i === a || i === a.documentElement || i === a.body;
			a: {
				for (a = t, t = h(t); a !== null;) {
					if (!(a.tag !== 5 && a.tag !== 3 && a.tag !== 27 || a !== t && a.alternate !== t)) {
						a = !0;
						break a;
					}
					a = a.return;
				}
				a = !1;
			}
			return a;
		}
		return e & Node.DOCUMENT_POSITION_PRECEDING ? ((t = !!a) && !(t = a === n) && (t = E(n, a, T), t === null ? t = !1 : (p(t, !0, C, a, n), a = x, x = null, t = a !== null)), t) : e & Node.DOCUMENT_POSITION_FOLLOWING ? ((t = !!a) && !(t = a === r) && (t = E(r, a, T), t === null ? t = !1 : (p(t, !0, w, a, r), a = x, S = x = null, t = a !== null)), t) : !1;
	}
	function cm(e, t) {
		var n = e.ownerDocument.createRange();
		n.selectNodeContents(e), e = n.getBoundingClientRect(), window.scrollTo(window.scrollX + e.left, t ? window.scrollY + e.top : window.scrollY + e.bottom - window.innerHeight);
	}
	Kp.prototype.scrollIntoView = function(e) {
		if (typeof e == "object") throw Error(i(566));
		var t = [];
		p(this._fragmentFiber.child, !1, $p, t, void 0, void 0);
		var n = !1 !== e;
		if (t.length === 0) {
			var r = v(this._fragmentFiber);
			if (r = n ? r[1] || r[0] || h(this._fragmentFiber) : r[0] || r[1], r === null) return;
			if (r.tag === 6) {
				e = b(r), cm(e, n);
				return;
			}
			if (r = b(r), r.nodeType !== 9) {
				if (r.nodeType === 11) {
					n = "host" in r ? r.host : null, n !== null && n.scrollIntoView(e);
					return;
				}
				r.scrollIntoView(e);
			}
		}
		for (r = n ? t.length - 1 : 0; r !== (n ? -1 : t.length);) {
			var a = t[r];
			a.tag === 6 ? (a = b(a), cm(a, n)) : b(a).scrollIntoView(e), r += n ? -1 : 1;
		}
	};
	function lm(e, t) {
		return e = b(e), um(e, t), !1;
	}
	function um(e, t) {
		e.reactFragments ??= /* @__PURE__ */ new Set(), e.reactFragments.add(t);
	}
	function dm(e, t) {
		var n = t._eventListeners;
		if (n !== null) for (var r = 0; r < n.length; r++) {
			var i = n[r];
			e.addEventListener(i.type, i.attachedListener, Yp(i.optionsOrUseCapture));
		}
		e.nodeType !== 3 && (n = t._observers, n !== null && n.forEach(function(n) {
			for (var r = 0, i = 0; i < rm.length; i++) {
				var a = rm[i];
				(a.fragmentInstance !== t || a.observer !== n || a.instance !== e) && (rm[r++] = a);
			}
			rm.length = r, n.observe(e);
		}), um(e, t));
	}
	function fm(e, t) {
		var n = t._eventListeners;
		if (n !== null) for (var r = 0; r < n.length; r++) {
			var i = n[r];
			e.removeEventListener(i.type, i.attachedListener, Yp(i.optionsOrUseCapture));
		}
		e.nodeType !== 3 && (n = t._observers, n !== null && n.forEach(function(n) {
			typeof n.rootMargin == "string" ? am(t, n, e) : n.unobserve(e);
		}), e.reactFragments != null && e.reactFragments.delete(t));
	}
	function pm(e) {
		var t = e.firstChild;
		for (t && t.nodeType === 10 && (t = t.nextSibling); t;) {
			var n = t;
			switch (t = t.nextSibling, n.nodeName) {
				case "HTML":
				case "HEAD":
				case "BODY":
					pm(n), zt(n);
					continue;
				case "SCRIPT":
				case "STYLE": continue;
				case "LINK": if (n.rel.toLowerCase() === "stylesheet") continue;
			}
			e.removeChild(n);
		}
	}
	function mm(e, t, n, r) {
		for (; e.nodeType === 1;) {
			var i = n;
			if (e.nodeName.toLowerCase() !== t.toLowerCase()) {
				if (!r && (e.nodeName !== "INPUT" || e.type !== "hidden")) break;
			} else if (!r) {
				if (t === "input" && e.type === "hidden") {
					var a = i.name == null ? null : "" + i.name;
					if (i.type === "hidden" && e.getAttribute("name") === a) return e;
				} else return e;
			} else if (!e[Lt]) switch (t) {
				case "meta":
					if (!e.hasAttribute("itemprop")) break;
					return e;
				case "link":
					if (a = e.getAttribute("rel"), a === "stylesheet" && e.hasAttribute("data-precedence") || a !== i.rel || e.getAttribute("href") !== (i.href == null || i.href === "" ? null : i.href) || e.getAttribute("crossorigin") !== (i.crossOrigin == null ? null : i.crossOrigin) || e.getAttribute("title") !== (i.title == null ? null : i.title)) break;
					return e;
				case "style":
					if (e.hasAttribute("data-precedence")) break;
					return e;
				case "script":
					if (a = e.getAttribute("src"), (a !== (i.src == null ? null : i.src) || e.getAttribute("type") !== (i.type == null ? null : i.type) || e.getAttribute("crossorigin") !== (i.crossOrigin == null ? null : i.crossOrigin)) && a && e.hasAttribute("async") && !e.hasAttribute("itemprop")) break;
					return e;
				default: return e;
			}
			if (e = bm(e.nextSibling), e === null) break;
		}
		return null;
	}
	function hm(e, t, n) {
		if (t === "") return null;
		for (; e.nodeType !== 3;) if ((e.nodeType !== 1 || e.nodeName !== "INPUT" || e.type !== "hidden") && !n || (e = bm(e.nextSibling), e === null)) return null;
		return e;
	}
	function gm(e, t) {
		for (; e.nodeType !== 8;) if ((e.nodeType !== 1 || e.nodeName !== "INPUT" || e.type !== "hidden") && !t || (e = bm(e.nextSibling), e === null)) return null;
		return e;
	}
	function _m(e) {
		return e.data === "$?" || e.data === "$~";
	}
	function vm(e) {
		return e.data === "$!" || e.data === "$?" && e.ownerDocument.readyState !== "loading";
	}
	function ym(e, t) {
		var n = e.ownerDocument;
		if (e.data === "$~") e._reactRetry = t;
		else if (e.data !== "$?" || n.readyState !== "loading") t();
		else {
			var r = function() {
				t(), n.removeEventListener("DOMContentLoaded", r);
			};
			n.addEventListener("DOMContentLoaded", r), e._reactRetry = r;
		}
	}
	function bm(e) {
		for (; e != null; e = e.nextSibling) {
			var t = e.nodeType;
			if (t === 1 || t === 3) break;
			if (t === 8) {
				if (t = e.data, t === "$" || t === "$!" || t === "$?" || t === "$~" || t === "&" || t === "F!" || t === "F") break;
				if (t === "/$" || t === "/&") return null;
			}
		}
		return e;
	}
	var xm = null;
	function Sm(e) {
		e = e.nextSibling;
		for (var t = 0; e;) {
			if (e.nodeType === 8) {
				var n = e.data;
				if (n === "/$" || n === "/&") {
					if (t === 0) return bm(e.nextSibling);
					t--;
				} else n !== "$" && n !== "$!" && n !== "$?" && n !== "$~" && n !== "&" || t++;
			}
			e = e.nextSibling;
		}
		return null;
	}
	function Cm(e) {
		e = e.previousSibling;
		for (var t = 0; e;) {
			if (e.nodeType === 8) {
				var n = e.data;
				if (n === "$" || n === "$!" || n === "$?" || n === "$~" || n === "&") {
					if (t === 0) return e;
					t--;
				} else n !== "/$" && n !== "/&" || t++;
			}
			e = e.previousSibling;
		}
		return null;
	}
	function wm(e, t) {
		function n() {
			r = !0;
		}
		if (e.ownerDocument.activeElement === e) return !0;
		var r = !1;
		try {
			e.ownerDocument.addEventListener("focus", n, !0), (e.focus || HTMLElement.prototype.focus).call(e, t);
		} finally {
			e.ownerDocument.removeEventListener("focus", n, !0);
		}
		return r;
	}
	function Tm(e) {
		jp(function() {
			jp(function(t) {
				return e(t);
			});
		});
	}
	function Em(e, t, n) {
		switch (t = xp(n), e) {
			case "html":
				if (e = t.documentElement, !e) throw Error(i(452));
				return e;
			case "head":
				if (e = t.head, !e) throw Error(i(453));
				return e;
			case "body":
				if (e = t.body, !e) throw Error(i(454));
				return e;
			default: throw Error(i(451));
		}
	}
	function Dm(e, t, n) {
		for (var r in n) {
			var i = n[r];
			n.hasOwnProperty(r) && i != null && fp(e, t, r, null, hp, i);
		}
		n.dangerouslySetInnerHTML != null && (e.textContent = ""), e.onclick === Tn && (e.onclick = null), zt(e);
	}
	function Om(e) {
		for (var t = e.attributes; t.length;) e.removeAttributeNode(t[0]);
		zt(e);
	}
	var U = /* @__PURE__ */ new Map(), km = /* @__PURE__ */ new Set();
	function Am(e) {
		if (typeof e.getRootNode == "function") {
			var t = e.getRootNode();
			if (t.nodeType === 9 || t.nodeType === 11) return t;
		}
		return e.nodeType === 9 ? e : e.ownerDocument;
	}
	var jm = Se.d;
	Se.d = {
		f: Mm,
		r: Nm,
		D: Im,
		C: Lm,
		L: Rm,
		m: zm,
		X: Vm,
		S: Bm,
		M: Hm
	};
	function Mm() {
		var e = jm.f(), t = Zd();
		return e || t;
	}
	function Nm(e) {
		var t = j(e);
		t !== null && t.tag === 5 && t.type === "form" ? uc(t) : jm.r(e);
	}
	var Pm = typeof document > "u" ? null : document;
	function Fm(e, t, n) {
		var r = Pm;
		if (r && typeof t == "string" && t) {
			var i = un(t);
			i = "link[rel=\"" + e + "\"][href=\"" + i + "\"]", typeof n == "string" && (i += "[crossorigin=\"" + n + "\"]"), km.has(i) || (km.add(i), e = {
				rel: e,
				crossOrigin: n,
				href: t
			}, r.querySelector(i) === null && (t = r.createElement("link"), mp(t, "link", e), M(t), r.head.appendChild(t)));
		}
	}
	function Im(e) {
		jm.D(e), Fm("dns-prefetch", e, null);
	}
	function Lm(e, t) {
		jm.C(e, t), Fm("preconnect", e, t);
	}
	function Rm(e, t, n) {
		jm.L(e, t, n);
		var r = Pm;
		if (r && e && t) {
			var i = "link[rel=\"preload\"][as=\"" + un(t) + "\"]";
			t === "image" && n && n.imageSrcSet ? (i += "[imagesrcset=\"" + un(n.imageSrcSet) + "\"]", typeof n.imageSizes == "string" && (i += "[imagesizes=\"" + un(n.imageSizes) + "\"]")) : i += "[href=\"" + un(e) + "\"]";
			var a = i;
			switch (t) {
				case "style":
					a = Wm(e);
					break;
				case "script": a = Jm(e);
			}
			if (!(U.has(a) || (e = D({
				rel: "preload",
				href: t === "image" && n && n.imageSrcSet ? void 0 : e,
				as: t
			}, n), U.set(a, e), r.querySelector(i) !== null || t === "style" && r.querySelector(Gm(a)) || t === "script" && r.querySelector(Ym(a))))) {
				var o = r.createElement("link");
				mp(o, "link", e), t === "style" && (o[Rt] = !0, o.onload = o.onerror = function() {
					Ut(o);
				}), M(o), r.head.appendChild(o);
			}
		}
	}
	function zm(e, t) {
		jm.m(e, t);
		var n = Pm;
		if (n && e) {
			var r = t && typeof t.as == "string" ? t.as : "script", i = "link[rel=\"modulepreload\"][as=\"" + un(r) + "\"][href=\"" + un(e) + "\"]", a = i;
			switch (r) {
				case "audioworklet":
				case "paintworklet":
				case "serviceworker":
				case "sharedworker":
				case "worker":
				case "script": a = Jm(e);
			}
			if (!U.has(a) && (e = D({
				rel: "modulepreload",
				href: e
			}, t), U.set(a, e), n.querySelector(i) === null)) {
				switch (r) {
					case "audioworklet":
					case "paintworklet":
					case "serviceworker":
					case "sharedworker":
					case "worker":
					case "script": if (n.querySelector(Ym(a))) return;
				}
				r = n.createElement("link"), mp(r, "link", e), M(r), n.head.appendChild(r);
			}
		}
	}
	function Bm(e, t, n) {
		jm.S(e, t, n);
		var r = Pm;
		if (r && e) {
			var i = Ht(r).hoistableStyles, a = Wm(e);
			t ||= "default";
			var o = i.get(a);
			if (!o) {
				var s = {
					loading: 0,
					preload: null
				};
				if (o = r.querySelector(Gm(a))) s.loading = 5;
				else {
					e = D({
						rel: "stylesheet",
						href: e,
						"data-precedence": t
					}, n), (n = U.get(a)) && Qm(e, n);
					var c = o = r.createElement("link");
					M(c), mp(c, "link", e), c._p = new Promise(function(e, t) {
						c.onload = e, c.onerror = t;
					}), c.addEventListener("load", function() {
						s.loading |= 1;
					}), c.addEventListener("error", function() {
						s.loading |= 2;
					}), s.loading |= 4, Zm(o, t, r);
				}
				o = {
					type: "stylesheet",
					instance: o,
					count: 1,
					state: s
				}, i.set(a, o);
			}
		}
	}
	function Vm(e, t) {
		jm.X(e, t);
		var n = Pm;
		if (n && e) {
			var r = Ht(n).hoistableScripts, i = Jm(e), a = r.get(i);
			a || (a = n.querySelector(Ym(i)), a || (e = D({
				src: e,
				async: !0
			}, t), (t = U.get(i)) && $m(e, t), a = n.createElement("script"), M(a), mp(a, "link", e), n.head.appendChild(a)), a = {
				type: "script",
				instance: a,
				count: 1,
				state: null
			}, r.set(i, a));
		}
	}
	function Hm(e, t) {
		jm.M(e, t);
		var n = Pm;
		if (n && e) {
			var r = Ht(n).hoistableScripts, i = Jm(e), a = r.get(i);
			a || (a = n.querySelector(Ym(i)), a || (e = D({
				src: e,
				async: !0,
				type: "module"
			}, t), (t = U.get(i)) && $m(e, t), a = n.createElement("script"), M(a), mp(a, "link", e), n.head.appendChild(a)), a = {
				type: "script",
				instance: a,
				count: 1,
				state: null
			}, r.set(i, a));
		}
	}
	function Um(e, t, n, r) {
		var a = (a = je.current) ? Am(a) : null;
		if (!a) throw Error(i(446));
		switch (e) {
			case "meta":
			case "title": return null;
			case "style": return typeof n.precedence == "string" && typeof n.href == "string" ? (n = Wm(n.href), t = Ht(a).hoistableStyles, r = t.get(n), r || (r = {
				type: "style",
				instance: null,
				count: 0,
				state: null
			}, t.set(n, r)), r) : {
				type: "void",
				instance: null,
				count: 0,
				state: null
			};
			case "link":
				if (n.rel === "stylesheet" && typeof n.href == "string" && typeof n.precedence == "string") {
					e = Wm(n.href);
					var o = Ht(a).hoistableStyles, s = o.get(e);
					if (s || (a = a.ownerDocument || a, s = {
						type: "stylesheet",
						instance: null,
						count: 0,
						state: {
							loading: 0,
							preload: null
						}
					}, o.set(e, s), (o = a.querySelector(Gm(e))) ? o._p || (s.instance = o, s.state.loading = 5) : (o = U.get(e), o || (o = {
						rel: "preload",
						as: "style",
						href: n.href,
						crossOrigin: n.crossOrigin,
						integrity: n.integrity,
						media: n.media,
						hrefLang: n.hrefLang,
						referrerPolicy: n.referrerPolicy
					}, U.set(e, o)), qm(a, e, o, s.state))), t && r === null) throw Error(i(528, ""));
					return s;
				}
				if (t && r !== null) throw Error(i(529, ""));
				return null;
			case "script": return t = n.async, n = n.src, typeof n == "string" && t && typeof t != "function" && typeof t != "symbol" ? (n = Jm(n), t = Ht(a).hoistableScripts, r = t.get(n), r || (r = {
				type: "script",
				instance: null,
				count: 0,
				state: null
			}, t.set(n, r)), r) : {
				type: "void",
				instance: null,
				count: 0,
				state: null
			};
			default: throw Error(i(444, e));
		}
	}
	function Wm(e) {
		return "href=\"" + un(e) + "\"";
	}
	function Gm(e) {
		return "link[rel=\"stylesheet\"][" + e + "]";
	}
	function Km(e) {
		return D({}, e, {
			"data-precedence": e.precedence,
			precedence: null
		});
	}
	function qm(e, t, n, r) {
		if (t = e.querySelector("link[rel=\"preload\"][as=\"style\"][" + t + "]")) {
			if (!0 !== t[Rt]) {
				r.loading = 1;
				return;
			}
		} else t = e.createElement("link"), t[Rt] = !0, t.onload = t.onerror = Ut.bind(null, t), mp(t, "link", n), M(t), e.head.appendChild(t);
		r.preload = t, t.addEventListener("load", function() {
			return r.loading |= 1;
		}), t.addEventListener("error", function() {
			return r.loading |= 2;
		});
	}
	function Jm(e) {
		return "[src=\"" + un(e) + "\"]";
	}
	function Ym(e) {
		return "script[async]" + e;
	}
	function Xm(e, t, n) {
		if (t.count++, t.instance === null) switch (t.type) {
			case "style":
				var r = e.querySelector("style[data-href~=\"" + un(n.href) + "\"]");
				if (r) return t.instance = r, M(r), r;
				var a = D({}, n, {
					"data-href": n.href,
					"data-precedence": n.precedence,
					href: null,
					precedence: null
				});
				return r = (e.ownerDocument || e).createElement("style"), M(r), mp(r, "style", a), Zm(r, n.precedence, e), t.instance = r;
			case "stylesheet":
				a = Wm(n.href);
				var o = e.querySelector(Gm(a));
				if (o) return t.state.loading |= 4, t.instance = o, M(o), o;
				r = Km(n), (a = U.get(a)) && Qm(r, a), o = (e.ownerDocument || e).createElement("link"), M(o);
				var s = o;
				return s._p = new Promise(function(e, t) {
					s.onload = e, s.onerror = t;
				}), mp(o, "link", r), t.state.loading |= 4, Zm(o, n.precedence, e), t.instance = o;
			case "script": return o = Jm(n.src), (a = e.querySelector(Ym(o))) ? (t.instance = a, M(a), a) : (r = n, (a = U.get(o)) && (r = D({}, n), $m(r, a)), e = e.ownerDocument || e, a = e.createElement("script"), M(a), mp(a, "link", r), e.head.appendChild(a), t.instance = a);
			case "void": return null;
			default: throw Error(i(443, t.type));
		}
		else t.type === "stylesheet" && !(t.state.loading & 4) && (r = t.instance, t.state.loading |= 4, Zm(r, n.precedence, e));
		return t.instance;
	}
	function Zm(e, t, n) {
		for (var r = n.querySelectorAll("link[rel=\"stylesheet\"][data-precedence],style[data-precedence]"), i = r.length ? r[r.length - 1] : null, a = i, o = 0; o < r.length; o++) {
			var s = r[o];
			if (s.dataset.precedence === t) a = s;
			else if (a !== i) break;
		}
		a ? a.parentNode.insertBefore(e, a.nextSibling) : (t = n.nodeType === 9 ? n.head : n, t.insertBefore(e, t.firstChild));
	}
	function Qm(e, t) {
		e.crossOrigin ??= t.crossOrigin, e.referrerPolicy ??= t.referrerPolicy, e.title ??= t.title;
	}
	function $m(e, t) {
		e.crossOrigin ??= t.crossOrigin, e.referrerPolicy ??= t.referrerPolicy, e.integrity ??= t.integrity;
	}
	var eh = null;
	function th(e, t, n) {
		if (eh === null) {
			var r = /* @__PURE__ */ new Map(), i = eh = /* @__PURE__ */ new Map();
			i.set(n, r);
		} else i = eh, r = i.get(n), r || (r = /* @__PURE__ */ new Map(), i.set(n, r));
		if (r.has(e)) return r;
		for (r.set(e, null), n = n.getElementsByTagName(e), i = 0; i < n.length; i++) {
			var a = n[i];
			if (!(a[Lt] || a[At] || e === "link" && a.getAttribute("rel") === "stylesheet") && a.namespaceURI !== "http://www.w3.org/2000/svg") {
				var o = a.getAttribute(t) || "";
				o = e + o;
				var s = r.get(o);
				s ? s.push(a) : r.set(o, [a]);
			}
		}
		return r;
	}
	function nh(e, t, n) {
		e = e.ownerDocument || e, e.head.insertBefore(n, t === "title" ? e.querySelector("head > title") : null);
	}
	function rh(e, t, n) {
		if (n === 1 || t.itemProp != null) return !1;
		switch (e) {
			case "meta":
			case "title": return !0;
			case "style":
				if (typeof t.precedence != "string" || typeof t.href != "string" || t.href === "") break;
				return !0;
			case "link":
				if (typeof t.rel != "string" || typeof t.href != "string" || t.href === "" || t.onLoad || t.onError) break;
				switch (t.rel) {
					case "stylesheet": return e = t.disabled, typeof t.precedence == "string" && e == null;
					default: return !0;
				}
			case "script": if (t.async && typeof t.async != "function" && typeof t.async != "symbol" && !t.onLoad && !t.onError && t.src && typeof t.src == "string") return !0;
		}
		return !1;
	}
	function ih(e, t) {
		return e === "img" && t.src != null && t.src !== "" && t.onLoad == null && t.loading !== "lazy";
	}
	function ah(e) {
		return !(e.type === "stylesheet" && !(e.state.loading & 3));
	}
	function oh(e) {
		return (e.width || 100) * (e.height || 100) * (typeof devicePixelRatio == "number" ? devicePixelRatio : 1) * .25;
	}
	function sh(e, t) {
		typeof t.decode == "function" && (e.imgCount++, t.complete || (e.imgBytes += oh(t), e.suspenseyImages.push(t)), e = ph.bind(e), t.decode().then(e, e));
	}
	function ch(e, t, n, r) {
		if (n.type === "stylesheet" && (typeof r.media != "string" || !1 !== matchMedia(r.media).matches) && !(n.state.loading & 4)) {
			if (n.instance === null) {
				var i = Wm(r.href), a = t.querySelector(Gm(i));
				if (a) {
					t = a._p, typeof t == "object" && t && typeof t.then == "function" && (e.count++, e = fh.bind(e), t.then(e, e)), n.state.loading |= 4, n.instance = a, M(a);
					return;
				}
				a = t.ownerDocument || t, r = Km(r), (i = U.get(i)) && Qm(r, i), a = a.createElement("link"), M(a);
				var o = a;
				o._p = new Promise(function(e, t) {
					o.onload = e, o.onerror = t;
				}), mp(a, "link", r), n.instance = a;
			}
			e.stylesheets === null && (e.stylesheets = /* @__PURE__ */ new Map()), e.stylesheets.set(n, t), (t = n.state.preload) && !(n.state.loading & 3) && (e.count++, n = fh.bind(e), t.addEventListener("load", n), t.addEventListener("error", n));
		}
	}
	var lh = 0;
	function uh(e, t) {
		return e.stylesheets && e.count === 0 && hh(e, e.stylesheets), 0 < e.count || 0 < e.imgCount ? function(n) {
			var r = setTimeout(function() {
				if (e.stylesheets && hh(e, e.stylesheets), e.unsuspend) {
					var t = e.unsuspend;
					e.unsuspend = null, t();
				}
			}, 6e4 + t);
			0 < e.imgBytes && lh === 0 && (lh = 62500 * vp());
			var i = setTimeout(function() {
				if (e.waitingForImages = !1, e.count === 0 && (e.stylesheets && hh(e, e.stylesheets), e.unsuspend)) {
					var t = e.unsuspend;
					e.unsuspend = null, t();
				}
			}, (e.imgBytes > lh ? 50 : 800) + t);
			return e.unsuspend = n, function() {
				e.unsuspend = null, clearTimeout(r), clearTimeout(i);
			};
		} : null;
	}
	function dh(e) {
		if (e.count === 0 && (e.imgCount === 0 || !e.waitingForImages)) {
			if (e.stylesheets) hh(e, e.stylesheets);
			else if (e.unsuspend) {
				var t = e.unsuspend;
				e.unsuspend = null, t();
			}
		}
	}
	function fh() {
		this.count--, dh(this);
	}
	function ph() {
		this.imgCount--, dh(this);
	}
	var mh = null;
	function hh(e, t) {
		e.stylesheets = null, e.unsuspend !== null && (e.count++, mh = /* @__PURE__ */ new Map(), t.forEach(gh, e), mh = null, fh.call(e));
	}
	function gh(e, t) {
		if (!(t.state.loading & 4)) {
			var n = mh.get(e);
			if (n) var r = n.get(null);
			else {
				n = /* @__PURE__ */ new Map(), mh.set(e, n);
				for (var i = e.querySelectorAll("link[data-precedence],style[data-precedence]"), a = 0; a < i.length; a++) {
					var o = i[a];
					(o.nodeName === "LINK" || o.getAttribute("media") !== "not all") && (n.set(o.dataset.precedence, o), r = o);
				}
				r && n.set(null, r);
			}
			i = t.instance, o = i.getAttribute("data-precedence"), a = n.get(o) || r, a === r && n.set(null, i), n.set(o, i), this.count++, r = fh.bind(this), i.addEventListener("load", r), i.addEventListener("error", r), a ? a.parentNode.insertBefore(i, a.nextSibling) : (e = e.nodeType === 9 ? e.head : e, e.insertBefore(i, e.firstChild)), t.state.loading |= 4;
		}
	}
	var _h = {
		$$typeof: oe,
		Provider: null,
		Consumer: null,
		_currentValue: Ce,
		_currentValue2: Ce,
		_threadCount: 0
	};
	function vh(e, t, n, r, i, a, o, s, c) {
		this.tag = 1, this.containerInfo = e, this.pingCache = this.current = this.pendingChildren = null, this.timeoutHandle = -1, this.callbackNode = this.next = this.pendingContext = this.context = this.cancelPendingCommit = null, this.callbackPriority = 0, this.expirationTimes = bt(-1), this.entangledLanes = this.shellSuspendCounter = this.errorRecoveryDisabledLanes = this.expiredLanes = this.warmLanes = this.pingedLanes = this.suspendedLanes = this.pendingLanes = 0, this.entanglements = bt(0), this.hiddenUpdates = bt(null), this.identifierPrefix = r, this.onUncaughtError = i, this.onCaughtError = a, this.onRecoverableError = o, this.pooledCache = null, this.pooledCacheLanes = 0, this.formState = c, this.transitionTypes = null, this.incompleteTransitions = /* @__PURE__ */ new Map();
	}
	function yh(e, t, n, r, i, a, o, s, c, l, u, d) {
		return e = new vh(e, t, n, o, c, l, u, d, s), t = 1, !0 === a && (t |= 24), a = Ri(3, null, null, t), e.current = a, a.stateNode = e, t = Ra(), t.refCount++, e.pooledCache = t, t.refCount++, a.memoizedState = {
			element: r,
			isDehydrated: n,
			cache: t
		}, xo(a), e;
	}
	function bh(e) {
		return e ? (e = Ii, e) : Ii;
	}
	function xh(e, t, n, r, i, a) {
		i = bh(i), r.context === null ? r.context = i : r.pendingContext = i, r = Co(t), r.payload = { element: n }, a = a === void 0 ? null : a, a !== null && (r.callback = a), n = wo(e, r, t), n !== null && (Kd(n, e, t), To(n, e, t));
	}
	function Sh(e, t) {
		if (e = e.memoizedState, e !== null && e.dehydrated !== null) {
			var n = e.retryLane;
			e.retryLane = n !== 0 && n < t ? n : t;
		}
	}
	function Ch(e, t) {
		Sh(e, t), (e = e.alternate) && Sh(e, t);
	}
	function wh(e) {
		if (e.tag === 13 || e.tag === 31) {
			var t = Ni(e, 67108864);
			t !== null && Kd(t, e, 67108864), Ch(e, 67108864);
		}
	}
	function Th(e) {
		if (e.tag === 13 || e.tag === 31) {
			var t = Ud();
			t = Tt(t);
			var n = Ni(e, t);
			n !== null && Kd(n, e, t), Ch(e, t);
		}
	}
	var Eh = !0;
	function Dh(e, t, n, r) {
		var i = k.T;
		k.T = null;
		var a = Se.p;
		try {
			Se.p = 2, kh(e, t, n, r);
		} finally {
			Se.p = a, k.T = i;
		}
	}
	function Oh(e, t, n, r) {
		var i = k.T;
		k.T = null;
		var a = Se.p;
		try {
			Se.p = 8, kh(e, t, n, r);
		} finally {
			Se.p = a, k.T = i;
		}
	}
	function kh(e, t, n, r) {
		if (Eh) {
			var i = Ah(r);
			if (i === null) rp(e, t, r, jh, n), Hh(e, r);
			else if (Wh(i, e, t, n, r)) r.stopPropagation();
			else if (Hh(e, r), t & 4 && -1 < Vh.indexOf(e)) {
				for (; i !== null;) {
					var a = j(i);
					if (a !== null) switch (a.tag) {
						case 3:
							if (a = a.stateNode, a.current.memoizedState.isDehydrated) {
								var o = mt(a.pendingLanes);
								if (o !== 0) {
									var s = a;
									for (s.pendingLanes |= 2, s.entangledLanes |= 2; o;) {
										var c = 1 << 31 - st(o);
										s.entanglements[1] |= c, o &= ~c;
									}
									Lf(a), !(ud & 6) && (Od = Ye() + 500, Rf(0, !1));
								}
							}
							break;
						case 31:
						case 13: s = Ni(a, 2), s !== null && Kd(s, a, 2), Zd(), Ch(a, 2);
					}
					if (a = Ah(r), a === null && rp(e, t, r, jh, n), a === i) break;
					i = a;
				}
				i !== null && r.stopPropagation();
			} else rp(e, t, r, null, n);
		}
	}
	function Ah(e) {
		return e = Dn(e), Mh(e);
	}
	var jh = null;
	function Mh(e) {
		if (jh = null, e = Bt(e), e !== null) {
			var t = o(e);
			if (t === null) e = null;
			else {
				var n = t.tag;
				if (n === 13) {
					if (e = s(t), e !== null) return e;
					e = null;
				} else if (n === 31) {
					if (e = c(t), e !== null) return e;
					e = null;
				} else if (n === 3) {
					if (t.stateNode.current.memoizedState.isDehydrated) return t.tag === 3 ? t.stateNode.containerInfo : null;
					e = null;
				} else t !== e && (e = null);
			}
		}
		return jh = e, null;
	}
	function Nh(e) {
		switch (e) {
			case "beforetoggle":
			case "cancel":
			case "click":
			case "close":
			case "contextmenu":
			case "copy":
			case "cut":
			case "auxclick":
			case "dblclick":
			case "dragend":
			case "dragstart":
			case "drop":
			case "focusin":
			case "focusout":
			case "input":
			case "invalid":
			case "keydown":
			case "keypress":
			case "keyup":
			case "mousedown":
			case "mouseup":
			case "paste":
			case "pause":
			case "play":
			case "pointercancel":
			case "pointerdown":
			case "pointerup":
			case "ratechange":
			case "reset":
			case "seeked":
			case "submit":
			case "toggle":
			case "touchcancel":
			case "touchend":
			case "touchstart":
			case "volumechange":
			case "change":
			case "selectionchange":
			case "textInput":
			case "compositionstart":
			case "compositionend":
			case "compositionupdate":
			case "beforeblur":
			case "afterblur":
			case "beforeinput":
			case "blur":
			case "fullscreenchange":
			case "fullscreenerror":
			case "focus":
			case "hashchange":
			case "popstate":
			case "select":
			case "selectstart": return 2;
			case "drag":
			case "dragenter":
			case "dragexit":
			case "dragleave":
			case "dragover":
			case "mousemove":
			case "mouseout":
			case "mouseover":
			case "pointermove":
			case "pointerout":
			case "pointerover":
			case "resize":
			case "scroll":
			case "touchmove":
			case "wheel":
			case "mouseenter":
			case "mouseleave":
			case "pointerenter":
			case "pointerleave": return 8;
			case "message": switch (Xe()) {
				case Ze: return 2;
				case Qe: return 8;
				case $e:
				case et: return 32;
				case tt: return 268435456;
				default: return 32;
			}
			default: return 32;
		}
	}
	var Ph = !1, Fh = null, Ih = null, Lh = null, Rh = /* @__PURE__ */ new Map(), zh = /* @__PURE__ */ new Map(), Bh = [], Vh = "mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset".split(" ");
	function Hh(e, t) {
		switch (e) {
			case "focusin":
			case "focusout":
				Fh = null;
				break;
			case "dragenter":
			case "dragleave":
				Ih = null;
				break;
			case "mouseover":
			case "mouseout":
				Lh = null;
				break;
			case "pointerover":
			case "pointerout":
				Rh.delete(t.pointerId);
				break;
			case "gotpointercapture":
			case "lostpointercapture": zh.delete(t.pointerId);
		}
	}
	function Uh(e, t, n, r, i, a) {
		return e === null || e.nativeEvent !== a ? (e = {
			blockedOn: t,
			domEventName: n,
			eventSystemFlags: r,
			nativeEvent: a,
			targetContainers: [i]
		}, t !== null && (t = j(t), t !== null && wh(t)), e) : (e.eventSystemFlags |= r, t = e.targetContainers, i !== null && t.indexOf(i) === -1 && t.push(i), e);
	}
	function Wh(e, t, n, r, i) {
		switch (t) {
			case "focusin": return Fh = Uh(Fh, e, t, n, r, i), !0;
			case "dragenter": return Ih = Uh(Ih, e, t, n, r, i), !0;
			case "mouseover": return Lh = Uh(Lh, e, t, n, r, i), !0;
			case "pointerover":
				var a = i.pointerId;
				return Rh.set(a, Uh(Rh.get(a) || null, e, t, n, r, i)), !0;
			case "gotpointercapture": return a = i.pointerId, zh.set(a, Uh(zh.get(a) || null, e, t, n, r, i)), !0;
		}
		return !1;
	}
	function Gh(e) {
		var t = Bt(e.target);
		if (t !== null) {
			var n = o(t);
			if (n !== null) {
				if (t = n.tag, t === 13) {
					if (t = s(n), t !== null) {
						e.blockedOn = t, Ot(e.priority, function() {
							Th(n);
						});
						return;
					}
				} else if (t === 31) {
					if (t = c(n), t !== null) {
						e.blockedOn = t, Ot(e.priority, function() {
							Th(n);
						});
						return;
					}
				} else if (t === 3 && n.stateNode.current.memoizedState.isDehydrated) {
					e.blockedOn = n.tag === 3 ? n.stateNode.containerInfo : null;
					return;
				}
			}
		}
		e.blockedOn = null;
	}
	function Kh(e) {
		if (e.blockedOn !== null) return !1;
		for (var t = e.targetContainers; 0 < t.length;) {
			var n = Ah(e.nativeEvent);
			if (n === null) {
				n = e.nativeEvent;
				var r = new n.constructor(n.type, n);
				En = r, n.target.dispatchEvent(r), En = null;
			} else return t = j(n), t !== null && wh(t), e.blockedOn = n, !1;
			t.shift();
		}
		return !0;
	}
	function qh(e, t, n) {
		Kh(e) && n.delete(t);
	}
	function Jh() {
		Ph = !1, Fh !== null && Kh(Fh) && (Fh = null), Ih !== null && Kh(Ih) && (Ih = null), Lh !== null && Kh(Lh) && (Lh = null), Rh.forEach(qh), zh.forEach(qh);
	}
	function Yh(e, n) {
		e.blockedOn === n && (e.blockedOn = null, Ph || (Ph = !0, t.unstable_scheduleCallback(t.unstable_NormalPriority, Jh)));
	}
	var Xh = null;
	function Zh(e) {
		Xh !== e && (Xh = e, t.unstable_scheduleCallback(t.unstable_NormalPriority, function() {
			Xh === e && (Xh = null);
			for (var t = 0; t < e.length; t += 3) {
				var n = e[t], r = e[t + 1], i = e[t + 2];
				if (typeof r != "function") {
					if (Mh(r || n) === null) continue;
					break;
				}
				var a = j(n);
				a !== null && (e.splice(t, 3), t -= 3, cc(a, {
					pending: !0,
					data: i,
					method: n.method,
					action: r
				}, r, i));
			}
		}));
	}
	function Qh(e) {
		function t(t) {
			return Yh(t, e);
		}
		Fh !== null && Yh(Fh, e), Ih !== null && Yh(Ih, e), Lh !== null && Yh(Lh, e), Rh.forEach(t), zh.forEach(t);
		for (var n = 0; n < Bh.length; n++) {
			var r = Bh[n];
			r.blockedOn === e && (r.blockedOn = null);
		}
		for (; 0 < Bh.length && (n = Bh[0], n.blockedOn === null);) Gh(n), n.blockedOn === null && Bh.shift();
		if (n = (e.ownerDocument || e).$$reactFormReplay, n != null) for (r = 0; r < n.length; r += 3) {
			var i = n[r], a = n[r + 1], o = i[jt] || null;
			if (typeof a == "function") o || Zh(n);
			else if (o) {
				var s = null;
				if (a && a.hasAttribute("formAction")) {
					if (i = a, o = a[jt] || null) s = o.formAction;
					else if (Mh(i) !== null) continue;
				} else s = o.action;
				typeof s == "function" ? n[r + 1] = s : (n.splice(r, 3), r -= 3), Zh(n);
			}
		}
	}
	function $h() {
		function e(e) {
			e.canIntercept && e.info === "react-transition" && e.intercept({
				handler: function() {
					return new Promise(function(e) {
						return i = e;
					});
				},
				focusReset: "manual",
				scroll: "manual"
			});
		}
		function t() {
			i !== null && (i(), i = null), r || setTimeout(n, 20);
		}
		function n() {
			if (!r && !navigation.transition) {
				var e = navigation.currentEntry;
				e && e.url != null && navigation.navigate(e.url, {
					state: e.getState(),
					info: "react-transition",
					history: "replace"
				});
			}
		}
		if (typeof navigation == "object") {
			var r = !1, i = null;
			return navigation.addEventListener("navigate", e), navigation.addEventListener("navigatesuccess", t), navigation.addEventListener("navigateerror", t), setTimeout(n, 100), function() {
				r = !0, navigation.removeEventListener("navigate", e), navigation.removeEventListener("navigatesuccess", t), navigation.removeEventListener("navigateerror", t), i !== null && (i(), i = null);
			};
		}
	}
	function eg(e) {
		this._internalRoot = e;
	}
	tg.prototype.render = eg.prototype.render = function(e) {
		var t = this._internalRoot;
		if (t === null) throw Error(i(409));
		var n = t.current;
		xh(n, Ud(), e, t, null, null);
	}, tg.prototype.unmount = eg.prototype.unmount = function() {
		var e = this._internalRoot;
		if (e !== null) {
			this._internalRoot = null;
			var t = e.containerInfo;
			xh(e.current, 2, null, e, null, null), Zd(), t[Mt] = null;
		}
	};
	function tg(e) {
		this._internalRoot = e;
	}
	tg.prototype.unstable_scheduleHydration = function(e) {
		if (e) {
			var t = Dt();
			e = {
				blockedOn: null,
				target: e,
				priority: t
			};
			for (var n = 0; n < Bh.length && t !== 0 && t < Bh[n].priority; n++);
			Bh.splice(n, 0, e), n === 0 && Gh(e);
		}
	};
	var ng = n.version;
	if (ng !== "19.3.1") throw Error(i(527, ng, "19.3.1"));
	Se.findDOMNode = function(e) {
		var t = e._reactInternals;
		if (t === void 0) throw typeof e.render == "function" ? Error(i(188)) : (e = Object.keys(e).join(","), Error(i(268, e)));
		return e = u(t), e = e === null ? null : d(e), e = e === null ? null : e.stateNode, e;
	};
	var rg = {
		bundleType: 0,
		version: "19.3.1",
		rendererPackageName: "react-dom",
		currentDispatcherRef: k,
		reconcilerVersion: "19.3.1"
	};
	if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < "u") {
		var ig = __REACT_DEVTOOLS_GLOBAL_HOOK__;
		if (!ig.isDisabled && ig.supportsFiber) try {
			it = ig.inject(rg), at = ig;
		} catch {}
	}
	e.createRoot = function(e, t) {
		if (!a(e)) throw Error(i(299));
		var n = !1, r = "", o = jc, s = Mc, c = Nc;
		return t != null && (!0 === t.unstable_strictMode && (n = !0), t.identifierPrefix !== void 0 && (r = t.identifierPrefix), t.onUncaughtError !== void 0 && (o = t.onUncaughtError), t.onCaughtError !== void 0 && (s = t.onCaughtError), t.onRecoverableError !== void 0 && (c = t.onRecoverableError)), t = yh(e, 1, !1, null, null, n, r, null, o, s, c, $h), e[Mt] = t.current, tp(e), new eg(t);
	};
})), v = /* @__PURE__ */ s(((e, t) => {
	function n() {
		if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < "u" && typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE == "function") try {
			__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(n);
		} catch (e) {
			console.error(e);
		}
	}
	n(), t.exports = _();
}));
// ../../../../modules/ts/tslogger/dist/delivery-core.js
function y(e) {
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
var b = o((() => {})), x, S, C, w, T, E, D = o((() => {
	b(), x = 0, {configureLogging: S, reportLogFailure: C, configuredContext: w, configuredTarget: T, deliverRecord: E} = y({
		writeError: (e) => {
			console.error(e);
		},
		runInSinkScope: (e) => {
			x++;
			try {
				return e();
			} finally {
				x--;
			}
		},
		inSinkScope: () => x > 0
	});
}));
// ../../../../modules/ts/tslogger/dist/redaction.js
function ee(e) {
	return e.replace(ie, (e, t, n) => `${t}${n}:${te}@`).replace(ae, (e, t) => `${t}${te}@`).replace(ne, te);
}
function O(e) {
	try {
		return JSON.parse(JSON.stringify(e, (e, t) => typeof t == "string" ? ee(t) : typeof t == "bigint" ? ee(t.toString()) : t));
	} catch {
		return oe;
	}
}
var te, ne, re, ie, ae, oe, se = o((() => {
	te = "[REDACTED]", ne = /* @__PURE__ */ RegExp("(?:gh[pousr]_[A-Za-z0-9]{16,}|github_pat_[A-Za-z0-9_]{20,}|AKIA[0-9A-Z]{16}|xox[baprs]-[A-Za-z0-9-]{10,}|-----BEGIN[ A-Z]*PRIVATE KEY(?:-----[^-]{0,4096})?|Bearer\\s+[A-Za-z0-9._~+/-]{20,})", "g"), re = "[a-zA-Z][a-zA-Z0-9+.\\-]{0,31}://", ie = RegExp("(" + re + ")([^/\\s:@]+):([^/\\s@]+)@", "g"), ae = RegExp("(" + re + ")([^/\\s:@]{20,})@", "g"), oe = "[unserializable]";
}));
// ../../../../modules/ts/tslogger/dist/browser-log.js
function ce(e) {
	let t = fe.exec(e);
	if (t) return {
		func: (t[1] || "anonymous").trim(),
		line: parseInt(t[2], 10) || 0
	};
	let n = pe.exec(e);
	return n ? {
		func: (n[1] || "anonymous").trim(),
		line: parseInt(n[2], 10) || 0
	} : {
		func: "Unknown",
		line: 0
	};
}
function le(e) {
	let t = (/* @__PURE__ */ Error()).stack;
	if (!t) return {
		func: "Unknown",
		line: 0
	};
	let n = t.split("\n").filter((e) => e.trim() !== "");
	return n.length > 0 && !/^\s*at\s/.test(n[0]) && !n[0].includes("@") && n.shift(), ce(n[3 + e] ?? n[n.length - 1] ?? "");
}
function ue(e, t, n) {
	try {
		let r = ee(String(e)), { func: i, line: a } = le(n.depth ?? 0), o = n.context || w() || "browser";
		E(Object.freeze({
			message: r,
			level: t,
			target: n.target ?? "default",
			component: n.component || i,
			context: o,
			source: i,
			line: a,
			...n.data ? { data: Object.freeze({ ...n.data }) } : {}
		}));
	} catch {
		C("record delivery");
	}
}
function de(e, t = "info", n = {}) {
	ue(e, t, n);
}
var fe, pe, me = o((() => {
	D(), se(), fe = /^\s*at\s+(?:(.+?)\s+\()?(?:.*?):(\d+):\d+\)?\s*$/, pe = /^(.*?)@.*?:(\d+):\d+\s*$/;
})), he, ge, _e, ve = o((() => {
	he = {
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
	}, ge = {
		debug: 10,
		verbose: 15,
		info: 20,
		success: 25,
		warning: 30,
		error: 40
	}, _e = [
		"debug",
		"verbose",
		"info"
	];
}));
// ../../../../modules/ts/tslogger/dist/browser-sink.js
function ye(e, t) {
	let n = globalThis;
	return n.navigator?.sendBeacon && n.Blob && n.navigator.sendBeacon(e, new n.Blob([t], { type: "application/json" })) ? !0 : n.fetch ? (n.fetch(e, {
		method: "POST",
		keepalive: !0,
		headers: { "content-type": "application/json" },
		body: t
	}).catch(() => C("beacon fetch")), !0) : !1;
}
function be(e) {
	if (e === void 0) return ge.info;
	if (!_e.includes(e)) throw RangeError("Unknown sink log level.");
	return ge[e];
}
function xe(e, t) {
	let n = {
		level: t,
		context: e.context,
		component: e.component,
		source: e.source,
		line: e.line,
		target: e.target,
		message: e.message.slice(0, we)
	};
	if (e.data) {
		let t = JSON.stringify({
			...n,
			data: O(e.data)
		});
		if (t.length <= Te) return t;
	}
	return JSON.stringify(n);
}
function k(e) {
	if (typeof e.endpoint != "string" || !e.endpoint) throw TypeError("endpoint must be a non-empty string.");
	let t = be(e.level), n = e.transport ?? ye;
	return (r) => {
		let i = he[r.level];
		ge[i] < t || n(e.endpoint, xe(r, i)) === !1 && C("beacon transport");
	};
}
function Se() {
	return (e) => {
		let t = he[e.level];
		console[Ee[t]](`[${e.component}] ${t.toUpperCase()}: ${e.message}`);
	};
}
function Ce(e) {
	let t = [k({
		endpoint: e.endpoint,
		level: e.level
	})];
	e.console && t.push(Se());
	let n = e.context || "browser";
	S({
		context: () => n,
		sinks: t
	});
}
var we, Te, Ee, De = o((() => {
	D(), me(), ve(), se(), we = 1e3, Te = 6e4, Ee = {
		info: "info",
		success: "info",
		warning: "warn",
		error: "error",
		verbose: "debug",
		debug: "debug"
	};
}));
// ../../../../modules/ts/tslogger/dist/browser-errors.js
function Oe(e) {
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
function ke(e, t = {}) {
	let n = Oe(e), r = {
		...t.data,
		error_name: n.name
	};
	n.stack && (r.stack = ee(n.stack)), t.componentStack && (r.component_stack = ee(t.componentStack)), ue(`${n.name}: ${n.message}`, t.level ?? "error", {
		component: t.source ?? "browser",
		target: t.target,
		data: r
	});
}
function Ae(e = globalThis) {
	let t = je.get(e);
	if (t) return t;
	let n = (e) => {
		ke(e.error ?? e.message ?? "Script error", {
			source: "window.onerror",
			data: {
				filename: typeof e.filename == "string" ? ee(e.filename) : void 0,
				lineno: e.lineno,
				colno: e.colno
			}
		});
	}, r = (e) => {
		ke(e.reason ?? "Unhandled promise rejection", { source: "window.unhandledrejection" });
	};
	e.addEventListener("error", n), e.addEventListener("unhandledrejection", r);
	let i = () => {
		e.removeEventListener("error", n), e.removeEventListener("unhandledrejection", r), je.delete(e);
	};
	return je.set(e, i), i;
}
var je, Me = o((() => {
	me(), se(), je = /* @__PURE__ */ new WeakMap();
})), Ne = o((() => {
	D(), se(), me(), De(), Me();
})), Pe = o((() => {
	Ne();
})), Fe = v();
Pe();
var Ie = {
	endpoint: "/api/client-log",
	context: "synapse.page"
}, Le, Re, ze, Be, Ve, He = o((() => {
	Le = "web/config/site.json", Re = [
		"foundation/frontend/src",
		"_modules/ts/tslogger/browser.ts",
		"_modules/ts/tslogger/src",
		"_modules/ts/tslogger/dist",
		"config/paths.json",
		"web/config",
		"brand-media/site/portal-master.png"
	], ze = {
		palimpsest: {
			dir: "web/pages/palimpsest",
			output_dir: "dist",
			version: "web/pages/palimpsest/dist/version.json"
		},
		synapse: {
			dir: "web/pages/synapse",
			output_dir: "dist",
			version: "web/pages/synapse/dist/version.json"
		},
		myelindrite: {
			dir: "web/pages/myelindrite",
			output_dir: "dist",
			version: "web/pages/myelindrite/dist/version.json"
		},
		telemetry: {
			dir: "web/pages/telemetry",
			output_dir: "dist",
			version: "web/pages/telemetry/dist/version.json"
		}
	}, Be = /*#__PURE__*/ JSON.parse("{\"palimpsest\":{\"page\":\"web/pages/palimpsest/mockup/Palimpsest.dc.html\",\"endpoint\":\"web/pages/palimpsest/mockup/mock-endpoint.js\",\"api\":\"web/pages/palimpsest/config/api.legacy.json\",\"sources\":\"web/pages/palimpsest/config/sources.legacy.json\",\"strings\":\"web/pages/palimpsest/config/page-text.json\",\"help\":\"web/pages/palimpsest/config/help.config.json\",\"page_config\":\"web/pages/palimpsest/config/page.legacy.json\",\"showcase_data\":\"web/pages/palimpsest/config/showcase-data.legacy.json\",\"historical_adapter_capture\":\"web/pages/palimpsest/config/adapter-status-handoff.legacy.json\",\"presentation_series\":\"web/pages/palimpsest/config/usage-series.legacy.json\",\"client_log\":\"web/pages/palimpsest/config/client-log.json\",\"dir\":\"web/pages/palimpsest/\",\"post_api\":\"web/pages/palimpsest/config/data/post_api/\",\"capture_source\":{\"source\":\"json\",\"routes\":{},\"json\":\"web/pages/palimpsest/config/data/post_api/\",\"scenario\":\"web/pages/palimpsest/config/data/scenario/\",\"api\":\"/api\"},\"data\":{\"agent\":\"web/pages/palimpsest/config/agent.json\",\"claude\":\"web/pages/palimpsest/config/claude.json\",\"cli\":\"web/pages/palimpsest/config/cli.json\",\"corpus\":\"web/pages/palimpsest/config/corpus.json\",\"forensics\":\"web/pages/palimpsest/config/forensics.json\",\"health\":\"web/pages/palimpsest/config/health.json\",\"operations\":\"web/pages/palimpsest/config/operations.json\",\"provider-usage\":\"web/pages/palimpsest/config/provider-usage.json\",\"routes\":\"web/pages/palimpsest/config/routes.json\",\"synapse\":\"web/pages/palimpsest/config/synapse.json\",\"usage\":\"web/pages/palimpsest/config/usage.json\"},\"captures\":{\"usage-summary\":[\"usage\",\"summary\"],\"usage-daily-state\":[\"usage\",\"daily-state\"],\"projects\":[\"usage\",\"projects\"],\"usage-project-daily-by-scope\":[\"usage\",\"project-daily-by-scope\"],\"usage-calendar\":[\"usage\",\"calendar\"],\"usage-flow\":[\"usage\",\"flow\"],\"usage-models\":[\"usage\",\"models\"],\"usage-model-prices\":[\"usage\",\"model-prices\"],\"usage-daily-by-lane\":[\"usage\",\"daily-by-lane\"],\"usage-daily-by-lane-series\":[\"usage\",\"daily-by-lane-series\"],\"usage-cost-by-provider\":[\"usage\",\"cost-by-provider\"],\"usage-cost-by-provider-series\":[\"usage\",\"cost-by-provider-series\"],\"usage-day-models\":[\"usage\",\"day-models\"],\"usage-day-models-by-date\":[\"usage\",\"day-models-by-date\"],\"usage-daily\":[\"usage\",\"daily\"],\"usage-burn\":[\"usage\",\"burn\"],\"adapter-status\":[\"operations\",\"adapter-status\"],\"import-runs\":[\"operations\",\"import-runs\"],\"component-health\":[\"operations\",\"component-health\"],\"sweeps\":[\"operations\",\"sweeps\"],\"agent-sessions\":[\"agent\",\"sessions\"],\"provider-usage-latest\":[\"provider-usage\",\"latest\"],\"claude-rate-limits-live\":[\"cli\",\"rate-limits-live\",\"claude\"],\"claude-context-sessions\":[\"cli\",\"context-sessions\",\"claude\"],\"claude-token-check-alerts\":[\"forensics\",\"token-check-alerts\"],\"health\":[\"health\",\"health\"],\"codex-rate-limits-live\":[\"cli\",\"rate-limits-live\",\"codex\"],\"claude-session-windows\":[\"cli\",\"session-windows\",\"claude\"],\"collector-status\":[\"operations\",\"collector-status\"],\"engine-runs\":[\"operations\",\"engine-runs\"],\"ingest-failures\":[\"operations\",\"ingest-failures\"],\"ingest-file-state\":[\"operations\",\"ingest-file-state\"],\"corpus-cortex-sessions\":[\"corpus\",\"cortex-sessions\"],\"corpus-coverage\":[\"corpus\",\"coverage\"],\"block-composition\":[\"forensics\",\"block-composition\"],\"activity-by-agent\":[\"agent\",\"activity-by-agent\"],\"cap-forensics-daily\":[\"forensics\",\"cap-forensics-daily\"],\"cap-forensics-weekly\":[\"forensics\",\"cap-forensics-weekly\"],\"cap-forensics-intervals\":[\"forensics\",\"cap-forensics-intervals\"],\"quota-capture-gaps\":[\"forensics\",\"quota-capture-gaps\"],\"claude-usage-latest\":[\"cli\",\"usage-latest\",\"claude\"],\"claude-alerts\":[\"cli\",\"alerts\",\"claude\"],\"engine-commands\":[\"operations\",\"engine-commands\"],\"source-file-changes\":[\"operations\",\"source-file-changes\"],\"source-keys\":[\"operations\",\"source-keys\"],\"sweeps-summary\":[\"operations\",\"sweeps-summary\"],\"ingest-failures-summary\":[\"operations\",\"ingest-failures-summary\"],\"audit-session-agent-binding\":[\"operations\",\"audit-session-agent-binding\"],\"audit-session-agent-binding-totals\":[\"operations\",\"audit-session-agent-binding-totals\"],\"audit-title-coverage\":[\"operations\",\"audit-title-coverage\"],\"audit-subagent-metadata\":[\"operations\",\"audit-subagent-metadata\"]}},\"synapse\":{\"page\":\"web/pages/synapse/mockup/Synapse Watch.dc.html\",\"config\":\"web/pages/synapse/config/\",\"dir\":\"web/pages/synapse/\",\"post_api\":\"web/pages/synapse/config/data/post_api/\",\"capture_source\":{\"source\":\"json\",\"routes\":{},\"json\":\"web/pages/synapse/config/\",\"scenario\":null,\"api\":\"/api/synapse\"},\"data\":{\"tasks\":\"web/pages/synapse/config/tasks.json\"},\"message_module\":\"web/pages/synapse/mockup/synapse-messages.mjs\",\"status_glyphs\":{\"working\":{\"animated\":\"foundation/frontend/src/core/components/icons/status/working.svg\",\"still\":\"foundation/frontend/src/core/components/icons/status/working.still.svg\"},\"reviewing\":{\"animated\":\"foundation/frontend/src/core/components/icons/status/reviewing.svg\",\"still\":\"foundation/frontend/src/core/components/icons/status/reviewing.still.svg\"},\"idle\":{\"animated\":\"foundation/frontend/src/core/components/icons/status/idle.svg\",\"still\":\"foundation/frontend/src/core/components/icons/status/idle.still.svg\"},\"stuck\":{\"animated\":\"foundation/frontend/src/core/components/icons/status/stalled.svg\",\"still\":\"foundation/frontend/src/core/components/icons/status/stalled.still.svg\"},\"stalling\":{\"animated\":\"foundation/frontend/src/core/components/icons/status/attention.svg\",\"still\":\"foundation/frontend/src/core/components/icons/status/attention.still.svg\"},\"unknown\":{\"animated\":\"foundation/frontend/src/core/components/icons/status/offline.svg\",\"still\":\"foundation/frontend/src/core/components/icons/status/offline.still.svg\"}},\"task_glyphs\":{\"states\":{\"open\":{\"animated\":\"foundation/frontend/src/core/components/icons/status/queued.svg\",\"still\":\"foundation/frontend/src/core/components/icons/status/queued.still.svg\"},\"in_progress\":{\"animated\":\"foundation/frontend/src/core/components/icons/status/working.svg\",\"still\":\"foundation/frontend/src/core/components/icons/status/working.still.svg\"},\"review\":{\"animated\":\"foundation/frontend/src/core/components/icons/status/reviewing.svg\",\"still\":\"foundation/frontend/src/core/components/icons/status/reviewing.still.svg\"},\"reviewing\":{\"animated\":\"foundation/frontend/src/core/components/icons/status/reviewing.svg\",\"still\":\"foundation/frontend/src/core/components/icons/status/reviewing.still.svg\"},\"rework\":{\"animated\":\"foundation/frontend/src/core/components/icons/status/rework.svg\",\"still\":\"foundation/frontend/src/core/components/icons/status/rework.svg\"},\"resolved\":{\"animated\":\"foundation/frontend/src/core/components/icons/status/completed.svg\",\"still\":\"foundation/frontend/src/core/components/icons/status/completed.svg\"}},\"flags\":{\"attention\":{\"animated\":\"foundation/frontend/src/core/components/icons/status/attention.svg\",\"still\":\"foundation/frontend/src/core/components/icons/status/attention.still.svg\"},\"rework\":{\"animated\":\"foundation/frontend/src/core/components/icons/status/rework.svg\",\"still\":\"foundation/frontend/src/core/components/icons/status/rework.svg\"},\"offline\":{\"animated\":\"foundation/frontend/src/core/components/icons/status/offline.svg\",\"still\":\"foundation/frontend/src/core/components/icons/status/offline.still.svg\"},\"stuck\":{\"animated\":\"foundation/frontend/src/core/components/icons/status/stalled.svg\",\"still\":\"foundation/frontend/src/core/components/icons/status/stalled.still.svg\"},\"blocked\":{\"animated\":\"foundation/frontend/src/core/components/icons/status/blocked.svg\",\"still\":\"foundation/frontend/src/core/components/icons/status/blocked.still.svg\"}}},\"fleet_icons\":{\"moving\":{\"animated\":\"foundation/frontend/src/core/components/icons/utility/moving.svg\",\"still\":\"foundation/frontend/src/core/components/icons/utility/moving.still.svg\"},\"static\":{\"animated\":\"foundation/frontend/src/core/components/icons/utility/static.svg\",\"still\":\"foundation/frontend/src/core/components/icons/utility/static.svg\"},\"no_capture\":{\"animated\":\"foundation/frontend/src/core/components/icons/utility/noCapture.svg\",\"still\":\"foundation/frontend/src/core/components/icons/utility/noCapture.svg\"},\"heartbeat\":{\"animated\":\"foundation/frontend/src/core/components/icons/utility/heartbeat.svg\",\"still\":\"foundation/frontend/src/core/components/icons/utility/heartbeat.still.svg\"}},\"provider_icons\":{\"claude\":\"foundation/frontend/src/core/components/icons/providers/claude.svg\",\"codex\":\"foundation/frontend/src/core/components/icons/providers/codex.svg\",\"gemini\":\"foundation/frontend/src/core/components/icons/providers/gemini.svg\",\"grok\":\"foundation/frontend/src/core/components/icons/providers/grok.svg\",\"deepseek\":\"foundation/frontend/src/core/components/icons/providers/deepseek.svg\"},\"task_empty_icon\":\"foundation/frontend/src/core/components/icons/utility/task.svg\"},\"myelindrite\":{\"page\":\"web/pages/myelindrite/mockup/myelindrite.dc.html\",\"config\":\"web/pages/myelindrite/config/\",\"dir\":\"web/pages/myelindrite/\",\"post_api\":\"web/pages/myelindrite/config/data/post_api/\",\"data\":{\"agents\":\"web/pages/myelindrite/config/agents.json\"}},\"telemetry\":{\"dir\":\"web/pages/telemetry/\",\"strings\":\"web/pages/telemetry/config/page-text.json\",\"help\":\"web/pages/telemetry/config/help.config.json\",\"client_log\":\"web/pages/telemetry/config/client-log.json\",\"data\":{\"overview\":\"web/pages/telemetry/config/overview.json\",\"thermals\":\"web/pages/telemetry/config/thermals.json\",\"processes\":\"web/pages/telemetry/config/processes.json\",\"lab\":\"web/pages/telemetry/config/lab.json\",\"gpu\":\"web/pages/telemetry/config/gpu.json\",\"cpu\":\"web/pages/telemetry/config/cpu.json\",\"disk\":\"web/pages/telemetry/config/disk.json\"},\"captures\":{\"summary\":[\"overview\",\"summary\"],\"runtimes\":[\"overview\",\"runtimes\"],\"cpu\":[\"overview\",\"cpu\"],\"cpu_threads\":[\"overview\",\"cpu_threads\"],\"gpu\":[\"overview\",\"gpu\"],\"vram\":[\"overview\",\"vram\"],\"vram_processes\":[\"overview\",\"vram_processes\"],\"memory\":[\"overview\",\"memory\"],\"memory_processes\":[\"overview\",\"memory_processes\"],\"bottleneck\":[\"overview\",\"bottleneck\"],\"history_vram_mb\":[\"overview\",\"history_vram_mb\"],\"history_gpu_temp_c\":[\"overview\",\"history_gpu_temp_c\"],\"history_power_w\":[\"overview\",\"history_power_w\"],\"history_cpu_percent\":[\"overview\",\"history_cpu_percent\"],\"disk_now\":[\"disk\",\"disk_now\"],\"disk_space\":[\"disk\",\"disk_space\"],\"disk_folders_root\":[\"disk\",\"disk_folders_root\"],\"disk_folders_home\":[\"disk\",\"disk_folders_home\"],\"disk_incidents_daily\":[\"disk\",\"disk_incidents_daily\"],\"disk_incident_sources\":[\"disk\",\"disk_incident_sources\"],\"history_disk_io\":[\"disk\",\"history_disk_io\"],\"history_disk_util\":[\"disk\",\"history_disk_util\"],\"history_disk_latency\":[\"disk\",\"history_disk_latency\"],\"history_disk_backlog\":[\"disk\",\"history_disk_backlog\"],\"history_disk_daily\":[\"disk\",\"history_disk_daily\"],\"history_cpu_threads\":[\"cpu\",\"history_cpu_threads\"],\"cpu_now\":[\"cpu\",\"cpu_now\"],\"cpu_cores\":[\"cpu\",\"cpu_cores\"],\"history_cpu_total\":[\"cpu\",\"history_cpu_total\"],\"history_cpu_time\":[\"cpu\",\"history_cpu_time\"],\"history_cpu_load\":[\"cpu\",\"history_cpu_load\"],\"history_cpu_pressure\":[\"cpu\",\"history_cpu_pressure\"],\"history_cpu_events\":[\"cpu\",\"history_cpu_events\"],\"history_cpu_forks\":[\"cpu\",\"history_cpu_forks\"],\"history_cpu_run_queue\":[\"cpu\",\"history_cpu_run_queue\"],\"sensors\":[\"thermals\",\"sensors\"],\"fans\":[\"thermals\",\"fans\"],\"fan_history\":[\"thermals\",\"fan_history\"],\"top_cpu\":[\"processes\",\"top_cpu\"],\"gpu_processes\":[\"processes\",\"gpu_processes\"],\"llama_server\":[\"lab\",\"llama_server\"],\"models\":[\"lab\",\"models\"],\"history_memory_mb\":[\"overview\",\"history_memory_mb\"],\"disk\":[\"overview\",\"disk\"],\"network\":[\"overview\",\"network\"],\"history_disk_mb_s\":[\"overview\",\"history_disk_mb_s\"],\"history_network_mbps\":[\"overview\",\"history_network_mbps\"],\"gpu_spec\":[\"gpu\",\"gpu_spec\"],\"history_gpu_sm_percent\":[\"gpu\",\"history_gpu_sm_percent\"],\"history_gpu_mem_ctrl_percent\":[\"gpu\",\"history_gpu_mem_ctrl_percent\"],\"history_gpu_encoder_percent\":[\"gpu\",\"history_gpu_encoder_percent\"],\"history_gpu_decoder_percent\":[\"gpu\",\"history_gpu_decoder_percent\"],\"history_pcie_bandwidth\":[\"gpu\",\"history_pcie_bandwidth\"],\"history_pcie_bandwidth_percent\":[\"gpu\",\"history_pcie_bandwidth_percent\"]}},\"axon\":{\"page\":\"web/pages/axon/mockup/axon.dc.html\"}}"), Ve = {
		schema_version: 1,
		site: Le,
		serve_root: ".",
		build_inputs: Re,
		builds: ze,
		pages: Be
	};
}));
// ../../../foundation/frontend/src/core/data/captureSource.ts
function Ue(e, t) {
	return {
		...e,
		json: e.json ? t(e.json) : null,
		scenario: e.scenario ? t(e.scenario) : null
	};
}
function We(e, t) {
	return e.routes?.[t] ?? e.source;
}
function Ge(e, t) {
	return e.endsWith("/") ? e + t : `${e}/${t}`;
}
function Ke(e, t = {}) {
	let n = new URLSearchParams({ view: e });
	for (let [e, r] of Object.entries(t)) r !== void 0 && n.append(e, r === null ? "" : String(r));
	return n.toString();
}
function qe(e, t, n, r = {}) {
	let i = We(e, t), a = e[i];
	if (!a) throw Error(`No ${i} base is set for route ${t}`);
	return i === "api" ? `${Ge(a, t)}?${Ke(n, r)}` : Ge(a, `${t}.json`);
}
function Je(e) {
	return typeof e == "object" && !!e && !Array.isArray(e);
}
function Ye(e) {
	let t = [], n = (e) => {
		if (Array.isArray(e)) e.forEach(n);
		else if (Je(e)) {
			"query" in e && "response" in e && Je(e.query) && t.push({
				query: e.query,
				response: e.response
			});
			for (let [t, r] of Object.entries(e)) t !== "query" && t !== "response" && n(r);
		}
	};
	return n(e), t;
}
function Xe(e, t) {
	return e === null || t === null ? e === t : String(e) === String(t);
}
function Ze(e, t) {
	let n = Object.entries(t).filter(([, e]) => e !== void 0);
	return Object.keys(e).length === n.length && n.every(([t, n]) => t in e && Xe(e[t], n));
}
function Qe(e, t, n) {
	return {
		ok: !1,
		source: e,
		error: "not_captured",
		message: t,
		run: n
	};
}
function $e(e, t, n = {}, r = "json") {
	let i = typeof e.capture?.run == "string" ? e.capture.run : null, a = e.views?.[t], o = a === void 0 ? void 0 : Ye(a).find((e) => Ze(e.query, n));
	if (o) return {
		ok: !0,
		source: r,
		response: o.response,
		run: i
	};
	let s = typeof n.project_path == "string" ? n.project_path : null, c = (s === null ? void 0 : e.not_captured?.[`${t}.${s}`]) ?? e.not_captured?.[t];
	return c ? Qe(r, `Not captured: ${c.reason ?? c.error ?? "the capture lists this view as not captured"}`, i) : a === void 0 ? Qe(r, `Not captured: ${e.route ?? "this route"} has no ${t} view`, i) : Qe(r, `Not captured for these parameters: ${Ke(t, n)}`, i);
}
async function et(e, t) {
	let n = await t.json().catch(() => null), r = Je(n) ? n.error : null;
	return Je(r) && typeof r.message == "string" ? r.message : `${e} responded ${t.status}`;
}
function tt(e, t = (e, t) => fetch(e, t)) {
	let n = /* @__PURE__ */ new Map();
	function r(e) {
		let r = n.get(e);
		if (r) return r;
		let i = t(e, {
			cache: "no-store",
			headers: { Accept: "application/json" }
		}).then(async (t) => {
			if (!t.ok) throw Error(`${e} responded ${t.status}`);
			return await t.json();
		});
		return i.catch(() => n.delete(e)), n.set(e, i), i;
	}
	async function i(n, i, a = {}) {
		let o = We(e, n), s;
		try {
			s = qe(e, n, i, a);
		} catch (e) {
			return {
				ok: !1,
				source: o,
				error: "unavailable",
				message: e.message,
				run: null
			};
		}
		if (o === "api") try {
			let e = await t(s, { headers: { Accept: "application/json" } });
			return e.ok ? {
				ok: !0,
				source: o,
				response: await e.json(),
				run: null
			} : {
				ok: !1,
				source: o,
				error: "unavailable",
				message: await et(s, e),
				run: null
			};
		} catch (e) {
			return {
				ok: !1,
				source: o,
				error: "unavailable",
				message: e.message,
				run: null
			};
		}
		try {
			return $e(await r(s), i, a, o);
		} catch (e) {
			return {
				ok: !1,
				source: o,
				error: "unavailable",
				message: e.message,
				run: null
			};
		}
	}
	async function a(t) {
		if (We(e, t) === "api") return null;
		try {
			let n = await r(qe(e, t, ""));
			return typeof n.capture?.run == "string" ? n.capture.run : null;
		} catch {
			return null;
		}
	}
	function o(t) {
		if (We(e, t) === "api") return Promise.reject(/* @__PURE__ */ Error(`Route ${t} reads from the API, which has no route file`));
		try {
			return r(qe(e, t, ""));
		} catch (e) {
			return Promise.reject(e);
		}
	}
	return {
		settings: e,
		readView: i,
		readRun: a,
		loadRoute: o
	};
}
var nt = o((() => {}));
// src/data/postApi.ts
function rt() {
	if (vt === null) {
		let e = Ve.pages.synapse.capture_source;
		vt = Ue(e, (e) => new URL("../../../" + e, window.location.href).href);
	}
	return vt;
}
async function it() {
	let e = tt(rt());
	await Promise.all(ht.map(async (t) => {
		try {
			gt.set(t, await e.loadRoute(t)), _t.delete(t);
		} catch (e) {
			_t.set(t, e.message);
		}
	}));
}
function at(e, t, n = {}) {
	let r = vt ? We(vt, e) : "json", i = gt.get(e);
	return i ? $e(i, t, n, r) : {
		ok: !1,
		source: r,
		error: "unavailable",
		message: _t.get(e) ?? `The ${e} route file is not loaded`,
		run: null
	};
}
function ot(e, t, n = {}) {
	let r = at(e, t, n);
	return r.ok ? r.response : null;
}
function st(e) {
	let t = gt.get(e)?.capture?.run;
	return typeof t == "string" && t ? t : null;
}
function ct(e, t) {
	let n = gt.get(e)?.views?.[t];
	return !n || n.query === void 0 ? [] : [{
		project_path: typeof n.query.project_path == "string" ? n.query.project_path : null,
		query: n.query,
		response: n.response
	}, ...(n.captures ?? []).map((e) => ({
		project_path: e.project_path,
		query: e.query,
		response: e.response
	}))];
}
function lt(e, t, n) {
	let r = ct(e, t).find((e) => e.project_path === n);
	return r ? r.response : null;
}
function ut(e, t) {
	let n = ct(e, t)[0];
	return n ? n.response : null;
}
function dt() {
	return ct("agents", "roster").flatMap((e) => e.project_path === null ? [] : [e.project_path]);
}
function ft() {
	return ot("projects", "list")?.projects ?? [];
}
function pt(e) {
	return ft().find((t) => t.project_path === e)?.display_name ?? null;
}
function mt(e) {
	if (e === null) return "Viewing all projects";
	let t = pt(e);
	return t ? `Viewing ${t}` : "Viewing a project the project list does not name";
}
var ht, gt, _t, vt, yt, bt, xt = o((() => {
	He(), nt(), ht = [
		"projects",
		"agents",
		"fleet",
		"tasks",
		"sessions",
		"thread",
		"research",
		"advisor"
	], gt = /* @__PURE__ */ new Map(), _t = /* @__PURE__ */ new Map(), vt = null, yt = {
		page: 1,
		page_size: 100
	}, bt = {
		only_online: "true",
		page: 1,
		page_size: 100
	};
})), St = /* @__PURE__ */ s(((e) => {
	var t = Symbol.for("react.transitional.element"), n = Symbol.for("react.fragment");
	function r(e, n, r) {
		var i = null;
		if (r !== void 0 && (i = "" + r), n.key !== void 0 && (i = "" + n.key), "key" in n) for (var a in r = {}, n) a !== "key" && (r[a] = n[a]);
		else r = n;
		return n = r.ref, {
			$$typeof: t,
			type: e,
			key: i,
			ref: n === void 0 ? null : n,
			props: r
		};
	}
	e.Fragment = n, e.jsx = r, e.jsxs = r;
})), A = /* @__PURE__ */ s(((e, t) => {
	t.exports = St();
}));
// ../../../foundation/frontend/src/core/format/missing.ts
function Ct(e) {
	return e.trim().toLowerCase() === wt;
}
var wt, Tt = o((() => {
	wt = "not reported";
})), Et = o((() => {}));
// ../../../foundation/frontend/src/core/components/icons/VisageIcons.tsx
function Dt({ id: e, label: t, size: n = 16 }) {
	return /* @__PURE__ */ (0, Nt.jsx)("span", {
		className: "cv-icon",
		role: "img",
		"aria-label": t,
		title: t,
		style: {
			width: n,
			height: n,
			color: Ft[e] ?? "var(--cortex-steel-bright, #ada9c4)"
		},
		dangerouslySetInnerHTML: { __html: Pt[e] ?? Pt["utility:agent"] }
	});
}
function Ot(e) {
	if (!e) return null;
	let t = e.trim().toLowerCase(), n = Lt[t] ?? t;
	if (Pt["providers:" + n]) return n;
	let r = t.split(/[\s_\-/.:()]+/)[0], i = Lt[r] ?? r;
	return Pt["providers:" + i] ? i : null;
}
function kt(e) {
	let t = Ot(e);
	return t ? Ft["providers:" + t] ?? null : null;
}
function At({ provider: e, size: t = 16, withBadge: n = !1 }) {
	let r = e.trim().toLowerCase(), i = It[r] ?? r;
	return /* @__PURE__ */ (0, Nt.jsx)("span", {
		className: n ? "cv-provider cv-provider-badge" : "cv-provider",
		style: { color: Ft["providers:" + i] ?? "#b2b7c6" },
		children: /* @__PURE__ */ (0, Nt.jsx)(Dt, {
			id: "providers:" + i,
			label: e,
			size: t
		})
	});
}
function jt({ status: e, duration: t, size: n = 16 }) {
	let r = t === void 0 ? e : `${e} ${t}`;
	return /* @__PURE__ */ (0, Nt.jsxs)("span", {
		className: "cv-status",
		style: { color: Ft["status:" + e] },
		title: r,
		children: [/* @__PURE__ */ (0, Nt.jsx)(Dt, {
			id: "status:" + e,
			label: r,
			size: n
		}), t !== void 0 && /* @__PURE__ */ (0, Nt.jsx)("span", {
			className: "cv-time",
			children: t
		})]
	});
}
function Mt({ name: e, size: t = 16, title: n }) {
	return /* @__PURE__ */ (0, Nt.jsx)(Dt, {
		id: "utility:" + e,
		label: n ?? e,
		size: t
	});
}
var Nt, Pt, Ft, It, Lt, Rt = o((() => {
	m(), Et(), Nt = A(), Pt = {
		"status:reviewing": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 32 32\" width=\"32\" height=\"32\" style=\"--tone:var(--cortex-data-frost, #5ee7ff);color:var(--tone)\" role=\"img\" aria-label=\"REVIEW\"><path d=\"M4 10l7-5 10 0 7 5-7 5H11z\" class=\"faint\"/><path d=\"M4 21l7 5h10l7-5-7-5H11z\" class=\"faint\"/><path d=\"M4 16h24\" class=\"line\"/><g class=\"cv-scan\"><path d=\"M11 5v22\" class=\"bright\"/><circle cx=\"11\" cy=\"16\" r=\"2\" class=\"core\"/></g></svg>",
		"status:stalled": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 32 32\" width=\"32\" height=\"32\" style=\"--tone:var(--cortex-status-critical-bright, #ff8fa3);color:var(--tone)\" role=\"img\" aria-label=\"STALLED\"><path d=\"M5 7h7l4 6 4-6h7M5 25h7l4-6 4 6h7\" class=\"line\"/><path d=\"M16 3v6M16 23v6\" class=\"faint\"/><g class=\"cv-warning\"><path d=\"M16 12v6\" class=\"bright\"/><circle cx=\"16\" cy=\"21\" r=\"1.7\" class=\"core\"/></g></svg>",
		"status:starting": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 32 32\" width=\"32\" height=\"32\" style=\"--tone:var(--cortex-data-frost, #5ee7ff);color:var(--tone)\" role=\"img\" aria-label=\"STARTING\"><path d=\"M16 2l4 10 10 4-10 4-4 10-4-10-10-4 10-4Z\" class=\"faint\"/><g class=\"cv-ignite\"><path d=\"M16 6l3 7 7 3-7 3-3 7-3-7-7-3 7-3Z\" class=\"line\"/><circle cx=\"16\" cy=\"16\" r=\"2.5\" class=\"core\"/></g></svg>",
		"status:queued": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 32 32\" width=\"32\" height=\"32\" style=\"--tone:var(--cortex-threshold-luminous, #9b6bff);color:var(--tone)\" role=\"img\" aria-label=\"QUEUED\"><path d=\"M3 16h26\" class=\"faint\"/><circle cx=\"7\" cy=\"16\" r=\"3\" class=\"line\"/><circle cx=\"16\" cy=\"16\" r=\"3\" class=\"line\"/><circle cx=\"25\" cy=\"16\" r=\"3\" class=\"line\"/><g class=\"cv-queue\"><circle cx=\"7\" cy=\"16\" r=\"2\" class=\"core\"/></g></svg>",
		"status:idle": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 32 32\" width=\"32\" height=\"32\" style=\"--tone:var(--cortex-steel, #8a8aa8);color:var(--tone)\" role=\"img\" aria-label=\"IDLE\"><path d=\"M6 12a11 11 0 0 1 20 0M26 20a11 11 0 0 1-20 0\" class=\"faint\"/><g class=\"cv-breathe\"><circle cx=\"16\" cy=\"16\" r=\"5\" class=\"line\"/><circle cx=\"16\" cy=\"16\" r=\"1.5\" class=\"core\"/></g></svg>",
		"status:attention": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 32 32\" width=\"32\" height=\"32\" style=\"--tone:var(--cortex-status-warning, #ffc93d);color:var(--tone)\" role=\"img\" aria-label=\"ATTENTION\"><path d=\"M16 3l12 23H4Z\" class=\"line\"/><g class=\"cv-warning\"><path d=\"M16 11v8\" class=\"bright\"/><circle cx=\"16\" cy=\"23\" r=\"1.6\" class=\"core\"/></g><path d=\"M16 0v3M1 16l3 2M31 16l-3 2\" class=\"faint\"/></svg>",
		"status:completed": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 32 32\" width=\"32\" height=\"32\" style=\"--tone:var(--cortex-status-ok, #3dffb0);color:var(--tone)\" role=\"img\" aria-label=\"COMPLETE\"><path d=\"M4 17l8 8L28 7\" class=\"bright\"/><path d=\"M6 8a13 13 0 0 1 21 10 13 13 0 0 1-9 10\" class=\"faint\"/><path d=\"M3 18a13 13 0 0 1 2-9\" class=\"line\"/></svg>",
		"status:working": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 32 32\" width=\"32\" height=\"32\" style=\"--tone:var(--cortex-status-ok, #3dffb0);color:var(--tone)\" role=\"img\" aria-label=\"ACTIVITY\"><g class=\"cv-spin\"><path d=\"M16 3 A13 13 0 0 1 29 16\" class=\"trail\"/><path d=\"M16 3 A13 13 0 0 0 4 12\" class=\"faint\"/><path d=\"M29 16l-4-2 1-4\" class=\"line\"/></g><path d=\"M9 19l4-7 4 5 6-7\" class=\"line\"/><circle cx=\"16\" cy=\"16\" r=\"2\" class=\"core pulse\"/></svg>",
		"status:rework": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 32 32\" width=\"32\" height=\"32\" style=\"--tone:var(--cortex-far-sodium, #ff9e1b);color:var(--tone)\" role=\"img\" aria-label=\"REWORK\"><path d=\"M5 13a11 11 0 0 1 19-6l3 3M27 10V3M27 10h-7\" class=\"line\"/><path d=\"M27 19a11 11 0 0 1-19 6l-3-3M5 22v7M5 22h7\" class=\"bright\"/><path d=\"M13 12l6 8M19 12l-6 8\" class=\"faint\"/></svg>",
		"status:blocked": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 32 32\" width=\"32\" height=\"32\" style=\"--tone:var(--cortex-status-critical, #ff4d6a);color:var(--tone)\" role=\"img\" aria-label=\"BLOCKED\"><path d=\"M8 4h16l5 12-5 12H8L3 16Z\" class=\"line\"/><path d=\"M10 10l12 12M22 10L10 22\" class=\"bright cv-warning\"/></svg>",
		"status:paused": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 32 32\" width=\"32\" height=\"32\" style=\"--tone:var(--cortex-threshold-bloom, #c4a8ff);color:var(--tone)\" role=\"img\" aria-label=\"PAUSED\"><path d=\"M4 13l12-9 12 9v6l-12 9-12-9z\" class=\"faint\"/><g class=\"cv-breathe\"><path d=\"M12 11v10M20 11v10\" class=\"bright\"/></g></svg>",
		"status:offline": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 32 32\" width=\"32\" height=\"32\" style=\"--tone:var(--cortex-control-edge, #6e6b85);color:var(--tone)\" role=\"img\" aria-label=\"OFFLINE\"><path d=\"M5 8l6-4h10l6 4v16l-6 4H11l-6-4Z\" class=\"faint dash\"/><path d=\"M8 24l16-16\" class=\"line\"/><path d=\"M13 12l-3 4 3 4M19 12l3 4-3 4\" class=\"faint\"/></svg>",
		"utility:task": "<svg color=\"var(--cortex-data-frost, #5ee7ff)\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><title>task</title><path d=\"M8 4h11v16H5V7l3-3ZM8 4v4h-3M9 13l2 2 4-4\"/></svg>",
		"utility:evidence": "<svg color=\"var(--cortex-series-3, #7fd9a8)\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><title>evidence</title><path d=\"M5 4h14v16H5zM8 9h8M8 13h8M8 17h5\"/></svg>",
		"utility:forYou": "<svg color=\"var(--cortex-far-sodium, #ff9e1b)\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><g class=\"cv-flash\"><title>forYou</title><path d=\"M12 3l3 7 7 2-7 3-3 7-3-7-7-3 7-2z\"/></g></svg>",
		"utility:maestro": "<svg color=\"var(--cortex-threshold-luminous, #9b6bff)\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><title>maestro</title><path d=\"M3 17l3-10 6 5 6-5 3 10-9 4z\"/></svg>",
		"utility:agent": "<svg color=\"var(--cortex-steel-bright, #ada9c4)\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><title>agent</title><path d=\"M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21v-2a8 8 0 0 1 16 0v2\"/></svg>",
		"utility:complete": "<svg color=\"var(--cortex-status-ok, #3dffb0)\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><title>complete</title><path d=\"M4 12l5 5L20 6\"/></svg>",
		"utility:docs": "<svg color=\"var(--cortex-steel-bright, #ada9c4)\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><title>docs</title><path d=\"M6 3h10l4 4v14H6zM16 3v5h4M9 12h8M9 16h8\"/></svg>",
		"utility:queue": "<svg color=\"var(--cortex-threshold-luminous, #9b6bff)\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><g class=\"cv-nudge\"><title>queue</title><path d=\"M5 7h14M5 12h14M5 17h10\"/></g></svg>",
		"utility:tokens": "<svg color=\"var(--cortex-threshold-bloom, #c4a8ff)\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><g class=\"cv-beat\"><title>tokens</title><path d=\"M6 7h12M3 12h18M6 17h12M9 3v18m6-18v18\"/></g></svg>",
		"utility:blocker": "<svg color=\"var(--cortex-status-critical, #ff4d6a)\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><title>blocker</title><path d=\"M12 3l10 18H2zM12 9v5m0 3v1\"/></svg>",
		"utility:thread": "<svg color=\"var(--cortex-threshold-bloom, #c4a8ff)\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><title>thread</title><path d=\"M4 5h16v12H9l-5 4V5zM8 9h8m-8 4h5\"/></svg>",
		"utility:session": "<svg color=\"var(--cortex-steel-bright, #ada9c4)\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><g class=\"cv-cycle\"><title>session</title><path d=\"M12 3a9 9 0 1 0 9 9M12 7v5l4 3\"/></g></svg>",
		"utility:advisor": "<svg color=\"var(--cortex-threshold-bloom, #c4a8ff)\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><title>advisor</title><path d=\"M12 3l8 4v6c0 4-3 7-8 9-5-2-8-5-8-9V7zM9 12l2 2 4-4\"/></svg>",
		"utility:reviewer": "<svg color=\"var(--cortex-data-frost, #5ee7ff)\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><title>reviewer</title><path d=\"M4 6h16v12H4zM8 10h8M8 14h5M16 20l3 2 3-3\"/></svg>",
		"utility:noCapture": "<svg color=\"var(--cortex-control-edge, #6e6b85)\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><title>noCapture</title><path d=\"M4 5l16 14M5 9v10h14M5 5h14v10\"/></svg>",
		"utility:skill": "<svg color=\"var(--cortex-threshold-bloom, #c4a8ff)\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><title>skill</title><path d=\"M4 6h16v12H4zM8 10l3 2-3 2m6 0h3\"/></svg>",
		"utility:static": "<svg color=\"var(--cortex-status-critical-bright, #ff8fa3)\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><title>static</title><path d=\"M5 7h14M5 12h14M5 17h14\"/></svg>",
		"utility:reassign": "<svg color=\"var(--cortex-data-frost, #5ee7ff)\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><g class=\"cv-nudge\"><title>reassign</title><path d=\"M4 7h15l-3-3m3 3-3 3M20 17H5l3-3m-3 3 3 3\"/></g></svg>",
		"utility:sync": "<svg color=\"var(--cortex-series-3, #7fd9a8)\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><g class=\"cv-cycle\"><title>sync</title><path d=\"M4 8a8 8 0 0 1 14-3l3 3m0-4v4h-4M20 16a8 8 0 0 1-14 3l-3-3m0 4v-4h4\"/></g></svg>",
		"utility:terminal": "<svg color=\"var(--cortex-threshold-luminous, #9b6bff)\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><title>terminal</title><path d=\"M3 5h18v14H3zM7 9l3 3-3 3m6 0h4\"/></svg>",
		"utility:reviewAttempts": "<svg color=\"var(--cortex-status-warning, #ffc93d)\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><g class=\"cv-cycle\"><title>reviewAttempts</title><path d=\"M6 7a8 8 0 1 1-2 7M3 5v5h5\"/></g></svg>",
		"utility:priority": "<svg color=\"var(--cortex-status-warning, #ffc93d)\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><title>priority</title><path d=\"M12 3l9 18H3zM12 9v5m0 3v1\"/></svg>",
		"utility:history": "<svg color=\"var(--cortex-steel-bright, #ada9c4)\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><title>history</title><path d=\"M12 4a8 8 0 1 1-7 4M3 4v5h5M12 8v5l4 2\"/></svg>",
		"utility:builder": "<svg color=\"var(--cortex-data-frost, #5ee7ff)\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><title>builder</title><path d=\"M4 20l7-7m-2-5 5-5 6 6-5 5-6-6z\"/></svg>",
		"utility:heartbeat": "<svg color=\"var(--cortex-threshold-luminous, #9b6bff)\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><g class=\"cv-beat\"><title>heartbeat</title><path d=\"M3 12h4l3-6 4 12 3-6h4\"/></g></svg>",
		"utility:ownership": "<svg color=\"var(--cortex-threshold-bloom, #c4a8ff)\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><title>ownership</title><path d=\"M5 7h14l-3 5 3 5H5z\"/></svg>",
		"utility:whisper": "<svg color=\"var(--cortex-steel-bright, #ada9c4)\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><g class=\"cv-breathe\"><title>whisper</title><path d=\"M3 12c4-6 14-6 18 0-4 6-14 6-18 0zM10 12h4\"/></g></svg>",
		"utility:moving": "<svg color=\"var(--cortex-threshold-luminous, #9b6bff)\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><g class=\"cv-beat\"><title>moving</title><path d=\"M3 16h4l3-8 4 15 3-8h4\"/></g></svg>",
		"providers:hermes": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" color=\"#f59e0b\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linejoin=\"round\"><path d=\"M13 2 4 14h7l-1 8 10-12h-7l0-8Z\"/></svg>",
		"providers:groq": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" color=\"#ff633d\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\"><path d=\"M19.5 9A8 8 0 1 0 20 13h-8\"/><circle cx=\"12\" cy=\"13\" r=\"1.5\" fill=\"currentColor\"/></svg>",
		"providers:openrouter": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" color=\"#7c83ff\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.1\"><circle cx=\"5\" cy=\"12\" r=\"2.5\"/><circle cx=\"19\" cy=\"6\" r=\"2.5\"/><circle cx=\"19\" cy=\"18\" r=\"2.5\"/><path d=\"M7.5 12H12l4.5-5M12 12l4.5 5\"/></svg>",
		"providers:codex": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" color=\"var(--cortex-seat-codex, #c4a8ff)\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 3.5a4.5 4.5 0 0 1 3.9 2.25l3.1 5.37a4.5 4.5 0 0 1 0 4.5l-3.1 5.37A4.5 4.5 0 0 1 12 23.25a4.5 4.5 0 0 1-3.9-2.25L5 15.62a4.5 4.5 0 0 1 0-4.5L8.1 5.75A4.5 4.5 0 0 1 12 3.5Z\"/><circle cx=\"12\" cy=\"13.37\" r=\"3.2\"/><path d=\"M12 10.17V4M14.77 11.77l5.34-3.08M14.77 14.97l5.34 3.08M12 16.57v6.17M9.23 14.97l-5.34 3.08M9.23 11.77 3.89 8.69\"/></svg>",
		"providers:claude": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" color=\"var(--cortex-seat-claude, #78bce8)\" fill=\"currentColor\"><path d=\"M11 2h2v7.2l5.1-5.1 1.4 1.4L14.4 10.6H22v2h-7.6l5.1 5.1-1.4 1.4L13 14v8h-2v-8l-5.1 5.1-1.4-1.4 5.1-5.1H2v-2h7.6L4.5 5.5l1.4-1.4L11 9.2V2z\"/></svg>",
		"providers:gemini": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" color=\"var(--cortex-seat-gemini, #6fd6a5)\" fill=\"currentColor\"><path d=\"M12 2c.4 5.4 4.6 9.6 10 10-5.4.4-9.6 4.6-10 10-.4-5.4-4.6-9.6-10-10 5.4-.4 9.6-4.6 10-10Z\"/></svg>",
		"providers:llama": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" color=\"#4285ff\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\"><path d=\"M18.178 8c5.096 0 5.096 8 0 8-5.095 0-7.133-8-12.739-8-4.585 0-4.585 8 0 8 5.606 0 7.644-8 12.74-8Z\"/></svg>",
		"providers:ollama": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" color=\"#e7e7eb\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\"><path d=\"M8 3v5M16 3v5M7 8h10a3 3 0 0 1 3 3v6a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4v-6a3 3 0 0 1 3-3Z\"/><circle cx=\"9.5\" cy=\"13\" r=\"1\" fill=\"currentColor\"/><circle cx=\"14.5\" cy=\"13\" r=\"1\" fill=\"currentColor\"/><path d=\"M10.5 16.5h3\"/></svg>",
		"providers:cohere": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" color=\"#77bf94\" fill=\"currentColor\"><rect x=\"3\" y=\"4\" width=\"18\" height=\"7\" rx=\"3.5\"/><circle cx=\"7.5\" cy=\"16.5\" r=\"3.5\"/><rect x=\"13\" y=\"13\" width=\"8\" height=\"7\" rx=\"3.5\"/></svg>",
		"providers:grok": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" color=\"var(--cortex-seat-grok, #f38fb2)\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\"><circle cx=\"12\" cy=\"12\" r=\"7.5\"/><line x1=\"4.5\" y1=\"19.5\" x2=\"19.5\" y2=\"4.5\"/></svg>",
		"providers:glm": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" color=\"#6689ff\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linejoin=\"round\"><polyline points=\"5 5 19 5 5 19 19 19\"/></svg>",
		"providers:qwen": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" color=\"#8a79ff\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linejoin=\"round\"><polygon points=\"12 2.5 20.5 7.5 20.5 16.5 12 21.5 3.5 16.5 3.5 7.5\"/><line x1=\"13.5\" y1=\"13.5\" x2=\"20\" y2=\"20\"/></svg>",
		"providers:mistral": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" color=\"#fa520f\" fill=\"currentColor\"><path d=\"M3 4h4v4H3V4Zm14 0h4v4h-4V4ZM3 8h8v4H3V8Zm10 0h8v4h-8V8ZM3 12h18v4H3v-4Zm0 4h4v4H3v-4Zm7 0h4v4h-4v-4Zm7 0h4v4h-4v-4Z\"/></svg>",
		"providers:perplexity": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" color=\"#37c4ce\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\"><line x1=\"12\" y1=\"2\" x2=\"12\" y2=\"22\"/><line x1=\"4\" y1=\"7\" x2=\"20\" y2=\"17\"/><line x1=\"20\" y1=\"7\" x2=\"4\" y2=\"17\"/><polygon points=\"12 5 18 9 18 15 12 19 6 15 6 9\"/></svg>",
		"providers:deepseek": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" color=\"var(--cortex-seat-deepseek, #4d6bfe)\" fill=\"currentColor\"><path d=\"M3 13.5c0-4.4 3.8-8 8.5-8 2.6 0 4.9 1.1 6.5 2.9L21 6.5l-1.2 4.2c.1.6.2 1.2.2 1.8 0 4.4-3.8 8-8.5 8-3.8 0-7-2.3-8.1-5.5l3.6.5-1.5-2H3Zm11.5-2.5a1.25 1.25 0 1 0 0 2.5 1.25 1.25 0 0 0 0-2.5Z\"/></svg>",
		"providers:kimi": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" color=\"#b5afff\" fill=\"currentColor\"><path d=\"M14.5 3a9 9 0 1 0 6.5 15.2A8 8 0 0 1 14.5 3Z\"/></svg>"
	}, Ft = {
		"status:working": "var(--cortex-status-ok, #3dffb0)",
		"status:reviewing": "var(--cortex-data-frost, #5ee7ff)",
		"status:idle": "var(--cortex-steel, #8a8aa8)",
		"status:stalled": "var(--cortex-status-critical-bright, #ff8fa3)",
		"status:attention": "var(--cortex-status-warning, #ffc93d)",
		"status:queued": "var(--cortex-threshold-luminous, #9b6bff)",
		"status:starting": "var(--cortex-data-frost, #5ee7ff)",
		"status:offline": "var(--cortex-control-edge, #6e6b85)",
		"status:paused": "var(--cortex-threshold-bloom, #c4a8ff)",
		"status:completed": "var(--cortex-status-ok, #3dffb0)",
		"status:rework": "var(--cortex-far-sodium, #ff9e1b)",
		"status:blocked": "var(--cortex-status-critical, #ff4d6a)",
		"utility:advisor": "var(--cortex-threshold-bloom, #c4a8ff)",
		"utility:agent": "var(--cortex-steel-bright, #ada9c4)",
		"utility:blocker": "var(--cortex-status-critical, #ff4d6a)",
		"utility:builder": "var(--cortex-data-frost, #5ee7ff)",
		"utility:complete": "var(--cortex-status-ok, #3dffb0)",
		"utility:docs": "var(--cortex-steel-bright, #ada9c4)",
		"utility:evidence": "var(--cortex-series-3, #7fd9a8)",
		"utility:forYou": "var(--cortex-far-sodium, #ff9e1b)",
		"utility:heartbeat": "var(--cortex-threshold-luminous, #9b6bff)",
		"utility:history": "var(--cortex-steel-bright, #ada9c4)",
		"utility:maestro": "var(--cortex-threshold-luminous, #9b6bff)",
		"utility:moving": "var(--cortex-threshold-luminous, #9b6bff)",
		"utility:noCapture": "var(--cortex-control-edge, #6e6b85)",
		"utility:ownership": "var(--cortex-threshold-bloom, #c4a8ff)",
		"utility:priority": "var(--cortex-status-warning, #ffc93d)",
		"utility:queue": "var(--cortex-threshold-luminous, #9b6bff)",
		"utility:reassign": "var(--cortex-data-frost, #5ee7ff)",
		"utility:reviewAttempts": "var(--cortex-status-warning, #ffc93d)",
		"utility:reviewer": "var(--cortex-data-frost, #5ee7ff)",
		"utility:session": "var(--cortex-steel-bright, #ada9c4)",
		"utility:skill": "var(--cortex-threshold-bloom, #c4a8ff)",
		"utility:static": "var(--cortex-status-critical-bright, #ff8fa3)",
		"utility:sync": "var(--cortex-series-3, #7fd9a8)",
		"utility:task": "var(--cortex-data-frost, #5ee7ff)",
		"utility:terminal": "var(--cortex-threshold-luminous, #9b6bff)",
		"utility:thread": "var(--cortex-threshold-bloom, #c4a8ff)",
		"utility:tokens": "var(--cortex-threshold-bloom, #c4a8ff)",
		"utility:whisper": "var(--cortex-steel-bright, #ada9c4)",
		"providers:claude": "var(--cortex-seat-claude, #78bce8)",
		"providers:codex": "var(--cortex-seat-codex, #c4a8ff)",
		"providers:gemini": "var(--cortex-seat-gemini, #6fd6a5)",
		"providers:grok": "var(--cortex-seat-grok, #f38fb2)",
		"providers:deepseek": "var(--cortex-seat-deepseek, #4d6bfe)",
		"providers:hermes": "#f59e0b",
		"providers:llama": "#4285ff",
		"providers:mistral": "#fa520f",
		"providers:qwen": "#8a79ff",
		"providers:cohere": "#77bf94",
		"providers:perplexity": "#37c4ce",
		"providers:kimi": "#b5afff",
		"providers:glm": "#6689ff",
		"providers:groq": "#ff633d",
		"providers:ollama": "#e7e7eb",
		"providers:openrouter": "#7c83ff"
	}, It = {
		anthropic: "claude",
		openai: "codex",
		google: "gemini",
		xai: "grok",
		meta: "llama",
		moonshot: "kimi",
		zhipu: "glm"
	}, Pt["utility:dateRange"] = "<svg color=\"var(--cortex-data-frost, #5ee7ff)\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><title>dateRange</title><path d=\"M4 6h16v14H4zM4 10h16M8 3v4M16 3v4\"/><g class=\"cv-nudge\"><path d=\"M7 15h10M14 12.5l3 2.5-3 2.5\"/></g></svg>", Pt["utility:coverage"] = "<svg color=\"var(--cortex-far-sodium, #ff9e1b)\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><title>coverage</title><path d=\"M4 12l8-8h8v8l-8 8-8-8z\"/><g class=\"cv-pulse\"><circle cx=\"15.5\" cy=\"8.5\" r=\"1.5\"/></g></svg>", Pt["utility:exhibition"] = "<svg color=\"var(--cortex-data-frost, #5ee7ff)\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><title>exhibition</title><path d=\"M4 4h16v11H4zM7 12l3-3 2 2 2-2 3 3M12 15v3M8 21l4-3 4 3\"/></svg>", Pt["utility:behavior"] = "<svg color=\"var(--cortex-threshold-luminous, #9b6bff)\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><title>behavior</title><path d=\"M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM15.5 8.5 13.5 13.5 8.5 15.5 10.5 10.5z\"/></svg>", Ft["utility:dateRange"] = "var(--cortex-data-frost, #5ee7ff)", Ft["utility:coverage"] = "var(--cortex-far-sodium, #ff9e1b)", Ft["utility:exhibition"] = "var(--cortex-data-frost, #5ee7ff)", Ft["utility:behavior"] = "var(--cortex-threshold-luminous, #9b6bff)", Lt = {
		...It,
		chatgpt: "codex",
		antigravity: "gemini"
	};
})), zt = o((() => {}));
// ../../../foundation/frontend/src/core/components/RecessedWell.tsx
function Bt(e) {
	return typeof e == "string" ? Ct(e) : (0, Vt.isValidElement)(e) ? Bt(e.props.children) : !1;
}
function j({ tone: e = "quiet", valueState: t, valueThreshold: n, utilityIcon: r, statusIcon: i, iconSize: a = 14, tooltip: o, title: s, tipPos: c = "above", role: l, dataLabel: u, ariaLabel: d, onClick: f, stacked: p = !1, iconOnly: m = !1, className: h, style: g, children: _ }) {
	let v = !m && _ === null || t !== void 0 && _ == null || !m && Bt(_) ? "missing" : t, y = (0, Vt.useId)(), b = [
		"cortex-metric-pill",
		`cortex-tone--${e}`,
		h
	].filter(Boolean).join(" "), x = v ? {
		ready: "completed",
		good: "completed",
		warning: "attention",
		critical: "blocked",
		missing: "offline"
	}[v] : i, S = x ? /* @__PURE__ */ (0, Ht.jsx)("span", {
		"aria-hidden": "true",
		children: /* @__PURE__ */ (0, Ht.jsx)(jt, {
			status: x,
			size: a
		})
	}) : !v && r ? /* @__PURE__ */ (0, Ht.jsx)("span", {
		"aria-hidden": "true",
		children: /* @__PURE__ */ (0, Ht.jsx)(Mt, {
			name: r,
			size: a
		})
	}) : null, C = v && /* @__PURE__ */ (0, Ht.jsxs)("span", {
		className: "cortex-value-state-label",
		children: [
			v,
			n !== void 0 && `: threshold ${n}`,
			": "
		]
	}), w = v === "missing" ? "not reported" : _, T = o ? /* @__PURE__ */ (0, Ht.jsx)("span", {
		id: y,
		role: "tooltip",
		className: "cortex-metric-pill__tip cortex-tooltip",
		children: o
	}) : null;
	return f ? /* @__PURE__ */ (0, Ht.jsxs)("button", {
		type: "button",
		className: b,
		"data-value-state": v,
		"data-has-tip": o ? "true" : void 0,
		"data-tip-pos": o && c === "below" ? "below" : void 0,
		"data-stacked": p ? "true" : void 0,
		"data-icon-only": m ? "true" : void 0,
		"data-label": u,
		title: s,
		"aria-label": d,
		"aria-describedby": o ? y : void 0,
		onClick: f,
		style: g,
		children: [
			C,
			S,
			w,
			T
		]
	}) : /* @__PURE__ */ (0, Ht.jsxs)("span", {
		className: b,
		role: l,
		tabIndex: o ? 0 : void 0,
		"data-value-state": v,
		"data-has-tip": o ? "true" : void 0,
		"data-tip-pos": o && c === "below" ? "below" : void 0,
		"data-stacked": p ? "true" : void 0,
		"data-icon-only": m ? "true" : void 0,
		"data-label": u,
		title: s,
		"aria-label": d,
		"aria-describedby": o ? y : void 0,
		style: g,
		children: [
			C,
			S,
			w,
			T
		]
	});
}
var Vt, Ht, M = o((() => {
	Vt = /* @__PURE__ */ u(m()), Tt(), Rt(), zt(), Ht = A();
})), Ut = o((() => {}));
// ../../../foundation/frontend/src/core/layout/backdropFilm.js
function Wt(e, t = {}) {
	if (!e) throw Error("createBackdropFilm needs a video element");
	let n = window.matchMedia(t.mediaQuery ?? "(prefers-reduced-motion: reduce)"), r = t.onState ?? (() => {}), i = t.onFailure ?? (() => {}), a = "", o = !1, s = (e) => {
		a !== e && (a = e, r(e));
	}, c = () => {
		if (o) return;
		if (n.matches) {
			e.pause(), s("still");
			return;
		}
		if (e.muted = !0, document.hidden) {
			e.pause(), s("film");
			return;
		}
		s("film");
		let t = e.play();
		t && typeof t.catch == "function" && t.catch((e) => {
			o || (s("still"), i({
				kind: "playback",
				error: e
			}));
		});
	}, l = (e) => {
		o || (s("still"), i({
			kind: "media",
			error: e?.currentTarget?.error ?? /* @__PURE__ */ Error("Background film media error")
		}));
	}, u = () => c();
	return n.addEventListener("change", c), document.addEventListener("visibilitychange", u), e.addEventListener("error", l), {
		start() {
			o = !1, c();
		},
		stop() {
			o = !0, n.removeEventListener("change", c), document.removeEventListener("visibilitychange", u), e.removeEventListener("error", l), e.pause();
		},
		sync: c,
		getState() {
			return a;
		}
	};
}
var Gt = o((() => {}));
// ../../../foundation/frontend/src/core/layout/useBackdropFilm.ts
function Kt(e) {
	let t = (0, qt.useRef)(null), [n, r] = (0, qt.useState)(e ? "film" : "still");
	return (0, qt.useEffect)(() => {
		let n = t.current;
		if (!e || !n) return;
		let i = Wt(n, {
			onState: r,
			onFailure: ({ kind: t, error: n }) => {
				ke(n ?? /* @__PURE__ */ Error(t === "media" ? "Background film media error" : "Background film playback refused"), {
					source: `foundation.backdrop.film.${t}`,
					data: { film: e }
				});
			}
		});
		return i.start(), () => i.stop();
	}, [e]), {
		video: t,
		state: n
	};
}
var qt, Jt = o((() => {
	qt = /* @__PURE__ */ u(m()), Gt();
}));
// ../../../foundation/frontend/src/core/layout/Backdrop.tsx
function Yt({ light: e, dim: t = !1, backgroundVideo: n = Qt }) {
	let { video: r, state: i } = Kt(n);
	return /* @__PURE__ */ (0, Xt.jsxs)("div", {
		className: "cortex-backdrop",
		"data-light": e,
		"data-dim": t || void 0,
		"data-film": n ? i : "still",
		"aria-hidden": "true",
		style: {
			"--backdrop-artwork": `url("${Zt}")`,
			"--backdrop-poster": `url("${$t}")`
		},
		children: [
			/* @__PURE__ */ (0, Xt.jsx)("div", { className: "cortex-backdrop__atmosphere" }),
			/* @__PURE__ */ (0, Xt.jsx)("div", { className: "cortex-backdrop__still" }),
			n ? /* @__PURE__ */ (0, Xt.jsx)("video", {
				ref: r,
				className: "cortex-backdrop__film",
				src: n,
				poster: $t,
				muted: !0,
				loop: !0,
				playsInline: !0,
				autoPlay: !0,
				preload: "auto",
				tabIndex: -1,
				"aria-hidden": "true"
			}) : null,
			/* @__PURE__ */ (0, Xt.jsx)("div", { className: "cortex-backdrop__fog" })
		]
	});
}
var Xt, Zt, Qt, $t, en = o((() => {
	Ut(), Jt(), Xt = A(), Zt = "/brand-media/brand_artwork/divergent-cortex-master-00.png", Qt = "/brand-media/beyond-the-portal-assets/beyond-the-portal-1440p.mp4", $t = "/brand-media/beyond-the-portal-assets/beyond-the-portal-poster.png";
})), tn, nn = o((() => {
	tn = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAG4AAADACAYAAADlTVZlAAAoUUlEQVR42u19eZxkVXn28557b+1VvU73LAwzzQwjIMsnmOBGxAQl8KmYROP3U6OCJmgiASQxfOaLUWPUuAUxiUjQKAHUIIjLKBMxCig7DMvAMMMMzNJLrV1V3V3bvfec9/vjVnVXVdfeXT3dWM/8aqrr3lu37jnPfd/zbudcQg9dBTPj9pvuRTqdQiY7h3Q6hVR6GuHIJG669d+w6/bd3oOHnuufnUmvz+dzY6ZlnmRL+2Svx7t9ZHj9P+TN3E8+/NH3LjovHeuGvVjw/Zt/BU3TkUpPI5GII51OIjWTwvj4Ydz6w6/TD759n+fo+OG+2dmZ0Xwhd7xpmmO2bZ1o2dYJUsrjpLRHlFR9ipVHCEGTU+MYHhy55k1vestVf/iOc1X17/WIaxN33v4okslpzM3NIj2TQjqdwnQyjn3P7cXP7r6dvvefd3vHxw8PzM3NjeYLuS2maW6zbWu7ZVtj0rY3SynXSSVDSikXM4OZK86v6wai0Sm177m9YmzLtqe2btl2/te+9U9T1dfRI64G7rrjSUQTEXjcHkTjUaRT00imppFIxLB33x7c++BPxU3X3+mPRKf65+ZmN+QLuS2WZW03LXObbdsnSNs+Tko5VCRIXyCoRFLtbhdCwLZtvv/Be0gIgZHh0fzQ4Lp3XPTmt3//T//yLRXH/sYTd8ctv0YqnUIuO4fEdAKpdBKJRBT3PXAPnn3+Me0//u3H/mg0PJjJzG4sSZBlWyfaljVmS7lRSntYKRlQijVmBUeAyqWotS4mAgzdxU889RgmJo9QX18/QsE+uN3uGz7xsc994A0XnSnR9llfBPjZD59CLDqFWCyCVDqFZGoa4fAkbvvBdzATTek33nxbIB6PDWcycxsKhfxYwSxst2xrm21bW23b3iilHFRSBhQrUUvFLRVulxtHJ47ws/ueJsUKwWAIQX8QpmU+99rXnPf6r/7HZw6XH/+iIu7he47g4IH9yOfzSKWSSEzHMJ1MYCo8gdt3fhN7HkwYv7h7V3A6mRjOZDKbCoXcCaZpbrMsc5tl21ultDdIaQ9IqfxKKapUb92DrhvI5bL8+BOPkGmZUKwQDAQRDPRxKj0tTz7p1PecfdY5t3z8c5fNf2fNEveD79yPWDSC6WQC08k4kslpjE8cwc67vo377zroeujh+0LxRGxdLp89Lp/Pj5lmYbtlWdst2zpe2vZ6W8oBpaRPKTUvPcwMopXtEiKCoRv85J7HKD2TBsCQyiEuFOzjaCxMmzZuvvnDl//fi//PxW+w5r93rAlohB999yHMzKRQKOQQiYSRTE0jnojiwMH9uOfBndh1+273k0/t7kulp0cz2cymQiG/zTQLJ1qWNWbZ1hbbtkallH1KKe8CQYySlnM4OrZd4PX6+NChA5iYPEoMgFlBKoVAIIi+YB+HI5MUCvUdfvUrzz3v6zd96UDpxloVxDEz/utbv0AsGkEqnUQ8EUMsHsGBg/vw4O6f4/b/vNe7b/8z/emZ1Eg2m9mSL6o40zK32Za12ZZyREq7T0rpLo0/1WPQCgtSC20GPB4PZmbS/Nxze0mxgmJeIM4fQF+wnyOxKdI0Tb5kxymXrus//uvf/uG1TntW8mK/d+PdsG0bqdQ0piKTSCTiiMUj2LPnCex57gG65Yb/9j5/6OBAKpVcn8tlji8U8tsKhcJ2y7ZOsC3rONu210lp90mlDKUUyqUHWH3k1AMzoOs6NKHx3mefokIhDwYvIi4U7OdobIoUK2xYv+n2v7j0ine8/7K3FgBA78aF/eS2xxAJTyJVVG2J6TjC4Ulc+qF3IZ4+Ir75rz/ygXnQMIz1/X0DW15+1iu2v+OPPrjdMq2tlm0dZ9vWOillQClpKFUuPYzSvbZWSKoGszOuuVwufv7556hgFpzGNLBSmRkzM6lX/PKen29n5qeJqHPi7t31HA4fOghN1zE5NYF4PIJINIyp8AQu+qNzYXJau+5Lt/oBGjQM18bh4ZGtF7zhzdveftGfbbcsc8yyrI22tIeltANSqiX5QGsLjEAgyNFIGOl0CkTU1LUgANlcZsPRicOvI6KnW+6Z2268F/FEBMlUEtFoGIlEDBNT47jr3tuRi7J+/Tdu8U9NTQzPzKQ25XLZLflC4cSCmd9mWdZW27I22rY1JKX0SyW74gOtJXg8XoCZn3/+OZJKQrEqjsmLx7hQqJ+j0SlSSkIqidHRDT9533s/+LYrr744O0/cD799P3z+ACbGj2Ji8gii8Qii0QgOHT6I+x7dhReeyhm33n5LMBKZGp7LzG7KZjMn5Av5bZZpbjdNc4tlWxts2x6UUvqUkqTUyvhAawmapiMUCPLzhw5QPpcrjmutEWdLGz6/P3b2y199/hc/e91uuvG6n+Lue+7Ck0/txsNP/Q9+dedzrnvv+59QNBpZNzM7c1w+nzuhUMhvLxQK20zL3GJb5qgt7QEppU9KBWYncO34QMCLU70tDwb6BzkaDSOZTBDD0TwtE6dsEBFO3H7SR+576Gef14WmDfj9gd/etu3EbZs3b9nxmc9/7ATLsjZbtrXetq1+KaWn5AMtMrGrSFo8RvUAAAxGKBjiTGYO6XSSWhnXqkEg2LaFxHTs/E9+9Nqv6c/sferl8UTspomJo8MFs9DWCblHUktwuz3QhIZoZGrJ6mh2Nv2yRx9/8Ex9cmrcFYlFPKG+fsTjUTj+UQ/LBSE0BP1Bnpw8SlLKJZ6NkMvnBienxt+iCyEok82QaZkYHhpR0WhYSKV6I9Uyob+/n1OpBHK5bEumf0MQIKWN6WTizTozCADNzM6AQDQwOMzxeIQULzi7PXQAZgSDIbYtC8lkZ+NandPCNAvH6QwIwKEoNZOigf4BHhpcx7F4lICe2uwIDLjcbvi8Xp4YPyo6N9jqfo91gKk8oZ5MTtPQ4DAPDAxyIhFfq5GlYwoSAgP9A5yIx4Rt23B6thPy6ve+7uxdII8BxBMxGh5ax/19/ZxMTVNPZbYDxnD/EOfmMshmM83CkB1DB0NU3wzMQCweo9GR9SoU7EM6naI1G9VdQTAzgoEgdKEjnopQ55I2f8a6e3QGE4oiVX4Ys0IkGhaj60bZsm3Mzc325K4BGIDLcKE/1K9i0bBYlnhsg1PoYFCFI132p5QSkViE1o+sZyUlZTJzazef0mUQEYaH1vFMOiUsywSBlh6gaNDVOsAErj5k4Qdt20IkGqaRdeuVbdsin8/9ZpLHJRq4rDySoAkBTdcxNDDMyraQyczB6fHuWuQ6l3idD+ZX3yWEgmkiGguL4aF1HI9FqWAWinHKF1/Iy+mCBZKICEII6IYBl+GGx+WFzxtgrzsAnycEnysIrzvAypijhx+9m1aqV8oSqZU/t6Cinah/vpBHYjpB69aNqnB4UliWtSYFr4KYYiPnydF1hxyPj32eAPzeEPyeEHzuEDyuAFyaFzq5QNAJisAKYMVwuQ2awQtSsdKW/2Jro+gOVB7J1d9kJzqdzWaQIBLD60Y4Ep5yYm+rkbyi5pgvu4Oj3R1yDLhdbnjcPvZ7Qwj4QvB7+zjg7SOvKwi37oMhPBCkE1gDlMPvojJyrfhiwOt3cSJlr2gTnbr2smG0XmaGAYCA2bkZCCIaGXEkzwlKHwv2eD6NxFxS+Atjjtvlgdfjh98b4KC/H0H/AALePvg9/fAYPrg0LzThImIBMFElOWWd0FSGCB6vwTKuVkxNAlXFQlXKcv6tsgqEkEqnIISgdetGORye6lporHQTMXhBd5MTcdc1HW63B16PjwO+PgT9/QgFBhDyD86rN7fugy5cJEgDWMxLToWhsUQITcDt0sBqZcd7R1VWOHANunG+kJSQmE7Q0NAwhofXcTQWobICrNZRNo5yiaDiaUpqzeVyw+8LIOALcSgwiP7gEIL+AQ75B+FzB8lj+GBoHhKkA3DCgg45pfN1sUMZMDw6BBHxCicn9eKdXNsdYCw2gcuQSMQxMjKK4VJQusGlV1YRM0AEQY5B4HF74fX6EPL3cyjokDMQGi6qt3543QEYmoc0YYDgqDaUCl/Lr3eFwQz4Q242s9bST9YmargDZRdW94JL3cWIRsM0OrKe+/r6MZ1MzLeoJIAkBIyiQeD3Bzno70NfaAiDfSPoDw6hPziMoK8fXncQbsNLujBApAFM8+dZqckXjVArEEIE9A/4Ec/PdCkiWR813IHSBIjq7bU+AYoZkWiY1o9uYMNwgSVTX2iAB/rWYSA0jKGBUfQHhxHyD8Dv7YNb90LX3M64g9VDzuL2UtESJQiNoBsCukvAcGlweTTb5dYyHp+e13V9MDE1Y6z09erM3MAdqGxLue9TAgGQSiESDdN5r32TfMWpr6eBwHqhCQMalZIPjnQeM3Jqa3oQASQImkbQdIJmCBguAcMlLMOj5QyXSLs82rTh0iKGW5syXGLCcGvjuiEmDReFdQPeyAuFmwDatNJN0oH6RC1uce1Od8iTiIRj9Ky+j37rZUMc9PXTsaj6qpiJQ0Wp0YrkGATdIOguYRkukTXcYkZ3UcJwiajuEpOGS0xohhg3XGJSMyhsuJBwe5AiL7IA8rt3TfOGrUEIQbAtQNNpCzOvrANXhF4ipMp7WdwhdTZWGKSKaXx8koR8mM866yzesHETCRJdq1wukSOEQ44oSo5ukKUZIqsblNYNMa0ZFNUNmtQNMa4ZNKHrNKk5EhN3eZDWfMgAKOy9Z5YHRj3QdQFpMaQN5BdqhjF26iBMAxgedbZlYixWjqpK6GDMB5krBaQ6fsItCQ8RYTadpWcePwiw4LEdG8kwjDaG7rJ8PBXVWVGllQjSdLKERhlNpxlNp2lNp4im06Sm0YTQaVzTaVLTKawZSBhupI2AQ8y+X2V5YNQNJQiwGNImFHIAks4vDp8UxMjoagwFLYZem40azncbQkNEsE2Fieemye0xeOtJI/D5PIvdBZoPeIBowRggAVNolCWBGaFRQgiKCg0TQqMJodG4EJgUOkU0DQndhbQ7gAw0FF54tMCBfh1CI0ibISXBzANIOz83eoIPA5vWBjHN0KI7UN3jXPFi8KKqZgBgJswlLEpG59gzpnGwz0tEBBBMImSIMEOCEkSIksAkEY2TwIQQNEkCESEQ13SkXT5kNS8KE3ss9vg1MBGUBJQELBPIFTMpJ7zcc6z7c8VQY5oVV7zVErXawldfJJVFxFLA49fuIIGdRDRJhAgICU1DWnMh6+mHGdkv2XALMDFYAkoRbBso5J3z+AYNDL5IJGap0Cv9tzoyVp4g52qLpJWfcdImRLQTzDc4sUdHc7IELAvIZQG3XwMTXjTqrJsoFcRWgOu4A23zVXlWACwGjj9mhtiLCgIojVIOGroDv8ETElcbBJhbdwd6WDUQqJmMqTZQUNOwbJtK6rG/XBDFusqa7gDQorS1SEdP0y4fBBiipmi17HwvMN6seKhnKy4fBAM1g8GtO9/l6FGzUhDg8kBpDee7yh1YorbrKctlgiiGvCpEpX7ZCdfTqq2hJ5DLhqLElflxS3C+e7ysHMrGuKU7302P6C3T0BYarZ25MMZVDGCtZb4X/9KxbupvDoTzWlx3UvGpReebivUlPSwXGkgcM4uGxUEtMdFiurUXOWkLjfxix6qcF6sa3lujyuby0vAeVhQC4Mp4JbfqfPe0YrfQiqkgeFHIq4Rld76xPKf4zQE1GuMAFuUzizpyvue398zK5UKtGR3lKEpcNS/V0lZfeZajSZC558W1jeZ+XN0jWilGbo2P3jo3baORxAE10jqN3IElSQ31ZK4NNLrPBZePcfUzqU029fhYfjTuU4H5Ki+u8bY8me8eOkWjyEmx0qscLTvf7TsJPapbRZOemk/rlA5ubD82db6b2ZU9tAFqYpzQ4qhVLee7lV7vFZ2sFOZVJXfgfHeAnsy1hcZ+HNVzB4qfav5d63MjieoJ2/JCwIme1ERLme+y3T1ylhfN/LjKJGqbubg2dV9PVS4TipEToKVcXJ1xcGGOdxOZ69HWHppZlbXr7Frt5TbqUXq6dNkgaoci65mYZU73Kljt58WMZj27ULrQcPZNg9mq7V1Lj+m20DiRupiW5c9899A2GqdSG+binO+3Wnbeo3clURVg7izz7YBasT167C4TBFendVD2qVk3d2SF9tASGA0fXSoqRrGOM9890lYai8a4dpLhHdDVY3iZUGPCB9C0f+sduxYfRLBGIapN/ybFlYte1ZN8elhONPbjqLmv1iDz3SOrK2iWuBaLbMlOMt+tk9ejeZlQZpzUskbanvPdG+SWGfU6VFQ4bB07350c2kNDNMmU1Qx5dex8Nw+e9IhdJggujWvLkfnu0bLcqNujFRLXbuZ7EXoj3IqhuF5lG9m2CnbbSvpwb2p/O2h57kDx4AaZb64iq10Weqy1jqYZ8MqlMmp9nRvv7uGYoLiW1+LahXbClz13YeXhTPqoXXPXUjf3mOgSms3W4fIHRsx/p/GCGW3/Sg/LDgGujFe273z30B00ti8qStDrZb5bT6A2deR6lLeI5lYlo2K9yo5s/B4dKw7HHWiVtZrOd+us9QIr7aHRRKn5BWpqO99c9t7c+aa6exadsIdmaDoHHDWWPaz4ZuuZ7x4ry466XapzecFQ2dGdrGbYVBV2qCuf/fqHQADcpo6tH7ymmx21atC0dKF6KnHNWah1Mt9tc9vhal4vueQreOy5Kfxy//O478vv73qnrR40dAeqp1o1yRPUVJHdrfM6+J2/EgNB77m6Lra/6vIbcMNlF+C+f7642722GtBg0kfZAyNacr47R8dryW48ZQzPj8cvOTSZ2PmZd53zd4aub3/Vlf+BGy+/EA9e+yKVwBZCXqKdRE21cDZalaECLZic9eA99XxEp2eFtOWOVDr7yYNHIj/55/f+zt8burbj7L+8ATdfcQHuv/bSrvflyoIbDi2Vj2jpKPO9cES3jBOIEJRSsEwLIb+LzXzhxOnk3McPj0d3/tv7XvsJl0t/ySv/8mv43lUX4oFrXhwqtChMdXusaFW24Ehz2ekaON/d0bQMQYS8aWHA74LyGrAtG6Zpbk+n7Y+Z+fw7v3Hpud/RdO3msy//xrM/mAjz1q3H44y/+NrK9HLX0MA4AReNk5Yy341O18oMus4bUJqWYBYK1B/wsEsTMASggWFb1rbZmbm/jUZiO2/5i9/9tG7op5z+59fRzr+5AA988T3d799jgKp1ThY6qv3MaQtLZXS8uK9TXyEIkFLCgELQ52JdEHQNMARBA0Na1lh2dvbq6Wh85+2X/+5nNV0/9ewPf1l894o34P4vvbgIdFYWqugirjT/WunqVszRJQUqHYkjci7YMk3q87ng1gUMQdAFFggkQFrW1tmZuY9EwrGdN3/won9yGfrpr7jyUvGND/wefv7ZPzkmHd1+kxvf5RXLHjbq/7rOd0UldH12lhpgJhRrCQkAK5CyEPS7WSNAFw5phgA0AhQDpqUwly0cP52c/aujE7Eff+2Sj3zB63Gd8bt/837xlUvOxc8+865ud/2S0EwW5pfLqHYHOtNp3HjPEh7RUpI4IoIggm1aNDQQ4LHNAyrgc0EjgJlhSUbBVijYCqbNyFsSs9nC5mhi5sqDRyI7v/DOq7/ocRsvO++S12ufecc52PXZd5etjLTaUP+6dKCBO9D6eUrd27UmEIqkwSFQMcPrNfj0HUMikzU5HMtjfGoGiWSG8paCrRhSMSwJ2Moh1C7kN8nZ/BWxZOaPP/7n/3rb0EDwW8JlPDFx4wfsrl14l6CjzuT9VjLf1UmfRoucL41SriCttMCmcHspsOMsyz8Xdw1tTGFsewHhWJYPHprGkfFpyszlYUmGZDjElQjMFzYmZguXRZLZtxLR9aedd8ZnABSOHQ3tQy9FTjqvbi1Tr9y90oUSaaUXM0CGIdwbtn2PsH23nEu81TWX+F+hDWn32Ik5xBMZ3n8whr37pzAVSVPelLAZkAqwigQO9BkbBlx8fjgc+xLWGnGLFxqt1d21HO/2st9LG0UqrUoCgaEAECDlITkT+4Kx9Yxv6tnU76jc7B8bufTrNo/MjGzathlnvSKLgwcjvPuJw3j2QJiSMzlYijEyEODjBz0Eq8CmXK1jXH3oqLEQWyNyGqvP5hOSOwNXWJVEjuSUDB7jhDPAmZk4lLxd23jSTm0mepoys3/AZuaiwYHsSUPHbdTO+O1TMD6e4IcfPsB79hwivw5IswB4vceo65cGfXE8rAkVHfZ+cdXDJVuVgmheVTonI0mBVy5cXmRXgZkfyT595yOBM9/2Vbbz58EuvN3jL7xqi8sTHBY5hMwUP7Q3KoJeZ0KfWnsCBx0V5XnL8Nwi7mBPC3BIW1j2UjGDnZmUquK40fOdH4vsAktzHEp+k7yDt8LKXKUKk5+QySkSdo6dSIzT9LVI3LyarIghl9As893d/GkFHMIcaSMAqkQXkax5/Oj5EKPng5QA7HyGgHESpSmz5NwERRUg1yBzznMHAHSS+e4AnccqaUHqgAWJQ5XEVYOOuxA0+oZSW51t5efiJidYpRDzpK3qm86pISxJCQDI0iXXkbhGKAWsCYACr+LISX041nULVUCNMt/dh+OAlyxLhiNxqDHGtdxwctQl81od4+p2VSNUuQsr0PDyWCUzQ3HxyfSdSFyZoaN4CcUw3UeD0gU0CXfUzHy3cur2LqQZyv04LnY2kQCAjlQllfwT5tVMXF00dL6bZb65zvZuoCRtRXsCih31CVBnqhIOgZKdcW6toWq5jFYnfdTZ2bX2L2TAS5kBxQAJAlEHEldunarVbpjVhliQmnZq7aoPa7W4bxnycXB8OMUomZhtS1y1870GeSv5cfWvvrnzvRLg+YhJKWoyryo7ME6AcrdibY5xerWKW51t4CrnGwtWZScSVzxXyRVYnW1ujObPHQCWs2VLsiqpLGpSJI7blTjGggPO4GIEZu1RJ2rpwob++KL9dQKay32hxQy4Y1E6ZjwRcadWJcGROKm6f+1d6Q+0VVXQJJHaxcGiVHPCzAvGiTP4daAqnaiJo3LXorwtWtq3ClyfpJrlDl1TulxRsrCgKoFOJK7iJljdkZO6EIt9gHLnu2xPs8aVPOP6WFo+DmXqjYv+F4jRgR9XbDgkr82UTun6F6V1OkJXrbMFiVNFg6JoDTKoA4krnUutZYljOOXOS7j47o8SC36cUiUHvKSsO1SVKB/j1h5ztY2TFjPfHTjjnZfnUaXzPR856UDiSpCKF/J6awy1l/YtxyppFZWFqEqSUtTyHcUqnXPxWo5VNq9ibQQul76udYAxf3dVSVxn7kDxXaq1HDkpX9q3bed70RH14QwsHfaRmC/sUbwwxnVsnBSvWzKv3VhlexLXyAHvbusdV4CLlmDZGIcOgsylm2DtS1y9IpPaJNVXiw26oL2K9UVfprKgsORSeV7nqtLxB4uxyjXInA6AuIqk1uZ81+uShruWFGRmLHT2/BjXoTvARedbdXdw7hoEly+XUQ9N29XtIgbHYy4RVlJvRAKdSByKWXTJqz4fV3+5jEU7mzViKcmAju3X4vycYqhLKUcnCEHc0RgHLJwLaFovtRoxb5w0K61cppuyw9OQM76pBT+O5/NxnY1xJYlTzGuyWEgHo7mqrIcVa69eNEzUggkPQIjOqrxKFqVUDLmSzVjOHmnoDrRYQtlywzvsodjEYbi9bvJ63ey2iLUck5P4Jgtub378m2+HZA2W1CChg2EAEJAgCM2Nky++ZtF1zBs5q778vjaKEsctOd/Ve7k9G7/jkWTPg3uwJ6HzWWOjeNUwyfSczZkC24MqFgv/6OuvUdA2MGiSgDSApNCM/Inv/Zf8f//1S9nbtxl3/8MbAU0UitNYBQMkFUMqQC7P5LIVR+WqC3XRJPM9f0xLJ2obr/vDt+If/vHfcc/Tij504aj+yhNdBGaX4uQOztI1OsiSjDmleI5txC07mXj8mj+YGFy/I2wrGlcK4Wd23Wn29bmvZ0u8DJqxSdM0n65rbgW9UKyIXlPQudZaCdyEpOqqsFbp6Nh4ExACODiVxadunaBLfm+U33SmjwzNKS1kxS7bVoO2zYPS5uMti2EV1zmxbMCy2U49vSdr2ZxmiIKmu/ZuHdu40zeQf3q2oBJ+r57lA18Fbf/gseSiLTiqsswBX5T5rvpCbY5WRtkIQUjMmPjKzkmanB7md7+2DwG3I262zbBKL6kW/rYVLIt10+aQZauQaTMsaW5XpJ/u87h+MjTg+dbxQwH9i5/+kX3HJ96N4T4PXnPF9ceAijb7orVJH0vYv5Sja12wIBQsiW/fG6XP3hHH4TizKq1fUiTLtis/W7JEImBJgiWBXEGOJmfzF49HZ+/4xWNHbuwLeS7sD7j8P77/KG756Lvw5PUf6nrnL6kfuHyqVbvVzE03dgelQp9fPDlNn7otjCePSJYKZQQtJs+WDEuh+CJYCjAlkDVlf2Km8LYjkbnv3vPE5HdGBjx/GPBqfZ/+r3244a/fiZkfXb1yDWsDotaqMnU5WEXGFxVXX3j6yBx97odh3LvPYlsS7Go1WSJPoviiine7+J4tyEA8bb7xhXDmprufin/v5OOC7/S5taHf/9jD+Ncr/wQPfvfDx7rJFVh4DFk1ukDScp+SiKAJQng6T9f9d5h+/HiO85ZgKatUZZmk2WUSV/nu/J0tsDeaNs87MJX5xv88Of39c1468H6PS4y++2/24NrL34t7v7ySBkz9UcxZoKaDLu3wgRJdkVkhCHN5G7feH6Nwqp/PP9XHOmzHaKkjaZaksn1lxyjn3ZTsmi3Y58zk8q9MzKo/e8s5Q/9p6PT9c64aH7/2ivfjtI35bjRlUYfVbXNJVbZfdt7Ip1t5CHLU5C/2JOmm+9OIZgQrVVstLiKrfF9R8hQLEAnYivRURv3WkZh1ze7n8zuvfsfgRwyNTnjdR/rg8XV3wQYq+78aOrfkXbVCVMu5n+41tGi0PHVolpJzNl9weh+v8xNZqlxd1lOVxXcJKEUgEiChQZAGIg2ShZjJ4fSsJU9PZa1Lrn6PvOVXO29/8PixC7qYWqh/6kVL+9ZecK2s52tMyVodMldsatFoGY/n6NaHErQ3qlhBK5O2aumrfJeKgCJZgkSRQDH/t2KB2Ty9ZDJJn7jr7se/lcnOjXavMfV3lVmVzZ3v+mi5FnpFOCYiCEFIZSz8dHeCdh8tsCKN7UaSpgBbEVBGFs0T6LyXJFCQBoZAtoBRy7LdXW1Lne2ioapcRuf7WKQqBTnO+q+fnaYHDs7BhsZSVUsaYMty0qrJKhJZ/iqSauiCDY26djNSqYS7VtvmIycdZr5Xk5qs2XgiKMXYczhN9+1LwmRihoApUeEKKKYqYkqvSmmjspeuaQVN18xuXn29Pc7Svlw1jpWhVWJWM4Elo+VwLENzeZtPHxtkoRlkWQq2hEOa0OqqRmd7JamAgMelpQ3dcAHoqrqshYZzB+qizv6WHhlxjFBaPT0xW6CH9sVoNptnQ9cgi2a/qClt5cZJJbGCNLgMLaZpRtccOmpQQCxacQcaS+HayiALImQLNh4/GKfkzCyHvBqLptK2eLwTQsDtMsZJ66aqbPT8uGZF5Ys+VL1aJG01cUtFZ/3Zo0kajyYQ9BDrmrZY0mqMd6JEqtDgcbsmCKKjKrPmHTY/qaUmKlVljfKE1RYhWS7Mj3uRGdp3eBJuzWS3S3d8uCppK5FVPtZpQkifzz3e5Y5pJHEltFCewDX/rLOhJjpvJEM4C6YtvJbcK0WjLZLK0hMHjpKy0uxziwWCqsY7UYymEGnQNFEI+H2TrUWelh+Vj9ks76cWK7wW9jbOgi+tdRoPBN3PDgbdB/0efc7QBURRYpZKZslomc2aeGz/UUqnw8rvZi4RVCltCy9NiGwo5I/V97SWDmpwZmfuQCdnbSR9yw4//ujVx3/+2aPpb04msmPJjHXKbNY6PZO3T8mZ9ljBUussW3mkWkweUWv9SkQwLYknD06K7XmTt2waY1MFyJniVZK2BenTNUwPDg3Flzq/sFPojYJVy1zdvBR+2ZIqx4wjc3n7yCP743cfmtyL7/39uwMP74+vj6Zy21Jz1kvnctbpmYJ9ct6UxxcsOWRJNlQbZJac9f1HY5TJFfjkbTsY2hBJXixxuqamB4YG57o776A0W30x9HJRX62Z7+qOfurfP4RM4Vw8eyQ9x8wH0hnrwC+enNqVTO0S/37VR0N7j85sjKfzO2ay1qlzOeu0TN7ekbfkZtNS/bZUWmllolq/UTJaxuMzlC3swRk7diiPf7OwlVYheYbGk+vWb8pEp46RxLVcrtzq/m5+u4jT/vRfFm2TP/sU7vjkp1TBUimlOBVN5Z/Z9dD+O/jZv9WvufbXAy+E546LzxReks6Yp2Xy9qnZgjyxYMmNpiVDtmJSVeudCCJMz+bx4J5nxBknFtTwuh3CUq558nQhw96+oIUpazma1HZH6Us9YcuFeVT81yVor/9/i7bd+8+XYudte2xmxCxbxcbjmd33PP7Idw7fcqXrpp8/P3Q0ltmSnCucPJOxTsvk7ZfmTLm9YMlR01Z+KR1VlM3bePiZ/eKUsSyPbTkDNvqIAOiaOkp+TQLdIa4ZFk2zaivz3YaCl5JzSqncSjbunCsXP5X46a9fhl8/HTUBTOVNOXVgYvaBR/c9jrs+937vPXsiI1PT2bHkXOGU2ax9ejZvn5I17a0FU63be2jck8nlcPL2l0F3j0AXPIFjOIg4EseoMwYu3QF3VgOSsZn03Md8A/zksWpoCS9931cqW/jLj+Knj56NydhsDsDhTN4+/Mj+xC9fmHiGbv3YuwOPHUyMhqdz29IZ89R0NndaOPzUyaeeeOrogM83ruwG1sMyod7JF1RlB5nv8i11aSU+bKv8VbtfeOj7F45dsOoeqkHnfrrm9vuu/QCnMuasUphNzZkH7to9tWt27ofi85de3Tc6kFi/edicKMxySErVvaqhBreFXmtXZ7JV9S0CNBc/Q2778slvnXrXjqsYm3b4u9bG5carL69Us49d90H86B+/oLxuT5KhJRULFMx8NpXI3AnwjpW+vtrGSbuWZTVnRHD7xP3+YXFZ+Gn56Muu2ovXvvGUlW7bsuLMD3x10bbUn3zJnpst/MCW8mKAAsv9m40iI8Ugc5NlLtC68y0EwRd0/XRwo/fi2KHMo2f+sR/nrnHS6qF/vQeaSzxq2vnHqdUQTXuoH2RmZsFFh3T+hcV/o2obKo4HwICmaRwa8N+8afvgnyZjmX1v/7sz8doLTz7W/dtVvOYPNs5YKruTlvCo7Hqo59ozmPRQMPQCs9LhrCauSotHcJEV5z8ubimtiMIKzuJnzjuz9Hi9cmTDwK9fsm3sn9LxzPR7rvjf2HLCwLHu165j6qBkd0DsIl1dwcD6UgixVr1cfROuhRA+O36loRvwenyz+tkvf9Xr82aehUaKIBQJYudxlsREBBJi/rMQxUAriIlIaUJjTdOUbhjs9/nVGy96ffbm6++UH/vye0Da2luCohNs3K7jgV1Hnn3ywL13BQLB35NSCimlLpU0pLR1xUpjZmJWQipFSkohlSSUwm7KufuZi6t6zxerlp5uIuBxe/Iul2vc6/M9Hgr1/Xr9yMZH6MoPfAoFMw9NdwpAhShVOxFIUDE2R/P7hNDm43zOExQJQhNwuz0YGV6P91325mPdlyuO6z5+N6atZzZFwlNDBdMUplnwWLYVsG07ALBHSqkpJQ3Ltn22bfXZ0g4ppbxKSU0xu6W0g7Zt91m2FZBSuooa0L35uC08M5N+JBgM3bVx4+aH//zPPnz4jFeNmr9/3tvw/wF3HB8lavioTwAAAABJRU5ErkJggg==";
})), rn = o((() => {}));
// ../../../foundation/frontend/src/core/layout/SiteShell.tsx
function an() {
	try {
		de("Reading sidebar preference", "verbose");
		let e = window.localStorage.getItem(ln) !== "hidden";
		return de("Sidebar preference read", "verbose"), e;
	} catch (e) {
		return de(`Sidebar preference read failed: ${String(e)}`, "warning"), !0;
	}
}
function on({ siteName: e, doors: t, pages: n, sitePages: r, currentDoor: i, currentPage: a, homeHref: o = "../portal/", homeDoor: s, tray: c, children: l, onPage: u }) {
	let [d, f] = (0, sn.useState)(an), p = t.find((e) => e.id === i), m = s !== void 0 && t.some((e) => e.id === s) ? s : null, h = /* @__PURE__ */ (0, cn.jsx)("a", {
		className: "app-shell__link",
		href: o,
		children: "Portal"
	});
	return /* @__PURE__ */ (0, cn.jsxs)("div", {
		className: "app-shell",
		"data-light": p?.light,
		children: [
			/* @__PURE__ */ (0, cn.jsx)(Yt, {
				light: p?.light,
				dim: !0
			}),
			/* @__PURE__ */ (0, cn.jsx)("a", {
				className: "app-shell__skip",
				href: "#workspace",
				children: "Skip to workspace"
			}),
			/* @__PURE__ */ (0, cn.jsxs)("header", {
				className: "app-shell__header",
				children: [
					/* @__PURE__ */ (0, cn.jsxs)("button", {
						type: "button",
						className: "app-shell__brand",
						"aria-expanded": d,
						"aria-controls": "site-nav",
						onClick: () => {
							f((e) => {
								let t = !e, n = t ? "shown" : "hidden";
								try {
									de(`Writing sidebar preference ${n}`, "info"), window.localStorage.setItem(ln, n), de(`Sidebar preference written ${n}`, "success");
								} catch (e) {
									de(`Sidebar preference write failed: ${String(e)}`, "warning");
								}
								return t;
							});
						},
						title: "Show or hide the site navigation",
						children: [
							/* @__PURE__ */ (0, cn.jsx)("span", {
								className: "app-shell__mark",
								children: /* @__PURE__ */ (0, cn.jsx)("img", {
									className: "cortex-brand-mark",
									src: tn,
									alt: "",
									draggable: !1
								})
							}),
							e,
							/* @__PURE__ */ (0, cn.jsx)("span", {
								className: "app-shell__brand-caret",
								"aria-hidden": "true"
							})
						]
					}),
					/* @__PURE__ */ (0, cn.jsx)("nav", {
						className: "app-shell__doors",
						"aria-label": "Projects",
						children: t.map((e) => /* @__PURE__ */ (0, cn.jsx)("a", {
							className: "app-shell__door",
							"data-light": e.light,
							href: e.href,
							"aria-current": e.id === i ? "location" : void 0,
							children: /* @__PURE__ */ (0, cn.jsx)("span", {
								className: "app-shell__door-name",
								children: e.display_name
							})
						}, e.id))
					}),
					/* @__PURE__ */ (0, cn.jsx)("div", {
						className: "app-shell__tray",
						children: c
					})
				]
			}),
			/* @__PURE__ */ (0, cn.jsxs)("div", {
				className: "app-shell__body",
				children: [/* @__PURE__ */ (0, cn.jsxs)("nav", {
					className: "app-shell__sidebar",
					id: "site-nav",
					"aria-label": "Site navigation",
					hidden: !d,
					children: [/* @__PURE__ */ (0, cn.jsxs)("div", {
						className: "app-shell__group",
						"data-light": p?.light,
						children: [
							/* @__PURE__ */ (0, cn.jsx)("span", {
								className: "app-shell__group-heading",
								children: p?.display_name
							}),
							n.map((e) => {
								let t = r?.find((t) => t.door === i && t.id === e.id);
								return t ? /* @__PURE__ */ (0, cn.jsx)("a", {
									className: "app-shell__link",
									"data-current-area": "",
									href: t.href,
									"aria-current": e.id === a ? "page" : void 0,
									onClick: (t) => {
										t.button !== 0 || t.metaKey || t.ctrlKey || t.shiftKey || t.altKey || (t.preventDefault(), u(e.id));
									},
									children: e.title
								}, e.id) : /* @__PURE__ */ (0, cn.jsx)("button", {
									type: "button",
									className: "app-shell__link",
									"aria-current": e.id === a ? "page" : void 0,
									onClick: () => u(e.id),
									children: e.title
								}, e.id);
							}),
							m === i && h
						]
					}), /* @__PURE__ */ (0, cn.jsxs)("div", {
						className: "app-shell__site",
						children: [m === null && h, r && t.filter((e) => e.id !== i).map((e) => /* @__PURE__ */ (0, cn.jsxs)("div", {
							className: "app-shell__group",
							"data-light": e.light,
							children: [
								/* @__PURE__ */ (0, cn.jsx)("span", {
									className: "app-shell__group-heading",
									children: e.display_name
								}),
								r.filter((t) => t.door === e.id).map((e) => /* @__PURE__ */ (0, cn.jsx)("a", {
									className: "app-shell__link",
									href: e.href,
									children: e.title
								}, e.id)),
								m === e.id && h
							]
						}, e.id))]
					})]
				}), /* @__PURE__ */ (0, cn.jsx)("main", {
					id: "workspace",
					tabIndex: -1,
					className: "app-shell__main",
					children: l
				})]
			})
		]
	});
}
var sn, cn, ln, un = o((() => {
	sn = /* @__PURE__ */ u(m()), Pe(), en(), nn(), rn(), cn = A(), ln = "cortex-shell.sidebar";
}));
// node_modules/@radix-ui/react-compose-refs/dist/index.mjs
function dn(e, t) {
	if (typeof e == "function") return e(t);
	e != null && (e.current = t);
}
function fn(...e) {
	return (t) => {
		let n = !1, r = e.map((e) => {
			let r = dn(e, t);
			return !n && typeof r == "function" && (n = !0), r;
		});
		if (n) return () => {
			for (let t = 0; t < r.length; t++) {
				let n = r[t];
				typeof n == "function" ? n() : dn(e[t], null);
			}
		};
	};
}
function pn(...e) {
	return mn.useCallback(fn(...e), e);
}
var mn, hn, gn, _n = o((() => {
	mn = /* @__PURE__ */ u(m(), 1), hn = Object.defineProperty, gn = (e, t) => hn(e, "name", {
		value: t,
		configurable: !0
	}), gn(dn, "setRef"), gn(fn, "composeRefs"), gn(pn, "useComposedRefs");
}));
// node_modules/@radix-ui/react-slot/dist/index.mjs
// @__NO_SIDE_EFFECTS__
function vn(e) {
	let t = Dn.forwardRef((t, n) => {
		let { children: r, ...i } = t, a = null, o = !1, s = [];
		r = Tn(r), Dn.Children.forEach(r, (e) => {
			if (Sn(e)) {
				o = !0;
				let t = e, n = "child" in t.props ? t.props.child : t.props.children;
				for (; Cn(n) && typeof Fn == "function";) n = Fn(n._payload);
				a = jn(t, n), s.push(a?.props?.children);
			} else s.push(e);
		}), a ? a = Dn.cloneElement(a, void 0, s) : !o && Dn.Children.count(r) === 1 && Dn.isValidElement(r) && (a = r);
		let c = a ? xn(a) : void 0, l = pn(n, c);
		if (!a) {
			if (r || r === 0) throw Error(o ? Pn(e) : Nn(e));
			return r;
		}
		let u = bn(i, a.props ?? {});
		return a.type !== Dn.Fragment && (u.ref = n ? l : c), Dn.cloneElement(a, u);
	});
	return t.displayName = `${e}.Slot`, t;
}
// @__NO_SIDE_EFFECTS__
function yn(e) {
	let t = /* @__PURE__ */ kn((e) => "child" in e ? e.children(e.child) : e.children, "Slottable");
	return t.displayName = `${e}.Slottable`, t.__radixId = An, t;
}
function bn(e, t) {
	let n = { ...t };
	for (let r in t) {
		let i = e[r], a = t[r];
		/^on[A-Z]/.test(r) ? i && a ? n[r] = (...e) => {
			let t = a(...e);
			return i(...e), t;
		} : i && (n[r] = i) : r === "style" ? n[r] = {
			...i,
			...a
		} : r === "className" ? n[r] = [i, a].filter(Boolean).join(" ") : r === "aria-describedby" && (n[r] = En(a, i));
	}
	return {
		...e,
		...n
	};
}
function xn(e) {
	let t = Object.getOwnPropertyDescriptor(e.props, "ref")?.get, n = t && "isReactWarning" in t && t.isReactWarning;
	return n ? e.ref : (t = Object.getOwnPropertyDescriptor(e, "ref")?.get, n = t && "isReactWarning" in t && t.isReactWarning, n ? e.props.ref : e.props.ref || e.ref);
}
function Sn(e) {
	return Dn.isValidElement(e) && typeof e.type == "function" && "__radixId" in e.type && e.type.__radixId === An;
}
function Cn(e) {
	return typeof e == "object" && !!e && "$$typeof" in e && e.$$typeof === Mn && "_payload" in e && wn(e._payload);
}
function wn(e) {
	return typeof e == "object" && !!e && "then" in e;
}
function Tn(e) {
	let t = e;
	for (; Cn(t) && typeof Fn == "function";) t = Fn(t._payload);
	return t;
}
function En(...e) {
	let t = /* @__PURE__ */ new Set();
	for (let n of e) if (typeof n == "string") for (let e of String(n).trim().split(/\s+/)) e && t.add(e);
	return t.size > 0 ? Array.from(t).join(" ") : void 0;
}
var Dn, On, kn, An, jn, Mn, Nn, Pn, Fn, In = o((() => {
	Dn = /* @__PURE__ */ u(m(), 1), _n(), On = Object.defineProperty, kn = (e, t) => On(e, "name", {
		value: t,
		configurable: !0
	}), kn(vn, "createSlot"), An = Symbol.for("radix.slottable"), kn(yn, "createSlottable"), jn = /* @__PURE__ */ kn((e, t) => "child" in e.props ? Dn.isValidElement(t) ? Dn.cloneElement(t, void 0, e.props.children(t.props.children)) : null : Dn.isValidElement(t) ? t : null, "getSlottableElementFromSlottable"), kn(bn, "mergeProps"), kn(xn, "getElementRef"), kn(Sn, "isSlottable"), Mn = Symbol.for("react.lazy"), kn(Cn, "isLazyComponent"), kn(wn, "isPromiseLike"), kn(Tn, "useUnwrappedLazy"), kn(En, "concatAriaDescribedby"), Nn = /* @__PURE__ */ kn((e) => `${e} failed to slot onto its children. Expected a single React element child or \`Slottable\`.`, "createSlotError"), Pn = /* @__PURE__ */ kn((e) => `${e} failed to slot onto its \`Slottable\`. Expected \`Slottable\` to receive a single React element child.`, "createSlottableError"), Fn = Dn.use;
}));
// node_modules/@radix-ui/react-primitive/dist/index.mjs
function Ln(e, t) {
	e && zn.flushSync(() => e.dispatchEvent(t));
}
var Rn, zn, Bn, Vn, Hn, Un, Wn = o((() => {
	Rn = /* @__PURE__ */ u(m(), 1), zn = /* @__PURE__ */ u(g(), 1), In(), Bn = A(), Vn = Object.defineProperty, Hn = (e, t) => Vn(e, "name", {
		value: t,
		configurable: !0
	}), Un = [
		"a",
		"button",
		"div",
		"form",
		"h2",
		"h3",
		"img",
		"input",
		"label",
		"li",
		"nav",
		"ol",
		"p",
		"select",
		"span",
		"svg",
		"ul"
	].reduce((e, t) => {
		let n = /* @__PURE__ */ vn(`Primitive.${t}`), r = Rn.forwardRef((e, r) => {
			let { asChild: i, ...a } = e, o = i ? n : t;
			return typeof window < "u" && (window[Symbol.for("radix-ui")] = !0), /* @__PURE__ */ (0, Bn.jsx)(o, {
				...a,
				ref: r
			});
		});
		return r.displayName = `Primitive.${t}`, {
			...e,
			[t]: r
		};
	}, {}), Hn(Ln, "dispatchDiscreteCustomEvent");
})), Gn, Kn, qn, Jn, Yn, Xn, Zn = o((() => {
	Gn = /* @__PURE__ */ u(m(), 1), Wn(), Kn = A(), qn = Object.defineProperty, Jn = (e, t) => qn(e, "name", {
		value: t,
		configurable: !0
	}), Yn = Object.freeze({
		position: "absolute",
		border: 0,
		width: 1,
		height: 1,
		padding: 0,
		margin: -1,
		overflow: "hidden",
		clip: "rect(0, 0, 0, 0)",
		whiteSpace: "nowrap",
		wordWrap: "normal"
	}), Xn = /* @__PURE__ */ Gn.forwardRef(/* @__PURE__ */ Jn(function(e, t) {
		return /* @__PURE__ */ (0, Kn.jsx)(Un.span, {
			...e,
			ref: t,
			style: {
				...Yn,
				...e.style
			}
		});
	}, "VisuallyHidden"));
}));
// node_modules/@radix-ui/react-context/dist/index.mjs
// @__NO_SIDE_EFFECTS__
function Qn(e, t) {
	let n = tr.createContext(t);
	n.displayName = e + "Context";
	let r = /* @__PURE__ */ ir((e) => {
		let { children: t, ...r } = e, i = tr.useMemo(() => r, Object.values(r));
		return /* @__PURE__ */ (0, nr.jsx)(n.Provider, {
			value: i,
			children: t
		});
	}, "Provider");
	r.displayName = e + "Provider";
	function i(r, i = {}) {
		let { optional: a = !1 } = i, o = tr.useContext(n);
		if (o) return o;
		if (t !== void 0) return t;
		if (!a) throw Error(`\`${r}\` must be used within \`${e}\``);
	}
	return ir(i, "useContext"), [r, i];
}
// @__NO_SIDE_EFFECTS__
function $n(e, t = []) {
	let n = [];
	function r(t, r) {
		let i = tr.createContext(r);
		i.displayName = t + "Context";
		let a = n.length;
		n = [...n, r];
		let o = /* @__PURE__ */ ir((t) => {
			let { scope: n, children: r, ...o } = t, s = n?.[e]?.[a] || i, c = tr.useMemo(() => o, Object.values(o));
			return /* @__PURE__ */ (0, nr.jsx)(s.Provider, {
				value: c,
				children: r
			});
		}, "Provider");
		o.displayName = t + "Provider";
		function s(n, o, s = {}) {
			let { optional: c = !1 } = s, l = o?.[e]?.[a] || i, u = tr.useContext(l);
			if (u) return u;
			if (r !== void 0) return r;
			if (!c) throw Error(`\`${n}\` must be used within \`${t}\``);
		}
		return ir(s, "useContext"), [o, s];
	}
	ir(r, "createContext");
	let i = /* @__PURE__ */ ir(() => {
		let t = n.map((e) => tr.createContext(e));
		return /* @__PURE__ */ ir(function(n) {
			let r = n?.[e] || t;
			return tr.useMemo(() => ({ [`__scope${e}`]: {
				...n,
				[e]: r
			} }), [n, r]);
		}, "useScope");
	}, "createScope");
	return i.scopeName = e, [r, er(i, ...t)];
}
function er(...e) {
	let t = e[0];
	if (e.length === 1) return t;
	let n = /* @__PURE__ */ ir(() => {
		let n = e.map((e) => ({
			useScope: e(),
			scopeName: e.scopeName
		}));
		return /* @__PURE__ */ ir(function(e) {
			let r = n.reduce((t, { useScope: n, scopeName: r }) => {
				let i = n(e)[`__scope${r}`];
				return {
					...t,
					...i
				};
			}, {});
			return tr.useMemo(() => ({ [`__scope${t.scopeName}`]: r }), [r]);
		}, "useComposedScopes");
	}, "createScope");
	return n.scopeName = t.scopeName, n;
}
var tr, nr, rr, ir, ar = o((() => {
	tr = /* @__PURE__ */ u(m(), 1), nr = A(), rr = Object.defineProperty, ir = (e, t) => rr(e, "name", {
		value: t,
		configurable: !0
	}), ir(Qn, "createContext"), ir($n, "createContextScope"), ir(er, "composeContextScopes");
})), or, sr, cr = o((() => {
	or = /* @__PURE__ */ u(m(), 1), sr = globalThis?.document ? or.useLayoutEffect : () => {};
}));
// node_modules/@radix-ui/react-collection/dist/index.mjs
// @__NO_SIDE_EFFECTS__
function lr(e) {
	let t = e + "CollectionProvider", [n, r] = /* @__PURE__ */ $n(t), [i, a] = n(t, {
		collectionRef: { current: null },
		itemMap: /* @__PURE__ */ new Map()
	}), o = /* @__PURE__ */ Cr((e) => {
		let { scope: t, children: n } = e, r = yr.useRef(null), a = yr.useRef(/* @__PURE__ */ new Map()).current;
		return /* @__PURE__ */ (0, br.jsx)(i, {
			scope: t,
			itemMap: a,
			collectionRef: r,
			children: n
		});
	}, "CollectionProvider");
	o.displayName = t;
	let s = e + "CollectionSlot", c = /* @__PURE__ */ vn(s), l = yr.forwardRef((e, t) => {
		let { scope: n, children: r } = e, i = pn(t, a(s, n).collectionRef);
		return /* @__PURE__ */ (0, br.jsx)(c, {
			ref: i,
			children: r
		});
	});
	l.displayName = s;
	let u = e + "CollectionItemSlot", d = "data-radix-collection-item", f = /* @__PURE__ */ vn(u), p = yr.forwardRef((e, t) => {
		let { scope: n, children: r, ...i } = e, o = yr.useRef(null), s = pn(t, o), c = a(u, n);
		return yr.useEffect(() => (c.itemMap.set(o, {
			ref: o,
			...i
		}), () => void c.itemMap.delete(o))), /* @__PURE__ */ (0, br.jsx)(f, {
			[d]: "",
			ref: s,
			children: r
		});
	});
	p.displayName = u;
	function m(t) {
		let n = a(e + "CollectionConsumer", t);
		return yr.useCallback(() => {
			let e = n.collectionRef.current;
			if (!e) return [];
			let t = Array.from(e.querySelectorAll(`[${d}]`));
			return Array.from(n.itemMap.values()).sort((e, n) => t.indexOf(e.ref.current) - t.indexOf(n.ref.current));
		}, [n.collectionRef, n.itemMap]);
	}
	return Cr(m, "useCollection"), [
		{
			Provider: o,
			Slot: l,
			ItemSlot: p
		},
		m,
		r
	];
}
function ur(e, t) {
	if ("at" in Array.prototype) return Array.prototype.at.call(e, t);
	let n = dr(e, t);
	return n === -1 ? void 0 : e[n];
}
function dr(e, t) {
	let n = e.length, r = fr(t), i = r >= 0 ? r : n + r;
	return i < 0 || i >= n ? -1 : i;
}
function fr(e) {
	return e !== e || e === 0 ? 0 : Math.trunc(e);
}
// @__NO_SIDE_EFFECTS__
function pr(e) {
	let t = e + "CollectionProvider", [n, r] = /* @__PURE__ */ $n(t), [i, a] = n(t);
	i.displayName = e + "CollectionStableContextProvider";
	let [o, s] = n(t);
	o.displayName = e + "CollectionStatefulContextProvider";
	let c = /* @__PURE__ */ Cr(({ state: e, ...t }) => e ? /* @__PURE__ */ (0, br.jsx)(u, {
		...t,
		state: e
	}) : /* @__PURE__ */ (0, br.jsx)(l, { ...t }), "CollectionProvider");
	c.displayName = t;
	let l = /* @__PURE__ */ Cr((e) => {
		let t = _();
		return /* @__PURE__ */ (0, br.jsx)(u, {
			...e,
			state: t
		});
	}, "CollectionInit");
	l.displayName = e + "CollectionInit";
	let u = /* @__PURE__ */ Cr((e) => {
		let { scope: t, children: n, state: r } = e, a = xr.useRef(null), [s, c] = xr.useState(null), l = pn(a, c), [u, d] = r, f = xr.useRef(new Tr()), p = xr.useCallback(() => {
			let e = f.current;
			return gr(e) || e.sort(_r), e;
		}, []);
		return xr.useEffect(() => {
			if (!s) return;
			let e = vr(() => {
				d((e) => {
					let t = e.toSorted(_r);
					return t.some(([t], n) => e.keyAt(n) !== t) ? t : e;
				});
			});
			return e.observe(s, {
				childList: !0,
				subtree: !0
			}), () => {
				e.disconnect();
			};
		}, [s, d]), /* @__PURE__ */ (0, br.jsx)(i, {
			scope: t,
			collectionElementRef: l,
			collectionElementRefObject: a,
			getCollection: p,
			setCollection: d,
			registryRef: f,
			children: /* @__PURE__ */ (0, br.jsx)(o, {
				scope: t,
				collectionElement: s,
				collection: u,
				children: n
			})
		});
	}, "CollectionProviderImpl");
	u.displayName = e + "CollectionProviderImpl";
	let d = e + "CollectionSlot", f = /* @__PURE__ */ vn(d), p = xr.forwardRef((e, t) => {
		let { scope: n, children: r } = e, i = pn(t, a(d, n).collectionElementRef);
		return /* @__PURE__ */ (0, br.jsx)(f, {
			ref: i,
			children: r
		});
	});
	p.displayName = d;
	let m = e + "CollectionItemSlot", h = /* @__PURE__ */ vn(m), g = xr.forwardRef((e, t) => {
		let { scope: n, children: r, ...i } = e, o = xr.useRef(null), { setCollection: s, registryRef: c } = a(m, n), l = xr.useRef(i);
		mr(l.current, i) || (l.current = i);
		let u = l.current, d = pn(t, xr.useCallback((e) => {
			let t = c.current;
			e ? t.set(e, {
				...l.current,
				element: e
			}) : o.current && t.delete(o.current);
		}, [c]), o);
		sr(() => {
			let e = o.current, t = c.current;
			e && t.has(e) && t.set(e, {
				...u,
				element: e
			});
		}, [u, c]);
		let f = xr.useRef(null);
		return xr.useEffect(() => {
			let e = o.current, t = f.current;
			((t?.element ?? null) !== e || e && t?.itemData !== u) && (f.current = e ? {
				element: e,
				itemData: u
			} : null, s((n) => {
				let r = new Tr(n);
				return t && t.element !== e && r.delete(t.element), e && r.set(e, {
					...u,
					element: e
				}), r.sort(_r);
			}));
		}), xr.useEffect(() => () => {
			let e = f.current;
			f.current = null, e && s((t) => {
				if (!t.has(e.element)) return t;
				let n = new Tr(t);
				return n.delete(e.element), n;
			});
		}, [s]), /* @__PURE__ */ (0, br.jsx)(h, {
			"data-radix-collection-item": "",
			ref: d,
			children: r
		});
	});
	g.displayName = m;
	function _() {
		return xr.useState(new Tr());
	}
	Cr(_, "useInitCollection");
	function v(t) {
		let { collection: n } = s(e + "CollectionConsumer", t);
		return n;
	}
	Cr(v, "useCollection");
	function y(t) {
		let { getCollection: n } = a(e + "CollectionConsumer", t);
		return n;
	}
	return Cr(y, "useGetCollection"), [{
		Provider: c,
		Slot: p,
		ItemSlot: g
	}, {
		createCollectionScope: r,
		useCollection: v,
		useGetCollection: y,
		useInitCollection: _
	}];
}
function mr(e, t) {
	if (e === t) return !0;
	if (typeof e != "object" || typeof t != "object" || e == null || t == null) return !1;
	let n = Object.keys(e), r = Object.keys(t);
	if (n.length !== r.length) return !1;
	for (let r of n) if (!Object.prototype.hasOwnProperty.call(t, r) || e[r] !== t[r]) return !1;
	return !0;
}
function hr(e, t) {
	return !!(t.compareDocumentPosition(e) & Node.DOCUMENT_POSITION_PRECEDING);
}
function gr(e) {
	let t;
	for (let n of e.keys()) {
		if (t) {
			let e = t.compareDocumentPosition(n);
			if (!(e & Node.DOCUMENT_POSITION_DISCONNECTED) && e & Node.DOCUMENT_POSITION_PRECEDING) return !1;
		}
		t = n;
	}
	return !0;
}
function _r(e, t) {
	return !e[1].element || !t[1].element ? 0 : hr(e[1].element, t[1].element) ? -1 : 1;
}
function vr(e) {
	return new MutationObserver((t) => {
		for (let n of t) if (n.type === "childList") {
			e();
			return;
		}
	});
}
var yr, br, xr, Sr, Cr, wr, Tr, Er = o((() => {
	yr = /* @__PURE__ */ u(m(), 1), ar(), _n(), In(), br = A(), xr = /* @__PURE__ */ u(m(), 1), cr(), Sr = Object.defineProperty, Cr = (e, t) => Sr(e, "name", {
		value: t,
		configurable: !0
	}), Cr(lr, "createCollection"), wr = /* @__PURE__ */ new WeakMap(), Tr = class e extends Map {
		static {
			Cr(this, "OrderedDict");
		}
		#e;
		constructor(e) {
			super(e), this.#e = [...super.keys()], wr.set(this, !0);
		}
		set(e, t) {
			return wr.get(this) && !this.has(e) && this.#e.push(e), super.set(e, t), this;
		}
		insert(e, t, n) {
			let r = this.has(t), i = r ? this.size : this.size + 1, a = fr(e), o = a >= 0 ? Math.min(a, i - 1) : Math.max(i + a, 0);
			if (r ? this.#e.indexOf(t) === o : o === this.size) return this.set(t, n), this;
			let s = this.#e.filter((e) => e !== t);
			s.splice(o, 0, t);
			let c = s.map((e) => [e, e === t ? n : this.get(e)]);
			this.clear();
			for (let [e, t] of c) this.set(e, t);
			return this;
		}
		with(t, n, r) {
			let i = new e(this);
			return i.insert(t, n, r), i;
		}
		before(e) {
			let t = this.#e.indexOf(e) - 1;
			if (!(t < 0)) return this.entryAt(t);
		}
		setBefore(e, t, n) {
			let r = this.#e.indexOf(e);
			if (r === -1) return this;
			let i = this.#e.indexOf(t), a = i !== -1 && i < r ? r - 1 : r;
			return this.insert(a, t, n);
		}
		after(e) {
			let t = this.#e.indexOf(e);
			if (t = t === -1 || t === this.size - 1 ? -1 : t + 1, t !== -1) return this.entryAt(t);
		}
		setAfter(e, t, n) {
			let r = this.#e.indexOf(e);
			if (r === -1) return this;
			let i = this.#e.indexOf(t), a = i !== -1 && i <= r ? r : r + 1;
			return this.insert(a, t, n);
		}
		first() {
			return this.entryAt(0);
		}
		last() {
			return this.entryAt(-1);
		}
		clear() {
			return this.#e = [], super.clear();
		}
		delete(e) {
			let t = super.delete(e);
			return t && this.#e.splice(this.#e.indexOf(e), 1), t;
		}
		deleteAt(e) {
			let t = this.keyAt(e);
			return t !== void 0 && this.delete(t);
		}
		at(e) {
			let t = ur(this.#e, e);
			if (t !== void 0) return this.get(t);
		}
		entryAt(e) {
			let t = ur(this.#e, e);
			if (t !== void 0) return [t, this.get(t)];
		}
		indexOf(e) {
			return this.#e.indexOf(e);
		}
		keyAt(e) {
			return ur(this.#e, e);
		}
		from(e, t) {
			let n = this.indexOf(e);
			if (n === -1) return;
			let r = n + t;
			return r < 0 && (r = 0), r >= this.size && (r = this.size - 1), this.at(r);
		}
		keyFrom(e, t) {
			let n = this.indexOf(e);
			if (n === -1) return;
			let r = n + t;
			return r < 0 && (r = 0), r >= this.size && (r = this.size - 1), this.keyAt(r);
		}
		find(e, t) {
			let n = 0;
			for (let r of this) {
				if (Reflect.apply(e, t, [
					r,
					n,
					this
				])) return r;
				n++;
			}
		}
		findIndex(e, t) {
			let n = 0;
			for (let r of this) {
				if (Reflect.apply(e, t, [
					r,
					n,
					this
				])) return n;
				n++;
			}
			return -1;
		}
		filter(t, n) {
			let r = [], i = 0;
			for (let e of this) Reflect.apply(t, n, [
				e,
				i,
				this
			]) && r.push(e), i++;
			return new e(r);
		}
		map(t, n) {
			let r = [], i = 0;
			for (let e of this) r.push([e[0], Reflect.apply(t, n, [
				e,
				i,
				this
			])]), i++;
			return new e(r);
		}
		reduce(...e) {
			let [t, n] = e, r = e.length > 1;
			if (!r && this.size === 0) throw TypeError("Reduce of empty OrderedDict with no initial value");
			let i = 0, a = n;
			for (let e of this) a = i === 0 && !r ? e : Reflect.apply(t, this, [
				a,
				e,
				i,
				this
			]), i++;
			return a;
		}
		reduceRight(...e) {
			let [t, n] = e, r = e.length > 1;
			if (!r && this.size === 0) throw TypeError("Reduce of empty OrderedDict with no initial value");
			let i = n;
			for (let e = this.size - 1; e >= 0; e--) {
				let n = this.entryAt(e);
				i = e === this.size - 1 && !r ? n : Reflect.apply(t, this, [
					i,
					n,
					e,
					this
				]);
			}
			return i;
		}
		sort(e) {
			if (typeof e != "function") throw TypeError("OrderedDict.sort requires a compare function");
			let t = [...this.entries()].sort(e);
			this.clear();
			for (let [e, n] of t) this.set(e, n);
			return this;
		}
		toSorted(t) {
			if (typeof t != "function") throw TypeError("OrderedDict.toSorted requires a compare function");
			let n = [...this.entries()].sort(t);
			return new e(n);
		}
		toReversed() {
			let t = new e();
			for (let e = this.size - 1; e >= 0; e--) {
				let n = this.keyAt(e), r = this.get(n);
				t.set(n, r);
			}
			return t;
		}
		toSpliced(...t) {
			let n = [...this.entries()];
			return n.splice(...t), new e(n);
		}
		slice(t, n) {
			let r = new e();
			for (let e of this.#e.slice(t, n)) r.set(e, this.get(e));
			return r;
		}
		every(e, t) {
			let n = 0;
			for (let r of this) {
				if (!Reflect.apply(e, t, [
					r,
					n,
					this
				])) return !1;
				n++;
			}
			return !0;
		}
		some(e, t) {
			let n = 0;
			for (let r of this) {
				if (Reflect.apply(e, t, [
					r,
					n,
					this
				])) return !0;
				n++;
			}
			return !1;
		}
	}, Cr(ur, "at"), Cr(dr, "toSafeIndex"), Cr(fr, "toSafeInteger"), Cr(pr, "createCollection"), Cr(mr, "shallowEqual"), Cr(hr, "isElementPreceding"), Cr(gr, "isInDocumentOrder"), Cr(_r, "sortByDocumentPosition"), Cr(vr, "getChildListObserver");
}));
// node_modules/@radix-ui/primitive/dist/index.mjs
function N(e, t, { checkForDefaultPrevented: n = !0 } = {}) {
	return /* @__PURE__ */ Mr(function(r) {
		if (e?.(r), n === !1 || !r || !r.defaultPrevented) return t?.(r);
	}, "handleEvent");
}
function Dr(e) {
	if (!Nr) throw Error("Cannot access window outside of the DOM");
	return e?.ownerDocument?.defaultView ?? window;
}
function Or(e) {
	if (!Nr) throw Error("Cannot access document outside of the DOM");
	return e?.ownerDocument ?? document;
}
function kr(e, t = !1) {
	let { activeElement: n } = Or(e);
	if (!n?.nodeName) return null;
	if (Ar(n) && n.contentDocument) return kr(n.contentDocument.body, t);
	if (t) {
		let e = n.getAttribute("aria-activedescendant");
		if (e) {
			let t = Or(n).getElementById(e);
			if (t) return t;
		}
	}
	return n;
}
function Ar(e) {
	return e.tagName === "IFRAME";
}
var jr, Mr, Nr, Pr = o((() => {
	jr = Object.defineProperty, Mr = (e, t) => jr(e, "name", {
		value: t,
		configurable: !0
	}), Nr = !!(typeof window < "u" && window.document && window.document.createElement), Mr(N, "composeEventHandlers"), Mr(Dr, "getOwnerWindow"), Mr(Or, "getOwnerDocument"), Mr(kr, "getActiveElement"), Mr(Ar, "isFrame");
})), Fr = o((() => {}));
// node_modules/@radix-ui/react-use-effect-event/dist/index.mjs
function Ir(e) {
	if (typeof Br == "function") return Br(e);
	let t = Lr.useRef(() => {
		throw Error("Cannot call an event handler while rendering.");
	});
	return typeof Vr == "function" ? Vr(() => {
		t.current = e;
	}) : sr(() => {
		t.current = e;
	}), Lr.useMemo(() => ((...e) => t.current?.(...e)), []);
}
var Lr, Rr, zr, Br, Vr, Hr = o((() => {
	cr(), Lr = /* @__PURE__ */ u(m(), 1), Rr = Object.defineProperty, zr = (e, t) => Rr(e, "name", {
		value: t,
		configurable: !0
	}), Br = Lr.useEffectEvent, Vr = Lr.useInsertionEffect, zr(Ir, "useEffectEvent");
}));
// node_modules/@radix-ui/react-use-controllable-state/dist/index.mjs
function Ur({ prop: e, defaultProp: t, onChange: n = /* @__PURE__ */ Xr(() => {}, "onChange"), caller: r }) {
	let [i, a, o] = Wr({
		defaultProp: t,
		onChange: n
	}), s = e !== void 0;
	return [s ? e : i, qr.useCallback((t) => {
		if (s) {
			let n = Gr(t) ? t(e) : t;
			n !== e && o.current?.(n);
		} else a(t);
	}, [
		s,
		e,
		a,
		o
	])];
}
function Wr({ defaultProp: e, onChange: t }) {
	let [n, r] = qr.useState(e), i = qr.useRef(n), a = qr.useRef(t);
	return Zr(() => {
		a.current = t;
	}, [t]), qr.useEffect(() => {
		i.current !== n && (a.current?.(n), i.current = n);
	}, [n, i]), [
		n,
		r,
		a
	];
}
function Gr(e) {
	return typeof e == "function";
}
function Kr(e, t, n, r) {
	let { prop: i, defaultProp: a, onChange: o, caller: s } = t, c = i !== void 0, l = Ir(o), u = [{
		...n,
		state: a
	}];
	r && u.push(r);
	let [d, f] = Jr.useReducer((t, n) => {
		if (n.type === Qr) return {
			...t,
			state: n.state
		};
		let r = e(t, n);
		return c && !Object.is(r.state, t.state) && l(r.state), r;
	}, ...u), p = d.state, m = Jr.useRef(p);
	Jr.useEffect(() => {
		m.current !== p && (m.current = p, c || l(p));
	}, [
		p,
		m,
		c
	]);
	let h = Jr.useMemo(() => i === void 0 ? d : {
		...d,
		state: i
	}, [d, i]);
	return Jr.useEffect(() => {
		c && !Object.is(i, d.state) && f({
			type: Qr,
			state: i
		});
	}, [
		i,
		d.state,
		c
	]), [h, f];
}
var qr, Jr, Yr, Xr, Zr, Qr, $r = o((() => {
	qr = /* @__PURE__ */ u(m(), 1), Fr(), cr(), Jr = /* @__PURE__ */ u(m(), 1), Hr(), Yr = Object.defineProperty, Xr = (e, t) => Yr(e, "name", {
		value: t,
		configurable: !0
	}), Zr = qr.useInsertionEffect || sr, Xr(Ur, "useControllableState"), Xr(Wr, "useUncontrolledState"), Xr(Gr, "isFunction"), Qr = Symbol("RADIX:SYNC_STATE"), Xr(Kr, "useControllableStateReducer");
}));
// node_modules/@radix-ui/react-presence/dist/index.mjs
function ei(e, t) {
	return si.useReducer((e, n) => t[e][n] ?? e, e);
}
function ti(e) {
	let [t, n] = oi.useState(), r = oi.useRef(null), i = oi.useRef(e), a = oi.useRef("none"), o = oi.useRef(void 0), [s, c] = ei(e ? "mounted" : "unmounted", {
		mounted: {
			UNMOUNT: "unmounted",
			ANIMATION_OUT: "unmountSuspended"
		},
		unmountSuspended: {
			MOUNT: "mounted",
			ANIMATION_END: "unmounted"
		},
		unmounted: { MOUNT: "mounted" }
	});
	return oi.useEffect(() => {
		s === "mounted" ? (a.current = o.current ?? ii(r.current), o.current = void 0) : a.current = "none";
	}, [s]), sr(() => {
		let t = r.current, n = i.current;
		if (n !== e) {
			let r = a.current, s = ii(t);
			e ? (o.current = s, c("MOUNT")) : s === "none" || t?.display === "none" ? c("UNMOUNT") : c(n && r !== s ? "ANIMATION_OUT" : "UNMOUNT"), i.current = e;
		}
	}, [e, c]), sr(() => {
		if (t) {
			let e, n = t.ownerDocument.defaultView ?? window, o = /* @__PURE__ */ li((a) => {
				let o = ii(r.current).includes(CSS.escape(a.animationName));
				if (a.target === t && o && (c("ANIMATION_END"), !i.current)) {
					let r = t.style.animationFillMode;
					t.style.animationFillMode = "forwards", e = n.setTimeout(() => {
						t.style.animationFillMode === "forwards" && (t.style.animationFillMode = r);
					});
				}
			}, "handleAnimationEnd"), s = /* @__PURE__ */ li((e) => {
				e.target === t && (a.current = ii(r.current));
			}, "handleAnimationStart");
			return t.addEventListener("animationstart", s), t.addEventListener("animationcancel", o), t.addEventListener("animationend", o), () => {
				n.clearTimeout(e), t.removeEventListener("animationstart", s), t.removeEventListener("animationcancel", o), t.removeEventListener("animationend", o);
			};
		}
		c("ANIMATION_END");
	}, [t, c]), {
		isPresent: ["mounted", "unmountSuspended"].includes(s),
		ref: oi.useCallback((e) => {
			if (e) {
				let t = getComputedStyle(e);
				r.current = t, o.current = ii(t);
			} else r.current = null;
			n(e);
		}, [])
	};
}
function ni(e, t) {
	if (typeof e == "function") return e(t);
	e != null && (e.current = t);
}
function ri(...e) {
	let t = oi.useRef(e);
	return t.current = e, oi.useCallback((e) => {
		let n = t.current, r = !1, i = n.map((t) => {
			let n = ni(t, e);
			return !r && typeof n == "function" && (r = !0), n;
		});
		if (r) return () => {
			for (let e = 0; e < i.length; e++) {
				let t = i[e];
				typeof t == "function" ? t() : ni(n[e], null);
			}
		};
	}, []);
}
function ii(e) {
	return e?.animationName || "none";
}
function ai(e) {
	let t = Object.getOwnPropertyDescriptor(e.props, "ref")?.get, n = t && "isReactWarning" in t && t.isReactWarning;
	return n ? e.ref : (t = Object.getOwnPropertyDescriptor(e, "ref")?.get, n = t && "isReactWarning" in t && t.isReactWarning, n ? e.props.ref : e.props.ref || e.ref);
}
var oi, si, ci, li, ui, di = o((() => {
	oi = /* @__PURE__ */ u(m(), 1), cr(), si = /* @__PURE__ */ u(m(), 1), ci = Object.defineProperty, li = (e, t) => ci(e, "name", {
		value: t,
		configurable: !0
	}), li(ei, "useStateMachine"), ui = /* @__PURE__ */ li((e) => {
		let { present: t, children: n } = e, r = ti(t), i = typeof n == "function" ? n({ present: r.isPresent }) : oi.Children.only(n), a = ri(r.ref, ai(i));
		return typeof n == "function" || r.isPresent ? oi.cloneElement(i, { ref: a }) : null;
	}, "Presence"), li(ti, "usePresence"), li(ni, "setRef"), li(ri, "useStableComposedRefs"), li(ii, "getAnimationName"), li(ai, "getElementRef");
}));
// node_modules/@radix-ui/react-id/dist/index.mjs
function fi(e) {
	let [t, n] = pi.useState(gi());
	return sr(() => {
		e || n((e) => e ?? String(_i++));
	}, [e]), e || (t ? `radix-${t}` : "");
}
var pi, mi, hi, gi, _i, vi = o((() => {
	pi = /* @__PURE__ */ u(m(), 1), cr(), mi = Object.defineProperty, hi = (e, t) => mi(e, "name", {
		value: t,
		configurable: !0
	}), gi = pi.useId || (() => void 0), _i = 0, hi(fi, "useId");
}));
// node_modules/@radix-ui/react-direction/dist/index.mjs
function yi(e) {
	let t = bi.useContext(wi);
	return e || t || Ci.LTR;
}
var bi, xi, Si, Ci, wi, Ti = o((() => {
	bi = /* @__PURE__ */ u(m(), 1), A(), xi = Object.defineProperty, Si = (e, t) => xi(e, "name", {
		value: t,
		configurable: !0
	}), Ci = {
		LTR: "ltr",
		RTL: "rtl"
	}, wi = bi.createContext(void 0), Si(yi, "useDirection");
}));
// node_modules/@radix-ui/react-use-callback-ref/dist/index.mjs
function Ei(e) {
	let t = Di.useRef(e);
	return typeof Ai == "function" ? Ai(() => {
		t.current = e;
	}) : sr(() => {
		t.current = e;
	}), Di.useMemo(() => ((...e) => t.current?.(...e)), []);
}
var Di, Oi, ki, Ai, ji = o((() => {
	cr(), Di = /* @__PURE__ */ u(m(), 1), Oi = Object.defineProperty, ki = (e, t) => Oi(e, "name", {
		value: t,
		configurable: !0
	}), Ai = Di.useInsertionEffect, ki(Ei, "useCallbackRef");
}));
// node_modules/@radix-ui/react-dismissable-layer/dist/index.mjs
function Mi() {
	let e = Li.useContext(Gi), [t, n] = Li.useState(null);
	return Li.useEffect(() => {
		if (t) return e.dismissableSurfaces.add(t), () => {
			e.dismissableSurfaces.delete(t);
		};
	}, [t, e.dismissableSurfaces]), n;
}
function Ni(e, t) {
	let { ownerDocument: n = globalThis?.document, deferPointerDownOutside: r = !1, isDeferredPointerDownOutsideRef: i, dismissableSurfaces: a, shouldHandlePointerDownOutside: o = qi } = t, s = Ei(e), c = Li.useRef(!1), l = Li.useRef(!1), u = Li.useRef(/* @__PURE__ */ new Map()), d = Li.useRef(() => {});
	return Li.useEffect(() => {
		function e() {
			l.current = !1, i.current = !1, u.current.clear();
		}
		Bi(e, "resetOutsideInteraction");
		function t() {
			return Array.from(u.current.values()).some(Boolean);
		}
		Bi(t, "isOutsideInteractionIntercepted");
		function f(e) {
			if (!l.current) return;
			let t = e.target;
			t instanceof Node && [...a].some((e) => e.contains(t)) || u.current.set(e.type, !0), e.type === "click" && window.setTimeout(() => {
				l.current && d.current();
			}, 0);
		}
		Bi(f, "handleInteractionCapture");
		function p(e) {
			l.current && u.current.set(e.type, !1);
		}
		Bi(p, "handleInteractionBubble");
		let m = /* @__PURE__ */ Bi((a) => {
			if (a.target && !c.current) {
				let f = function() {
					n.removeEventListener("click", d.current);
					let r = t();
					e(), r || Ii(Hi, s, p, { discrete: !0 });
				};
				if (Bi(f, "handleAndDispatchPointerDownOutsideEvent"), !o(a.target)) {
					n.removeEventListener("click", d.current), e(), c.current = !1;
					return;
				}
				let p = { originalEvent: a };
				l.current = !0, i.current = r && a.button === 0, u.current.clear(), !r || a.button !== 0 ? f() : (n.removeEventListener("click", d.current), d.current = f, n.addEventListener("click", d.current, { once: !0 }));
			} else n.removeEventListener("click", d.current), e();
			c.current = !1;
		}, "handlePointerDown"), h = [
			"pointerup",
			"mousedown",
			"mouseup",
			"touchstart",
			"touchend",
			"click"
		];
		for (let e of h) n.addEventListener(e, f, !0), n.addEventListener(e, p);
		let g = window.setTimeout(() => {
			n.addEventListener("pointerdown", m);
		}, 0);
		return () => {
			window.clearTimeout(g), n.removeEventListener("pointerdown", m), n.removeEventListener("click", d.current);
			for (let e of h) n.removeEventListener(e, f, !0), n.removeEventListener(e, p);
		};
	}, [
		n,
		s,
		r,
		i,
		a,
		o
	]), { onPointerDownCapture: /* @__PURE__ */ Bi(() => c.current = !0, "onPointerDownCapture") };
}
function Pi(e, t = globalThis?.document) {
	let n = Ei(e), r = Li.useRef(!1);
	return Li.useEffect(() => {
		let e = /* @__PURE__ */ Bi((e) => {
			e.target && !r.current && Ii(Ui, n, { originalEvent: e }, { discrete: !1 });
		}, "handleFocus");
		return t.addEventListener("focusin", e), () => t.removeEventListener("focusin", e);
	}, [t, n]), {
		onFocusCapture: /* @__PURE__ */ Bi(() => r.current = !0, "onFocusCapture"),
		onBlurCapture: /* @__PURE__ */ Bi(() => r.current = !1, "onBlurCapture")
	};
}
function Fi() {
	let e = new CustomEvent(Vi);
	document.dispatchEvent(e);
}
function Ii(e, t, n, { discrete: r }) {
	let i = n.originalEvent.target, a = new CustomEvent(e, {
		bubbles: !1,
		cancelable: !0,
		detail: n
	});
	t && i.addEventListener(e, t, { once: !0 }), r ? Ln(i, a) : i.dispatchEvent(a);
}
var Li, Ri, zi, Bi, Vi, Hi, Ui, Wi, Gi, Ki, qi, Ji = o((() => {
	Li = /* @__PURE__ */ u(m(), 1), Pr(), Wn(), _n(), ji(), Ri = A(), zi = Object.defineProperty, Bi = (e, t) => zi(e, "name", {
		value: t,
		configurable: !0
	}), Vi = "dismissableLayer.update", Hi = "dismissableLayer.pointerDownOutside", Ui = "dismissableLayer.focusOutside", Gi = Li.createContext({
		layers: /* @__PURE__ */ new Set(),
		layersWithOutsidePointerEventsDisabled: /* @__PURE__ */ new Set(),
		branches: /* @__PURE__ */ new Set(),
		dismissableSurfaces: /* @__PURE__ */ new Set()
	}), Ki = /* @__PURE__ */ Li.forwardRef(/* @__PURE__ */ Bi(function(e, t) {
		let { disableOutsidePointerEvents: n = !1, deferPointerDownOutside: r = !1, onEscapeKeyDown: i, onPointerDownOutside: a, onFocusOutside: o, onInteractOutside: s, onDismiss: c, ...l } = e, u = Li.useContext(Gi), [d, f] = Li.useState(null), p = d?.ownerDocument ?? globalThis?.document, [, m] = Li.useState({}), h = pn(t, f), g = Array.from(u.layers), [_] = [...u.layersWithOutsidePointerEventsDisabled].slice(-1), v = _ ? g.indexOf(_) : -1, y = d ? g.indexOf(d) : -1, b = u.layersWithOutsidePointerEventsDisabled.size > 0, x = y >= v, S = Li.useRef(!1), C = Ni((e) => {
			a?.(e), s?.(e), e.defaultPrevented || c?.();
		}, {
			ownerDocument: p,
			deferPointerDownOutside: r,
			isDeferredPointerDownOutsideRef: S,
			dismissableSurfaces: u.dismissableSurfaces,
			shouldHandlePointerDownOutside: Li.useCallback((e) => {
				if (!(e instanceof Node)) return !1;
				let t = [...u.branches].some((t) => t.contains(e));
				return x && !t;
			}, [u.branches, x])
		}), w = Pi((e) => {
			if (r && S.current) return;
			let t = e.target;
			[...u.branches].some((e) => e.contains(t)) || (o?.(e), s?.(e), e.defaultPrevented || c?.());
		}, p), T = d ? y === g.length - 1 : !1, E = Ei((e) => {
			e.key === "Escape" && (i?.(e), !e.defaultPrevented && c && (e.preventDefault(), c()));
		});
		return Li.useEffect(() => {
			if (T) return p.addEventListener("keydown", E, { capture: !0 }), () => p.removeEventListener("keydown", E, { capture: !0 });
		}, [
			p,
			T,
			E
		]), Li.useEffect(() => {
			if (d) return n && (u.layersWithOutsidePointerEventsDisabled.size === 0 && (Wi = p.body.style.pointerEvents, p.body.style.pointerEvents = "none"), u.layersWithOutsidePointerEventsDisabled.add(d)), u.layers.add(d), Fi(), () => {
				n && (u.layersWithOutsidePointerEventsDisabled.delete(d), u.layersWithOutsidePointerEventsDisabled.size === 0 && (p.body.style.pointerEvents = Wi));
			};
		}, [
			d,
			p,
			n,
			u
		]), Li.useEffect(() => () => {
			d && (u.layers.delete(d), u.layersWithOutsidePointerEventsDisabled.delete(d), Fi());
		}, [d, u]), Li.useEffect(() => {
			let e = /* @__PURE__ */ Bi(() => m({}), "handleUpdate");
			return document.addEventListener(Vi, e), () => document.removeEventListener(Vi, e);
		}, []), /* @__PURE__ */ (0, Ri.jsx)(Un.div, {
			...l,
			ref: h,
			style: {
				pointerEvents: b ? x ? "auto" : "none" : void 0,
				...e.style
			},
			onFocusCapture: N(e.onFocusCapture, w.onFocusCapture),
			onBlurCapture: N(e.onBlurCapture, w.onBlurCapture),
			onPointerDownCapture: N(e.onPointerDownCapture, C.onPointerDownCapture)
		});
	}, "DismissableLayer")), Bi(Mi, "useDismissableLayerSurface"), qi = /* @__PURE__ */ Bi(() => !0, "IS_TRUE"), Bi(Ni, "usePointerDownOutside"), Bi(Pi, "useFocusOutside"), Bi(Fi, "dispatchUpdate"), Bi(Ii, "handleAndDispatchCustomEvent");
}));
// node_modules/@radix-ui/react-focus-scope/dist/index.mjs
function Yi({ registry: e, children: t }) {
	return e ? /* @__PURE__ */ (0, la.jsx)(ha.Provider, {
		value: e,
		children: t
	}) : t;
}
function Xi() {
	let [e, t] = ca.useState([]);
	return {
		nodes: e,
		registry: ca.useMemo(() => ({
			add: /* @__PURE__ */ P((e) => t((t) => t.includes(e) ? t : [...t, e]), "add"),
			remove: /* @__PURE__ */ P((e) => t((t) => t.filter((t) => t !== e)), "remove")
		}), [])
	};
}
function Zi(e) {
	let t = ca.useContext(ha);
	ca.useEffect(() => {
		if (e && t) return t.add(e), () => t.remove(e);
	}, [e, t]);
}
function Qi(e, { select: t = !1 } = {}) {
	let n = document.activeElement;
	for (let r of e) if (ia(r, { select: t }), document.activeElement !== n) return;
}
function $i(e) {
	let t = ea(e);
	return [ta(t, e), ta(t.reverse(), e)];
}
function ea(e) {
	let t = [], n = e.ownerDocument.createTreeWalker(e, NodeFilter.SHOW_ELEMENT, { acceptNode: /* @__PURE__ */ P((e) => {
		let t = e.tagName === "INPUT" && e.type === "hidden";
		return e.disabled || e.hidden || t ? NodeFilter.FILTER_SKIP : e.tabIndex >= 0 ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
	}, "acceptNode") });
	for (; n.nextNode();) t.push(n.currentNode);
	return t;
}
function ta(e, t) {
	let n = typeof t.checkVisibility == "function" && t.checkVisibility({ checkVisibilityCSS: !0 });
	for (let r of e) if (!(n ? !r.checkVisibility({ checkVisibilityCSS: !0 }) : na(r, { upTo: t }))) return r;
}
function na(e, { upTo: t }) {
	if (getComputedStyle(e).visibility === "hidden") return !0;
	for (; e;) {
		if (t !== void 0 && e === t) return !1;
		if (getComputedStyle(e).display === "none") return !0;
		e = e.parentElement;
	}
	return !1;
}
function ra(e) {
	return e.tagName === "INPUT" && typeof e.select == "function";
}
function ia(e, { select: t = !1 } = {}) {
	if (e && e.focus) {
		let n = (e.ownerDocument ?? document).activeElement;
		e.focus({ preventScroll: !0 }), e !== n && ra(e) && t && e.select();
	}
}
function aa() {
	let e = [];
	return {
		add(t) {
			let n = e[0];
			t !== n && n?.pause(), e = oa(e, t), e.unshift(t);
		},
		remove(t) {
			e = oa(e, t), e[0]?.resume();
		}
	};
}
function oa(e, t) {
	let n = [...e], r = n.indexOf(t);
	return r !== -1 && n.splice(r, 1), n;
}
function sa(e) {
	return e.filter((e) => e.tagName !== "A");
}
var ca, la, ua, P, da, fa, pa, ma, ha, ga, _a = o((() => {
	ca = /* @__PURE__ */ u(m(), 1), _n(), Wn(), ji(), la = A(), ua = Object.defineProperty, P = (e, t) => ua(e, "name", {
		value: t,
		configurable: !0
	}), da = "focusScope.autoFocusOnMount", fa = "focusScope.autoFocusOnUnmount", pa = {
		bubbles: !1,
		cancelable: !0
	}, ma = /* @__PURE__ */ ca.forwardRef(/* @__PURE__ */ P(function(e, t) {
		let { loop: n = !1, trapped: r = !1, branches: i, onMountAutoFocus: a, onUnmountAutoFocus: o, ...s } = e, [c, l] = ca.useState(null), u = Ei(a), d = Ei(o), f = ca.useRef(null), p = pn(t, l), m = ca.useRef(i);
		ca.useEffect(() => {
			m.current = i;
		});
		let h = ca.useCallback((e) => e ? c?.contains(e) ? !0 : !!m.current?.some((t) => t.contains(e)) : !1, [c]), g = ca.useRef({
			paused: !1,
			pause() {
				this.paused = !0;
			},
			resume() {
				this.paused = !1;
			}
		}).current;
		ca.useEffect(() => {
			if (r) {
				let e = function(e) {
					if (g.paused || !c) return;
					let t = e.target;
					h(t) ? f.current = t : ia(f.current, { select: !0 });
				}, t = function(e) {
					if (g.paused || !c) return;
					let t = e.relatedTarget;
					t !== null && (h(t) || ia(f.current, { select: !0 }));
				}, n = function(e) {
					if (document.activeElement === document.body) for (let t of e) t.removedNodes.length > 0 && ia(c);
				};
				P(e, "handleFocusIn"), P(t, "handleFocusOut"), P(n, "handleMutations"), document.addEventListener("focusin", e), document.addEventListener("focusout", t);
				let r = new MutationObserver(n);
				return c && r.observe(c, {
					childList: !0,
					subtree: !0
				}), () => {
					document.removeEventListener("focusin", e), document.removeEventListener("focusout", t), r.disconnect();
				};
			}
		}, [
			r,
			c,
			g.paused,
			h
		]), ca.useEffect(() => {
			if (c) {
				ga.add(g);
				let e = document.activeElement;
				if (!c.contains(e)) {
					let t = new CustomEvent(da, pa);
					c.addEventListener(da, u), c.dispatchEvent(t), t.defaultPrevented || (Qi(sa(ea(c)), { select: !0 }), document.activeElement === e && ia(c));
				}
				return () => {
					c.removeEventListener(da, u);
					let t = c.ownerDocument, n = CustomEvent;
					setTimeout(() => {
						let r = new n(fa, pa);
						c.addEventListener(fa, d), c.dispatchEvent(r), r.defaultPrevented || ia(e ?? t.body, { select: !0 }), c.removeEventListener(fa, d), ga.remove(g);
					}, 0);
				};
			}
		}, [
			c,
			u,
			d,
			g
		]);
		let _ = ca.useCallback((e) => {
			if (!n && !r || g.paused) return;
			let t = e.key === "Tab" && !e.altKey && !e.ctrlKey && !e.metaKey, i = document.activeElement;
			if (t && i) {
				let t = e.currentTarget, [r, a] = $i(t);
				r && a ? !e.shiftKey && i === a ? (e.preventDefault(), n && ia(r, { select: !0 })) : e.shiftKey && i === r && (e.preventDefault(), n && ia(a, { select: !0 })) : i === t && e.preventDefault();
			}
		}, [
			n,
			r,
			g.paused
		]);
		return /* @__PURE__ */ (0, la.jsx)(Un.div, {
			tabIndex: -1,
			...s,
			ref: p,
			onKeyDown: _
		});
	}, "FocusScope")), ha = ca.createContext(null), P(Yi, "FocusScopeBranchProvider"), P(Xi, "useFocusScopeBranchRegistry"), P(Zi, "useFocusScopeBranch"), P(Qi, "focusFirst"), P($i, "getTabbableEdges"), P(ea, "getTabbableCandidates"), P(ta, "findVisible"), P(na, "isHidden"), P(ra, "isSelectableInput"), P(ia, "focus"), ga = aa(), P(aa, "createFocusScopesStack"), P(oa, "arrayRemove"), P(sa, "removeLinks");
})), va, ya, ba, xa, Sa, Ca, wa = o((() => {
	va = /* @__PURE__ */ u(m(), 1), ya = /* @__PURE__ */ u(g(), 1), Wn(), cr(), ba = A(), xa = Object.defineProperty, Sa = (e, t) => xa(e, "name", {
		value: t,
		configurable: !0
	}), Ca = /* @__PURE__ */ va.forwardRef(/* @__PURE__ */ Sa(function(e, t) {
		let { container: n, ...r } = e, [i, a] = va.useState(!1);
		sr(() => a(!0), []);
		let o = n || i && globalThis?.document?.body;
		return o ? ya.createPortal(/* @__PURE__ */ (0, ba.jsx)(Un.div, {
			...r,
			ref: t
		}), o) : null;
	}, "Portal"));
}));
// node_modules/@radix-ui/react-focus-guards/dist/index.mjs
function Ta(e) {
	return Ea(), e.children;
}
function Ea() {
	Oa.useEffect(() => {
		Ma ||= {
			start: Da(),
			end: Da()
		};
		let { start: e, end: t } = Ma;
		return document.body.firstElementChild !== e && document.body.insertAdjacentElement("afterbegin", e), document.body.lastElementChild !== t && document.body.insertAdjacentElement("beforeend", t), ja++, () => {
			ja === 1 && (Ma?.start.remove(), Ma?.end.remove(), Ma = null), ja = Math.max(0, ja - 1);
		};
	}, []);
}
function Da() {
	let e = document.createElement("span");
	return e.setAttribute("data-radix-focus-guard", ""), e.tabIndex = 0, e.style.outline = "none", e.style.opacity = "0", e.style.position = "fixed", e.style.pointerEvents = "none", e;
}
var Oa, ka, Aa, ja, Ma, Na = o((() => {
	Oa = /* @__PURE__ */ u(m(), 1), ka = Object.defineProperty, Aa = (e, t) => ka(e, "name", {
		value: t,
		configurable: !0
	}), ja = 0, Ma = null, Aa(Ta, "FocusGuards"), Aa(Ea, "useFocusGuards"), Aa(Da, "createFocusGuard");
}));
// node_modules/tslib/tslib.es6.mjs
function Pa(e, t) {
	var n = {};
	for (var r in e) Object.prototype.hasOwnProperty.call(e, r) && t.indexOf(r) < 0 && (n[r] = e[r]);
	if (e != null && typeof Object.getOwnPropertySymbols == "function") for (var i = 0, r = Object.getOwnPropertySymbols(e); i < r.length; i++) t.indexOf(r[i]) < 0 && Object.prototype.propertyIsEnumerable.call(e, r[i]) && (n[r[i]] = e[r[i]]);
	return n;
}
function Fa(e, t, n) {
	if (n || arguments.length === 2) for (var r = 0, i = t.length, a; r < i; r++) (a || !(r in t)) && (a ||= Array.prototype.slice.call(t, 0, r), a[r] = t[r]);
	return e.concat(a || Array.prototype.slice.call(t));
}
var Ia, La = o((() => {
	Ia = function() {
		return Ia = Object.assign || function(e) {
			for (var t, n = 1, r = arguments.length; n < r; n++) for (var i in t = arguments[n], t) Object.prototype.hasOwnProperty.call(t, i) && (e[i] = t[i]);
			return e;
		}, Ia.apply(this, arguments);
	};
})), Ra, za, Ba, Va, Ha = o((() => {
	Ra = "right-scroll-bar-position", za = "width-before-scroll-bar", Ba = "with-scroll-bars-hidden", Va = "--removed-body-scroll-bar-size";
}));
// node_modules/use-callback-ref/dist/es2015/assignRef.js
function Ua(e, t) {
	return typeof e == "function" ? e(t) : e && (e.current = t), e;
}
var Wa = o((() => {}));
// node_modules/use-callback-ref/dist/es2015/useRef.js
function Ga(e, t) {
	var n = (0, Ka.useState)(function() {
		return {
			value: e,
			callback: t,
			facade: {
				get current() {
					return n.value;
				},
				set current(e) {
					var t = n.value;
					t !== e && (n.value = e, n.callback(e, t));
				}
			}
		};
	})[0];
	return n.callback = t, n.facade;
}
var Ka, qa = o((() => {
	Ka = /* @__PURE__ */ u(m());
}));
// node_modules/use-callback-ref/dist/es2015/useMergeRef.js
function Ja(e, t) {
	var n = Ga(t || null, function(t) {
		return e.forEach(function(e) {
			return Ua(e, t);
		});
	});
	return Xa(function() {
		var t = Za.get(n);
		if (t) {
			var r = new Set(t), i = new Set(e), a = n.current;
			r.forEach(function(e) {
				i.has(e) || Ua(e, null);
			}), i.forEach(function(e) {
				r.has(e) || Ua(e, a);
			});
		}
		Za.set(n, e);
	}, [e]), n;
}
var Ya, Xa, Za, Qa = o((() => {
	Ya = /* @__PURE__ */ u(m()), Wa(), qa(), Xa = typeof window < "u" ? Ya.useLayoutEffect : Ya.useEffect, Za = /* @__PURE__ */ new WeakMap();
})), $a = o((() => {
	qa(), Qa();
}));
// node_modules/use-sidecar/dist/es2015/medium.js
function eo(e) {
	return e;
}
function to(e, t) {
	t === void 0 && (t = eo);
	var n = [], r = !1;
	return {
		read: function() {
			if (r) throw Error("Sidecar: could not `read` from an `assigned` medium. `read` could be used only with `useMedium`.");
			return n.length ? n[n.length - 1] : e;
		},
		useMedium: function(e) {
			var i = t(e, r);
			return n.push(i), function() {
				n = n.filter(function(e) {
					return e !== i;
				});
			};
		},
		assignSyncMedium: function(e) {
			for (r = !0; n.length;) {
				var t = n;
				n = [], t.forEach(e);
			}
			n = {
				push: function(t) {
					return e(t);
				},
				filter: function() {
					return n;
				}
			};
		},
		assignMedium: function(e) {
			r = !0;
			var t = [];
			if (n.length) {
				var i = n;
				n = [], i.forEach(e), t = n;
			}
			var a = function() {
				var n = t;
				t = [], n.forEach(e);
			}, o = function() {
				return Promise.resolve().then(a);
			};
			o(), n = {
				push: function(e) {
					t.push(e), o();
				},
				filter: function(e) {
					return t = t.filter(e), n;
				}
			};
		}
	};
}
function no(e) {
	e === void 0 && (e = {});
	var t = to(null);
	return t.options = Ia({
		async: !0,
		ssr: !1
	}, e), t;
}
var ro = o((() => {
	La();
}));
// node_modules/use-sidecar/dist/es2015/exports.js
function io(e, t) {
	return e.useMedium(t), oo;
}
var ao, oo, so = o((() => {
	La(), ao = /* @__PURE__ */ u(m()), oo = function(e) {
		var t = e.sideCar, n = Pa(e, ["sideCar"]);
		if (!t) throw Error("Sidecar: please provide `sideCar` property to import the right car");
		var r = t.read();
		if (!r) throw Error("Sidecar medium not found");
		return ao.createElement(r, Ia({}, n));
	}, oo.isSideCarExport = !0;
})), co = o((() => {
	La(), ro(), so();
})), lo, uo = o((() => {
	co(), lo = no();
})), fo, po, mo, ho = o((() => {
	La(), fo = /* @__PURE__ */ u(m()), Ha(), $a(), uo(), po = function() {}, mo = fo.forwardRef(function(e, t) {
		var n = fo.useRef(null), r = fo.useState({
			onScrollCapture: po,
			onWheelCapture: po,
			onTouchMoveCapture: po
		}), i = r[0], a = r[1], o = e.forwardProps, s = e.children, c = e.className, l = e.removeScrollBar, u = e.enabled, d = e.shards, f = e.sideCar, p = e.noRelative, m = e.noIsolation, h = e.inert, g = e.allowPinchZoom, _ = e.as, v = _ === void 0 ? "div" : _, y = e.gapMode, b = Pa(e, [
			"forwardProps",
			"children",
			"className",
			"removeScrollBar",
			"enabled",
			"shards",
			"sideCar",
			"noRelative",
			"noIsolation",
			"inert",
			"allowPinchZoom",
			"as",
			"gapMode"
		]), x = f, S = Ja([n, t]), C = Ia(Ia({}, b), i);
		return fo.createElement(fo.Fragment, null, u && fo.createElement(x, {
			sideCar: lo,
			removeScrollBar: l,
			shards: d,
			noRelative: p,
			noIsolation: m,
			inert: h,
			setCallbacks: a,
			allowPinchZoom: !!g,
			lockRef: n,
			gapMode: y
		}), o ? fo.cloneElement(fo.Children.only(s), Ia(Ia({}, C), { ref: S })) : fo.createElement(v, Ia({}, C, {
			className: c,
			ref: S
		}), s));
	}), mo.defaultProps = {
		enabled: !0,
		removeScrollBar: !0,
		inert: !1
	}, mo.classNames = {
		fullWidth: za,
		zeroRight: Ra
	};
})), go, _o = o((() => {
	go = function() {
		if (typeof __webpack_nonce__ < "u") return __webpack_nonce__;
	};
}));
// node_modules/react-style-singleton/dist/es2015/singleton.js
function vo() {
	if (!document) return null;
	var e = document.createElement("style");
	e.type = "text/css";
	var t = go();
	return t && e.setAttribute("nonce", t), e;
}
function yo(e, t) {
	e.styleSheet ? e.styleSheet.cssText = t : e.appendChild(document.createTextNode(t));
}
function bo(e) {
	(document.head || document.getElementsByTagName("head")[0]).appendChild(e);
}
var xo, So = o((() => {
	_o(), xo = function() {
		var e = 0, t = null;
		return {
			add: function(n) {
				e == 0 && (t = vo()) && (yo(t, n), bo(t)), e++;
			},
			remove: function() {
				e--, !e && t && (t.parentNode && t.parentNode.removeChild(t), t = null);
			}
		};
	};
})), Co, wo, To = o((() => {
	Co = /* @__PURE__ */ u(m()), So(), wo = function() {
		var e = xo();
		return function(t, n) {
			Co.useEffect(function() {
				return e.add(t), function() {
					e.remove();
				};
			}, [t && n]);
		};
	};
})), Eo, Do = o((() => {
	To(), Eo = function() {
		var e = wo();
		return function(t) {
			var n = t.styles, r = t.dynamic;
			return e(n, r), null;
		};
	};
})), Oo = o((() => {
	Do(), So(), To();
})), ko, Ao, jo, Mo, No = o((() => {
	ko = {
		left: 0,
		top: 0,
		right: 0,
		gap: 0
	}, Ao = function(e) {
		return parseInt(e || "", 10) || 0;
	}, jo = function(e) {
		var t = window.getComputedStyle(document.body), n = t[e === "padding" ? "paddingLeft" : "marginLeft"], r = t[e === "padding" ? "paddingTop" : "marginTop"], i = t[e === "padding" ? "paddingRight" : "marginRight"];
		return [
			Ao(n),
			Ao(r),
			Ao(i)
		];
	}, Mo = function(e) {
		if (e === void 0 && (e = "margin"), typeof window > "u") return ko;
		var t = jo(e), n = document.documentElement.clientWidth, r = window.innerWidth;
		return {
			left: t[0],
			top: t[1],
			right: t[2],
			gap: Math.max(0, r - n + t[2] - t[0])
		};
	};
})), Po, Fo, Io, Lo, Ro, zo, Bo, Vo = o((() => {
	Po = /* @__PURE__ */ u(m()), Oo(), Ha(), No(), Fo = Eo(), Io = "data-scroll-locked", Lo = function(e, t, n, r) {
		var i = e.left, a = e.top, o = e.right, s = e.gap;
		return n === void 0 && (n = "margin"), `
  .${Ba} {
   overflow: hidden ${r};
   padding-right: ${s}px ${r};
  }
  body[${Io}] {
    overflow: hidden ${r};
    overscroll-behavior: contain;
    ${[
			t && `position: relative ${r};`,
			n === "margin" && `
    padding-left: ${i}px;
    padding-top: ${a}px;
    padding-right: ${o}px;
    margin-left:0;
    margin-top:0;
    margin-right: ${s}px ${r};
    `,
			n === "padding" && `padding-right: ${s}px ${r};`
		].filter(Boolean).join("")}
  }
  
  .${Ra} {
    right: ${s}px ${r};
  }
  
  .${za} {
    margin-right: ${s}px ${r};
  }
  
  .${Ra} .${Ra} {
    right: 0 ${r};
  }
  
  .${za} .${za} {
    margin-right: 0 ${r};
  }
  
  body[${Io}] {
    ${Va}: ${s}px;
  }
`;
	}, Ro = function() {
		var e = parseInt(document.body.getAttribute("data-scroll-locked") || "0", 10);
		return isFinite(e) ? e : 0;
	}, zo = function() {
		Po.useEffect(function() {
			return document.body.setAttribute(Io, (Ro() + 1).toString()), function() {
				var e = Ro() - 1;
				e <= 0 ? document.body.removeAttribute(Io) : document.body.setAttribute(Io, e.toString());
			};
		}, []);
	}, Bo = function(e) {
		var t = e.noRelative, n = e.noImportant, r = e.gapMode, i = r === void 0 ? "margin" : r;
		zo();
		var a = Po.useMemo(function() {
			return Mo(i);
		}, [i]);
		return Po.createElement(Fo, { styles: Lo(a, !t, i, n ? "" : "!important") });
	};
})), Ho = o((() => {
	Vo();
})), Uo, Wo, Go, Ko = o((() => {
	if (Uo = !1, typeof window < "u") try {
		Wo = Object.defineProperty({}, "passive", { get: function() {
			return Uo = !0, !0;
		} }), window.addEventListener("test", Wo, Wo), window.removeEventListener("test", Wo, Wo);
	} catch {
		Uo = !1;
	}
	Go = Uo ? { passive: !1 } : !1;
})), qo, Jo, F, Yo, Xo, Zo, Qo, $o, es, ts, ns, rs = o((() => {
	qo = function(e) {
		return e.tagName === "TEXTAREA";
	}, Jo = function(e, t) {
		if (!(e instanceof Element)) return !1;
		var n = window.getComputedStyle(e);
		return n[t] !== "hidden" && !(n.overflowY === n.overflowX && !qo(e) && n[t] === "visible");
	}, F = function(e) {
		return Jo(e, "overflowY");
	}, Yo = function(e) {
		return Jo(e, "overflowX");
	}, Xo = function(e, t) {
		var n = t.ownerDocument, r = t;
		do {
			if (typeof ShadowRoot < "u" && r instanceof ShadowRoot && (r = r.host), $o(e, r)) {
				var i = es(e, r);
				if (i[1] > i[2]) return !0;
			}
			r = r.parentNode;
		} while (r && r !== n.body);
		return !1;
	}, Zo = function(e) {
		return [
			e.scrollTop,
			e.scrollHeight,
			e.clientHeight
		];
	}, Qo = function(e) {
		return [
			e.scrollLeft,
			e.scrollWidth,
			e.clientWidth
		];
	}, $o = function(e, t) {
		return e === "v" ? F(t) : Yo(t);
	}, es = function(e, t) {
		return e === "v" ? Zo(t) : Qo(t);
	}, ts = function(e, t) {
		return e === "h" && t === "rtl" ? -1 : 1;
	}, ns = function(e, t, n, r, i) {
		var a = ts(e, window.getComputedStyle(t).direction), o = a * r, s = n.target, c = t.contains(s), l = !1, u = o > 0, d = 0, f = 0;
		do {
			if (!s) break;
			var p = es(e, s), m = p[0], h = p[1] - p[2] - a * m;
			(m || h) && $o(e, s) && (d += h, f += m);
			var g = s.parentNode;
			s = g && g.nodeType === Node.DOCUMENT_FRAGMENT_NODE ? g.host : g;
		} while (!c && s !== document.body || c && (t.contains(s) || t === s));
		return (u && (i && Math.abs(d) < 1 || !i && o > d) || !u && (i && Math.abs(f) < 1 || !i && -o > f)) && (l = !0), l;
	};
}));
// node_modules/react-remove-scroll/dist/es2015/SideEffect.js
function is(e) {
	var t = os.useRef([]), n = os.useRef([0, 0]), r = os.useRef(), i = os.useState(fs++)[0], a = os.useState(Eo)[0], o = os.useRef(e);
	os.useEffect(function() {
		o.current = e;
	}, [e]), os.useEffect(function() {
		if (e.inert) {
			document.body.classList.add(`block-interactivity-${i}`);
			var t = Fa([e.lockRef.current], (e.shards || []).map(ls), !0).filter(Boolean);
			return t.forEach(function(e) {
				return e.classList.add(`allow-interactivity-${i}`);
			}), function() {
				document.body.classList.remove(`block-interactivity-${i}`), t.forEach(function(e) {
					return e.classList.remove(`allow-interactivity-${i}`);
				});
			};
		}
	}, [
		e.inert,
		e.lockRef.current,
		e.shards
	]);
	var s = os.useCallback(function(e, t) {
		if ("touches" in e && e.touches.length === 2 || e.type === "wheel" && e.ctrlKey) return !o.current.allowPinchZoom;
		var i = ss(e), a = n.current, s = "deltaX" in e ? e.deltaX : a[0] - i[0], c = "deltaY" in e ? e.deltaY : a[1] - i[1], l, u = e.target, d = Math.abs(s) > Math.abs(c) ? "h" : "v";
		if ("touches" in e && d === "h" && u.type === "range") return !1;
		var f = window.getSelection(), p = f && f.anchorNode;
		if (p && (p === u || p.contains(u))) return !1;
		var m = Xo(d, u);
		if (!m) return !0;
		if (m ? l = d : (l = d === "v" ? "h" : "v", m = Xo(d, u)), !m) return !1;
		if (!r.current && "changedTouches" in e && (s || c) && (r.current = l), !l) return !0;
		var h = r.current || l;
		return ns(h, t, e, h === "h" ? s : c, !0);
	}, []), c = os.useCallback(function(e) {
		var n = e;
		if (ps.length && ps[ps.length - 1] === a) {
			var r = "deltaY" in n ? cs(n) : ss(n), i = t.current.filter(function(e) {
				return e.name === n.type && (e.target === n.target || n.target === e.shadowParent) && us(e.delta, r);
			})[0];
			if (i && i.should) n.cancelable && n.preventDefault();
			else if (!i) {
				var c = (o.current.shards || []).map(ls).filter(Boolean).filter(function(e) {
					return e.contains(n.target);
				});
				(c.length > 0 ? s(n, c[0]) : !o.current.noIsolation) && n.cancelable && n.preventDefault();
			}
		}
	}, []), l = os.useCallback(function(e, n, r, i) {
		var a = {
			name: e,
			delta: n,
			target: r,
			should: i,
			shadowParent: as(r)
		};
		t.current.push(a), setTimeout(function() {
			t.current = t.current.filter(function(e) {
				return e !== a;
			});
		}, 1);
	}, []), u = os.useCallback(function(e) {
		n.current = ss(e), r.current = void 0;
	}, []), d = os.useCallback(function(t) {
		l(t.type, cs(t), t.target, s(t, e.lockRef.current));
	}, []), f = os.useCallback(function(t) {
		l(t.type, ss(t), t.target, s(t, e.lockRef.current));
	}, []);
	os.useEffect(function() {
		return ps.push(a), e.setCallbacks({
			onScrollCapture: d,
			onWheelCapture: d,
			onTouchMoveCapture: f
		}), document.addEventListener("wheel", c, Go), document.addEventListener("touchmove", c, Go), document.addEventListener("touchstart", u, Go), function() {
			ps = ps.filter(function(e) {
				return e !== a;
			}), document.removeEventListener("wheel", c, Go), document.removeEventListener("touchmove", c, Go), document.removeEventListener("touchstart", u, Go);
		};
	}, []);
	var p = e.removeScrollBar, m = e.inert;
	return os.createElement(os.Fragment, null, m ? os.createElement(a, { styles: ds(i) }) : null, p ? os.createElement(Bo, {
		noRelative: e.noRelative,
		gapMode: e.gapMode
	}) : null);
}
function as(e) {
	for (var t = null; e !== null;) e instanceof ShadowRoot && (t = e.host, e = e.host), e = e.parentNode;
	return t;
}
var os, ss, cs, ls, us, ds, fs, ps, ms = o((() => {
	La(), os = /* @__PURE__ */ u(m()), Ho(), Oo(), Ko(), rs(), ss = function(e) {
		return "changedTouches" in e ? [e.changedTouches[0].clientX, e.changedTouches[0].clientY] : [0, 0];
	}, cs = function(e) {
		return [e.deltaX, e.deltaY];
	}, ls = function(e) {
		return e && "current" in e ? e.current : e;
	}, us = function(e, t) {
		return e[0] === t[0] && e[1] === t[1];
	}, ds = function(e) {
		return `
  .block-interactivity-${e} {pointer-events: none;}
  .allow-interactivity-${e} {pointer-events: all;}
`;
	}, fs = 0, ps = [];
})), hs, gs = o((() => {
	co(), ms(), uo(), hs = io(lo, is);
})), _s, vs, ys = o((() => {
	La(), _s = /* @__PURE__ */ u(m()), ho(), gs(), vs = _s.forwardRef(function(e, t) {
		return _s.createElement(mo, Ia({}, e, {
			ref: t,
			sideCar: hs
		}));
	}), vs.classNames = mo.classNames;
})), bs = o((() => {
	ys();
})), xs, Ss, Cs, ws, Ts, Es, Ds, Os, ks, As = o((() => {
	xs = function(e) {
		return typeof document > "u" ? null : (Array.isArray(e) ? e[0] : e).ownerDocument.body;
	}, Ss = /* @__PURE__ */ new WeakMap(), Cs = /* @__PURE__ */ new WeakMap(), ws = {}, Ts = 0, Es = function(e) {
		return e && (e.host || Es(e.parentNode));
	}, Ds = function(e, t) {
		return t.map(function(t) {
			if (e.contains(t)) return t;
			var n = Es(t);
			return n && e.contains(n) ? n : (console.error("aria-hidden", t, "in not contained inside", e, ". Doing nothing"), null);
		}).filter(function(e) {
			return !!e;
		});
	}, Os = function(e, t, n, r) {
		var i = Ds(t, Array.isArray(e) ? e : [e]);
		ws[n] || (ws[n] = /* @__PURE__ */ new WeakMap());
		var a = ws[n], o = [], s = /* @__PURE__ */ new Set(), c = new Set(i), l = function(e) {
			e && !s.has(e) && (s.add(e), l(e.parentNode));
		};
		i.forEach(l);
		var u = function(e) {
			e && !c.has(e) && Array.prototype.forEach.call(e.children, function(e) {
				if (s.has(e)) u(e);
				else try {
					var t = e.getAttribute(r), i = t !== null && t !== "false", c = (Ss.get(e) || 0) + 1, l = (a.get(e) || 0) + 1;
					Ss.set(e, c), a.set(e, l), o.push(e), c === 1 && i && Cs.set(e, !0), l === 1 && e.setAttribute(n, "true"), i || e.setAttribute(r, "true");
				} catch (t) {
					console.error("aria-hidden: cannot operate on ", e, t);
				}
			});
		};
		return u(t), s.clear(), Ts++, function() {
			o.forEach(function(e) {
				var t = Ss.get(e) - 1, i = a.get(e) - 1;
				Ss.set(e, t), a.set(e, i), t || (Cs.has(e) || e.removeAttribute(r), Cs.delete(e)), i || e.removeAttribute(n);
			}), Ts--, Ts || (Ss = /* @__PURE__ */ new WeakMap(), Ss = /* @__PURE__ */ new WeakMap(), Cs = /* @__PURE__ */ new WeakMap(), ws = {});
		};
	}, ks = function(e, t, n) {
		n === void 0 && (n = "data-aria-hidden");
		var r = Array.from(Array.isArray(e) ? e : [e]), i = t || xs(e);
		return i ? (r.push.apply(r, Array.from(i.querySelectorAll("[aria-live], script"))), Os(r, i, n, "aria-hidden")) : function() {
			return null;
		};
	};
}));
// node_modules/@radix-ui/react-dialog/dist/index.mjs
function js(...e) {
	let t = /* @__PURE__ */ new Set();
	for (let n of e) if (typeof n == "string") for (let e of String(n).trim().split(/\s+/)) e && t.add(e);
	return t.size > 0 ? Array.from(t).join(" ") : void 0;
}
function Ms(e) {
	return e ? "open" : "closed";
}
var Ns, Ps, Fs, Is, Ls, Rs, zs, Bs, Vs, Hs, Us, Ws, Gs, Ks, qs, Js, Ys, Xs, Zs, Qs, $s, ec, tc, nc, rc, ic, ac, oc = o((() => {
	Ns = /* @__PURE__ */ u(m(), 1), Pr(), _n(), ar(), vi(), $r(), Ji(), _a(), wa(), di(), Wn(), Na(), cr(), bs(), As(), In(), Ps = A(), Fs = Object.defineProperty, Is = (e, t) => Fs(e, "name", {
		value: t,
		configurable: !0
	}), Ls = "Dialog", [Rs, zs] = /* @__PURE__ */ $n(Ls), [Bs, Vs] = Rs(Ls), Hs = /* @__PURE__ */ Is((e) => {
		let { __scopeDialog: t, children: n, open: r, defaultOpen: i, onOpenChange: a, modal: o = !0 } = e, s = Ns.useRef(null), c = Ns.useRef(null), { nodes: l, registry: u } = Xi(), [d, f] = Ur({
			prop: r,
			defaultProp: i ?? !1,
			onChange: a,
			caller: Ls
		}), [p, m] = Ns.useState(0), [h, g] = Ns.useState(0);
		return /* @__PURE__ */ (0, Ps.jsx)(Bs, {
			scope: t,
			triggerRef: s,
			contentRef: c,
			contentId: fi(),
			titleId: fi(),
			descriptionId: fi(),
			titlePresent: p > 0,
			descriptionPresent: h > 0,
			setTitleCount: m,
			setDescriptionCount: g,
			open: d,
			onOpenChange: f,
			onOpenToggle: Ns.useCallback(() => f((e) => !e), [f]),
			modal: o,
			branchNodes: l,
			branchRegistry: u,
			children: n
		});
	}, "Dialog"), Us = "DialogPortal", [Ws, Gs] = Rs(Us, { forceMount: void 0 }), Ks = /* @__PURE__ */ Is((e) => {
		let { __scopeDialog: t, forceMount: n, children: r, container: i } = e, a = Vs(Us, t);
		return /* @__PURE__ */ (0, Ps.jsx)(Ws, {
			scope: t,
			forceMount: n,
			children: Ns.Children.map(r, (e) => /* @__PURE__ */ (0, Ps.jsx)(ui, {
				present: n || a.open,
				children: /* @__PURE__ */ (0, Ps.jsx)(Ca, {
					asChild: !0,
					container: i,
					children: e
				})
			}))
		});
	}, "DialogPortal"), qs = "DialogOverlay", Js = /* @__PURE__ */ Ns.forwardRef(/* @__PURE__ */ Is(function(e, t) {
		let n = Gs(qs, e.__scopeDialog), { forceMount: r = n.forceMount, ...i } = e, a = Vs(qs, e.__scopeDialog);
		return a.modal ? /* @__PURE__ */ (0, Ps.jsx)(ui, {
			present: r || a.open,
			children: /* @__PURE__ */ (0, Ps.jsx)(Xs, {
				...i,
				ref: t
			})
		}) : null;
	}, "DialogOverlay")), Ys = /* @__PURE__ */ vn("DialogOverlay.RemoveScroll"), Xs = /* @__PURE__ */ Ns.forwardRef(/* @__PURE__ */ Is(function(e, t) {
		let { __scopeDialog: n, ...r } = e, i = Vs(qs, n), a = pn(t, Mi());
		return /* @__PURE__ */ (0, Ps.jsx)(vs, {
			as: Ys,
			allowPinchZoom: !0,
			shards: Ns.useMemo(() => [i.contentRef, ...i.branchNodes.map((e) => ({ current: e }))], [i.contentRef, i.branchNodes]),
			children: /* @__PURE__ */ (0, Ps.jsx)(Un.div, {
				"data-state": Ms(i.open),
				...r,
				ref: a,
				style: {
					pointerEvents: "auto",
					...r.style
				}
			})
		});
	}, "DialogOverlayImpl")), Zs = "DialogContent", Qs = /* @__PURE__ */ Ns.forwardRef(/* @__PURE__ */ Is(function(e, t) {
		let n = Gs(Zs, e.__scopeDialog), { forceMount: r = n.forceMount, ...i } = e, a = Vs(Zs, e.__scopeDialog);
		return /* @__PURE__ */ (0, Ps.jsx)(ui, {
			present: r || a.open,
			children: a.modal ? /* @__PURE__ */ (0, Ps.jsx)($s, {
				...i,
				ref: t
			}) : /* @__PURE__ */ (0, Ps.jsx)(ec, {
				...i,
				ref: t
			})
		});
	}, "DialogContent")), $s = /* @__PURE__ */ Ns.forwardRef(/* @__PURE__ */ Is(function(e, t) {
		let n = Vs(Zs, e.__scopeDialog), r = Ns.useRef(null), i = pn(t, n.contentRef, r);
		return Ns.useEffect(() => {
			let e = r.current;
			if (e) return ks(e);
		}, []), /* @__PURE__ */ (0, Ps.jsx)(tc, {
			...e,
			ref: i,
			trapFocus: n.open,
			disableOutsidePointerEvents: n.open,
			onCloseAutoFocus: N(e.onCloseAutoFocus, (e) => {
				e.preventDefault(), n.triggerRef.current?.focus();
			}),
			onPointerDownOutside: N(e.onPointerDownOutside, (e) => {
				let t = e.detail.originalEvent, n = t.button === 0 && t.ctrlKey === !0;
				(t.button === 2 || n) && e.preventDefault();
			}),
			onFocusOutside: N(e.onFocusOutside, (e) => e.preventDefault())
		});
	}, "DialogContentModal")), ec = /* @__PURE__ */ Ns.forwardRef(/* @__PURE__ */ Is(function(e, t) {
		let n = Vs(Zs, e.__scopeDialog), r = Ns.useRef(!1), i = Ns.useRef(!1);
		return /* @__PURE__ */ (0, Ps.jsx)(tc, {
			...e,
			ref: t,
			trapFocus: !1,
			disableOutsidePointerEvents: !1,
			onCloseAutoFocus: (t) => {
				e.onCloseAutoFocus?.(t), t.defaultPrevented || (r.current || n.triggerRef.current?.focus(), t.preventDefault()), r.current = !1, i.current = !1;
			},
			onInteractOutside: (t) => {
				e.onInteractOutside?.(t), t.defaultPrevented || (r.current = !0, t.detail.originalEvent.type === "pointerdown" && (i.current = !0));
				let a = t.target;
				n.triggerRef.current?.contains(a) && t.preventDefault(), t.detail.originalEvent.type === "focusin" && i.current && t.preventDefault();
			}
		});
	}, "DialogContentNonModal")), tc = /* @__PURE__ */ Ns.forwardRef(/* @__PURE__ */ Is(function(e, t) {
		let { __scopeDialog: n, trapFocus: r, onOpenAutoFocus: i, onCloseAutoFocus: a, "aria-describedby": o, children: s, ...c } = e, l = Vs(Zs, n);
		return Ea(), /* @__PURE__ */ (0, Ps.jsx)(Yi, {
			registry: l.branchRegistry,
			children: /* @__PURE__ */ (0, Ps.jsx)(ma, {
				asChild: !0,
				loop: !0,
				trapped: r,
				branches: l.branchNodes,
				onMountAutoFocus: i,
				onUnmountAutoFocus: a,
				children: /* @__PURE__ */ (0, Ps.jsx)(Ki, {
					role: "dialog",
					id: l.contentId,
					"aria-labelledby": l.titlePresent ? l.titleId : void 0,
					"aria-describedby": l.descriptionPresent ? js(o, l.descriptionId) : o,
					"data-state": Ms(l.open),
					...c,
					ref: t,
					deferPointerDownOutside: !0,
					onDismiss: () => l.onOpenChange(!1),
					children: s
				})
			})
		});
	}, "DialogContentImpl")), nc = /* @__PURE__ */ Ns.forwardRef(/* @__PURE__ */ Is(function(e, t) {
		let { __scopeDialog: n, ...r } = e, i = Vs("DialogTitle", n), { setTitleCount: a } = i;
		return sr(() => (a((e) => e + 1), () => a((e) => e - 1)), [a]), /* @__PURE__ */ (0, Ps.jsx)(Un.h2, {
			id: i.titleId,
			...r,
			ref: t
		});
	}, "DialogTitle")), rc = /* @__PURE__ */ Ns.forwardRef(/* @__PURE__ */ Is(function(e, t) {
		let { __scopeDialog: n, ...r } = e, i = Vs("DialogDescription", n), { setDescriptionCount: a } = i;
		return sr(() => (a((e) => e + 1), () => a((e) => e - 1)), [a]), /* @__PURE__ */ (0, Ps.jsx)(Un.p, {
			id: i.descriptionId,
			...r,
			ref: t
		});
	}, "DialogDescription")), ic = "DialogClose", ac = /* @__PURE__ */ Ns.forwardRef(/* @__PURE__ */ Is(function(e, t) {
		let { __scopeDialog: n, ...r } = e, i = Vs(ic, n);
		return /* @__PURE__ */ (0, Ps.jsx)(Un.button, {
			type: "button",
			...r,
			ref: t,
			onClick: N(e.onClick, () => i.onOpenChange(!1))
		});
	}, "DialogClose")), Is(js, "concatAriaDescribedby"), Is(Ms, "getState");
}));
// node_modules/@radix-ui/react-use-size/dist/index.mjs
function sc(e) {
	let [t, n] = cc.useState(void 0);
	return sr(() => {
		if (e) {
			n({
				width: e.offsetWidth,
				height: e.offsetHeight
			});
			let t = 0, r = new ResizeObserver((r) => {
				if (!Array.isArray(r) || !r.length) return;
				let i = r[0];
				window.cancelAnimationFrame(t), t = window.requestAnimationFrame(() => {
					let t, r;
					if ("borderBoxSize" in i) {
						let e = i.borderBoxSize, n = Array.isArray(e) ? e[0] : e;
						t = n.inlineSize, r = n.blockSize;
					} else t = e.offsetWidth, r = e.offsetHeight;
					n({
						width: t,
						height: r
					});
				});
			});
			return r.observe(e, { box: "border-box" }), () => {
				window.cancelAnimationFrame(t), r.unobserve(e);
			};
		}
		n(void 0);
	}, [e]), t;
}
var cc, lc, uc, dc = o((() => {
	cc = /* @__PURE__ */ u(m(), 1), cr(), lc = Object.defineProperty, uc = (e, t) => lc(e, "name", {
		value: t,
		configurable: !0
	}), uc(sc, "useSize");
}));
// node_modules/@floating-ui/utils/dist/floating-ui.utils.mjs
function fc(e, t, n) {
	return jc(e, Ac(t, n));
}
function pc(e, t) {
	return typeof e == "function" ? e(t) : e;
}
function mc(e) {
	return e.split("-")[0];
}
function hc(e) {
	return e.split("-")[1];
}
function gc(e) {
	return e === "x" ? "y" : "x";
}
function _c(e) {
	return e === "y" ? "height" : "width";
}
function vc(e) {
	let t = e[0];
	return t === "t" || t === "b" ? "y" : "x";
}
function yc(e) {
	return gc(vc(e));
}
function bc(e, t, n) {
	n === void 0 && (n = !1);
	let r = hc(e), i = yc(e), a = _c(i), o = i === "x" ? r === (n ? "end" : "start") ? "right" : "left" : r === "start" ? "bottom" : "top";
	return t.reference[a] > t.floating[a] && (o = Tc(o)), [o, Tc(o)];
}
function xc(e) {
	let t = Tc(e);
	return [
		Sc(e),
		t,
		Sc(t)
	];
}
function Sc(e) {
	return e.includes("start") ? e.replace("start", "end") : e.replace("end", "start");
}
function Cc(e, t, n) {
	switch (e) {
		case "top":
		case "bottom": return n ? t ? Lc : Ic : t ? Ic : Lc;
		case "left":
		case "right": return t ? Rc : zc;
		default: return [];
	}
}
function wc(e, t, n, r) {
	let i = hc(e), a = Cc(mc(e), n === "start", r);
	return i && (a = a.map((e) => e + "-" + i), t && (a = a.concat(a.map(Sc)))), a;
}
function Tc(e) {
	let t = mc(e);
	return Fc[t] + e.slice(t.length);
}
function Ec(e) {
	return {
		top: e.top ?? 0,
		right: e.right ?? 0,
		bottom: e.bottom ?? 0,
		left: e.left ?? 0
	};
}
function Dc(e) {
	return typeof e == "number" ? {
		top: e,
		right: e,
		bottom: e,
		left: e
	} : Ec(e);
}
function Oc(e) {
	let { x: t, y: n, width: r, height: i } = e;
	return {
		width: r,
		height: i,
		top: n,
		left: t,
		right: t + r,
		bottom: n + i,
		x: t,
		y: n
	};
}
var kc, Ac, jc, Mc, Nc, Pc, Fc, Ic, Lc, Rc, zc, Bc = o((() => {
	kc = [
		"top",
		"right",
		"bottom",
		"left"
	], Ac = Math.min, jc = Math.max, Mc = Math.round, Nc = Math.floor, Pc = (e) => ({
		x: e,
		y: e
	}), Fc = {
		left: "right",
		right: "left",
		bottom: "top",
		top: "bottom"
	}, Ic = ["left", "right"], Lc = ["right", "left"], Rc = ["top", "bottom"], zc = ["bottom", "top"];
}));
// node_modules/@floating-ui/core/dist/floating-ui.core.mjs
function Vc(e, t, n) {
	let { reference: r, floating: i } = e, a = vc(t), o = yc(t), s = _c(o), c = mc(t), l = a === "y", u = r.x + r.width / 2 - i.width / 2, d = r.y + r.height / 2 - i.height / 2, f = r[s] / 2 - i[s] / 2, p;
	switch (c) {
		case "top":
			p = {
				x: u,
				y: r.y - i.height
			};
			break;
		case "bottom":
			p = {
				x: u,
				y: r.y + r.height
			};
			break;
		case "right":
			p = {
				x: r.x + r.width,
				y: d
			};
			break;
		case "left":
			p = {
				x: r.x - i.width,
				y: d
			};
			break;
		default: p = {
			x: r.x,
			y: r.y
		};
	}
	let m = hc(t);
	return m && (p[o] += f * (m === "end" ? 1 : -1) * (n && l ? -1 : 1)), p;
}
async function Hc(e, t) {
	t === void 0 && (t = {});
	let { x: n, y: r, platform: i, rects: a, elements: o, strategy: s } = e, { boundary: c = "clippingAncestors", rootBoundary: l = "viewport", elementContext: u = "floating", altBoundary: d = !1, padding: f = 0 } = pc(t, e), p = Dc(f), m = o[d ? u === "floating" ? "reference" : "floating" : u], h = Oc(await i.getClippingRect({
		element: await (i.isElement == null ? void 0 : i.isElement(m)) ?? !0 ? m : m.contextElement || await (i.getDocumentElement == null ? void 0 : i.getDocumentElement(o.floating)),
		boundary: c,
		rootBoundary: l,
		strategy: s
	})), g = u === "floating" ? {
		x: n,
		y: r,
		width: a.floating.width,
		height: a.floating.height
	} : a.reference, _ = await (i.getOffsetParent == null ? void 0 : i.getOffsetParent(o.floating)), v = await (i.isElement == null ? void 0 : i.isElement(_)) && await (i.getScale == null ? void 0 : i.getScale(_)) || {
		x: 1,
		y: 1
	}, y = Oc(i.convertOffsetParentRelativeRectToViewportRelativeRect ? await i.convertOffsetParentRelativeRectToViewportRelativeRect({
		elements: o,
		rect: g,
		offsetParent: _,
		strategy: s
	}) : g);
	return {
		top: (h.top - y.top + p.top) / v.y,
		bottom: (y.bottom - h.bottom + p.bottom) / v.y,
		left: (h.left - y.left + p.left) / v.x,
		right: (y.right - h.right + p.right) / v.x
	};
}
function Uc(e, t) {
	return {
		top: e.top - t.height,
		right: e.right - t.width,
		bottom: e.bottom - t.height,
		left: e.left - t.width
	};
}
function Wc(e) {
	return kc.some((t) => e[t] >= 0);
}
async function Gc(e, t) {
	let { placement: n, platform: r, elements: i } = e, a = await (r.isRTL == null ? void 0 : r.isRTL(i.floating)), o = mc(n), s = hc(n), c = vc(n) === "y", l = Zc.has(o) ? -1 : 1, u = a && c ? -1 : 1, d = pc(t, e), { mainAxis: f, crossAxis: p, alignmentAxis: m } = typeof d == "number" ? {
		mainAxis: d,
		crossAxis: 0,
		alignmentAxis: null
	} : {
		mainAxis: d.mainAxis || 0,
		crossAxis: d.crossAxis || 0,
		alignmentAxis: d.alignmentAxis
	};
	return s && typeof m == "number" && (p = s === "end" ? m * -1 : m), c ? {
		x: p * u,
		y: f * l
	} : {
		x: f * l,
		y: p * u
	};
}
var Kc, qc, Jc, Yc, Xc, Zc, Qc, $c, el, tl, nl = o((() => {
	Bc(), Kc = 50, qc = async (e, t, n) => {
		let { placement: r = "bottom", strategy: i = "absolute", middleware: a = [], platform: o } = n, s = o.detectOverflow ? o : {
			...o,
			detectOverflow: Hc
		}, c = await (o.isRTL == null ? void 0 : o.isRTL(t)), l = await o.getElementRects({
			reference: e,
			floating: t,
			strategy: i
		}), { x: u, y: d } = Vc(l, r, c), f = r, p = 0, m = {};
		for (let n = 0; n < a.length; n++) {
			let h = a[n];
			if (!h) continue;
			let { name: g, fn: _ } = h, { x: v, y, data: b, reset: x } = await _({
				x: u,
				y: d,
				initialPlacement: r,
				placement: f,
				strategy: i,
				middlewareData: m,
				rects: l,
				platform: s,
				elements: {
					reference: e,
					floating: t
				}
			});
			u = v ?? u, d = y ?? d, m[g] = {
				...m[g],
				...b
			}, x && p < Kc && (p++, typeof x == "object" && (x.placement && (f = x.placement), x.rects && (l = x.rects === !0 ? await o.getElementRects({
				reference: e,
				floating: t,
				strategy: i
			}) : x.rects), {x: u, y: d} = Vc(l, f, c)), n = -1);
		}
		return {
			x: u,
			y: d,
			placement: f,
			strategy: i,
			middlewareData: m
		};
	}, Jc = (e) => ({
		name: "arrow",
		options: e,
		async fn(t) {
			let { x: n, y: r, placement: i, rects: a, platform: o, elements: s, middlewareData: c } = t, { element: l, padding: u = 0 } = pc(e, t) || {};
			if (l == null) return {};
			let d = Dc(u), f = {
				x: n,
				y: r
			}, p = yc(i), m = _c(p), h = await o.getDimensions(l), g = p === "y", _ = g ? "top" : "left", v = g ? "bottom" : "right", y = g ? "clientHeight" : "clientWidth", b = a.reference[m] + a.reference[p] - f[p] - a.floating[m], x = f[p] - a.reference[p], S = await (o.getOffsetParent == null ? void 0 : o.getOffsetParent(l)), C = S ? S[y] : 0;
			C && await (o.isElement == null ? void 0 : o.isElement(S)) || (C = s.floating[y] || a.floating[m]);
			let w = b / 2 - x / 2, T = C / 2 - h[m] / 2 - 1, E = Ac(d[_], T), D = Ac(d[v], T), ee = C - h[m] - D, O = C / 2 - h[m] / 2 + w, te = fc(E, O, ee), ne = !c.arrow && hc(i) != null && O !== te && a.reference[m] / 2 - (O < E ? E : D) - h[m] / 2 < 0, re = ne ? O < E ? O - E : O - ee : 0;
			return {
				[p]: f[p] + re,
				data: {
					[p]: te,
					centerOffset: O - te - re,
					...ne && { alignmentOffset: re }
				},
				reset: ne
			};
		}
	}), Yc = function(e) {
		return e === void 0 && (e = {}), {
			name: "flip",
			options: e,
			async fn(t) {
				var n;
				let { placement: r, middlewareData: i, rects: a, initialPlacement: o, platform: s, elements: c } = t, { mainAxis: l = !0, crossAxis: u = !0, fallbackPlacements: d, fallbackStrategy: f = "bestFit", fallbackAxisSideDirection: p = "none", flipAlignment: m = !0, ...h } = pc(e, t);
				if ((n = i.arrow) != null && n.alignmentOffset) return {};
				let g = mc(r), _ = vc(o), v = mc(o) === o, y = await (s.isRTL == null ? void 0 : s.isRTL(c.floating)), b = d || (v || !m ? [Tc(o)] : xc(o)), x = p !== "none";
				!d && x && b.push(...wc(o, m, p, y));
				let S = [o, ...b], C = await s.detectOverflow(t, h), w = [], T = i.flip?.overflows || [];
				if (l && w.push(C[g]), u) {
					let e = bc(r, a, y);
					w.push(C[e[0]], C[e[1]]);
				}
				if (T = [...T, {
					placement: r,
					overflows: w
				}], !w.every((e) => e <= 0)) {
					let e = (i.flip?.index || 0) + 1, t = S[e];
					if (t && (u !== "alignment" || _ === vc(t) || T.every((e) => vc(e.placement) !== _ || e.overflows[0] > 0))) return {
						data: {
							index: e,
							overflows: T
						},
						reset: { placement: t }
					};
					let n = T.filter((e) => e.overflows[0] <= 0).sort((e, t) => e.overflows[1] - t.overflows[1])[0]?.placement;
					if (!n) switch (f) {
						case "bestFit": {
							let e = T.filter((e) => {
								if (x) {
									let t = vc(e.placement);
									return t === _ || t === "y";
								}
								return !0;
							}).map((e) => [e.placement, e.overflows.filter((e) => e > 0).reduce((e, t) => e + t, 0)]).sort((e, t) => e[1] - t[1])[0]?.[0];
							e && (n = e);
							break;
						}
						case "initialPlacement": n = o;
					}
					if (r !== n) return { reset: { placement: n } };
				}
				return {};
			}
		};
	}, Xc = function(e) {
		return e === void 0 && (e = {}), {
			name: "hide",
			options: e,
			async fn(t) {
				let { rects: n, platform: r } = t, { strategy: i = "referenceHidden", ...a } = pc(e, t);
				switch (i) {
					case "referenceHidden": {
						let e = Uc(await r.detectOverflow(t, {
							...a,
							elementContext: "reference"
						}), n.reference);
						return { data: {
							referenceHiddenOffsets: e,
							referenceHidden: Wc(e)
						} };
					}
					case "escaped": {
						let e = Uc(await r.detectOverflow(t, {
							...a,
							altBoundary: !0
						}), n.floating);
						return { data: {
							escapedOffsets: e,
							escaped: Wc(e)
						} };
					}
					default: return {};
				}
			}
		};
	}, Zc = /*#__PURE__*/ new Set(["left", "top"]), Qc = function(e) {
		return e === void 0 && (e = 0), {
			name: "offset",
			options: e,
			async fn(t) {
				var n;
				let { x: r, y: i, placement: a, middlewareData: o } = t, s = await Gc(t, e);
				return a === o.offset?.placement && (n = o.arrow) != null && n.alignmentOffset ? {} : {
					x: r + s.x,
					y: i + s.y,
					data: {
						...s,
						placement: a
					}
				};
			}
		};
	}, $c = function(e) {
		return e === void 0 && (e = {}), {
			name: "shift",
			options: e,
			async fn(t) {
				let { x: n, y: r, placement: i, platform: a } = t, { mainAxis: o = !0, crossAxis: s = !1, limiter: c = { fn: (e) => {
					let { x: t, y: n } = e;
					return {
						x: t,
						y: n
					};
				} }, ...l } = pc(e, t), u = {
					x: n,
					y: r
				}, d = await a.detectOverflow(t, l), f = vc(i), p = gc(f), m = u[p], h = u[f], g = (e, t) => fc(t + d[e === "y" ? "top" : "left"], t, t - d[e === "y" ? "bottom" : "right"]);
				o && (m = g(p, m)), s && (h = g(f, h));
				let _ = c.fn({
					...t,
					[p]: m,
					[f]: h
				});
				return {
					..._,
					data: {
						x: _.x - n,
						y: _.y - r,
						enabled: {
							[p]: o,
							[f]: s
						}
					}
				};
			}
		};
	}, el = function(e) {
		return e === void 0 && (e = {}), {
			options: e,
			fn(t) {
				let { x: n, y: r, placement: i, rects: a, middlewareData: o } = t, { offset: s = 0, mainAxis: c = !0, crossAxis: l = !0 } = pc(e, t), u = {
					x: n,
					y: r
				}, d = vc(i), f = gc(d), p = u[f], m = u[d], h = pc(s, t), g = typeof h == "number" ? {
					mainAxis: h,
					crossAxis: 0
				} : {
					mainAxis: h.mainAxis ?? 0,
					crossAxis: h.crossAxis ?? 0
				};
				if (c) {
					let e = f === "y" ? "height" : "width", t = a.reference[f] - a.floating[e] + g.mainAxis, n = a.reference[f] + a.reference[e] - g.mainAxis;
					p < t ? p = t : p > n && (p = n);
				}
				if (l) {
					let e = f === "y" ? "width" : "height", t = Zc.has(mc(i)), n = a.reference[d] - a.floating[e] + (t && o.offset?.[d] || 0) + (t ? 0 : g.crossAxis), r = a.reference[d] + a.reference[e] + (t ? 0 : o.offset?.[d] || 0) - (t ? g.crossAxis : 0);
					m < n ? m = n : m > r && (m = r);
				}
				return {
					[f]: p,
					[d]: m
				};
			}
		};
	}, tl = function(e) {
		return e === void 0 && (e = {}), {
			name: "size",
			options: e,
			async fn(t) {
				let { placement: n, rects: r, platform: i, elements: a } = t, { apply: o = () => {}, ...s } = pc(e, t), c = await i.detectOverflow(t, s), l = mc(n), u = hc(n), d = vc(n) === "y", { width: f, height: p } = r.floating, m, h;
				l === "top" || l === "bottom" ? (m = l, h = u === (await (i.isRTL == null ? void 0 : i.isRTL(a.floating)) ? "start" : "end") ? "left" : "right") : (h = l, m = u === "end" ? "top" : "bottom");
				let g = p - c.top - c.bottom, _ = f - c.left - c.right, v = Ac(p - c[m], g), y = Ac(f - c[h], _), b = t.middlewareData.shift, x = !b, S = v, C = y;
				b != null && b.enabled.x && (C = _), b != null && b.enabled.y && (S = g), x && !u && (d ? C = f - 2 * jc(c.left, c.right) : S = p - 2 * jc(c.top, c.bottom)), await o({
					...t,
					availableWidth: C,
					availableHeight: S
				});
				let w = await i.getDimensions(a.floating);
				return f !== w.width || p !== w.height ? { reset: { rects: !0 } } : {};
			}
		};
	};
}));
// node_modules/@floating-ui/utils/dist/floating-ui.utils.dom.mjs
function rl() {
	return typeof window < "u";
}
function il(e) {
	return sl(e) ? (e.nodeName || "").toLowerCase() : "#document";
}
function al(e) {
	var t;
	return (e == null || (t = e.ownerDocument) == null ? void 0 : t.defaultView) || window;
}
function ol(e) {
	return ((sl(e) ? e.ownerDocument : e.document) || window.document)?.documentElement;
}
function sl(e) {
	return rl() ? e instanceof Node || e instanceof al(e).Node : !1;
}
function cl(e) {
	return rl() ? e instanceof Element || e instanceof al(e).Element : !1;
}
function ll(e) {
	return rl() ? e instanceof HTMLElement || e instanceof al(e).HTMLElement : !1;
}
function ul(e) {
	return !rl() || typeof ShadowRoot > "u" ? !1 : e instanceof ShadowRoot || e instanceof al(e).ShadowRoot;
}
function dl(e) {
	let { overflow: t, overflowX: n, overflowY: r, display: i } = vl(e);
	return /auto|scroll|overlay|hidden|clip/.test(t + r + n) && i !== "inline" && i !== "contents";
}
function fl(e) {
	return /^(table|td|th)$/.test(il(e));
}
function pl(e) {
	try {
		if (e.matches(":popover-open")) return !0;
	} catch {}
	try {
		return e.matches(":modal");
	} catch {
		return !1;
	}
}
function ml(e) {
	let t = cl(e) ? vl(e) : e;
	return El(t.transform) || El(t.translate) || El(t.scale) || El(t.rotate) || El(t.perspective) || !gl() && (El(t.backdropFilter) || El(t.filter)) || wl.test(t.willChange || "") || Tl.test(t.contain || "");
}
function hl(e) {
	let t = bl(e);
	for (; ll(t) && !_l(t);) {
		if (ml(t)) return t;
		if (pl(t)) return null;
		t = bl(t);
	}
	return null;
}
function gl() {
	return Dl ??= typeof CSS < "u" && CSS.supports && CSS.supports("-webkit-backdrop-filter", "none"), Dl;
}
function _l(e) {
	return /^(html|body|#document)$/.test(il(e));
}
function vl(e) {
	return al(e).getComputedStyle(e);
}
function yl(e) {
	return cl(e) ? {
		scrollLeft: e.scrollLeft,
		scrollTop: e.scrollTop
	} : {
		scrollLeft: e.scrollX,
		scrollTop: e.scrollY
	};
}
function bl(e) {
	if (il(e) === "html") return e;
	let t = e.assignedSlot || e.parentNode || ul(e) && e.host || ol(e);
	return ul(t) ? t.host : t;
}
function xl(e) {
	let t = bl(e);
	return _l(t) ? (e.ownerDocument || e).body : ll(t) && dl(t) ? t : xl(t);
}
function Sl(e, t, n) {
	t === void 0 && (t = []), n === void 0 && (n = !0);
	let r = xl(e), i = r === e.ownerDocument?.body, a = al(r);
	if (i) {
		let e = Cl(a);
		return t.concat(a, a.visualViewport || [], dl(r) ? r : [], e && n ? Sl(e) : []);
	}
	return t.concat(r, Sl(r, [], n));
}
function Cl(e) {
	return e.parent && Object.getPrototypeOf(e.parent) ? e.frameElement : null;
}
var wl, Tl, El, Dl, Ol = o((() => {
	wl = /transform|translate|scale|rotate|perspective|filter/, Tl = /paint|layout|strict|content/, El = (e) => !!e && e !== "none";
}));
// node_modules/@floating-ui/dom/dist/floating-ui.dom.mjs
function kl(e) {
	let t = vl(e), n = parseFloat(t.width) || 0, r = parseFloat(t.height) || 0, i = ll(e), a = i ? e.offsetWidth : n, o = i ? e.offsetHeight : r, s = Mc(n) !== a || Mc(r) !== o;
	return s && (n = a, r = o), {
		width: n,
		height: r,
		$: s
	};
}
function Al(e) {
	return cl(e) ? e : e.contextElement;
}
function jl(e) {
	let t = Al(e);
	if (!ll(t)) return Pc(1);
	let n = t.getBoundingClientRect(), { width: r, height: i, $: a } = kl(t), o = (a ? Mc(n.width) : n.width) / r, s = (a ? Mc(n.height) : n.height) / i;
	return o && Number.isFinite(o) || (o = 1), s && Number.isFinite(s) || (s = 1), {
		x: o,
		y: s
	};
}
function Ml(e) {
	let t = al(e);
	return !gl() || !t.visualViewport ? eu : {
		x: t.visualViewport.offsetLeft,
		y: t.visualViewport.offsetTop
	};
}
function Nl(e, t, n) {
	return t === void 0 && (t = !1), !!n && t && n === al(e);
}
function Pl(e, t, n, r) {
	t === void 0 && (t = !1), n === void 0 && (n = !1);
	let i = e.getBoundingClientRect(), a = Al(e), o = Pc(1);
	t && (r ? cl(r) && (o = jl(r)) : o = jl(e));
	let s = Nl(a, n, r) ? Ml(a) : Pc(0), c = (i.left + s.x) / o.x, l = (i.top + s.y) / o.y, u = i.width / o.x, d = i.height / o.y;
	if (a && r) {
		let e = al(a), t = cl(r) ? al(r) : r, n = e, i = Cl(n);
		for (; i && t !== n;) {
			let e = jl(i), t = i.getBoundingClientRect(), r = vl(i), a = t.left + (i.clientLeft + parseFloat(r.paddingLeft)) * e.x, o = t.top + (i.clientTop + parseFloat(r.paddingTop)) * e.y;
			c *= e.x, l *= e.y, u *= e.x, d *= e.y, c += a, l += o, n = al(i), i = Cl(n);
		}
	}
	return Oc({
		width: u,
		height: d,
		x: c,
		y: l
	});
}
function Fl(e, t) {
	let n = yl(e).scrollLeft;
	return t ? t.left + n : Pl(ol(e)).left + n;
}
function Il(e, t) {
	let n = e.getBoundingClientRect();
	return {
		x: n.left + t.scrollLeft - Fl(e, n),
		y: n.top + t.scrollTop
	};
}
function Ll(e) {
	let { elements: t, rect: n, offsetParent: r, strategy: i } = e, a = i === "fixed", o = ol(r), s = t ? pl(t.floating) : !1;
	if (r === o || s && a) return n;
	let c = {
		scrollLeft: 0,
		scrollTop: 0
	}, l = Pc(1), u = Pc(0), d = ll(r);
	if ((d || !a) && ((il(r) !== "body" || dl(o)) && (c = yl(r)), d)) {
		let e = Pl(r);
		l = jl(r), u.x = e.x + r.clientLeft, u.y = e.y + r.clientTop;
	}
	let f = o && !d && !a ? Il(o, c) : Pc(0);
	return {
		width: n.width * l.x,
		height: n.height * l.y,
		x: n.x * l.x - c.scrollLeft * l.x + u.x + f.x,
		y: n.y * l.y - c.scrollTop * l.y + u.y + f.y
	};
}
function Rl(e) {
	return e.getClientRects ? Array.from(e.getClientRects()) : [];
}
function zl(e) {
	let t = yl(e), n = e.ownerDocument.body, r = jc(e.scrollWidth, e.clientWidth, n.scrollWidth, n.clientWidth), i = jc(e.scrollHeight, e.clientHeight, n.scrollHeight, n.clientHeight), a = -t.scrollLeft + Fl(e), o = -t.scrollTop;
	return vl(n).direction === "rtl" && (a += jc(e.clientWidth, n.clientWidth) - r), {
		width: r,
		height: i,
		x: a,
		y: o
	};
}
function Bl(e, t, n) {
	n === void 0 && (n = "viewport");
	let r = n === "layoutViewport", i = al(e), a = ol(e), o = i.visualViewport, s = a.clientWidth, c = a.clientHeight, l = 0, u = 0;
	if (o) {
		let e = !gl() || t === "fixed";
		r ? e || (l = -o.offsetLeft, u = -o.offsetTop) : (s = o.width, c = o.height, e && (l = o.offsetLeft, u = o.offsetTop));
	}
	if (Fl(a) <= 0) {
		let e = a.ownerDocument, t = e.body, n = getComputedStyle(t), r = e.compatMode === "CSS1Compat" && parseFloat(n.marginLeft) + parseFloat(n.marginRight) || 0, i = Math.abs(a.clientWidth - t.clientWidth - r), o = getComputedStyle(a).scrollbarGutter === "stable both-edges" ? i / 2 : i;
		o <= tu && (s -= o);
	}
	return {
		width: s,
		height: c,
		x: l,
		y: u
	};
}
function Vl(e, t) {
	let n = Pl(e, !0, t === "fixed"), r = n.top + e.clientTop, i = n.left + e.clientLeft, a = jl(e);
	return {
		width: e.clientWidth * a.x,
		height: e.clientHeight * a.y,
		x: i * a.x,
		y: r * a.y
	};
}
function Hl(e, t, n) {
	let r;
	if (t === "viewport" || t === "layoutViewport") r = Bl(e, n, t);
	else if (t === "document") r = zl(ol(e));
	else if (cl(t)) r = Vl(t, n);
	else {
		let n = Ml(e);
		r = {
			x: t.x - n.x,
			y: t.y - n.y,
			width: t.width,
			height: t.height
		};
	}
	return Oc(r);
}
function Ul(e, t) {
	let n = t.get(e);
	if (n) return n;
	let r = Sl(e, [], !1).filter((e) => cl(e) && il(e) !== "body"), i = null, a = vl(e).position === "fixed", o = a ? bl(e) : e;
	for (; cl(o) && !_l(o);) {
		let e = vl(o), t = ml(o), n = i ? i.position : a ? "fixed" : "";
		!t && (n === "fixed" || n === "absolute" && e.position === "static") ? r = r.filter((e) => e !== o) : i = e, o = bl(o);
	}
	return t.set(e, r), r;
}
function Wl(e) {
	let { element: t, boundary: n, rootBoundary: r, strategy: i } = e, a = [...n === "clippingAncestors" ? pl(t) ? [] : Ul(t, this._c) : [].concat(n), r], o = Hl(t, a[0], i), s = o.top, c = o.right, l = o.bottom, u = o.left;
	for (let e = 1; e < a.length; e++) {
		let n = Hl(t, a[e], i);
		s = jc(n.top, s), c = Ac(n.right, c), l = Ac(n.bottom, l), u = jc(n.left, u);
	}
	return {
		width: c - u,
		height: l - s,
		x: u,
		y: s
	};
}
function Gl(e) {
	let { width: t, height: n } = kl(e);
	return {
		width: t,
		height: n
	};
}
function Kl(e, t, n) {
	let r = ll(t), i = ol(t), a = n === "fixed", o = Pl(e, !0, a, t), s = {
		scrollLeft: 0,
		scrollTop: 0
	}, c = Pc(0);
	if ((r || !a) && ((il(t) !== "body" || dl(i)) && (s = yl(t)), r)) {
		let e = Pl(t, !0, a, t);
		c.x = e.x + t.clientLeft, c.y = e.y + t.clientTop;
	}
	!r && i && (c.x = Fl(i));
	let l = i && !r && !a ? Il(i, s) : Pc(0);
	return {
		x: o.left + s.scrollLeft - c.x - l.x,
		y: o.top + s.scrollTop - c.y - l.y,
		width: o.width,
		height: o.height
	};
}
function ql(e) {
	return vl(e).position === "static";
}
function Jl(e, t) {
	if (!ll(e) || vl(e).position === "fixed") return null;
	if (t) return t(e);
	let n = e.offsetParent;
	return ol(e) === n && (n = n.ownerDocument.body), n;
}
function Yl(e, t) {
	let n = al(e);
	if (pl(e)) return n;
	if (!ll(e)) {
		let t = bl(e);
		for (; t && !_l(t);) {
			if (cl(t) && !ql(t)) return t;
			t = bl(t);
		}
		return n;
	}
	let r = Jl(e, t);
	for (; r && fl(r) && ql(r);) r = Jl(r, t);
	return r && _l(r) && ql(r) && !ml(r) ? n : r || hl(e) || n;
}
function Xl(e) {
	return vl(e).direction === "rtl";
}
function Zl(e, t) {
	return e.x === t.x && e.y === t.y && e.width === t.width && e.height === t.height;
}
function Ql(e, t, n) {
	let r = null, i, a = ol(e);
	function o() {
		var e;
		clearTimeout(i), (e = r) == null || e.disconnect(), r = null;
	}
	function s(n, c) {
		n === void 0 && (n = !1), c === void 0 && (c = 1), o();
		let l = e.getBoundingClientRect(), { left: u, top: d, width: f, height: p } = l;
		if (n || t(), !f || !p) return;
		let m = Nc(d), h = Nc(a.clientWidth - (u + f)), g = Nc(a.clientHeight - (d + p)), _ = Nc(u), v = {
			rootMargin: -m + "px " + -h + "px " + -g + "px " + -_ + "px",
			threshold: jc(0, Ac(1, c)) || 1
		}, y = !0;
		function b(t) {
			let n = t[0].intersectionRatio;
			if (!Zl(l, e.getBoundingClientRect())) return s();
			if (n !== c) {
				if (!y) return s();
				n ? s(!1, n) : i = setTimeout(() => {
					s(!1, 1e-7);
				}, 1e3);
			}
			y = !1;
		}
		try {
			r = new IntersectionObserver(b, {
				...v,
				root: a.ownerDocument
			});
		} catch {
			r = new IntersectionObserver(b, v);
		}
		r.observe(e);
	}
	let c = al(e), l = () => s(n);
	return c.addEventListener("resize", l), s(!0), () => {
		c.removeEventListener("resize", l), o();
	};
}
function $l(e, t, n, r) {
	r === void 0 && (r = {});
	let { ancestorScroll: i = !0, ancestorResize: a = !0, elementResize: o = typeof ResizeObserver == "function", layoutShift: s = typeof IntersectionObserver == "function", animationFrame: c = !1 } = r, l = Al(e), u = i || a ? [...l ? Sl(l) : [], ...t ? Sl(t) : []] : [];
	u.forEach((e) => {
		i && e.addEventListener("scroll", n), a && e.addEventListener("resize", n);
	});
	let d = l && s ? Ql(l, n, a) : null, f = -1, p = null;
	o && (p = new ResizeObserver((e) => {
		let [r] = e;
		r && r.target === l && p && t && (p.unobserve(t), cancelAnimationFrame(f), f = requestAnimationFrame(() => {
			var e;
			(e = p) == null || e.observe(t);
		})), n();
	}), l && !c && p.observe(l), t && p.observe(t));
	let m, h = c ? Pl(e) : null;
	c && g();
	function g() {
		let t = Pl(e);
		h && !Zl(h, t) && n(), h = t, m = requestAnimationFrame(g);
	}
	return n(), () => {
		var e;
		u.forEach((e) => {
			i && e.removeEventListener("scroll", n), a && e.removeEventListener("resize", n);
		}), d?.(), (e = p) == null || e.disconnect(), p = null, c && cancelAnimationFrame(m);
	};
}
var eu, tu, nu, ru, iu, au, ou, su, cu, lu, uu, du, fu = o((() => {
	nl(), Bc(), Ol(), eu = /*#__PURE__*/ Pc(0), tu = 25, nu = async function(e) {
		let t = this.getOffsetParent || Yl, n = this.getDimensions, r = await n(e.floating);
		return {
			reference: Kl(e.reference, await t(e.floating), e.strategy),
			floating: {
				x: 0,
				y: 0,
				width: r.width,
				height: r.height
			}
		};
	}, ru = {
		convertOffsetParentRelativeRectToViewportRelativeRect: Ll,
		getDocumentElement: ol,
		getClippingRect: Wl,
		getOffsetParent: Yl,
		getElementRects: nu,
		getClientRects: Rl,
		getDimensions: Gl,
		getScale: jl,
		isElement: cl,
		isRTL: Xl
	}, iu = Qc, au = $c, ou = Yc, su = tl, cu = Xc, lu = Jc, uu = el, du = (e, t, n) => {
		let r = /* @__PURE__ */ new Map(), i = n ?? {}, a = {
			...ru,
			...i.platform,
			_c: r
		};
		return qc(e, t, {
			...i,
			platform: a
		});
	};
}));
// node_modules/@floating-ui/react-dom/dist/floating-ui.react-dom.mjs
function pu(e, t) {
	if (e === t) return !0;
	if (typeof e != typeof t) return !1;
	if (typeof e == "function" && e.toString() === t.toString()) return !0;
	let n, r, i;
	if (e && t && typeof e == "object") {
		if (Array.isArray(e)) {
			if (n = e.length, n !== t.length) return !1;
			for (r = n; r-- !== 0;) if (!pu(e[r], t[r])) return !1;
			return !0;
		}
		if (i = Object.keys(e), n = i.length, n !== Object.keys(t).length) return !1;
		for (r = n; r-- !== 0;) if (!{}.hasOwnProperty.call(t, i[r])) return !1;
		for (r = n; r-- !== 0;) {
			let n = i[r];
			if (!(n === "_owner" && e.$$typeof) && !pu(e[n], t[n])) return !1;
		}
		return !0;
	}
	return e !== e && t !== t;
}
function mu(e) {
	return typeof window > "u" ? 1 : (e.ownerDocument.defaultView || window).devicePixelRatio || 1;
}
function hu(e, t) {
	let n = mu(e);
	return Math.round(t * n) / n;
}
function gu(e) {
	let t = vu.useRef(e);
	return xu(() => {
		t.current = e;
	}), t;
}
function _u(e) {
	e === void 0 && (e = {});
	let { placement: t = "bottom", strategy: n = "absolute", middleware: r = [], platform: i, elements: { reference: a, floating: o } = {}, transform: s = !0, whileElementsMounted: c, open: l } = e, [u, d] = vu.useState({
		x: 0,
		y: 0,
		strategy: n,
		placement: t,
		middlewareData: {},
		isPositioned: !1
	}), [f, p] = vu.useState(r);
	pu(f, r) || p(r);
	let [m, h] = vu.useState(null), [g, _] = vu.useState(null), v = vu.useCallback((e) => {
		e !== S.current && (S.current = e, h(e));
	}, []), y = vu.useCallback((e) => {
		e !== C.current && (C.current = e, _(e));
	}, []), b = a || m, x = o || g, S = vu.useRef(null), C = vu.useRef(null), w = vu.useRef(u), T = c != null, E = gu(c), D = gu(i), ee = gu(l), O = vu.useCallback(() => {
		if (!S.current || !C.current) return;
		let e = {
			placement: t,
			strategy: n,
			middleware: f
		};
		D.current && (e.platform = D.current), du(S.current, C.current, e).then((e) => {
			let t = {
				...e,
				isPositioned: ee.current !== !1
			};
			te.current && !pu(w.current, t) && (w.current = t, bu.flushSync(() => {
				d(t);
			}));
		});
	}, [
		f,
		t,
		n,
		D,
		ee
	]);
	xu(() => {
		l === !1 && w.current.isPositioned && (w.current.isPositioned = !1, d((e) => ({
			...e,
			isPositioned: !1
		})));
	}, [l]);
	let te = vu.useRef(!1);
	xu(() => (te.current = !0, () => {
		te.current = !1;
	}), []), xu(() => {
		if (b && (S.current = b), x && (C.current = x), b && x) {
			if (E.current) return E.current(b, x, O);
			O();
		}
	}, [
		b,
		x,
		O,
		E,
		T
	]);
	let ne = vu.useMemo(() => ({
		reference: S,
		floating: C,
		setReference: v,
		setFloating: y
	}), [v, y]), re = vu.useMemo(() => ({
		reference: b,
		floating: x
	}), [b, x]), ie = vu.useMemo(() => {
		let e = {
			position: n,
			left: 0,
			top: 0
		};
		if (!re.floating) return e;
		let t = hu(re.floating, u.x), r = hu(re.floating, u.y);
		return s ? {
			...e,
			transform: "translate(" + t + "px, " + r + "px)",
			...mu(re.floating) >= 1.5 && { willChange: "transform" }
		} : {
			position: n,
			left: t,
			top: r
		};
	}, [
		n,
		s,
		re.floating,
		u.x,
		u.y
	]);
	return vu.useMemo(() => ({
		...u,
		update: O,
		refs: ne,
		elements: re,
		floatingStyles: ie
	}), [
		u,
		O,
		ne,
		re,
		ie
	]);
}
var vu, yu, bu, xu, Su, Cu, wu, Tu, Eu, Du, Ou, ku, Au = o((() => {
	fu(), vu = /* @__PURE__ */ u(m(), 1), yu = /* @__PURE__ */ u(m(), 1), bu = /* @__PURE__ */ u(g(), 1), xu = typeof document < "u" ? yu.useLayoutEffect : function() {}, Su = (e) => {
		function t(e) {
			return {}.hasOwnProperty.call(e, "current");
		}
		return {
			name: "arrow",
			options: e,
			fn(n) {
				let { element: r, padding: i } = typeof e == "function" ? e(n) : e;
				return r && t(r) ? r.current == null ? {} : lu({
					element: r.current,
					padding: i
				}).fn(n) : r ? lu({
					element: r,
					padding: i
				}).fn(n) : {};
			}
		};
	}, Cu = (e, t) => {
		let n = iu(e);
		return {
			name: n.name,
			fn: n.fn,
			options: [e, t]
		};
	}, wu = (e, t) => {
		let n = au(e);
		return {
			name: n.name,
			fn: n.fn,
			options: [e, t]
		};
	}, Tu = (e, t) => ({
		fn: uu(e).fn,
		options: [e, t]
	}), Eu = (e, t) => {
		let n = ou(e);
		return {
			name: n.name,
			fn: n.fn,
			options: [e, t]
		};
	}, Du = (e, t) => {
		let n = su(e);
		return {
			name: n.name,
			fn: n.fn,
			options: [e, t]
		};
	}, Ou = (e, t) => {
		let n = cu(e);
		return {
			name: n.name,
			fn: n.fn,
			options: [e, t]
		};
	}, ku = (e, t) => {
		let n = Su(e);
		return {
			name: n.name,
			fn: n.fn,
			options: [e, t]
		};
	};
}));
// node_modules/@radix-ui/react-popper/dist/index.mjs
function ju(e) {
	return e !== null;
}
function Mu(e) {
	let [t, n = "center"] = e.split("-");
	return [t, n];
}
var Nu, Pu, Fu, Iu, Lu, Ru, zu, Bu, Vu, Hu, Uu, Wu, Gu, Ku, qu, Ju, Yu, Xu, Zu, Qu = o((() => {
	Nu = /* @__PURE__ */ u(m(), 1), Au(), _n(), ar(), Wn(), ji(), cr(), dc(), Pu = A(), Fu = Object.defineProperty, Iu = (e, t) => Fu(e, "name", {
		value: t,
		configurable: !0
	}), Lu = {
		Partial: "partial",
		Always: "always"
	}, Ru = {
		Optimized: "optimized",
		Always: "always"
	}, zu = "Popper", [Bu, Vu] = /* @__PURE__ */ $n(zu), [Hu, Uu] = Bu(zu), Wu = /* @__PURE__ */ Iu((e) => {
		let { __scopePopper: t, children: n } = e, [r, i] = Nu.useState(null), [a, o] = Nu.useState(void 0);
		return /* @__PURE__ */ (0, Pu.jsx)(Hu, {
			scope: t,
			anchor: r,
			onAnchorChange: i,
			placementState: a,
			setPlacementState: o,
			children: n
		});
	}, "Popper"), Gu = "PopperAnchor", Ku = /* @__PURE__ */ Nu.forwardRef(/* @__PURE__ */ Iu(function(e, t) {
		let { __scopePopper: n, virtualRef: r, ...i } = e, a = Uu(Gu, n), o = Nu.useRef(null), s = a.onAnchorChange, c = pn(t, Nu.useCallback((e) => {
			o.current = e, e && s(e);
		}, [s])), l = Nu.useRef(null);
		Nu.useEffect(() => {
			if (!r) return;
			let e = l.current;
			l.current = r.current, e !== l.current && s(l.current);
		});
		let u = a.placementState && Mu(a.placementState), d = u?.[0], f = u?.[1];
		return r ? null : /* @__PURE__ */ (0, Pu.jsx)(Un.div, {
			"data-radix-popper-side": d,
			"data-radix-popper-align": f,
			...i,
			ref: c
		});
	}, "PopperAnchor")), qu = "PopperContent", [Ju, Yu] = Bu(qu), Xu = /* @__PURE__ */ Nu.forwardRef(/* @__PURE__ */ Iu(function(e, t) {
		let { __scopePopper: n, side: r = "bottom", sideOffset: i = 0, align: a = "center", alignOffset: o = 0, arrowPadding: s = 0, avoidCollisions: c = !0, collisionBoundary: l = [], collisionPadding: u = 0, sticky: d = Lu.Partial, hideWhenDetached: f = !1, updatePositionStrategy: p = Ru.Optimized, onPlaced: m, ...h } = e, g = Uu(qu, n), [_, v] = Nu.useState(null), y = pn(t, v), [b, x] = Nu.useState(null), S = sc(b), C = S?.width ?? 0, w = S?.height ?? 0, T = r + (a === "center" ? "" : "-" + a), E = typeof u == "number" ? u : {
			top: 0,
			right: 0,
			bottom: 0,
			left: 0,
			...u
		}, D = Array.isArray(l) ? l : [l], ee = D.length > 0, O = {
			padding: E,
			boundary: D.filter(ju),
			altBoundary: ee
		}, { refs: te, floatingStyles: ne, placement: re, isPositioned: ie, middlewareData: ae } = _u({
			strategy: "fixed",
			placement: T,
			whileElementsMounted: /* @__PURE__ */ Iu((...e) => $l(...e, { animationFrame: p === Ru.Always }), "whileElementsMounted"),
			elements: { reference: g.anchor },
			middleware: [
				Cu({
					mainAxis: i + w,
					alignmentAxis: o
				}),
				c && wu({
					mainAxis: !0,
					crossAxis: !1,
					...d === Lu.Partial ? { limiter: Tu() } : {},
					...O
				}),
				c && Eu({ ...O }),
				Du({
					...O,
					apply: /* @__PURE__ */ Iu(({ elements: e, rects: t, availableWidth: n, availableHeight: r }) => {
						let { width: i, height: a } = t.reference, o = e.floating.style;
						o.setProperty("--radix-popper-available-width", `${n}px`), o.setProperty("--radix-popper-available-height", `${r}px`), o.setProperty("--radix-popper-anchor-width", `${i}px`), o.setProperty("--radix-popper-anchor-height", `${a}px`);
					}, "apply")
				}),
				b && ku({
					element: b,
					padding: s
				}),
				Zu({
					arrowWidth: C,
					arrowHeight: w
				}),
				f && Ou(ee ? {
					strategy: "referenceHidden",
					...O
				} : {
					strategy: "referenceHidden",
					padding: O.padding,
					altBoundary: O.altBoundary
				})
			]
		}), oe = g.setPlacementState;
		sr(() => (oe(re), () => {
			oe(void 0);
		}), [re, oe]);
		let [se, ce] = Mu(re), le = Ei(m);
		sr(() => {
			ie && le?.();
		}, [ie, le]);
		let ue = ae.arrow?.x, de = ae.arrow?.y, fe = ae.arrow?.centerOffset !== 0, [pe, me] = Nu.useState();
		return sr(() => {
			_ && me(window.getComputedStyle(_).zIndex);
		}, [_]), /* @__PURE__ */ (0, Pu.jsx)("div", {
			ref: te.setFloating,
			"data-radix-popper-content-wrapper": "",
			style: {
				...ne,
				transform: ie ? ne.transform : "translate(0, -200%)",
				minWidth: "max-content",
				zIndex: pe,
				"--radix-popper-transform-origin": [ae.transformOrigin?.x, ae.transformOrigin?.y].join(" "),
				...ae.hide?.referenceHidden && {
					visibility: "hidden",
					pointerEvents: "none"
				}
			},
			dir: e.dir,
			children: /* @__PURE__ */ (0, Pu.jsx)(Ju, {
				scope: n,
				placedSide: se,
				placedAlign: ce,
				onArrowChange: x,
				arrowX: ue,
				arrowY: de,
				shouldHideArrow: fe,
				children: /* @__PURE__ */ (0, Pu.jsx)(Un.div, {
					"data-side": se,
					"data-align": ce,
					...h,
					ref: y,
					style: {
						...h.style,
						animation: ie ? h.style?.animation : "none"
					}
				})
			})
		});
	}, "PopperContent")), Iu(ju, "isNotNull"), Zu = /* @__PURE__ */ Iu((e) => ({
		name: "transformOrigin",
		options: e,
		fn(t) {
			let { placement: n, rects: r, middlewareData: i } = t, a = i.arrow?.centerOffset !== 0, o = a ? 0 : e.arrowWidth, s = a ? 0 : e.arrowHeight, [c, l] = Mu(n), u = {
				start: "0%",
				center: "50%",
				end: "100%"
			}[l], d = (i.arrow?.x ?? 0) + o / 2, f = (i.arrow?.y ?? 0) + s / 2, p = "", m = "";
			return c === "bottom" ? (p = a ? u : `${d}px`, m = `${-s}px`) : c === "top" ? (p = a ? u : `${d}px`, m = `${r.floating.height + s}px`) : c === "right" ? (p = `${-s}px`, m = a ? u : `${f}px`) : c === "left" && (p = `${r.floating.width + s}px`, m = a ? u : `${f}px`), { data: {
				x: p,
				y: m
			} };
		}
	}), "transformOrigin"), Iu(Mu, "getSideAndAlignFromPlacement");
}));
// node_modules/@radix-ui/react-use-is-hydrated/dist/index.mjs
function $u() {
	let [e, t] = rd.useState(od);
	return rd.useEffect(() => {
		od || (od = !0, t(!0));
	}, []), e;
}
function ed() {
	return () => {};
}
function td() {
	return sd(ed, () => !0, () => !1);
}
var nd, rd, id, ad, od, sd, cd, ld = o((() => {
	nd = /* @__PURE__ */ u(m(), 1), rd = /* @__PURE__ */ u(m(), 1), id = Object.defineProperty, ad = (e, t) => id(e, "name", {
		value: t,
		configurable: !0
	}), od = !1, ad($u, "useIsHydrated"), sd = nd.useSyncExternalStore, ad(ed, "subscribe"), ad(td, "useIsHydratedModern"), cd = typeof sd == "function" ? td : $u;
}));
// node_modules/@radix-ui/react-roving-focus/dist/index.mjs
function ud(e, t) {
	return t === wd.RTL ? e === "ArrowLeft" ? "ArrowRight" : e === "ArrowRight" ? "ArrowLeft" : e : e;
}
function dd(e, t, n) {
	let r = ud(e.key, n);
	if (!(t === Cd.Vertical && ["ArrowLeft", "ArrowRight"].includes(r)) && !(t === Cd.Horizontal && ["ArrowUp", "ArrowDown"].includes(r))) return jd[r];
}
function I(e, t = !1) {
	let n = document.activeElement;
	for (let r of e) if (r === n || (r.focus({ preventScroll: t }), document.activeElement !== n)) return;
}
function L(e, t) {
	return e.map((n, r) => e[(t + r) % e.length]);
}
var R, fd, pd, md, hd, gd, _d, vd, yd, bd, xd, Sd, Cd, wd, Td, Ed, Dd, Od, kd, Ad, jd, Md = o((() => {
	R = /* @__PURE__ */ u(m(), 1), Pr(), Er(), _n(), ar(), vi(), Wn(), ji(), $r(), Ti(), cr(), ld(), fd = A(), pd = Object.defineProperty, md = (e, t) => pd(e, "name", {
		value: t,
		configurable: !0
	}), hd = "rovingFocusGroup.onEntryFocus", gd = {
		bubbles: !1,
		cancelable: !0
	}, _d = "RovingFocusGroup", [vd, yd, bd] = /* @__PURE__ */ lr(_d), [xd, Sd] = /* @__PURE__ */ $n(_d, [bd]), Cd = {
		Vertical: "vertical",
		Horizontal: "horizontal"
	}, wd = {
		LTR: "ltr",
		RTL: "rtl"
	}, [Td, Ed] = xd(_d), Dd = /* @__PURE__ */ R.forwardRef(/* @__PURE__ */ md(function(e, t) {
		return /* @__PURE__ */ (0, fd.jsx)(vd.Provider, {
			scope: e.__scopeRovingFocusGroup,
			children: /* @__PURE__ */ (0, fd.jsx)(vd.Slot, {
				scope: e.__scopeRovingFocusGroup,
				children: /* @__PURE__ */ (0, fd.jsx)(Od, {
					...e,
					ref: t
				})
			})
		});
	}, "RovingFocusGroup")), Od = /* @__PURE__ */ R.forwardRef(/* @__PURE__ */ md(function(e, t) {
		let { __scopeRovingFocusGroup: n, orientation: r, loop: i = !1, dir: a, currentTabStopId: o, defaultCurrentTabStopId: s, onCurrentTabStopIdChange: c, onEntryFocus: l, preventScrollOnEntryFocus: u = !1, ...d } = e, f = R.useRef(null), p = pn(t, f), m = yi(a), [h, g] = Ur({
			prop: o,
			defaultProp: s ?? null,
			onChange: c,
			caller: _d
		}), [_, v] = R.useState(!1), y = Ei(l), b = yd(n), x = R.useRef(!1), [S, C] = R.useState(0);
		return R.useEffect(() => {
			let e = f.current;
			if (e) return e.addEventListener(hd, y), () => e.removeEventListener(hd, y);
		}, [y]), /* @__PURE__ */ (0, fd.jsx)(Td, {
			scope: n,
			orientation: r,
			dir: m,
			loop: i,
			currentTabStopId: h,
			onItemFocus: R.useCallback((e) => g(e), [g]),
			onItemShiftTab: R.useCallback(() => v(!0), []),
			onFocusableItemAdd: R.useCallback(() => C((e) => e + 1), []),
			onFocusableItemRemove: R.useCallback(() => C((e) => e - 1), []),
			children: /* @__PURE__ */ (0, fd.jsx)(Un.div, {
				tabIndex: _ || S === 0 ? -1 : 0,
				"data-orientation": r,
				...d,
				ref: p,
				style: {
					outline: "none",
					...e.style
				},
				onMouseDown: N(e.onMouseDown, () => {
					x.current = !0;
				}),
				onFocus: N(e.onFocus, (e) => {
					let t = !x.current;
					if (e.target === e.currentTarget && t && !_) {
						let t = new CustomEvent(hd, gd);
						if (e.currentTarget.dispatchEvent(t), !t.defaultPrevented) {
							let e = b().filter((e) => e.focusable);
							I([
								e.find((e) => e.active),
								e.find((e) => e.id === h),
								...e
							].filter(Boolean).map((e) => e.ref.current), u);
						}
					}
					x.current = !1;
				}),
				onBlur: N(e.onBlur, () => v(!1))
			})
		});
	}, "RovingFocusGroupImpl")), kd = "RovingFocusGroupItem", Ad = /* @__PURE__ */ R.forwardRef(/* @__PURE__ */ md(function(e, t) {
		let { __scopeRovingFocusGroup: n, focusable: r = !0, active: i = !1, tabStopId: a, children: o, ...s } = e, c = fi(), l = a || c, u = Ed(kd, n), d = u.currentTabStopId === l, f = yd(n), { onFocusableItemAdd: p, onFocusableItemRemove: m, currentTabStopId: h } = u, g = cd();
		return sr(() => {
			if (g && r) return p(), () => m();
		}, [
			g,
			r,
			p,
			m
		]), R.useEffect(() => {
			if (!g && r) return p(), () => m();
		}, [
			g,
			r,
			p,
			m
		]), /* @__PURE__ */ (0, fd.jsx)(vd.ItemSlot, {
			scope: n,
			id: l,
			focusable: r,
			active: i,
			children: /* @__PURE__ */ (0, fd.jsx)(Un.span, {
				tabIndex: d ? 0 : -1,
				"data-orientation": u.orientation,
				...s,
				ref: t,
				onMouseDown: N(e.onMouseDown, (e) => {
					r ? u.onItemFocus(l) : e.preventDefault();
				}),
				onFocus: N(e.onFocus, () => u.onItemFocus(l)),
				onKeyDown: N(e.onKeyDown, (e) => {
					if (e.key === "Tab" && e.shiftKey) {
						u.onItemShiftTab();
						return;
					}
					if (e.target !== e.currentTarget) return;
					let t = dd(e, u.orientation, u.dir);
					if (t !== void 0) {
						if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
						e.preventDefault();
						let n = f().filter((e) => e.focusable).map((e) => e.ref.current);
						if (t === "last") n.reverse();
						else if (t === "prev" || t === "next") {
							t === "prev" && n.reverse();
							let r = n.indexOf(e.currentTarget);
							n = u.loop ? L(n, r + 1) : n.slice(r + 1);
						}
						setTimeout(() => I(n));
					}
				}),
				children: typeof o == "function" ? o({
					isCurrentTabStop: d,
					hasTabStop: h != null
				}) : o
			})
		});
	}, "RovingFocusGroupItem")), jd = {
		ArrowLeft: "prev",
		ArrowUp: "prev",
		ArrowRight: "next",
		ArrowDown: "next",
		PageUp: "first",
		Home: "first",
		PageDown: "last",
		End: "last"
	}, md(ud, "getDirectionAwareKey"), md(dd, "getFocusIntent"), md(I, "focusFirst"), md(L, "wrapArray");
}));
// node_modules/@radix-ui/number/dist/index.mjs
function Nd(e, [t, n]) {
	return Math.min(n, Math.max(t, e));
}
var Pd, Fd, Id = o((() => {
	Pd = Object.defineProperty, Fd = (e, t) => Pd(e, "name", {
		value: t,
		configurable: !0
	}), Fd(Nd, "clamp");
}));
// node_modules/@radix-ui/react-radio-group/dist/index.mjs
function Ld(e) {
	let { __scopeRadio: t, checked: n = !1, children: r, disabled: i, form: a, name: o, onCheck: s, required: c, value: l = "on", internal_do_not_use_render: u } = e, [d, f] = Hd.useState(null), [p, m] = Hd.useState(null), [h, g] = Hd.useState(null), _ = {
		checked: n,
		disabled: i,
		required: c,
		name: o,
		form: a,
		value: l,
		control: d,
		setControl: f,
		userClick: h,
		onUserClick: g,
		isFormControl: !d || !!a || !!d.closest("form"),
		bubbleInput: p,
		setBubbleInput: m,
		onCheck: /* @__PURE__ */ Gd(() => s?.(), "onCheck")
	};
	return /* @__PURE__ */ (0, Ud.jsx)(Yd, {
		scope: t,
		..._,
		children: Rd(u) ? u(_) : r
	});
}
function Rd(e) {
	return typeof e == "function";
}
function zd(e) {
	return e ? "checked" : "unchecked";
}
function Bd(e) {
	let { __scopeRadioGroup: t, value: n, disabled: r, children: i, internal_do_not_use_render: a } = e, o = df(pf, t), s = lf(t), c = o.disabled || r;
	return /* @__PURE__ */ (0, Ud.jsx)(Ld, {
		...s,
		checked: o.value === n,
		disabled: c,
		required: o.required,
		name: o.name,
		form: o.form,
		value: n,
		onCheck: () => o.onValueChange(n),
		internal_do_not_use_render: a,
		children: i
	});
}
var Vd, Hd, Ud, Wd, Gd, Kd, qd, Jd, Yd, Xd, Zd, Qd, $d, ef, tf, nf, rf, af, of, sf, cf, lf, uf, df, ff, pf, mf, hf, gf, _f, vf, yf = o((() => {
	Vd = /* @__PURE__ */ u(m(), 1), Pr(), _n(), ar(), Wn(), Md(), $r(), Ti(), Hd = /* @__PURE__ */ u(m(), 1), dc(), di(), Ud = A(), Wd = Object.defineProperty, Gd = (e, t) => Wd(e, "name", {
		value: t,
		configurable: !0
	}), Kd = "Radio", [qd, Jd] = /* @__PURE__ */ $n(Kd), [Yd, Xd] = qd(Kd), Gd(Ld, "RadioProvider"), Zd = "RadioTrigger", Qd = /* @__PURE__ */ Hd.forwardRef(/* @__PURE__ */ Gd(function({ __scopeRadio: e, onClick: t, ...n }, r) {
		let { checked: i, disabled: a, value: o, setControl: s, onCheck: c, onUserClick: l, isFormControl: u, bubbleInput: d } = Xd(Zd, e), f = pn(r, s);
		return /* @__PURE__ */ (0, Ud.jsx)(Un.button, {
			type: "button",
			role: "radio",
			"aria-checked": i,
			"data-state": zd(i),
			"data-disabled": a ? "" : void 0,
			disabled: a,
			value: o,
			...n,
			ref: f,
			onClick: N(t, (e) => {
				let t = e.isPropagationStopped();
				i || (l({ hasConsumerStoppedPropagation: t }), c()), d && u && (t || e.stopPropagation());
			})
		});
	}, "RadioTrigger")), $d = "RadioIndicator", ef = /* @__PURE__ */ Hd.forwardRef(/* @__PURE__ */ Gd(function(e, t) {
		let { __scopeRadio: n, forceMount: r, ...i } = e, a = Xd($d, n);
		return /* @__PURE__ */ (0, Ud.jsx)(ui, {
			present: r || a.checked,
			children: /* @__PURE__ */ (0, Ud.jsx)(Un.span, {
				"data-state": zd(a.checked),
				"data-disabled": a.disabled ? "" : void 0,
				...i,
				ref: t
			})
		});
	}, "RadioIndicator")), tf = "RadioBubbleInput", nf = /* @__PURE__ */ Hd.forwardRef(/* @__PURE__ */ Gd(function({ __scopeRadio: e, onClick: t, ...n }, r) {
		let { control: i, checked: a, required: o, disabled: s, name: c, value: l, form: u, bubbleInput: d, setBubbleInput: f, userClick: p } = Xd(tf, e), m = pn(r, f), h = sc(i), g = Hd.useRef(!1), _ = Hd.useRef(a), v = Hd.useRef(p), y = Hd.useRef(null);
		Hd.useEffect(() => {
			let e = d;
			if (!e) return;
			let t = window.HTMLInputElement.prototype, n = Object.getOwnPropertyDescriptor(t, "checked").set;
			if (!n) return;
			let r = _.current !== a;
			_.current = a;
			let i = p !== null && p !== v.current;
			if (v.current = p, i) y.current = r ? null : p, r && n.call(e, a), e.dispatchEvent(new Event("click", { bubbles: !p.hasConsumerStoppedPropagation }));
			else if (r) {
				let t = y.current;
				y.current = null;
				let r = a && t !== null;
				g.current = !0, n.call(e, a), e.dispatchEvent(new Event("click", { bubbles: !(r && t.hasConsumerStoppedPropagation) })), g.current = !1;
			}
		}, [
			d,
			a,
			p
		]);
		let b = Hd.useRef(a);
		return /* @__PURE__ */ (0, Ud.jsx)(Un.input, {
			type: "radio",
			"aria-hidden": !0,
			defaultChecked: b.current,
			required: o,
			disabled: s,
			name: c,
			value: l,
			form: u,
			...n,
			tabIndex: -1,
			ref: m,
			onClick: N(t, (e) => {
				g.current && e.stopPropagation();
			}),
			style: {
				...n.style,
				...h,
				position: "absolute",
				pointerEvents: "none",
				opacity: 0,
				margin: 0,
				transform: "translateX(-100%)"
			}
		});
	}, "RadioBubbleInput")), Gd(Rd, "isFunction"), Gd(zd, "getState"), rf = [
		"ArrowUp",
		"ArrowDown",
		"ArrowLeft",
		"ArrowRight"
	], af = "RadioGroup", [of, sf] = /* @__PURE__ */ $n(af, [Sd, Jd]), cf = Sd(), lf = Jd(), [uf, df] = of(af), ff = /* @__PURE__ */ Vd.forwardRef(/* @__PURE__ */ Gd(function(e, t) {
		let { __scopeRadioGroup: n, name: r, form: i, defaultValue: a, value: o, required: s = !1, disabled: c = !1, orientation: l, dir: u, loop: d = !0, onValueChange: f, ...p } = e, m = cf(n), h = yi(u), [g, _] = Ur({
			prop: o,
			defaultProp: a ?? null,
			onChange: f,
			caller: af
		}), [v, y] = Vd.useState(null), b = pn(t, y), x = Vd.useRef(g);
		return Vd.useEffect(() => {
			let e = i ? v?.ownerDocument.getElementById(i) : v?.closest("form");
			if (e instanceof HTMLFormElement) {
				let t = /* @__PURE__ */ Gd(() => _(x.current), "reset");
				return e.addEventListener("reset", t), () => e.removeEventListener("reset", t);
			}
		}, [
			v,
			i,
			_
		]), /* @__PURE__ */ (0, Ud.jsx)(uf, {
			scope: n,
			name: r,
			form: i,
			required: s,
			disabled: c,
			value: g,
			onValueChange: _,
			children: /* @__PURE__ */ (0, Ud.jsx)(Dd, {
				asChild: !0,
				...m,
				orientation: l,
				dir: h,
				loop: d,
				children: /* @__PURE__ */ (0, Ud.jsx)(Un.div, {
					role: "radiogroup",
					"aria-required": s,
					"aria-orientation": l,
					"data-disabled": c ? "" : void 0,
					dir: h,
					...p,
					ref: b
				})
			})
		});
	}, "RadioGroup")), pf = "RadioGroupItemProvider", mf = "RadioGroupItemTrigger", Gd(Bd, "RadioGroupItemProvider"), hf = /* @__PURE__ */ Vd.forwardRef(/* @__PURE__ */ Gd(function(e, t) {
		let { __scopeRadioGroup: n, ...r } = e, i = cf(n), a = lf(n), { checked: o, disabled: s } = Xd(mf, a.__scopeRadio), c = Vd.useRef(null), l = pn(t, c), u = Vd.useRef(!1);
		return Vd.useEffect(() => {
			let e = /* @__PURE__ */ Gd((e) => {
				rf.includes(e.key) && (u.current = !0);
			}, "handleKeyDown"), t = /* @__PURE__ */ Gd(() => u.current = !1, "handleKeyUp");
			return document.addEventListener("keydown", e), document.addEventListener("keyup", t), () => {
				document.removeEventListener("keydown", e), document.removeEventListener("keyup", t);
			};
		}, []), /* @__PURE__ */ (0, Ud.jsx)(Ad, {
			asChild: !0,
			...i,
			focusable: !s,
			active: o,
			children: /* @__PURE__ */ (0, Ud.jsx)(Qd, {
				...a,
				...r,
				ref: l,
				onKeyDown: N(r.onKeyDown, (e) => {
					e.key === "Enter" && e.preventDefault();
				}),
				onFocus: N(r.onFocus, () => {
					u.current && c.current?.click();
				})
			})
		});
	}, "RadioGroupItemTrigger")), gf = /* @__PURE__ */ Vd.forwardRef(/* @__PURE__ */ Gd(function(e, t) {
		let { __scopeRadioGroup: n, value: r, disabled: i, ...a } = e;
		return /* @__PURE__ */ (0, Ud.jsx)(Bd, {
			__scopeRadioGroup: n,
			value: r,
			disabled: i,
			internal_do_not_use_render: ({ isFormControl: e }) => /* @__PURE__ */ (0, Ud.jsxs)(Ud.Fragment, { children: [/* @__PURE__ */ (0, Ud.jsx)(hf, {
				...a,
				ref: t,
				__scopeRadioGroup: n
			}), e && /* @__PURE__ */ (0, Ud.jsx)(_f, { __scopeRadioGroup: n })] })
		});
	}, "RadioGroupItem")), _f = /* @__PURE__ */ Vd.forwardRef(/* @__PURE__ */ Gd(function(e, t) {
		let { __scopeRadioGroup: n, ...r } = e, i = lf(n);
		return /* @__PURE__ */ (0, Ud.jsx)(nf, {
			...i,
			...r,
			ref: t
		});
	}, "RadioGroupItemBubbleInput")), vf = /* @__PURE__ */ Vd.forwardRef(/* @__PURE__ */ Gd(function(e, t) {
		let { __scopeRadioGroup: n, ...r } = e, i = lf(n);
		return /* @__PURE__ */ (0, Ud.jsx)(ef, {
			...i,
			...r,
			ref: t
		});
	}, "RadioGroupIndicator"));
}));
// node_modules/@radix-ui/react-select/dist/index.mjs
function bf(e) {
	let { __scopeSelect: t, children: n, open: r, defaultOpen: i, onOpenChange: a, value: o, defaultValue: s, onValueChange: c, dir: l, name: u, autoComplete: d, disabled: f, required: p, form: m, internal_do_not_use_render: h } = e, g = zf(t), [_, v] = z.useState(null), [y, b] = z.useState(null), [x, S] = z.useState(!1), C = yi(l), [w, T] = Ur({
		prop: r,
		defaultProp: i ?? !1,
		onChange: a,
		caller: Nf
	}), [E, D] = Ur({
		prop: o,
		defaultProp: s,
		onChange: c,
		caller: Nf
	}), ee = z.useRef(null), O = z.useRef(!1), [te, ne] = z.useState(null), re = /* @__PURE__ */ Of((e) => {
		ne({
			value: e,
			hasConsumerStoppedPropagation: O.current
		}), D(e);
	}, "handleUserSelect"), ie = z.useRef(E);
	z.useEffect(() => {
		let e = m ? _?.ownerDocument.getElementById(m) : _?.form;
		if (e instanceof HTMLFormElement) {
			let t = /* @__PURE__ */ Of(() => D(ie.current), "reset");
			return e.addEventListener("reset", t), () => e.removeEventListener("reset", t);
		}
	}, [
		m,
		_,
		D
	]);
	let ae = !_ || !!m || !!_.closest("form"), [oe, se] = z.useState(/* @__PURE__ */ new Set()), ce = fi(), le = Array.from(oe).map((e) => e.props.value).join(";"), ue = z.useCallback((e) => {
		se((t) => new Set(t).add(e));
	}, []), de = z.useCallback((e) => {
		se((t) => {
			let n = new Set(t);
			return n.delete(e), n;
		});
	}, []), fe = {
		required: p,
		trigger: _,
		onTriggerChange: v,
		valueNode: y,
		onValueNodeChange: b,
		valueNodeHasChildren: x,
		onValueNodeHasChildrenChange: S,
		contentId: ce,
		value: E,
		onValueChange: D,
		hasConsumerStoppedPropagationRef: O,
		userSelection: te,
		onUserSelect: re,
		open: w,
		onOpenChange: T,
		dir: C,
		triggerPointerDownPosRef: ee,
		disabled: f,
		name: u,
		autoComplete: d,
		form: m,
		nativeOptions: oe,
		nativeSelectKey: le,
		isFormControl: ae
	};
	return /* @__PURE__ */ (0, B.jsx)(Wu, {
		...g,
		children: /* @__PURE__ */ (0, B.jsx)(Bf, {
			scope: t,
			...fe,
			children: /* @__PURE__ */ (0, B.jsx)(Pf.Provider, {
				scope: t,
				children: /* @__PURE__ */ (0, B.jsx)(Hf, {
					scope: t,
					onNativeOptionAdd: ue,
					onNativeOptionRemove: de,
					children: xf(h) ? h(fe) : n
				})
			})
		})
	});
}
function xf(e) {
	return typeof e == "function";
}
function Sf(e) {
	return e === "" || e === void 0;
}
function Cf(e) {
	let t = Ei(e), n = z.useRef(""), r = z.useRef(0), i = z.useCallback((e) => {
		let i = n.current + e;
		t(i);
		function a(e) {
			n.current = e, window.clearTimeout(r.current), e !== "" && (r.current = window.setTimeout(() => a(""), 1e3));
		}
		Of(a, "updateSearch"), a(i);
	}, [t]), a = z.useCallback(() => {
		n.current = "", window.clearTimeout(r.current);
	}, []);
	return z.useEffect(() => () => window.clearTimeout(r.current), []), [
		n,
		i,
		a
	];
}
function wf(e, t, n) {
	let r = t.length > 1 && Array.from(t).every((e) => e === t[0]) ? t[0] : t, i = n ? e.indexOf(n) : -1, a = Tf(e, Math.max(i, 0));
	r.length === 1 && (a = a.filter((e) => e !== n));
	let o = a.find((e) => e.textValue.toLowerCase().startsWith(r.toLowerCase()));
	return o === n ? void 0 : o;
}
function Tf(e, t) {
	return e.map((n, r) => e[(t + r) % e.length]);
}
var z, Ef, B, Df, Of, kf, Af, jf, Mf, Nf, Pf, Ff, If, Lf, Rf, zf, Bf, Vf, Hf, Uf, Wf, Gf, Kf, qf, Jf, Yf, Xf, Zf, Qf, V, $f, ep, tp, np, rp, ip, ap, op, sp, cp, lp, up, dp, fp, pp, mp, hp, gp, _p, vp, yp, bp, xp, Sp, Cp, wp = o((() => {
	z = /* @__PURE__ */ u(m(), 1), Ef = /* @__PURE__ */ u(g(), 1), Id(), Pr(), Er(), _n(), ar(), Ti(), Ji(), Na(), _a(), vi(), Qu(), wa(), di(), Wn(), In(), ji(), $r(), cr(), Zn(), As(), bs(), B = A(), Df = Object.defineProperty, Of = (e, t) => Df(e, "name", {
		value: t,
		configurable: !0
	}), kf = {
		ItemAligned: "item-aligned",
		Popper: "popper"
	}, Af = {
		LTR: "ltr",
		RTL: "rtl"
	}, jf = [
		" ",
		"Enter",
		"ArrowUp",
		"ArrowDown"
	], Mf = [" ", "Enter"], Nf = "Select", [Pf, Ff, If] = /* @__PURE__ */ lr(Nf), [Lf, Rf] = /* @__PURE__ */ $n(Nf, [If, Vu]), zf = Vu(), [Bf, Vf] = Lf(Nf), [Hf, Uf] = Lf(Nf), Of(bf, "SelectProvider"), Wf = /* @__PURE__ */ Of((e) => {
		let { __scopeSelect: t, children: n, ...r } = e;
		return /* @__PURE__ */ (0, B.jsx)(bf, {
			__scopeSelect: t,
			...r,
			internal_do_not_use_render: ({ isFormControl: e }) => /* @__PURE__ */ (0, B.jsxs)(B.Fragment, { children: [n, e ? /* @__PURE__ */ (0, B.jsx)(Cp, { __scopeSelect: t }) : null] })
		});
	}, "Select"), Gf = "SelectTrigger", Kf = /* @__PURE__ */ z.forwardRef(/* @__PURE__ */ Of(function(e, t) {
		let { __scopeSelect: n, disabled: r = !1, ...i } = e, a = zf(n), o = Vf(Gf, n), s = o.disabled || r, c = pn(t, o.onTriggerChange), l = Ff(n), u = z.useRef("touch"), [d, f, p] = Cf((e) => {
			let t = l().filter((e) => !e.disabled), n = wf(t, e, t.find((e) => e.value === o.value));
			n !== void 0 && o.onUserSelect(n.value);
		}), m = /* @__PURE__ */ Of((e) => {
			s || (o.onOpenChange(!0), p()), e && (o.triggerPointerDownPosRef.current = {
				x: Math.round(e.pageX),
				y: Math.round(e.pageY)
			});
		}, "handleOpen");
		return /* @__PURE__ */ (0, B.jsx)(Ku, {
			asChild: !0,
			...a,
			children: /* @__PURE__ */ (0, B.jsx)(Un.button, {
				type: "button",
				role: "combobox",
				"aria-controls": o.open ? o.contentId : void 0,
				"aria-expanded": o.open,
				"aria-required": o.required,
				"aria-autocomplete": "none",
				dir: o.dir,
				"data-state": o.open ? "open" : "closed",
				disabled: s,
				"data-disabled": s ? "" : void 0,
				"data-placeholder": Sf(o.value) ? "" : void 0,
				...i,
				ref: c,
				onClick: N(i.onClick, (e) => {
					e.currentTarget.focus(), u.current !== "mouse" && m(e);
				}),
				onPointerDown: N(i.onPointerDown, (e) => {
					u.current = e.pointerType;
					let t = e.target;
					t.hasPointerCapture(e.pointerId) && t.releasePointerCapture(e.pointerId), e.button === 0 && e.ctrlKey === !1 && e.pointerType === "mouse" && (m(e), e.preventDefault());
				}),
				onKeyDown: N(i.onKeyDown, (e) => {
					let t = d.current !== "";
					!(e.ctrlKey || e.altKey || e.metaKey) && e.key.length === 1 && (o.hasConsumerStoppedPropagationRef.current = e.isPropagationStopped(), f(e.key)), t && e.key === " " || jf.includes(e.key) && (m(), e.preventDefault());
				})
			})
		});
	}, "SelectTrigger")), qf = "SelectValue", Jf = /* @__PURE__ */ z.forwardRef(/* @__PURE__ */ Of(function(e, t) {
		let { __scopeSelect: n, className: r, style: i, children: a, placeholder: o = "", ...s } = e, c = Vf(qf, n), { onValueNodeHasChildrenChange: l } = c, u = a !== void 0, d = pn(t, c.onValueNodeChange);
		sr(() => {
			l(u);
		}, [l, u]);
		let f = Sf(c.value);
		return /* @__PURE__ */ (0, B.jsx)(Un.span, {
			...s,
			asChild: !f && s.asChild,
			ref: d,
			style: { pointerEvents: "none" },
			children: /* @__PURE__ */ (0, B.jsx)(z.Fragment, { children: f ? o : a }, f ? "placeholder" : "value")
		});
	}, "SelectValue")), Yf = /* @__PURE__ */ z.forwardRef(/* @__PURE__ */ Of(function(e, t) {
		let { __scopeSelect: n, children: r, ...i } = e;
		return /* @__PURE__ */ (0, B.jsx)(Un.span, {
			"aria-hidden": !0,
			...i,
			ref: t,
			children: r || "▼"
		});
	}, "SelectIcon")), [Xf, Zf] = Lf("SelectPortal", { forceMount: void 0 }), Qf = /* @__PURE__ */ Of((e) => {
		let { __scopeSelect: t, forceMount: n, ...r } = e;
		return /* @__PURE__ */ (0, B.jsx)(Xf, {
			scope: e.__scopeSelect,
			forceMount: n,
			children: /* @__PURE__ */ (0, B.jsx)(Ca, {
				asChild: !0,
				...r
			})
		});
	}, "SelectPortal"), V = "SelectContent", $f = /* @__PURE__ */ z.forwardRef(/* @__PURE__ */ Of(function(e, t) {
		let n = Zf(V, e.__scopeSelect), { forceMount: r = n.forceMount, ...i } = e, a = Vf(V, e.__scopeSelect), [o, s] = z.useState();
		return sr(() => {
			s(new DocumentFragment());
		}, []), /* @__PURE__ */ (0, B.jsx)(ui, {
			present: r || a.open,
			children: ({ present: e }) => e ? /* @__PURE__ */ (0, B.jsx)(ap, {
				...i,
				ref: t
			}) : /* @__PURE__ */ (0, B.jsx)(ep, {
				...i,
				fragment: o
			})
		});
	}, "SelectContent")), ep = /* @__PURE__ */ z.forwardRef(/* @__PURE__ */ Of(function(e, t) {
		let { __scopeSelect: n, children: r, fragment: i } = e;
		return i ? Ef.createPortal(/* @__PURE__ */ (0, B.jsx)(np, {
			scope: n,
			children: /* @__PURE__ */ (0, B.jsx)(Pf.Slot, {
				scope: n,
				children: /* @__PURE__ */ (0, B.jsx)("div", {
					ref: t,
					children: r
				})
			})
		}), i) : null;
	}, "SelectContentFragment")), tp = 10, [np, rp] = Lf(V), ip = /* @__PURE__ */ vn("SelectContent.RemoveScroll"), ap = /* @__PURE__ */ z.forwardRef(/* @__PURE__ */ Of(function(e, t) {
		let { __scopeSelect: n } = e, { position: r = kf.ItemAligned, onCloseAutoFocus: i, onEscapeKeyDown: a, onPointerDownOutside: o, side: s, sideOffset: c, align: l, alignOffset: u, arrowPadding: d, collisionBoundary: f, collisionPadding: p, sticky: m, hideWhenDetached: h, avoidCollisions: g, ..._ } = e, v = Vf(V, n), [y, b] = z.useState(null), [x, S] = z.useState(null), C = pn(t, b), [w, T] = z.useState(null), [E, D] = z.useState(null), ee = Ff(n), [O, te] = z.useState(!1), ne = z.useRef(!1), re = z.useRef(!1), ie = z.useRef(!1);
		z.useEffect(() => {
			if (y) return ks(y);
		}, [y]), Ea();
		let ae = z.useCallback((e) => {
			let [t, ...n] = ee().map((e) => e.ref.current), [r] = n.slice(-1), i = document.activeElement;
			for (let n of e) if (n === i || (n?.scrollIntoView({ block: "nearest" }), n === t && x && (x.scrollTop = 0), n === r && x && (x.scrollTop = x.scrollHeight), n?.focus(), document.activeElement !== i)) return;
		}, [ee, x]), oe = z.useCallback(() => ae([w, y]), [
			ae,
			w,
			y
		]);
		z.useEffect(() => {
			O && oe();
		}, [O, oe]);
		let { onOpenChange: se, triggerPointerDownPosRef: ce } = v;
		z.useEffect(() => {
			if (y) {
				let e = {
					x: 0,
					y: 0
				}, t = /* @__PURE__ */ Of((t) => {
					e = {
						x: Math.abs(Math.round(t.pageX) - (ce.current?.x ?? 0)),
						y: Math.abs(Math.round(t.pageY) - (ce.current?.y ?? 0))
					};
				}, "handlePointerMove"), n = /* @__PURE__ */ Of((n) => {
					e.x <= 10 && e.y <= 10 ? n.preventDefault() : n.composedPath().includes(y) || se(!1), document.removeEventListener("pointermove", t), ce.current = null;
				}, "handlePointerUp");
				return ce.current !== null && (document.addEventListener("pointermove", t), document.addEventListener("pointerup", n, {
					capture: !0,
					once: !0
				})), () => {
					document.removeEventListener("pointermove", t), document.removeEventListener("pointerup", n, { capture: !0 });
				};
			}
		}, [
			y,
			se,
			ce
		]), z.useEffect(() => {
			let e = /* @__PURE__ */ Of(() => se(!1), "close");
			return window.addEventListener("blur", e), window.addEventListener("resize", e), () => {
				window.removeEventListener("blur", e), window.removeEventListener("resize", e);
			};
		}, [se]);
		let [le, ue] = Cf((e) => {
			let t = ee().filter((e) => !e.disabled), n = wf(t, e, t.find((e) => e.ref.current === document.activeElement));
			n && setTimeout(() => n.ref.current?.focus());
		}), de = z.useCallback((e, t, n) => {
			let r = !re.current;
			r && (re.current = !0);
			let i = !ne.current && !n;
			v.value !== void 0 && v.value === t || i ? (T(e), i && (ne.current = !0)) : r && T(e);
		}, [v.value]), fe = z.useCallback(() => y?.focus(), [y]), pe = z.useCallback((e, t, n) => {
			if (!e) return;
			let r = !ie.current;
			r && (ie.current = !0);
			let i = !ne.current && !n;
			(v.value !== void 0 && v.value === t || i || r) && D(e);
		}, [v.value]), me = r === kf.Popper ? sp : op, he = me === sp ? {
			side: s,
			sideOffset: c,
			align: l,
			alignOffset: u,
			arrowPadding: d,
			collisionBoundary: f,
			collisionPadding: p,
			sticky: m,
			hideWhenDetached: h,
			avoidCollisions: g
		} : {};
		return /* @__PURE__ */ (0, B.jsx)(np, {
			scope: n,
			content: y,
			viewport: x,
			onViewportChange: S,
			itemRefCallback: de,
			selectedItem: w,
			onItemLeave: fe,
			itemTextRefCallback: pe,
			focusSelectedItem: oe,
			selectedItemText: E,
			position: r,
			isPositioned: O,
			searchRef: le,
			children: /* @__PURE__ */ (0, B.jsx)(vs, {
				as: ip,
				allowPinchZoom: !0,
				children: /* @__PURE__ */ (0, B.jsx)(ma, {
					asChild: !0,
					trapped: v.open,
					onMountAutoFocus: (e) => {
						e.preventDefault();
					},
					onUnmountAutoFocus: N(i, (e) => {
						v.trigger?.focus({ preventScroll: !0 }), e.preventDefault();
					}),
					children: /* @__PURE__ */ (0, B.jsx)(Ki, {
						asChild: !0,
						disableOutsidePointerEvents: !0,
						onEscapeKeyDown: a,
						onPointerDownOutside: o,
						onFocusOutside: (e) => e.preventDefault(),
						onDismiss: () => v.onOpenChange(!1),
						children: /* @__PURE__ */ (0, B.jsx)(me, {
							role: "listbox",
							id: v.contentId,
							"data-state": v.open ? "open" : "closed",
							dir: v.dir,
							onContextMenu: (e) => e.preventDefault(),
							..._,
							...he,
							onPlaced: () => te(!0),
							ref: C,
							style: {
								display: "flex",
								flexDirection: "column",
								outline: "none",
								..._.style
							},
							onKeyDown: N(_.onKeyDown, (e) => {
								let t = e.ctrlKey || e.altKey || e.metaKey;
								if (e.key === "Tab" && e.preventDefault(), !t && e.key.length === 1 && ue(e.key), [
									"ArrowUp",
									"ArrowDown",
									"Home",
									"End"
								].includes(e.key)) {
									let t = ee().filter((e) => !e.disabled).map((e) => e.ref.current);
									if (["ArrowUp", "End"].includes(e.key) && (t = t.slice().reverse()), ["ArrowUp", "ArrowDown"].includes(e.key)) {
										let n = e.target, r = t.indexOf(n);
										t = t.slice(r + 1);
									}
									setTimeout(() => ae(t)), e.preventDefault();
								}
							})
						})
					})
				})
			})
		});
	}, "SelectContentImpl")), op = /* @__PURE__ */ z.forwardRef(/* @__PURE__ */ Of(function(e, t) {
		let { __scopeSelect: n, onPlaced: r, ...i } = e, a = Vf(V, n), o = rp(V, n), [s, c] = z.useState(null), [l, u] = z.useState(null), d = pn(t, u), f = Ff(n), p = z.useRef(!1), m = z.useRef(!0), { viewport: h, selectedItem: g, selectedItemText: _, focusSelectedItem: v } = o, y = z.useCallback(() => {
			if (a.trigger && a.valueNode && s && l && h && g && _) {
				let e = a.trigger.getBoundingClientRect(), t = l.getBoundingClientRect(), n = a.valueNode.getBoundingClientRect(), i = _.getBoundingClientRect();
				if (a.dir !== Af.RTL) {
					let r = i.left - t.left, a = n.left - r, o = e.left - a, c = e.width + o, l = Math.max(c, t.width), u = window.innerWidth - tp, d = Nd(a, [tp, Math.max(tp, u - l)]);
					s.style.minWidth = c + "px", s.style.left = d + "px";
				} else {
					let r = t.right - i.right, a = window.innerWidth - n.right - r, o = window.innerWidth - e.right - a, c = e.width + o, l = Math.max(c, t.width), u = window.innerWidth - tp, d = Nd(a, [tp, Math.max(tp, u - l)]);
					s.style.minWidth = c + "px", s.style.right = d + "px";
				}
				let o = f(), c = window.innerHeight - tp * 2, u = h.scrollHeight, d = window.getComputedStyle(l), m = parseInt(d.borderTopWidth, 10), v = parseInt(d.paddingTop, 10), y = parseInt(d.borderBottomWidth, 10), b = parseInt(d.paddingBottom, 10), x = m + v + u + b + y, S = Math.min(g.offsetHeight * 5, x), C = window.getComputedStyle(h), w = parseInt(C.paddingTop, 10), T = parseInt(C.paddingBottom, 10), E = e.top + e.height / 2 - tp, D = c - E, ee = g.offsetHeight / 2, O = g.offsetTop + ee, te = m + v + O, ne = x - te;
				if (te <= E) {
					let e = o.length > 0 && g === o[o.length - 1].ref.current;
					s.style.bottom = "0px";
					let t = l.clientHeight - h.offsetTop - h.offsetHeight, n = te + Math.max(D, ee + (e ? T : 0) + t + y);
					s.style.height = n + "px";
				} else {
					let e = o.length > 0 && g === o[0].ref.current;
					s.style.top = "0px";
					let t = Math.max(E, m + h.offsetTop + (e ? w : 0) + ee) + ne;
					s.style.height = t + "px", h.scrollTop = te - E + h.offsetTop;
				}
				s.style.margin = `${tp}px 0`, s.style.minHeight = S + "px", s.style.maxHeight = c + "px", r?.(), requestAnimationFrame(() => p.current = !0);
			}
		}, [
			f,
			a.trigger,
			a.valueNode,
			s,
			l,
			h,
			g,
			_,
			a.dir,
			r
		]);
		sr(() => y(), [y]);
		let [b, x] = z.useState();
		sr(() => {
			l && x(window.getComputedStyle(l).zIndex);
		}, [l]);
		let S = z.useCallback((e) => {
			e && m.current === !0 && (y(), v?.(), m.current = !1);
		}, [y, v]);
		return /* @__PURE__ */ (0, B.jsx)(cp, {
			scope: n,
			contentWrapper: s,
			shouldExpandOnScrollRef: p,
			onScrollButtonChange: S,
			children: /* @__PURE__ */ (0, B.jsx)("div", {
				ref: c,
				style: {
					display: "flex",
					flexDirection: "column",
					position: "fixed",
					zIndex: b
				},
				children: /* @__PURE__ */ (0, B.jsx)(Un.div, {
					...i,
					ref: d,
					style: {
						boxSizing: "border-box",
						maxHeight: "100%",
						...i.style
					}
				})
			})
		});
	}, "SelectItemAlignedPosition")), sp = /* @__PURE__ */ z.forwardRef(/* @__PURE__ */ Of(function(e, t) {
		let { __scopeSelect: n, align: r = "start", collisionPadding: i = tp, ...a } = e, o = zf(n);
		return /* @__PURE__ */ (0, B.jsx)(Xu, {
			...o,
			...a,
			ref: t,
			align: r,
			collisionPadding: i,
			style: {
				boxSizing: "border-box",
				...a.style,
				"--radix-select-content-transform-origin": "var(--radix-popper-transform-origin)",
				"--radix-select-content-available-width": "var(--radix-popper-available-width)",
				"--radix-select-content-available-height": "var(--radix-popper-available-height)",
				"--radix-select-trigger-width": "var(--radix-popper-anchor-width)",
				"--radix-select-trigger-height": "var(--radix-popper-anchor-height)"
			}
		});
	}, "SelectPopperPosition")), [cp, lp] = Lf(V, {}), up = "SelectViewport", dp = /* @__PURE__ */ z.forwardRef(/* @__PURE__ */ Of(function(e, t) {
		let { __scopeSelect: n, nonce: r, ...i } = e, a = rp(up, n), o = lp(up, n), s = pn(t, a.onViewportChange), c = z.useRef(0);
		return /* @__PURE__ */ (0, B.jsxs)(B.Fragment, { children: [/* @__PURE__ */ (0, B.jsx)("style", {
			dangerouslySetInnerHTML: { __html: "[data-radix-select-viewport]{scrollbar-width:none;-ms-overflow-style:none;-webkit-overflow-scrolling:touch;}[data-radix-select-viewport]::-webkit-scrollbar{display:none}" },
			nonce: r
		}), /* @__PURE__ */ (0, B.jsx)(Pf.Slot, {
			scope: n,
			children: /* @__PURE__ */ (0, B.jsx)(Un.div, {
				"data-radix-select-viewport": "",
				role: "presentation",
				...i,
				ref: s,
				style: {
					position: "relative",
					flex: 1,
					overflow: "hidden auto",
					...i.style
				},
				onScroll: N(i.onScroll, (e) => {
					let t = e.currentTarget, { contentWrapper: n, shouldExpandOnScrollRef: r } = o;
					if (r?.current && n) {
						let e = Math.abs(c.current - t.scrollTop);
						if (e > 0) {
							let r = window.innerHeight - tp * 2, i = parseFloat(n.style.minHeight), a = parseFloat(n.style.height), o = Math.max(i, a);
							if (o < r) {
								let i = o + e, a = Math.min(r, i), s = i - a;
								n.style.height = a + "px", n.style.bottom === "0px" && (t.scrollTop = s > 0 ? s : 0, n.style.justifyContent = "flex-end");
							}
						}
					}
					c.current = t.scrollTop;
				})
			})
		})] });
	}, "SelectViewport")), [fp, pp] = Lf("SelectGroup"), mp = "SelectItem", [hp, gp] = Lf(mp), _p = /* @__PURE__ */ z.forwardRef(/* @__PURE__ */ Of(function(e, t) {
		let { __scopeSelect: n, value: r, disabled: i = !1, textValue: a, ...o } = e, s = Vf(mp, n), c = rp(mp, n), l = s.value === r, [u, d] = z.useState(a ?? ""), [f, p] = z.useState(!1), m = pn(t, Ei((e) => c.itemRefCallback?.(e, r, i))), h = fi(), g = z.useRef("touch");
		function _(e) {
			s.hasConsumerStoppedPropagationRef.current = e.isPropagationStopped(), s.onUserSelect(r), s.onOpenChange(!1);
		}
		return Of(_, "handleSelect"), /* @__PURE__ */ (0, B.jsx)(hp, {
			scope: n,
			value: r,
			disabled: i,
			textId: h,
			isSelected: l,
			onItemTextChange: z.useCallback((e) => {
				d((t) => t || (e?.textContent ?? "").trim());
			}, []),
			children: /* @__PURE__ */ (0, B.jsx)(Pf.ItemSlot, {
				scope: n,
				value: r,
				disabled: i,
				textValue: u,
				children: /* @__PURE__ */ (0, B.jsx)(Un.div, {
					role: "option",
					"aria-labelledby": h,
					"data-highlighted": f ? "" : void 0,
					"aria-selected": l && f,
					"data-state": l ? "checked" : "unchecked",
					"aria-disabled": i || void 0,
					"data-disabled": i ? "" : void 0,
					tabIndex: i ? void 0 : -1,
					...o,
					ref: m,
					onFocus: N(o.onFocus, () => p(!0)),
					onBlur: N(o.onBlur, () => p(!1)),
					onClick: N(o.onClick, (e) => {
						i || g.current !== "mouse" && _(e);
					}),
					onPointerUp: N(o.onPointerUp, (e) => {
						i || g.current === "mouse" && _(e);
					}),
					onPointerDown: N(o.onPointerDown, (e) => {
						g.current = e.pointerType;
					}),
					onPointerMove: N(o.onPointerMove, (e) => {
						g.current = e.pointerType, i ? c.onItemLeave?.() : g.current === "mouse" && e.currentTarget.focus({ preventScroll: !0 });
					}),
					onPointerLeave: N(o.onPointerLeave, (e) => {
						e.currentTarget === document.activeElement && c.onItemLeave?.();
					}),
					onKeyDown: N(o.onKeyDown, (e) => {
						i || e.target !== e.currentTarget || (c.searchRef?.current === "" || e.key !== " ") && (Mf.includes(e.key) && _(e), e.key === " " && e.preventDefault());
					})
				})
			})
		});
	}, "SelectItem")), vp = "SelectItemText", yp = /* @__PURE__ */ z.forwardRef(/* @__PURE__ */ Of(function(e, t) {
		let { __scopeSelect: n, className: r, style: i, ...a } = e, o = Vf(vp, n), s = rp(vp, n), c = gp(vp, n), l = Uf(vp, n), [u, d] = z.useState(null), f = Ei((e) => s.itemTextRefCallback?.(e, c.value, c.disabled)), p = pn(t, d, c.onItemTextChange, f), m = u?.textContent, h = z.useMemo(() => /* @__PURE__ */ (0, B.jsx)("option", {
			value: c.value,
			disabled: c.disabled,
			children: m
		}, c.value), [
			c.disabled,
			c.value,
			m
		]), { onNativeOptionAdd: g, onNativeOptionRemove: _ } = l;
		return sr(() => (g(h), () => _(h)), [
			g,
			_,
			h
		]), /* @__PURE__ */ (0, B.jsxs)(B.Fragment, { children: [/* @__PURE__ */ (0, B.jsx)(Un.span, {
			id: c.textId,
			...a,
			ref: p
		}), c.isSelected && o.valueNode && !o.valueNodeHasChildren && !Sf(o.value) ? Ef.createPortal(a.children, o.valueNode) : null] });
	}, "SelectItemText")), bp = "SelectItemIndicator", xp = /* @__PURE__ */ z.forwardRef(/* @__PURE__ */ Of(function(e, t) {
		let { __scopeSelect: n, ...r } = e;
		return gp(bp, n).isSelected ? /* @__PURE__ */ (0, B.jsx)(Un.span, {
			"aria-hidden": !0,
			...r,
			ref: t
		}) : null;
	}, "SelectItemIndicator")), Sp = "SelectBubbleInput", Cp = /* @__PURE__ */ z.forwardRef(/* @__PURE__ */ Of(function({ __scopeSelect: e, ...t }, n) {
		let r = Vf(Sp, e), { value: i, onValueChange: a, required: o, disabled: s, name: c, autoComplete: l, form: u, userSelection: d } = r, { nativeOptions: f, nativeSelectKey: p } = r, m = z.useRef(null), h = pn(n, m), g = i ?? "", _ = z.useRef(g), v = z.useRef(d), y = z.useRef(!1), b = Array.from(f).some((e) => (e.props.value ?? "") === "");
		return z.useEffect(() => {
			let e = m.current;
			if (!e) return;
			let t = window.HTMLSelectElement.prototype, n = Object.getOwnPropertyDescriptor(t, "value").set, r = d !== null && d !== v.current;
			v.current = d;
			let i = _.current !== g;
			_.current = g;
			let a = r && i;
			if (r && !i && d.value !== g && !d.hasConsumerStoppedPropagation && n) {
				y.current = !0;
				try {
					n.call(e, d.value), e.dispatchEvent(new Event("change", { bubbles: !0 }));
				} finally {
					y.current = !1, n.call(e, g);
				}
				return;
			}
			let o = a && !d.hasConsumerStoppedPropagation;
			if (i && n) {
				let t = new Event("change", { bubbles: o });
				n.call(e, g), e.dispatchEvent(t);
			}
		}, [g, d]), /* @__PURE__ */ (0, B.jsxs)(Un.select, {
			"aria-hidden": !0,
			required: o,
			tabIndex: -1,
			name: c,
			autoComplete: l,
			disabled: s,
			form: u,
			onChange: (e) => {
				y.current || a(e.target.value);
			},
			...t,
			style: {
				...Yn,
				...t.style
			},
			ref: h,
			defaultValue: g,
			children: [Sf(i) && !b ? /* @__PURE__ */ (0, B.jsx)("option", { value: "" }) : null, Array.from(f)]
		}, p);
	}, "SelectBubbleInput")), Of(xf, "isFunction"), Of(Sf, "shouldShowPlaceholder"), Of(Cf, "useTypeaheadSearch"), Of(wf, "findNextItem"), Of(Tf, "wrapArray");
}));
// node_modules/@radix-ui/react-tooltip/dist/index.mjs
function Tp(e, t) {
	let n = Math.abs(t.top - e.y), r = Math.abs(t.bottom - e.y), i = Math.abs(t.right - e.x), a = Math.abs(t.left - e.x);
	switch (Math.min(n, r, i, a)) {
		case a: return "left";
		case i: return "right";
		case n: return "top";
		case r: return "bottom";
		default: throw Error("unreachable");
	}
}
function Ep(e, t, n = 5) {
	let r = [];
	switch (t) {
		case "top":
			r.push({
				x: e.x - n,
				y: e.y + n
			}, {
				x: e.x + n,
				y: e.y + n
			});
			break;
		case "bottom":
			r.push({
				x: e.x - n,
				y: e.y - n
			}, {
				x: e.x + n,
				y: e.y - n
			});
			break;
		case "left":
			r.push({
				x: e.x + n,
				y: e.y - n
			}, {
				x: e.x + n,
				y: e.y + n
			});
			break;
		case "right": r.push({
			x: e.x - n,
			y: e.y - n
		}, {
			x: e.x - n,
			y: e.y + n
		});
	}
	return r;
}
function Dp(e) {
	let { top: t, right: n, bottom: r, left: i } = e;
	return [
		{
			x: i,
			y: t
		},
		{
			x: n,
			y: t
		},
		{
			x: n,
			y: r
		},
		{
			x: i,
			y: r
		}
	];
}
function Op(e, t) {
	let { x: n, y: r } = e, i = !1;
	for (let e = 0, a = t.length - 1; e < t.length; a = e++) {
		let o = t[e], s = t[a], c = o.x, l = o.y, u = s.x, d = s.y;
		l > r != d > r && n < (u - c) * (r - l) / (d - l) + c && (i = !i);
	}
	return i;
}
function kp(e) {
	let t = e.slice();
	return t.sort((e, t) => e.x < t.x ? -1 : e.x > t.x ? 1 : e.y < t.y ? -1 : +(e.y > t.y)), Ap(t);
}
function Ap(e) {
	if (e.length <= 1) return e.slice();
	let t = [];
	for (let n = 0; n < e.length; n++) {
		let r = e[n];
		for (; t.length >= 2;) {
			let e = t[t.length - 1], n = t[t.length - 2];
			if ((e.x - n.x) * (r.y - n.y) >= (e.y - n.y) * (r.x - n.x)) t.pop();
			else break;
		}
		t.push(r);
	}
	t.pop();
	let n = [];
	for (let t = e.length - 1; t >= 0; t--) {
		let r = e[t];
		for (; n.length >= 2;) {
			let e = n[n.length - 1], t = n[n.length - 2];
			if ((e.x - t.x) * (r.y - t.y) >= (e.y - t.y) * (r.x - t.x)) n.pop();
			else break;
		}
		n.push(r);
	}
	return n.pop(), t.length === 1 && n.length === 1 && t[0].x === n[0].x && t[0].y === n[0].y ? t : t.concat(n);
}
function jp(...e) {
	let t = /* @__PURE__ */ new Set();
	for (let n of e) if (typeof n == "string") for (let e of String(n).trim().split(/\s+/)) e && t.add(e);
	return t.size > 0 ? Array.from(t).join(" ") : void 0;
}
var H, Mp, Np, Pp, Fp, Ip, Lp, Rp, zp, Bp, Vp, Hp, Up, Wp, Gp, Kp, qp, Jp, Yp, Xp, Zp, Qp, $p, em, tm, nm, rm, im, am = o((() => {
	H = /* @__PURE__ */ u(m(), 1), Pr(), _n(), ar(), Ji(), _a(), vi(), Qu(), wa(), di(), Wn(), In(), $r(), cr(), Zn(), Mp = A(), Np = Object.defineProperty, Pp = (e, t) => Np(e, "name", {
		value: t,
		configurable: !0
	}), [Fp, Ip] = /* @__PURE__ */ $n("Tooltip", [Vu]), Lp = Vu(), Rp = "TooltipProvider", zp = 700, Bp = "tooltip.open", [Vp, Hp] = Fp(Rp), Up = /* @__PURE__ */ Pp((e) => {
		let { __scopeTooltip: t, delayDuration: n = zp, skipDelayDuration: r = 300, disableHoverableContent: i = !1, children: a } = e, o = H.useRef(!0), s = H.useRef(!1), c = H.useRef(0);
		return H.useEffect(() => {
			let e = c.current;
			return () => window.clearTimeout(e);
		}, []), /* @__PURE__ */ (0, Mp.jsx)(Vp, {
			scope: t,
			isOpenDelayedRef: o,
			delayDuration: n,
			onOpen: H.useCallback(() => {
				r <= 0 || (window.clearTimeout(c.current), o.current = !1);
			}, [r]),
			onClose: H.useCallback(() => {
				r <= 0 || (window.clearTimeout(c.current), c.current = window.setTimeout(() => o.current = !0, r));
			}, [r]),
			isPointerInTransitRef: s,
			onPointerInTransitChange: H.useCallback((e) => {
				s.current = e;
			}, []),
			disableHoverableContent: i,
			children: a
		});
	}, "TooltipProvider"), Wp = "Tooltip", [Gp, Kp] = Fp(Wp), qp = /* @__PURE__ */ Pp((e) => {
		let { __scopeTooltip: t, children: n, open: r, defaultOpen: i, onOpenChange: a, disableHoverableContent: o, delayDuration: s } = e, c = Hp(Wp, e.__scopeTooltip), l = Lp(t), [u, d] = H.useState(null), [f, p] = H.useState(void 0), m = fi(), h = H.useRef(0), g = o ?? c.disableHoverableContent, _ = s ?? c.delayDuration, v = H.useRef(!1), [y, b] = Ur({
			prop: r,
			defaultProp: i ?? !1,
			onChange: /* @__PURE__ */ Pp((e) => {
				e ? (c.onOpen(), document.dispatchEvent(new CustomEvent(Bp))) : c.onClose(), a?.(e);
			}, "onChange"),
			caller: Wp
		}), x = H.useMemo(() => y ? v.current ? "delayed-open" : "instant-open" : "closed", [y]), S = H.useCallback(() => {
			window.clearTimeout(h.current), h.current = 0, v.current = !1, b(!0);
		}, [b]), C = H.useCallback(() => {
			window.clearTimeout(h.current), h.current = 0, b(!1);
		}, [b]), w = H.useCallback(() => {
			window.clearTimeout(h.current), h.current = window.setTimeout(() => {
				v.current = !0, b(!0), h.current = 0;
			}, _);
		}, [_, b]);
		H.useEffect(() => () => {
			h.current &&= (window.clearTimeout(h.current), 0);
		}, []);
		let T = f ?? m;
		return /* @__PURE__ */ (0, Mp.jsx)(Wu, {
			...l,
			children: /* @__PURE__ */ (0, Mp.jsx)(Gp, {
				scope: t,
				contentId: T,
				setContentId: p,
				open: y,
				stateAttribute: x,
				trigger: u,
				onTriggerChange: d,
				onTriggerEnter: H.useCallback(() => {
					c.isOpenDelayedRef.current ? w() : S();
				}, [
					c.isOpenDelayedRef,
					w,
					S
				]),
				onTriggerLeave: H.useCallback(() => {
					g ? C() : (window.clearTimeout(h.current), h.current = 0);
				}, [C, g]),
				onOpen: S,
				onClose: C,
				disableHoverableContent: g,
				children: n
			})
		});
	}, "Tooltip"), Jp = "TooltipTrigger", Yp = /* @__PURE__ */ H.forwardRef(/* @__PURE__ */ Pp(function(e, t) {
		let { __scopeTooltip: n, "aria-describedby": r, ...i } = e, a = Kp(Jp, n), o = Hp(Jp, n), s = Lp(n), c = pn(t, H.useRef(null), a.onTriggerChange), l = H.useRef(!1), u = H.useRef(!1), d = H.useCallback(() => l.current = !1, []);
		return H.useEffect(() => () => document.removeEventListener("pointerup", d), [d]), /* @__PURE__ */ (0, Mp.jsx)(Ku, {
			asChild: !0,
			...s,
			children: /* @__PURE__ */ (0, Mp.jsx)(Un.button, {
				"aria-describedby": a.open ? jp(r, a.contentId) : r,
				"data-state": a.stateAttribute,
				...i,
				ref: c,
				onPointerMove: N(e.onPointerMove, (e) => {
					e.pointerType !== "touch" && !u.current && !o.isPointerInTransitRef.current && (a.onTriggerEnter(), u.current = !0);
				}),
				onPointerLeave: N(e.onPointerLeave, () => {
					a.onTriggerLeave(), u.current = !1;
				}),
				onPointerDown: N(e.onPointerDown, () => {
					a.open && a.onClose(), l.current = !0, document.addEventListener("pointerup", d, { once: !0 });
				}),
				onFocus: N(e.onFocus, () => {
					l.current || a.onOpen();
				}),
				onBlur: N(e.onBlur, a.onClose),
				onClick: N(e.onClick, a.onClose)
			})
		});
	}, "TooltipTrigger")), Xp = "TooltipPortal", [Zp, Qp] = Fp(Xp, { forceMount: void 0 }), $p = /* @__PURE__ */ Pp((e) => {
		let { __scopeTooltip: t, forceMount: n, children: r, container: i } = e, a = Kp(Xp, t);
		return /* @__PURE__ */ (0, Mp.jsx)(Zp, {
			scope: t,
			forceMount: n,
			children: /* @__PURE__ */ (0, Mp.jsx)(ui, {
				present: n || a.open,
				children: /* @__PURE__ */ (0, Mp.jsx)(Ca, {
					asChild: !0,
					container: i,
					children: r
				})
			})
		});
	}, "TooltipPortal"), em = "TooltipContent", tm = /* @__PURE__ */ H.forwardRef(/* @__PURE__ */ Pp(function(e, t) {
		let n = Qp(em, e.__scopeTooltip), { forceMount: r = n.forceMount, side: i = "top", ...a } = e, o = Kp(em, e.__scopeTooltip);
		return /* @__PURE__ */ (0, Mp.jsx)(ui, {
			present: r || o.open,
			children: o.disableHoverableContent ? /* @__PURE__ */ (0, Mp.jsx)(im, {
				side: i,
				...a,
				ref: t
			}) : /* @__PURE__ */ (0, Mp.jsx)(nm, {
				side: i,
				...a,
				ref: t
			})
		});
	}, "TooltipContent")), nm = /* @__PURE__ */ H.forwardRef(/* @__PURE__ */ Pp(function(e, t) {
		let n = Kp(em, e.__scopeTooltip), r = Hp(em, e.__scopeTooltip), i = H.useRef(null), a = pn(t, i), [o, s] = H.useState(null), { trigger: c, onClose: l } = n, u = i.current, { onPointerInTransitChange: d } = r, f = H.useCallback(() => {
			s(null), d(!1);
		}, [d]), p = H.useCallback((e, t) => {
			let n = e.currentTarget, r = {
				x: e.clientX,
				y: e.clientY
			}, i = Ep(r, Tp(r, n.getBoundingClientRect())), a = Dp(t.getBoundingClientRect()), o = kp([...i, ...a]);
			s(o), d(!0);
		}, [d]);
		return H.useEffect(() => () => f(), [f]), H.useEffect(() => {
			if (c && u) {
				let e = /* @__PURE__ */ Pp((e) => p(e, u), "handleTriggerLeave"), t = /* @__PURE__ */ Pp((e) => p(e, c), "handleContentLeave");
				return c.addEventListener("pointerleave", e), u.addEventListener("pointerleave", t), () => {
					c.removeEventListener("pointerleave", e), u.removeEventListener("pointerleave", t);
				};
			}
		}, [
			c,
			u,
			p,
			f
		]), H.useEffect(() => {
			if (o) {
				let e = /* @__PURE__ */ Pp((e) => {
					let t = e.target, n = {
						x: e.clientX,
						y: e.clientY
					}, r = c?.contains(t) || u?.contains(t), i = !Op(n, o);
					r ? f() : i && (f(), l());
				}, "handleTrackPointerGrace");
				return document.addEventListener("pointermove", e), () => document.removeEventListener("pointermove", e);
			}
		}, [
			c,
			u,
			o,
			l,
			f
		]), /* @__PURE__ */ (0, Mp.jsx)(im, {
			...e,
			ref: a
		});
	}, "TooltipContentHoverable")), rm = /* @__PURE__ */ yn("TooltipContent"), im = /* @__PURE__ */ H.forwardRef(/* @__PURE__ */ Pp(function(e, t) {
		let { __scopeTooltip: n, children: r, "aria-label": i, id: a, onEscapeKeyDown: o, onPointerDownOutside: s, ...c } = e, l = Kp(em, n), u = Lp(n), { onClose: d } = l, [f, p] = H.useState(null), m = pn(t, p);
		Zi(f), H.useEffect(() => (document.addEventListener(Bp, d), () => document.removeEventListener(Bp, d)), [d]), H.useEffect(() => {
			if (l.trigger) {
				let e = /* @__PURE__ */ Pp((e) => {
					e.target instanceof Node && e.target.contains(l.trigger) && d();
				}, "handleScroll");
				return window.addEventListener("scroll", e, { capture: !0 }), () => window.removeEventListener("scroll", e, { capture: !0 });
			}
		}, [l.trigger, d]);
		let { setContentId: h } = l;
		return sr(() => (h(a), () => {
			h(void 0);
		}), [a, h]), /* @__PURE__ */ (0, Mp.jsx)(Ki, {
			asChild: !0,
			disableOutsidePointerEvents: !1,
			onEscapeKeyDown: o,
			onPointerDownOutside: s,
			onFocusOutside: (e) => e.preventDefault(),
			onDismiss: d,
			children: /* @__PURE__ */ (0, Mp.jsxs)(Xu, {
				"data-state": l.stateAttribute,
				role: i ? void 0 : "tooltip",
				id: i ? void 0 : l.contentId,
				...u,
				...c,
				ref: m,
				style: {
					...c.style,
					"--radix-tooltip-content-transform-origin": "var(--radix-popper-transform-origin)",
					"--radix-tooltip-content-available-width": "var(--radix-popper-available-width)",
					"--radix-tooltip-content-available-height": "var(--radix-popper-available-height)",
					"--radix-tooltip-trigger-width": "var(--radix-popper-anchor-width)",
					"--radix-tooltip-trigger-height": "var(--radix-popper-anchor-height)"
				},
				children: [/* @__PURE__ */ (0, Mp.jsx)(rm, { children: r }), i ? /* @__PURE__ */ (0, Mp.jsx)(Xn, {
					id: l.contentId,
					role: "tooltip",
					children: i
				}) : null]
			})
		});
	}, "TooltipContentImpl")), Pp(Tp, "getExitSideFromRect"), Pp(Ep, "getPaddedExitPoints"), Pp(Dp, "getPointsFromRect"), Pp(Op, "isPointInPolygon"), Pp(kp, "getHull"), Pp(Ap, "getHullPresorted"), Pp(jp, "concatAriaDescribedby");
})), om = o((() => {
	oc(), yf(), wp(), am();
})), sm = o((() => {}));
// ../../../foundation/frontend/src/core/components/SelectBox.tsx
function cm({ state: e, onToggle: t, labels: n }) {
	return /* @__PURE__ */ (0, lm.jsx)("button", {
		type: "button",
		className: "cortex-select-box",
		"data-state": e,
		"aria-pressed": e === "staged",
		"aria-label": n[e],
		title: n[e],
		onClick: t
	});
}
var lm, um = o((() => {
	sm(), lm = A();
})), dm = o((() => {}));
// ../../../foundation/frontend/src/core/components/OverviewModal.tsx
function fm(e) {
	return e instanceof Element && e.closest(_m) !== null;
}
function pm({ open: e, onOpen: t, onClose: n, title: r, subtitle: i, view: a, filters: o, body: s, groups: c = vm, emptyText: l = "", renderCard: u = xm, selected: d = ym, onSelected: f = bm, drillId: p = null, onDrill: m = bm, renderDrill: h = xm, drillAccent: g, backLabel: _ = "", footer: v, openKey: y }) {
	let b = c.flatMap((e) => e.items), x = b.findIndex((e) => e.id === p), S = x === -1 ? null : b[x];
	(0, hm.useEffect)(() => {
		if (e || y === void 0 || t === void 0) return;
		let n = (e) => {
			e.key.toLowerCase() !== y.toLowerCase() || e.ctrlKey || e.metaKey || e.altKey || fm(e.target) || (e.preventDefault(), t());
		};
		return window.addEventListener("keydown", n), () => window.removeEventListener("keydown", n);
	}, [
		e,
		y,
		t
	]);
	let C = (e) => m(b[(x + e + b.length) % b.length].id), w = (e) => {
		S === null || fm(e.target) || (e.key === "ArrowLeft" && C(-1), e.key === "ArrowRight" && C(1));
	}, T = (e) => f(d.includes(e) ? d.filter((t) => t !== e) : [...d, e]), E = c.filter((e) => e.items.length > 0);
	return /* @__PURE__ */ (0, gm.jsx)(Hs, {
		open: e,
		onOpenChange: (e) => {
			e || n();
		},
		children: /* @__PURE__ */ (0, gm.jsxs)(Ks, { children: [/* @__PURE__ */ (0, gm.jsx)(Js, { className: "cortex-overview-backdrop" }), /* @__PURE__ */ (0, gm.jsxs)(Qs, {
			className: "cortex-overview",
			"data-view": S === null ? "overview" : "drill",
			"data-page-view": a,
			"aria-describedby": void 0,
			style: S !== null && g ? { "--overview-accent": g(S) } : void 0,
			onKeyDown: w,
			onEscapeKeyDown: (e) => {
				S !== null && (e.preventDefault(), m(null));
			},
			children: [
				/* @__PURE__ */ (0, gm.jsxs)("header", {
					className: "cortex-overview__head",
					children: [
						S !== null && /* @__PURE__ */ (0, gm.jsx)("button", {
							type: "button",
							className: "cortex-overview__back",
							onClick: () => m(null),
							children: _
						}),
						/* @__PURE__ */ (0, gm.jsx)(nc, {
							className: "cortex-overview__title",
							"data-hidden": S !== null || void 0,
							children: r
						}),
						S === null && i !== void 0 && /* @__PURE__ */ (0, gm.jsx)("span", {
							className: "cortex-overview__subtitle",
							children: i
						}),
						/* @__PURE__ */ (0, gm.jsxs)("span", {
							className: "cortex-overview__tools",
							children: [S === null ? o : /* @__PURE__ */ (0, gm.jsxs)(gm.Fragment, { children: [
								/* @__PURE__ */ (0, gm.jsx)("button", {
									type: "button",
									className: "cortex-overview__step",
									"aria-label": "Previous",
									title: "Previous (left arrow)",
									onClick: () => C(-1),
									children: "‹"
								}),
								/* @__PURE__ */ (0, gm.jsxs)("span", {
									className: "cortex-overview__position",
									children: [
										x + 1,
										" / ",
										b.length
									]
								}),
								/* @__PURE__ */ (0, gm.jsx)("button", {
									type: "button",
									className: "cortex-overview__step",
									"aria-label": "Next",
									title: "Next (right arrow)",
									onClick: () => C(1),
									children: "›"
								})
							] }), /* @__PURE__ */ (0, gm.jsx)(ac, {
								className: "cortex-overview__close",
								"aria-label": "Close",
								title: S === null ? "Close (Esc)" : "Close (Esc goes back)",
								children: "×"
							})]
						})
					]
				}),
				/* @__PURE__ */ (0, gm.jsx)("div", {
					className: "cortex-overview__body",
					children: S === null ? /* @__PURE__ */ (0, gm.jsxs)(gm.Fragment, { children: [
						s,
						s === void 0 && E.length === 0 && /* @__PURE__ */ (0, gm.jsx)("p", {
							className: "cortex-overview__empty",
							children: l
						}),
						E.map((e) => /* @__PURE__ */ (0, gm.jsxs)("section", {
							className: "cortex-overview__group",
							"aria-label": e.label,
							children: [/* @__PURE__ */ (0, gm.jsxs)("div", {
								className: "cortex-overview__group-head",
								children: [
									e.swatch !== void 0 && /* @__PURE__ */ (0, gm.jsx)("span", {
										className: "cortex-overview__swatch",
										style: { "--swatch": e.swatch }
									}),
									/* @__PURE__ */ (0, gm.jsx)("span", {
										className: "cortex-overview__group-name",
										children: e.label
									}),
									/* @__PURE__ */ (0, gm.jsx)("span", { className: "cortex-overview__rule" }),
									e.summary !== void 0 && /* @__PURE__ */ (0, gm.jsx)("span", { children: e.summary })
								]
							}), /* @__PURE__ */ (0, gm.jsx)("div", {
								className: "cortex-overview__grid",
								children: e.items.map((e) => u(e, d.includes(e.id), () => T(e.id), () => m(e.id)))
							})]
						}, e.id))
					] }) : h(S)
				}),
				/* @__PURE__ */ (0, gm.jsx)("footer", {
					className: "cortex-overview__foot",
					children: v
				})
			]
		})] })
	});
}
function mm({ label: e, tone: t = "plain", note: n, children: r }) {
	return /* @__PURE__ */ (0, gm.jsxs)("div", {
		className: "cortex-fact",
		"data-tone": t,
		children: [
			/* @__PURE__ */ (0, gm.jsx)("span", {
				className: "cortex-fact__label",
				children: e
			}),
			/* @__PURE__ */ (0, gm.jsx)("span", {
				className: "cortex-fact__value",
				children: r
			}),
			n !== void 0 && /* @__PURE__ */ (0, gm.jsx)("span", {
				className: "cortex-fact__note",
				children: n
			})
		]
	});
}
var hm, gm, _m, vm, ym, bm, xm, Sm = o((() => {
	hm = /* @__PURE__ */ u(m()), om(), um(), dm(), gm = A(), _m = "input, textarea, select, [contenteditable=\"true\"], [role=\"radiogroup\"], [role=\"listbox\"], [role=\"combobox\"]", vm = [], ym = [], bm = () => {}, xm = () => null;
})), Cm = o((() => {}));
// ../../../foundation/frontend/src/core/loading/Loader.tsx
function wm({ variant: e = "spinner", label: t = "Loading" }) {
	let n = e === "skeleton" ? Em.map((e) => /* @__PURE__ */ (0, Tm.jsx)("span", { className: "loader__bar" }, e)) : /* @__PURE__ */ (0, Tm.jsxs)(Tm.Fragment, { children: [/* @__PURE__ */ (0, Tm.jsx)("span", {
		className: "loader__spinner",
		"aria-hidden": "true"
	}), /* @__PURE__ */ (0, Tm.jsx)("span", { children: t })] });
	return e === "button" ? /* @__PURE__ */ (0, Tm.jsx)("span", {
		className: "loader loader--button",
		role: "status",
		children: n
	}) : /* @__PURE__ */ (0, Tm.jsx)("div", {
		className: `loader loader--${e}`,
		role: "status",
		"aria-label": e === "skeleton" ? t : void 0,
		children: n
	});
}
var Tm, Em, Dm = o((() => {
	Cm(), Tm = A(), Em = [
		"heading",
		"body",
		"detail"
	];
})), Om = o((() => {}));
// ../../../foundation/frontend/src/core/components/Button.tsx
function U({ variant: e = "primary", size: t = "medium", compact: n = !1, iconOnly: r = !1, pending: i = !1, pulse: a = !1, disabled: o, children: s, className: c = "", ...l }) {
	return /* @__PURE__ */ (0, km.jsx)("button", {
		...l,
		type: l.type ?? "button",
		"data-slot": "button",
		"data-variant": e,
		"data-size": n ? "small" : t,
		"data-compact": n || void 0,
		"data-icon-only": r || void 0,
		"data-pulse": a || void 0,
		className: `cortex-button ${c}`,
		disabled: o || i,
		"aria-busy": i || void 0,
		"aria-label": l["aria-label"] ?? (i && typeof s == "string" ? s : void 0),
		children: /* @__PURE__ */ (0, km.jsx)("span", {
			className: "cortex-button__face",
			children: i ? /* @__PURE__ */ (0, km.jsx)(wm, {
				variant: "button",
				label: r ? "" : typeof s == "string" ? s : "Working"
			}) : s
		})
	});
}
var km, Am = o((() => {
	Dm(), Om(), km = A();
})), jm = o((() => {}));
// ../../../foundation/frontend/src/core/components/ErrorNotice.tsx
function Mm({ title: e, detail: t }) {
	return /* @__PURE__ */ (0, Nm.jsxs)("div", {
		className: "error-notice",
		role: "alert",
		children: [/* @__PURE__ */ (0, Nm.jsx)("p", {
			className: "error-notice__title",
			children: e
		}), t !== void 0 && /* @__PURE__ */ (0, Nm.jsx)("p", {
			className: "error-notice__detail",
			children: t
		})]
	});
}
var Nm, Pm = o((() => {
	jm(), Nm = A();
})), Fm, Im, Lm, Rm = o((() => {
	Fm = /* @__PURE__ */ u(m()), Pm(), Im = A(), Lm = class extends Fm.Component {
		state = { error: null };
		static getDerivedStateFromError(e) {
			return { error: e };
		}
		render() {
			return this.state.error === null ? this.props.children : /* @__PURE__ */ (0, Im.jsx)(Mm, {
				title: this.props.title,
				detail: this.state.error.message
			});
		}
	};
})), zm, Bm, Vm = o((() => {
	zm = (e) => e.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase(), Bm = (...e) => e.filter((e, t, n) => !!e && e.trim() !== "" && n.indexOf(e) === t).join(" ").trim();
})), Hm, Um = o((() => {
	Hm = {
		xmlns: "http://www.w3.org/2000/svg",
		width: 24,
		height: 24,
		viewBox: "0 0 24 24",
		fill: "none",
		stroke: "currentColor",
		strokeWidth: 2,
		strokeLinecap: "round",
		strokeLinejoin: "round"
	};
})), Wm, Gm, Km = o((() => {
	Wm = /* @__PURE__ */ u(m()), Um(), Vm(), Gm = (0, Wm.forwardRef)(({ color: e = "currentColor", size: t = 24, strokeWidth: n = 2, absoluteStrokeWidth: r, className: i = "", children: a, iconNode: o, ...s }, c) => (0, Wm.createElement)("svg", {
		ref: c,
		...Hm,
		width: t,
		height: t,
		stroke: e,
		strokeWidth: r ? Number(n) * 24 / Number(t) : n,
		className: Bm("lucide", i),
		...s
	}, [...o.map(([e, t]) => (0, Wm.createElement)(e, t)), ...Array.isArray(a) ? a : [a]]));
})), qm, Jm, Ym = o((() => {
	qm = /* @__PURE__ */ u(m()), Vm(), Km(), Jm = (e, t) => {
		let n = (0, qm.forwardRef)(({ className: n, ...r }, i) => (0, qm.createElement)(Gm, {
			ref: i,
			iconNode: t,
			className: Bm(`lucide-${zm(e)}`, n),
			...r
		}));
		return n.displayName = `${e}`, n;
	};
})), Xm, Zm = o((() => {
	Ym(), Xm = Jm("Check", [["path", {
		d: "M20 6 9 17l-5-5",
		key: "1gmf2c"
	}]]);
})), Qm, $m = o((() => {
	Ym(), Qm = Jm("ChevronDown", [["path", {
		d: "m6 9 6 6 6-6",
		key: "qrunsl"
	}]]);
})), eh, th = o((() => {
	Ym(), eh = Jm("MonitorOff", [
		["path", {
			d: "M17 17H4a2 2 0 0 1-2-2V5c0-1.5 1-2 1-2",
			key: "k0q8oc"
		}],
		["path", {
			d: "M22 15V5a2 2 0 0 0-2-2H9",
			key: "cp1ac0"
		}],
		["path", {
			d: "M8 21h8",
			key: "1ev6f3"
		}],
		["path", {
			d: "M12 17v4",
			key: "1riwvh"
		}],
		["path", {
			d: "m2 2 20 20",
			key: "1ooewy"
		}]
	]);
})), nh, rh = o((() => {
	Ym(), nh = Jm("SquareTerminal", [
		["path", {
			d: "m7 11 2-2-2-2",
			key: "1lz0vl"
		}],
		["path", {
			d: "M11 13h4",
			key: "1p7l4v"
		}],
		["rect", {
			width: "18",
			height: "18",
			x: "3",
			y: "3",
			rx: "2",
			ry: "2",
			key: "1m3agn"
		}]
	]);
})), ih, ah = o((() => {
	Ym(), ih = Jm("Wrench", [["path", {
		d: "M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z",
		key: "cbrjhi"
	}]]);
})), oh, sh = o((() => {
	Ym(), oh = Jm("X", [["path", {
		d: "M18 6 6 18",
		key: "1bl5f8"
	}], ["path", {
		d: "m6 6 12 12",
		key: "d8bk6v"
	}]]);
})), ch = o((() => {
	Ym(), Zm(), $m(), th(), rh(), ah(), sh(), Km();
})), lh = o((() => {}));
// ../../../foundation/frontend/src/core/components/FormControls.tsx
function uh({ pending: e = !1, compact: t = !1, className: n = "", ...r }) {
	return /* @__PURE__ */ (0, hh.jsx)("input", {
		...r,
		"data-slot": "input",
		"data-compact": t || void 0,
		disabled: e || r.disabled,
		"aria-busy": e || r["aria-busy"],
		readOnly: r.readOnly,
		className: `cortex-input ${n}`
	});
}
function dh({ toolbar: e, inline: t = !1, pending: n = !1, compact: r = !1, className: i = "", ...a }) {
	let o = t ? "span" : "div";
	return /* @__PURE__ */ (0, hh.jsxs)(o, {
		className: "cortex-composer",
		"data-disabled": a.disabled || void 0,
		"data-compact": r || void 0,
		"data-invalid": a["aria-invalid"] || void 0,
		"aria-busy": n || void 0,
		children: [/* @__PURE__ */ (0, hh.jsx)("textarea", {
			...a,
			"data-slot": "textarea",
			"aria-busy": n || a["aria-busy"],
			readOnly: n || a.readOnly,
			className: `cortex-textarea ${i}`
		}), e && /* @__PURE__ */ (0, hh.jsx)(o, {
			className: "cortex-composer__toolbar",
			children: e
		})]
	});
}
function fh({ label: e, options: t, placeholder: n = "Select", pending: r = !1, compact: i = !1, id: a, "aria-invalid": o, "aria-describedby": s, ...c }) {
	return /* @__PURE__ */ (0, hh.jsxs)(Wf, {
		...c,
		disabled: c.disabled || r,
		children: [/* @__PURE__ */ (0, hh.jsxs)(Kf, {
			id: a,
			className: "cortex-select",
			"aria-label": e,
			"aria-invalid": o,
			"aria-describedby": s,
			"aria-busy": r || void 0,
			"data-compact": i || void 0,
			children: [/* @__PURE__ */ (0, hh.jsx)(Jf, { placeholder: n }), /* @__PURE__ */ (0, hh.jsx)(Yf, { children: /* @__PURE__ */ (0, hh.jsx)(Qm, { "aria-hidden": "true" }) })]
		}), /* @__PURE__ */ (0, hh.jsx)(Qf, { children: /* @__PURE__ */ (0, hh.jsx)($f, {
			className: "cortex-select__menu",
			position: "popper",
			sideOffset: 4,
			children: /* @__PURE__ */ (0, hh.jsx)(dp, { children: t.map((e) => /* @__PURE__ */ (0, hh.jsxs)(_p, {
				value: e.value,
				disabled: e.disabled,
				className: "cortex-select__item",
				children: [/* @__PURE__ */ (0, hh.jsx)(yp, { children: e.label }), /* @__PURE__ */ (0, hh.jsx)(xp, { children: /* @__PURE__ */ (0, hh.jsx)(Xm, { "aria-hidden": "true" }) })]
			}, e.value)) })
		}) })]
	});
}
function ph({ label: e, options: t, segmented: n = !1, className: r = "", ...i }) {
	let a = (0, mh.useId)();
	return /* @__PURE__ */ (0, hh.jsx)(ff, {
		...i,
		"aria-label": e,
		"data-segmented": n || void 0,
		className: `cortex-radio-group ${r}`,
		children: t.map((e) => /* @__PURE__ */ (0, hh.jsxs)("label", {
			className: "cortex-choice",
			htmlFor: a + e.value,
			children: [/* @__PURE__ */ (0, hh.jsx)(gf, {
				id: a + e.value,
				value: e.value,
				disabled: e.disabled,
				className: "cortex-radio",
				children: /* @__PURE__ */ (0, hh.jsx)(vf, { className: "cortex-radio__indicator" })
			}), /* @__PURE__ */ (0, hh.jsx)("span", { children: e.label })]
		}, e.value))
	});
}
var mh, hh, gh = o((() => {
	mh = /* @__PURE__ */ u(m()), om(), ch(), lh(), hh = A();
}));
// ../../../foundation/frontend/src/core/layout/balancedColumns.ts
function _h(e, t) {
	if (e.length < 2) return 1;
	let n = 1, r = Infinity, i = Infinity;
	for (let a = t; a > 1; --a) {
		let t = 0, o = 0, s = [];
		for (let n of e) {
			let e = n.getAttribute("data-size") === "wide" ? 2 : 1;
			t + e > a && (s.push({
				cards: o,
				occupied: t
			}), t = 0, o = 0), t += e, o += 1;
		}
		if (o && s.push({
			cards: o,
			occupied: t
		}), s.length === 1 && t < a) continue;
		let c = s.filter((e) => e.cards === 1 && e.occupied < a).length, l = s.map((e) => e.occupied), u = Math.max(...l) - Math.min(...l);
		if (c === 0 && u <= 1) return a;
		(c < r || c === r && u < i) && (n = a, r = c, i = u);
	}
	return n;
}
function vh(e) {
	let t = (0, yh.useRef)(null), n = (0, yh.useRef)(null), r = (0, yh.useRef)(null);
	return (0, yh.useLayoutEffect)(() => {
		let e = t.current, i = n.current, a = r.current;
		if (!e || !i || !a) return;
		let o = () => {
			let e = getComputedStyle(a).gridTemplateColumns.trim().split(/\s+/).length, t = _h(Array.from(i.children), e);
			i.style.setProperty("--balanced-columns", String(t)), i.dataset.wideEnabled = t >= 2 ? "true" : "false";
		}, s = new ResizeObserver(o);
		return s.observe(e), o(), () => s.disconnect();
	}, e), {
		frame: t,
		grid: n,
		probe: r
	};
}
var yh, bh = o((() => {
	yh = /* @__PURE__ */ u(m());
})), xh = o((() => {}));
// ../../../foundation/frontend/src/core/layout/BalancedCardGrid.tsx
function Sh({ size: e = "normal", ...t }) {
	return /* @__PURE__ */ (0, wh.jsx)("div", {
		...t,
		"data-size": e
	});
}
function Ch({ children: e, compact: t = !1 }) {
	let { frame: n, grid: r, probe: i } = vh([e]);
	return /* @__PURE__ */ (0, wh.jsxs)("div", {
		ref: n,
		className: "cortex-balanced-card-frame",
		"data-compact": t || void 0,
		children: [/* @__PURE__ */ (0, wh.jsx)("div", {
			ref: i,
			className: "cortex-balanced-card-probe",
			"aria-hidden": "true"
		}), /* @__PURE__ */ (0, wh.jsx)("div", {
			ref: r,
			className: "cortex-balanced-card-grid",
			children: e
		})]
	});
}
var wh, Th = o((() => {
	bh(), xh(), wh = A();
}));
// src/format/stateTone.ts
function Eh(e) {
	return e && Nh[e] || "quiet";
}
function Dh(e) {
	return e ? Ph[e] : void 0;
}
function Oh(e) {
	return e && Fh[e] || "quiet";
}
function kh(e) {
	return e && Ih[e] || "quiet";
}
function Ah(e) {
	return e && Lh[e] || "agent";
}
function jh(e) {
	return e && Rh[e] || "quiet";
}
var Mh, Nh, Ph, Fh, Ih, Lh, Rh, zh = o((() => {
	Mh = "not reported", Nh = {
		working: "ok",
		active: "ok",
		reviewing: "frost",
		starting: "frost",
		queued: "violet",
		paused: "violet",
		idle: "quiet",
		offline: "quiet",
		completed: "ok",
		resolved: "ok",
		attention: "warning",
		unknown: "warning",
		rework: "sodium",
		stalled: "critical",
		stalling: "warning",
		stuck: "critical",
		blocked: "critical"
	}, Ph = {
		working: "working",
		active: "working",
		reviewing: "reviewing",
		review: "reviewing",
		starting: "starting",
		queued: "queued",
		open: "queued",
		claimed: "queued",
		in_progress: "working",
		paused: "paused",
		deferred: "paused",
		idle: "idle",
		offline: "offline",
		completed: "completed",
		resolved: "completed",
		attention: "attention",
		rework: "rework",
		stalled: "stalled",
		stalling: "attention",
		stuck: "stalled",
		blocked: "blocked"
	}, Fh = {
		online: "ok",
		offline: "quiet",
		active: "ok",
		live: "ok",
		connected: "ok",
		ready: "ok",
		healthy: "ok",
		working: "ok",
		resolved: "ok",
		completed: "ok",
		open: "violet",
		claimed: "violet",
		in_progress: "frost",
		review: "frost",
		reviewing: "frost",
		documentation: "frost",
		sync: "frost",
		paused: "warning",
		deferred: "warning",
		warning: "warning",
		stale: "warning",
		attention: "warning",
		rework: "sodium",
		critical: "critical",
		blocked: "critical",
		stalled: "critical",
		stuck: "critical",
		stalling: "warning",
		dead: "critical",
		failed: "critical",
		retired: "quiet",
		superseded: "quiet",
		archived: "quiet",
		unknown: "warning"
	}, Ih = {
		Kitty: "violet",
		Process: "frost"
	}, Lh = {
		advisor: "advisor",
		platform: "maestro",
		engineering: "builder",
		builder: "builder",
		reviewer: "reviewer",
		documentation: "docs",
		transformation: "skill",
		aggregation: "queue",
		exhibition: "exhibition",
		behavior: "behavior"
	}, Rh = {
		ok: "ok",
		warning: "warning",
		critical: "critical",
		frost: "frost",
		sodium: "sodium",
		violet: "violet",
		quiet: "quiet"
	};
})), Bh, Vh, Hh, Uh, Wh, Gh, Kh, qh = o((() => {
	Bh = {
		name: "Divergent Cortex",
		context: "Foundation"
	}, Vh = { dir: "../foundation" }, Hh = "../../../", Uh = "myelindrite", Wh = {
		tagline: "On the threshold of discovery",
		doors: [
			{
				id: "palimpsest",
				display_name: "Palimpsest",
				href: "../palimpsest/",
				light: "threshold",
				action: "Discover"
			},
			{
				id: "synapse",
				display_name: "Synapse",
				href: "../synapse/",
				light: "frost",
				action: "Transcend"
			},
			{
				id: "myelindrite",
				display_name: "MyelinDrite",
				href: "../myelindrite/",
				light: "verdant",
				action: "Ignite"
			},
			{
				id: "axon",
				display_name: "Axon",
				href: "../axon/",
				light: "sodium",
				action: "Converge"
			},
			{
				id: "telemetry",
				display_name: "Telemetry",
				href: "../telemetry/",
				light: "nebula",
				action: "Kindle"
			}
		]
	}, Gh = [
		{
			door: "palimpsest",
			id: "usage",
			title: "Usage",
			href: "../palimpsest/?area=usage"
		},
		{
			door: "palimpsest",
			id: "quotas",
			title: "Quotas",
			href: "../palimpsest/?area=quotas"
		},
		{
			door: "palimpsest",
			id: "archive",
			title: "Archive",
			href: "../palimpsest/?area=archive"
		},
		{
			door: "palimpsest",
			id: "pipeline",
			title: "Pipeline",
			href: "../palimpsest/?area=pipeline"
		},
		{
			door: "palimpsest",
			id: "system",
			title: "System",
			href: "../palimpsest/?area=system"
		},
		{
			door: "synapse",
			id: "watch",
			title: "Plexus",
			href: "../synapse/"
		},
		{
			door: "synapse",
			id: "fleet",
			title: "Fleet",
			href: "../synapse/?open=fleet"
		},
		{
			door: "synapse",
			id: "tasks",
			title: "Tasks",
			href: "../synapse/?open=tasks"
		},
		{
			door: "synapse",
			id: "advisor",
			title: "Advisor",
			href: "../synapse/?open=advisor"
		},
		{
			door: "synapse",
			id: "roadmap",
			title: "Roadmap",
			href: "../synapse/?open=roadmap"
		},
		{
			door: "synapse",
			id: "performance",
			title: "Agent performance",
			href: "../synapse/?open=performance"
		},
		{
			door: "synapse",
			id: "requests",
			title: "Requests & research",
			href: "../synapse/?open=requests"
		},
		{
			door: "synapse",
			id: "settings",
			title: "Settings",
			href: "../synapse/?open=settings"
		},
		{
			door: "synapse",
			id: "system",
			title: "System",
			href: "../synapse/?open=system"
		},
		{
			door: "myelindrite",
			id: "launch",
			title: "Launch",
			href: "../myelindrite/"
		},
		{
			door: "axon",
			id: "operations",
			title: "Operations",
			href: "../axon/"
		},
		{
			door: "telemetry",
			id: "overview",
			title: "Overview",
			href: "../telemetry/"
		},
		{
			door: "telemetry",
			id: "cpu",
			title: "CPU",
			href: "../telemetry/?area=cpu"
		},
		{
			door: "telemetry",
			id: "gpu",
			title: "GPU",
			href: "../telemetry/?area=gpu"
		},
		{
			door: "telemetry",
			id: "disk",
			title: "Disk",
			href: "../telemetry/?area=disk"
		},
		{
			door: "telemetry",
			id: "thermals",
			title: "Thermals",
			href: "../telemetry/?area=thermals"
		},
		{
			door: "telemetry",
			id: "processes",
			title: "Processes",
			href: "../telemetry/?area=processes"
		},
		{
			door: "telemetry",
			id: "lab",
			title: "Model lab",
			href: "../telemetry/?area=lab"
		}
	], Kh = {
		site: Bh,
		foundation: Vh,
		home: Hh,
		home_door: Uh,
		portal: Wh,
		pages: Gh
	};
})), Jh, Yh, Xh, Zh, Qh, $h, eg, tg, ng, rg, ig, ag, og, sg, cg, lg, ug, dg, fg, pg, mg, hg, gg, _g, vg, yg, bg, xg, Sg, Cg, wg, Tg, Eg, Dg, Og, kg, Ag, jg, Mg, Ng, Pg, Fg, Ig = o((() => {
	Jh = {
		button: "What do these figures mean?",
		warning: "Example rates are not verified against the provider formula. Do not use them to judge performance.",
		meaning: "Each row shows example figures for resolved tasks. These are sample data, not live results.",
		rate: "The provider calculates its no-rework rate as tasks with a recorded pass and no recorded rework divided by tasks with a recorded pass, multiplied by 100 and rounded to one decimal. The sample rates do not match that definition.",
		pass: "Recorded pass counts resolved tasks with at least one recorded PASS. It does not mean all other tasks were never reviewed.",
		clean: "No rework counts resolved tasks with a recorded PASS and no recorded REWORK verdict.",
		reviews: "Reviews per task is the average number of entries into review for resolved tasks. Rework per task is the average number of recorded REWORK verdicts.",
		times: "Created and claimed times are averages to resolution. Claimed time includes any idle time.",
		missing: "Total pass and failed review verdicts, the time range, and freshness are not reported in these examples.",
		source: "Provider definition: task efficiency summary view. This showcase uses configured examples; the provider route is not connected.",
		warning_label: "Example rates need verification",
		example_label: "First example: no rework / recorded pass / displayed rate",
		summary_warning: "Example rates do not match the provider formula.",
		summary_source: "Sample values · not live",
		example_title: "Example row",
		example_result: "Displayed rate",
		rate_details: "How the rate works",
		metric_details: "Other measurements",
		source_details: "Source and limitations",
		title: "Task efficiency",
		status: "captured sample",
		route: "GET /api/synapse/agents?view=performance&project_path=/srv/fleet/cortex-plugins/myelindrite",
		sql_view: "public.v_agent_performance",
		shows: "The agent performance response supplies every figure and the first-pass rate. A dash means the response did not report the figure. The page calculates nothing.",
		read: "Captured agent performance, not a live reading.",
		filters: "One row per agent_persona, project_path and model_provider. This capture is narrowed to project_path /srv/fleet/cortex-plugins/myelindrite.",
		formula: "first_pass_rate_pct = round(100.0 * first_pass_tasks / NULLIF(reviewed_completed_tasks, 0), 1)\navg_review_iterations = round(review_rounds_total / NULLIF(reviewed_completed_tasks, 0), 2)\navg_completion_seconds = round(completion_seconds_total / NULLIF(completion_timed_tasks, 0))::bigint\navg_completion_time = fn_humanize_seconds(avg_completion_seconds)\nobserved_runtime = fn_humanize_seconds(observed_seconds)",
		freshness: "Captured 2026-11-21.",
		caveats: [
			"first_pass_rate_pct is not reported when no reviewed task exists.",
			"review_rounds_total, completion_seconds_total and completion_timed_tasks are the operands behind avg_review_iterations and avg_completion_seconds; the view does not return them, so their values cannot be shown. Provider gap.",
			"project_name and project_color are values carried with this capture, not columns the performance view computes.",
			"The served values are the first row of this capture, shown as an example."
		],
		fields: [
			{
				name: "agent_persona",
				meaning: "The agent persona this row counts. A row with no matched identity reads unmapped."
			},
			{
				name: "project_path",
				meaning: "The project path this row counts."
			},
			{
				name: "project_name",
				meaning: "The project display name carried with this capture."
			},
			{
				name: "project_color",
				meaning: "The project color token carried with this capture."
			},
			{
				name: "model_provider",
				meaning: "The provider of the agent's model, as fn_agent_provider reports it."
			},
			{
				name: "launches",
				meaning: "Recorded launches for this persona, project and provider."
			},
			{
				name: "launches_that_ran",
				meaning: "Launches recorded as having run."
			},
			{
				name: "failed_launches",
				meaning: "Launches recorded with a failed status."
			},
			{
				name: "observed_seconds",
				meaning: "Observed run seconds summed over the launches."
			},
			{
				name: "observed_runtime",
				meaning: "observed_seconds formatted by fn_humanize_seconds."
			},
			{
				name: "first_launched_at",
				meaning: "Earliest recorded launch time."
			},
			{
				name: "last_launched_at",
				meaning: "Latest recorded launch time."
			},
			{
				name: "tasks_completed",
				meaning: "Resolved tasks attributed to this persona, project and provider."
			},
			{
				name: "reviewed_completed_tasks",
				meaning: "Resolved tasks that went through at least one review round."
			},
			{
				name: "first_pass_tasks",
				meaning: "Resolved tasks whose first review round ended PASS."
			},
			{
				name: "first_pass_rate_pct",
				meaning: "first_pass_tasks as a percentage of reviewed_completed_tasks, rounded to one decimal."
			},
			{
				name: "rework_rounds",
				meaning: "Rework rounds recorded on this persona's tasks."
			},
			{
				name: "avg_review_iterations",
				meaning: "review_rounds_total divided by reviewed_completed_tasks, rounded to two decimals."
			},
			{
				name: "avg_completion_seconds",
				meaning: "Average claimed-to-resolved seconds over tasks with a recorded completion, rounded to a whole second."
			},
			{
				name: "avg_completion_time",
				meaning: "avg_completion_seconds formatted by fn_humanize_seconds."
			}
		]
	}, Yh = {
		title: "Fleet agent detail",
		status: "captured post_api",
		capture: "agents",
		route: "GET /api/synapse/agents?view=roster&project_path=<project_path>&only_online=true",
		sql_view: "agents + v_advisor_reachability",
		shows: "One online seat: who it is, whether it is live, what it is doing, and which provider and project it serves.",
		read: "Check whether the seat is live, working or needing attention, and which provider and project it serves.",
		filters: "Capture file config/data/post_api/agents.json, keys roster.items and roster_by_project.<project_path>.items, looked up by agent_id. Online seats only.",
		formula: "Reported directly by read_roster from the agents table, surface resolver and v_advisor_reachability; no client calculation.",
		freshness: "Captured in run {run}.",
		caveats: ["Offline seats are absent because the capture ran with only_online=true; GET /api/synapse/agents?view=roster&only_online=false is not captured."],
		fields: [
			{
				name: "agent_id",
				meaning: "Unique registered Synapse seat identifier."
			},
			{
				name: "display_name",
				meaning: "Human-readable name served for the seat."
			},
			{
				name: "model_provider",
				meaning: "Model provider string reported for this seat."
			},
			{
				name: "role",
				meaning: "Registered fleet role for this seat."
			},
			{
				name: "activity",
				meaning: "Server-derived current activity state (working, reviewing, idle, stalled, unknown, offline)."
			},
			{
				name: "status",
				meaning: "Connection status reported by Synapse (online or offline)."
			},
			{
				name: "project_path",
				meaning: "Workspace directory the seat is bound to."
			},
			{
				name: "surface",
				meaning: "Runtime terminal surface resolved for the seat (Kitty or Process)."
			}
		]
	}, Xh = {
		title: "Identity",
		status: "captured post_api",
		capture: "agents",
		route: "GET /api/synapse/agents?view=roster&project_path=<project_path>&only_online=true",
		sql_view: "agents + v_advisor_reachability",
		shows: "Who the seat is: its model provider, role, terminal surface and whether the advisor can reach it.",
		read: "Confirm provider identity, fleet role and whether the seat can receive advisor traffic.",
		filters: "Capture file config/data/post_api/agents.json, the seat's roster row.",
		formula: "Reported directly by read_roster and v_advisor_reachability; no client calculation.",
		freshness: "Captured in run {run}.",
		caveats: [],
		fields: [
			{
				name: "agent_id",
				meaning: "Canonical Synapse seat identifier."
			},
			{
				name: "model_provider",
				meaning: "Model provider string for this seat."
			},
			{
				name: "role",
				meaning: "Seat role recorded at registration."
			},
			{
				name: "surface",
				meaning: "Resolved runtime surface (Kitty or Process)."
			},
			{
				name: "advisor_reachable",
				meaning: "Whether v_advisor_reachability marks this seat reachable as an advisor."
			}
		]
	}, Zh = {
		title: "Liveness",
		status: "captured post_api",
		capture: "agents",
		route: "GET /api/synapse/agents?view=roster&project_path=<project_path>&only_online=true | GET /api/synapse/agents?view=readiness&agent_id=<agent_id>",
		sql_view: "agents (roster) + check_agent_readiness (readiness)",
		shows: "Whether the seat is connected, its lifecycle, when it was last seen and whether it can take tool calls.",
		read: "Verify whether the seat's process binding is live and ready to accept tool calls.",
		filters: "Capture file config/data/post_api/agents.json, keys roster, readiness and readiness_by_project, looked up by agent_id.",
		formula: "Reported directly by the server; no client calculation or timezone conversion.",
		freshness: "Captured in run {run}.",
		caveats: ["The capture reads readiness for one seed seat per project; other seats show UNSERVED."],
		fields: [
			{
				name: "status",
				meaning: "Online or offline registration status."
			},
			{
				name: "lifecycle",
				meaning: "Seat lifecycle state (active or archived)."
			},
			{
				name: "runtime_presence",
				meaning: "Process binding presence derived on the server."
			},
			{
				name: "last_seen_display",
				meaning: "Last heartbeat timestamp formatted at ingestion in local time."
			},
			{
				name: "ready",
				meaning: "Boolean MCP initialization readiness when readiness was captured for this seat."
			},
			{
				name: "reason",
				meaning: "Readiness reason string returned by check_agent_readiness."
			},
			{
				name: "reservation_id",
				meaning: "Active launcher reservation identifier when served."
			}
		]
	}, Qh = {
		title: "Current work",
		status: "captured post_api",
		capture: "agents",
		route: "GET /api/synapse/agents?view=roster&project_path=<project_path>&only_online=true",
		sql_view: "agents + seat_relief",
		shows: "What the seat is doing now, why it needs attention, and which tasks it holds.",
		read: "See what the seat is actively doing or why terminal observation is unavailable.",
		filters: "Capture file config/data/post_api/agents.json, the seat's roster row.",
		formula: "Reported directly by list_agents_page and seat_relief.relief_summary; no client calculation.",
		freshness: "Captured in run {run}.",
		caveats: ["activity_reason.task_id is the task the activity note names; relief.task_ids are the tasks the seat holds. They are shown separately."],
		fields: [
			{
				name: "activity",
				meaning: "Current activity label reported by the roster."
			},
			{
				name: "activity_group",
				meaning: "Server activity bucket (active, attention, idle, offline)."
			},
			{
				name: "last_activity_tool",
				meaning: "Most recent Synapse MCP tool invoked by the seat."
			},
			{
				name: "activity_reason",
				meaning: "Object holding code, summary and task_id when the server annotates activity."
			},
			{
				name: "relief",
				meaning: "Server relief summary including task_ids currently held by the seat."
			}
		]
	}, $h = {
		title: "Version",
		status: "captured post_api",
		capture: "agents",
		route: "GET /api/synapse/agents?view=roster&project_path=<project_path>&only_online=true",
		sql_view: "agents",
		shows: "The release the seat is running, its seat key, instance number and divergence count.",
		read: "Spot seats running an older release version or with non-zero diverged_count.",
		filters: "Capture file config/data/post_api/agents.json, the seat's roster row.",
		formula: "Reported directly from the agents record; no client calculation.",
		freshness: "Captured in run {run}.",
		caveats: [],
		fields: [
			{
				name: "running_version",
				meaning: "Loaded release changelog slot reported at seat launch."
			},
			{
				name: "seat_key",
				meaning: "Stable seat family key across instances."
			},
			{
				name: "instance_no",
				meaning: "Numeric instance counter for this seat family."
			},
			{
				name: "diverged_count",
				meaning: "Count of version or state divergences recorded by the server."
			}
		]
	}, eg = {
		title: "Observed work and tokens",
		status: "captured post_api",
		capture: "agents",
		route: "GET /api/synapse/agents?view=tokens&agent_id=<agent_id>",
		sql_view: "public.v_agent_token_performance",
		shows: "The tasks this seat worked, resolved and had reviewed, and the tokens Palimpsest has bound to it.",
		read: "Review token consumption and task throughput attributed to this specific seat.",
		filters: "Capture file config/data/post_api/agents.json, keys tokens and tokens_by_project, looked up by agent_id.",
		formula: "Aggregated in SQL view public.v_agent_token_performance over agent_token_intervals and task work records; no client arithmetic.",
		freshness: "Captured in run {run}.",
		caveats: ["The capture reads tokens for one seed seat per project; other seats show UNSERVED.", "assigned_total_tokens_observed_sum and assigned_output_tokens_observed_sum are null when Palimpsest has not yet bound token intervals to this seat."],
		fields: [
			{
				name: "assigned_total_tokens_observed_sum",
				meaning: "Observed total tokens summed across task-assigned intervals."
			},
			{
				name: "assigned_output_tokens_observed_sum",
				meaning: "Observed output tokens summed across task-assigned intervals."
			},
			{
				name: "tasks_worked",
				meaning: "Distinct tasks this seat submitted work against."
			},
			{
				name: "tasks_resolved",
				meaning: "Tasks resolved by this seat."
			},
			{
				name: "tasks_reviewed",
				meaning: "Tasks owned by this seat that entered review."
			},
			{
				name: "rework_submissions",
				meaning: "Rework submissions recorded for this seat."
			},
			{
				name: "work_submissions",
				meaning: "Total work receipts recorded by this seat."
			},
			{
				name: "active_work_seconds",
				meaning: "Server-summed active work seconds for this seat."
			}
		]
	}, tg = {
		title: "Owned tasks",
		status: "unserved in capture",
		tone: "warning",
		route: "GET /api/synapse/tasks?view=list&project_path=<project_path>&owner_id=<agent_id>",
		sql_view: "fn_task_list_read",
		shows: "The tasks this seat owns. This is ownership, not a history of what the seat executed.",
		read: "Inspect the tasks assigned to this seat, filtered by the server.",
		filters: "Capture file config/data/post_api/tasks.json. The per-owner list read is not captured.",
		formula: "Server-filtered task list keyed by project_path and owner_id; the page does not filter task lists.",
		freshness: "Not captured.",
		caveats: ["UNSERVED in capture: config/data/post_api/tasks.json does not hold the list read with both project_path and owner_id.", "The route serves total, not available."],
		fields: [
			{
				name: "returned",
				meaning: "Task rows returned in this page."
			},
			{
				name: "total",
				meaning: "Matching tasks the server counted."
			},
			{
				name: "complete",
				meaning: "True when all matching tasks fit in this response."
			}
		]
	}, ng = {
		title: "Advisor",
		status: "unserved in capture",
		tone: "warning",
		route: "GET /api/synapse/advisor?view=agents",
		sql_view: "agents (role advisor, online) + v_advisor_reachability",
		shows: "The advisor is one role that serves every project. A message to it goes to every live advisor seat.",
		read: "The header names the role once. The seats card lists who currently holds it, when a read supplies them.",
		filters: "No advisor read is captured in config/data/post_api.",
		formula: "No calculation.",
		freshness: "Not captured.",
		caveats: ["Advisor reads need an operator session, so the capture run does not request them."],
		fields: [{
			name: "agents",
			meaning: "The live advisor seats the read returns."
		}]
	}, rg = {
		title: "Live advisor seats",
		status: "unserved in capture",
		tone: "warning",
		route: "GET /api/synapse/advisor?view=agents",
		sql_view: "agents (role advisor, online) + v_advisor_reachability",
		shows: "Every seat that currently holds the advisor role.",
		read: "All listed seats receive a message sent to the advisor.",
		filters: "With no project_path the server lists live advisors across every project. Not captured.",
		formula: "No calculation.",
		freshness: "Not captured.",
		caveats: ["The read needs an operator session."],
		fields: [
			{
				name: "agent_id",
				meaning: "The advisor seat's identifier."
			},
			{
				name: "display_name",
				meaning: "The seat's served name."
			},
			{
				name: "activity",
				meaning: "What the seat is doing now."
			},
			{
				name: "runtime_presence",
				meaning: "Whether the seat's process is present."
			},
			{
				name: "advisor_reachable",
				meaning: "Whether the seat can be reached as an advisor."
			},
			{
				name: "routing_suppressed",
				meaning: "Whether the operator has stopped routing to the seat."
			}
		]
	}, ig = {
		title: "Conversation",
		status: "unserved in capture",
		tone: "warning",
		route: "GET /api/synapse/advisor?view=conversation",
		sql_view: "inbox_messages",
		shows: "Messages between you and the advisor, and the box for a new message.",
		read: "The send button prepares a showcase message and delivers nothing.",
		filters: "The served read is scoped to one project's advisors. No global read exists, and none is captured. The topic choices come from the Watch topics capture and are not an advisor read.",
		formula: "No calculation.",
		freshness: "Not captured.",
		caveats: ["The read needs an operator session.", "Its history is keyed to a project, which does not match a global advisor."],
		fields: [
			{
				name: "message_id",
				meaning: "The message's identifier."
			},
			{
				name: "sender_id",
				meaning: "Who sent it."
			},
			{
				name: "recipient_id",
				meaning: "Who it was sent to."
			},
			{
				name: "body",
				meaning: "The message text."
			},
			{
				name: "kind",
				meaning: "The message kind."
			},
			{
				name: "created_at",
				meaning: "When it was sent."
			}
		]
	}, ag = {
		title: "Attention",
		status: "wrong semantics",
		route: "GET /api/synapse/advisor?view=attention&project_path=<project_path>",
		sql_view: "fn_advisor_attention_read",
		shows: "Unacknowledged attention messages the advisor has raised to you.",
		read: "A global list would show everything waiting on you, whichever project raised it.",
		filters: "The served read requires one project_path. No global read exists, and none is captured.",
		formula: "The SQL function splits messages into the active session and earlier ones.",
		freshness: "Not captured.",
		caveats: ["A single project's list does not answer for a global advisor."],
		fields: [
			{
				name: "current",
				meaning: "Attention messages from the active session."
			},
			{
				name: "earlier",
				meaning: "Attention messages from earlier sessions."
			},
			{
				name: "returned",
				meaning: "Messages in this response."
			},
			{
				name: "available",
				meaning: "Messages the server counted."
			},
			{
				name: "complete",
				meaning: "True when all of them are in this response."
			}
		]
	}, og = {
		title: "Authority",
		status: "unserved in capture",
		tone: "warning",
		route: "GET /api/synapse/advisor?view=capabilities&agent_id=<agent_id>",
		sql_view: null,
		shows: "What an advisor seat is allowed to do.",
		read: "Authority is held per seat. This page shows it only as served and changes nothing.",
		filters: "One read per advisor seat. Not captured.",
		formula: "No calculation.",
		freshness: "Not captured.",
		caveats: ["The read needs an operator session."],
		fields: [{
			name: "agent_id",
			meaning: "The advisor seat."
		}, {
			name: "capabilities",
			meaning: "The capabilities recorded for the seat."
		}]
	}, sg = {
		title: "Roadmap",
		status: "unserved in capture",
		tone: "warning",
		capture: "fleet",
		route: "GET /api/synapse/projects?view=roadmap&project_path=<project_path>",
		sql_view: "v_project_roadmap_summary",
		shows: "Where each project stands: progress, milestones, blockers, next steps and recent decisions.",
		read: "Only the decisions are captured today. Each other panel names the read it waits for.",
		filters: "Decisions come from config/data/post_api/fleet.json, key decisions (run {run}). The roadmap view is not captured.",
		formula: "No calculation on the page.",
		freshness: "Decisions captured in run {run}.",
		caveats: ["The running service refuses view=roadmap with a 400, so no roadmap record is captured."],
		fields: [
			{
				name: "stage",
				meaning: "The project's current phase."
			},
			{
				name: "resolved_pct",
				meaning: "Share of tasks resolved, as the SQL view computes it."
			},
			{
				name: "approval_required",
				meaning: "Whether the roadmap waits for approval."
			}
		]
	}, cg = {
		title: "Progress and approval",
		status: "captured post_api",
		route: "GET /api/synapse/projects?view=roadmap&project_path=<project_path>",
		sql_view: "v_project_roadmap_summary",
		shows: "Resolved share, blocker count, tasks in review and whether approval is pending.",
		read: "One project at a time, the counts exactly as the roadmap read serves them.",
		filters: "Capture file config/data/post_api/projects.json, view roadmap: one read per captured project. Choose the project above the cards.",
		formula: "The SQL view computes every count and share.",
		freshness: "Captured in run {run}.",
		caveats: [],
		fields: [
			{
				name: "resolved_pct",
				meaning: "Share of tasks resolved."
			},
			{
				name: "blocker_count",
				meaning: "Tasks in rework. It does not count real blockers."
			},
			{
				name: "in_review_count",
				meaning: "Tasks in review."
			},
			{
				name: "approval_required",
				meaning: "Whether approval is pending."
			}
		],
		capture: "projects"
	}, lg = {
		title: "Milestones",
		status: "captured post_api",
		route: "GET /api/synapse/projects?view=roadmap&project_path=<project_path>",
		sql_view: "v_project_roadmap_summary",
		shows: "Each named milestone and how many of its tasks are resolved.",
		read: "The milestones the roadmap read serves for the chosen project; an empty list says it serves none.",
		filters: "Capture file config/data/post_api/projects.json, view roadmap: one read per captured project. Choose the project above the cards.",
		formula: "The SQL view groups tasks by milestone.",
		freshness: "Captured in run {run}.",
		caveats: ["No milestone is captured."],
		fields: [{
			name: "milestones",
			meaning: "Milestone name with total_tasks, resolved_tasks and resolved_pct."
		}],
		capture: "projects"
	}, ug = {
		title: "Blocking forward movement",
		status: "wrong semantics",
		route: "GET /api/synapse/projects?view=roadmap&project_path=<project_path>",
		sql_view: "v_project_roadmap_summary",
		shows: "What stops a project from moving forward.",
		read: "The served list is rework tasks. A task in rework is being fixed and is not a blocker.",
		filters: "The view lists at most 10 rework tasks.",
		formula: "blocker_count counts every task with status rework.",
		freshness: "Not captured.",
		caveats: ["A read of real dependencies does not exist."],
		fields: [{
			name: "blocker_count",
			meaning: "Count of rework tasks."
		}, {
			name: "blocking_items",
			meaning: "Rework tasks, capped at 10."
		}]
	}, dg = {
		title: "Next steps",
		status: "captured post_api",
		route: "GET /api/synapse/projects?view=roadmap&project_path=<project_path>",
		sql_view: "v_project_roadmap_summary",
		shows: "The work in hand for each project.",
		read: "The current_work rows the roadmap read serves for the chosen project.",
		filters: "Capture file config/data/post_api/projects.json, view roadmap: one read per captured project. Choose the project above the cards.",
		formula: "No calculation on the page.",
		freshness: "Captured in run {run}.",
		caveats: ["There is no served assign action, so no assign control is shown."],
		fields: [{
			name: "current_work",
			meaning: "Tasks the view lists as current work."
		}],
		capture: "projects"
	}, fg = {
		title: "Recent decisions",
		status: "captured post_api",
		capture: "fleet",
		route: "GET /api/synapse/fleet?view=decisions&project_path=<project_path>",
		sql_view: null,
		shows: "The latest recorded decisions of one project, with who recorded each and when.",
		read: "Read decision opens the rationale, consequences and source message.",
		filters: "Capture file config/data/post_api/fleet.json, key decisions: one project's first page.",
		formula: "No calculation. returned, available and complete are served.",
		freshness: "Captured in run {run}.",
		caveats: ["This is one page. complete=false means more decisions exist."],
		fields: [
			{
				name: "returned",
				meaning: "Decisions in this page."
			},
			{
				name: "available",
				meaning: "Decisions the server counted."
			},
			{
				name: "complete",
				meaning: "True when all of them are in this page."
			}
		]
	}, pg = {
		title: "Fleet",
		status: "captured post_api",
		capture: "agents",
		route: "GET /api/synapse/agents?view=roster&project_path=<project_path>&only_online=true",
		sql_view: "agents + v_advisor_reachability",
		shows: "Every online seat in the fleet: who it is, whether it is live, and what task it is on.",
		read: "Each card is one seat. The top line is the agent and its instance, in its provider's colour and mark, then the status icon and the working or silent counter: how long since the terminal or a tool call last moved. Under it: project, role and provider. A seat holding a task shows the task number, its status and its review count. Terminal and Tools are the two signals Synapse watches: whether the tmux frame changed and whether the seat made a tool call, each with eight bars for the last two minutes and its served label and age. The last line is Context, the share of the context window in use, coloured by its served band, with tokens per minute beside it. A Not monitored seat is a desktop or VS Code (Marauder) seat that Synapse does not watch, so it shows identity only. Hover the status for the activity and any served note, Terminal and Tools for what they watch and the last tool.",
		filters: "Capture file config/data/post_api/agents.json, keys roster.items and roster_by_project.<project_path>.items. Online seats only.",
		formula: "Reported directly by the roster read; no client calculation.",
		freshness: "Captured in run {run}.",
		caveats: ["Offline seats are absent because the capture ran with only_online=true.", "Illustrative: name_project, name_agent, name_instance, name_provider, seat_kind, quiet_display, quiet_value_state, terminal_frame_samples, tool_call_samples, the terminal and tool signals on seats fleet.json does not cover, task_status, task_review_attempts, tokens_per_minute_display, tokens_total_display, context_used_percent, context_used_percent_display and context_used_percent_value_state are not served by the roster view yet; agents.json carries stand-ins listed under its illustrative key. The Terminal and Tools signals for four seats are copied from fleet.json frames."],
		fields: [
			{
				name: "agent_id",
				meaning: "Unique registered Synapse seat identifier; read by assistive text and selection."
			},
			{
				name: "name_project",
				meaning: "Project part of agent_id."
			},
			{
				name: "name_agent",
				meaning: "Agent part of agent_id."
			},
			{
				name: "name_instance",
				meaning: "Instance part of agent_id (i34); absent for single-instance seats."
			},
			{
				name: "name_provider",
				meaning: "Provider part of agent_id."
			},
			{
				name: "activity",
				meaning: "Served activity state of the seat; it picks the status icon."
			},
			{
				name: "seat_kind",
				meaning: "monitored for seats Synapse watches; marauder for desktop and VS Code seats it does not, which show identity and Not monitored only."
			},
			{
				name: "quiet_display",
				meaning: "Working or silent counter: working with the youngest fresh signal age, otherwise silent with the youngest age."
			},
			{
				name: "quiet_value_state",
				meaning: "Band of the counter: good while working; while silent, warning on a seat holding a task and critical at two minutes or more, info on an idle seat."
			},
			{
				name: "activity_reason.task_id",
				meaning: "Task the seat holds; shown as its number only."
			},
			{
				name: "task_status",
				meaning: "Served status of that task (open, in_progress, rework)."
			},
			{
				name: "task_review_attempts",
				meaning: "Served review count of that task; shown when above zero."
			},
			{
				name: "terminal_movement_label",
				meaning: "Terminal signal from the tmux watcher: Active when the frame changed, Unchanged when it did not, Observing before the first comparison."
			},
			{
				name: "terminal_movement_age_display",
				meaning: "Time since the terminal frame last changed."
			},
			{
				name: "terminal_movement_value_state",
				meaning: "Band of the terminal signal."
			},
			{
				name: "terminal_frame_samples",
				meaning: "Eight 15-second samples over the last two minutes, oldest first: 1 when the frame changed."
			},
			{
				name: "tool_activity_label",
				meaning: "Tool signal from the tool-call watcher, with the same labels as Terminal."
			},
			{
				name: "tool_activity_age_display",
				meaning: "Time since the seat's last tool call."
			},
			{
				name: "tool_activity_value_state",
				meaning: "Band of the tool signal."
			},
			{
				name: "tool_call_samples",
				meaning: "Eight 15-second samples over the last two minutes, oldest first: 1 when a tool call was recorded."
			},
			{
				name: "tool_last_name",
				meaning: "Last tool the seat called, shown on hover."
			},
			{
				name: "tokens_per_minute_display",
				meaning: "Served token rate."
			},
			{
				name: "tokens_total_display",
				meaning: "Served token total."
			},
			{
				name: "activity_reason",
				meaning: "Served task number and title, code and summary of what the seat is doing."
			},
			{
				name: "context_used_percent",
				meaning: "Share of the seat's context window in use, 0 to 100; it fills the Context bar."
			},
			{
				name: "context_used_percent_display",
				meaning: "The same share as display text (62%)."
			},
			{
				name: "context_used_percent_value_state",
				meaning: "Band of the context share (good, warning, critical); it colours the bar and the percent."
			}
		]
	}, mg = {
		title: "System",
		status: "captured post_api",
		capture: "fleet",
		route: "GET /api/synapse/fleet?view=services",
		sql_view: "not reported",
		shows: "The Synapse services, their run state, transport and memory.",
		read: "One row per service, as the server sends them.",
		filters: "Capture file config/data/post_api/fleet.json, key services.services.",
		formula: "No calculation on the page.",
		freshness: "Captured in run {run}.",
		caveats: ["Service controls are not offered on this site.", "GET /api/synapse/fleet?view=health answered 503 (projection not installed), so no health summary is captured."],
		fields: [
			{
				name: "status",
				meaning: "Served run state of the service."
			},
			{
				name: "transport",
				meaning: "How the service talks to the rest of Synapse."
			},
			{
				name: "memory_mb",
				meaning: "Resident memory the service reported, in megabytes."
			}
		]
	}, hg = {
		title: "Settings",
		status: "captured post_api",
		capture: "projects",
		route: "GET /api/synapse/projects?view=auto-sync|auto-wait|review-dispatch|documentation-dispatch|quota-override&project_path=<project_path>",
		sql_view: "not reported",
		shows: "Each project's served switches: auto sync, auto wait, review dispatch, documentation dispatch and the review quota override.",
		read: "One row per project; each well is one served switch, on or off.",
		filters: "Capture file config/data/post_api/projects.json: each settings view holds one read per captured project.",
		formula: "No calculation on the page.",
		freshness: "Captured in run {run}.",
		caveats: ["Read only. Settings change in Synapse itself, not from this site."],
		fields: [
			{
				name: "auto_sync_enabled",
				meaning: "The switch the auto-sync view serves for the project."
			},
			{
				name: "auto_wait_enabled",
				meaning: "The switch the auto-wait view serves for the project."
			},
			{
				name: "review_dispatch_enabled",
				meaning: "The switch the review-dispatch view serves for the project."
			},
			{
				name: "documentation_dispatch_enabled",
				meaning: "The switch the documentation-dispatch view serves for the project."
			},
			{
				name: "review_quota_override_enabled",
				meaning: "The switch the quota-override view serves for the project."
			}
		]
	}, gg = {
		title: "Agent performance",
		status: "captured post_api",
		capture: "agents",
		route: "GET /api/synapse/agents?view=scoreboard",
		sql_view: "v_agent_scoreboard",
		shows: "How many output tokens each agent persona and provider spends to resolve a task, with its review and rework record.",
		read: "Rows are ranked fewest output tokens per resolved task first, as the server sends them.",
		filters: "Capture file config/data/post_api/agents.json, key scoreboard.",
		formula: "Every figure is computed in the SQL view from Palimpsest token intervals and task work records.",
		freshness: "Captured in run {run}.",
		caveats: ["The summary cards need the scoreboard summary read, which is not captured."],
		fields: [{
			name: "board_rank",
			meaning: "The row's place by output tokens per resolved task."
		}]
	}, _g = {
		title: "Tasks resolved, measured",
		status: "captured post_api",
		route: "GET /api/synapse/agents?view=scoreboard-summary",
		sql_view: "v_agent_scoreboard_summary",
		shows: "Resolved tasks across the fleet that have measured token intervals.",
		read: "Only measured work counts toward the board.",
		filters: "Capture file config/data/post_api/agents.json, view scoreboard-summary, the sampler's primary read.",
		formula: "The SQL view sums tasks_resolved over the board rows.",
		freshness: "Captured in run {run}.",
		fields: [{
			name: "tasks_resolved",
			meaning: "Resolved measured tasks."
		}, {
			name: "tasks_measured",
			meaning: "Measured tasks."
		}],
		capture: "agents"
	}, vg = {
		title: "Output tokens per resolved task",
		status: "captured post_api",
		route: "GET /api/synapse/agents?view=scoreboard-summary",
		sql_view: "v_agent_scoreboard_summary",
		shows: "The fleet's output tokens on tasks for each resolved task.",
		read: "Lower means fewer tokens spent to finish a task.",
		filters: "Capture file config/data/post_api/agents.json, view scoreboard-summary, the sampler's primary read.",
		formula: "SUM(output_tokens_on_tasks) / SUM(tasks_resolved), rounded, in the SQL view.",
		freshness: "Captured in run {run}.",
		fields: [{
			name: "output_tokens_per_resolved_task",
			meaning: "Fleet output tokens per resolved task."
		}],
		capture: "agents"
	}, yg = {
		title: "Output with no task",
		status: "captured post_api",
		route: "GET /api/synapse/agents?view=scoreboard-summary",
		sql_view: "v_agent_scoreboard_summary",
		shows: "The share of fleet output tokens spent outside any task.",
		read: "A high share means much work is not tied to a task.",
		filters: "Capture file config/data/post_api/agents.json, view scoreboard-summary, the sampler's primary read.",
		formula: "100 * no-task output / (task output + no-task output), rounded, in the SQL view.",
		freshness: "Captured in run {run}.",
		fields: [{
			name: "no_task_output_pct",
			meaning: "Share of output tokens with no task."
		}],
		capture: "agents"
	}, bg = {
		title: "Coding specialists ranked",
		status: "captured post_api",
		route: "GET /api/synapse/agents?view=scoreboard-summary",
		sql_view: "v_agent_scoreboard_summary",
		shows: "How many coding specialists are ranked on the board.",
		read: "Each ranked row is one agent persona and model provider.",
		filters: "Capture file config/data/post_api/agents.json, view scoreboard-summary, the sampler's primary read.",
		formula: "COUNT of board rows in the SQL view.",
		freshness: "Captured in run {run}.",
		caveats: ["The summary view serves agents_on_board, every persona and provider pair on the board, not a count of coding specialists."],
		fields: [{
			name: "agents_on_board",
			meaning: "Rows on the board."
		}],
		capture: "agents"
	}, xg = {
		title: "Segments still measuring",
		status: "captured post_api",
		route: "GET /api/synapse/agents?view=scoreboard-summary",
		sql_view: "v_agent_scoreboard_summary",
		shows: "Work segments whose token counts have not been measured yet.",
		read: "They are not counted in any figure until measured.",
		filters: "Capture file config/data/post_api/agents.json, view scoreboard-summary, the sampler's primary read.",
		formula: "COUNT of v_agent_token_segments_due.",
		freshness: "Captured in run {run}.",
		fields: [{
			name: "segments_waiting",
			meaning: "Segments waiting to be measured."
		}],
		capture: "agents"
	}, Sg = {
		title: "Leaderboard",
		status: "captured post_api",
		capture: "agents",
		route: "GET /api/synapse/agents?view=scoreboard",
		sql_view: "v_agent_scoreboard",
		shows: "One row per agent persona and model provider.",
		read: "Read across a row: cost per resolved task first, then resolved, review pass, time held, no-task share and rework.",
		filters: "Capture file config/data/post_api/agents.json, view scoreboard, the sampler's primary read, in served order.",
		formula: "No calculation on the page; returned, available and complete are served.",
		freshness: "Captured in run {run}.",
		caveats: ["Rows without measured token output are not on the board."],
		fields: [
			{
				name: "returned",
				meaning: "Rows in this response."
			},
			{
				name: "available",
				meaning: "Rows the server counted."
			},
			{
				name: "complete",
				meaning: "True when all rows are in this response."
			}
		]
	}, Cg = {
		title: "Agent",
		status: "captured post_api",
		capture: "agents",
		route: "GET /api/synapse/agents?view=scoreboard",
		sql_view: "v_agent_scoreboard",
		shows: "The agent persona and the model provider it ran on.",
		read: "The provider icon and colour identify the model family.",
		filters: "Capture key scoreboard.items.",
		formula: "Grouped by persona and provider in the SQL view.",
		freshness: "Captured in run {run}.",
		caveats: [],
		fields: [{
			name: "agent_persona",
			meaning: "The agent persona."
		}, {
			name: "model_provider",
			meaning: "The model provider."
		}]
	}, wg = {
		title: "Output tokens per resolved task",
		status: "captured post_api",
		capture: "agents",
		route: "GET /api/synapse/agents?view=scoreboard",
		sql_view: "v_agent_scoreboard",
		shows: "Output tokens spent on tasks for each resolved task. The bar compares it with the board's highest.",
		read: "Shorter bars are cheaper.",
		filters: "Capture key scoreboard.items.",
		formula: "output_tokens_on_tasks / tasks_resolved, rounded; the bar width is output_per_task_pct_of_max, both from the SQL view.",
		freshness: "Captured in run {run}.",
		caveats: ["Not reported when the row has no resolved task."],
		fields: [{
			name: "output_tokens_per_resolved_task",
			meaning: "Output tokens per resolved task."
		}, {
			name: "output_per_task_pct_of_max",
			meaning: "Share of the board's highest value."
		}]
	}, Tg = {
		title: "Resolved",
		status: "captured post_api",
		capture: "agents",
		route: "GET /api/synapse/agents?view=scoreboard",
		sql_view: "v_agent_scoreboard",
		shows: "Resolved tasks out of the tasks measured for the row.",
		read: "Shown as resolved of measured.",
		filters: "Capture key scoreboard.items.",
		formula: "Both counts come from the SQL view.",
		freshness: "Captured in run {run}.",
		caveats: [],
		fields: [{
			name: "tasks_resolved",
			meaning: "Resolved measured tasks."
		}, {
			name: "tasks_measured",
			meaning: "Measured tasks."
		}]
	}, Eg = {
		title: "First-review pass",
		status: "captured post_api",
		capture: "agents",
		route: "GET /api/synapse/agents?view=scoreboard",
		sql_view: "v_agent_scoreboard",
		shows: "Share of reviewed tasks that passed their first review.",
		read: "The colour is the served band. Shown with the number of tasks reviewed.",
		filters: "Capture key scoreboard.items.",
		formula: "100 * tasks_first_verdict_pass / tasks_reviewed, rounded, in the SQL view; the band comes from the view.",
		freshness: "Captured in run {run}.",
		caveats: ["No band below the view's minimum number of reviewed tasks."],
		fields: [
			{
				name: "first_pass_pct",
				meaning: "First-review pass share."
			},
			{
				name: "tasks_reviewed",
				meaning: "Tasks reviewed."
			},
			{
				name: "first_pass_band",
				meaning: "ok, warning or critical."
			}
		]
	}, Dg = {
		title: "Median time held",
		status: "captured post_api",
		capture: "agents",
		route: "GET /api/synapse/agents?view=scoreboard",
		sql_view: "v_agent_scoreboard",
		shows: "The middle active time spent on a resolved task.",
		read: "Half the resolved tasks took less, half more.",
		filters: "Capture key scoreboard.items.",
		formula: "percentile_cont(0.5) of active work seconds over resolved tasks, in the SQL view.",
		freshness: "Captured in run {run}.",
		caveats: [],
		fields: [{
			name: "median_held_time_resolved",
			meaning: "Median active time on resolved tasks."
		}]
	}, Og = {
		title: "No-task output",
		status: "captured post_api",
		capture: "agents",
		route: "GET /api/synapse/agents?view=scoreboard",
		sql_view: "v_agent_scoreboard",
		shows: "Share of the row's output tokens spent outside any task.",
		read: "The colour is the served band.",
		filters: "Capture key scoreboard.items.",
		formula: "100 * output_tokens_no_task / all measured output, rounded, in the SQL view.",
		freshness: "Captured in run {run}.",
		caveats: [],
		fields: [{
			name: "no_task_output_pct",
			meaning: "No-task share of output."
		}, {
			name: "no_task_band",
			meaning: "ok, warning or critical."
		}]
	}, kg = {
		title: "Rework",
		status: "captured post_api",
		capture: "agents",
		route: "GET /api/synapse/agents?view=scoreboard",
		sql_view: "v_agent_scoreboard",
		shows: "Rework submissions recorded on the row's measured tasks.",
		read: "Each is one return to fix after review.",
		filters: "Capture key scoreboard.items.",
		formula: "SUM of rework_submissions in the SQL view.",
		freshness: "Captured in run {run}.",
		caveats: [],
		fields: [{
			name: "rework_submissions",
			meaning: "Rework submissions."
		}]
	}, Ag = {
		title: "Requests and research",
		status: "unserved in capture",
		tone: "warning",
		route: "GET /api/synapse/tasks?view=list&status=deferred and GET /api/synapse/research?view=search",
		sql_view: "v_task_board and v_research_current",
		shows: "Two tabs: requests, which are deferred tasks, and research records.",
		read: "Pick a tab, then open a row to read its record.",
		filters: "Not captured.",
		formula: "No calculation.",
		freshness: "Not captured.",
		caveats: ["Neither list is in the grouped capture, so no count or row is shown."],
		fields: []
	}, jg = {
		title: "Requests",
		status: "unserved in capture",
		tone: "warning",
		route: "GET /api/synapse/tasks?view=list&status=deferred",
		sql_view: "v_task_board",
		shows: "Tasks that were deferred and wait for a decision.",
		read: "Each row is one deferred task.",
		filters: "Status deferred. Not captured: the capture holds no deferred response.",
		formula: "No calculation; total, returned and complete come from the server.",
		freshness: "Not captured.",
		caveats: ["A missing response does not mean there are no deferred tasks."],
		fields: [
			{
				name: "id",
				meaning: "The task number."
			},
			{
				name: "title",
				meaning: "The task title."
			},
			{
				name: "status",
				meaning: "The task status, deferred here."
			},
			{
				name: "total",
				meaning: "Tasks the server matched."
			},
			{
				name: "returned",
				meaning: "Tasks in this response."
			},
			{
				name: "complete",
				meaning: "True when all of them are in this response."
			}
		]
	}, Mg = {
		title: "Research records",
		status: "captured post_api",
		route: "GET /api/synapse/research?view=search&project_path=<project_path>",
		sql_view: "v_research_current",
		shows: "Research records, newest first, independent of task review and status.",
		read: "Each row is one record as the search read serves it; view=detail is not captured, so a record does not open.",
		filters: "Capture file config/data/post_api/research.json, view search: one read per captured project. Choose the project at the top of the card.",
		formula: "No calculation; returned, available and complete come from the server.",
		freshness: "Captured in run {run}.",
		caveats: ["The read is per project; the pop-out is fleet-wide and no fleet-wide research read exists."],
		fields: [
			{
				name: "research_id",
				meaning: "The record number."
			},
			{
				name: "title",
				meaning: "The record title."
			},
			{
				name: "summary",
				meaning: "The current revision's summary."
			},
			{
				name: "current_revision_seq",
				meaning: "The current revision."
			},
			{
				name: "citation_count",
				meaning: "Citations on the record."
			},
			{
				name: "returned",
				meaning: "Records in this response."
			},
			{
				name: "available",
				meaning: "Records the server counted."
			},
			{
				name: "complete",
				meaning: "True when all of them are in this response."
			}
		],
		capture: "research"
	}, Ng = {
		title: "Recent thread activity",
		status: "unserved in capture",
		tone: "warning",
		route: "GET /api/synapse/thread?view=messages&sender_id=<agent_id>",
		sql_view: "messages",
		shows: "Thread posts this seat sent or was sent. No grouped read serves both directions.",
		read: "An author-only list does not show what was sent to the seat, so the card stays unserved.",
		filters: "Capture file config/data/post_api/messages.json. No read of this seat's authored posts is captured.",
		formula: "No calculation.",
		freshness: "Not captured.",
		caveats: ["UNSERVED: the grouped thread read filters by sender_id only; a read of both directions for one agent does not exist."],
		fields: [
			{
				name: "returned",
				meaning: "Messages returned."
			},
			{
				name: "available",
				meaning: "Messages available."
			},
			{
				name: "complete",
				meaning: "True when all matching messages were returned."
			}
		]
	}, Pg = {
		title: "Threads",
		status: "captured post_api",
		route: "GET /api/synapse/thread?view=messages[&project_path=<project_path>]; Respond's thread picker: ?view=topics",
		sql_view: null,
		shows: "The thread messages held in this capture, for all projects or the selected one.",
		read: "Read a message, or use Respond on it. Respond and Steer prepare the message on this page; nothing is delivered.",
		filters: "Capture file config/messages.json. It holds the all-projects and per-project responses with filter all, newest first. Another filter, order or topic shows that no response is supplied for it.",
		formula: "No calculation. The counts below are the served values of the response on screen.",
		freshness: "Static capture: this page does not refresh. capture.run below is the sampler run that read it.",
		caveats: ["The topics read carries no message id, so linking Respond to another thread is by topic.", "A missing value below reads not reported; it is not zero."],
		fields: [
			{
				name: "capture.run",
				meaning: "The sampler run stamp, in UTC as recorded."
			},
			{
				name: "capture.complete",
				meaning: "True when the whole capture run read everything it asked for."
			},
			{
				name: "service_version",
				meaning: "The service version the response on screen carried."
			},
			{
				name: "returned",
				meaning: "Messages in the response on screen."
			},
			{
				name: "available",
				meaning: "Messages the service reported as available."
			},
			{
				name: "complete",
				meaning: "True when all matching messages were returned."
			}
		]
	}, Fg = {
		efficiency: Jh,
		fleet_detail_overview: Yh,
		fleet_detail_identity: Xh,
		fleet_detail_liveness: Zh,
		fleet_detail_work: Qh,
		fleet_detail_version: $h,
		fleet_detail_tokens: eg,
		fleet_detail_tasks: tg,
		advisor_overview: ng,
		advisor_seats: rg,
		advisor_conversation: ig,
		advisor_attention: ag,
		advisor_authority: og,
		roadmap_overview: sg,
		roadmap_facts: cg,
		roadmap_milestones: lg,
		roadmap_blocking: ug,
		roadmap_next: dg,
		roadmap_decisions: fg,
		fleet_overview: pg,
		system_overview: mg,
		settings_overview: hg,
		perf_overview: gg,
		perf_card_resolved: _g,
		perf_card_output: vg,
		perf_card_no_task: yg,
		perf_card_agents: bg,
		perf_card_waiting: xg,
		perf_leaderboard: Sg,
		perf_col_agent: Cg,
		perf_col_output: wg,
		perf_col_resolved: Tg,
		perf_col_first_pass: Eg,
		perf_col_held: Dg,
		perf_col_no_task: Og,
		perf_col_rework: kg,
		requests_overview: Ag,
		requests_list: jg,
		research_list: Mg,
		fleet_detail_thread: Ng,
		threads_overview: Pg
	};
})), Lg, Rg, zg, Bg, Vg, Hg, Ug, Wg, Gg, Kg, qg, Jg, Yg, Xg, Zg = o((() => {
	Lg = {
		watch: {
			title: "Plexus",
			subtitle: "Threads, projects and agent state across the fleet.",
			note: "project scope, threads, agent states"
		},
		advisor: {
			title: "Advisor",
			subtitle: "one advisor for every project · axon-core-synapse-advisor-i1",
			note: "conversation, attention, authority"
		},
		roadmap: {
			title: "Roadmap",
			subtitle: "divergent-cortex · multi-domain showcase",
			note: "progress, milestones, next steps, blockers, decisions"
		},
		performance: {
			title: "Agent performance",
			subtitle: "coding specialists · measured by Palimpsest · fewest output tokens per resolved task first",
			note: "scoreboard, token burn, first-review pass"
		},
		system: {
			title: "System",
			subtitle: "health, services, restart and stop",
			note: "supervisor, Postgres pool, event bus, integrity"
		},
		settings: {
			title: "Settings",
			subtitle: "changes need an operator session",
			note: "automations, announcements, templates"
		},
		requests: {
			title: "Requests & research",
			subtitle: "fleet-wide",
			note: "parked requests, research records"
		}
	}, Rg = {
		seat: {
			status: "online",
			provider: "anthropic/claude · active",
			reach: "reachable · post_to_thread",
			last_seen: "2026-11-16 17:54:09"
		},
		messages: [
			{
				sender: "myelindrite-synapse-advisor-i21-claude",
				color: "var(--cortex-seat-claude)",
				kind: "message",
				tone: "attention",
				forYou: !0,
				time: "time not in screenshot",
				body: "c) Archive search. Agreed as you scoped it: migrations, adapter changes and a backfill first (KEY_COVERAGE steps 5 and 6), not a view. Nothing is started.\n\nSection 5: one thing is yours. DESIGN.md's gate says no page design is complete until the v6 modal screenshots are supplied. Does the five-area map remove that gate, or does the gate stay and only the page list changes?"
			},
			{
				sender: "operator",
				color: "var(--cortex-far-sodium)",
				kind: "message",
				tone: "plain",
				hasShot: !0,
				time: "2026-11-15 16:36:32",
				body: "Index rework for the session archive"
			},
			{
				sender: "operator",
				color: "var(--cortex-far-sodium)",
				kind: "message",
				tone: "plain",
				time: "2026-11-15 16:39:05",
				body: "Revision posted. The change is limited to the view and its index; the API contract is unchanged."
			}
		],
		attention: [
			{
				tone: "critical",
				meta: "career-vulture · agent",
				text: "livery-scrivener-i5-claude: terminal stalled 37m, no task claimed"
			},
			{
				tone: "critical",
				meta: "cortex-pg · agent",
				text: "devops-architect-claude: terminal stalled 1h, tools stalled 3h"
			},
			{
				tone: "warning",
				meta: "myelindrite · task #2630",
				text: "Add Codex reload and baseline controls to Agents and Comms: rework, attempt 3"
			}
		],
		authority: [
			{
				key: "auth:read",
				label: "Read and analyze"
			},
			{
				key: "auth:post",
				label: "Post as advisor"
			},
			{
				key: "auth:tasks",
				label: "Create, edit and assign tasks"
			},
			{
				key: "auth:lifecycle",
				label: "Ordinary lifecycle transitions"
			},
			{
				key: "auth:backlog",
				label: "Reconcile ordinary backlog"
			}
		]
	}, zg = {
		settings: [
			["auto", "automations"],
			["presence", "presence"],
			["pipeline", "task pipeline"],
			["wake", "seat wake"],
			["console", "operator console"],
			["sweep", "work sweep"]
		],
		requests: [["req", "requests · 4"], ["res", "research · 3"]]
	}, Bg = {
		"auth:read": !0,
		"auth:post": !0,
		"auth:tasks": !0,
		"auth:lifecycle": !0,
		"auth:backlog": !1,
		"auto:reviews:fleet": !0,
		"auto:sync:fleet": !1,
		"auto:docs:fleet": !0,
		"auto:docs:myelindrite": !0,
		"pipeline:escalated-dm": "ADVISOR ESCALATION - Task #{task_id} has failed Raven review twice. Select an available specialist, record a directed handoff, and confirm all Huginn/Muninn findings before resubmission.",
		"pipeline:escalated-thread": "ADVISOR ESCALATION - Task #{task_id} has failed Raven review twice. This task is now the responsible Advisor's problem.",
		"pipeline:gave-up": "Task #{task_id} exhausted {attempts} {stage} launches.",
		"console:zero-token": "[OPERATOR] Communication Policy — ALL AGENTS\n\nSynapse is where you communicate. Terminals are where you execute.\n\nAcknowledge operator directives in Synapse so I know you received them, understand the assignment, and are acting on it.\n\nPost meaningful progress, results, and blockers to Synapse.\n\nNever put agent responses, explanations, summaries, or status messages in terminals.\n\nAcknowledge once. Do the work. Report through Synapse. Stop wasting tokens.",
		"sweep:sends": "3",
		"sweep:pause": "2400",
		"sweep:debounce": "600",
		"sweep:orphan-count": "15",
		"sweep:orphan-window": "1800",
		"presence:joined": "Agent @{agent_id} has joined the project.",
		"presence:left": "Agent @{agent_id} has left the project.",
		"presence:regular": !0,
		"presence:reviewer": !1
	}, Vg = [
		{
			label: "progress",
			value: "74%",
			tone: "plain",
			hasMeter: !0,
			n: 74,
			pct: "74%",
			note: "126 of 170 resolved across all 5 active domains"
		},
		{
			label: "blockers",
			value: "2",
			tone: "critical",
			note: "#4208 C2 containment · #4503 LSM rework"
		},
		{
			label: "in review",
			value: "2",
			tone: "plain",
			note: "#4102 (R2) and #4215 in Raven review"
		},
		{
			label: "roadmap approval",
			value: "pending",
			tone: "warning",
			note: "governor reload awaiting operator sign-off"
		}
	], Hg = [
		{
			label: "postgres pool · synapse_v33 (per_request)",
			value: "34.00% saturated",
			tone: "ok",
			hasMeter: !0,
			n: 34,
			pct: "34.00%",
			note: "total 102 · active 5 · idle 97 · waiting 0 · max 300"
		},
		{
			label: "pg_notify event bus",
			value: "0% saturated",
			tone: "ok",
			hasMeter: !0,
			n: 0,
			pct: "0%",
			note: "54 listener connections · median delivery 1.4 ms"
		},
		{
			label: "in-memory module integrity",
			value: "1 module staged",
			tone: "warning",
			note: "tsidentity R2 build ready on disk · reload axon-governor after #4102 passes"
		},
		{
			label: "duplicate task creation",
			value: "none recorded",
			tone: "ok",
			note: "title-first admission gate active"
		}
	], Ug = [
		[
			"axon-peercred-identity",
			11,
			12
		],
		[
			"blackwatch-ebpf-containment",
			8,
			10
		],
		[
			"helios-simd-conjunction",
			14,
			15
		],
		[
			"forge-zero-alloc-dsp",
			9,
			11
		],
		[
			"chronicle-adaptive-lsm",
			6,
			9
		]
	], Wg = [
		[
			1,
			"rust-compute",
			"codex",
			19840,
			"14 of 15",
			"93% of 14",
			"ok",
			"12m 10s",
			"14%",
			"ok",
			1
		],
		[
			2,
			"axon-maestro",
			"claude",
			34120,
			"28 of 31",
			"90% of 28",
			"ok",
			"14m 45s",
			"18%",
			"ok",
			2
		],
		[
			3,
			"sec-analyst",
			"codex",
			41900,
			"12 of 14",
			"86% of 12",
			"ok",
			"16m 20s",
			"21%",
			"ok",
			1
		],
		[
			4,
			"orbital-physicist",
			"gemini",
			58300,
			"15 of 17",
			"88% of 15",
			"ok",
			"18m 05s",
			"24%",
			"warning",
			2
		],
		[
			5,
			"dsp-kernel",
			"claude",
			76450,
			"17 of 21",
			"81% of 17",
			"ok",
			"21m 30s",
			"28%",
			"warning",
			3
		],
		[
			6,
			"threat-hunter",
			"claude",
			94200,
			"6 of 7",
			"86% of 6",
			"ok",
			"25m 12s",
			"19%",
			"ok",
			1
		],
		[
			7,
			"storage-architect",
			"codex",
			188400,
			"9 of 16",
			"56% of 9",
			"critical",
			"34m 40s",
			"41%",
			"warning",
			6
		],
		[
			8,
			"firmware-qa",
			"grok",
			412900,
			"4 of 9",
			"44% of 4",
			"critical",
			"51m 18s",
			"69%",
			"critical",
			4
		]
	], Gg = [
		{
			label: "tasks resolved, measured",
			value: "126",
			state: "ok",
			detail: "only work measured by Palimpsest counts"
		},
		{
			label: "output tokens per resolved task",
			value: "98,420",
			state: "idle",
			detail: "measured tokens against measured work"
		},
		{
			label: "output with no task",
			value: "14%",
			state: "ok",
			detail: "output tokens spent outside any task"
		},
		{
			label: "coding specialists ranked",
			value: "8",
			state: "idle",
			detail: "builders, maestros, physicists, analysts"
		},
		{
			label: "segments still measuring",
			value: "19",
			state: "ok",
			detail: "not yet counted in any figure"
		}
	], Kg = [
		[
			"synapse-daemon",
			"Synapse Wake Daemon",
			"PostgreSQL LISTEN/NOTIFY",
			"pid 510240",
			"264.2 MB",
			"11h 24m"
		],
		[
			"axon-governor",
			"Axon Identity & Policy Governor",
			"Unix Domain Socket (SO_PEERCRED)",
			"pid 510388",
			"184.5 MB",
			"11h 24m"
		],
		[
			"synapse-dashboard",
			"Flight Deck Web Server",
			"HTTP / SSE :4444",
			"pid 510412",
			"210.8 MB",
			"11h 24m"
		],
		[
			"synapse-mcp",
			"Synapse MCP Server",
			"stdio (MCP client-spawned)",
			"12 processes",
			"78.4 MB",
			"10h 52m"
		]
	], qg = [
		[
			4120,
			"axon-core-axon-maestro-claude",
			"2d",
			"Strip legacy env-var launch wrappers from personal client configs post-#4102",
			"Verify unwrapped Claude, Codex, and Gemini MCP sessions bind automatically via SO_PEERCRED + /proc/exe before restoring clean client JSON/TOML configs."
		],
		[
			4221,
			"blackwatch-threat-hunter-claude",
			"4h",
			"Add automated YARA + eBPF memory snapshot trigger on anomalous outbound TLS",
			"Trigger live /proc/<pid>/mem capture and VLAN quarantine automatically when an unsigned binary in /tmp or /dev/shm opens an external socket."
		],
		[
			4325,
			"helios-sim-orbital-physicist-gemini",
			"1d",
			"Integrate solar-flux F10.7 atmospheric drag forecast into 72h LEO screening",
			"Feed NOAA space-weather flux indices into the SGP4 propagator to reduce false-positive conjunction alerts below 450 km altitude."
		],
		[
			4419,
			"unassigned",
			"6h",
			"Add hardware USB-PD power-cycle hook for wedged Cortex-M7 HIL devkits",
			"Allow firmware-qa seats to power-cycle hung JTAG interfaces cleanly without burning context waiting on /dev/ttyACM0 locks."
		]
	], Jg = [
		{
			id: 512,
			text: "Operator 88104: Identity binding relies strictly on kernel /proc/<pid>/exe ancestry and Unix socket SO_PEERCRED—never mutable argv[0] or leaked environment variables."
		},
		{
			id: 509,
			text: "Operator 87940: Blackwatch forensic captures must snapshot volatile memory and overlayfs diffs before terminating compromised runner processes."
		},
		{
			id: 504,
			text: "Operator 87612: Real-time DSP audio callbacks (<256 samples) are banned from heap allocation or locks; all buffers must live in pre-aligned arena slabs."
		}
	], Yg = 412900, Xg = {
		meta: Lg,
		advisor: Rg,
		tabs: zg,
		defaults: Bg,
		roadmap_facts: Vg,
		system_facts: Hg,
		milestones: Ug,
		scoreboard: Wg,
		perf_cards: Gg,
		services: Kg,
		requests: qg,
		decisions: Jg,
		max_tokens: Yg
	};
})), Qg, $g, e_, t_, n_ = o((() => {
	Qg = {
		subtitle: "Example data",
		pass_rate: "pass rate",
		resolved: "resolved",
		pass: "pass recorded",
		clean: "no rework",
		unreviewed: "unreviewed",
		entries: "reviews each",
		rework: "reworks each",
		claimed: "claimed to resolved",
		created: "created to resolved",
		project_action: "Show this project's tasks",
		pass_title: "Tasks with a recorded pass",
		clean_title: "Tasks passed without rework",
		unreviewed_title: "Tasks that were never reviewed",
		entries_title: "Review entries per task",
		rework_title: "Rework verdicts per task",
		pass_column: "Recorded pass",
		clean_column: "No rework",
		unreviewed_column: "No reviews",
		entries_column: "Reviews / task",
		rework_column: "Rework / task",
		created_column: "Created → resolved",
		project_column: "Project",
		rate_column: "Example rate",
		resolved_column: "Resolved",
		claimed_column: "Claimed → resolved"
	}, $g = {
		task: "Task",
		status: "Status",
		project: "Project",
		owner: "Owner",
		activity: "Activity",
		idle: "Select tasks to see actions.",
		no_attention: "No tasks need attention.",
		no_matches: "No matching tasks.",
		no_response: "No response is supplied for this request.",
		context: "Current task context",
		blocker: "Blocker",
		next_step: "Next step",
		action_reason: "Reason",
		action_reason_hint: "Required for the task history",
		action_cancel: "Cancel",
		action_close: "Close",
		status_note: "Updates the selected status.",
		reassign_note: "Changes the task owner.",
		release_note: "Returns the task to open and clears its owner.",
		remove_note: "Removes the task and its history.",
		reason_required: "Enter a reason.",
		choose_owner: "Choose an agent.",
		action_choose_status: "Choose a status",
		action_impact: "Action",
		status_options: [
			{
				id: "resolved",
				label: "Resolved",
				description: "Work is complete",
				icon: "✓"
			},
			{
				id: "superseded",
				label: "Superseded",
				description: "Replaced by another task",
				icon: "↗"
			},
			{
				id: "retired",
				label: "Retired",
				description: "No longer needed",
				icon: "⊖"
			},
			{
				id: "invalid",
				label: "Invalid",
				description: "Should not have existed",
				icon: "×"
			},
			{
				id: "deferred",
				label: "Deferred",
				description: "Return to it later",
				icon: "Ⅱ"
			},
			{
				id: "open",
				label: "Open",
				description: "Return to queue; clear owner",
				icon: "↺"
			}
		],
		action_scope: "Current session",
		filter_resolved: "resolved"
	}, e_ = {
		pause_motion: "Pause motion",
		resume_motion: "Resume motion",
		providers: {
			claude: {
				glyph: "C",
				label: "Claude"
			},
			codex: {
				glyph: "O",
				label: "Codex"
			},
			gemini: {
				glyph: "G",
				label: "Gemini"
			},
			grok: {
				glyph: "X",
				label: "Grok"
			},
			deepseek: {
				glyph: "D",
				label: "DeepSeek"
			}
		},
		actions: [
			{
				id: "skill",
				label: "Skill",
				icon: "✦"
			},
			{
				id: "command",
				label: "Slash command",
				icon: "⌘"
			},
			{
				id: "mcp",
				label: "MCP reload",
				icon: "↻"
			},
			{
				id: "whisper",
				label: "Whisper",
				icon: "✉"
			},
			{
				id: "relieve",
				label: "Relieve",
				icon: "⏻"
			}
		],
		task_stages: {
			review: "in review",
			documentation: "documentation"
		},
		skill_delivery: {
			preview: "Delivery preview",
			sending: "Sending",
			dispatched: "Dispatched to tmux",
			bypassed: "Bypassed · non-tmux",
			unknown: "Bypassed · tmux unknown",
			done: "Done",
			arguments: "Arguments (not supported by the current skill API)",
			choose: "Choose a skill."
		},
		watch_bar: {
			working: "Working",
			stalled: "Stalled or stuck",
			idle: "Idle or no signal",
			new: "New messages",
			all_threads: "Viewing all threads",
			filtered_threads: "Viewing filtered threads",
			project_threads: "Viewing {project} threads",
			project_filtered: "Viewing {project} · filtered threads"
		}
	}, t_ = {
		efficiency: Qg,
		tasks: $g,
		fleet: e_
	};
})), r_, i_ = o((() => {
	Ig(), Zg(), n_(), r_ = {
		help: Fg,
		popouts: Xg,
		strings: t_
	};
})), a_ = o((() => {}));
// ../../../foundation/frontend/src/core/components/ProviderName.tsx
function o_({ provider: e, children: t, size: n = 14, live: r = !0 }) {
	let i = Ot(e), a = t ?? e;
	return i ? /* @__PURE__ */ (0, s_.jsxs)("span", {
		className: "cortex-provider-name",
		"data-provider": i,
		"data-live": r || void 0,
		style: { "--provider-ink": kt(i) },
		children: [/* @__PURE__ */ (0, s_.jsx)(At, {
			provider: i,
			size: n
		}), /* @__PURE__ */ (0, s_.jsx)("span", {
			className: "cortex-provider-name__text",
			children: a
		})]
	}) : /* @__PURE__ */ (0, s_.jsx)("span", {
		className: "cortex-provider-name",
		"data-provider": "none",
		children: a
	});
}
var s_, c_ = o((() => {
	Rt(), a_(), s_ = A();
})), l_ = o((() => {})), u_ = o((() => {}));
// ../../../foundation/frontend/src/core/components/Surface.tsx
function d_({ title: e, provider: t, actions: n, footer: r, scroll: i = !1, accent: a, toolbar: o, bodyRef: s, valueState: c, children: l, className: u = "", style: d, ...f }) {
	let p = a ? {
		...d,
		"--card-accent": a
	} : d;
	return /* @__PURE__ */ (0, p_.jsxs)("section", {
		...f,
		"data-value-state": c,
		"data-scroll": i || void 0,
		"data-accent": a ? "" : void 0,
		style: p,
		className: `cortex-card ${u}`,
		children: [
			(e || n) && /* @__PURE__ */ (0, p_.jsxs)("div", {
				className: "cortex-card__head",
				children: [e && /* @__PURE__ */ (0, p_.jsx)("h2", {
					className: "cortex-card__title",
					children: t ? /* @__PURE__ */ (0, p_.jsx)(o_, {
						provider: t,
						children: e
					}) : e
				}), n && /* @__PURE__ */ (0, p_.jsx)("div", {
					className: "cortex-card__actions",
					children: n
				})]
			}),
			o && /* @__PURE__ */ (0, p_.jsx)("div", {
				className: "cortex-card__toolbar",
				children: o
			}),
			/* @__PURE__ */ (0, p_.jsx)("div", {
				ref: s,
				className: "cortex-card__body",
				children: l
			}),
			r && /* @__PURE__ */ (0, p_.jsx)("div", {
				className: "cortex-card__foot",
				children: r
			})
		]
	});
}
function f_({ className: e = "", ...t }) {
	return /* @__PURE__ */ (0, p_.jsx)("div", {
		...t,
		className: `cortex-well ${e}`
	});
}
var p_, m_ = o((() => {
	c_(), l_(), u_(), p_ = A();
}));
// src/data/messageViews.ts
function h_(e, t, n, r) {
	return `filter=${e}&order=${t}` + (n ? `&project_path=${n}` : "") + (r === null ? "" : `&topic=${r}`);
}
function g_() {
	return ot("thread", "messages", yt);
}
function __() {
	let e = {}, t = g_();
	t && (e[h_("all", "newest", null, null)] = t);
	for (let t of ct("thread", "messages")) t.project_path !== null && (e[h_("all", "newest", t.project_path, null)] = t.response);
	return e;
}
function v_(e) {
	return (e === void 0 ? g_() : ct("thread", "messages").find((t) => t.project_path === e)?.response)?.copy_projection ?? null;
}
var y_ = o((() => {
	xt();
}));
// ../../../foundation/frontend/src/core/components/InfoButton.tsx
function b_({ label: e, onClick: t }) {
	return /* @__PURE__ */ (0, x_.jsx)(U, {
		variant: "quiet",
		compact: !0,
		"aria-label": e,
		onClick: t,
		children: "?"
	});
}
var x_, S_ = o((() => {
	Am(), x_ = A();
})), C_, w_, T_, E_, D_, O_, k_, A_, j_, M_, N_, P_, F_, I_, L_, R_, z_, B_, V_, H_, U_, W_, G_, K_, q_, J_, Y_, X_, Z_, Q_, $_, ev, tv, nv, rv, iv, av, ov, sv, cv, lv, uv, dv, fv, pv, mv, hv, gv, _v, vv, yv, bv, xv, Sv, Cv, wv, Tv, Ev, Dv, Ov, kv, Av, jv, Mv, Nv, Pv, Fv, Iv, Lv, Rv, zv, Bv, Vv, Hv, Uv, Wv, Gv, Kv, qv, Jv, Yv, Xv, Zv, Qv, $v, ey, ty, ny, ry, iy, ay, oy, sy, cy, ly, uy, dy, fy, py, my, hy, gy, _y, vy, yy, by, xy, Sy, Cy, wy, Ty, Ey, Dy, Oy, ky, Ay, jy, My, Ny, Py, Fy, Iy, Ly, Ry, zy, By, Vy, Hy, Uy, Wy, Gy, Ky, qy, Jy, Yy, Xy, Zy, Qy, $y, eb, tb, nb, rb, ib, ab, ob, sb, cb, lb, ub, db, fb, pb, mb, hb, gb, _b, vb, yb, bb, xb, Sb, Cb, wb, Tb, Eb, Db, Ob, kb, Ab, jb, Mb, Nb, Pb, Fb, Ib, Lb, Rb, zb = o((() => {
	C_ = "adapters failing", w_ = "adapters processing", T_ = "agent", E_ = "kind", D_ = "gauge at day end", O_ = "gain that day", k_ = "blocks", A_ = "bottleneck", j_ = "captured", M_ = "clock", N_ = "collectors failing", P_ = "command", F_ = "state", I_ = "commands orphaned", L_ = "commands pending", R_ = "compactions", z_ = "compute", B_ = "failures", V_ = "context switches", H_ = "context", U_ = "core", W_ = "threads", G_ = "decoder", K_ = "degraded", q_ = "free", J_ = "reserved for root", Y_ = "capacity", X_ = "used", Z_ = "disk used", Q_ = "took", $_ = "duty", ev = "encoder", tv = "heartbeat", nv = "version", rv = "est tok/s", iv = "VRAM", av = "events", ov = "model", sv = "when", cv = "files", lv = "files", uv = "failed", dv = "folder", fv = "resets", pv = "5-hour", mv = "length", hv = "from", gv = "GPU MB", _v = "GPU temperature", vv = "implied_week_capacity_tokens", yv = "date", bv = "errors", xv = "out-of-space errors, 90 days", Sv = "inodes used", Cv = "interface", wv = "interrupts", Tv = "last", Ev = "last", Dv = "last event", Ov = "last event at", kv = "last failure", Av = "last", jv = "model", Mv = "last tick", Nv = "latest", Pv = "latest", Fv = "link speed", Iv = "load 15m", Lv = "load 1m", Rv = "load 5m", zv = "date", Bv = "location", Vv = "max context", Hv = "available", Uv = "buffers", Wv = "memory bandwidth", Gv = "cached", Kv = "memory clock", qv = "memory controller", Jv = "memory", Yv = "total", Xv = "used", Zv = "memory", Qv = "messages", $v = "metric", ey = "migrations", ty = "model", ny = "model", ry = "models resident", iy = "CPU MoE layers", ay = "CPU MoE max", oy = "when", sy = "output %", cy = "active", ly = "params", uy = "part", dy = "PCIe gen", fy = "PCIe", py = "PCIe RX", my = "PCIe TX", hy = "PCIe lanes", gy = "power limit", _y = "power", vy = "power", yy = "preset", by = "pressure 10s", xy = "process", Sy = "running", Cy = "project", wy = "provider", Ty = "quant", Ey = "plan", Dy = "resets", Oy = "primary", ky = "resets", Ay = "secondary", jy = "read", My = "reason", Ny = "records", Py = "refreshed", Fy = "requested", Iy = "resets", Ly = "rows", Ry = "RSS MB", zy = "relative to top", By = "runtime", Vy = "state", Hy = "download", Uy = "download", Wy = "sampled", Gy = "sampled", Ky = "group", qy = "sensor", Jy = "state", Yy = "sessions", Xy = "resets", Zy = "7-day", Qy = "severity", $y = "share of used", eb = "captured", tb = "size", nb = "SM clock", rb = "program", ib = "cost (as the stream reported it)", ab = "space", ob = "started", sb = "state", cb = "swap size", lb = "swap used", ub = "swap", db = "state", fb = "sweeps", pb = "temperature", mb = "shift", hb = "thread", gb = "throttle", _b = "days", vb = "tokens/min", yb = "tok/s", bb = "tool calls", xb = "speed source", Sb = "tracked", Cb = "trigger", wb = "upload", Tb = "upload", Eb = "events", Db = "rows", Ob = "utilization", kb = "free", Ab = "VRAM MB", jb = "relative to top", Mb = "share", Nb = "total", Pb = "used", Fb = "VRAM used", Ib = "window", Lb = "write", Rb = {
		adapters_failing: C_,
		adapters_processing: w_,
		agent_label: T_,
		alert_kind: E_,
		anthropic_week_percent_end: D_,
		anthropic_week_percent_gain: O_,
		blocks: k_,
		bottleneck: A_,
		captured_age_seconds: j_,
		clock_ghz: M_,
		collectors_failing: N_,
		command: P_,
		command_state: F_,
		commands_orphaned: I_,
		commands_pending: L_,
		compactions: R_,
		compute_percent: z_,
		consecutive_failures: B_,
		context_switches_per_s: V_,
		context_tokens: H_,
		core_index: U_,
		cpu_percent: "CPU",
		cpu_threads: W_,
		decoder_percent: G_,
		degraded: K_,
		disk_free_gb: q_,
		disk_reserved_gb: J_,
		disk_total_gb: Y_,
		disk_used_gb: X_,
		disk_used_percent: Z_,
		duration_seconds: Q_,
		duty_percent: $_,
		encoder_percent: ev,
		engine_heartbeat_age_seconds: tv,
		engine_version: nv,
		est_tokens_per_second: rv,
		est_vram_gb: iv,
		events: av,
		exact_model: ov,
		failed_at: sv,
		fan_label: "fan",
		fan_percent: "fan",
		files: cv,
		files_done: lv,
		files_failed: uv,
		folder: dv,
		five_hour_resets_at_local: fv,
		five_hour_used_percentage: pv,
		gap_ended_local: "to",
		gap_seconds: mv,
		gap_started_local: hv,
		gpu_mb: gv,
		gpu_model: "GPU",
		gpu_temp_c: _v,
		implied_week_capacity_tokens: vv,
		incident_date: yv,
		incidents: bv,
		incidents_90d: xv,
		inodes_used_percent: Sv,
		interface_label: Cv,
		interrupts_per_s: wv,
		last_activity_at: Tv,
		last_activity_local: Ev,
		last_event: Dv,
		last_event_at: Ov,
		last_failure_at: kv,
		last_local_date: Av,
		last_model: jv,
		last_tick_at: Mv,
		latest_migration: Nv,
		latest_value: Pv,
		link_speed_mbps: Fv,
		load_15m: Iv,
		load_1m: Lv,
		load_5m: Rv,
		local_date: zv,
		location: Bv,
		max_context_tokens: Vv,
		mem_available_gb: Hv,
		mem_buffers_gb: Uv,
		mem_bw_percent: Wv,
		mem_cached_gb: Gv,
		mem_clock_mhz: Kv,
		mem_ctrl_percent: qv,
		mem_percent: Jv,
		mem_total_gb: Yv,
		mem_used_gb: Xv,
		mem_used_percent: Zv,
		messages: Qv,
		metric: $v,
		migrations_applied: ey,
		model_loaded: ty,
		model_name: ny,
		models_loaded: ry,
		n_cpu_moe: iy,
		n_cpu_moe_max: ay,
		observed_at: oy,
		observed_on: "on",
		output_share_percent: sy,
		params_active_b: cy,
		params_total_b: ly,
		part: uy,
		pcie_gen: dy,
		pcie_percent: fy,
		pcie_rx_kbps: py,
		pcie_tx_kbps: my,
		pcie_width: hy,
		pid: "PID",
		power_limit_w: gy,
		power_percent: _y,
		power_w: vy,
		preset: yy,
		pressure_10s_percent: by,
		process_name: xy,
		processes_running: Sy,
		project: Cy,
		provider: wy,
		quant: Ty,
		ram_gb: "RAM",
		rate_limit_plan_type: Ey,
		rate_limit_primary_resets_at_local: Dy,
		rate_limit_primary_used_percent: Oy,
		rate_limit_secondary_resets_at_local: ky,
		rate_limit_secondary_used_percent: Ay,
		read_mb_s: jy,
		reason: My,
		records: Ny,
		refreshed_age_seconds: Py,
		requested_at: Fy,
		resets_at_local: Iy,
		rows_inserted: Ly,
		rpm: "RPM",
		rss_mb: Ry,
		rss_relative_percent: zy,
		run_id: "run",
		runtime: By,
		runtime_state: Vy,
		rx_mbps: Hy,
		rx_percent: Uy,
		sample_age_seconds: Wy,
		sampled_age_seconds: Gy,
		sensor_group: Ky,
		sensor_label: qy,
		server_state: Jy,
		sessions: Yy,
		seven_day_resets_at_local: Xy,
		seven_day_used_percentage: Zy,
		severity: Qy,
		share_percent: $y,
		since_capture_seconds: eb,
		size_gb: tb,
		sm_clock_mhz: nb,
		sm_util_percent: "SM",
		source: rb,
		source_cost_usd: ib,
		space_gb: ab,
		started_at: ob,
		store_state: sb,
		swap_total_gb: cb,
		swap_used_gb: lb,
		swap_used_percent: ub,
		sweep_state: db,
		sweeps: fb,
		temp_c: pb,
		text_only_median_shift_tokens: mb,
		thread_index: hb,
		throttle_reason: gb,
		token_days: _b,
		tokens_per_minute: vb,
		tokens_per_second: yb,
		tool_calls: bb,
		tps_source: xb,
		tracked_tokens: Sb,
		trigger: Cb,
		tx_mbps: wb,
		tx_percent: Tb,
		usage_events: Eb,
		usage_rows: Db,
		util_percent: Ob,
		verdict: "fit",
		vram_free_gb: kb,
		vram_mb: Ab,
		vram_relative_percent: jb,
		vram_share_percent: Mb,
		vram_total_gb: Nb,
		vram_used_gb: Pb,
		vram_used_percent: Fb,
		window_minutes: Ib,
		write_mb_s: Lb
	};
}));
// ../../../foundation/frontend/src/core/data/fieldLabels.ts
function Bb(e) {
	return Hb[e] ?? e;
}
function Vb(e) {
	return Hb[e] !== void 0 && Hb[e] !== e;
}
var Hb, Ub = o((() => {
	zb(), Hb = Rb;
}));
// ../../../foundation/frontend/src/core/components/useModalLayer.ts
function Wb(e) {
	let t = (0, Gb.useRef)(null), n = (0, Gb.useRef)(e);
	return n.current = e, (0, Gb.useEffect)(() => {
		let e = new AbortController(), r = document.activeElement, i = t.current;
		return i?.focus({ preventScroll: !0 }), document.addEventListener("keydown", (e) => {
			if (e.key === "Escape" && n.current) {
				e.preventDefault(), n.current();
				return;
			}
			if (e.key !== "Tab" || !i) return;
			let t = Array.from(i.querySelectorAll(Kb));
			if (t.length === 0) {
				e.preventDefault();
				return;
			}
			let r = t[0], a = t[t.length - 1];
			e.shiftKey && (document.activeElement === r || document.activeElement === i) ? (e.preventDefault(), a.focus()) : !e.shiftKey && document.activeElement === a && (e.preventDefault(), r.focus());
		}, { signal: e.signal }), () => {
			e.abort(), r instanceof HTMLElement && r.isConnected && r.focus({ preventScroll: !0 });
		};
	}, []), t;
}
var Gb, Kb, qb = o((() => {
	Gb = /* @__PURE__ */ u(m()), Kb = "button:not(:disabled), a[href], select:not(:disabled), input:not(:disabled), [tabindex]:not([tabindex=\"-1\"])";
})), Jb = o((() => {}));
// ../../../foundation/frontend/src/core/components/SourceDialog.tsx
function Yb(e) {
	return typeof e == "string" || typeof e == "number" || typeof e == "boolean";
}
function Xb(e) {
	return typeof e == "object" && !!e && !Array.isArray(e);
}
function Zb(e) {
	let t = [];
	for (let n of e) for (let e of Object.keys(n)) t.includes(e) || t.push(e);
	return t;
}
function Qb({ value: e, label: t, notReported: n }) {
	if (e === null) return /* @__PURE__ */ (0, W.jsx)(j, {
		className: "cortex-source__missing",
		children: n
	});
	if (Yb(e)) return /* @__PURE__ */ (0, W.jsx)("code", {
		className: "cortex-source__value",
		children: String(e)
	});
	if (Array.isArray(e)) {
		let r = e;
		if (r.length === 0) return /* @__PURE__ */ (0, W.jsx)("code", {
			className: "cortex-source__value",
			children: "[]"
		});
		if (r.every(Yb)) return /* @__PURE__ */ (0, W.jsx)("ul", {
			className: "cortex-source__chips",
			"aria-label": t,
			children: r.map((e, t) => /* @__PURE__ */ (0, W.jsx)("li", {
				className: "cortex-source__chip",
				children: /* @__PURE__ */ (0, W.jsx)("code", { children: String(e) })
			}, `${t}-${String(e)}`))
		});
		if (r.every(Xb)) {
			let e = r, i = Zb(e);
			return /* @__PURE__ */ (0, W.jsx)("ol", {
				className: "cortex-source__rows",
				"aria-label": t,
				children: e.map((e, t) => /* @__PURE__ */ (0, W.jsx)("li", {
					className: "cortex-source__row",
					children: /* @__PURE__ */ (0, W.jsx)("dl", {
						className: "cortex-source__pairs",
						children: i.map((t) => /* @__PURE__ */ (0, W.jsxs)("div", {
							className: "cortex-source__pair",
							children: [/* @__PURE__ */ (0, W.jsx)("dt", { children: t }), /* @__PURE__ */ (0, W.jsx)("dd", { children: /* @__PURE__ */ (0, W.jsx)(Qb, {
								value: e[t] ?? null,
								label: t,
								notReported: n
							}) })]
						}, t))
					})
				}, t))
			});
		}
		return /* @__PURE__ */ (0, W.jsx)("ol", {
			className: "cortex-source__stack",
			"aria-label": t,
			children: r.map((e, r) => /* @__PURE__ */ (0, W.jsx)("li", { children: /* @__PURE__ */ (0, W.jsx)(Qb, {
				value: e,
				label: t,
				notReported: n
			}) }, r))
		});
	}
	let r = Object.entries(e);
	return /* @__PURE__ */ (0, W.jsx)("dl", {
		className: "cortex-source__pairs",
		"aria-label": t,
		children: r.map(([e, t]) => /* @__PURE__ */ (0, W.jsxs)("div", {
			className: "cortex-source__pair",
			children: [/* @__PURE__ */ (0, W.jsx)("dt", { children: e }), /* @__PURE__ */ (0, W.jsx)("dd", { children: /* @__PURE__ */ (0, W.jsx)(Qb, {
				value: t,
				label: e,
				notReported: n
			}) })]
		}, e))
	});
}
function $b({ text: e }) {
	let t = rx.exec(e);
	return t ? /* @__PURE__ */ (0, W.jsxs)("code", {
		className: "cortex-code cortex-source__code cortex-source__request",
		children: [/* @__PURE__ */ (0, W.jsx)(j, {
			tone: "frost",
			className: "cortex-source__verb",
			children: t[1]
		}), /* @__PURE__ */ (0, W.jsx)("span", {
			className: "cortex-source__path",
			children: t[2]
		})]
	}) : /* @__PURE__ */ (0, W.jsx)("code", {
		className: "cortex-code cortex-source__code cortex-source__request",
		children: e
	});
}
function ex(e) {
	let { title: t, tag: n, shows: r, read: i, request: a, sqlView: o, fields: s, served: c, filters: l, formula: u, freshness: d, caveats: f, foot: p, notReported: m, onClose: h } = e, g = {
		...nx,
		...e.labels
	}, _ = Wb(h), v = (0, tx.useId)();
	return /* @__PURE__ */ (0, W.jsxs)(W.Fragment, { children: [/* @__PURE__ */ (0, W.jsx)("div", {
		className: "cortex-dialog-overlay",
		onClick: h
	}), /* @__PURE__ */ (0, W.jsxs)("div", {
		ref: _,
		className: "cortex-source",
		"data-tone": n?.tone,
		role: "dialog",
		"aria-modal": "true",
		"aria-labelledby": `${v}-title`,
		tabIndex: -1,
		children: [
			/* @__PURE__ */ (0, W.jsxs)("header", {
				className: "cortex-source__head",
				children: [/* @__PURE__ */ (0, W.jsxs)("div", {
					className: "cortex-source__title-group",
					children: [/* @__PURE__ */ (0, W.jsx)("h2", {
						className: "cortex-source__title",
						id: `${v}-title`,
						children: t
					}), n && /* @__PURE__ */ (0, W.jsx)(j, {
						tone: n.tone,
						children: n.label
					})]
				}), /* @__PURE__ */ (0, W.jsx)(U, {
					variant: "quiet",
					size: "small",
					onClick: h,
					children: g.close
				})]
			}),
			/* @__PURE__ */ (0, W.jsxs)("div", {
				className: "cortex-source__body",
				tabIndex: 0,
				role: "region",
				"aria-label": t,
				children: [
					/* @__PURE__ */ (0, W.jsxs)("section", {
						className: "cortex-source__lead",
						children: [/* @__PURE__ */ (0, W.jsxs)("div", {
							className: "cortex-source__lead-main",
							children: [/* @__PURE__ */ (0, W.jsx)("h3", {
								className: "cortex-source__label",
								children: g.shows
							}), /* @__PURE__ */ (0, W.jsx)("p", {
								className: "cortex-source__shows",
								children: r
							})]
						}), /* @__PURE__ */ (0, W.jsxs)("div", {
							className: "cortex-source__lead-read",
							children: [/* @__PURE__ */ (0, W.jsx)("h3", {
								className: "cortex-source__label",
								children: g.read
							}), /* @__PURE__ */ (0, W.jsx)("p", {
								className: "cortex-source__read",
								children: i
							})]
						})]
					}),
					/* @__PURE__ */ (0, W.jsxs)("div", {
						className: "cortex-source__cols",
						children: [/* @__PURE__ */ (0, W.jsxs)("section", {
							className: "cortex-source__fields",
							"aria-labelledby": `${v}-fields`,
							children: [/* @__PURE__ */ (0, W.jsx)("h3", {
								className: "cortex-source__label",
								id: `${v}-fields`,
								children: g.fields
							}), /* @__PURE__ */ (0, W.jsx)("div", {
								className: "cortex-table-scroll",
								children: /* @__PURE__ */ (0, W.jsxs)("table", {
									className: "cortex-table cortex-source__table",
									"data-served": c || void 0,
									children: [/* @__PURE__ */ (0, W.jsx)("thead", { children: /* @__PURE__ */ (0, W.jsxs)("tr", { children: [
										/* @__PURE__ */ (0, W.jsx)("th", {
											scope: "col",
											children: g.field
										}),
										/* @__PURE__ */ (0, W.jsx)("th", {
											scope: "col",
											children: g.meaning
										}),
										c && /* @__PURE__ */ (0, W.jsx)("th", {
											scope: "col",
											children: g.value
										})
									] }) }), /* @__PURE__ */ (0, W.jsx)("tbody", { children: s.map((e) => /* @__PURE__ */ (0, W.jsxs)("tr", { children: [
										/* @__PURE__ */ (0, W.jsxs)("td", {
											"data-cell": "field",
											children: [Vb(e.name) && /* @__PURE__ */ (0, W.jsx)("span", {
												className: "cortex-source__label-name",
												children: Bb(e.name)
											}), /* @__PURE__ */ (0, W.jsx)(j, {
												tone: "violet",
												className: "cortex-source__name",
												children: e.name
											})]
										}),
										/* @__PURE__ */ (0, W.jsx)("td", {
											"data-cell": "meaning",
											className: "cortex-source__meaning",
											children: e.meaning
										}),
										c && /* @__PURE__ */ (0, W.jsx)("td", {
											"data-cell": "value",
											children: /* @__PURE__ */ (0, W.jsx)(Qb, {
												value: e.value ?? null,
												label: e.name,
												notReported: m
											})
										})
									] }, e.name)) })]
								})
							})]
						}), /* @__PURE__ */ (0, W.jsxs)("aside", {
							className: "cortex-source__rail",
							"aria-label": g.request,
							children: [
								/* @__PURE__ */ (0, W.jsxs)("section", { children: [/* @__PURE__ */ (0, W.jsx)("h3", {
									className: "cortex-source__label",
									children: g.request
								}), a ? /* @__PURE__ */ (0, W.jsx)($b, { text: a }) : /* @__PURE__ */ (0, W.jsx)(j, {
									className: "cortex-source__missing",
									children: m
								})] }),
								/* @__PURE__ */ (0, W.jsxs)("section", { children: [/* @__PURE__ */ (0, W.jsx)("h3", {
									className: "cortex-source__label",
									children: g.sqlView
								}), o ? /* @__PURE__ */ (0, W.jsx)("code", {
									className: "cortex-code cortex-source__code cortex-source__view",
									children: o
								}) : /* @__PURE__ */ (0, W.jsx)(j, {
									className: "cortex-source__missing",
									children: m
								})] }),
								/* @__PURE__ */ (0, W.jsxs)("section", { children: [/* @__PURE__ */ (0, W.jsx)("h3", {
									className: "cortex-source__label",
									children: g.filters
								}), /* @__PURE__ */ (0, W.jsx)("p", {
									className: "cortex-source__prose",
									children: l
								})] }),
								/* @__PURE__ */ (0, W.jsxs)("section", { children: [/* @__PURE__ */ (0, W.jsx)("h3", {
									className: "cortex-source__label",
									children: g.freshness
								}), /* @__PURE__ */ (0, W.jsx)(j, {
									tone: "frost",
									className: "cortex-source__status",
									children: d
								})] })
							]
						})]
					}),
					/* @__PURE__ */ (0, W.jsxs)("section", {
						"aria-labelledby": `${v}-calc`,
						children: [/* @__PURE__ */ (0, W.jsx)("h3", {
							className: "cortex-source__label",
							id: `${v}-calc`,
							children: g.calculation
						}), /* @__PURE__ */ (0, W.jsx)("p", {
							className: "cortex-code cortex-source__formula",
							children: u ?? m
						})]
					}),
					f.length > 0 && /* @__PURE__ */ (0, W.jsxs)("section", {
						className: "cortex-source__issues",
						"aria-labelledby": `${v}-issues`,
						children: [/* @__PURE__ */ (0, W.jsx)("h3", {
							className: "cortex-source__label",
							id: `${v}-issues`,
							"data-tone": "warning",
							children: g.issues
						}), /* @__PURE__ */ (0, W.jsx)("ul", {
							className: "cortex-source__issue-list",
							children: f.map((e, t) => /* @__PURE__ */ (0, W.jsxs)("li", {
								className: "cortex-source__issue",
								children: [/* @__PURE__ */ (0, W.jsx)("span", {
									className: "cortex-source__issue-mark",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, W.jsx)("span", { children: e })]
							}, `${t}-${e.slice(0, 24)}`))
						})]
					})
				]
			}),
			p && /* @__PURE__ */ (0, W.jsx)("footer", {
				className: "cortex-source__foot",
				children: p
			})
		]
	})] });
}
var tx, W, nx, rx, ix = o((() => {
	tx = /* @__PURE__ */ u(m()), M(), Ub(), Am(), qb(), Jb(), W = A(), nx = {
		shows: "what it shows",
		read: "how to read it",
		request: "request",
		sqlView: "sql view",
		fields: "fields",
		filters: "filters",
		calculation: "calculation",
		freshness: "freshness",
		issues: "known issues",
		field: "field",
		meaning: "meaning",
		value: "served value",
		close: "Close"
	}, rx = /^([A-Z]{3,7}) (\S.*)$/;
}));
// src/help/CardHelp.tsx
function ax(e) {
	return mx[e] ?? null;
}
function ox(e) {
	return e.tone ? e.tone : e.status === "captured post_api" ? "frost" : e.status === "wrong semantics" ? "critical" : "warning";
}
function sx(e, t) {
	return e.replaceAll("{run}", (t ? st(t) : null) ?? "not reported");
}
function cx(e) {
	let t = (0, dx.useRef)(e);
	t.current = e, (0, dx.useEffect)(() => {
		let e = new AbortController();
		return window.addEventListener("keydown", (e) => {
			e.key === "Escape" && (e.preventDefault(), e.stopImmediatePropagation(), t.current());
		}, {
			capture: !0,
			signal: e.signal
		}), () => e.abort();
	}, []);
}
function lx({ entry: e, served: t, onClose: n }) {
	cx(n);
	let r = t != null, i = e.fields.map((e) => ({
		name: e.name,
		meaning: e.meaning,
		value: r && Object.prototype.hasOwnProperty.call(t, e.name) ? t[e.name] ?? null : void 0
	}));
	return /* @__PURE__ */ (0, px.jsx)(ex, {
		title: e.title,
		tag: {
			label: e.status,
			tone: ox(e)
		},
		shows: e.shows,
		read: e.read,
		request: e.route,
		sqlView: e.sql_view,
		fields: i,
		served: r,
		filters: sx(e.filters, e.capture),
		formula: e.formula,
		freshness: sx(e.freshness, e.capture),
		caveats: e.caveats,
		foot: e.foot,
		notReported: "not reported",
		onClose: n
	});
}
function ux({ entryKey: e, served: t }) {
	let [n, r] = (0, dx.useState)(null), i = ax(e);
	return i ? /* @__PURE__ */ (0, px.jsxs)(px.Fragment, { children: [/* @__PURE__ */ (0, px.jsx)(b_, {
		label: `Help: ${i.title}`,
		onClick: () => r(document.querySelector(".cortex-overview") ?? document.body)
	}), n && (0, fx.createPortal)(/* @__PURE__ */ (0, px.jsx)(lx, {
		entry: i,
		served: t,
		onClose: () => r(null)
	}), n)] }) : null;
}
var dx, fx, px, mx, hx = o((() => {
	dx = /* @__PURE__ */ u(m(), 1), fx = /* @__PURE__ */ u(g(), 1), Ig(), xt(), S_(), ix(), px = A(), mx = Fg;
})), gx = o((() => {}));
// ../../../foundation/frontend/src/core/components/ContentState.tsx
function _x({ status: e, detail: t, onRetry: n }) {
	return /* @__PURE__ */ (0, vx.jsxs)("div", {
		className: "cortex-content-state",
		"data-state": e,
		children: [e === "loading" ? /* @__PURE__ */ (0, vx.jsx)(wm, { label: "Loading content" }) : e === "error" ? /* @__PURE__ */ (0, vx.jsx)(Mm, {
			title: "Request failed",
			detail: t
		}) : /* @__PURE__ */ (0, vx.jsxs)("p", {
			role: "status",
			"aria-live": "polite",
			children: [e === "empty" ? "No observations for this selection." : e === "unavailable" ? "Data unavailable." : e === "stale" ? "Showing stale observations; refresh failed." : "Observation state unknown.", t && /* @__PURE__ */ (0, vx.jsxs)("span", { children: [" ", t] })]
		}), n && e !== "loading" && /* @__PURE__ */ (0, vx.jsx)(U, {
			compact: !0,
			variant: "quiet",
			onClick: n,
			children: "Retry"
		})]
	});
}
var vx, yx = o((() => {
	Dm(), Pm(), Am(), gx(), vx = A();
}));
// ../../../foundation/frontend/src/core/components/DataSurfaces.tsx
function bx({ children: e, tone: t = "quiet", title: n }) {
	return /* @__PURE__ */ (0, Sx.jsx)(j, {
		tone: t,
		title: n,
		children: e
	});
}
function xx({ children: e, tone: t = "quiet" }) {
	return /* @__PURE__ */ (0, Sx.jsx)(j, {
		tone: t,
		children: e
	});
}
var Sx, Cx = o((() => {
	Dm(), M(), zt(), Sx = A();
})), wx = o((() => {}));
// ../../../foundation/frontend/src/core/components/MessageRow.tsx
function Tx({ select: e, header: t, headerActions: n, headerEnd: r, meta: i, title: a, body: o, clampLines: s = 2, expanded: c, collapsed: l = "clamp", tone: u = "plain", receded: d = !1, sent: f = !1, staged: p = !1, actions: m, children: h, replaceBody: g = !1 }) {
	let _ = !c && l === "title", v = a != null && a !== "";
	return /* @__PURE__ */ (0, Ox.jsxs)("article", {
		className: "cortex-message",
		"data-tone": u,
		"data-staged": p || void 0,
		"data-receded": d ? f ? "sent" : "read" : void 0,
		"data-folded": _ || void 0,
		children: [/* @__PURE__ */ (0, Ox.jsx)("div", {
			className: "cortex-message__select",
			children: e
		}), /* @__PURE__ */ (0, Ox.jsxs)("div", {
			className: "cortex-message__main",
			children: [
				/* @__PURE__ */ (0, Ox.jsxs)("div", {
					className: "cortex-message__header",
					children: [
						t,
						n && /* @__PURE__ */ (0, Ox.jsx)("span", {
							className: "cortex-message__header-actions",
							children: n
						}),
						r && /* @__PURE__ */ (0, Ox.jsx)("span", {
							className: "cortex-message__header-end",
							children: r
						})
					]
				}),
				i && !_ && /* @__PURE__ */ (0, Ox.jsx)("div", {
					className: "cortex-message__meta",
					children: i
				}),
				v && /* @__PURE__ */ (0, Ox.jsx)("div", {
					className: "cortex-message__title",
					"data-clamped": _ || void 0,
					children: a
				}),
				!g && o !== void 0 && o !== "" && !(_ && v) && /* @__PURE__ */ (0, Ox.jsx)("p", {
					className: "cortex-message__body",
					"data-clamped": !c || void 0,
					style: { "--message-clamp": _ ? 1 : s },
					children: o
				}),
				h,
				m && /* @__PURE__ */ (0, Ox.jsx)("div", {
					className: "cortex-message__actions",
					children: m
				})
			]
		})]
	});
}
function Ex({ value: e, onChange: t, reason: n, onReason: r, onSave: i, onCancel: a, saveLabel: o = "Save revision", label: s = "Revise message" }) {
	return /* @__PURE__ */ (0, Ox.jsxs)("div", {
		className: "cortex-inline-form",
		children: [/* @__PURE__ */ (0, Ox.jsx)(dh, {
			compact: !0,
			rows: 4,
			"aria-label": s,
			value: e,
			onChange: (e) => t(e.target.value)
		}), /* @__PURE__ */ (0, Ox.jsxs)("div", {
			className: "cortex-inline-form__row",
			children: [
				/* @__PURE__ */ (0, Ox.jsx)(uh, {
					compact: !0,
					"aria-label": "Reason for revision",
					placeholder: "Reason (optional)",
					value: n,
					onChange: (e) => r(e.target.value)
				}),
				/* @__PURE__ */ (0, Ox.jsx)(U, {
					size: "small",
					disabled: e.trim() === "",
					onClick: i,
					children: o
				}),
				/* @__PURE__ */ (0, Ox.jsx)(U, {
					variant: "quiet",
					size: "small",
					onClick: a,
					children: "cancel"
				})
			]
		})]
	});
}
function Dx({ question: e, reason: t, onReason: n, reasonRequired: r, confirmLabel: i, onConfirm: a, onCancel: o, tone: s }) {
	return /* @__PURE__ */ (0, Ox.jsxs)("div", {
		className: "cortex-inline-form__row",
		role: "group",
		"aria-label": e,
		"data-tone": s,
		children: [
			/* @__PURE__ */ (0, Ox.jsx)("span", {
				className: "cortex-inline-form__question",
				children: e
			}),
			/* @__PURE__ */ (0, Ox.jsx)(uh, {
				compact: !0,
				"aria-label": "Reason",
				"aria-required": r,
				placeholder: r ? "Reason (required)" : "Reason (optional)",
				value: t,
				onChange: (e) => n(e.target.value)
			}),
			/* @__PURE__ */ (0, Ox.jsx)(U, {
				size: "small",
				variant: s === "critical" ? "destructive" : "consequential",
				disabled: r && t.trim() === "",
				onClick: a,
				children: i
			}),
			/* @__PURE__ */ (0, Ox.jsx)(U, {
				variant: "quiet",
				size: "small",
				onClick: o,
				children: "cancel"
			})
		]
	});
}
var Ox, kx = o((() => {
	Am(), gh(), wx(), Ox = A();
})), Ax = o((() => {}));
// ../../../foundation/frontend/src/core/layout/Workspace.tsx
function jx({ children: e }) {
	return /* @__PURE__ */ (0, Mx.jsx)("div", {
		className: "cortex-control-row",
		children: e
	});
}
var Mx, Nx = o((() => {
	Ax(), Mx = A();
}));
// ../../../foundation/frontend/src/core/components/ProjectMark.tsx
function Px(e) {
	let t = e?.toLowerCase().replace(/[\s_]+/g, "-") ?? "";
	return Lx.test(t) ? `var(--cortex-project-${t}, var(--cortex-project-fallback))` : "var(--cortex-project-fallback)";
}
function Fx({ project: e }) {
	return /* @__PURE__ */ (0, Ix.jsx)("span", {
		className: "cortex-overview__swatch",
		"aria-hidden": "true",
		style: { "--swatch": Px(e) }
	});
}
var Ix, Lx, Rx = o((() => {
	Ix = A(), Lx = /^[a-z0-9-]+$/;
}));
// src/threads/ThreadMessages.tsx
function zx({ view: e, staged: t, sent: n = /* @__PURE__ */ new Set(), read: r = /* @__PURE__ */ new Set(), onStage: i, onRespond: a }) {
	let [o, s] = (0, Bx.useState)(() => /* @__PURE__ */ new Set()), [c, l] = (0, Bx.useState)({}), [u, d] = (0, Bx.useState)({}), [f, p] = (0, Bx.useState)(() => /* @__PURE__ */ new Set()), [m, h] = (0, Bx.useState)(null), [g, _] = (0, Bx.useState)(null), [v, y] = (0, Bx.useState)(null), [b, x] = (0, Bx.useState)(""), [S, C] = (0, Bx.useState)(""), [w, T] = (0, Bx.useState)(""), E = (e) => JSON.stringify([e.project_path, e.topic]);
	function D(e) {
		s((t) => {
			let n = new Set(t);
			return n.has(e) ? n.delete(e) : n.add(e), n;
		});
	}
	function ee(e) {
		x(c[e.message_id] ?? e.body ?? ""), T(""), h(e.message_id);
	}
	function O(e) {
		x(u[E(e)] ?? e.topic ?? ""), _(e.message_id);
	}
	function te(e) {
		C(""), y(e.message_id);
	}
	let ne = (e?.items ?? []).filter((e) => !f.has(E(e)));
	return /* @__PURE__ */ (0, G.jsxs)(G.Fragment, { children: [
		e === void 0 && /* @__PURE__ */ (0, G.jsx)(_x, {
			status: "unavailable",
			detail: "No messages response is supplied for this selection."
		}),
		e !== void 0 && /* @__PURE__ */ (0, G.jsxs)(bx, {
			tone: "quiet",
			children: [e.available == null ? `${e.returned} messages shown, the total is not reported` : `${e.returned} of ${e.available} messages shown`, e.complete ? "" : " · sample"]
		}),
		e !== void 0 && ne.length === 0 && /* @__PURE__ */ (0, G.jsx)(_x, {
			status: "empty",
			detail: `The messages response for this selection returned no messages${e.complete ? "" : ", and does not verify that there are none"}.`
		}),
		ne.map((e) => {
			let s = o.has(e.message_id), f = [
				e.edited_at == null ? null : "revised",
				e.unread_agent_count ? `unread by ${e.unread_agent_count} ${e.unread_agent_count === 1 ? "agent" : "agents"}` : null,
				e.advisor_sent_at == null ? null : `sent ${e.advisor_sent_at}`
			].filter(Boolean).join(" · "), ne = u[E(e)] ?? e.topic ?? void 0, re = c[e.message_id] ?? e.body ?? "";
			return /* @__PURE__ */ (0, G.jsxs)(Tx, {
				expanded: s,
				collapsed: "title",
				staged: t.has(e.message_id),
				sent: n.has(e.message_id),
				replaceBody: m === e.message_id,
				select: /* @__PURE__ */ (0, G.jsx)(cm, {
					state: n.has(e.message_id) ? "done" : t.has(e.message_id) ? "staged" : "empty",
					onToggle: () => i(e.message_id),
					labels: {
						empty: `Stage message ${e.message_id} for the hand-off`,
						staged: `Message ${e.message_id} is staged. Select to unstage`,
						done: `Message ${e.message_id} was sent to the advisor. Select to stage it again`
					}
				}),
				header: /* @__PURE__ */ (0, G.jsxs)(G.Fragment, { children: [
					/* @__PURE__ */ (0, G.jsxs)("span", {
						className: "cortex-chip-bar__chip",
						children: ["#", e.message_id]
					}),
					e.project_name != null && /* @__PURE__ */ (0, G.jsxs)("span", {
						className: "cortex-chip-bar__chip",
						children: [/* @__PURE__ */ (0, G.jsx)("span", {
							className: "cortex-chip-bar__swatch",
							style: { "--chip-swatch": Px(e.project_name) }
						}), /* @__PURE__ */ (0, G.jsx)("span", {
							style: { color: Px(e.project_name) },
							children: e.project_name
						})]
					}),
					e.sender_display_name != null && /* @__PURE__ */ (0, G.jsx)("span", {
						className: "cortex-chip-bar__chip",
						children: /* @__PURE__ */ (0, G.jsx)(o_, {
							provider: e.sender_model_provider,
							children: e.sender_display_name
						})
					}),
					e.kind != null && /* @__PURE__ */ (0, G.jsx)(bx, {
						tone: Vx[e.kind] ?? "quiet",
						children: e.kind
					}),
					!!e.response_requested && /* @__PURE__ */ (0, G.jsx)(bx, {
						tone: "warning",
						children: "▲ response requested"
					})
				] }),
				headerActions: /* @__PURE__ */ (0, G.jsxs)(G.Fragment, { children: [a && /* @__PURE__ */ (0, G.jsx)(U, {
					variant: "secondary",
					size: "small",
					"aria-label": `Respond to message ${e.message_id}`,
					onClick: (t) => a(e, t.currentTarget),
					children: "Respond"
				}), /* @__PURE__ */ (0, G.jsx)(U, {
					variant: "quiet",
					size: "small",
					"aria-expanded": s,
					onClick: () => D(e.message_id),
					children: s ? "collapse" : "expand"
				})] }),
				headerEnd: /* @__PURE__ */ (0, G.jsxs)(G.Fragment, { children: [e.operator_unread && !r.has(e.message_id) && /* @__PURE__ */ (0, G.jsx)(bx, {
					tone: "sodium",
					children: "● new"
				}), /* @__PURE__ */ (0, G.jsx)("span", { children: e.created_at })] }),
				meta: f === "" ? void 0 : f,
				title: ne,
				body: re === ne ? void 0 : re,
				actions: s ? /* @__PURE__ */ (0, G.jsxs)(G.Fragment, { children: [
					/* @__PURE__ */ (0, G.jsx)(U, {
						variant: "quiet",
						size: "small",
						onClick: () => ee(e),
						children: "Edit message"
					}),
					/* @__PURE__ */ (0, G.jsx)(U, {
						variant: "quiet",
						size: "small",
						onClick: () => O(e),
						children: "Rename thread"
					}),
					/* @__PURE__ */ (0, G.jsx)(U, {
						variant: "destructive",
						size: "small",
						onClick: () => te(e),
						children: "Delete thread"
					})
				] }) : void 0,
				children: [
					m === e.message_id && /* @__PURE__ */ (0, G.jsx)(Ex, {
						value: b,
						onChange: x,
						reason: w,
						onReason: T,
						onSave: () => {
							l((t) => ({
								...t,
								[e.message_id]: b
							})), h(null);
						},
						onCancel: () => h(null)
					}),
					g === e.message_id && /* @__PURE__ */ (0, G.jsxs)(jx, { children: [
						/* @__PURE__ */ (0, G.jsx)(uh, {
							compact: !0,
							"aria-label": "Thread title",
							value: b,
							onChange: (e) => x(e.target.value)
						}),
						/* @__PURE__ */ (0, G.jsx)(U, {
							variant: "primary",
							size: "small",
							onClick: () => {
								d((t) => ({
									...t,
									[E(e)]: b
								})), _(null);
							},
							children: "Save title"
						}),
						/* @__PURE__ */ (0, G.jsx)(U, {
							variant: "quiet",
							size: "small",
							onClick: () => _(null),
							children: "cancel"
						})
					] }),
					v === e.message_id && /* @__PURE__ */ (0, G.jsx)(Dx, {
						tone: "critical",
						question: `Delete thread "${u[E(e)] ?? e.topic ?? ""}" and every message in it?`,
						confirmLabel: "Delete thread",
						reasonRequired: !0,
						reason: S,
						onReason: C,
						onConfirm: () => {
							p((t) => /* @__PURE__ */ new Set([...t, E(e)])), y(null);
						},
						onCancel: () => y(null)
					})
				]
			}, e.message_id);
		})
	] });
}
var Bx, G, Vx, Hx = o((() => {
	Bx = /* @__PURE__ */ u(m(), 1), Am(), yx(), Cx(), gh(), kx(), um(), Nx(), Rx(), c_(), G = A(), Vx = {
		proposal: "frost",
		decision: "ok",
		critique: "warning",
		steering: "violet",
		question: "quiet"
	};
}));
// src/threads/SynapseThreads.tsx
function Ux({ views: e, project_path: t = null, topic: n = null, filter: r, order: i, staged: a, sent: o, read: s, onStage: c, onRespond: l }) {
	let u = e[h_(r, i, t, n)];
	return /* @__PURE__ */ (0, Wx.jsx)(zx, {
		view: u,
		staged: a,
		sent: o,
		read: s,
		onStage: c,
		onRespond: l
	});
}
var Wx, Gx = o((() => {
	y_(), Hx(), Wx = A();
}));
// src/threads/ThreadControls.tsx
function Kx({ filter: e, order: t, onFilter: n, onOrder: r }) {
	return /* @__PURE__ */ (0, qx.jsxs)(qx.Fragment, { children: [/* @__PURE__ */ (0, qx.jsx)("div", {
		title: Xx,
		children: /* @__PURE__ */ (0, qx.jsx)(ph, {
			segmented: !0,
			label: "Thread filter",
			options: Jx,
			value: e,
			onValueChange: (e) => {
				(e === "all" || e === "mine" || e === "response" || e === "decisions") && n(e);
			}
		})
	}), /* @__PURE__ */ (0, qx.jsx)(ph, {
		segmented: !0,
		label: "Message order",
		options: Yx,
		value: t,
		onValueChange: (e) => r(e === "oldest" ? "oldest" : "newest")
	})] });
}
var qx, Jx, Yx, Xx, Zx = o((() => {
	gh(), qx = A(), Jx = [
		{
			value: "all",
			label: "all"
		},
		{
			value: "to_you",
			label: "to you",
			disabled: !0
		},
		{
			value: "mine",
			label: "from you"
		},
		{
			value: "response",
			label: "response requested"
		},
		{
			value: "decisions",
			label: "proposals & decisions"
		}
	], Yx = [{
		value: "newest",
		label: "newest first"
	}, {
		value: "oldest",
		label: "oldest first"
	}], Xx = "'to you' is unavailable: the messages response serves no recipient field.";
}));
// ../../../foundation/frontend/src/core/runtime/copyText.ts
async function Qx(e) {
	try {
		if (navigator.clipboard?.writeText) return de("Writing to clipboard", "info"), await navigator.clipboard.writeText(e), de("Clipboard write succeeded", "success"), !0;
	} catch (e) {
		de(`Clipboard write failed, trying fallback: ${String(e)}`, "warning");
	}
	let t;
	try {
		let n = document.activeElement instanceof Element ? document.activeElement.closest("[role=\"dialog\"]") : null;
		if (t = document.createElement("textarea"), t.value = e, t.style.cssText = "position:fixed;opacity:0;pointer-events:none;", (n ?? document.body).appendChild(t), t.focus(), t.select(), t.setSelectionRange(0, e.length), de("Writing to clipboard with fallback", "info"), document.activeElement !== t) return de("Clipboard fallback could not take focus", "warning"), !1;
		if (document.execCommand("copy") && document.activeElement === t) return de("Clipboard fallback succeeded", "success"), !0;
		de("Clipboard fallback returned failure", "warning");
	} catch (e) {
		de(`Clipboard fallback failed: ${String(e)}`, "warning");
	} finally {
		t?.remove();
	}
	return !1;
}
var $x = o((() => {
	Pe();
}));
// src/threads/ThreadHandoffBar.tsx
function eS({ messages: e, staged: t, sent: n, unsent: r, unread: i, counts: a, clearStaged: o, onCopied: s, onRead: c, onResetSent: l }) {
	let [u, d] = (0, tS.useState)(10), [f, p] = (0, tS.useState)(!1), [m, h] = (0, tS.useState)(""), [g, _] = (0, tS.useState)(""), v = (0, tS.useRef)(null);
	(0, tS.useEffect)(() => {
		let e = new AbortController();
		return v.current = e, () => {
			e.abort(), v.current = null;
		};
	}, []);
	let y = (0, tS.useMemo)(() => new Map(e.map((e) => [e.message_id, e])), [e]), b = (e) => [...e].flatMap((e) => y.get(e) ?? []);
	async function x(e, t) {
		if (!e.length) return;
		let n = "Source: Synapse shared thread\n\n" + e.map((e) => `#${e.message_id} [${e.created_at ?? ""}] ${e.sender_id ?? ""} ${e.kind ?? ""}${e.topic ? ` [${e.topic}]` : ""}\nProject: ${e.project_name ?? ""} (${e.project_path})\n${e.body ?? ""}`).join("\n\n"), r = v.current?.signal;
		if (!r || r.aborted) return;
		h(n);
		let i = await Qx(n);
		r.aborted || (i ? (s(e.map((e) => e.message_id)), _(`${t}: copied and marked sent. Read state unchanged. ${rS}`)) : _("Clipboard unavailable. Select and copy the text below; sent state has not changed."));
	}
	return /* @__PURE__ */ (0, nS.jsxs)(nS.Fragment, { children: [/* @__PURE__ */ (0, nS.jsxs)(f_, {
		className: "cortex-handoff",
		"aria-label": "Hand-off to advisor",
		children: [/* @__PURE__ */ (0, nS.jsxs)("div", {
			className: "cortex-handoff__actions",
			children: [
				/* @__PURE__ */ (0, nS.jsxs)(U, {
					variant: "quiet",
					size: "small",
					disabled: !r.size,
					onClick: () => void x(b(r), "Copy unsent"),
					children: ["Copy unsent · ", a.unsent ?? "not reported"]
				}),
				/* @__PURE__ */ (0, nS.jsxs)(U, {
					variant: "quiet",
					size: "small",
					disabled: !t.size,
					onClick: () => void x(b(t), "Copy selected"),
					children: ["Copy selected · ", t.size]
				}),
				/* @__PURE__ */ (0, nS.jsxs)("span", {
					role: "group",
					"aria-label": "Copy the last messages in served order",
					className: "cortex-handoff__actions",
					children: [
						/* @__PURE__ */ (0, nS.jsx)(U, {
							variant: "quiet",
							size: "small",
							disabled: u <= 5,
							"aria-label": "Five fewer",
							onClick: () => d((e) => e - 5),
							children: "−"
						}),
						/* @__PURE__ */ (0, nS.jsxs)(U, {
							variant: "secondary",
							size: "small",
							disabled: !e.length,
							onClick: () => void x(e.slice(0, u), `Copy last ${u}`),
							children: ["Copy last ", u]
						}),
						/* @__PURE__ */ (0, nS.jsx)(U, {
							variant: "quiet",
							size: "small",
							disabled: u >= 50,
							"aria-label": "Five more",
							onClick: () => d((e) => e + 5),
							children: "+"
						})
					]
				}),
				/* @__PURE__ */ (0, nS.jsx)("span", { className: "cortex-handoff__spacer" }),
				/* @__PURE__ */ (0, nS.jsxs)(U, {
					variant: "quiet",
					size: "small",
					disabled: !i.size,
					onClick: () => {
						c([...i]), _(`Marked read. ${rS}`);
					},
					children: ["mark read · ", a.unread ?? "not reported"]
				}),
				/* @__PURE__ */ (0, nS.jsxs)(U, {
					variant: "quiet",
					size: "small",
					disabled: !t.size,
					onClick: o,
					children: ["clear staged · ", t.size]
				}),
				/* @__PURE__ */ (0, nS.jsx)(U, {
					variant: "quiet",
					size: "small",
					disabled: !n.size,
					onClick: () => {
						f ? (l([...n]), p(!1), _(`Sent state reset. ${rS}`)) : p(!0);
					},
					children: f ? "confirm reset?" : `reset sent · ${a.sent ?? "not reported"}`
				})
			]
		}), /* @__PURE__ */ (0, nS.jsxs)("div", {
			className: "cortex-handoff__legend",
			children: [
				/* @__PURE__ */ (0, nS.jsxs)("span", { children: [/* @__PURE__ */ (0, nS.jsx)("span", {
					className: "cortex-handoff__swatch",
					"data-state": "unsent"
				}), "unsent"] }),
				/* @__PURE__ */ (0, nS.jsxs)("span", { children: [/* @__PURE__ */ (0, nS.jsx)("span", {
					className: "cortex-handoff__swatch",
					"data-state": "staged"
				}), "staged"] }),
				/* @__PURE__ */ (0, nS.jsxs)("span", { children: [/* @__PURE__ */ (0, nS.jsx)("span", {
					className: "cortex-handoff__swatch",
					"data-state": "sent"
				}), "sent to advisor"] }),
				/* @__PURE__ */ (0, nS.jsx)(bx, {
					tone: "sodium",
					children: "● new to you"
				}),
				/* @__PURE__ */ (0, nS.jsx)("span", { className: "cortex-handoff__spacer" }),
				/* @__PURE__ */ (0, nS.jsx)("span", {
					className: "cortex-handoff__note",
					role: "status",
					children: g
				})
			]
		})]
	}), m && /* @__PURE__ */ (0, nS.jsxs)("div", {
		className: "cortex-export",
		children: [/* @__PURE__ */ (0, nS.jsxs)("div", { children: [/* @__PURE__ */ (0, nS.jsx)("span", { children: g }), /* @__PURE__ */ (0, nS.jsx)(U, {
			variant: "quiet",
			size: "small",
			onClick: () => h(""),
			children: "Close"
		})] }), /* @__PURE__ */ (0, nS.jsx)(dh, {
			inline: !0,
			compact: !0,
			readOnly: !0,
			value: m,
			"aria-label": "Copy text"
		})]
	})] });
}
var tS, nS, rS, iS = o((() => {
	tS = /* @__PURE__ */ u(m(), 1), Tt(), Am(), gh(), Cx(), m_(), $x(), nS = A(), rS = "Showcase action: nothing is sent to the server, so the supplied counts are not recounted.";
}));
// src/threads/ThreadsPanel.tsx
function aS({ title: e, label: t, views: n, selection: r, project_path: i = null, handoffMessages: a, openFleet: o, onRespond: s }) {
	let c = n[h_(r.filter, r.order, i, r.topic)], l = {
		"capture.run": null,
		"capture.complete": null,
		service_version: c?.service_version ?? null,
		returned: c?.returned ?? null,
		available: c?.available ?? null,
		complete: c?.complete ?? null
	};
	return /* @__PURE__ */ (0, oS.jsx)(d_, {
		"aria-label": t,
		title: e,
		scroll: !0,
		actions: /* @__PURE__ */ (0, oS.jsxs)(oS.Fragment, { children: [/* @__PURE__ */ (0, oS.jsx)(Kx, {
			filter: r.filter,
			order: r.order,
			onFilter: r.setFilter,
			onOrder: r.setOrder
		}), /* @__PURE__ */ (0, oS.jsx)(ux, {
			entryKey: "threads_overview",
			served: l
		})] }),
		toolbar: /* @__PURE__ */ (0, oS.jsxs)(oS.Fragment, { children: [r.topic && /* @__PURE__ */ (0, oS.jsxs)(j, {
			tone: "violet",
			className: "cortex-threads__topic-chip",
			ariaLabel: `Remove the topic filter ${r.topic}`,
			onClick: () => r.setTopic(null),
			children: [
				"topic · ",
				r.topic,
				" ×"
			]
		}), /* @__PURE__ */ (0, oS.jsx)(eS, {
			messages: a,
			staged: r.staged,
			sent: r.sent,
			unsent: r.unsent,
			unread: r.unread,
			counts: r.counts,
			clearStaged: r.clearStaged,
			onCopied: r.copied,
			onRead: r.markRead,
			onResetSent: r.resetSent
		})] }),
		footer: /* @__PURE__ */ (0, oS.jsx)("div", {
			className: "cortex-threads__foot",
			children: /* @__PURE__ */ (0, oS.jsx)(U, {
				variant: "quiet",
				size: "small",
				"aria-label": "Agent commands",
				onClick: o,
				children: "Agent commands"
			})
		}),
		children: /* @__PURE__ */ (0, oS.jsx)(Ux, {
			views: n,
			project_path: i,
			topic: r.topic,
			filter: r.filter,
			order: r.order,
			staged: r.staged,
			sent: r.sent,
			read: r.read,
			onStage: r.stage,
			onRespond: s
		})
	});
}
var oS, sS = o((() => {
	Am(), M(), m_(), y_(), hx(), Gx(), Zx(), iS(), oS = A();
}));
// src/threads/useThreadSelection.ts
function cS(e) {
	let [t, n] = (0, lS.useState)("all"), [r, i] = (0, lS.useState)("newest"), [a, o] = (0, lS.useState)(null), [s, c] = (0, lS.useState)(() => /* @__PURE__ */ new Set()), [l, u] = (0, lS.useState)(() => new Set(e?.sent_message_ids ?? uS)), [d, f] = (0, lS.useState)(() => new Set(e?.unsent_message_ids ?? uS)), [p, m] = (0, lS.useState)(() => new Set(e?.unread_message_ids ?? uS)), [h, g] = (0, lS.useState)(() => /* @__PURE__ */ new Set()), [_, v] = (0, lS.useState)({
		sent: !1,
		unsent: !1,
		unread: !1
	});
	function y(e) {
		v((e) => ({
			...e,
			sent: !0,
			unsent: !0
		})), u((t) => new Set([...t].filter((t) => !e.includes(t)))), f((t) => /* @__PURE__ */ new Set([...t, ...e]));
	}
	function b(e) {
		l.has(e) ? y([e]) : c((t) => {
			let n = new Set(t);
			return n.has(e) ? n.delete(e) : n.add(e), n;
		});
	}
	return {
		filter: t,
		setFilter: n,
		order: r,
		setOrder: i,
		topic: a,
		setTopic: o,
		staged: s,
		sent: l,
		unsent: d,
		unread: p,
		read: h,
		counts: e === null ? dS : {
			sent: _.sent ? null : e.sent_count,
			unsent: _.unsent ? null : e.unsent_count,
			unread: _.unread ? null : e.unread_count_label
		},
		stage: b,
		copied: (e) => {
			v((e) => ({
				...e,
				sent: !0,
				unsent: !0
			})), u((t) => /* @__PURE__ */ new Set([...t, ...e])), f((t) => new Set([...t].filter((t) => !e.includes(t)))), c((t) => new Set([...t].filter((t) => !e.includes(t))));
		},
		markRead: (e) => {
			m((t) => new Set([...t].filter((t) => !e.includes(t)))), g((t) => /* @__PURE__ */ new Set([...t, ...e])), v((e) => ({
				...e,
				unread: !0
			}));
		},
		resetSent: y,
		clearStaged: () => c(/* @__PURE__ */ new Set())
	};
}
var lS, uS, dS, fS = o((() => {
	lS = /* @__PURE__ */ u(m(), 1), uS = [], dS = {
		sent: null,
		unsent: null,
		unread: null
	};
})), pS = o((() => {}));
// ../../../foundation/frontend/src/core/components/Tooltip.tsx
function mS({ text: e, children: t }) {
	let [n, r] = (0, hS.useState)(), i = (0, hS.useCallback)((e) => {
		e && r(Number.parseFloat(getComputedStyle(e).getPropertyValue("--cortex-space-xs")));
	}, []);
	return /* @__PURE__ */ (0, gS.jsx)(Up, { children: /* @__PURE__ */ (0, gS.jsxs)(qp, { children: [/* @__PURE__ */ (0, gS.jsx)(Yp, {
		asChild: !0,
		children: t
	}), /* @__PURE__ */ (0, gS.jsx)($p, { children: /* @__PURE__ */ (0, gS.jsx)(tm, {
		ref: i,
		className: "cortex-tooltip",
		sideOffset: n,
		children: e
	}) })] }) });
}
var hS, gS, _S = o((() => {
	hS = /* @__PURE__ */ u(m()), om(), pS(), gS = A();
})), vS = o((() => {}));
// ../../../foundation/frontend/src/core/components/Dialog.tsx
function yS({ label: e = "Close", onClick: t }) {
	return /* @__PURE__ */ (0, CS.jsx)(mS, {
		text: e,
		children: /* @__PURE__ */ (0, CS.jsx)(U, {
			compact: !0,
			iconOnly: !0,
			variant: "quiet",
			"aria-label": e,
			onClick: t,
			children: /* @__PURE__ */ (0, CS.jsx)(oh, { "aria-hidden": "true" })
		})
	});
}
function bS({ title: e, eyebrow: t, notice: n, onClose: r, closeLabel: i }) {
	return /* @__PURE__ */ (0, CS.jsxs)("header", {
		className: "cortex-dialog-heading",
		children: [
			/* @__PURE__ */ (0, CS.jsxs)("div", {
				className: "cortex-dialog-heading__title",
				children: [t !== void 0 && /* @__PURE__ */ (0, CS.jsx)("span", {
					className: "cortex-field-label",
					children: t
				}), /* @__PURE__ */ (0, CS.jsx)("h2", { children: e })]
			}),
			n !== void 0 && /* @__PURE__ */ (0, CS.jsx)("div", {
				className: "cortex-dialog-heading__notice",
				children: n
			}),
			/* @__PURE__ */ (0, CS.jsx)(yS, {
				label: i,
				onClick: r
			})
		]
	});
}
function xS({ layout: e = "standard", dismissOnBackdrop: t = !0, dismissOnEscape: n = !0, onEscapeDismiss: r, wrapFromPanel: i = !1, overlayClassName: a, contentInOverlay: o = !1, open: s, onClose: c, title: l, titleAccessory: u, toolbar: d, description: f, returnFocus: p, focusPanel: m = !1, className: h, closeLabel: g = "Close", children: _ }) {
	let v = (0, SS.useRef)(null), y = (0, SS.useRef)(null);
	if (e === "custom") {
		let e = /* @__PURE__ */ (0, CS.jsxs)(Qs, {
			ref: y,
			className: ["cortex-dialog", h].filter(Boolean).join(" "),
			"aria-label": l,
			"aria-labelledby": void 0,
			"aria-describedby": void 0,
			tabIndex: -1,
			onOpenAutoFocus: (e) => {
				e.preventDefault(), v.current = document.activeElement instanceof HTMLElement ? document.activeElement : null, y.current?.focus({ preventScroll: !0 });
			},
			onCloseAutoFocus: (e) => {
				e.preventDefault();
				let t = p?.current ?? v.current;
				t?.isConnected && t.focus({ preventScroll: !0 });
			},
			onKeyDownCapture: (e) => {
				if (!i || e.key !== "Tab" || !e.shiftKey || e.target !== e.currentTarget) return;
				let t = Array.from(e.currentTarget.querySelectorAll("button, select, textarea, input, a[href], [tabindex]")).filter((e) => e.tabIndex >= 0 && !e.matches(":disabled") && e.getClientRects().length > 0), n = t[t.length - 1];
				n && (e.preventDefault(), n.focus());
			},
			onPointerDownOutside: (e) => e.preventDefault(),
			onEscapeKeyDown: (e) => {
				e.preventDefault(), n && (r ?? c)();
			},
			children: [/* @__PURE__ */ (0, CS.jsx)(nc, {
				hidden: !0,
				children: l
			}), _]
		});
		return /* @__PURE__ */ (0, CS.jsxs)(Hs, {
			open: s,
			children: [/* @__PURE__ */ (0, CS.jsx)(Js, {
				className: ["cortex-dialog-overlay", a].filter(Boolean).join(" "),
				onClick: (e) => {
					t && e.target === e.currentTarget && c();
				},
				children: o && e
			}), !o && e]
		});
	}
	return /* @__PURE__ */ (0, CS.jsx)(Hs, {
		open: s,
		onOpenChange: (e) => {
			e || c();
		},
		children: /* @__PURE__ */ (0, CS.jsxs)(Ks, { children: [/* @__PURE__ */ (0, CS.jsx)(Js, {
			className: "cortex-dialog-overlay",
			onClick: (e) => {
				e.target === e.currentTarget && c();
			}
		}), /* @__PURE__ */ (0, CS.jsxs)(Qs, {
			ref: y,
			className: h ? `cortex-dialog ${h}` : "cortex-dialog",
			...f ? {} : { "aria-describedby": void 0 },
			onOpenAutoFocus: (e) => {
				m && (e.preventDefault(), v.current = document.activeElement instanceof HTMLElement ? document.activeElement : null, y.current?.focus({ preventScroll: !0 }));
			},
			onPointerDownOutside: (e) => {
				e.detail.originalEvent.target instanceof HTMLElement && e.detail.originalEvent.target.classList.contains("cortex-dialog-overlay") && e.preventDefault();
			},
			onCloseAutoFocus: (e) => {
				let t = p?.current ?? (m ? v.current : null);
				t?.isConnected && (e.preventDefault(), t.focus());
			},
			children: [
				/* @__PURE__ */ (0, CS.jsxs)("header", {
					className: "cortex-dialog-heading",
					children: [u ? /* @__PURE__ */ (0, CS.jsxs)("div", {
						className: "cortex-dialog-title-group",
						children: [/* @__PURE__ */ (0, CS.jsx)(nc, { children: l }), u]
					}) : /* @__PURE__ */ (0, CS.jsx)(nc, { children: l }), /* @__PURE__ */ (0, CS.jsx)(mS, {
						text: g,
						children: /* @__PURE__ */ (0, CS.jsx)(ac, {
							asChild: !0,
							children: /* @__PURE__ */ (0, CS.jsx)(U, {
								compact: !0,
								iconOnly: !0,
								variant: "quiet",
								"aria-label": g,
								children: /* @__PURE__ */ (0, CS.jsx)(oh, { "aria-hidden": "true" })
							})
						})
					})]
				}),
				f && /* @__PURE__ */ (0, CS.jsx)(rc, { children: f }),
				d,
				d ? /* @__PURE__ */ (0, CS.jsx)("div", {
					className: "cortex-dialog__body",
					children: _
				}) : _
			]
		})] })
	});
}
var SS, CS, wS = o((() => {
	SS = /* @__PURE__ */ u(m()), om(), ch(), Am(), _S(), vS(), CS = A();
}));
// src/data/threadTopics.ts
function TS() {
	let e = ot("thread", "topics", {}), t = {};
	for (let e of ct("thread", "topics")) e.project_path !== null && (t[e.project_path] = e.response);
	return {
		topics: e,
		topics_by_project: t
	};
}
var ES = o((() => {
	xt();
}));
// src/threads/respondPayload.ts
function DS({ project_path: e, topic: t, kind: n, body: r, ref_message_id: i }) {
	if (e !== "@system") return {
		project_path: e,
		topic: t,
		kind: n,
		body: r,
		ref_message_id: i
	};
	let a = AS(r) ? r : `${OS}\n${r}`;
	return {
		project_path: e,
		topic: t,
		kind: kS,
		body: a,
		ref_message_id: i
	};
}
var OS, kS, AS, jS = o((() => {
	OS = "@system", kS = "steering", AS = (e) => e.split("\n", 1)[0]?.trim().toLowerCase() === OS;
}));
// src/threads/respondDraft.ts
function MS(e, t) {
	return e === null || t === "none" ? {
		kind: kS,
		topicDraft: "",
		prefix: ""
	} : {
		kind: e.kind !== null && IS.includes(e.kind) ? e.kind : kS,
		topicDraft: e.topic ?? "",
		prefix: BS(e)
	};
}
function NS(e, t) {
	let n = t ?? "@system", r = e === null ? "none" : "this", i = MS(e, r);
	return {
		destination: n,
		correlation: r,
		chosenKey: "",
		kind: i.kind,
		topicDraft: i.topicDraft,
		body: i.prefix
	};
}
function PS(e, t, n) {
	let r = {
		...t,
		...n
	}, i = MS(e, t.correlation), a = MS(e, r.correlation), o = i.prefix !== "" && t.body.startsWith(i.prefix) ? t.body.slice(i.prefix.length) : t.body;
	return {
		...r,
		kind: t.kind === i.kind ? a.kind : t.kind,
		topicDraft: t.topicDraft === i.topicDraft ? a.topicDraft : t.topicDraft,
		body: i.prefix === a.prefix ? t.body : o.startsWith(a.prefix) ? o : a.prefix + o
	};
}
function FS(e, t, n, r) {
	return zS(e, t) === "other" && !n ? "Choose a thread to link to" : r === "" ? "Name the topic" : t.body.replace(BS(e).trim(), "").replace(LS, "").trim() === "" ? "Write a message" : null;
}
var IS, LS, RS, zS, BS, VS = o((() => {
	jS(), IS = [
		"steering",
		"proposal",
		"decision",
		"critique",
		"question"
	], LS = /`?@system(?![\w-])`?/gi, RS = (e, t) => e !== null && e.project_path === t, zS = (e, t) => t.correlation === "this" && !RS(e, t.destination) ? "none" : t.correlation, BS = (e) => e === null ? "" : `Re #${e.message_id}: `;
}));
// src/threads/RespondForm.tsx
function HS({ hidden: e, source: t, initialProject: n, keptDraft: r, projects: i, threadTopics: a, onPrepare: o, onCancel: s, canShowTopic: c, onShowTopic: l }) {
	let [u, d] = (0, US.useState)(() => r ?? NS(t, n)), f = (e) => d((t) => ({
		...t,
		...e
	})), p = (0, US.useId)(), m = (0, US.useRef)(null), h = (0, US.useRef)(e), { destination: g, chosenKey: _, body: v } = u;
	(0, US.useEffect)(() => {
		h.current && !e && m.current?.focus(), h.current = e;
	}, [e]);
	let y = (e) => i?.find((t) => t.project_path === e)?.display_name ?? (t?.project_path === e ? t.project_name : null) ?? e, b = i ?? [], x = [...[...n !== null && !b.some((e) => e.project_path === n) ? [n] : [], ...b.map((e) => e.project_path)].map((e) => ({
		value: e,
		label: t?.project_path === e ? `${y(e)} (source)` : y(e)
	})), {
		value: OS,
		label: GS
	}], S = g === "@system" ? t?.project_path : g, C = S === void 0 ? a.topics : a.topics_by_project[S] ?? null, w = (C?.topics ?? []).map((e) => ({
		value: JS(e),
		label: e.project_path === g ? e.topic : `${y(e.project_path)} · ${e.topic}`
	})), T = C?.topics.find((e) => JS(e) === _), E = T !== void 0 && c(T.project_path, T.topic), D = g === "@system" ? kS : u.kind, ee = RS(t, g), O = zS(t, u), te = O === "other" ? T?.topic ?? "" : u.topicDraft.trim(), ne = O === "this" && t !== null ? t.message_id : null, re = FS(t, u, T !== void 0, te);
	function ie(e) {
		e.preventDefault(), re === null && o(DS({
			project_path: g,
			topic: te,
			kind: D,
			body: v,
			ref_message_id: ne
		}));
	}
	return /* @__PURE__ */ (0, K.jsxs)("form", {
		className: "cortex-respond__form",
		hidden: e,
		onSubmit: ie,
		children: [
			/* @__PURE__ */ (0, K.jsxs)("div", {
				className: "cortex-respond__field",
				children: [
					/* @__PURE__ */ (0, K.jsx)("span", {
						className: "cortex-field-label",
						children: "Destination"
					}),
					/* @__PURE__ */ (0, K.jsx)(fh, {
						label: "Destination",
						options: x,
						value: g,
						onValueChange: (e) => d((n) => PS(t, n, { destination: e }))
					}),
					/* @__PURE__ */ (0, K.jsxs)(xx, {
						tone: "violet",
						children: ["Sends to: ", g === "@system" ? GS : `${y(g)} · ${g}`]
					}),
					i === null && /* @__PURE__ */ (0, K.jsx)(xx, {
						tone: "warning",
						children: "The active-project list is not supplied by this capture"
					})
				]
			}),
			/* @__PURE__ */ (0, K.jsxs)("div", {
				className: "cortex-respond__field",
				children: [
					/* @__PURE__ */ (0, K.jsx)("span", {
						className: "cortex-field-label",
						children: "Correlation"
					}),
					/* @__PURE__ */ (0, K.jsx)(ph, {
						segmented: !0,
						label: "Correlation",
						value: O,
						onValueChange: (e) => d((n) => PS(t, n, { correlation: e })),
						options: t === null ? qS : [{
							...KS,
							disabled: !ee
						}, ...qS]
					}),
					O === "this" && /* @__PURE__ */ (0, K.jsxs)(xx, {
						tone: "frost",
						children: ["ref_message_id: ", ne]
					}),
					O === "none" && /* @__PURE__ */ (0, K.jsx)(xx, { children: "No thread message is referenced" }),
					t !== null && !ee && /* @__PURE__ */ (0, K.jsxs)(xx, {
						tone: "warning",
						children: ["This thread can be referenced only in its own project, ", y(t.project_path)]
					})
				]
			}),
			O === "other" && /* @__PURE__ */ (0, K.jsxs)("div", {
				className: "cortex-respond__field",
				children: [
					/* @__PURE__ */ (0, K.jsx)("span", {
						className: "cortex-field-label",
						children: "Thread"
					}),
					/* @__PURE__ */ (0, K.jsx)(fh, {
						label: "Thread to link to",
						placeholder: "Choose a thread",
						options: w,
						value: T === void 0 ? "" : _,
						onValueChange: (e) => f({ chosenKey: e }),
						disabled: w.length === 0
					}),
					C === null && /* @__PURE__ */ (0, K.jsx)(xx, {
						tone: "warning",
						children: "No topics response is supplied for this project"
					}),
					C !== null && !C.complete && /* @__PURE__ */ (0, K.jsxs)(xx, {
						tone: "warning",
						children: [
							C.returned,
							" of ",
							C.available,
							" topics listed"
						]
					}),
					/* @__PURE__ */ (0, K.jsx)(xx, { children: "Linked by topic. The topics list carries no message id, so ref_message_id is null." }),
					T !== void 0 && /* @__PURE__ */ (0, K.jsxs)("div", {
						className: "cortex-respond__linked",
						children: [
							/* @__PURE__ */ (0, K.jsxs)(xx, {
								tone: "violet",
								children: ["Last used ", T.last_used_at ?? "not reported"]
							}),
							/* @__PURE__ */ (0, K.jsx)(U, {
								variant: "quiet",
								size: "small",
								"aria-label": "Show threads with this topic",
								disabled: !E,
								onClick: () => l(T.project_path, T.topic, u),
								children: "Show threads"
							}),
							E ? /* @__PURE__ */ (0, K.jsxs)(xx, { children: ["Show threads closes this dialog and filters the board to this topic. ", t === null ? "The draft returns when you reopen Steer." : `The draft returns on Respond on #${t.message_id}: remove the topic filter to see that message again${T.project_path === t.project_path ? "" : ", then select All projects"}.`] }) : /* @__PURE__ */ (0, K.jsx)(xx, {
								tone: "warning",
								children: "Show threads is unavailable: no messages response is supplied for this topic"
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, K.jsxs)("div", {
				className: "cortex-respond__field",
				children: [
					/* @__PURE__ */ (0, K.jsx)("span", {
						className: "cortex-field-label",
						children: "Kind"
					}),
					/* @__PURE__ */ (0, K.jsx)(fh, {
						label: "Kind",
						options: WS,
						value: D,
						onValueChange: (e) => f({ kind: e }),
						disabled: g === OS
					}),
					g === "@system" && /* @__PURE__ */ (0, K.jsx)(xx, { children: "@system is distributed for steering posts only" })
				]
			}),
			/* @__PURE__ */ (0, K.jsxs)("div", {
				className: "cortex-respond__field",
				children: [/* @__PURE__ */ (0, K.jsx)("label", {
					className: "cortex-field-label",
					htmlFor: p + "-topic",
					children: "Topic"
				}), /* @__PURE__ */ (0, K.jsx)(uh, {
					id: p + "-topic",
					"aria-label": "Topic",
					value: O === "other" ? T?.topic ?? "" : u.topicDraft,
					readOnly: O === "other",
					placeholder: O === "other" ? "Set by the chosen thread" : "Name the topic",
					onChange: (e) => f({ topicDraft: e.target.value })
				})]
			}),
			/* @__PURE__ */ (0, K.jsxs)("div", {
				className: "cortex-respond__field",
				children: [/* @__PURE__ */ (0, K.jsx)("label", {
					className: "cortex-field-label",
					htmlFor: p + "-body",
					children: "Message"
				}), /* @__PURE__ */ (0, K.jsx)(dh, {
					ref: m,
					id: p + "-body",
					"aria-label": "Message",
					rows: 4,
					autoFocus: !0,
					value: v,
					onChange: (e) => f({ body: e.target.value }),
					onFocus: (e) => {
						let t = e.currentTarget;
						t.selectionEnd === 0 && t.setSelectionRange(t.value.length, t.value.length);
					}
				})]
			}),
			/* @__PURE__ */ (0, K.jsxs)("div", {
				className: "cortex-respond__actions",
				children: [
					re !== null && /* @__PURE__ */ (0, K.jsx)("span", {
						role: "status",
						children: /* @__PURE__ */ (0, K.jsx)(xx, {
							tone: "warning",
							children: re
						})
					}),
					/* @__PURE__ */ (0, K.jsx)(U, {
						variant: "quiet",
						size: "small",
						"aria-label": "Cancel",
						onClick: s,
						children: "Cancel"
					}),
					/* @__PURE__ */ (0, K.jsx)(U, {
						type: "submit",
						variant: "primary",
						"aria-label": "Prepare message",
						disabled: re !== null,
						title: re ?? void 0,
						children: "Prepare message"
					})
				]
			})
		]
	});
}
var US, K, WS, GS, KS, qS, JS, YS = o((() => {
	US = /* @__PURE__ */ u(m(), 1), Am(), Cx(), gh(), VS(), jS(), K = A(), WS = IS.map((e) => ({
		value: e,
		label: e
	})), GS = "All projects (@system)", KS = {
		value: "this",
		label: "This thread"
	}, qS = [{
		value: "none",
		label: "No correlation (general steering)"
	}, {
		value: "other",
		label: "Another thread"
	}], JS = (e) => JSON.stringify([e.project_path, e.topic]);
})), XS = o((() => {}));
// ../../../foundation/frontend/src/core/components/CodeSurface.tsx
function ZS({ children: e }) {
	return /* @__PURE__ */ (0, QS.jsx)("pre", {
		className: "cortex-code",
		children: e
	});
}
var QS, $S = o((() => {
	Cx(), XS(), QS = A();
}));
// src/threads/RespondResult.tsx
function eC({ payload: e, onEdit: t, onClose: n }) {
	let [r, i] = (0, tC.useState)(null), a = (0, tC.useRef)(null);
	(0, tC.useEffect)(() => {
		let e = new AbortController();
		return a.current = e, () => {
			e.abort(), a.current = null;
		};
	}, []);
	let o = JSON.stringify(e, null, 2), s = r?.text === o ? r : null;
	async function c() {
		let t = a.current?.signal;
		if (!t || t.aborted) return;
		let n = await Qx(o);
		t.aborted || (i({
			text: o,
			copied: n
		}), n && de(`Respond payload copied to the clipboard (project_path=${e.project_path})`, "info"));
	}
	return /* @__PURE__ */ (0, nC.jsxs)("section", {
		className: "cortex-respond__result",
		"aria-label": "Showcase action result",
		children: [
			/* @__PURE__ */ (0, nC.jsx)(xx, {
				tone: "warning",
				children: "Showcase action: prepared on this page, not delivered"
			}),
			/* @__PURE__ */ (0, nC.jsx)(xx, { children: "This public page is static. No Synapse service is behind it to receive a post, so nothing was sent." }),
			/* @__PURE__ */ (0, nC.jsx)(ZS, { children: o }),
			/* @__PURE__ */ (0, nC.jsxs)("div", {
				className: "cortex-respond__actions",
				children: [
					/* @__PURE__ */ (0, nC.jsxs)("span", {
						role: "status",
						children: [s?.copied === !0 && /* @__PURE__ */ (0, nC.jsx)(xx, {
							tone: "ok",
							children: "Payload copied to the clipboard"
						}), s?.copied === !1 && /* @__PURE__ */ (0, nC.jsx)(xx, {
							tone: "critical",
							children: "Clipboard unavailable. Select the payload above and copy it."
						})]
					}),
					/* @__PURE__ */ (0, nC.jsx)(U, {
						variant: "quiet",
						size: "small",
						"aria-label": "Edit message",
						onClick: t,
						children: "Edit message"
					}),
					/* @__PURE__ */ (0, nC.jsx)(U, {
						variant: "quiet",
						size: "small",
						"aria-label": "Done, close dialog",
						onClick: n,
						children: "Done"
					}),
					/* @__PURE__ */ (0, nC.jsx)(U, {
						variant: "primary",
						"aria-label": "Copy payload",
						autoFocus: !0,
						onClick: () => void c(),
						children: "Copy payload"
					})
				]
			})
		]
	});
}
var tC, nC, rC = o((() => {
	tC = /* @__PURE__ */ u(m(), 1), Pe(), $x(), Am(), $S(), Cx(), nC = A();
}));
// src/threads/RespondDialog.tsx
function iC({ request: e, returnFocus: t, projects: n, onClose: r, canShowTopic: i, onShowTopic: a }) {
	let [o, s] = (0, aC.useState)(null), [c, l] = (0, aC.useState)(!0), { source: u } = e, d = u === null ? "Steer" : u.topic ?? `Message #${u.message_id}`;
	function f(e) {
		s(e), l(!1), de(`Respond payload prepared, not delivered (project_path=${e.project_path}, kind=${e.kind}, ref_message_id=${e.ref_message_id})`, "info");
	}
	return /* @__PURE__ */ (0, oC.jsxs)(xS, {
		open: e.open,
		onClose: r,
		title: d,
		returnFocus: t,
		className: "cortex-respond",
		children: [/* @__PURE__ */ (0, oC.jsx)(HS, {
			hidden: !c,
			source: u,
			initialProject: e.project_path,
			keptDraft: e.draft,
			projects: n,
			threadTopics: sC,
			onPrepare: f,
			onCancel: r,
			canShowTopic: i,
			onShowTopic: a
		}), !c && o !== null && /* @__PURE__ */ (0, oC.jsx)(eC, {
			payload: o,
			onEdit: () => l(!0),
			onClose: r
		})]
	});
}
var aC, oC, sC, cC = o((() => {
	aC = /* @__PURE__ */ u(m(), 1), Pe(), wS(), ES(), YS(), rC(), oC = A(), sC = TS();
}));
// src/threads/useRespondDialog.ts
function lC() {
	let [e, t] = (0, uC.useState)(null), n = (0, uC.useRef)(null), r = (0, uC.useRef)(null), i = (0, uC.useCallback)((e, i, a) => {
		n.current = a;
		let o = r.current?.message_id === (e?.message_id ?? null) ? r.current.draft : null;
		o !== null && (r.current = null), t((t) => ({
			sequence: (t?.sequence ?? 0) + 1,
			open: !0,
			source: e,
			project_path: i,
			draft: o
		}));
	}, []), a = (0, uC.useCallback)((e, t) => i(e, e.project_path, t), [i]), o = (0, uC.useCallback)((e, t) => i(null, e, t), [i]), s = (0, uC.useCallback)(() => t((e) => e && {
		...e,
		open: !1
	}), []);
	return {
		request: e,
		returnFocus: n,
		respond: a,
		steer: o,
		close: s,
		leave: (0, uC.useCallback)((e, t, i) => {
			r.current = {
				message_id: e,
				draft: t
			}, n.current = i, s();
		}, [s])
	};
}
var uC, dC = o((() => {
	uC = /* @__PURE__ */ u(m(), 1);
}));
// ../../../foundation/frontend/src/core/components/SegmentedButtons.tsx
function fC({ label: e, options: t, value: n, onChange: r }) {
	let i = t.find((e) => e.id === n && !e.disabled) ?? t.find((e) => !e.disabled);
	function a(e) {
		let t = e.key === "ArrowRight" || e.key === "ArrowDown";
		if (!t && e.key !== "ArrowLeft" && e.key !== "ArrowUp") return;
		let n = Array.from(e.currentTarget.querySelectorAll("button:enabled")), r = n.findIndex((t) => t === e.target);
		if (r < 0) return;
		e.preventDefault();
		let i = n[r + (t ? 1 : -1)] ?? (t ? n[0] : n[n.length - 1]);
		i.focus(), i.click();
	}
	return /* @__PURE__ */ (0, pC.jsx)("div", {
		role: "radiogroup",
		"aria-label": e,
		"data-segmented": "true",
		className: "cortex-radio-group",
		onKeyDown: a,
		children: t.map((e) => /* @__PURE__ */ (0, pC.jsxs)("label", {
			className: "cortex-choice",
			title: e.title,
			children: [/* @__PURE__ */ (0, pC.jsx)("button", {
				type: "button",
				role: "radio",
				"aria-label": e.label,
				"aria-checked": e.id === n,
				disabled: e.disabled,
				tabIndex: i === e ? 0 : -1,
				className: "cortex-radio",
				"data-state": e.id === n ? "checked" : "unchecked",
				onClick: () => r(e.id),
				children: /* @__PURE__ */ (0, pC.jsx)("span", { className: "cortex-radio__indicator" })
			}), /* @__PURE__ */ (0, pC.jsx)("span", { children: e.provider ? /* @__PURE__ */ (0, pC.jsx)(o_, {
				provider: e.provider,
				children: e.label
			}) : e.label })]
		}, e.id === null ? "null:" : "id:" + e.id))
	});
}
var pC, mC = o((() => {
	c_(), lh(), pC = A();
})), hC = o((() => {
	mC();
}));
// src/tasks/taskPresentation.ts
function gC(e) {
	return yC[e] ?? e;
}
function _C(e) {
	return bC[e] ?? null;
}
var vC, yC, bC, xC, SC = o((() => {
	i_(), vC = r_.strings.tasks, yC = {
		in_progress: "in progress",
		review: "in review",
		rework: "needs rework"
	}, bC = {
		open: "queued",
		in_progress: "working",
		review: "reviewing",
		reviewing: "reviewing",
		rework: "rework",
		resolved: "completed"
	}, xC = [
		["B", "operator"],
		["R", "spec"],
		["W", "work"],
		["H", "handoff"],
		["V", "verdict"],
		["X", "rework"]
	];
}));
// src/tasks/TaskActionBar.tsx
function CC({ selectionLine: e, selectionCount: t, detail: n, result: r, onAction: i, onClear: a }) {
	return /* @__PURE__ */ (0, wC.jsxs)("div", {
		"aria-label": "Task actions",
		className: "cortex-task-action-bar",
		children: [
			t === 0 && /* @__PURE__ */ (0, wC.jsx)(j, {
				tone: "quiet",
				children: vC.idle
			}),
			t > 0 && /* @__PURE__ */ (0, wC.jsxs)("div", {
				className: "cortex-task-action-bar__buttons",
				children: [
					(n ? EC : TC).map(([e, t]) => /* @__PURE__ */ (0, wC.jsx)(U, {
						variant: e === "remove" ? "consequential" : "secondary",
						size: "small",
						onClick: () => i(e),
						children: t
					}, e)),
					/* @__PURE__ */ (0, wC.jsx)(j, {
						tone: "quiet",
						children: e
					}),
					!n && /* @__PURE__ */ (0, wC.jsx)(U, {
						variant: "quiet",
						size: "small",
						onClick: a,
						children: "Clear selection"
					})
				]
			}),
			r !== "" && /* @__PURE__ */ (0, wC.jsx)(j, {
				tone: "ok",
				role: "status",
				children: r
			})
		]
	});
}
var wC, TC, EC, DC = o((() => {
	Am(), M(), SC(), wC = A(), TC = [
		["reconcile", "Reconcile"],
		["release", "Release claim"],
		["remove", "Remove"]
	], EC = [
		["reconcile", "Status"],
		["reassign", "Reassign"],
		["release", "Release claim"],
		["remove", "Remove"]
	];
}));
// ../../../foundation/frontend/src/core/components/ChoiceTile.tsx
function OC({ image: e }) {
	return /* @__PURE__ */ (0, jC.jsx)("span", {
		className: "cortex-choice-tile__icon",
		style: { background: "center / cover no-repeat " + e }
	});
}
function kC({ label: e, children: t, style: n, className: r, density: i }) {
	return /* @__PURE__ */ (0, jC.jsx)("div", {
		className: ["cortex-choice-tiles-scroll", r].filter(Boolean).join(" "),
		style: n,
		"data-density": i,
		children: /* @__PURE__ */ (0, jC.jsx)("div", {
			className: "cortex-choice-tiles",
			role: "group",
			"aria-label": e,
			children: t
		})
	});
}
function AC({ label: e, meta: t, metaTone: n = "quiet", detail: r, description: i, tooltip: a, selected: o, icon: s, artwork: c, mark: l, accent: u, provider: d, project: f, style: p, ...m }) {
	let h = Ot(d), g = l ?? (h ? /* @__PURE__ */ (0, jC.jsx)(At, {
		provider: h,
		size: 28
	}) : void 0), _ = u ?? (h ? kt(h) ?? void 0 : f ? Px(f) : void 0), v = s === void 0 && c === void 0 && g === void 0, y = _ === void 0 ? p : {
		...p,
		"--choice-tile-ink": _
	}, b = /* @__PURE__ */ (0, jC.jsxs)("button", {
		...m,
		type: "button",
		className: "cortex-choice-tile",
		"data-plain": v || void 0,
		"aria-pressed": o,
		style: y,
		children: [
			s !== void 0 && /* @__PURE__ */ (0, jC.jsx)("img", {
				className: "cortex-choice-tile__icon",
				src: s,
				alt: ""
			}),
			c !== void 0 && /* @__PURE__ */ (0, jC.jsx)(OC, { image: c }),
			g !== void 0 && /* @__PURE__ */ (0, jC.jsx)("span", {
				className: "cortex-choice-tile__mark",
				"data-provider-live": h && l === void 0 ? "" : void 0,
				children: g
			}),
			/* @__PURE__ */ (0, jC.jsxs)("span", {
				className: "cortex-choice-tile__body",
				children: [
					/* @__PURE__ */ (0, jC.jsx)("span", {
						className: "cortex-choice-tile__name",
						children: e
					}),
					r !== void 0 && r !== "" && /* @__PURE__ */ (0, jC.jsx)("span", {
						className: "cortex-choice-tile__meta",
						children: r
					}),
					t !== void 0 && /* @__PURE__ */ (0, jC.jsx)("span", {
						className: "cortex-choice-tile__wells",
						children: /* @__PURE__ */ (0, jC.jsx)(j, {
							tone: n,
							children: t
						})
					}),
					i !== void 0 && i !== "" && /* @__PURE__ */ (0, jC.jsx)(j, {
						className: "cortex-choice-tile__description",
						children: /* @__PURE__ */ (0, jC.jsx)("span", {
							className: "cortex-choice-tile__description-text",
							children: i
						})
					})
				]
			})
		]
	});
	return a ? /* @__PURE__ */ (0, jC.jsx)(mS, {
		text: a,
		children: b
	}) : b;
}
var jC, MC = o((() => {
	m(), Th(), M(), Rt(), c_(), Rx(), _S(), XS(), jC = A();
}));
// src/tasks/TaskActionDialog.tsx
function NC({ mode: e, ids: t, selectionLine: n, assignees: r, onApply: i, onClose: a, onEscapeDismiss: o }) {
	let [s, c] = (0, PC.useState)(""), [l, u] = (0, PC.useState)(vC.status_options[0].id), [d, f] = (0, PC.useState)(""), [p, m] = (0, PC.useState)(!1), [h, g] = (0, PC.useState)(""), _ = (0, PC.useRef)(null), v = t.map((e) => `#${e}`).join(", "), y = t.length === 1 ? `#${t[0]}` : String(t.length);
	function b() {
		let n = s.trim();
		n ? e === "remove" && !p ? (m(!0), g(`Removes ${v} permanently, with their history. Click again to remove.`)) : e === "reassign" && !d ? g(vC.choose_owner) : i({
			mode: e,
			ids: t,
			reason: n,
			status: l,
			owner_id: d
		}) : (g(vC.reason_required), _.current?.focus());
	}
	let x = h === vC.reason_required || h === vC.choose_owner, S = p ? "critical" : x ? "warning" : "quiet", C = {
		reconcile: `Set ${y} to ${gC(l)}`,
		reassign: `Reassign ${y}`,
		release: `Release ${y}`,
		remove: p ? `Confirm remove ${y}` : `Remove ${y}`
	}[e];
	return /* @__PURE__ */ (0, FC.jsxs)(xS, {
		open: !0,
		layout: "custom",
		contentInOverlay: !0,
		wrapFromPanel: !0,
		title: IC[e],
		className: "cortex-task-action__dialog",
		overlayClassName: "cortex-task-action__overlay",
		onClose: a,
		onEscapeDismiss: o,
		children: [
			/* @__PURE__ */ (0, FC.jsxs)("div", {
				className: "cortex-dialog-heading cortex-task-action__heading",
				children: [/* @__PURE__ */ (0, FC.jsxs)("div", { children: [/* @__PURE__ */ (0, FC.jsx)("span", {
					className: "cortex-task-action__eyebrow",
					children: vC.action_impact
				}), /* @__PURE__ */ (0, FC.jsx)("h2", {
					id: "task-action-title",
					children: IC[e]
				})] }), /* @__PURE__ */ (0, FC.jsx)(U, {
					variant: "quiet",
					size: "small",
					onClick: a,
					"aria-label": vC.action_close,
					children: "×"
				})]
			}),
			/* @__PURE__ */ (0, FC.jsxs)("div", {
				className: "cortex-task-action__context",
				children: [
					/* @__PURE__ */ (0, FC.jsx)("span", {
						className: "cortex-task-action__context-mark",
						"aria-hidden": "true",
						children: "◆"
					}),
					/* @__PURE__ */ (0, FC.jsx)("span", { children: n }),
					/* @__PURE__ */ (0, FC.jsx)("span", {
						className: "cortex-task-action__scope",
						children: vC.action_scope
					})
				]
			}),
			e === "reassign" && /* @__PURE__ */ (0, FC.jsx)(fh, {
				compact: !0,
				label: "Reassign to",
				placeholder: "reassign to...",
				value: d,
				onValueChange: (e) => {
					f(e), g("");
				},
				options: r.map((e) => ({
					value: e.agent_id,
					label: `${e.agent_id} · ${e.role ?? "role not reported"} · ${e.status ?? "status not reported"}`
				}))
			}),
			e === "reconcile" && /* @__PURE__ */ (0, FC.jsxs)("div", {
				className: "cortex-task-action__choices",
				children: [/* @__PURE__ */ (0, FC.jsx)("span", {
					className: "cortex-field-label",
					children: vC.action_choose_status
				}), /* @__PURE__ */ (0, FC.jsx)("div", {
					className: "cortex-choice-tiles cortex-task-action__choice-grid",
					role: "group",
					"aria-label": vC.action_choose_status,
					children: vC.status_options.map((e) => /* @__PURE__ */ (0, FC.jsx)(AC, {
						"data-status": e.id,
						selected: l === e.id,
						label: e.label,
						detail: e.description,
						mark: e.icon,
						onClick: () => {
							u(e.id), g("");
						}
					}, e.id))
				})]
			}),
			/* @__PURE__ */ (0, FC.jsxs)("label", {
				className: "cortex-task-action__field",
				children: [/* @__PURE__ */ (0, FC.jsx)("span", {
					className: "cortex-field-label",
					children: vC.action_reason
				}), /* @__PURE__ */ (0, FC.jsx)("span", {
					className: "cortex-composer cortex-task-action__well",
					"data-compact": "true",
					children: /* @__PURE__ */ (0, FC.jsx)("textarea", {
						ref: _,
						className: "cortex-textarea",
						"data-slot": "textarea",
						rows: 3,
						value: s,
						"aria-required": "true",
						placeholder: vC.action_reason_hint,
						onChange: (e) => {
							c(e.target.value), m(!1), g("");
						},
						onKeyDown: (e) => {
							e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing && (e.preventDefault(), b());
						}
					})
				})]
			}),
			/* @__PURE__ */ (0, FC.jsxs)("p", {
				className: "cortex-task-action__note",
				role: "status",
				"data-attention": x,
				"data-tone": S,
				children: [/* @__PURE__ */ (0, FC.jsx)("span", {
					className: "cortex-task-action__note-mark",
					"aria-hidden": "true",
					children: "◆"
				}), h || LC[e]]
			}),
			/* @__PURE__ */ (0, FC.jsxs)("div", {
				className: "cortex-task-action__buttons",
				children: [/* @__PURE__ */ (0, FC.jsx)(U, {
					variant: "quiet",
					size: "small",
					onClick: a,
					children: vC.action_cancel
				}), /* @__PURE__ */ (0, FC.jsx)(U, {
					variant: e === "remove" ? "consequential" : "primary",
					size: "small",
					onClick: b,
					children: C
				})]
			})
		]
	});
}
var PC, FC, IC, LC, RC = o((() => {
	PC = /* @__PURE__ */ u(m(), 1), Am(), MC(), wS(), gh(), SC(), FC = A(), IC = {
		reconcile: "Status",
		reassign: "Reassign",
		release: "Release claim",
		remove: "Remove"
	}, LC = {
		reconcile: vC.status_note,
		reassign: vC.reassign_note,
		release: vC.release_note,
		remove: vC.remove_note
	};
})), zC = o((() => {}));
// ../../../foundation/frontend/src/core/layout/FactStrip.tsx
function BC({ size: e = "compact", children: t, className: n, ...r }) {
	let { frame: i, grid: a, probe: o } = vh([t, e]);
	return /* @__PURE__ */ (0, VC.jsxs)("div", {
		ref: i,
		className: "cortex-fact-strip-frame",
		"data-size": e,
		children: [/* @__PURE__ */ (0, VC.jsx)("div", {
			ref: o,
			className: "cortex-fact-strip-probe",
			"aria-hidden": "true"
		}), /* @__PURE__ */ (0, VC.jsx)("div", {
			...r,
			ref: a,
			className: n ? `cortex-fact-strip ${n}` : "cortex-fact-strip",
			"data-size": e,
			children: t
		})]
	});
}
var VC, HC = o((() => {
	bh(), zC(), VC = A();
}));
// src/tasks/TaskAccountability.tsx
function UC(e) {
	return e && e.length > 0 ? e.join(", ") : null;
}
function WC(e, t) {
	let n = t ? "none recorded" : "not in this capture";
	return [
		{
			label: "built by",
			value: t?.original_builder_id ?? e.creator_id,
			absent: n
		},
		{
			label: "owner",
			value: t?.current_owner_id ?? e.owner_id,
			absent: "unassigned"
		},
		{
			label: "review",
			value: UC(t?.review_executor_ids),
			absent: n
		},
		{
			label: "documentation",
			value: UC(t?.documentation_executor_ids),
			absent: n
		},
		{
			label: "sync",
			value: UC(t?.sync_executor_ids),
			absent: n
		},
		{
			label: "resolved",
			value: t?.resolved_at ?? e.completed_at,
			absent: "not resolved",
			kind: "resolved"
		}
	];
}
function GC({ task: e, accountability: t }) {
	let n = t?.ownership_transfers ?? [];
	return /* @__PURE__ */ (0, KC.jsxs)("section", {
		"aria-label": "Accountability",
		className: "cortex-task-board__panel",
		children: [
			/* @__PURE__ */ (0, KC.jsx)("span", {
				className: "cortex-task-view__section-label",
				children: "Accountability"
			}),
			/* @__PURE__ */ (0, KC.jsx)(BC, {
				size: "compact",
				className: "cortex-task-view__steps",
				children: WC(e, t).map((e) => /* @__PURE__ */ (0, KC.jsxs)("div", {
					className: "cortex-task-view__step",
					"data-kind": e.kind,
					"data-set": e.value ? "" : void 0,
					children: [
						/* @__PURE__ */ (0, KC.jsxs)("span", {
							className: "cortex-task-view__step-track",
							children: [/* @__PURE__ */ (0, KC.jsx)("span", { className: "cortex-task-view__step-dot" }), /* @__PURE__ */ (0, KC.jsx)("span", { className: "cortex-task-view__step-rail" })]
						}),
						/* @__PURE__ */ (0, KC.jsx)("span", {
							className: "cortex-task-view__step-label",
							children: e.label
						}),
						/* @__PURE__ */ (0, KC.jsx)("span", {
							className: "cortex-task-view__step-value",
							children: e.value ?? e.absent
						})
					]
				}, e.label))
			}),
			t && /* @__PURE__ */ (0, KC.jsxs)(KC.Fragment, { children: [t.resolved_by_id && /* @__PURE__ */ (0, KC.jsxs)("span", {
				className: "cortex-task-view__fact-label",
				children: ["resolved by · ", /* @__PURE__ */ (0, KC.jsx)("span", {
					className: "cortex-task-view__fact-value",
					children: t.resolved_by_id
				})]
			}), n.length === 0 ? /* @__PURE__ */ (0, KC.jsxs)("span", {
				className: "cortex-task-view__fact-label",
				children: ["ownership transfers · ", /* @__PURE__ */ (0, KC.jsx)("span", {
					className: "cortex-task-view__fact-value",
					"data-missing": "",
					children: "none recorded"
				})]
			}) : /* @__PURE__ */ (0, KC.jsxs)("details", { children: [/* @__PURE__ */ (0, KC.jsx)("summary", {
				className: "cortex-task-history__heading",
				children: "Ownership transfers"
			}), /* @__PURE__ */ (0, KC.jsx)("div", {
				className: "cortex-task-history__list",
				children: n.map((e) => /* @__PURE__ */ (0, KC.jsxs)("div", {
					className: "cortex-task-history__row",
					children: [
						/* @__PURE__ */ (0, KC.jsx)("span", {
							className: "cortex-task-board__cell",
							children: e.previous_owner_id ?? "unassigned"
						}),
						/* @__PURE__ */ (0, KC.jsx)("span", {
							className: "cortex-task-history__arrow",
							"aria-hidden": "true",
							children: "→"
						}),
						/* @__PURE__ */ (0, KC.jsx)("span", {
							className: "cortex-task-board__cell",
							children: e.new_owner_id ?? "unassigned"
						}),
						/* @__PURE__ */ (0, KC.jsx)("time", {
							className: "cortex-task-history__time",
							children: e.transferred_at
						}),
						e.note && /* @__PURE__ */ (0, KC.jsxs)("span", {
							className: "cortex-task-board__note cortex-task-view__history-note",
							children: [
								e.transferred_by_id ?? "unknown",
								" · ",
								e.note
							]
						})
					]
				}, e.transfer_id))
			})] })] })
		]
	});
}
var KC, qC = o((() => {
	HC(), KC = A();
}));
// src/tasks/TaskDetailHeader.tsx
function JC({ task: e, project_tone: t, revision: n, onBack: r, onStep: i }) {
	return /* @__PURE__ */ (0, YC.jsxs)("div", {
		className: "cortex-task-view__detail-head",
		children: [/* @__PURE__ */ (0, YC.jsxs)("div", {
			className: "cortex-task-view__detail-main",
			children: [
				/* @__PURE__ */ (0, YC.jsx)(U, {
					variant: "quiet",
					size: "small",
					onClick: r,
					title: "Back to all tasks (Esc)",
					children: "All tasks"
				}),
				/* @__PURE__ */ (0, YC.jsxs)("div", {
					className: "cortex-task-view__meta",
					children: [
						/* @__PURE__ */ (0, YC.jsxs)("span", {
							className: "cortex-task-view__meta-id",
							children: ["#", e.task_id]
						}),
						/* @__PURE__ */ (0, YC.jsx)("span", {
							className: "cortex-task-board__flag cortex-task-view__status",
							"data-status": e.status,
							children: gC(e.status)
						}),
						/* @__PURE__ */ (0, YC.jsx)("span", {
							className: "cortex-task-board__flag",
							title: e.project_path,
							style: { "--cell-tone": t },
							children: e.project_name ?? e.project_path
						}),
						/* @__PURE__ */ (0, YC.jsxs)(j, { children: ["lane ", e.lane ?? "none"] }),
						/* @__PURE__ */ (0, YC.jsxs)(j, { children: ["milestone ", e.milestone ?? "unassigned"] }),
						/* @__PURE__ */ (0, YC.jsxs)(j, {
							tone: "violet",
							title: "Current specification revision",
							children: ["spec ", n]
						}),
						e.needs_operator && /* @__PURE__ */ (0, YC.jsx)("span", {
							className: "cortex-task-board__flag",
							"data-tone": "critical",
							children: "operator action"
						}),
						e.age_severity_label && /* @__PURE__ */ (0, YC.jsx)("span", {
							className: "cortex-task-board__flag",
							"data-severity": e.age_severity,
							title: `Age severity: ${e.age_severity_label}`,
							children: e.age_severity_label
						})
					]
				}),
				/* @__PURE__ */ (0, YC.jsx)("h2", {
					className: "cortex-task-view__title",
					children: e.title
				})
			]
		}), /* @__PURE__ */ (0, YC.jsxs)("div", {
			className: "cortex-task-view__nav",
			children: [/* @__PURE__ */ (0, YC.jsx)(U, {
				variant: "quiet",
				size: "small",
				iconOnly: !0,
				onClick: () => i("previous"),
				title: "Previous task (left arrow)",
				"aria-label": "Previous task",
				children: XC("M15 6l-6 6 6 6")
			}), /* @__PURE__ */ (0, YC.jsx)(U, {
				variant: "quiet",
				size: "small",
				iconOnly: !0,
				onClick: () => i("next"),
				title: "Next task (right arrow)",
				"aria-label": "Next task",
				children: XC("M9 6l6 6-6 6")
			})]
		})]
	});
}
var YC, XC, ZC = o((() => {
	M(), Am(), SC(), YC = A(), XC = (e) => /* @__PURE__ */ (0, YC.jsx)("svg", {
		"aria-hidden": "true",
		width: "12",
		height: "12",
		viewBox: "0 0 24 24",
		fill: "none",
		stroke: "currentColor",
		strokeWidth: "2",
		strokeLinecap: "round",
		strokeLinejoin: "round",
		className: "cortex-task-view__chevron",
		children: /* @__PURE__ */ (0, YC.jsx)("path", { d: e })
	});
}));
// src/tasks/readers/taskLanesReader.ts
function QC(e) {
	return lt("tasks", "lanes", e);
}
var $C = o((() => {
	xt();
}));
// src/tasks/TaskDetails.tsx
function ew(e) {
	return e === null || e === "" ? null : String(e);
}
function tw(e) {
	return [
		["priority", `P${e.priority}`],
		["queue position", ew(e.queue_position) ?? "not queued"],
		["review attempts", String(e.review_attempts)],
		["created", e.created_at],
		["last activity", e.last_activity_age],
		["creator", e.creator_id],
		["owner", e.owner_presentation?.display_name ?? e.owner_id],
		["lane", e.lane],
		["milestone", e.milestone],
		["roadmap milestone", e.roadmap_milestone],
		["target phase", e.target_phase],
		["artifact", e.artifact_path],
		["needs operator", e.needs_operator ? "yes" : "no"],
		["age severity", e.age_severity_label],
		["stage executor", e.stage_executor_presentation],
		["claimed", e.claimed_at],
		["completed", e.completed_at],
		["updated", e.updated_at]
	];
}
function nw({ task: e, onSaveMeta: t }) {
	let [n, r] = (0, rw.useState)(null), i = QC(e.project_path)?.lanes ?? [], a = e.lane && !i.includes(e.lane) ? [e.lane, ...i] : i;
	return /* @__PURE__ */ (0, iw.jsxs)("section", {
		"aria-label": "Details",
		className: "cortex-task-board__panel",
		children: [
			/* @__PURE__ */ (0, iw.jsxs)("div", {
				className: "cortex-task-view__section-bar",
				children: [
					/* @__PURE__ */ (0, iw.jsx)("span", {
						className: "cortex-task-view__section-label",
						children: "Details"
					}),
					/* @__PURE__ */ (0, iw.jsx)("span", { className: "cortex-task-view__spacer" }),
					!n && /* @__PURE__ */ (0, iw.jsx)(U, {
						variant: "quiet",
						size: "small",
						onClick: () => r({
							lane: e.lane ?? "",
							milestone: e.milestone ?? ""
						}),
						title: "Lane and milestone. Does not create a specification revision.",
						children: "Lane & milestone"
					})
				]
			}),
			n && /* @__PURE__ */ (0, iw.jsxs)("div", {
				className: "cortex-task-view__edit-grid",
				children: [
					/* @__PURE__ */ (0, iw.jsxs)("label", {
						className: "cortex-task-view__edit-field",
						children: ["lane", /* @__PURE__ */ (0, iw.jsx)(fh, {
							compact: !0,
							label: "lane",
							value: n.lane || aw,
							onValueChange: (e) => r({
								...n,
								lane: e === aw ? "" : e
							}),
							options: [{
								value: aw,
								label: "none"
							}, ...a.map((e) => ({
								value: e,
								label: e
							}))]
						})]
					}),
					/* @__PURE__ */ (0, iw.jsxs)("label", {
						className: "cortex-task-view__edit-field",
						children: ["milestone", /* @__PURE__ */ (0, iw.jsx)(uh, {
							compact: !0,
							value: n.milestone,
							onChange: (e) => r({
								...n,
								milestone: e.target.value
							})
						})]
					}),
					/* @__PURE__ */ (0, iw.jsx)(U, {
						variant: "quiet",
						size: "small",
						onClick: () => r(null),
						children: "Cancel"
					}),
					/* @__PURE__ */ (0, iw.jsx)(U, {
						variant: "primary",
						size: "small",
						onClick: () => {
							t(n.lane, n.milestone.trim()), r(null);
						},
						title: "Saves without creating a revision",
						children: "Save"
					})
				]
			}),
			/* @__PURE__ */ (0, iw.jsx)(BC, {
				size: "compact",
				children: tw(e).map(([e, t]) => /* @__PURE__ */ (0, iw.jsxs)("div", {
					className: "cortex-task-board__fact",
					children: [/* @__PURE__ */ (0, iw.jsx)("span", {
						className: "cortex-task-view__fact-label",
						children: e
					}), /* @__PURE__ */ (0, iw.jsx)("span", {
						className: "cortex-task-view__fact-value",
						"data-missing": t ? void 0 : "",
						children: t ?? ow
					})]
				}, e))
			})
		]
	});
}
var rw, iw, aw, ow, sw = o((() => {
	rw = /* @__PURE__ */ u(m(), 1), HC(), Am(), gh(), $C(), iw = A(), aw = "__none", ow = "not recorded";
}));
// src/tasks/readers/taskLedgerReader.ts
function cw(e, t) {
	let n = e?.ledger_bundle;
	return n ? t === "all" ? n.ledger : n.ledger_views?.[t] ?? null : null;
}
var lw = o((() => {})), uw = o((() => {}));
// ../../../foundation/frontend/src/core/components/Pressable.tsx
function dw({ className: e, ...t }) {
	return /* @__PURE__ */ (0, fw.jsx)("button", {
		...t,
		type: "button",
		className: ["cortex-pressable", e].filter(Boolean).join(" ")
	});
}
var fw, pw = o((() => {
	uw(), fw = A();
}));
// src/tasks/TaskLedger.tsx
function mw(e) {
	return e.title ?? [
		bw.get(e.type) ?? e.type,
		e.verdict,
		e.against_revision
	].filter(Boolean).join(" · ");
}
function hw({ entry: e, expanded: t, onToggle: n }) {
	let r = [
		e.change_kind && `change kind: ${e.change_kind}`,
		e.artifact_path,
		e.test_evidence,
		e.candidate_sha && `candidate ${e.candidate_sha}`
	].filter(Boolean);
	return /* @__PURE__ */ (0, q.jsxs)("div", {
		className: "cortex-task-view__ledger-entry",
		"data-type": e.type,
		children: [/* @__PURE__ */ (0, q.jsxs)("div", {
			className: "cortex-task-view__ledger-gutter",
			children: [/* @__PURE__ */ (0, q.jsx)("span", {
				className: "cortex-task-view__ledger-code",
				children: e.label
			}), /* @__PURE__ */ (0, q.jsx)("span", { className: "cortex-task-view__ledger-rail" })]
		}), /* @__PURE__ */ (0, q.jsxs)(dw, {
			className: "cortex-task-view__ledger-body",
			"aria-expanded": t,
			title: t ? "Click to collapse" : "Click to read all",
			onClick: n,
			children: [
				/* @__PURE__ */ (0, q.jsxs)("span", {
					className: "cortex-task-view__ledger-head",
					children: [/* @__PURE__ */ (0, q.jsx)("span", {
						className: "cortex-task-view__ledger-title",
						children: mw(e)
					}), /* @__PURE__ */ (0, q.jsx)("span", {
						className: "cortex-task-view__ledger-time",
						children: e.created_at
					})]
				}),
				/* @__PURE__ */ (0, q.jsxs)("span", {
					className: "cortex-task-view__ledger-by",
					children: ["by ", /* @__PURE__ */ (0, q.jsx)("b", { children: e.author_id ?? e.reviewer_id ?? "not reported" })]
				}),
				e.summary && /* @__PURE__ */ (0, q.jsx)("span", {
					className: "cortex-task-view__ledger-text",
					children: e.summary
				}),
				r.map((e) => /* @__PURE__ */ (0, q.jsx)("span", {
					className: "cortex-task-view__ledger-ref",
					children: e
				}, String(e)))
			]
		})]
	});
}
function gw({ review: e }) {
	return /* @__PURE__ */ (0, q.jsxs)("details", {
		className: "cortex-task-board__fact",
		children: [/* @__PURE__ */ (0, q.jsxs)("summary", {
			className: "cortex-task-view__review-head",
			children: [
				/* @__PURE__ */ (0, q.jsx)(j, {
					tone: "frost",
					children: e.verdict ?? "no verdict"
				}),
				/* @__PURE__ */ (0, q.jsx)("span", { children: e.reviewer_id ?? "not reported" }),
				/* @__PURE__ */ (0, q.jsx)("time", { children: e.created_at }),
				e.in_current_cycle && /* @__PURE__ */ (0, q.jsx)(j, { children: "current cycle" })
			]
		}), /* @__PURE__ */ (0, q.jsx)("p", {
			className: "cortex-task-view__prose",
			children: e.review_text ?? "Not reported"
		})]
	});
}
function _w({ type: e, onType: t }) {
	return /* @__PURE__ */ (0, q.jsx)(ph, {
		segmented: !0,
		label: "Ledger filter",
		value: e,
		onValueChange: t,
		options: [["all", "all"], ...xC].map(([e, t]) => ({
			value: e,
			label: t
		}))
	});
}
function vw({ ledgerFor: e, reviews: t }) {
	let [n, r] = (0, yw.useState)("all"), i = e("all"), a = e(n), [o, s] = (0, yw.useState)(() => /* @__PURE__ */ new Set()), c = (e) => s((t) => {
		let n = new Set(t);
		return n.has(e) ? n.delete(e) : n.add(e), n;
	});
	return /* @__PURE__ */ (0, q.jsxs)("section", {
		"aria-label": "Ledger",
		className: "cortex-task-board__panel cortex-task-board__ledger cortex-task-view__ledger",
		children: [
			/* @__PURE__ */ (0, q.jsxs)("div", {
				className: "cortex-task-view__section-bar",
				children: [/* @__PURE__ */ (0, q.jsx)("span", {
					className: "cortex-task-view__section-label",
					children: "Ledger"
				}), /* @__PURE__ */ (0, q.jsx)("span", {
					className: "cortex-task-view__section-note",
					children: "append-only"
				})]
			}),
			i === null ? /* @__PURE__ */ (0, q.jsx)("p", {
				className: "cortex-task-view__section-note",
				children: "The ledger is not in this capture."
			}) : /* @__PURE__ */ (0, q.jsxs)(q.Fragment, { children: [/* @__PURE__ */ (0, q.jsx)(_w, {
				type: n,
				onType: (e) => {
					r(e), s(/* @__PURE__ */ new Set());
				}
			}), /* @__PURE__ */ (0, q.jsxs)("div", {
				className: "cortex-task-view__ledger-list",
				children: [
					a === null && /* @__PURE__ */ (0, q.jsx)("p", {
						className: "cortex-task-view__section-note",
						children: "No ledger response is supplied for this selection."
					}),
					a !== null && a.length === 0 && /* @__PURE__ */ (0, q.jsx)("p", {
						className: "cortex-task-view__section-note",
						children: "The ledger response for this selection returned no entries."
					}),
					a?.map((e, t) => /* @__PURE__ */ (0, q.jsx)(hw, {
						entry: e,
						expanded: o.has(t),
						onToggle: () => c(t)
					}, `${e.type}-${e.label}-${t}`))
				]
			})] }),
			t && /* @__PURE__ */ (0, q.jsxs)("details", { children: [/* @__PURE__ */ (0, q.jsx)("summary", {
				className: "cortex-task-history__heading",
				children: "Reviews"
			}), /* @__PURE__ */ (0, q.jsx)("div", {
				className: "cortex-task-view__reviews",
				children: t.map((e) => /* @__PURE__ */ (0, q.jsx)(gw, { review: e }, e.review_id))
			})] })
		]
	});
}
var yw, q, bw, xw = o((() => {
	yw = /* @__PURE__ */ u(m(), 1), M(), gh(), SC(), lw(), pw(), q = A(), bw = new Map(xC);
}));
// src/tasks/TaskSpecification.tsx
function Sw({ label: e, value: t }) {
	return /* @__PURE__ */ (0, Ew.jsxs)("div", {
		className: "cortex-task-board__fact",
		children: [/* @__PURE__ */ (0, Ew.jsx)("span", {
			className: "cortex-task-view__fact-label",
			children: e
		}), /* @__PURE__ */ (0, Ew.jsx)("span", {
			className: "cortex-task-view__fact-value",
			"data-missing": t ? void 0 : "",
			children: t ?? Ow
		})]
	});
}
function Cw({ label: e, children: t }) {
	return /* @__PURE__ */ (0, Ew.jsxs)("label", {
		className: "cortex-task-view__edit-field",
		children: [e, t]
	});
}
function ww({ revision: e, specification: t, onRevise: n }) {
	let [r, i] = (0, Tw.useState)(null), a = t.change_kind && !Dw.includes(t.change_kind) ? [t.change_kind, ...Dw] : Dw, o = (e) => (t) => i((n) => n && {
		...n,
		[e]: t
	});
	return /* @__PURE__ */ (0, Ew.jsxs)("section", {
		"aria-label": "Specification",
		className: "cortex-task-board__panel",
		children: [
			/* @__PURE__ */ (0, Ew.jsxs)("div", {
				className: "cortex-task-view__section-bar",
				children: [
					/* @__PURE__ */ (0, Ew.jsxs)("span", {
						className: "cortex-task-view__section-label",
						children: ["Specification · ", e]
					}),
					/* @__PURE__ */ (0, Ew.jsx)("span", { className: "cortex-task-view__spacer" }),
					!r && /* @__PURE__ */ (0, Ew.jsx)(U, {
						variant: "quiet",
						size: "small",
						onClick: () => i(t),
						title: `Edit the specification. Saving records a showcase revision; ${e} stays in the ledger unchanged.`,
						children: "Revise specification"
					})
				]
			}),
			!r && /* @__PURE__ */ (0, Ew.jsxs)(Ew.Fragment, { children: [/* @__PURE__ */ (0, Ew.jsx)("p", {
				className: "cortex-task-view__prose",
				children: t.description ?? "Not reported"
			}), /* @__PURE__ */ (0, Ew.jsxs)(BC, {
				size: "wide",
				children: [
					/* @__PURE__ */ (0, Ew.jsx)(Sw, {
						label: "artifact",
						value: t.artifact_path || null
					}),
					/* @__PURE__ */ (0, Ew.jsx)(Sw, {
						label: "change kind",
						value: t.change_kind || null
					}),
					/* @__PURE__ */ (0, Ew.jsx)(Sw, {
						label: "test evidence",
						value: t.test_evidence || null
					})
				]
			})] }),
			r && /* @__PURE__ */ (0, Ew.jsxs)(Ew.Fragment, { children: [
				/* @__PURE__ */ (0, Ew.jsx)(Cw, {
					label: "title",
					children: /* @__PURE__ */ (0, Ew.jsx)(uh, {
						compact: !0,
						value: r.title,
						onChange: (e) => o("title")(e.target.value)
					})
				}),
				/* @__PURE__ */ (0, Ew.jsx)(Cw, {
					label: "description and acceptance criteria",
					children: /* @__PURE__ */ (0, Ew.jsx)(dh, {
						inline: !0,
						compact: !0,
						rows: 7,
						value: r.description,
						onChange: (e) => o("description")(e.target.value)
					})
				}),
				/* @__PURE__ */ (0, Ew.jsxs)("div", {
					className: "cortex-task-view__edit-grid",
					children: [
						/* @__PURE__ */ (0, Ew.jsx)(Cw, {
							label: "artifact path",
							children: /* @__PURE__ */ (0, Ew.jsx)(uh, {
								compact: !0,
								value: r.artifact_path,
								onChange: (e) => o("artifact_path")(e.target.value)
							})
						}),
						/* @__PURE__ */ (0, Ew.jsx)(Cw, {
							label: "change kind",
							children: /* @__PURE__ */ (0, Ew.jsx)(fh, {
								compact: !0,
								label: "change kind",
								value: r.change_kind,
								onValueChange: o("change_kind"),
								options: a.map((e) => ({
									value: e,
									label: e
								}))
							})
						}),
						/* @__PURE__ */ (0, Ew.jsx)(Cw, {
							label: "test evidence",
							children: /* @__PURE__ */ (0, Ew.jsx)(uh, {
								compact: !0,
								value: r.test_evidence,
								onChange: (e) => o("test_evidence")(e.target.value)
							})
						})
					]
				}),
				/* @__PURE__ */ (0, Ew.jsxs)("div", {
					className: "cortex-task-view__edit-actions",
					children: [
						/* @__PURE__ */ (0, Ew.jsxs)("span", {
							className: "cortex-task-view__section-note",
							children: [e, " stays in the ledger unchanged."]
						}),
						/* @__PURE__ */ (0, Ew.jsx)("span", { className: "cortex-task-view__spacer" }),
						/* @__PURE__ */ (0, Ew.jsx)(U, {
							variant: "quiet",
							size: "small",
							onClick: () => i(null),
							children: "Cancel"
						}),
						/* @__PURE__ */ (0, Ew.jsx)(U, {
							variant: "primary",
							size: "small",
							onClick: () => {
								r.title.trim() && (n({
									...r,
									title: r.title.trim()
								}), i(null));
							},
							children: "Save showcase revision"
						})
					]
				})
			] })
		]
	});
}
var Tw, Ew, Dw, Ow, kw = o((() => {
	Tw = /* @__PURE__ */ u(m(), 1), HC(), Am(), gh(), Ew = A(), Dw = [
		"scope change",
		"bug fix",
		"feature",
		"refactor",
		"docs"
	], Ow = "not recorded";
}));
// src/tasks/TaskStatusHistory.tsx
function Aw({ rows: e }) {
	return /* @__PURE__ */ (0, jw.jsxs)("details", {
		className: "cortex-task-board__panel cortex-task-history",
		children: [/* @__PURE__ */ (0, jw.jsx)("summary", {
			className: "cortex-task-history__heading",
			children: "Status history"
		}), /* @__PURE__ */ (0, jw.jsx)("div", {
			className: "cortex-task-history__list",
			children: e.map((e) => /* @__PURE__ */ (0, jw.jsxs)("div", {
				className: "cortex-task-history__row",
				children: [
					/* @__PURE__ */ (0, jw.jsx)("span", {
						className: "cortex-task-board__cell",
						children: e.previous_status ? gC(e.previous_status) : "none"
					}),
					/* @__PURE__ */ (0, jw.jsx)("span", {
						className: "cortex-task-history__arrow",
						"aria-hidden": "true",
						children: "→"
					}),
					/* @__PURE__ */ (0, jw.jsx)("span", {
						className: "cortex-task-board__cell",
						children: gC(e.new_status)
					}),
					/* @__PURE__ */ (0, jw.jsx)("time", {
						className: "cortex-task-history__time",
						children: e.changed_at
					}),
					(e.actor_id || e.rationale) && /* @__PURE__ */ (0, jw.jsxs)("span", {
						className: "cortex-task-board__note cortex-task-view__history-note",
						children: [e.actor_id ?? "unknown", e.rationale ? ` · ${e.rationale}` : ""]
					})
				]
			}, e.history_id))
		})]
	});
}
var jw, Mw = o((() => {
	SC(), jw = A();
}));
// src/tasks/TaskDetailView.tsx
function Nw(e, t, n) {
	let r = t?.ledger_bundle?.effective_specification;
	return n ?? {
		title: e.title,
		description: r?.description ?? e.description ?? "",
		artifact_path: r?.artifact_path ?? e.artifact_path ?? "",
		change_kind: r?.change_kind ?? "",
		test_evidence: r?.test_evidence ?? ""
	};
}
function Pw(e, t) {
	return (n) => {
		let r = cw(e, n), i = t(n);
		return r ? [...r, ...i] : i.length > 0 ? i : null;
	};
}
function Fw({ task: e, detail: t, showcase: n, onBack: r, onStep: i, onRevise: a, onSaveMeta: o }) {
	let s = t?.ledger_bundle?.current_revision ?? `revision ${e.revision_seq}`, c = t?.status_history?.status_history;
	return /* @__PURE__ */ (0, Iw.jsxs)(Iw.Fragment, { children: [/* @__PURE__ */ (0, Iw.jsx)(JC, {
		task: e,
		project_tone: Px(e.project_name),
		revision: s,
		onBack: r,
		onStep: i
	}), /* @__PURE__ */ (0, Iw.jsxs)("div", {
		className: "cortex-task-view__columns",
		children: [/* @__PURE__ */ (0, Iw.jsxs)("div", {
			className: "cortex-task-view__column",
			children: [
				/* @__PURE__ */ (0, Iw.jsx)(GC, {
					task: e,
					accountability: t?.accountability ?? null
				}),
				c && /* @__PURE__ */ (0, Iw.jsx)(Aw, { rows: c }),
				/* @__PURE__ */ (0, Iw.jsx)(ww, {
					revision: s,
					specification: Nw(e, t, n.specFor(e.task_id)),
					onRevise: a
				}),
				/* @__PURE__ */ (0, Iw.jsx)(nw, {
					task: e,
					onSaveMeta: o
				})
			]
		}), /* @__PURE__ */ (0, Iw.jsx)(vw, {
			ledgerFor: Pw(t, (t) => n.entriesFor(e.task_id, t)),
			reviews: t?.reviews?.reviews ?? null
		})]
	})] });
}
var Iw, Lw = o((() => {
	Rx(), qC(), ZC(), sw(), xw(), lw(), kw(), Mw(), Iw = A();
})), Rw = o((() => {}));
// ../../../foundation/frontend/src/core/components/StateValue.tsx
function zw(e) {
	return Hw.find((t) => t === e);
}
function Bw({ state: e, children: t }) {
	return /* @__PURE__ */ (0, Vw.jsx)("span", {
		className: "cortex-state-value",
		"data-value-state": e ?? void 0,
		children: t
	});
}
var Vw, Hw, Uw, Ww = o((() => {
	Rw(), Vw = A(), Hw = [
		"info",
		"ready",
		"good",
		"warning",
		"critical",
		"missing"
	], Uw = {
		info: "var(--cortex-text-primary)",
		ready: "var(--cortex-status-ok)",
		good: "var(--cortex-status-ok)",
		warning: "var(--cortex-status-warning)",
		critical: "var(--cortex-status-critical-bright)",
		missing: "var(--cortex-steel-bright)"
	};
}));
// src/tasks/readers/agentPerformanceReader.ts
function Gw(e) {
	return lt("agents", "performance", e);
}
var Kw = o((() => {
	xt();
}));
// src/tasks/EfficiencyHelp.tsx
function qw({ performance: e, onClose: t }) {
	let n = e.items[0] ?? null, r = Yw.fields.map((e) => ({
		name: e.name,
		meaning: e.meaning,
		value: n !== null && Object.prototype.hasOwnProperty.call(n, e.name) ? n[e.name] ?? null : null
	}));
	return /* @__PURE__ */ (0, Jw.jsx)(ex, {
		title: Yw.title,
		tag: {
			label: Yw.status,
			tone: "warning"
		},
		shows: Yw.shows,
		read: Yw.read,
		request: Yw.route,
		sqlView: Yw.sql_view,
		fields: r,
		served: !0,
		filters: Yw.filters,
		formula: Yw.formula,
		freshness: Yw.freshness,
		caveats: Yw.caveats,
		notReported: "not reported",
		onClose: t
	});
}
var Jw, Yw, Xw = o((() => {
	Ig(), ix(), Jw = A(), Yw = Fg.efficiency;
}));
// src/tasks/TaskEfficiencyView.tsx
function Zw({ label: e, tone: t, value: n, valueState: r }) {
	return /* @__PURE__ */ (0, tT.jsx)(j, {
		tone: t,
		valueState: r,
		dataLabel: e,
		ariaLabel: `${e}: ${n ?? "not reported"}`,
		children: n ?? rT
	});
}
function Qw({ row: e, onShowProject: t }) {
	let n = Px(e.project_name);
	return /* @__PURE__ */ (0, tT.jsx)("article", {
		className: "cortex-row cortex-metric-list__row",
		"data-plain": "",
		style: { "--row-hue": n },
		children: /* @__PURE__ */ (0, tT.jsx)("div", {
			className: "cortex-metric-list__jamb",
			children: /* @__PURE__ */ (0, tT.jsxs)("div", {
				className: "cortex-metric-list__face cortex-metric-list__values",
				style: iT,
				children: [
					/* @__PURE__ */ (0, tT.jsxs)(dw, {
						className: "cortex-chip-bar__chip",
						disabled: e.project_path === null,
						title: `Show this project's tasks: ${e.project_name ?? e.project_path ?? "not reported"}`,
						onClick: () => e.project_path && t(e.project_path),
						children: [/* @__PURE__ */ (0, tT.jsx)("span", {
							className: "cortex-chip-bar__swatch",
							style: { "--chip-swatch": n }
						}), /* @__PURE__ */ (0, tT.jsxs)(o_, {
							provider: e.model_provider,
							children: [
								e.agent_persona ?? "not reported",
								" · ",
								e.model_provider ?? "unknown"
							]
						})]
					}),
					/* @__PURE__ */ (0, tT.jsx)(Zw, {
						label: nT[1],
						tone: "violet",
						value: e.first_pass_rate_pct === null ? null : `${e.first_pass_rate_pct}%`,
						valueState: zw(e.first_pass_rate_pct_state)
					}),
					/* @__PURE__ */ (0, tT.jsx)(Zw, {
						label: nT[2],
						tone: "quiet",
						value: e.tasks_completed
					}),
					/* @__PURE__ */ (0, tT.jsx)(Zw, {
						label: nT[3],
						tone: "quiet",
						value: e.reviewed_completed_tasks
					}),
					/* @__PURE__ */ (0, tT.jsx)(Zw, {
						label: nT[4],
						tone: "ok",
						value: e.first_pass_tasks
					}),
					/* @__PURE__ */ (0, tT.jsx)(Zw, {
						label: nT[5],
						tone: "warning",
						value: e.rework_rounds
					}),
					/* @__PURE__ */ (0, tT.jsx)(Zw, {
						label: nT[6],
						tone: "quiet",
						value: e.avg_review_iterations
					}),
					/* @__PURE__ */ (0, tT.jsx)(Zw, {
						label: nT[7],
						tone: "quiet",
						value: e.avg_completion_time
					})
				]
			})
		})
	});
}
function $w({ project_path: e, onShowProject: t }) {
	let n = Gw(e), [r, i] = (0, eT.useState)(!1);
	return n === null ? /* @__PURE__ */ (0, tT.jsx)("section", {
		className: "cortex-metric-list",
		"aria-label": "Task efficiency",
		children: /* @__PURE__ */ (0, tT.jsx)(j, {
			tone: "quiet",
			children: "No agent performance response is captured for this project."
		})
	}) : /* @__PURE__ */ (0, tT.jsxs)("section", {
		className: "cortex-metric-list",
		"aria-label": "Task efficiency",
		children: [
			/* @__PURE__ */ (0, tT.jsxs)("div", {
				className: "cortex-metric-list__toolbar",
				children: [
					/* @__PURE__ */ (0, tT.jsx)(j, {
						tone: "quiet",
						children: "Task outcomes by agent and provider"
					}),
					/* @__PURE__ */ (0, tT.jsx)(j, {
						tone: "quiet",
						children: "Compare review outcomes and completion times. Select an agent to see its project's tasks."
					}),
					/* @__PURE__ */ (0, tT.jsxs)(j, {
						tone: "quiet",
						children: [
							n.returned,
							" of ",
							n.available,
							" records",
							n.complete ? "" : " · more available"
						]
					}),
					/* @__PURE__ */ (0, tT.jsx)(U, {
						variant: "secondary",
						size: "small",
						"aria-label": aT,
						"aria-haspopup": "dialog",
						onClick: () => i(!0),
						children: "?"
					})
				]
			}),
			/* @__PURE__ */ (0, tT.jsx)("div", {
				className: "cortex-metric-list__columns",
				style: iT,
				"aria-hidden": "true",
				children: nT.map((e) => /* @__PURE__ */ (0, tT.jsx)("span", { children: e }, e))
			}),
			n.items.map((e, n) => /* @__PURE__ */ (0, tT.jsx)(Qw, {
				row: e,
				onShowProject: t
			}, `${e.project_path}-${e.agent_persona}-${e.model_provider}-${n}`)),
			n.items.length === 0 && /* @__PURE__ */ (0, tT.jsx)(j, {
				tone: "quiet",
				children: "No efficiency records in this capture."
			}),
			r && /* @__PURE__ */ (0, tT.jsx)(qw, {
				performance: n,
				onClose: () => i(!1)
			})
		]
	});
}
var eT, tT, nT, rT, iT, aT, oT = o((() => {
	eT = /* @__PURE__ */ u(m(), 1), c_(), Am(), M(), Ww(), i_(), Rx(), Kw(), Xw(), pw(), tT = A(), nT = [
		"Agent",
		"First-pass rate",
		"Completed",
		"Reviewed",
		"First pass",
		"Rework rounds",
		"Avg. reviews",
		"Avg. completion"
	], rT = "-", iT = { "--cortex-metric-list-columns": "minmax(11rem, 1.7fr) repeat(7, minmax(0, 1fr))" }, aT = r_.help.efficiency.button;
}));
// src/tasks/readers/taskAttentionReader.ts
function sT(e) {
	return lt("tasks", "attention", e);
}
var cT = o((() => {
	xt();
}));
// src/tasks/readers/taskFilterOptionsReader.ts
function lT(e) {
	return lt("tasks", "filters", e);
}
var uT = o((() => {
	xt();
}));
// src/tasks/readers/taskMatrixReader.ts
function dT(e) {
	return lt("tasks", "board", e);
}
var fT = o((() => {
	xt();
}));
// src/tasks/TaskFilters.tsx
function pT({ name: e, value: t, warn: n = !1 }) {
	return /* @__PURE__ */ (0, gT.jsxs)(j, {
		tone: n && t !== 0 ? "warning" : "quiet",
		title: "Total as served",
		children: [
			e,
			" · ",
			t
		]
	});
}
function mT({ lane: e }) {
	return /* @__PURE__ */ (0, gT.jsx)(pT, {
		name: e.board_lane,
		value: e.task_count
	});
}
function hT({ request: e, page: t, allShownTicked: n, onRequest: r, onTickShown: i }) {
	let a = e.project_path, o = dt().map((e) => ({
		id: e,
		label: pt(e) ?? e
	})), s = [{
		id: null,
		label: "all"
	}, ...(lT(a)?.statuses ?? []).map((e) => ({
		id: e,
		label: gC(e)
	}))], c = dT(a)?.items ?? null, l = Object.entries(sT(a)?.counts ?? {});
	return /* @__PURE__ */ (0, gT.jsxs)(gT.Fragment, { children: [/* @__PURE__ */ (0, gT.jsxs)("div", {
		className: "cortex-task-view__filters",
		children: [
			/* @__PURE__ */ (0, gT.jsx)(fC, {
				label: "Project",
				options: o,
				value: a,
				onChange: (t) => r({
					...e,
					project_path: t,
					status: null
				})
			}),
			/* @__PURE__ */ (0, gT.jsx)(fC, {
				label: "Task status",
				options: s,
				value: e.status,
				onChange: (t) => r({
					...e,
					status: t
				})
			}),
			/* @__PURE__ */ (0, gT.jsxs)(f_, {
				className: "cortex-task-view__search",
				children: [/* @__PURE__ */ (0, gT.jsx)("span", {
					"aria-hidden": "true",
					className: "cortex-task-view__search-mark",
					children: "⌕"
				}), /* @__PURE__ */ (0, gT.jsx)(uh, {
					id: "synapse-task-search",
					compact: !0,
					value: e.query,
					onChange: (t) => r({
						...e,
						query: t.target.value
					}),
					placeholder: "#id, title or owner",
					"aria-label": "Search tasks"
				})]
			}),
			/* @__PURE__ */ (0, gT.jsx)(U, {
				variant: "quiet",
				size: "small",
				onClick: i,
				title: "Tick every task in this view",
				children: n ? "untick shown" : "tick shown"
			})
		]
	}), /* @__PURE__ */ (0, gT.jsxs)("div", {
		className: "cortex-task-view__totals",
		"aria-label": "Board lane totals and attention counts as served",
		children: [
			c !== null && c.map((e) => /* @__PURE__ */ (0, gT.jsx)(mT, { lane: e }, e.board_lane)),
			c === null && /* @__PURE__ */ (0, gT.jsx)(j, {
				tone: "quiet",
				title: "Not supplied by this capture",
				children: "Board lane totals · not reported"
			}),
			l.map(([e, t]) => /* @__PURE__ */ (0, gT.jsx)(pT, {
				name: e.replaceAll("_", " "),
				value: t,
				warn: _T.has(e)
			}, e)),
			t !== null && /* @__PURE__ */ (0, gT.jsxs)("span", {
				className: "cortex-task-view__served",
				children: [
					"Captured page ",
					t.page,
					" · ",
					t.page_size,
					" per page · ",
					t.total,
					" matching"
				]
			})
		]
	})] });
}
var gT, _T, vT = o((() => {
	Am(), gh(), M(), m_(), hC(), cT(), uT(), fT(), SC(), xt(), gT = A(), _T = /* @__PURE__ */ new Set([
		"needs_attention",
		"operator_action",
		"blocked_rework"
	]);
}));
// src/tasks/TaskListRow.tsx
function yT(e) {
	return (t) => {
		(t.key === "Enter" || t.key === " ") && t.target === t.currentTarget && (t.preventDefault(), e());
	};
}
function bT({ task: e, selected: t, onToggle: n, onOpen: r }) {
	let i = _C(e.status), a = `#${e.task_id}`, o = Px(e.project_name), s = e.owner_presentation?.display_name ?? e.owner_id, c = yT(r);
	return /* @__PURE__ */ (0, xT.jsx)("article", {
		className: "cortex-row cortex-metric-list__row cortex-task-board__row cortex-task-view__row",
		"data-plain": "",
		"data-selected": t,
		"data-status": e.status,
		style: { "--row-hue": o },
		children: /* @__PURE__ */ (0, xT.jsx)("div", {
			className: "cortex-metric-list__jamb",
			children: /* @__PURE__ */ (0, xT.jsxs)("div", {
				className: "cortex-metric-list__face cortex-task-board__face",
				children: [
					/* @__PURE__ */ (0, xT.jsx)(cm, {
						state: t ? "staged" : "empty",
						onToggle: n,
						labels: {
							empty: `Select task ${a}`,
							staged: `Select task ${a}`,
							done: `Select task ${a}`
						}
					}),
					/* @__PURE__ */ (0, xT.jsxs)("div", {
						role: "button",
						tabIndex: 0,
						className: "cortex-task-board__open",
						title: `Open task ${a}`,
						onClick: r,
						onKeyDown: c,
						children: [
							/* @__PURE__ */ (0, xT.jsxs)("span", {
								className: "cortex-task-board__identity",
								children: [/* @__PURE__ */ (0, xT.jsx)("span", {
									className: "cortex-task-board__id",
									children: a
								}), /* @__PURE__ */ (0, xT.jsx)("span", {
									className: "cortex-task-board__title",
									children: e.title
								})]
							}),
							/* @__PURE__ */ (0, xT.jsxs)("span", {
								className: "cortex-task-board__cell cortex-task-view__status",
								"data-label": vC.status,
								"aria-label": gC(e.status),
								title: gC(e.status),
								children: [i && /* @__PURE__ */ (0, xT.jsx)(jt, { status: i }), /* @__PURE__ */ (0, xT.jsx)("span", { children: gC(e.status) })]
							}),
							/* @__PURE__ */ (0, xT.jsx)("span", {
								className: "cortex-task-board__cell",
								"data-label": vC.project,
								title: e.project_path,
								style: { "--cell-tone": o },
								children: e.project_name ?? e.project_path
							}),
							/* @__PURE__ */ (0, xT.jsx)("span", {
								className: "cortex-task-board__cell cortex-task-view__owner",
								"data-label": vC.owner,
								"data-unassigned": s ? void 0 : "",
								children: s ? /* @__PURE__ */ (0, xT.jsx)(o_, {
									provider: e.owner_presentation?.provider,
									children: s
								}) : "unassigned"
							}),
							/* @__PURE__ */ (0, xT.jsxs)("span", {
								className: "cortex-task-board__cell cortex-task-board__activity",
								"data-label": vC.activity,
								children: [e.last_activity_age, /* @__PURE__ */ (0, xT.jsx)("span", {
									className: "cortex-task-board__chevron",
									"aria-hidden": "true",
									children: "›"
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, xT.jsxs)("div", {
						className: "cortex-task-board__context",
						role: "button",
						tabIndex: 0,
						"aria-label": `Open task ${a} context`,
						onClick: r,
						onKeyDown: c,
						children: [
							/* @__PURE__ */ (0, xT.jsxs)(j, {
								tone: "violet",
								children: ["Priority ", e.priority]
							}),
							e.lane && /* @__PURE__ */ (0, xT.jsx)(j, {
								tone: "frost",
								children: e.lane
							}),
							e.milestone && /* @__PURE__ */ (0, xT.jsx)(j, { children: e.milestone }),
							e.needs_operator && /* @__PURE__ */ (0, xT.jsx)("span", {
								className: "cortex-task-board__flag",
								"data-tone": "critical",
								children: "operator action"
							}),
							e.age_severity_label && /* @__PURE__ */ (0, xT.jsx)("span", {
								className: "cortex-task-board__flag",
								"data-severity": e.age_severity,
								title: `Age severity: ${e.age_severity_label}`,
								children: e.age_severity_label
							}),
							e.review_attempts !== 0 && /* @__PURE__ */ (0, xT.jsxs)("span", {
								className: "cortex-task-board__flag",
								children: ["review attempts ", e.review_attempts]
							})
						]
					})
				]
			})
		})
	});
}
var xT, ST = o((() => {
	M(), Rt(), Rx(), c_(), um(), SC(), xT = A();
}));
// src/data/seatSignals.ts
function CT(e, t) {
	for (let n of t ?? []) n.agent_id && !e.has(n.agent_id) && e.set(n.agent_id, n);
}
function wT() {
	let e = /* @__PURE__ */ new Map();
	for (let t of ct("fleet", "terminal-frames")) CT(e, t.response?.items);
	for (let t of ct("fleet", "terminal-inventory")) CT(e, t.response?.sessions);
	let t = /* @__PURE__ */ new Map();
	for (let e of ct("fleet", "summary")) CT(t, e.response?.seats);
	return {
		watched: e,
		seats: t
	};
}
function TT(e, t) {
	let n = e, r = t.watched.get(e.agent_id), i = t.seats.get(e.agent_id), a = ot("agents", "context", { agent_id: e.agent_id })?.rows?.[0] ?? null, o = a && a.context_state !== "missing" ? a.percent_used : null, s = e.activity_reason?.task_id ?? null;
	return {
		...e,
		name_agent: n.persona ?? null,
		name_instance: e.instance_no == null ? null : `i${e.instance_no}`,
		name_project: pt(e.project_path),
		name_provider: n.presentation?.runtime_client ?? null,
		terminal_watched: r !== void 0,
		terminal_movement_state: r?.terminal_movement_state ?? null,
		terminal_movement_label: r?.terminal_movement_label ?? null,
		tool_activity_state: r?.tool_activity_state ?? null,
		tool_activity_label: r?.tool_activity_label ?? null,
		tool_last_name: r?.tool_last_name ?? null,
		task_status: i && i.task_id === s ? i.task_status : null,
		context_used_percent: o,
		context_used_percent_display: o === null ? null : `${o}%`
	};
}
var ET = o((() => {
	xt();
}));
// src/data/rosterViews.ts
function DT(e, t) {
	return `activity=${e}` + (t ? `&project_path=${t}` : "");
}
function OT() {
	let e = {}, t = wT();
	for (let n of ct("agents", "roster")) {
		let r = n.response;
		n.project_path !== null && (e[n.project_path] = {
			...r,
			items: (r.items ?? []).map((e) => TT(e, t))
		});
	}
	return e;
}
function kT() {
	let e = {};
	for (let [t, n] of Object.entries(OT())) n.returned !== void 0 && (e[DT("all", t)] = {
		ok: n.ok,
		groups: [{
			project_path: t,
			display_name: pt(t),
			items: n.items
		}],
		returned: n.returned,
		available: n.available,
		complete: n.complete,
		captured_at_local: n.captured_at_local,
		captured_age_seconds: n.captured_age_seconds
	});
	return e;
}
function AT() {
	let e = ot("agents", "roster", bt);
	if (e === null) return null;
	let t = wT();
	return {
		...e,
		items: (e.items ?? []).map((e) => TT(e, t))
	};
}
var jT = o((() => {
	xt(), ET();
}));
// src/tasks/readers/agentRosterReader.ts
function MT(e) {
	return OT()[e]?.items ?? [];
}
var NT = o((() => {
	jT();
}));
// src/tasks/readers/taskDetailReader.ts
function PT(e, t) {
	let n = {
		task_id: e,
		project_path: t
	}, r = ot("tasks", "detail", n);
	if (!r) return null;
	let i = ot("tasks", "ledger", n);
	return {
		task: r.task,
		accountability: ot("tasks", "accountability", n),
		status_history: ot("tasks", "status-history", n),
		ledger_bundle: i,
		reviews: ot("tasks", "reviews", n)
	};
}
var FT = o((() => {
	xt();
}));
// src/tasks/readers/taskListReader.ts
function IT(e) {
	if (e.query.trim() !== "") return {
		response: null,
		reason: "Not captured: the capture reads no task search."
	};
	if (e.project_path === null) return {
		response: null,
		reason: "Not captured: the service serves task lists per project. Choose a project."
	};
	let t = at("tasks", "list", e.status === null ? { project_path: e.project_path } : {
		project_path: e.project_path,
		status: e.status,
		...RT
	});
	return t.ok ? {
		response: t.response,
		reason: null
	} : {
		response: null,
		reason: t.message
	};
}
function LT() {
	return ct("tasks", "list").flatMap((e) => e.response?.items ?? []);
}
var RT, zT = o((() => {
	xt(), RT = {
		page: 1,
		page_size: 10
	};
}));
// ../../../foundation/frontend/src/core/components/useEscapeLayer.ts
function BT(e, t) {
	let n = (0, VT.useRef)(t);
	n.current = t, (0, VT.useEffect)(() => {
		if (!e) return;
		let t = new AbortController();
		return document.addEventListener("keydown", (e) => {
			e.key === "Escape" && (e.preventDefault(), e.stopImmediatePropagation(), n.current());
		}, {
			capture: !0,
			signal: t.signal
		}), () => t.abort();
	}, [e]);
}
var VT, HT = o((() => {
	VT = /* @__PURE__ */ u(m());
}));
// src/tasks/useShowcaseTasks.ts
function UT(e, t) {
	return {
		type: "B",
		label: "B",
		created_at: KT,
		author_id: "you",
		title: `Operator · ${e}`,
		summary: t
	};
}
function WT() {
	let [e, t] = (0, GT.useState)(() => /* @__PURE__ */ new Map()), [n, r] = (0, GT.useState)(() => /* @__PURE__ */ new Map()), [i, a] = (0, GT.useState)(() => /* @__PURE__ */ new Map());
	function o(e, n) {
		t((t) => new Map(t).set(e, {
			...t.get(e),
			...n
		}));
	}
	function s(e, t) {
		r((n) => {
			let r = n.get(e) ?? {}, i = (e) => [...r[e] ?? [], t];
			return new Map(n).set(e, {
				...r,
				all: i("all"),
				[t.type]: i(t.type)
			});
		});
	}
	function c(t) {
		let n = e.get(t.task_id);
		if (!n) return t;
		if (n.removed) return null;
		let { removed: r, ...i } = n, a = "owner_id" in i;
		return {
			...t,
			...i,
			owner_presentation: a ? null : t.owner_presentation
		};
	}
	function l(e, t) {
		let n = e.ids.map((e) => `#${e}`).join(", ");
		for (let n of e.ids) {
			let r = t.get(n);
			if (r) {
				if (e.mode === "remove") o(n, { removed: !0 });
				else if (e.mode === "reassign" || e.mode === "release") {
					let t = e.mode === "release" ? null : e.owner_id;
					o(n, e.mode === "release" ? {
						owner_id: t,
						status: JT
					} : { owner_id: t }), s(n, UT(`owner ${r.owner_id ?? "unassigned"} → ${t ?? "unassigned"}`, e.reason));
				} else o(n, { status: e.status }), s(n, UT(`${gC(r.status)} → ${gC(e.status)}`, e.reason));
			}
		}
		return `${{
			remove: `Removed ${n}.`,
			reassign: `Reassigned ${n} to ${e.owner_id}.`,
			release: `Released ${n} back to the queue.`,
			reconcile: `Set ${n} to ${gC(e.status)}.`
		}[e.mode]} ${qT}`;
	}
	function u(e, t) {
		return o(e, {
			title: t.title,
			description: t.description,
			artifact_path: t.artifact_path
		}), a((n) => new Map(n).set(e, t)), s(e, UT("Specification revised", t.description)), `Revised the specification of #${e}. ${qT}`;
	}
	function d(e, t, n) {
		return o(e, {
			lane: t,
			milestone: n
		}), `Saved lane and milestone for #${e}. ${qT}`;
	}
	return {
		apply: c,
		perform: l,
		reviseSpecification: u,
		saveMeta: d,
		entriesFor: (e, t) => n.get(e)?.[t] ?? [],
		specFor: (e) => i.get(e)
	};
}
var GT, KT, qT, JT, YT = o((() => {
	GT = /* @__PURE__ */ u(m(), 1), SC(), lw(), KT = "showcase action", qT = "Showcase action: kept for this session only.", JT = "open";
}));
// src/boards/TaskBoard.tsx
function XT(e) {
	return e instanceof HTMLElement && [
		"INPUT",
		"TEXTAREA",
		"SELECT"
	].includes(e.tagName);
}
function ZT({ initialTask: e, onClose: t }) {
	let [n, r] = (0, QT.useState)("tasks"), [i, a] = (0, QT.useState)(e?.task_id ?? null), [o, s] = (0, QT.useState)(() => e ? {
		...tE,
		project_path: e.project_path
	} : tE), [c, l] = (0, QT.useState)(() => /* @__PURE__ */ new Set()), [u, d] = (0, QT.useState)(null), [f, p] = (0, QT.useState)(""), m = WT(), h = (0, QT.useRef)(null), { response: g, reason: _ } = IT(o), v = (g?.items ?? []).flatMap((e) => m.apply(e) ?? []), y = [
		...LT(),
		...g?.items ?? [],
		...e ? [e] : []
	], b = new Map(y.flatMap((e) => m.apply(e) ?? []).map((e) => [e.task_id, e])), x = i === null ? null : b.get(i) ?? null, S = v.map((e) => e.task_id), C = x ? [x.task_id] : [...c].filter((e) => b.has(e)), w = v.length > 0 && v.every((e) => c.has(e.task_id));
	(0, QT.useEffect)(() => {
		i !== null && h.current?.focus({ preventScroll: !0 });
	}, [i]), BT(x !== null && u === null, () => {
		a(null), p("");
	});
	function T(e) {
		a(e), p("");
	}
	function E(e) {
		let t = i === null ? -1 : S.indexOf(i);
		if (t < 0) return;
		let n = e === "next" ? 1 : S.length - 1;
		a(S[(t + n) % S.length]), p("");
	}
	function D(e) {
		l((t) => {
			let n = new Set(t);
			return n.has(e) ? n.delete(e) : n.add(e), n;
		}), p("");
	}
	function ee() {
		l((e) => {
			let t = new Set(e);
			for (let e of v) w ? t.delete(e.task_id) : t.add(e.task_id);
			return t;
		}), p("");
	}
	function O(e) {
		p(m.perform(e, b)), l(/* @__PURE__ */ new Set()), d(null), e.mode === "remove" && a(null);
	}
	function te(e) {
		s({
			...tE,
			project_path: e
		}), r("tasks"), p("");
	}
	function ne(e) {
		XT(e.target) || u !== null || (e.key === "ArrowLeft" && (e.preventDefault(), E("previous")), e.key === "ArrowRight" && (e.preventDefault(), E("next")));
	}
	let re = x ? `#${x.task_id} · ${x.owner_id ?? "unassigned"}` : `${C.length} selected: ${C.slice(0, nE).map((e) => `#${e}`).join(" ")}${C.length > nE ? " and more" : ""}`, ie = x ? MT(x.project_path) : [], ae = x ? PT(x.task_id, x.project_path) : null, oe = x !== null || n === "tasks";
	return /* @__PURE__ */ (0, $T.jsxs)("div", {
		ref: h,
		className: "cortex-task-view",
		tabIndex: -1,
		onKeyDown: x ? ne : void 0,
		children: [
			x === null && /* @__PURE__ */ (0, $T.jsx)("div", {
				className: "cortex-task-view__bar",
				children: /* @__PURE__ */ (0, $T.jsx)(fC, {
					label: "Tasks view",
					options: eE,
					value: n,
					onChange: (e) => {
						r(e), p("");
					}
				})
			}),
			x !== null && /* @__PURE__ */ (0, $T.jsx)(Fw, {
				task: x,
				detail: ae,
				showcase: m,
				onBack: () => {
					a(null), p("");
				},
				onStep: E,
				onRevise: (e) => p(m.reviseSpecification(x.task_id, e)),
				onSaveMeta: (e, t) => p(m.saveMeta(x.task_id, e, t))
			}),
			x === null && n === "efficiency" && /* @__PURE__ */ (0, $T.jsx)("div", {
				className: "cortex-task-view__scroll",
				children: /* @__PURE__ */ (0, $T.jsx)($w, {
					project_path: o.project_path,
					onShowProject: te
				})
			}),
			x === null && n === "tasks" && /* @__PURE__ */ (0, $T.jsxs)($T.Fragment, { children: [/* @__PURE__ */ (0, $T.jsx)(hT, {
				request: o,
				page: g,
				allShownTicked: w,
				onRequest: s,
				onTickShown: ee
			}), /* @__PURE__ */ (0, $T.jsx)("div", {
				className: "cortex-task-view__scroll",
				children: /* @__PURE__ */ (0, $T.jsxs)("div", {
					className: "cortex-task-board",
					"aria-label": "Tasks",
					children: [
						/* @__PURE__ */ (0, $T.jsxs)("div", {
							className: "cortex-task-board__columns",
							"aria-hidden": "true",
							children: [
								/* @__PURE__ */ (0, $T.jsx)("span", {}),
								/* @__PURE__ */ (0, $T.jsx)("span", { children: vC.task }),
								/* @__PURE__ */ (0, $T.jsx)("span", { children: vC.status }),
								/* @__PURE__ */ (0, $T.jsx)("span", { children: vC.project }),
								/* @__PURE__ */ (0, $T.jsx)("span", { children: vC.owner }),
								/* @__PURE__ */ (0, $T.jsx)("span", { children: vC.activity })
							]
						}),
						g === null && /* @__PURE__ */ (0, $T.jsx)(j, {
							tone: "quiet",
							title: _ ?? void 0,
							children: _ ?? vC.no_response
						}),
						g !== null && v.length === 0 && /* @__PURE__ */ (0, $T.jsx)(j, {
							tone: "quiet",
							children: vC.no_matches
						}),
						v.map((e) => /* @__PURE__ */ (0, $T.jsx)(bT, {
							task: e,
							selected: c.has(e.task_id),
							onToggle: () => D(e.task_id),
							onOpen: () => T(e.task_id)
						}, e.task_id))
					]
				})
			})] }),
			oe && /* @__PURE__ */ (0, $T.jsx)(CC, {
				selectionLine: re,
				selectionCount: C.length,
				detail: x !== null,
				result: u === null ? f : "",
				onAction: d,
				onClear: () => {
					l(/* @__PURE__ */ new Set()), p("");
				}
			}),
			u !== null && /* @__PURE__ */ (0, $T.jsx)(NC, {
				mode: u,
				ids: C,
				selectionLine: re,
				assignees: ie,
				onApply: O,
				onClose: () => d(null),
				onEscapeDismiss: t
			})
		]
	});
}
var QT, $T, eE, tE, nE, rE = o((() => {
	QT = /* @__PURE__ */ u(m(), 1), M(), hC(), DC(), RC(), Lw(), oT(), vT(), ST(), NT(), FT(), zT(), xt(), SC(), HT(), YT(), $T = A(), eE = [{
		id: "tasks",
		label: "Tasks"
	}, {
		id: "efficiency",
		label: "Efficiency"
	}], tE = {
		status: null,
		project_path: dt()[0] ?? null,
		query: ""
	}, nE = 6;
})), iE = o((() => {}));
// ../../../foundation/frontend/src/core/components/ActivityStrip.tsx
function aE({ values: e, tone: t, label: n, compact: r = !1 }) {
	return /* @__PURE__ */ (0, oE.jsx)("span", {
		className: "cortex-activity",
		role: "img",
		"aria-label": n,
		"data-tone": t,
		"data-compact": r || void 0,
		children: e.map((e, t) => /* @__PURE__ */ (0, oE.jsx)("span", {
			className: "cortex-activity__bar",
			"data-value": e ?? "none"
		}, t))
	});
}
var oE, sE = o((() => {
	iE(), oE = A();
})), cE = o((() => {}));
// ../../../foundation/frontend/src/core/components/Meter.tsx
function lE({ percent: e = null, mark: t = null, label: n, tone: r, fillColor: i, valueState: a }) {
	let o = typeof e == "string" && e.trim() !== "" ? Number(e) : e, s = typeof o == "number" && Number.isFinite(o) ? o : null;
	return /* @__PURE__ */ (0, uE.jsxs)("span", {
		className: "cortex-meter",
		role: s === null ? "img" : "meter",
		"aria-label": n,
		"aria-valuemin": s === null ? void 0 : 0,
		"aria-valuemax": s === null ? void 0 : 100,
		"aria-valuenow": s ?? void 0,
		children: [/* @__PURE__ */ (0, uE.jsx)("span", {
			className: "cortex-meter__fill",
			"data-tone": r,
			"data-value-state": a,
			style: {
				"--meter": `${s ?? 0}%`,
				background: a ? Uw[a] : i
			}
		}), t !== null && /* @__PURE__ */ (0, uE.jsx)("span", {
			className: "cortex-meter__mark",
			style: { "--meter": `${t}%` }
		})]
	});
}
var uE, dE = o((() => {
	Cx(), M(), Ww(), cE(), uE = A();
})), fE = o((() => {}));
// ../../../foundation/frontend/src/core/components/AgentCard.tsx
function pE({ label: e }) {
	return /* @__PURE__ */ (0, J.jsx)("span", {
		className: "cortex-agent-card__empty",
		role: "img",
		"aria-label": e
	});
}
function mE({ icon: e, name: t, signal: n }) {
	let r = /* @__PURE__ */ (0, J.jsxs)("span", {
		className: "cortex-agent-card__signal",
		children: [
			/* @__PURE__ */ (0, J.jsx)(e, {
				size: 13,
				"aria-hidden": !0,
				className: "cortex-agent-card__signal-icon"
			}),
			/* @__PURE__ */ (0, J.jsx)("span", {
				className: "cortex-agent-card__signal-name",
				children: t
			}),
			n?.samples ? /* @__PURE__ */ (0, J.jsx)(aE, {
				values: n.samples,
				tone: n.state === "good" ? "active" : "muted",
				label: n.samplesLabel,
				compact: !0
			}) : /* @__PURE__ */ (0, J.jsx)("span", {}),
			/* @__PURE__ */ (0, J.jsx)("span", {
				className: "cortex-agent-card__signal-value",
				children: n?.label ? /* @__PURE__ */ (0, J.jsx)(Bw, {
					state: n.state,
					children: n.age ? `${n.label} · ${n.age}` : n.label
				}) : /* @__PURE__ */ (0, J.jsx)(pE, { label: `${t} not reported` })
			})
		]
	});
	return n ? /* @__PURE__ */ (0, J.jsx)(mS, {
		text: n.tip,
		children: r
	}) : r;
}
function hE({ name: e, provider: t, role: n, activity: r, status: i, statusTip: a, quiet: o, task: s, terminal: c, tools: l, tokensRate: u, tokensTotal: d, context: f, contextHelp: p, unmonitored: m, selected: h, onToggle: g, onOpen: _ }) {
	let v = `Select ${e.agent_id}`;
	return /* @__PURE__ */ (0, J.jsxs)("article", {
		className: "cortex-agent-card",
		"data-selected": h,
		"data-activity": r ?? void 0,
		"data-unmonitored": m ? !0 : void 0,
		children: [/* @__PURE__ */ (0, J.jsx)(cm, {
			state: h ? "staged" : "empty",
			onToggle: g,
			labels: {
				empty: v,
				staged: v,
				done: v
			}
		}), /* @__PURE__ */ (0, J.jsxs)(dw, {
			className: "cortex-agent-card__open",
			onClick: _,
			"aria-label": `${e.agent_id}, ${m ? m.label : r ?? "activity not reported"}`,
			children: [
				/* @__PURE__ */ (0, J.jsxs)("span", {
					className: "cortex-agent-card__head",
					children: [
						/* @__PURE__ */ (0, J.jsx)("span", {
							className: "cortex-agent-card__name",
							children: /* @__PURE__ */ (0, J.jsx)(o_, {
								provider: t,
								children: e.name_agent ?? e.agent_id
							})
						}),
						e.name_instance && /* @__PURE__ */ (0, J.jsx)("span", {
							className: "cortex-agent-card__instance",
							children: e.name_instance
						}),
						m ? /* @__PURE__ */ (0, J.jsx)(mS, {
							text: m.tip,
							children: /* @__PURE__ */ (0, J.jsxs)("span", {
								className: "cortex-agent-card__state cortex-agent-card__unmonitored",
								children: [/* @__PURE__ */ (0, J.jsx)(eh, {
									size: 14,
									"aria-hidden": !0
								}), m.label]
							})
						}) : /* @__PURE__ */ (0, J.jsx)(mS, {
							text: a,
							children: /* @__PURE__ */ (0, J.jsxs)("span", {
								className: "cortex-agent-card__state",
								children: [i && /* @__PURE__ */ (0, J.jsx)(jt, {
									status: i,
									size: 16
								}), o && /* @__PURE__ */ (0, J.jsx)(Bw, {
									state: o.state,
									children: o.display
								})]
							})
						})
					]
				}),
				/* @__PURE__ */ (0, J.jsxs)("span", {
					className: "cortex-agent-card__identity",
					children: [
						e.name_project && /* @__PURE__ */ (0, J.jsxs)("span", {
							className: "cortex-agent-card__chip",
							children: [/* @__PURE__ */ (0, J.jsx)(Fx, { project: e.name_project }), e.name_project]
						}),
						n && /* @__PURE__ */ (0, J.jsx)("span", {
							className: "cortex-agent-card__chip",
							"data-role": n,
							children: n
						}),
						e.name_provider && /* @__PURE__ */ (0, J.jsx)("span", {
							className: "cortex-agent-card__chip",
							children: /* @__PURE__ */ (0, J.jsx)(o_, {
								provider: t,
								size: 12,
								live: !1,
								children: e.name_provider
							})
						})
					]
				}),
				s && /* @__PURE__ */ (0, J.jsxs)("span", {
					className: "cortex-agent-card__task",
					children: [
						/* @__PURE__ */ (0, J.jsxs)("span", {
							className: "cortex-agent-card__task-id",
							children: ["#", s.id]
						}),
						s.status && /* @__PURE__ */ (0, J.jsx)("span", {
							className: "cortex-agent-card__chip",
							"data-task-status": s.status,
							children: s.status
						}),
						s.reviews ? /* @__PURE__ */ (0, J.jsxs)("span", {
							className: "cortex-agent-card__chip",
							children: ["review ", s.reviews]
						}) : null
					]
				}),
				!m && /* @__PURE__ */ (0, J.jsxs)("span", {
					className: "cortex-agent-card__signals",
					children: [/* @__PURE__ */ (0, J.jsx)(mE, {
						icon: nh,
						name: "Terminal",
						signal: c
					}), (l || c) && /* @__PURE__ */ (0, J.jsx)(mE, {
						icon: ih,
						name: "Tools",
						signal: l
					})]
				}),
				!m && /* @__PURE__ */ (0, J.jsx)(mS, {
					text: p,
					children: /* @__PURE__ */ (0, J.jsxs)("span", {
						className: "cortex-agent-card__context",
						children: [
							/* @__PURE__ */ (0, J.jsx)("span", {
								className: "cortex-agent-card__context-label",
								children: "Context"
							}),
							f.percent !== null && f.display ? /* @__PURE__ */ (0, J.jsxs)(J.Fragment, { children: [/* @__PURE__ */ (0, J.jsx)(lE, {
								label: `Context used ${f.display}`,
								percent: f.percent,
								valueState: f.state
							}), /* @__PURE__ */ (0, J.jsx)(Bw, {
								state: f.state,
								children: f.display
							})] }) : /* @__PURE__ */ (0, J.jsx)(pE, { label: "context used not reported" }),
							u && /* @__PURE__ */ (0, J.jsx)("span", {
								className: "cortex-agent-card__tokens",
								title: d ? `${d} tokens in total` : void 0,
								children: u
							})
						]
					})
				})
			]
		})]
	});
}
var J, gE = o((() => {
	ch(), sE(), dE(), Rx(), c_(), pw(), um(), Ww(), _S(), Rt(), fE(), J = A();
})), _E, vE = o((() => {
	_E = [
		["all", "all"],
		["working", "working"],
		["stalled", "stalled"],
		["idle", "idle"],
		["attention", "needs a look"]
	];
}));
// src/boards/FleetToolbar.tsx
function yE({ filter: e, onFilter: t, motionPaused: n, onToggleMotion: r, allSelected: i, onToggleSelectAll: a, scopeLabel: o, onClearScope: s }) {
	return /* @__PURE__ */ (0, bE.jsxs)("div", {
		className: "cortex-fleet-toolbar",
		children: [
			/* @__PURE__ */ (0, bE.jsx)("span", {
				className: "cortex-overview__subtitle",
				children: "Select an agent to see details"
			}),
			/* @__PURE__ */ (0, bE.jsx)(U, {
				variant: i ? "primary" : "secondary",
				size: "small",
				"aria-pressed": i,
				onClick: a,
				children: i ? "Clear all" : "Select all"
			}),
			o && /* @__PURE__ */ (0, bE.jsx)(U, {
				variant: "secondary",
				size: "small",
				title: o,
				onClick: s,
				children: "All projects"
			}),
			/* @__PURE__ */ (0, bE.jsx)("span", { className: "cortex-fleet-toolbar__spacer" }),
			/* @__PURE__ */ (0, bE.jsx)(U, {
				variant: "quiet",
				size: "small",
				"aria-pressed": n,
				onClick: r,
				children: n ? "Resume motion" : "Pause motion"
			}),
			/* @__PURE__ */ (0, bE.jsx)(fC, {
				label: "Agent filter",
				options: xE,
				value: e,
				onChange: t
			})
		]
	});
}
var bE, xE, SE = o((() => {
	Am(), mC(), vE(), bE = A(), xE = _E.map(([e, t]) => ({
		id: e,
		label: t
	}));
}));
// src/data/fleetDetail.ts
function CE(e) {
	let t = ot("agents", "roster", bt)?.items?.find((t) => t.agent_id === e);
	if (t) return TT(t, wT());
	for (let t of ct("agents", "roster")) {
		let n = t.response.items?.find((t) => t.agent_id === e);
		if (n) return TT(n, wT());
	}
	return null;
}
function wE(e, t) {
	let n = ot("agents", "tokens", { agent_id: e })?.items?.find((t) => t.agent_id === e) ?? null, r = t === null ? null : ot("agents", "readiness", {
		agent_id: e,
		project_path: t
	});
	return !n && !r ? null : {
		ok: !0,
		agent_id: e,
		tokens: n,
		readiness: r,
		tasks: null
	};
}
var TE = o((() => {
	xt(), ET();
}));
// src/format/count.ts
function EE(e) {
	return typeof e == "number" ? DE.format(e) : e;
}
var DE, OE = o((() => {
	DE = new Intl.NumberFormat("en-US");
}));
// ../../../foundation/frontend/src/core/components/UnservedNotice.tsx
function kE({ kind: e, children: t, tooltip: n }) {
	return /* @__PURE__ */ (0, jE.jsxs)(j, {
		tone: ME[e],
		utilityIcon: "noCapture",
		className: `cortex-unserved cortex-unserved--${e}`,
		tooltip: n,
		children: [
			/* @__PURE__ */ (0, jE.jsxs)("span", {
				className: "cortex-unserved__lead",
				children: [NE[e], ":"]
			}),
			" ",
			t
		]
	});
}
function AE({ children: e, tooltip: t }) {
	return /* @__PURE__ */ (0, jE.jsx)(j, {
		tone: "warning",
		utilityIcon: "noCapture",
		className: "cortex-unserved cortex-unserved--unserved",
		tooltip: t,
		children: e
	});
}
var jE, ME, NE, PE = o((() => {
	M(), gx(), jE = A(), ME = {
		unserved: "warning",
		wrongScope: "warning",
		wrongMeaning: "sodium"
	}, NE = {
		unserved: "UNSERVED",
		wrongScope: "WRONG SCOPE",
		wrongMeaning: "WRONG MEANING"
	};
}));
// src/boards/FleetAgentDetail.tsx
function FE({ label: e, tone: t = "quiet", utilityIcon: n, statusIcon: r, children: i }) {
	return /* @__PURE__ */ (0, Y.jsxs)("div", {
		className: "cortex-agent-detail__row",
		children: [/* @__PURE__ */ (0, Y.jsx)(j, {
			tone: "quiet",
			utilityIcon: n,
			className: "cortex-agent-detail__label",
			children: e
		}), /* @__PURE__ */ (0, Y.jsx)(j, {
			tone: t,
			statusIcon: r,
			className: "cortex-agent-detail__value",
			children: i
		})]
	});
}
function IE({ label: e, value: t, kind: n, utilityIcon: r }) {
	let i = t != null;
	return /* @__PURE__ */ (0, Y.jsx)(FE, {
		label: e,
		tone: i ? n : "quiet",
		utilityIcon: r,
		children: i ? t : Mh
	});
}
function LE(e) {
	return e === void 0 ? null : e.map((e) => `#${e}`).join(", ") || "none";
}
function RE({ icon: e, title: t }) {
	return /* @__PURE__ */ (0, Y.jsxs)("span", {
		className: "cortex-agent-detail__group-title",
		children: [/* @__PURE__ */ (0, Y.jsx)(Mt, {
			name: e,
			size: 16
		}), /* @__PURE__ */ (0, Y.jsx)("span", { children: t })]
	});
}
function zE(e) {
	return e && typeof e == "object" ? e : null;
}
function BE({ onBack: e, help: t }) {
	return /* @__PURE__ */ (0, Y.jsxs)("nav", {
		className: "cortex-agent-detail__nav",
		"aria-label": "Fleet breadcrumb",
		children: [
			/* @__PURE__ */ (0, Y.jsx)(U, {
				variant: "quiet",
				size: "small",
				onClick: e,
				children: "All agents"
			}),
			/* @__PURE__ */ (0, Y.jsx)("span", {
				className: "cortex-agent-detail__separator",
				"aria-hidden": "true",
				children: "›"
			}),
			/* @__PURE__ */ (0, Y.jsxs)("span", {
				className: "cortex-agent-detail__here",
				"aria-current": "page",
				children: [/* @__PURE__ */ (0, Y.jsx)(Mt, {
					name: "agent",
					size: 14
				}), /* @__PURE__ */ (0, Y.jsx)("span", { children: "Agent detail" })]
			}),
			/* @__PURE__ */ (0, Y.jsx)("span", { className: "cortex-fleet-toolbar__spacer" }),
			t
		]
	});
}
function VE({ agent_id: e, onBack: t, onOpenTask: n }) {
	let r = CE(e);
	if (!r) return /* @__PURE__ */ (0, Y.jsxs)("div", {
		className: "cortex-agent-detail",
		children: [/* @__PURE__ */ (0, Y.jsx)(BE, {
			onBack: t,
			help: /* @__PURE__ */ (0, Y.jsx)(ux, { entryKey: "fleet_detail_overview" })
		}), /* @__PURE__ */ (0, Y.jsx)(d_, {
			title: e,
			children: /* @__PURE__ */ (0, Y.jsxs)(AE, { children: [
				"UNSERVED in capture: no GET /api/synapse/agents?view=roster row for agent_id=",
				e,
				" (config/data/post_api/agents.json)"
			] })
		})]
	});
	let i = wE(e, r.project_path ?? null), a = zE(r), o = i?.tokens ?? null, s = i?.readiness ?? null, c = i?.tasks ?? null, l = LE(r.relief?.task_ids), u = r.activity ?? "not reported", d = r.status ?? "not reported", f = r.lifecycle ?? "not reported", p = r.runtime_presence ?? "not reported", m = r.surface ?? "not reported", h = r.advisor_reachable == null ? Mh : r.advisor_reachable ? "reachable" : "not reachable";
	return /* @__PURE__ */ (0, Y.jsxs)("div", {
		className: "cortex-agent-detail",
		children: [
			/* @__PURE__ */ (0, Y.jsx)(BE, {
				onBack: t,
				help: /* @__PURE__ */ (0, Y.jsx)(ux, {
					entryKey: "fleet_detail_overview",
					served: a
				})
			}),
			/* @__PURE__ */ (0, Y.jsx)(d_, {
				title: r.display_name ?? r.agent_id,
				provider: r.model_provider,
				actions: /* @__PURE__ */ (0, Y.jsxs)(Y.Fragment, { children: [
					/* @__PURE__ */ (0, Y.jsx)(j, {
						tone: Eh(r.activity),
						statusIcon: Dh(r.activity),
						children: /* @__PURE__ */ (0, Y.jsxs)("span", { children: ["Activity: ", u] })
					}),
					/* @__PURE__ */ (0, Y.jsx)(j, {
						tone: Oh(r.status),
						statusIcon: Dh(r.status),
						children: /* @__PURE__ */ (0, Y.jsxs)("span", { children: ["Status: ", d] })
					}),
					/* @__PURE__ */ (0, Y.jsx)(ux, {
						entryKey: "fleet_detail_overview",
						served: a
					})
				] }),
				children: /* @__PURE__ */ (0, Y.jsxs)("div", {
					className: "cortex-agent-detail__hero-strip",
					children: [
						/* @__PURE__ */ (0, Y.jsx)(j, {
							tone: "quiet",
							className: "cortex-agent-detail__provider",
							children: /* @__PURE__ */ (0, Y.jsxs)(o_, {
								provider: r.model_provider,
								size: 16,
								children: ["Provider: ", r.model_provider ?? "not reported"]
							})
						}),
						/* @__PURE__ */ (0, Y.jsx)(j, {
							tone: "violet",
							utilityIcon: Ah(r.role),
							children: /* @__PURE__ */ (0, Y.jsxs)("span", { children: ["Role: ", r.role ?? "not reported"] })
						}),
						/* @__PURE__ */ (0, Y.jsxs)(j, {
							tone: "quiet",
							children: [/* @__PURE__ */ (0, Y.jsx)(Fx, { project: pt(r.project_path) }), /* @__PURE__ */ (0, Y.jsxs)("span", {
								className: "cortex-agent-detail__path",
								children: ["Project: ", r.project_path ?? "not reported"]
							})]
						}),
						/* @__PURE__ */ (0, Y.jsx)(j, {
							tone: kh(r.surface),
							utilityIcon: "terminal",
							children: /* @__PURE__ */ (0, Y.jsxs)("span", { children: ["Surface: ", m] })
						})
					]
				})
			}),
			/* @__PURE__ */ (0, Y.jsxs)(Ch, { children: [
				/* @__PURE__ */ (0, Y.jsx)(Sh, { children: /* @__PURE__ */ (0, Y.jsx)(d_, {
					title: /* @__PURE__ */ (0, Y.jsx)(RE, {
						icon: "agent",
						title: "Identity"
					}),
					actions: /* @__PURE__ */ (0, Y.jsx)(ux, {
						entryKey: "fleet_detail_identity",
						served: a
					}),
					children: /* @__PURE__ */ (0, Y.jsxs)("div", {
						className: "cortex-agent-detail__facts",
						children: [
							/* @__PURE__ */ (0, Y.jsx)(FE, {
								label: "Agent ID",
								utilityIcon: "agent",
								children: r.agent_id
							}),
							/* @__PURE__ */ (0, Y.jsx)(FE, {
								label: "Provider",
								utilityIcon: "skill",
								children: /* @__PURE__ */ (0, Y.jsx)(o_, {
									provider: r.model_provider,
									children: r.model_provider ?? "not reported"
								})
							}),
							/* @__PURE__ */ (0, Y.jsx)(IE, {
								label: "Role",
								value: r.role,
								kind: "violet",
								utilityIcon: Ah(r.role)
							}),
							/* @__PURE__ */ (0, Y.jsx)(FE, {
								label: "Surface",
								tone: kh(r.surface),
								utilityIcon: "terminal",
								children: m
							}),
							/* @__PURE__ */ (0, Y.jsx)(FE, {
								label: "Advisor reach",
								tone: r.advisor_reachable ? "ok" : "quiet",
								utilityIcon: "advisor",
								children: h
							})
						]
					})
				}) }),
				/* @__PURE__ */ (0, Y.jsx)(Sh, { children: /* @__PURE__ */ (0, Y.jsx)(d_, {
					title: /* @__PURE__ */ (0, Y.jsx)(RE, {
						icon: "heartbeat",
						title: "Liveness"
					}),
					actions: /* @__PURE__ */ (0, Y.jsx)(ux, {
						entryKey: "fleet_detail_liveness",
						served: s ? {
							...a,
							...zE(s)
						} : a
					}),
					children: /* @__PURE__ */ (0, Y.jsxs)("div", {
						className: "cortex-agent-detail__facts",
						children: [
							/* @__PURE__ */ (0, Y.jsx)(FE, {
								label: "Status",
								tone: Oh(r.status),
								statusIcon: Dh(r.status),
								children: d
							}),
							/* @__PURE__ */ (0, Y.jsx)(FE, {
								label: "Lifecycle",
								tone: Oh(r.lifecycle),
								utilityIcon: "sync",
								children: f
							}),
							/* @__PURE__ */ (0, Y.jsx)(FE, {
								label: "Runtime presence",
								tone: Oh(r.runtime_presence),
								utilityIcon: "heartbeat",
								children: p
							}),
							/* @__PURE__ */ (0, Y.jsx)(IE, {
								label: "Last seen",
								value: r.last_seen_display,
								kind: "frost",
								utilityIcon: "history"
							}),
							s ? /* @__PURE__ */ (0, Y.jsxs)(Y.Fragment, { children: [
								/* @__PURE__ */ (0, Y.jsx)(FE, {
									label: "Readiness",
									tone: s.ready ? "ok" : "warning",
									utilityIcon: "complete",
									children: s.ready ? "ready" : "not ready"
								}),
								/* @__PURE__ */ (0, Y.jsx)(IE, {
									label: "Readiness reason",
									value: s.reason,
									kind: "frost",
									utilityIcon: "evidence"
								}),
								/* @__PURE__ */ (0, Y.jsx)(IE, {
									label: "Reservation",
									value: s.reservation_id,
									kind: "violet",
									utilityIcon: "ownership"
								})
							] }) : /* @__PURE__ */ (0, Y.jsxs)(FE, {
								label: "Readiness",
								tone: "warning",
								utilityIcon: "noCapture",
								children: ["UNSERVED in capture: GET /api/synapse/agents?view=readiness&agent_id=", r.agent_id]
							})
						]
					})
				}) }),
				/* @__PURE__ */ (0, Y.jsx)(Sh, { children: /* @__PURE__ */ (0, Y.jsx)(d_, {
					title: /* @__PURE__ */ (0, Y.jsx)(RE, {
						icon: "task",
						title: "Current work"
					}),
					actions: /* @__PURE__ */ (0, Y.jsx)(ux, {
						entryKey: "fleet_detail_work",
						served: a
					}),
					children: /* @__PURE__ */ (0, Y.jsxs)("div", {
						className: "cortex-agent-detail__facts",
						children: [
							/* @__PURE__ */ (0, Y.jsx)(FE, {
								label: "Activity",
								tone: Eh(r.activity),
								statusIcon: Dh(r.activity),
								children: u
							}),
							/* @__PURE__ */ (0, Y.jsx)(FE, {
								label: "Activity group",
								tone: Eh(r.activity_group),
								utilityIcon: "queue",
								children: r.activity_group ?? "not reported"
							}),
							/* @__PURE__ */ (0, Y.jsx)(IE, {
								label: "Last activity tool",
								value: r.last_activity_tool,
								kind: "frost",
								utilityIcon: "skill"
							}),
							/* @__PURE__ */ (0, Y.jsx)(IE, {
								label: "Activity reason",
								value: r.activity_reason?.summary,
								kind: Eh(r.activity),
								utilityIcon: "evidence"
							}),
							/* @__PURE__ */ (0, Y.jsx)(IE, {
								label: "Activity task",
								value: r.activity_reason?.task_id == null ? null : `#${r.activity_reason.task_id}`,
								kind: "violet",
								utilityIcon: "task"
							}),
							/* @__PURE__ */ (0, Y.jsx)(IE, {
								label: "Held tasks",
								value: l,
								kind: "violet",
								utilityIcon: "ownership"
							})
						]
					})
				}) }),
				/* @__PURE__ */ (0, Y.jsx)(Sh, { children: /* @__PURE__ */ (0, Y.jsx)(d_, {
					title: /* @__PURE__ */ (0, Y.jsx)(RE, {
						icon: "docs",
						title: "Version"
					}),
					actions: /* @__PURE__ */ (0, Y.jsx)(ux, {
						entryKey: "fleet_detail_version",
						served: a
					}),
					children: /* @__PURE__ */ (0, Y.jsxs)("div", {
						className: "cortex-agent-detail__facts",
						children: [
							/* @__PURE__ */ (0, Y.jsx)(IE, {
								label: "Running version",
								value: r.running_version,
								kind: "violet",
								utilityIcon: "docs"
							}),
							/* @__PURE__ */ (0, Y.jsx)(IE, {
								label: "Seat key",
								value: r.seat_key,
								kind: "quiet",
								utilityIcon: "ownership"
							}),
							/* @__PURE__ */ (0, Y.jsx)(IE, {
								label: "Instance",
								value: r.instance_no,
								kind: "violet",
								utilityIcon: "agent"
							}),
							/* @__PURE__ */ (0, Y.jsx)(IE, {
								label: "Diverged count",
								value: r.diverged_count,
								kind: "violet",
								utilityIcon: "evidence"
							})
						]
					})
				}) })
			] }),
			/* @__PURE__ */ (0, Y.jsx)(d_, {
				title: /* @__PURE__ */ (0, Y.jsx)(RE, {
					icon: "tokens",
					title: "Observed work and tokens"
				}),
				actions: /* @__PURE__ */ (0, Y.jsxs)(Y.Fragment, { children: [/* @__PURE__ */ (0, Y.jsx)(j, {
					tone: o ? "frost" : "warning",
					utilityIcon: o ? "tokens" : "noCapture",
					children: o ? "captured post_api" : "UNSERVED for seat"
				}), /* @__PURE__ */ (0, Y.jsx)(ux, {
					entryKey: "fleet_detail_tokens",
					served: zE(o)
				})] }),
				children: o ? /* @__PURE__ */ (0, Y.jsxs)(Ch, { children: [
					/* @__PURE__ */ (0, Y.jsx)(Sh, { children: /* @__PURE__ */ (0, Y.jsx)(IE, {
						label: "Assigned total tokens",
						value: EE(o.assigned_total_tokens_observed_sum),
						kind: "frost",
						utilityIcon: "tokens"
					}) }),
					/* @__PURE__ */ (0, Y.jsx)(Sh, { children: /* @__PURE__ */ (0, Y.jsx)(IE, {
						label: "Assigned output tokens",
						value: EE(o.assigned_output_tokens_observed_sum),
						kind: "frost",
						utilityIcon: "tokens"
					}) }),
					/* @__PURE__ */ (0, Y.jsx)(Sh, { children: /* @__PURE__ */ (0, Y.jsx)(IE, {
						label: "Tasks worked",
						value: o.tasks_worked,
						kind: "violet",
						utilityIcon: "task"
					}) }),
					/* @__PURE__ */ (0, Y.jsx)(Sh, { children: /* @__PURE__ */ (0, Y.jsx)(IE, {
						label: "Tasks resolved",
						value: o.tasks_resolved,
						kind: "violet",
						utilityIcon: "complete"
					}) }),
					/* @__PURE__ */ (0, Y.jsx)(Sh, { children: /* @__PURE__ */ (0, Y.jsx)(IE, {
						label: "Tasks reviewed",
						value: o.tasks_reviewed,
						kind: "violet",
						utilityIcon: "reviewer"
					}) }),
					/* @__PURE__ */ (0, Y.jsx)(Sh, { children: /* @__PURE__ */ (0, Y.jsx)(IE, {
						label: "Rework submissions",
						value: o.rework_submissions,
						kind: "violet",
						utilityIcon: "reviewAttempts"
					}) }),
					/* @__PURE__ */ (0, Y.jsx)(Sh, { children: /* @__PURE__ */ (0, Y.jsx)(IE, {
						label: "Work submissions",
						value: o.work_submissions,
						kind: "violet",
						utilityIcon: "evidence"
					}) }),
					/* @__PURE__ */ (0, Y.jsx)(Sh, { children: /* @__PURE__ */ (0, Y.jsx)(IE, {
						label: "Active work seconds",
						value: EE(o.active_work_seconds ?? null),
						kind: "violet",
						utilityIcon: "history"
					}) })
				] }) : /* @__PURE__ */ (0, Y.jsxs)(AE, { children: [
					"UNSERVED in capture: GET /api/synapse/agents?view=tokens&agent_id=",
					r.agent_id,
					" (config/data/post_api/agents.json)"
				] })
			}),
			/* @__PURE__ */ (0, Y.jsxs)(Ch, { children: [/* @__PURE__ */ (0, Y.jsx)(Sh, { children: /* @__PURE__ */ (0, Y.jsx)(d_, {
				title: /* @__PURE__ */ (0, Y.jsx)(RE, {
					icon: "task",
					title: "Owned tasks"
				}),
				actions: /* @__PURE__ */ (0, Y.jsxs)(Y.Fragment, { children: [c && /* @__PURE__ */ (0, Y.jsxs)(j, {
					tone: "violet",
					utilityIcon: "task",
					children: [
						c.returned,
						" of ",
						c.total,
						" · ",
						c.complete ? "complete" : "partial"
					]
				}), /* @__PURE__ */ (0, Y.jsx)(ux, {
					entryKey: "fleet_detail_tasks",
					served: c ? {
						returned: c.returned,
						total: c.total,
						complete: c.complete
					} : null
				})] }),
				children: c ? /* @__PURE__ */ (0, Y.jsxs)("div", {
					className: "cortex-agent-detail__list",
					children: [c.items.map((e) => /* @__PURE__ */ (0, Y.jsxs)(dw, {
						className: "cortex-row cortex-row--button cortex-agent-detail__task-row",
						"data-plain": "",
						onClick: () => n(e),
						children: [
							/* @__PURE__ */ (0, Y.jsxs)(j, {
								tone: "violet",
								utilityIcon: "task",
								children: ["#", e.task_id]
							}),
							/* @__PURE__ */ (0, Y.jsx)("span", {
								className: "cortex-agent-detail__task-title",
								children: e.title
							}),
							/* @__PURE__ */ (0, Y.jsx)(j, {
								tone: Oh(e.status),
								statusIcon: Dh(e.status),
								children: e.status
							})
						]
					}, e.task_id)), c.returned === 0 && /* @__PURE__ */ (0, Y.jsxs)(j, {
						tone: "quiet",
						utilityIcon: "task",
						children: [
							"0 tasks returned (",
							c.complete ? "complete" : "partial",
							")"
						]
					})]
				}) : /* @__PURE__ */ (0, Y.jsxs)(AE, { children: [
					"UNSERVED in capture: GET /api/synapse/tasks?view=list&project_path=",
					r.project_path ?? "not reported",
					"&owner_id=",
					r.agent_id,
					" (config/data/post_api/tasks.json)"
				] })
			}) }), /* @__PURE__ */ (0, Y.jsx)(Sh, { children: /* @__PURE__ */ (0, Y.jsx)(d_, {
				title: /* @__PURE__ */ (0, Y.jsx)(RE, {
					icon: "thread",
					title: "Recent thread activity"
				}),
				actions: /* @__PURE__ */ (0, Y.jsx)(ux, { entryKey: "fleet_detail_thread" }),
				children: /* @__PURE__ */ (0, Y.jsxs)(AE, { children: [
					"UNSERVED: no grouped read serves both directions of this seat's thread activity. GET /api/synapse/thread?view=messages&sender_id=",
					r.agent_id,
					" returns authored posts only and is not captured (config/data/post_api/messages.json)."
				] })
			}) })] })
		]
	});
}
var Y, HE = o((() => {
	Am(), M(), m_(), Th(), Rt(), TE(), xt(), OE(), zh(), hx(), PE(), Rx(), c_(), pw(), Y = A();
})), UE = o((() => {}));
// ../../../foundation/frontend/src/core/components/SelectionList.tsx
function WE({ label: e, items: t, onRemove: n }) {
	return /* @__PURE__ */ (0, GE.jsx)("ul", {
		className: "cortex-selection-list",
		"aria-label": e,
		children: t.map((e) => /* @__PURE__ */ (0, GE.jsxs)("li", {
			className: "cortex-selection-list__row",
			style: e.accent ? { "--selection-ink": e.accent } : void 0,
			children: [
				e.mark !== void 0 && /* @__PURE__ */ (0, GE.jsx)("span", {
					className: "cortex-selection-list__mark",
					children: e.mark
				}),
				/* @__PURE__ */ (0, GE.jsxs)("span", {
					className: "cortex-selection-list__body",
					children: [/* @__PURE__ */ (0, GE.jsx)("span", {
						className: "cortex-selection-list__name",
						children: e.name
					}), e.detail !== void 0 && e.detail !== "" && /* @__PURE__ */ (0, GE.jsx)("span", {
						className: "cortex-selection-list__detail",
						children: e.detail
					})]
				}),
				e.note !== void 0 && e.note !== "" && /* @__PURE__ */ (0, GE.jsx)(j, {
					tone: e.noteTone ?? "quiet",
					className: "cortex-selection-list__note",
					children: e.note
				}),
				n && /* @__PURE__ */ (0, GE.jsx)(mS, {
					text: `Remove ${e.name}`,
					children: /* @__PURE__ */ (0, GE.jsx)(U, {
						compact: !0,
						iconOnly: !0,
						variant: "quiet",
						"aria-label": `Remove ${e.name}`,
						onClick: () => n(e.id),
						children: /* @__PURE__ */ (0, GE.jsx)(oh, { "aria-hidden": "true" })
					})
				})
			]
		}, e.id))
	});
}
var GE, KE = o((() => {
	ch(), Am(), M(), _S(), UE(), GE = A();
}));
// src/boards/FleetCommandDialog.tsx
function qE(e) {
	let t = e.relief;
	return t ? t.eligible ? t.task_ids.length ? {
		note: `Holds ${t.task_ids.map((e) => "#" + e).join(", ")}`,
		noteTone: "warning"
	} : {
		note: t.holds_work ? "Holds work" : "Holds no work",
		noteTone: t.holds_work ? "warning" : "ok"
	} : {
		note: t.refused_reason ?? "Cannot be relieved",
		noteTone: "critical"
	} : {
		note: "Relief not reported",
		noteTone: "quiet"
	};
}
function JE({ action: e, agents: t, options: n, onRemove: r, onClose: i, onEscapeDismiss: a }) {
	let [o, s] = (0, YE.useState)(null), [c, l] = (0, YE.useState)(""), [u, d] = (0, YE.useState)(!1), [f, p] = (0, YE.useState)(!1), m = e.id === "skill" || e.id === "command" || e.id === "mcp" ? n?.[e.id] : void 0, h = m?.items.find((e) => e.option_name === o) ?? null, g = n?.activity_reason?.code === "showcase_sample" && m !== void 0, _ = t.length, v = _ === 1 ? t[0].display_name ?? t[0].agent_id : `${_} agents`, y = t.map((t) => {
		let n = Ot(t.model_provider);
		return {
			id: t.agent_id,
			name: t.display_name ?? t.agent_id,
			mark: n ? /* @__PURE__ */ (0, XE.jsx)(At, {
				provider: n,
				size: 24
			}) : void 0,
			accent: kt(t.model_provider) ?? void 0,
			detail: t.role ?? "not reported",
			...e.id === "relieve" ? qE(t) : { note: t.activity ?? void 0 }
		};
	}), b = m !== void 0, x = _ > 0 && (b ? h !== null : c.trim() !== ""), S = e.id === "relieve" ? u ? `Confirm relieve ${v}` : `Relieve ${v}` : e.id === "whisper" ? `Whisper to ${v}` : h ? `Send ${h.option_name} to ${v}` : `Send to ${v}`;
	function C() {
		x && (e.id === "relieve" && !u ? d(!0) : p(!0));
	}
	return /* @__PURE__ */ (0, XE.jsxs)(xS, {
		open: !0,
		layout: "custom",
		contentInOverlay: !0,
		wrapFromPanel: !0,
		title: e.label,
		className: "cortex-task-action__dialog cortex-fleet-command",
		overlayClassName: "cortex-task-action__overlay",
		onClose: i,
		onEscapeDismiss: a,
		children: [/* @__PURE__ */ (0, XE.jsx)(bS, {
			title: e.label,
			eyebrow: `Agent command · ${_} selected`,
			onClose: i,
			notice: g ? /* @__PURE__ */ (0, XE.jsx)(j, {
				tone: "warning",
				children: "Sample options"
			}) : void 0
		}), f ? /* @__PURE__ */ (0, XE.jsxs)(XE.Fragment, { children: [/* @__PURE__ */ (0, XE.jsxs)("p", {
			className: "cortex-fleet-command__result",
			role: "status",
			children: [
				e.label,
				" prepared for ",
				v,
				h ? `: ${h.option_name}` : "",
				". This is the showcase, so no command was sent."
			]
		}), /* @__PURE__ */ (0, XE.jsx)("div", {
			className: "cortex-task-action__buttons",
			children: /* @__PURE__ */ (0, XE.jsx)(U, {
				variant: "primary",
				size: "small",
				onClick: i,
				children: "Close"
			})
		})] }) : /* @__PURE__ */ (0, XE.jsxs)(XE.Fragment, { children: [
			/* @__PURE__ */ (0, XE.jsxs)("section", {
				className: "cortex-fleet-command__section",
				"aria-label": "Sends to",
				children: [/* @__PURE__ */ (0, XE.jsx)("span", {
					className: "cortex-field-label",
					children: "Sends to"
				}), _ ? /* @__PURE__ */ (0, XE.jsx)(WE, {
					label: `${e.label} goes to`,
					items: y,
					onRemove: r
				}) : /* @__PURE__ */ (0, XE.jsx)(_x, {
					status: "empty",
					detail: "Select agents on the board to send this command."
				})]
			}),
			b && /* @__PURE__ */ (0, XE.jsxs)("section", {
				className: "cortex-fleet-command__section",
				"aria-label": QE[e.id],
				children: [
					/* @__PURE__ */ (0, XE.jsx)("span", {
						className: "cortex-field-label",
						children: QE[e.id]
					}),
					m.items.length === 0 ? /* @__PURE__ */ (0, XE.jsx)(_x, {
						status: "empty",
						detail: `The ${ZE[e.id]} returned no options.`
					}) : /* @__PURE__ */ (0, XE.jsx)(kC, {
						label: QE[e.id] ?? e.label,
						className: "cortex-fleet-command__options",
						children: m.items.map((e) => /* @__PURE__ */ (0, XE.jsx)(AC, {
							label: e.option_name,
							detail: e.option_detail ?? void 0,
							description: e.option_description || void 0,
							tooltip: e.option_description || void 0,
							selected: o === e.option_name,
							onClick: () => s(e.option_name)
						}, e.option_name))
					}),
					h?.takes_argument && /* @__PURE__ */ (0, XE.jsxs)("label", {
						className: "cortex-task-action__field",
						children: [/* @__PURE__ */ (0, XE.jsx)("span", {
							className: "cortex-field-label",
							children: "Argument (optional)"
						}), /* @__PURE__ */ (0, XE.jsx)(uh, {
							value: c,
							onChange: (e) => l(e.target.value)
						})]
					})
				]
			}),
			!b && (e.id === "skill" || e.id === "command" || e.id === "mcp") && /* @__PURE__ */ (0, XE.jsx)(_x, {
				status: "unavailable",
				detail: `No ${ZE[e.id]} is supplied.`
			}),
			(e.id === "whisper" || e.id === "relieve") && /* @__PURE__ */ (0, XE.jsxs)("label", {
				className: "cortex-task-action__field",
				children: [/* @__PURE__ */ (0, XE.jsx)("span", {
					className: "cortex-field-label",
					children: e.id === "relieve" ? "Reason" : "Message"
				}), /* @__PURE__ */ (0, XE.jsx)(dh, {
					rows: 3,
					value: c,
					"aria-required": "true",
					onChange: (e) => {
						l(e.target.value), d(!1);
					}
				})]
			}),
			u && /* @__PURE__ */ (0, XE.jsxs)("p", {
				className: "cortex-task-action__note",
				role: "status",
				"data-tone": "critical",
				children: [
					"Press again to relieve ",
					v,
					"."
				]
			}),
			/* @__PURE__ */ (0, XE.jsxs)("div", {
				className: "cortex-task-action__buttons",
				children: [/* @__PURE__ */ (0, XE.jsx)(U, {
					variant: "quiet",
					size: "small",
					onClick: i,
					children: "Cancel"
				}), /* @__PURE__ */ (0, XE.jsx)(U, {
					variant: e.id === "relieve" ? "consequential" : "primary",
					size: "small",
					disabled: !x,
					onClick: C,
					children: S
				})]
			})
		] })]
	});
}
var YE, XE, ZE, QE, $E = o((() => {
	YE = /* @__PURE__ */ u(m(), 1), Am(), MC(), yx(), wS(), gh(), M(), KE(), Rt(), zh(), c_(), XE = A(), ZE = {
		skill: "skill list",
		command: "slash command list",
		mcp: "MCP server list"
	}, QE = {
		skill: "Choose a skill",
		command: "Choose a slash command",
		mcp: "Choose an MCP server to reload"
	};
}));
// src/data/commandOptions.ts
function eD() {
	return ot("agents", "command-options");
}
var tD = o((() => {
	xt();
}));
// ../../../foundation/frontend/src/core/format/age.ts
function nD(e) {
	if (e == null || Number.isNaN(Number(e))) return wt;
	let t = Math.max(0, Math.floor(Number(e)));
	if (t < 60) return `${t}s ago`;
	let n = Math.floor(t / 60);
	if (n < 60) return `${n}m ago`;
	let r = Math.floor(n / 60);
	if (r < 24) return n % 60 ? `${r}h ${n % 60}m ago` : `${r}h ago`;
	let i = Math.floor(r / 24);
	return r % 24 ? `${i}d ${r % 24}h ago` : `${i}d ago`;
}
var rD = o((() => {
	Tt();
})), iD = o((() => {}));
// ../../../foundation/frontend/src/core/components/SnapshotStamp.tsx
function aD({ capturedAt: e, ageSeconds: t = null }) {
	return e ? /* @__PURE__ */ (0, oD.jsxs)("span", {
		className: "cortex-snapshot-stamp",
		title: "When this snapshot was read. Raw columns: captured_at_local, captured_age_seconds",
		children: [
			"captured ",
			e,
			t != null && /* @__PURE__ */ (0, oD.jsxs)(oD.Fragment, { children: [" · ", nD(t)] })
		]
	}) : /* @__PURE__ */ (0, oD.jsx)("span", {
		className: "cortex-snapshot-stamp",
		"data-state": "missing",
		children: "capture time not reported"
	});
}
var oD, sD = o((() => {
	rD(), iD(), oD = A();
}));
// src/boards/FleetBoard.tsx
function cD(e) {
	return [
		e.activity ?? "not reported",
		e.activity_reason?.summary,
		`last seen ${e.last_seen_display ?? "not reported"}`
	].filter(Boolean).join(" · ");
}
function lD({ roster: e, rosterViews: t, scope: n, initialAgent: r = null, onClearScope: i, onOpenTask: a, onClose: o }) {
	let [s, c] = (0, uD.useState)(r), [l, u] = (0, uD.useState)(n?.activity ?? "all"), [d, f] = (0, uD.useState)(!1), p = t[DT(l, n?.project_path ?? null)], m = l === "all" && n === null ? e : null, h = m ? [{
		project_path: "",
		display_name: "Online at capture",
		items: m.items
	}] : p?.groups ?? [], g = m ?? p, [_, v] = (0, uD.useState)(() => /* @__PURE__ */ new Map()), [y, b] = (0, uD.useState)(null), x = h.flatMap((e) => e.items), S = x.length > 0 && x.every((e) => _.has(e.agent_id));
	function C() {
		v(S ? /* @__PURE__ */ new Map() : new Map(x.map((e) => [e.agent_id, e])));
	}
	function w(e) {
		v((t) => {
			let n = new Map(t);
			return n.has(e.agent_id) ? n.delete(e.agent_id) : n.set(e.agent_id, e), n;
		});
	}
	function T(e) {
		v((t) => {
			let n = new Map(t);
			return n.delete(e), n;
		});
	}
	return s ? /* @__PURE__ */ (0, dD.jsx)(VE, {
		agent_id: s.agent_id,
		onBack: () => c(null),
		onOpenTask: a
	}) : /* @__PURE__ */ (0, dD.jsxs)(dD.Fragment, { children: [
		/* @__PURE__ */ (0, dD.jsx)(yE, {
			filter: l,
			onFilter: u,
			motionPaused: d,
			onToggleMotion: () => f((e) => !e),
			allSelected: S,
			onToggleSelectAll: C,
			scopeLabel: n ? mt(n.project_path) : null,
			onClearScope: i
		}),
		/* @__PURE__ */ (0, dD.jsxs)("span", {
			className: "cortex-watch-overview__scope",
			role: "status",
			children: [/* @__PURE__ */ (0, dD.jsx)("span", { className: "cortex-watch-overview__scope-mark" }), mt(n?.project_path ?? null)]
		}),
		/* @__PURE__ */ (0, dD.jsxs)("div", {
			className: "cortex-fleet",
			"data-motion": d ? "paused" : "running",
			children: [g && /* @__PURE__ */ (0, dD.jsxs)("span", {
				className: "cortex-overview__subtitle",
				role: "status",
				children: [
					g.available === void 0 ? `${g.returned ?? 0} agents returned` : `${g.returned ?? 0} of ${g.available} agents returned`,
					g.complete ? "" : g.available === void 0 ? ", the total is not verified" : ", more available",
					" · ",
					/* @__PURE__ */ (0, dD.jsx)(aD, {
						capturedAt: g.captured_at_local,
						ageSeconds: g.captured_age_seconds
					})
				]
			}), h.map((e) => /* @__PURE__ */ (0, dD.jsxs)("section", {
				className: "cortex-overview__group",
				"aria-label": e.display_name ?? e.project_path,
				children: [/* @__PURE__ */ (0, dD.jsxs)("div", {
					className: "cortex-overview__group-head",
					children: [
						/* @__PURE__ */ (0, dD.jsx)(Fx, { project: e.display_name }),
						/* @__PURE__ */ (0, dD.jsx)("span", {
							className: "cortex-overview__group-name",
							children: e.display_name ?? e.project_path
						}),
						/* @__PURE__ */ (0, dD.jsx)("span", { className: "cortex-overview__rule" })
					]
				}), /* @__PURE__ */ (0, dD.jsx)(Ch, { children: e.items.map((e) => /* @__PURE__ */ (0, dD.jsx)(Sh, {
					size: "normal",
					children: /* @__PURE__ */ (0, dD.jsx)(hE, {
						name: e,
						provider: e.model_provider,
						role: e.role,
						activity: e.activity,
						status: Dh(e.activity) ?? Dh(e.status),
						statusTip: cD(e),
						quiet: e.quiet_display ? {
							display: e.quiet_display,
							state: zw(e.quiet_value_state)
						} : null,
						task: e.activity_reason?.task_id == null ? null : {
							id: e.activity_reason.task_id,
							status: e.task_status ?? null,
							reviews: e.task_review_attempts ?? null
						},
						terminal: e.terminal_movement_state ? {
							label: e.terminal_movement_label ?? null,
							age: e.terminal_movement_age_display ?? null,
							state: zw(e.terminal_movement_value_state),
							samples: e.terminal_frame_samples ?? null,
							samplesLabel: "Terminal frame changes over the last two minutes, one bar per 15-second sample",
							tip: `Terminal: whether the tmux frame changed, from the terminal watcher's terminal_movement_state. ${e.terminal_movement_label ?? ""} ${e.terminal_movement_age_display ?? ""}`.trim()
						} : null,
						tools: e.tool_activity_state ? {
							label: e.tool_activity_label ?? null,
							age: e.tool_activity_age_display ?? null,
							state: zw(e.tool_activity_value_state),
							samples: e.tool_call_samples ?? null,
							samplesLabel: "Tool calls over the last two minutes, one bar per 15-second sample",
							tip: `Tools: whether the seat made a tool call, from tool_activity_state.${e.tool_last_name ? ` Last tool ${e.tool_last_name}.` : ""}`
						} : null,
						tokensRate: e.tokens_per_minute_display ?? null,
						tokensTotal: e.tokens_total_display ?? null,
						context: {
							percent: e.context_used_percent ?? null,
							display: e.context_used_percent_display ?? null,
							state: zw(e.context_used_percent_value_state)
						},
						contextHelp: "Context: the share of this seat's context window in use, from the context view's percent_used, coloured by its served band. The rate beside it is tokens per minute.",
						unmonitored: e.seat_kind === "marauder" || e.terminal_watched === !1 ? {
							label: "Not monitored",
							tip: "Desktop or VS Code seat. The terminal watcher's served inventory does not list it, so Synapse does not watch its terminal, tool calls or context window, and the card shows identity only."
						} : null,
						selected: _.has(e.agent_id),
						onToggle: () => w(e),
						onOpen: () => c(e)
					})
				}, e.agent_id)) })]
			}, e.project_path || e.display_name))]
		}),
		!m && p === void 0 && /* @__PURE__ */ (0, dD.jsx)("p", {
			className: "cortex-overview__empty",
			children: "No roster response is supplied for this selection."
		}),
		!m && p !== void 0 && h.length === 0 && /* @__PURE__ */ (0, dD.jsxs)("p", {
			className: "cortex-overview__empty",
			children: [
				"The roster response for this selection returned no agents",
				p.complete ? "" : ", and does not verify that there are none",
				"."
			]
		}),
		m && m.items.length === 0 && /* @__PURE__ */ (0, dD.jsxs)("p", {
			className: "cortex-overview__empty",
			children: [
				"The roster response returned no agents",
				m.complete ? "" : ", and does not verify that there are none",
				"."
			]
		}),
		/* @__PURE__ */ (0, dD.jsxs)("div", {
			className: "cortex-agent-actions",
			"aria-label": "Agent controls",
			children: [/* @__PURE__ */ (0, dD.jsx)("span", { children: _.size ? `${_.size} selected for commands` : "Select agents to open commands" }), _.size > 0 && /* @__PURE__ */ (0, dD.jsxs)(dD.Fragment, { children: [fD.map((e) => /* @__PURE__ */ (0, dD.jsx)(U, {
				variant: "secondary",
				size: "small",
				onClick: () => b(e),
				children: e.label
			}, e.id)), /* @__PURE__ */ (0, dD.jsx)(U, {
				variant: "quiet",
				size: "small",
				onClick: () => v(/* @__PURE__ */ new Map()),
				children: "Clear selection"
			})] })]
		}),
		y && /* @__PURE__ */ (0, dD.jsx)(JE, {
			action: y,
			agents: [..._.values()],
			options: pD,
			onRemove: T,
			onClose: () => b(null),
			onEscapeDismiss: o
		}, y.id)
	] });
}
var uD, dD, fD, pD, mD = o((() => {
	uD = /* @__PURE__ */ u(m(), 1), Rx(), gE(), Am(), Th(), SE(), HE(), $E(), tD(), i_(), jT(), zh(), sD(), Ww(), xt(), dD = A(), fD = r_.strings.fleet.actions, pD = eD();
}));
// src/data/activeProjects.ts
function hD() {
	let e = ft();
	if (e.length === 0 && ct("projects", "list").length === 0) return null;
	let t = OT();
	return e.filter((e) => t[e.project_path] !== void 0).map((e) => ({
		project_path: e.project_path,
		display_name: e.display_name,
		active_agents: e.active_agents ?? null,
		project_color: Px(e.display_name ?? e.project_path),
		group_counts: t[e.project_path]?.group_counts ?? [],
		agents: t[e.project_path]?.items ?? []
	}));
}
var gD = o((() => {
	Rx(), xt(), jT();
}));
// src/format/duration.ts
function _D(e) {
	if (e === null) return null;
	if (typeof e == "number") return `${e} s`;
	let t = /^P(?:(\d+(?:\.\d+)?)D)?(?:T(?:(\d+(?:\.\d+)?)H)?(?:(\d+(?:\.\d+)?)M)?(?:(\d+(?:\.\d+)?)S)?)?$/.exec(e);
	return !t || !t.slice(1).some(Boolean) ? e : [
		t[1] && `${t[1]}d`,
		t[2] && `${t[2]}h`,
		t[3] && `${t[3]}m`,
		t[4] && `${t[4]}s`
	].filter(Boolean).join(" ");
}
var vD = o((() => {})), yD, bD, xD = o((() => {
	yD = [
		{
			label: "tasks resolved, measured",
			help: "perf_card_resolved",
			utility: "complete",
			field: "tasks_resolved"
		},
		{
			label: "output tokens per resolved task",
			help: "perf_card_output",
			utility: "tokens",
			field: "output_tokens_per_resolved_task"
		},
		{
			label: "output with no task",
			help: "perf_card_no_task",
			utility: "noCapture",
			field: "no_task_output_pct",
			band: "no_task_band",
			percent: !0
		},
		{
			label: "coding specialists ranked",
			help: "perf_card_agents",
			utility: "builder",
			field: "agents_on_board"
		},
		{
			label: "segments still measuring",
			help: "perf_card_waiting",
			utility: "queue",
			field: "segments_waiting"
		}
	], bD = [
		{
			label: "agent",
			help: "perf_col_agent",
			utility: "agent"
		},
		{
			label: "output tokens per resolved task",
			help: "perf_col_output",
			utility: "tokens"
		},
		{
			label: "resolved",
			help: "perf_col_resolved",
			utility: "complete"
		},
		{
			label: "first-review pass",
			help: "perf_col_first_pass",
			utility: "reviewer"
		},
		{
			label: "median time held",
			help: "perf_col_held",
			utility: "history"
		},
		{
			label: "no-task output",
			help: "perf_col_no_task",
			utility: "noCapture"
		},
		{
			label: "rework",
			help: "perf_col_rework",
			status: "rework"
		}
	];
}));
// src/boards/PerformanceBoard.tsx
function SD({ column: e, value: t, tone: n = "quiet" }) {
	return /* @__PURE__ */ (0, X.jsx)(j, {
		tone: t === null ? "quiet" : n,
		role: "cell",
		dataLabel: e.label,
		children: t ?? "not reported"
	});
}
function CD(e, t) {
	return e === null || t === null ? null : `${e} of ${t}`;
}
function wD({ card: e, summary: t }) {
	let n = t?.[e.field] ?? null, r = e.band ? t?.[e.band] ?? null : null, i = n === null ? null : e.percent ? `${n}%` : typeof n == "number" ? EE(n) : n;
	return /* @__PURE__ */ (0, X.jsxs)("article", {
		className: "status-card status-card--idle",
		children: [/* @__PURE__ */ (0, X.jsxs)("div", {
			className: "status-card__head",
			children: [/* @__PURE__ */ (0, X.jsxs)("span", {
				className: "cortex-perf__name",
				children: [/* @__PURE__ */ (0, X.jsx)(Mt, {
					name: e.utility,
					size: 16
				}), /* @__PURE__ */ (0, X.jsx)("span", { children: e.label })]
			}), /* @__PURE__ */ (0, X.jsx)(ux, {
				entryKey: e.help,
				served: t === null ? void 0 : {
					[e.field]: n,
					...e.band ? { [e.band]: r } : {}
				}
			})]
		}), t === null ? /* @__PURE__ */ (0, X.jsx)(AE, { children: "not served" }) : /* @__PURE__ */ (0, X.jsx)(j, {
			tone: i === null ? "quiet" : e.band ? jh(typeof r == "string" ? r : null) : "violet",
			children: i ?? "not reported"
		})]
	});
}
function TD({ column: e }) {
	return /* @__PURE__ */ (0, X.jsxs)("span", {
		role: "columnheader",
		className: "cortex-perf__name",
		children: [
			e.status ? /* @__PURE__ */ (0, X.jsx)(jt, { status: e.status }) : /* @__PURE__ */ (0, X.jsx)(Mt, {
				name: e.utility ?? "agent",
				size: 16
			}),
			/* @__PURE__ */ (0, X.jsx)("span", { children: e.label }),
			/* @__PURE__ */ (0, X.jsx)(ux, { entryKey: e.help })
		]
	});
}
function ED({ row: e }) {
	return /* @__PURE__ */ (0, X.jsx)("article", {
		className: "cortex-row cortex-metric-list__row cortex-perf__row",
		role: "row",
		"data-plain": "",
		children: /* @__PURE__ */ (0, X.jsx)("div", {
			className: "cortex-metric-list__jamb",
			children: /* @__PURE__ */ (0, X.jsxs)("div", {
				className: "cortex-metric-list__face cortex-metric-list__values",
				style: OD,
				children: [
					/* @__PURE__ */ (0, X.jsx)(j, {
						tone: "quiet",
						className: "cortex-popout__nowrap",
						role: "cell",
						dataLabel: kD.label,
						children: /* @__PURE__ */ (0, X.jsx)(o_, {
							provider: e.model_provider,
							children: e.agent_persona ?? "not reported"
						})
					}),
					/* @__PURE__ */ (0, X.jsxs)(j, {
						tone: e.output_tokens_per_resolved_task === null ? "quiet" : "frost",
						className: "cortex-perf__meter-cell",
						role: "cell",
						dataLabel: AD.label,
						children: [e.output_per_task_pct_of_max !== null && /* @__PURE__ */ (0, X.jsx)(lE, {
							percent: e.output_per_task_pct_of_max,
							label: "Output tokens per resolved task"
						}), /* @__PURE__ */ (0, X.jsx)("span", {
							className: "cortex-popout__score-value",
							children: EE(e.output_tokens_per_resolved_task) ?? "not reported"
						})]
					}),
					/* @__PURE__ */ (0, X.jsx)(SD, {
						column: jD,
						value: CD(e.tasks_resolved, e.tasks_measured),
						tone: "violet"
					}),
					/* @__PURE__ */ (0, X.jsx)(SD, {
						column: MD,
						value: e.first_pass_pct === null ? null : CD(`${e.first_pass_pct}%`, e.tasks_reviewed),
						tone: jh(e.first_pass_band)
					}),
					/* @__PURE__ */ (0, X.jsx)(SD, {
						column: ND,
						value: _D(e.median_held_time_resolved)
					}),
					/* @__PURE__ */ (0, X.jsx)(SD, {
						column: PD,
						value: e.no_task_output_pct === null ? null : `${e.no_task_output_pct}%`,
						tone: jh(e.no_task_band)
					}),
					/* @__PURE__ */ (0, X.jsx)(SD, {
						column: FD,
						value: e.rework_submissions,
						tone: "violet"
					})
				]
			})
		})
	});
}
function DD() {
	let e = ut("agents", "scoreboard"), t = ut("agents", "scoreboard-summary")?.items?.[0] ?? null, n = {
		returned: e?.returned ?? null,
		available: e?.available ?? null,
		complete: e?.complete ?? null
	};
	return /* @__PURE__ */ (0, X.jsxs)("div", {
		className: "cortex-metric-list",
		children: [
			/* @__PURE__ */ (0, X.jsx)("section", {
				className: "status-card-grid cortex-popout__fixed",
				"aria-label": "Fleet summary",
				children: yD.map((e) => /* @__PURE__ */ (0, X.jsx)(wD, {
					card: e,
					summary: t
				}, e.label))
			}),
			t === null && /* @__PURE__ */ (0, X.jsx)(AE, { children: "UNSERVED in capture: no GET /api/synapse/agents?view=scoreboard-summary response (config/data/post_api/agents.json)" }),
			/* @__PURE__ */ (0, X.jsxs)("div", {
				className: "cortex-popout__section-head",
				children: [
					/* @__PURE__ */ (0, X.jsxs)("span", {
						className: "cortex-perf__name",
						children: [/* @__PURE__ */ (0, X.jsx)(Mt, {
							name: "builder",
							size: 16
						}), /* @__PURE__ */ (0, X.jsx)("h3", {
							className: "cortex-popout__section-title",
							children: "Leaderboard"
						})]
					}),
					e && /* @__PURE__ */ (0, X.jsxs)(j, {
						tone: "violet",
						children: [
							e.returned,
							" of ",
							e.available,
							" · ",
							e.complete ? "complete" : "partial"
						]
					}),
					/* @__PURE__ */ (0, X.jsx)(ux, {
						entryKey: "perf_leaderboard",
						served: n
					})
				]
			}),
			e ? /* @__PURE__ */ (0, X.jsxs)("div", {
				className: "cortex-perf__table",
				role: "table",
				"aria-label": "Leaderboard",
				children: [
					/* @__PURE__ */ (0, X.jsx)("div", {
						className: "cortex-metric-list__columns",
						role: "row",
						style: OD,
						children: bD.map(ID)
					}),
					e.items.map(LD),
					e.returned === 0 && /* @__PURE__ */ (0, X.jsx)(j, {
						tone: "quiet",
						children: "0 rows returned"
					})
				]
			}) : /* @__PURE__ */ (0, X.jsx)(AE, { children: "UNSERVED in capture: no GET /api/synapse/agents?view=scoreboard response (config/data/post_api/agents.json)" })
		]
	});
}
var X, OD, kD, AD, jD, MD, ND, PD, FD, ID, LD, RD = o((() => {
	M(), Rt(), dE(), xt(), OE(), vD(), zh(), hx(), xD(), PE(), c_(), X = A(), OD = { "--cortex-metric-list-columns": "minmax(12rem, 1.8fr) minmax(11rem, 1.8fr) repeat(5, minmax(0, 1fr))" }, [kD, AD, jD, MD, ND, PD, FD] = bD, ID = (e) => /* @__PURE__ */ (0, X.jsx)(TD, { column: e }, e.label), LD = (e) => /* @__PURE__ */ (0, X.jsx)(ED, { row: e }, `${e.agent_persona}:${e.model_provider}`);
}));
// src/boards/SystemBoard.tsx
function zD({ services: e }) {
	return /* @__PURE__ */ (0, BD.jsxs)("section", {
		"aria-label": "Services",
		className: "cortex-row-list",
		children: [
			/* @__PURE__ */ (0, BD.jsx)("div", {
				className: "cortex-popout__section-head",
				children: /* @__PURE__ */ (0, BD.jsx)("h2", {
					className: "cortex-popout__section-title",
					children: "Services"
				})
			}),
			/* @__PURE__ */ (0, BD.jsx)("div", {
				className: "cortex-row-bar",
				role: "toolbar",
				"aria-label": "Service actions",
				children: /* @__PURE__ */ (0, BD.jsx)("span", {
					className: "cortex-row-bar__line",
					children: "Service controls are unavailable in this local view."
				})
			}),
			e.map((e) => /* @__PURE__ */ (0, BD.jsx)("article", {
				className: "cortex-row cortex-data-board-row",
				"data-plain": "",
				children: /* @__PURE__ */ (0, BD.jsxs)("div", {
					className: "cortex-row__main",
					children: [/* @__PURE__ */ (0, BD.jsx)("div", {
						className: "cortex-row__head cortex-popout__row-head",
						children: /* @__PURE__ */ (0, BD.jsxs)("div", {
							className: "cortex-row__chips",
							children: [/* @__PURE__ */ (0, BD.jsxs)(j, { children: ["● ", e.status ?? "Not reported"] }), /* @__PURE__ */ (0, BD.jsx)("span", {
								className: "cortex-row__title cortex-popout__row-title",
								children: e.name
							})]
						})
					}), /* @__PURE__ */ (0, BD.jsxs)("div", {
						className: "cortex-popout__row-tags",
						children: [e.transport && /* @__PURE__ */ (0, BD.jsx)(j, {
							tone: "frost",
							children: e.transport
						}), e.memory_mb != null && /* @__PURE__ */ (0, BD.jsxs)(j, {
							tone: "quiet",
							children: [e.memory_mb, " MB"]
						})]
					})]
				})
			}, e.id)),
			e.length === 0 && /* @__PURE__ */ (0, BD.jsx)("p", {
				className: "cortex-overview__empty",
				children: "No services available."
			})
		]
	});
}
var BD, VD = o((() => {
	M(), BD = A();
}));
// src/boards/ProjectLanes.tsx
function HD({ projects: e, rosterViews: t, messageViews: n, onOpen: r, onOpenAgent: i, onRespond: a }) {
	return /* @__PURE__ */ (0, UD.jsxs)("main", {
		className: "cortex-lanes",
		"aria-label": "Threads by project",
		children: [e.length === 0 && /* @__PURE__ */ (0, UD.jsx)("p", {
			className: "cortex-overview__empty",
			children: "Project lanes are not supplied by this capture."
		}), e.map((e) => {
			let o = t[DT("all", e.project_path)], s = n[h_("all", "newest", e.project_path, null)];
			return /* @__PURE__ */ (0, UD.jsxs)("section", {
				className: "cortex-lane",
				style: { "--lane-hue": e.project_color },
				children: [
					/* @__PURE__ */ (0, UD.jsxs)("header", {
						className: "cortex-lane__header",
						children: [/* @__PURE__ */ (0, UD.jsxs)("div", { children: [/* @__PURE__ */ (0, UD.jsx)("h2", {
							title: e.project_path,
							children: e.display_name
						}), /* @__PURE__ */ (0, UD.jsx)(U, {
							variant: "quiet",
							size: "small",
							onClick: () => r(e.project_path),
							children: "Open in stream"
						})] }), /* @__PURE__ */ (0, UD.jsxs)("span", { children: ["active agents: ", e.active_agents ?? "not reported"] })]
					}),
					/* @__PURE__ */ (0, UD.jsxs)("div", {
						className: "cortex-lane__agents",
						children: [o === void 0 && /* @__PURE__ */ (0, UD.jsx)("p", { children: "No roster response is supplied for this project." }), o?.groups.map((t) => t.items.map((t) => /* @__PURE__ */ (0, UD.jsxs)(dw, {
							className: "cortex-lane__agent",
							"aria-label": `Open ${t.display_name ?? t.agent_id}`,
							onClick: () => i(e.project_path, t),
							children: [/* @__PURE__ */ (0, UD.jsx)(o_, {
								provider: t.model_provider,
								children: t.display_name ?? t.agent_id
							}), /* @__PURE__ */ (0, UD.jsx)("span", { children: t.activity ?? "Not reported" })]
						}, t.agent_id)))]
					}),
					/* @__PURE__ */ (0, UD.jsxs)("div", {
						className: "cortex-lane__messages",
						children: [
							s === void 0 && /* @__PURE__ */ (0, UD.jsx)("p", { children: "No messages response is supplied for this project." }),
							s !== void 0 && !s.complete && /* @__PURE__ */ (0, UD.jsx)("p", { children: s.available === void 0 ? `${s.returned} messages shown, the total is not verified` : `${s.returned} of ${s.available} messages shown` }),
							s?.items.map((e) => /* @__PURE__ */ (0, UD.jsx)("article", {
								className: "cortex-row",
								"data-plain": "",
								children: /* @__PURE__ */ (0, UD.jsxs)("div", {
									className: "cortex-row__main",
									children: [
										/* @__PURE__ */ (0, UD.jsxs)("div", {
											className: "cortex-row__chips",
											children: [
												/* @__PURE__ */ (0, UD.jsx)(j, { children: e.sender_display_name ?? e.sender_id ?? "Not reported" }),
												/* @__PURE__ */ (0, UD.jsx)(j, { children: e.kind }),
												/* @__PURE__ */ (0, UD.jsx)("span", { children: e.created_at })
											]
										}),
										/* @__PURE__ */ (0, UD.jsx)("p", {
											className: "cortex-row__body",
											children: e.body
										}),
										/* @__PURE__ */ (0, UD.jsx)(U, {
											variant: "secondary",
											size: "small",
											"aria-label": `Respond to message ${e.message_id}`,
											onClick: (t) => a(e, t.currentTarget),
											children: "Respond"
										})
									]
								})
							}, e.message_id))
						]
					})
				]
			}, e.project_path);
		})]
	});
}
var UD, WD = o((() => {
	M(), Am(), c_(), y_(), jT(), pw(), UD = A();
}));
// src/threads/ThreadComposer.tsx
function GD({ projects: e, topics: t, openFleet: n, labels: r }) {
	let [i, a] = (0, KD.useState)("steering"), [o, s] = (0, KD.useState)(YD), [c, l] = (0, KD.useState)(""), [u, d] = (0, KD.useState)(""), [f, p] = (0, KD.useState)(""), m = (0, KD.useId)(), h = o === YD ? void 0 : t[Number(o)], g = (t) => e.find((e) => e.project_path === t)?.display_name ?? t, _ = [{
		value: YD,
		label: "new topic..."
	}, ...t.map((e, t) => ({
		value: String(t),
		label: `${g(e.project_path)} · ${e.topic}`
	}))];
	function v() {
		if (!u.trim()) return;
		let e = h?.topic ?? c.trim();
		d(""), l(""), p(e ? `Showcase: prepared for "${e}"${h ? ", linked to its threads" : " as a new topic"}; no message was sent.` : "Showcase: no message was sent.");
	}
	return /* @__PURE__ */ (0, qD.jsxs)("div", {
		className: "cortex-composer-panel",
		children: [
			/* @__PURE__ */ (0, qD.jsxs)("div", {
				className: "cortex-composer-panel__controls",
				children: [
					/* @__PURE__ */ (0, qD.jsx)("span", {
						className: "cortex-field-label",
						children: "to"
					}),
					/* @__PURE__ */ (0, qD.jsx)(j, {
						tone: "violet",
						children: r.audience
					}),
					/* @__PURE__ */ (0, qD.jsx)("span", {
						className: "cortex-field-label",
						children: "thread as"
					}),
					/* @__PURE__ */ (0, qD.jsx)(fh, {
						compact: !0,
						label: "Thread kind",
						options: JD,
						value: i,
						onValueChange: a
					}),
					/* @__PURE__ */ (0, qD.jsx)("span", {
						className: "cortex-field-label",
						children: "topic"
					}),
					/* @__PURE__ */ (0, qD.jsx)(fh, {
						compact: !0,
						label: "Thread topic",
						options: _,
						value: o,
						onValueChange: (e) => {
							s(e), p("");
						}
					}),
					!h && /* @__PURE__ */ (0, qD.jsx)(uh, {
						id: m + "-new-topic",
						compact: !0,
						value: c,
						onChange: (e) => l(e.target.value),
						placeholder: "name the new topic",
						"aria-label": "New topic"
					}),
					/* @__PURE__ */ (0, qD.jsx)("span", { className: "cortex-handoff__spacer" }),
					/* @__PURE__ */ (0, qD.jsx)(U, {
						variant: "quiet",
						size: "small",
						onClick: n,
						children: "Agent commands"
					})
				]
			}),
			/* @__PURE__ */ (0, qD.jsxs)("div", {
				className: "cortex-composer-panel__entry",
				children: [/* @__PURE__ */ (0, qD.jsx)(dh, {
					id: m + "-draft",
					compact: !0,
					rows: 2,
					"aria-label": r.ariaLabel,
					placeholder: r.placeholder,
					value: u,
					onChange: (e) => d(e.target.value)
				}), /* @__PURE__ */ (0, qD.jsx)(U, {
					variant: "primary",
					onClick: v,
					children: r.submit
				})]
			}),
			h && /* @__PURE__ */ (0, qD.jsxs)("div", {
				className: "cortex-composer-panel__link",
				children: [
					/* @__PURE__ */ (0, qD.jsx)("span", {
						className: "cortex-composer-panel__link-label",
						children: "links to"
					}),
					/* @__PURE__ */ (0, qD.jsx)("span", {
						className: "cortex-composer-panel__link-topic",
						children: h.topic
					}),
					/* @__PURE__ */ (0, qD.jsx)("span", { children: h.last_used_at })
				]
			}),
			f && /* @__PURE__ */ (0, qD.jsx)("span", {
				className: "cortex-composer-panel__note",
				role: "status",
				children: f
			})
		]
	});
}
var KD, qD, JD, YD, XD = o((() => {
	KD = /* @__PURE__ */ u(m(), 1), Am(), gh(), M(), qD = A(), JD = [
		{
			value: "steering",
			label: "steering"
		},
		{
			value: "proposal",
			label: "proposal"
		},
		{
			value: "decision",
			label: "decision"
		},
		{
			value: "critique",
			label: "critique"
		},
		{
			value: "question",
			label: "question"
		}
	], YD = "__new__";
}));
// src/popouts/AdvisorView.tsx
function ZD() {
	let e = ct("advisor", "conversation").flatMap((e) => e.project_path === null ? [] : [e.project_path]), t = e.filter((e) => e.endsWith("/myelindrite"));
	return [...t, ...e.filter((e) => !t.includes(e))];
}
function QD(e) {
	let t = e.summary ?? e.title ?? e.text ?? e.reason ?? e.body;
	return typeof t == "string" && t ? t : JSON.stringify(e);
}
function $D({ items: e, empty: t }) {
	return e.length === 0 ? /* @__PURE__ */ (0, Z.jsx)("p", {
		className: "cortex-overview__empty",
		children: t
	}) : /* @__PURE__ */ (0, Z.jsx)("ol", {
		className: "cortex-feed",
		children: e.map((e, t) => /* @__PURE__ */ (0, Z.jsx)("li", {
			className: "cortex-feed__item",
			children: /* @__PURE__ */ (0, Z.jsx)("span", {
				className: "cortex-popout__feed-text",
				children: QD(e)
			})
		}, t))
	});
}
function eO() {
	return /* @__PURE__ */ (0, Z.jsxs)("span", {
		className: "cortex-popout__advisor-identity",
		children: [
			/* @__PURE__ */ (0, Z.jsx)(j, {
				tone: "violet",
				utilityIcon: "advisor",
				children: "Role: advisor"
			}),
			/* @__PURE__ */ (0, Z.jsx)(j, {
				tone: "quiet",
				children: "Scope: global, no project"
			}),
			/* @__PURE__ */ (0, Z.jsx)(ux, { entryKey: "advisor_overview" })
		]
	});
}
function tO({ projects: e, topics: t, openFleet: n }) {
	let r = ZD(), [i, a] = (0, nO.useState)(r[0] ?? null), o = r.map((e) => ({
		id: e,
		label: pt(e) ?? e
	})), s = lt("advisor", "conversation", i), c = lt("advisor", "unread-state", i), l = lt("advisor", "agents", i)?.agents ?? null, u = lt("advisor", "attention", i);
	return /* @__PURE__ */ (0, Z.jsxs)("div", {
		className: "cortex-popout__advisor",
		children: [/* @__PURE__ */ (0, Z.jsxs)(d_, {
			title: "Conversation",
			actions: /* @__PURE__ */ (0, Z.jsxs)(Z.Fragment, { children: [
				s && /* @__PURE__ */ (0, Z.jsxs)(j, {
					tone: "violet",
					children: [
						s.messages.length,
						" of ",
						s.total ?? "not reported"
					]
				}),
				c && /* @__PURE__ */ (0, Z.jsxs)(j, {
					tone: "quiet",
					children: ["unread ", c.unread_count ?? "not reported"]
				}),
				/* @__PURE__ */ (0, Z.jsx)(ux, { entryKey: "advisor_conversation" })
			] }),
			footer: /* @__PURE__ */ (0, Z.jsx)(GD, {
				projects: e,
				topics: t,
				openFleet: n,
				labels: rO
			}),
			children: [o.length > 1 && /* @__PURE__ */ (0, Z.jsx)(fC, {
				label: "Project",
				options: o,
				value: i,
				onChange: a
			}), s ? s.messages.length === 0 ? /* @__PURE__ */ (0, Z.jsx)("p", {
				className: "cortex-overview__empty",
				children: "The advisor read serves no conversation for this project."
			}) : /* @__PURE__ */ (0, Z.jsx)("ol", {
				className: "cortex-feed",
				children: s.messages.map((e) => /* @__PURE__ */ (0, Z.jsxs)("li", {
					className: `cortex-feed__item${e.recipient_id === s.agent_id ? " cortex-tone--violet" : ""}`,
					children: [/* @__PURE__ */ (0, Z.jsxs)("div", {
						className: "cortex-popout__feed-line",
						children: [
							/* @__PURE__ */ (0, Z.jsx)(j, {
								tone: "quiet",
								utilityIcon: "agent",
								children: e.sender_id ?? "not reported"
							}),
							/* @__PURE__ */ (0, Z.jsx)(j, {
								tone: "quiet",
								utilityIcon: "history",
								children: e.created_at ?? "not reported"
							}),
							e.kind && /* @__PURE__ */ (0, Z.jsx)(j, {
								tone: "quiet",
								children: e.kind
							})
						]
					}), /* @__PURE__ */ (0, Z.jsx)("div", {
						className: "cortex-popout__feed-line",
						children: /* @__PURE__ */ (0, Z.jsx)("span", {
							className: "cortex-popout__feed-text",
							children: e.body ?? "not reported"
						})
					})]
				}, e.message_id))
			}) : /* @__PURE__ */ (0, Z.jsx)(AE, { children: "UNSERVED in capture: no GET /api/synapse/advisor?view=conversation response for this project (config/advisor.json)." })]
		}), /* @__PURE__ */ (0, Z.jsxs)("aside", {
			className: "cortex-popout__advisor-side",
			"aria-label": "Advisor seats, attention and authority",
			children: [
				/* @__PURE__ */ (0, Z.jsx)(d_, {
					title: "Live advisor seats",
					actions: /* @__PURE__ */ (0, Z.jsx)(ux, { entryKey: "advisor_seats" }),
					children: l === null ? /* @__PURE__ */ (0, Z.jsx)(AE, { children: "UNSERVED in capture: no GET /api/synapse/advisor?view=agents response for this project (config/advisor.json)." }) : l.length === 0 ? /* @__PURE__ */ (0, Z.jsx)("p", {
						className: "cortex-overview__empty",
						children: "No advisor seat is live for this project."
					}) : /* @__PURE__ */ (0, Z.jsx)("ol", {
						className: "cortex-feed",
						children: l.map((e) => /* @__PURE__ */ (0, Z.jsx)("li", {
							className: "cortex-feed__item",
							children: /* @__PURE__ */ (0, Z.jsx)(j, {
								tone: "violet",
								utilityIcon: "advisor",
								children: e.agent_id
							})
						}, e.agent_id))
					})
				}),
				/* @__PURE__ */ (0, Z.jsx)(d_, {
					title: "Attention",
					actions: /* @__PURE__ */ (0, Z.jsxs)(Z.Fragment, { children: [u && /* @__PURE__ */ (0, Z.jsxs)(j, {
						tone: "violet",
						children: [
							u.current_count ?? "not reported",
							" now · ",
							u.earlier_count ?? "not reported",
							" earlier"
						]
					}), /* @__PURE__ */ (0, Z.jsx)(ux, { entryKey: "advisor_attention" })] }),
					children: u ? /* @__PURE__ */ (0, Z.jsxs)(Z.Fragment, { children: [/* @__PURE__ */ (0, Z.jsx)($D, {
						items: u.current,
						empty: "Nothing is waiting on the operator now."
					}), u.earlier.length > 0 && /* @__PURE__ */ (0, Z.jsx)($D, {
						items: u.earlier,
						empty: ""
					})] }) : /* @__PURE__ */ (0, Z.jsx)(AE, { children: "UNSERVED in capture: no GET /api/synapse/advisor?view=attention response for this project (config/advisor.json)." })
				}),
				/* @__PURE__ */ (0, Z.jsx)(d_, {
					title: "Authority",
					actions: /* @__PURE__ */ (0, Z.jsx)(ux, { entryKey: "advisor_authority" }),
					children: /* @__PURE__ */ (0, Z.jsx)(AE, { children: "UNSERVED in capture: GET /api/synapse/advisor?view=capabilities&agent_id=<agent_id> serves each seat's authority. It is not captured." })
				})
			]
		})]
	});
}
var nO, Z, rO, iO = o((() => {
	nO = /* @__PURE__ */ u(m(), 1), M(), m_(), hx(), PE(), XD(), hC(), zh(), xt(), Z = A(), rO = {
		audience: "all live advisor seats",
		placeholder: "Ask the advisor: what needs my attention? Clean up this backlog. What shipped?",
		ariaLabel: "Message to the advisor",
		submit: "Send to advisor"
	};
}));
// src/popouts/readers/advisorReader.ts
function aO() {
	return r_.popouts.meta.advisor;
}
var oO = o((() => {
	i_();
}));
// src/popouts/readers/fleetDecisionsReader.ts
function sO() {
	return ut("fleet", "decisions");
}
var cO = o((() => {
	xt();
}));
// src/popouts/RoadmapView.tsx
function lO({ items: e, empty: t }) {
	return e.length === 0 ? /* @__PURE__ */ (0, Q.jsx)("p", {
		className: "cortex-overview__empty",
		children: t
	}) : /* @__PURE__ */ (0, Q.jsx)("ol", {
		className: "cortex-feed",
		children: e.map((e) => /* @__PURE__ */ (0, Q.jsxs)("li", {
			className: "cortex-feed__item",
			children: [/* @__PURE__ */ (0, Q.jsxs)("div", {
				className: "cortex-popout__feed-line",
				children: [
					/* @__PURE__ */ (0, Q.jsxs)(j, {
						tone: "violet",
						children: ["#", e.task_id]
					}),
					/* @__PURE__ */ (0, Q.jsx)(j, {
						tone: "quiet",
						children: e.status
					}),
					/* @__PURE__ */ (0, Q.jsx)(j, {
						tone: "quiet",
						utilityIcon: "agent",
						children: e.owner_id ?? "unassigned"
					})
				]
			}), /* @__PURE__ */ (0, Q.jsx)("div", {
				className: "cortex-popout__feed-line",
				children: /* @__PURE__ */ (0, Q.jsx)("span", {
					className: "cortex-popout__feed-text",
					children: e.title
				})
			})]
		}, e.task_id))
	});
}
function uO({ roadmap: e }) {
	let t = [
		["stage", e.stage ?? "not reported"],
		["progress", e.resolved_tasks === null || e.total_tasks === null ? Mh : `${e.resolved_tasks} of ${e.total_tasks} resolved${e.resolved_pct === null ? "" : ` · ${e.resolved_pct}%`}`],
		["blockers", e.blocker_count === null ? Mh : String(e.blocker_count)],
		["in review", e.in_review_count === null ? Mh : String(e.in_review_count)],
		["roadmap approval", e.approval_required === null ? Mh : e.approval_required ? "required" : "not required"]
	];
	return /* @__PURE__ */ (0, Q.jsx)(BC, {
		size: "roomy",
		children: t.map(([e, t]) => /* @__PURE__ */ (0, Q.jsx)(mm, {
			label: e,
			children: t
		}, e))
	});
}
function dO({ decision: e, id: t }) {
	let n = [
		["rationale", e.rationale],
		["consequences", e.consequences],
		["source_message_id", e.source_message_id],
		["project_path", e.project_path]
	];
	return /* @__PURE__ */ (0, Q.jsx)("dl", {
		className: "cortex-popout__record",
		id: t,
		children: n.map(([e, t]) => /* @__PURE__ */ (0, Q.jsxs)("div", { children: [/* @__PURE__ */ (0, Q.jsx)("dt", { children: e }), /* @__PURE__ */ (0, Q.jsx)("dd", { children: /* @__PURE__ */ (0, Q.jsx)(j, {
			tone: "quiet",
			className: "cortex-popout__record-value",
			children: t ?? "not reported"
		}) })] }, e))
	});
}
function fO({ decision: e, open: t, onToggle: n }) {
	let r = pt(e.project_path), i = `synapse-decision-${e.decision_id}`;
	return /* @__PURE__ */ (0, Q.jsxs)("li", {
		className: "cortex-feed__item cortex-tone--violet",
		children: [
			/* @__PURE__ */ (0, Q.jsxs)("div", {
				className: "cortex-popout__feed-line",
				children: [
					/* @__PURE__ */ (0, Q.jsxs)(j, {
						tone: "violet",
						children: ["#", e.decision_id]
					}),
					/* @__PURE__ */ (0, Q.jsx)(j, {
						tone: "quiet",
						utilityIcon: "agent",
						children: e.author_id ?? "not reported"
					}),
					/* @__PURE__ */ (0, Q.jsx)(j, {
						tone: "quiet",
						utilityIcon: "history",
						children: e.created_at ?? "not reported"
					}),
					/* @__PURE__ */ (0, Q.jsxs)(j, {
						tone: "quiet",
						children: [/* @__PURE__ */ (0, Q.jsx)(Fx, { project: r }), /* @__PURE__ */ (0, Q.jsx)("span", { children: r ?? e.project_path ?? "not reported" })]
					})
				]
			}),
			/* @__PURE__ */ (0, Q.jsxs)("div", {
				className: "cortex-popout__feed-line",
				children: [/* @__PURE__ */ (0, Q.jsx)("span", {
					className: "cortex-popout__feed-text",
					children: e.decision_text
				}), /* @__PURE__ */ (0, Q.jsx)(U, {
					variant: "quiet",
					size: "small",
					"aria-expanded": t,
					"aria-controls": t ? i : void 0,
					onClick: n,
					children: t ? "Close decision" : "Read decision"
				})]
			}),
			t && /* @__PURE__ */ (0, Q.jsx)(dO, {
				decision: e,
				id: i
			})
		]
	});
}
function pO() {
	let e = sO(), [t, n] = (0, mO.useState)(null), r = dt().filter((e) => lt("projects", "roadmap", e) !== null), [i, a] = (0, mO.useState)(r[0] ?? null), o = lt("projects", "roadmap", i), s = r.map((e) => ({
		id: e,
		label: pt(e) ?? e
	}));
	return /* @__PURE__ */ (0, Q.jsxs)(Q.Fragment, { children: [
		s.length > 0 && /* @__PURE__ */ (0, Q.jsx)(fC, {
			label: "Project",
			options: s,
			value: i,
			onChange: a
		}),
		/* @__PURE__ */ (0, Q.jsx)(d_, {
			title: "Progress and approval",
			actions: /* @__PURE__ */ (0, Q.jsx)(ux, { entryKey: "roadmap_facts" }),
			children: o ? /* @__PURE__ */ (0, Q.jsx)(uO, { roadmap: o }) : /* @__PURE__ */ (0, Q.jsx)(AE, { children: "UNSERVED in capture: no GET /api/synapse/projects?view=roadmap response for this project (config/data/post_api/projects.json)." })
		}),
		/* @__PURE__ */ (0, Q.jsxs)("div", {
			className: "cortex-popout__roadmap",
			children: [/* @__PURE__ */ (0, Q.jsx)(d_, {
				className: "cortex-popout__roadmap-card",
				title: "Milestones",
				actions: /* @__PURE__ */ (0, Q.jsx)(ux, { entryKey: "roadmap_milestones" }),
				children: o ? o.milestones.length === 0 ? /* @__PURE__ */ (0, Q.jsx)("p", {
					className: "cortex-overview__empty",
					children: "The roadmap read serves no milestones for this project."
				}) : /* @__PURE__ */ (0, Q.jsx)("ol", {
					className: "cortex-feed",
					children: o.milestones.map((e, t) => /* @__PURE__ */ (0, Q.jsx)("li", {
						className: "cortex-feed__item",
						children: /* @__PURE__ */ (0, Q.jsx)("span", {
							className: "cortex-popout__feed-text",
							children: String(e.milestone ?? e.title ?? e.label ?? "not reported")
						})
					}, t))
				}) : /* @__PURE__ */ (0, Q.jsx)(AE, { children: "UNSERVED in capture: no roadmap read for this project." })
			}), /* @__PURE__ */ (0, Q.jsxs)("div", {
				className: "cortex-popout__roadmap-column",
				children: [/* @__PURE__ */ (0, Q.jsxs)(d_, {
					title: "Blocking forward movement",
					actions: /* @__PURE__ */ (0, Q.jsx)(ux, { entryKey: "roadmap_blocking" }),
					children: [/* @__PURE__ */ (0, Q.jsx)(kE, {
						kind: "wrongMeaning",
						children: "the roadmap read's blocking_items lists every task in rework, at most 10, not what blocks forward movement. No blocker read exists."
					}), o && /* @__PURE__ */ (0, Q.jsx)(lO, {
						items: o.blocking_items,
						empty: "The roadmap read serves no task in rework for this project."
					})]
				}), /* @__PURE__ */ (0, Q.jsx)(d_, {
					title: "Next steps",
					actions: /* @__PURE__ */ (0, Q.jsx)(ux, { entryKey: "roadmap_next" }),
					children: o ? /* @__PURE__ */ (0, Q.jsx)(lO, {
						items: o.current_work,
						empty: "The roadmap read serves no current work for this project."
					}) : /* @__PURE__ */ (0, Q.jsx)(AE, { children: "UNSERVED in capture: no roadmap read for this project." })
				})]
			})]
		}),
		e ? /* @__PURE__ */ (0, Q.jsx)(d_, {
			title: "Recent decisions",
			actions: /* @__PURE__ */ (0, Q.jsxs)(Q.Fragment, { children: [/* @__PURE__ */ (0, Q.jsxs)(j, {
				tone: "violet",
				children: [
					e.returned,
					" of ",
					e.available,
					" · ",
					e.complete ? "complete" : "partial"
				]
			}), /* @__PURE__ */ (0, Q.jsx)(ux, {
				entryKey: "roadmap_decisions",
				served: {
					returned: e.returned,
					available: e.available,
					complete: e.complete
				}
			})] }),
			children: /* @__PURE__ */ (0, Q.jsx)("ol", {
				className: "cortex-feed",
				children: e.items.map((e) => /* @__PURE__ */ (0, Q.jsx)(fO, {
					decision: e,
					open: t === e.decision_id,
					onToggle: () => n(t === e.decision_id ? null : e.decision_id)
				}, e.decision_id))
			})
		}) : /* @__PURE__ */ (0, Q.jsx)(d_, {
			title: "Recent decisions",
			actions: /* @__PURE__ */ (0, Q.jsx)(ux, { entryKey: "roadmap_decisions" }),
			children: /* @__PURE__ */ (0, Q.jsx)(AE, { children: "UNSERVED in capture: no GET /api/synapse/fleet?view=decisions response (config/data/post_api/fleet.json)" })
		})
	] });
}
var mO, Q, hO = o((() => {
	mO = /* @__PURE__ */ u(m(), 1), Am(), Sm(), M(), m_(), xt(), hC(), zh(), hx(), PE(), Rx(), cO(), HC(), Q = A();
}));
// src/boards/SettingsBoard.tsx
function gO(e, t) {
	if (e === null) return null;
	let n = e[t];
	return typeof n == "boolean" ? n ? "on" : "off" : null;
}
function _O() {
	let e = dt().filter((e) => yO.some(([, t]) => lt("projects", t, e) !== null));
	return e.length === 0 ? /* @__PURE__ */ (0, vO.jsx)(AE, {
		tooltip: "post_api/projects.json holds no settings read for a captured project.",
		children: "UNSERVED: GET /api/synapse/projects?view=auto-sync (and the other settings views) per project are not captured."
	}) : /* @__PURE__ */ (0, vO.jsxs)("section", {
		"aria-label": "Project settings",
		className: "cortex-row-list",
		children: [
			/* @__PURE__ */ (0, vO.jsx)("div", {
				className: "cortex-row-bar",
				role: "toolbar",
				"aria-label": "Settings actions",
				children: /* @__PURE__ */ (0, vO.jsx)("span", {
					className: "cortex-row-bar__line",
					children: "Read only. Settings change in Synapse itself, not from this site."
				})
			}),
			e.map((e) => /* @__PURE__ */ (0, vO.jsx)("article", {
				className: "cortex-row cortex-data-board-row",
				"data-plain": "",
				children: /* @__PURE__ */ (0, vO.jsxs)("div", {
					className: "cortex-row__main",
					children: [/* @__PURE__ */ (0, vO.jsx)("div", {
						className: "cortex-row__head cortex-popout__row-head",
						children: /* @__PURE__ */ (0, vO.jsx)("div", {
							className: "cortex-row__chips",
							children: /* @__PURE__ */ (0, vO.jsx)("span", {
								className: "cortex-row__title cortex-popout__row-title",
								children: pt(e) ?? e
							})
						})
					}), /* @__PURE__ */ (0, vO.jsx)("div", {
						className: "cortex-popout__row-tags",
						children: yO.map(([t, n, r]) => /* @__PURE__ */ (0, vO.jsx)(j, {
							tone: "quiet",
							tooltip: `GET /api/synapse/projects?view=${n} · ${r}`,
							children: `${t} · ${gO(lt("projects", n, e), r) ?? "not reported"}`
						}, t))
					})]
				})
			}, e)),
			e.length === 0 && /* @__PURE__ */ (0, vO.jsx)("p", {
				className: "cortex-overview__empty",
				children: "The capture lists no project settings."
			})
		]
	});
}
var vO, yO, bO = o((() => {
	M(), PE(), xt(), vO = A(), yO = [
		[
			"auto_sync",
			"auto-sync",
			"auto_sync_enabled"
		],
		[
			"auto_wait",
			"auto-wait",
			"auto_wait_enabled"
		],
		[
			"review_dispatch",
			"review-dispatch",
			"review_dispatch_enabled"
		],
		[
			"documentation_dispatch",
			"documentation-dispatch",
			"documentation_dispatch_enabled"
		],
		[
			"review_quota_override",
			"quota-override",
			"review_quota_override_enabled"
		]
	];
}));
// src/popouts/RequestsView.tsx
function xO({ tab: e, onTab: t }) {
	return /* @__PURE__ */ (0, EO.jsx)(fC, {
		label: "Section",
		options: DO,
		value: e,
		onChange: t
	});
}
function SO(e) {
	return kO[e];
}
function CO() {
	let e = dt().filter((e) => lt("research", "search", e) !== null), [t, n] = (0, TO.useState)(e[0] ?? null), r = lt("research", "search", t), i = OO.res;
	return /* @__PURE__ */ (0, EO.jsxs)(d_, {
		title: i.title,
		actions: /* @__PURE__ */ (0, EO.jsxs)(EO.Fragment, { children: [r ? /* @__PURE__ */ (0, EO.jsxs)(j, {
			tone: "violet",
			children: [
				r.returned,
				" of ",
				r.available,
				" · ",
				r.complete ? "complete" : "partial"
			]
		}) : /* @__PURE__ */ (0, EO.jsx)(j, {
			tone: "warning",
			children: "count not served"
		}), /* @__PURE__ */ (0, EO.jsx)(ux, { entryKey: i.help })] }),
		children: [
			e.length > 0 && /* @__PURE__ */ (0, EO.jsx)(fC, {
				label: "Project",
				options: e.map((e) => ({
					id: e,
					label: pt(e) ?? e
				})),
				value: t,
				onChange: n
			}),
			r === null && /* @__PURE__ */ (0, EO.jsx)(AE, { children: i.unserved }),
			r !== null && r.items.length === 0 && /* @__PURE__ */ (0, EO.jsx)("p", {
				className: "cortex-overview__empty",
				children: "The research read serves no records for this project."
			}),
			r !== null && r.items.length > 0 && /* @__PURE__ */ (0, EO.jsx)("ol", {
				className: "cortex-feed",
				children: r.items.map((e) => /* @__PURE__ */ (0, EO.jsxs)("li", {
					className: "cortex-feed__item",
					children: [/* @__PURE__ */ (0, EO.jsxs)("div", {
						className: "cortex-popout__feed-line",
						children: [
							/* @__PURE__ */ (0, EO.jsxs)(j, {
								tone: "violet",
								children: ["#", e.research_id]
							}),
							/* @__PURE__ */ (0, EO.jsx)(j, {
								tone: "quiet",
								utilityIcon: "agent",
								children: e.created_by ?? "not reported"
							}),
							/* @__PURE__ */ (0, EO.jsx)(j, {
								tone: "quiet",
								utilityIcon: "history",
								children: e.created_at ?? "not reported"
							}),
							/* @__PURE__ */ (0, EO.jsxs)(j, {
								tone: "quiet",
								children: ["revisions · ", e.revision_count ?? "not reported"]
							})
						]
					}), /* @__PURE__ */ (0, EO.jsx)("div", {
						className: "cortex-popout__feed-line",
						children: /* @__PURE__ */ (0, EO.jsx)("span", {
							className: "cortex-popout__feed-text",
							children: e.title ?? e.source_path ?? "not reported"
						})
					})]
				}, e.research_id))
			})
		]
	});
}
function wO({ tab: e }) {
	if (e === "res") return /* @__PURE__ */ (0, EO.jsx)(CO, {});
	let t = OO[e];
	return /* @__PURE__ */ (0, EO.jsx)(d_, {
		title: t.title,
		actions: /* @__PURE__ */ (0, EO.jsxs)(EO.Fragment, { children: [/* @__PURE__ */ (0, EO.jsx)(j, {
			tone: "warning",
			children: "count not served"
		}), /* @__PURE__ */ (0, EO.jsx)(ux, { entryKey: t.help })] }),
		children: /* @__PURE__ */ (0, EO.jsx)(AE, { children: t.unserved })
	});
}
var TO, EO, DO, OO, kO, AO = o((() => {
	M(), m_(), hC(), hx(), PE(), TO = /* @__PURE__ */ u(m(), 1), xt(), EO = A(), DO = [{
		id: "req",
		label: "requests"
	}, {
		id: "res",
		label: "research"
	}], OO = {
		req: {
			title: "Requests",
			help: "requests_list",
			unserved: "UNSERVED: GET /api/synapse/tasks?view=list&status=deferred lists the deferred tasks. No deferred response is captured, so there is no request to open."
		},
		res: {
			title: "Research records",
			help: "research_list",
			unserved: "UNSERVED in capture: no GET /api/synapse/research?view=search response for this project (config/data/post_api/research.json)."
		}
	}, kO = {
		req: "A request is a deferred task.",
		res: "Records are independent of task review and status."
	};
}));
// src/popouts/PopoutFoot.tsx
function jO({ note: e, children: t }) {
	return /* @__PURE__ */ (0, MO.jsxs)("div", {
		className: "cortex-popout__foot-line",
		children: [/* @__PURE__ */ (0, MO.jsx)("span", {
			className: "cortex-overview__subtitle cortex-popout__foot-note",
			children: e
		}), t]
	});
}
var MO, NO = o((() => {
	MO = A();
})), PO = o((() => {}));
// ../../../foundation/frontend/src/core/components/PageHeader.tsx
function FO({ title: e, description: t, actions: n, inline: r = !1 }) {
	return /* @__PURE__ */ (0, IO.jsxs)("header", {
		className: "cortex-page-header",
		"data-inline": r || void 0,
		children: [/* @__PURE__ */ (0, IO.jsxs)("div", {
			className: "cortex-page-header__text",
			children: [/* @__PURE__ */ (0, IO.jsx)("h1", { children: e }), t && /* @__PURE__ */ (0, IO.jsx)("p", { children: t })]
		}), n && /* @__PURE__ */ (0, IO.jsx)("div", {
			className: "cortex-page-header__actions",
			children: n
		})]
	});
}
var IO, LO = o((() => {
	PO(), IO = A();
})), RO = /* @__PURE__ */ c({ SynapseWorkspace: () => VO });
function zO() {
	let e = new URLSearchParams(window.location.search), t = e.get("open") ?? e.get("p");
	return !t || t === "watch" ? null : ek.some((e) => e.id === t) ? t : null;
}
function BO({ children: e, onClick: t, disabled: n = !1, indicator: r = !1 }) {
	return /* @__PURE__ */ (0, $.jsxs)(U, {
		variant: "secondary",
		size: "small",
		onClick: t,
		disabled: n,
		children: [r && /* @__PURE__ */ (0, $.jsx)("span", {
			className: "cortex-tone--ok",
			"aria-hidden": "true",
			children: "●"
		}), e]
	});
}
function VO() {
	let [e, t] = (0, HO.useState)(zO), [n, r] = (0, HO.useState)("req"), [i, a] = (0, HO.useState)(null), [o, s] = (0, HO.useState)(null), [c, l] = (0, HO.useState)("stream"), [u, d] = (0, HO.useState)(null), [f, p] = (0, HO.useState)(null), m = cS(ZO), h = lC(), g = QO[h_(m.filter, m.order, i, m.topic)];
	function _() {
		t(null), s(null);
	}
	function v(e) {
		e === "watch" ? t(null) : (e === "fleet" && (d(null), p(null)), s(null), t(e));
	}
	function y(e, n) {
		d(e), p(n), t("fleet");
	}
	let b = /* @__PURE__ */ (0, $.jsxs)("div", {
		className: "cortex-tray",
		children: [
			qO && /* @__PURE__ */ (0, $.jsxs)(j, {
				tone: qO === "healthy" ? "ok" : qO === "critical" ? "critical" : "warning",
				children: ["● ", qO]
			}),
			/* @__PURE__ */ (0, $.jsx)(ph, {
				segmented: !0,
				label: "Board view",
				options: [{
					value: "stream",
					label: "One list"
				}, {
					value: "lanes",
					label: "By project"
				}],
				value: c,
				onValueChange: (e) => l(e === "lanes" ? "lanes" : "stream")
			}),
			/* @__PURE__ */ (0, $.jsx)(U, {
				variant: "secondary",
				size: "small",
				"aria-label": "Steer",
				onClick: (e) => h.steer(i, e.currentTarget),
				children: "Steer"
			}),
			/* @__PURE__ */ (0, $.jsx)(BO, {
				onClick: () => v("tasks"),
				children: "Tasks"
			}),
			/* @__PURE__ */ (0, $.jsx)(BO, {
				onClick: () => v("advisor"),
				indicator: !0,
				children: "Advisor"
			}),
			/* @__PURE__ */ (0, $.jsx)(BO, {
				disabled: !0,
				children: "Pause"
			})
		]
	});
	return /* @__PURE__ */ (0, $.jsxs)(on, {
		siteName: Kh.site.name,
		doors: tk,
		pages: ek,
		sitePages: Kh.pages,
		currentDoor: "synapse",
		currentPage: e ?? "watch",
		homeHref: Kh.home,
		homeDoor: Kh.home_door,
		tray: b,
		onPage: v,
		children: [
			/* @__PURE__ */ (0, $.jsxs)("div", {
				className: "cortex-site-workspace",
				children: [
					/* @__PURE__ */ (0, $.jsx)(FO, {
						title: ek.find((e) => e.id === "watch")?.title ?? r_.popouts.meta.watch.title,
						description: r_.popouts.meta.watch.subtitle
					}),
					/* @__PURE__ */ (0, $.jsxs)("header", {
						className: "cortex-watch-projects",
						children: [
							/* @__PURE__ */ (0, $.jsxs)("nav", {
								className: "cortex-watch-projects__list",
								"aria-label": "Project scope",
								children: [/* @__PURE__ */ (0, $.jsxs)("div", {
									className: "cortex-watch-projects__bar",
									children: [/* @__PURE__ */ (0, $.jsx)(U, {
										variant: "secondary",
										size: "small",
										"aria-pressed": i === null,
										onClick: () => a(null),
										children: "All projects"
									}), /* @__PURE__ */ (0, $.jsxs)("span", {
										className: "cortex-watch-overview__scope",
										role: "status",
										children: [/* @__PURE__ */ (0, $.jsx)("span", { className: "cortex-watch-overview__scope-mark" }), mt(i)]
									})]
								}), /* @__PURE__ */ (0, $.jsx)(Ch, { children: YO.map((e) => /* @__PURE__ */ (0, $.jsx)(Sh, {
									size: "compact",
									children: /* @__PURE__ */ (0, $.jsxs)("div", {
										className: "cortex-watch-project",
										"data-selected": i === e.project_path,
										style: { "--project-color": e.project_color },
										children: [
											/* @__PURE__ */ (0, $.jsxs)(dw, {
												className: "cortex-watch-project__select",
												"aria-pressed": i === e.project_path,
												title: e.project_path,
												onClick: () => a(e.project_path),
												children: [/* @__PURE__ */ (0, $.jsx)("span", {
													className: "cortex-watch-project__swatch",
													"aria-hidden": "true"
												}), /* @__PURE__ */ (0, $.jsx)("span", {
													className: "cortex-watch-project__name",
													children: e.display_name
												})]
											}),
											/* @__PURE__ */ (0, $.jsx)("span", {
												className: "cortex-watch-project__states",
												children: e.group_counts.map(({ activity_group: t, count: n }) => /* @__PURE__ */ (0, $.jsxs)(j, {
													className: n === 0 ? "cortex-watch-project__state cortex-watch-project__state--none" : "cortex-watch-project__state",
													tone: n === 0 ? "quiet" : Eh(t),
													statusIcon: Dh(t),
													ariaLabel: `${t} agents in ${e.display_name}: ${n}`,
													title: `${t} agents: ${n}`,
													onClick: () => y({
														project_path: e.project_path,
														activity: "all"
													}, null),
													children: [/* @__PURE__ */ (0, $.jsx)("span", {
														className: "cortex-watch-stat__number",
														children: n
													}), /* @__PURE__ */ (0, $.jsx)("span", {
														className: "cortex-watch-project__state-label",
														children: t
													})]
												}, t))
											}),
											e.agents.length > 0 && /* @__PURE__ */ (0, $.jsx)("ul", {
												className: "cortex-watch-project__agents",
												"aria-label": `Agents in ${e.display_name}`,
												children: e.agents.map((t) => {
													let n = Dh(t.activity_group);
													return /* @__PURE__ */ (0, $.jsx)("li", { children: /* @__PURE__ */ (0, $.jsxs)(dw, {
														className: "cortex-watch-project__agent",
														"data-group": t.activity_group ?? void 0,
														title: `${t.agent_id}: ${t.activity_group ?? "not reported"}`,
														"aria-label": `Open ${t.agent_id} in Fleet`,
														onClick: () => y({
															project_path: e.project_path,
															activity: "all"
														}, t),
														children: [n && /* @__PURE__ */ (0, $.jsx)(jt, { status: n }), /* @__PURE__ */ (0, $.jsx)(o_, {
															provider: t.model_provider,
															children: t.name_agent ?? t.agent_id
														})]
													}) }, t.agent_id);
												})
											})
										]
									})
								}, e.project_path)) })]
							}),
							KO === null && /* @__PURE__ */ (0, $.jsx)("p", {
								className: "cortex-overview__empty",
								role: "status",
								children: "The project list is not supplied by this capture, so no project buttons can be shown."
							}),
							KO?.length === 0 && /* @__PURE__ */ (0, $.jsx)("p", {
								className: "cortex-overview__empty",
								role: "status",
								children: "The capture holds no per-project read for a listed project."
							})
						]
					}),
					c === "stream" ? /* @__PURE__ */ (0, $.jsx)(aS, {
						title: "Threads",
						label: "Threads",
						views: QO,
						selection: m,
						project_path: i,
						handoffMessages: g?.items ?? XO,
						openFleet: () => v("fleet"),
						onRespond: h.respond
					}) : /* @__PURE__ */ (0, $.jsx)(HD, {
						projects: i === null ? YO : YO.filter((e) => e.project_path === i),
						rosterViews: GO,
						messageViews: QO,
						onRespond: h.respond,
						onOpen: (e) => {
							a(e), l("stream");
						},
						onOpenAgent: (e, t) => y({
							project_path: e,
							activity: "all"
						}, t)
					})
				]
			}),
			h.request && /* @__PURE__ */ (0, $.jsx)(iC, {
				request: h.request,
				returnFocus: h.returnFocus,
				projects: KO,
				onClose: h.close,
				canShowTopic: (e, t) => QO[h_("all", m.order, e, t)] !== void 0,
				onShowTopic: (e, t, n) => {
					(0, UO.flushSync)(() => {
						a(e), m.setFilter("all"), m.setTopic(t), l("stream");
					}), h.leave(h.request?.source?.message_id ?? null, n, document.querySelector(".cortex-threads__topic-chip"));
				}
			}, h.request.sequence),
			e !== null && /* @__PURE__ */ (0, $.jsx)(pm, {
				open: !0,
				view: e === "advisor" ? "advisor" : void 0,
				onClose: _,
				title: e === "advisor" ? aO().title : ek.find((t) => t.id === e)?.title ?? e,
				subtitle: e === "advisor" ? /* @__PURE__ */ (0, $.jsx)(eO, {}) : e === "roadmap" ? /* @__PURE__ */ (0, $.jsx)(ux, { entryKey: "roadmap_overview" }) : e === "requests" ? /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [
					r_.popouts.meta.requests.subtitle,
					" ",
					/* @__PURE__ */ (0, $.jsx)(ux, { entryKey: "requests_overview" })
				] }) : e === "performance" ? /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [
					r_.popouts.meta.performance.subtitle,
					" ",
					/* @__PURE__ */ (0, $.jsx)(ux, { entryKey: "perf_overview" })
				] }) : e === "system" ? /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [
					r_.popouts.meta.system.subtitle,
					" ",
					/* @__PURE__ */ (0, $.jsx)(ux, { entryKey: "system_overview" })
				] }) : e === "fleet" ? /* @__PURE__ */ (0, $.jsx)(ux, { entryKey: "fleet_overview" }) : e === "settings" ? /* @__PURE__ */ (0, $.jsx)(ux, { entryKey: "settings_overview" }) : void 0,
				filters: e === "requests" ? /* @__PURE__ */ (0, $.jsx)(xO, {
					tab: n,
					onTab: r
				}) : void 0,
				footer: e === "requests" ? /* @__PURE__ */ (0, $.jsx)(jO, { note: SO(n) }) : null,
				body: /* @__PURE__ */ (0, $.jsx)(Lm, {
					title: "This view could not render",
					children: /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [
						e === "tasks" && /* @__PURE__ */ (0, $.jsx)(ZT, {
							initialTask: o,
							onClose: _
						}),
						e === "fleet" && /* @__PURE__ */ (0, $.jsx)(lD, {
							roster: WO,
							rosterViews: GO,
							scope: u,
							initialAgent: f,
							onClearScope: () => d(null),
							onOpenTask: (e) => {
								s(e), t("tasks");
							},
							onClose: _
						}),
						e === "performance" && /* @__PURE__ */ (0, $.jsx)(DD, {}),
						e === "system" && (JO === null ? /* @__PURE__ */ (0, $.jsx)(AE, { children: "UNSERVED: GET /api/synapse/fleet?view=services is not captured." }) : /* @__PURE__ */ (0, $.jsx)(zD, { services: JO })),
						e === "advisor" && /* @__PURE__ */ (0, $.jsx)(tO, {
							projects: YO,
							topics: $O,
							openFleet: () => v("fleet")
						}),
						e === "roadmap" && /* @__PURE__ */ (0, $.jsx)(pO, {}),
						e === "requests" && /* @__PURE__ */ (0, $.jsx)(wO, { tab: n }),
						e === "settings" && /* @__PURE__ */ (0, $.jsx)(_O, {}),
						![
							"tasks",
							"fleet",
							"performance",
							"system",
							"advisor",
							"roadmap",
							"requests",
							"settings"
						].includes(e) && /* @__PURE__ */ (0, $.jsx)(AE, { children: "UNSERVED: this page has no captured read in this showcase, so nothing is shown." })
					] })
				}, e)
			})
		]
	});
}
var HO, UO, $, WO, GO, KO, qO, JO, YO, XO, ZO, QO, $O, ek, tk, nk = o((() => {
	HO = /* @__PURE__ */ u(m(), 1), M(), UO = /* @__PURE__ */ u(g(), 1), un(), Sm(), Am(), Rm(), gh(), Rt(), Th(), zh(), qh(), i_(), xt(), sS(), fS(), cC(), dC(), y_(), ES(), rE(), mD(), gD(), jT(), RD(), VD(), WD(), iO(), oO(), hO(), hx(), bO(), PE(), AO(), NO(), c_(), pw(), LO(), $ = A(), WO = AT(), GO = kT(), KO = hD(), qO = ut("fleet", "health")?.health_status?.overall, JO = ut("fleet", "services")?.services ?? null, YO = KO ?? [], XO = [], ZO = v_(), QO = __(), $O = TS().topics?.topics ?? [], ek = Kh.pages.filter((e) => e.door === "synapse"), tk = Kh.portal.doors;
}));
Pe(), xt();
var rk = A();
Ce({
	endpoint: Ie.endpoint,
	context: Ie.context
}), Ae();
var ik = document.getElementById("root");
if (!ik) throw Error("Synapse root element is missing");
await it();
var { SynapseWorkspace: ak } = await Promise.resolve().then(() => (nk(), RO));
(0, Fe.createRoot)(ik).render(/* @__PURE__ */ (0, rk.jsx)(ak, {}));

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
		r !== 0 && Ct(e, r, 0), a !== 0 && i === 0 && e.tag !== 0 && (e.suspendedLanes |= a & ~(o & ~t));
	}
	function Ct(e, t, n) {
		e.pendingLanes |= t, e.suspendedLanes &= ~t;
		var r = 31 - st(t);
		e.entangledLanes |= t, e.entanglements[r] = e.entanglements[r] | 1073741824 | n & 261930;
	}
	function A(e, t) {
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
	function Vt(e) {
		if (e = e[At] || e[Mt]) {
			var t = e.tag;
			if (t === 5 || t === 6 || t === 13 || t === 31 || t === 26 || t === 27 || t === 3) return e;
		}
		return null;
	}
	function j(e) {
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
	function Ut(e) {
		e[Lt] = !0;
	}
	function Wt(e) {
		e[Rt] = void 0;
	}
	var Gt = /* @__PURE__ */ new Set(), Kt = {};
	function qt(e, t) {
		Jt(e, t), Jt(e + "Capture", t);
	}
	function Jt(e, t) {
		for (Kt[e] = t, e = 0; e < t.length; e++) Gt.add(t[e]);
	}
	var Yt = RegExp("^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$"), Xt = {}, Zt = {};
	function Qt(e) {
		return We.call(Zt, e) ? !0 : We.call(Xt, e) ? !1 : Yt.test(e) ? Zt[e] = !0 : (Xt[e] = !0, !1);
	}
	var $t = !1;
	function en() {
		var e = $t;
		return $t = !1, e;
	}
	function tn(e, t, n) {
		if (Qt(t)) {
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
	function nn(e, t, n) {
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
	function rn(e, t, n, r) {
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
	function an(e) {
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
	function on(e) {
		var t = e.type;
		return (e = e.nodeName) && e.toLowerCase() === "input" && (t === "checkbox" || t === "radio");
	}
	function sn(e, t, n) {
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
	function cn(e) {
		if (!e._valueTracker) {
			var t = on(e) ? "checked" : "value";
			e._valueTracker = sn(e, t, "" + e[t]);
		}
	}
	function ln(e) {
		if (!e) return !1;
		var t = e._valueTracker;
		if (!t) return !0;
		var n = t.getValue(), r = "";
		return e && (r = on(e) ? e.checked ? "true" : "false" : e.value), e = r, e !== n && (t.setValue(e), !0);
	}
	var un = /[\n"\\]/g;
	function dn(e) {
		return e.replace(un, function(e) {
			return "\\" + e.charCodeAt(0).toString(16) + " ";
		});
	}
	function fn(e, t, n, r, i, a, o, s) {
		e.name = "", o != null && typeof o != "function" && typeof o != "symbol" && typeof o != "boolean" ? e.type = o : e.removeAttribute("type"), t == null ? o !== "submit" && o !== "reset" || e.removeAttribute("value") : o === "number" ? (t === 0 && e.value === "" || e.value != t) && (e.value = "" + an(t)) : e.value !== "" + an(t) && (e.value = "" + an(t)), t == null ? n == null ? r != null && e.removeAttribute("value") : mn(e, an(n)) : o === "number" && e.value == t ? mn(e, an(e.value)) : mn(e, an(t)), i == null && a != null && (e.defaultChecked = !!a), i != null && (e.checked = i && typeof i != "function" && typeof i != "symbol"), s != null && typeof s != "function" && typeof s != "symbol" && typeof s != "boolean" ? e.name = "" + an(s) : e.removeAttribute("name");
	}
	function pn(e, t, n, r, i, a, o, s) {
		if (a != null && typeof a != "function" && typeof a != "symbol" && typeof a != "boolean" && (e.type = a), t != null || n != null) {
			if (!(a !== "submit" && a !== "reset" || t != null)) {
				cn(e);
				return;
			}
			n = n == null ? "" : "" + an(n), t = t == null ? n : "" + an(t), s || t === e.value || (e.value = t), e.defaultValue = t;
		}
		r ??= i, r = typeof r != "function" && typeof r != "symbol" && !!r, e.checked = s ? e.checked : !!r, e.defaultChecked = !!r, o != null && typeof o != "function" && typeof o != "symbol" && typeof o != "boolean" && (e.name = o), cn(e);
	}
	function mn(e, t) {
		e.defaultValue !== "" + t && (e.defaultValue = "" + t);
	}
	function hn(e, t, n, r) {
		if (e = e.options, t) {
			t = {};
			for (var i = 0; i < n.length; i++) t["$" + n[i]] = !0;
			for (n = 0; n < e.length; n++) i = t.hasOwnProperty("$" + e[n].value), e[n].selected !== i && (e[n].selected = i), i && r && (e[n].defaultSelected = !0);
		} else {
			for (n = "" + an(n), t = null, i = 0; i < e.length; i++) {
				if (e[i].value === n) {
					e[i].selected = !0, r && (e[i].defaultSelected = !0);
					return;
				}
				t !== null || e[i].disabled || (t = e[i]);
			}
			t !== null && (t.selected = !0);
		}
	}
	function gn(e, t, n) {
		t != null && (t = "" + an(t), t !== e.value && (e.value = t), n == null) ? e.defaultValue !== t && (e.defaultValue = t) : e.defaultValue = n == null ? "" : "" + an(n);
	}
	function _n(e, t, n, r) {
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
		n = an(t), e.defaultValue = n, r = e.textContent, r === n && r !== "" && r !== null && (e.value = r), cn(e);
	}
	function vn(e, t) {
		if (t) {
			var n = e.firstChild;
			if (n && n === e.lastChild && n.nodeType === 3) {
				n.nodeValue = t;
				return;
			}
		}
		e.textContent = t;
	}
	var yn = new Set("animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp".split(" "));
	function bn(e, t, n) {
		var r = t.indexOf("--") === 0;
		n == null || typeof n == "boolean" || n === "" ? r ? e.setProperty(t, "") : t === "float" ? e.cssFloat = "" : e[t] = "" : r ? e.setProperty(t, n) : typeof n != "number" || n === 0 || yn.has(t) ? t === "float" ? e.cssFloat = n : e[t] = ("" + n).trim() : e[t] = n + "px";
	}
	function xn(e, t, n) {
		if (t != null && typeof t != "object") throw Error(i(62));
		if (e = e.style, n != null) {
			for (var r in n) !n.hasOwnProperty(r) || t != null && t.hasOwnProperty(r) || (r.indexOf("--") === 0 ? e.setProperty(r, "") : r === "float" ? e.cssFloat = "" : e[r] = "", $t = !0);
			for (var a in t) r = t[a], t.hasOwnProperty(a) && n[a] !== r && (bn(e, a, r), $t = !0);
		} else for (var o in t) t.hasOwnProperty(o) && bn(e, o, t[o]);
	}
	function Sn(e) {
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
	var Cn = /* @__PURE__ */ new Map([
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
	]), wn = /^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;
	function Tn(e) {
		return wn.test("" + e) ? "javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')" : e;
	}
	function En() {}
	var Dn = null;
	function On(e) {
		return e = e.target || e.srcElement || window, e.correspondingUseElement && (e = e.correspondingUseElement), e.nodeType === 3 ? e.parentNode : e;
	}
	var kn = null, An = null;
	function jn(e) {
		var t = Vt(e);
		if (t && (e = t.stateNode)) {
			var n = e[jt] || null;
			a: switch (e = t.stateNode, t.type) {
				case "input":
					if (fn(e, n.value, n.defaultValue, n.defaultValue, n.checked, n.defaultChecked, n.type, n.name), t = n.name, n.type === "radio" && t != null) {
						for (n = e; n.parentNode;) n = n.parentNode;
						for (n = n.querySelectorAll("input[name=\"" + dn("" + t) + "\"][type=\"radio\"]"), t = 0; t < n.length; t++) {
							var r = n[t];
							if (r !== e && r.form === e.form) {
								var a = r[jt] || null;
								if (!a) throw Error(i(90));
								fn(r, a.value, a.defaultValue, a.defaultValue, a.checked, a.defaultChecked, a.type, a.name);
							}
						}
						for (t = 0; t < n.length; t++) r = n[t], r.form === e.form && ln(r);
					}
					break a;
				case "textarea":
					gn(e, n.value, n.defaultValue);
					break a;
				case "select": t = n.value, t != null && hn(e, !!n.multiple, t, !1);
			}
		}
	}
	var Mn = !1;
	function Nn(e, t, n) {
		if (Mn) return e(t, n);
		Mn = !0;
		try {
			return e(t);
		} finally {
			if (Mn = !1, (kn !== null || An !== null) && (Zd(), kn && (t = kn, e = An, An = kn = null, jn(t), e))) for (t = 0; t < e.length; t++) jn(e[t]);
		}
	}
	function Pn(e, t) {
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
	var Fn = typeof window < "u" && window.document !== void 0 && window.document.createElement !== void 0, In = !1;
	if (Fn) try {
		var Ln = {};
		Object.defineProperty(Ln, "passive", { get: function() {
			In = !0;
		} }), window.addEventListener("test", Ln, Ln), window.removeEventListener("test", Ln, Ln);
	} catch {
		In = !1;
	}
	var Rn = null, zn = null, Bn = null;
	function Vn() {
		if (Bn) return Bn;
		var e, t = zn, n = t.length, r, i = "value" in Rn ? Rn.value : Rn.textContent, a = i.length;
		for (e = 0; e < n && t[e] === i[e]; e++);
		var o = n - e;
		for (r = 1; r <= o && t[n - r] === i[a - r]; r++);
		return Bn = i.slice(e, 1 < r ? 1 - r : void 0);
	}
	function Hn(e) {
		var t = e.keyCode;
		return "charCode" in e ? (e = e.charCode, e === 0 && t === 13 && (e = 13)) : e = t, e === 10 && (e = 13), 32 <= e || e === 13 ? e : 0;
	}
	function Un() {
		return !0;
	}
	function Wn() {
		return !1;
	}
	function M(e) {
		function t(t, n, r, i, a) {
			for (var o in this._reactName = t, this._targetInst = r, this.type = n, this.nativeEvent = i, this.target = a, this.currentTarget = null, e) e.hasOwnProperty(o) && (t = e[o], this[o] = t ? t(i) : i[o]);
			return this.isDefaultPrevented = (i.defaultPrevented == null ? !1 === i.returnValue : i.defaultPrevented) ? Un : Wn, this.isPropagationStopped = Wn, this;
		}
		return D(t.prototype, {
			preventDefault: function() {
				this.defaultPrevented = !0;
				var e = this.nativeEvent;
				e && (e.preventDefault ? e.preventDefault() : typeof e.returnValue != "unknown" && (e.returnValue = !1), this.isDefaultPrevented = Un);
			},
			stopPropagation: function() {
				var e = this.nativeEvent;
				e && (e.stopPropagation ? e.stopPropagation() : typeof e.cancelBubble != "unknown" && (e.cancelBubble = !0), this.isPropagationStopped = Un);
			},
			persist: function() {},
			isPersistent: Un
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
	}, Kn = M(Gn), qn = D({}, Gn, {
		view: 0,
		detail: 0
	}), Jn = M(qn), Yn, Xn, Zn, Qn = D({}, qn, {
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
	}), $n = M(Qn), er = M(D({}, Qn, { dataTransfer: 0 })), tr = M(D({}, qn, { relatedTarget: 0 })), nr = M(D({}, Gn, {
		animationName: 0,
		elapsedTime: 0,
		pseudoElement: 0
	})), rr = M(D({}, Gn, { clipboardData: function(e) {
		return "clipboardData" in e ? e.clipboardData : window.clipboardData;
	} })), ir = M(D({}, Gn, { data: 0 })), ar = {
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
	var ur = M(D({}, qn, {
		key: function(e) {
			if (e.key) {
				var t = ar[e.key] || e.key;
				if (t !== "Unidentified") return t;
			}
			return e.type === "keypress" ? (e = Hn(e), e === 13 ? "Enter" : String.fromCharCode(e)) : e.type === "keydown" || e.type === "keyup" ? or[e.keyCode] || "Unidentified" : "";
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
			return e.type === "keypress" ? Hn(e) : 0;
		},
		keyCode: function(e) {
			return e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
		},
		which: function(e) {
			return e.type === "keypress" ? Hn(e) : e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
		}
	})), dr = M(D({}, Qn, {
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
	})), fr = M(D({}, Gn, { submitter: 0 })), pr = M(D({}, qn, {
		touches: 0,
		targetTouches: 0,
		changedTouches: 0,
		altKey: 0,
		metaKey: 0,
		ctrlKey: 0,
		shiftKey: 0,
		getModifierState: lr
	})), mr = M(D({}, Gn, {
		propertyName: 0,
		elapsedTime: 0,
		pseudoElement: 0
	})), hr = M(D({}, Qn, {
		deltaX: function(e) {
			return "deltaX" in e ? e.deltaX : "wheelDeltaX" in e ? -e.wheelDeltaX : 0;
		},
		deltaY: function(e) {
			return "deltaY" in e ? e.deltaY : "wheelDeltaY" in e ? -e.wheelDeltaY : "wheelDelta" in e ? -e.wheelDelta : 0;
		},
		deltaZ: 0,
		deltaMode: 0
	})), gr = M(D({}, Gn, {
		newState: 0,
		oldState: 0,
		source: 0
	})), _r = [
		9,
		13,
		27,
		32
	], vr = Fn && "CompositionEvent" in window, yr = null;
	Fn && "documentMode" in document && (yr = document.documentMode);
	var br = Fn && "TextEvent" in window && !yr, xr = Fn && (!vr || yr && 8 < yr && 11 >= yr), Sr = " ", Cr = !1;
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
	function Dr(e, t) {
		switch (e) {
			case "compositionend": return Tr(t);
			case "keypress": return t.which === 32 ? (Cr = !0, Sr) : null;
			case "textInput": return e = t.data, e === Sr && Cr ? null : e;
			default: return null;
		}
	}
	function N(e, t) {
		if (Er) return e === "compositionend" || !vr && wr(e, t) ? (e = Vn(), Bn = zn = Rn = null, Er = !1, e) : null;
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
		kn ? An ? An.push(r) : An = [r] : kn = r, t = ap(t, "onChange"), 0 < t.length && (n = new Kn("onChange", "change", null, n, r), e.push({
			event: n,
			listeners: t
		}));
	}
	var jr = null, Mr = null;
	function Nr(e) {
		Qf(e, 0);
	}
	function Pr(e) {
		if (ln(j(e))) return e;
	}
	function Fr(e, t) {
		if (e === "change") return t;
	}
	var Ir = !1;
	if (Fn) {
		var Lr;
		if (Fn) {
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
			Ar(t, Mr, e, On(e)), Nn(Nr, t);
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
	var ti = Fn && "documentMode" in document && 11 >= document.documentMode, ni = null, ri = null, ii = null, ai = !1;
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
	Fn && (ui = document.createElement("div").style, "AnimationEvent" in window || (delete ci.animationend.animation, delete ci.animationiteration.animation, delete ci.animationstart.animation), "TransitionEvent" in window || delete ci.transitionend.transition);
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
		yi.set(e, t), qt(t, [e]);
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
	function P(e, t, n, r) {
		return new Li(e, t, n, r);
	}
	function Ri(e) {
		return e = e.prototype, !(!e || !e.isReactComponent);
	}
	function zi(e, t) {
		var n = e.alternate;
		return n === null ? (n = P(e.tag, t, e.key, e.mode), n.elementType = e.elementType, n.type = e.type, n.stateNode = e.stateNode, n.alternate = e, e.alternate = n) : (n.pendingProps = t, n.type = e.type, n.flags = 0, n.subtreeFlags = 0, n.deletions = null), n.flags = e.flags & 1206910976, n.childLanes = e.childLanes, n.lanes = e.lanes, n.child = e.child, n.memoizedProps = e.memoizedProps, n.memoizedState = e.memoizedState, n.updateQueue = e.updateQueue, t = e.dependencies, n.dependencies = t === null ? null : {
			lanes: t.lanes,
			firstContext: t.firstContext
		}, n.sibling = e.sibling, n.index = e.index, n.ref = e.ref, n.refCleanup = e.refCleanup, n;
	}
	function Bi(e, t) {
		e.flags &= 1206910978;
		var n = e.alternate;
		return n === null ? (e.childLanes = 0, e.lanes = t, e.child = null, e.subtreeFlags = 0, e.memoizedProps = null, e.memoizedState = null, e.updateQueue = null, e.dependencies = null, e.stateNode = null) : (e.childLanes = n.childLanes, e.lanes = n.lanes, e.child = n.child, e.subtreeFlags = 0, e.deletions = null, e.memoizedProps = n.memoizedProps, e.memoizedState = n.memoizedState, e.updateQueue = n.updateQueue, e.type = n.type, t = n.dependencies, e.dependencies = t === null ? null : {
			lanes: t.lanes,
			firstContext: t.firstContext
		}), e;
	}
	function Vi(e, t, n, r, a, o) {
		var s = 0;
		if (r = e, typeof r == "function") Ri(r) && (s = 1);
		else if (typeof r == "string") s = rh(e, n, ke.current) ? 26 : e === "html" || e === "head" || e === "body" ? 27 : 5;
		else a: switch (r) {
			case fe: return e = P(31, n, t, a), e.elementType = fe, e.lanes = o, e;
			case ne: return Hi(n.children, a, o, t);
			case re:
				s = 8, a |= 24;
				break;
			case ie: return e = P(12, n, t, a | 2), e.elementType = ie, e.lanes = o, e;
			case ce: return e = P(13, n, t, a), e.elementType = ce, e.lanes = o, e;
			case le: return e = P(19, n, t, a), e.elementType = le, e.lanes = o, e;
			case pe:
			case he: return e = a | 32, e = P(30, n, t, e), e.elementType = he, e.lanes = o, e.stateNode = {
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
		return t = P(s, n, t, a), t.elementType = e, t.type = r, t.lanes = o, t;
	}
	function Hi(e, t, n, r) {
		return e = P(7, e, r, t), e.lanes = n, e;
	}
	function Ui(e, t, n) {
		return e = P(6, e, null, t), e.lanes = n, e;
	}
	function Wi(e) {
		var t = P(18, null, null, 0);
		return t.stateNode = e, t;
	}
	function Gi(e, t, n) {
		return t = P(4, e.children === null ? [] : e.children, e.key, t), t.lanes = n, t.stateNode = {
			containerInfo: e.containerInfo,
			pendingChildren: null,
			implementation: e.implementation
		}, t;
	}
	var Ki = /* @__PURE__ */ new WeakMap();
	function qi(e, t) {
		if (typeof e == "object" && e) {
			var n = Ki.get(e);
			return n === void 0 ? (t = {
				value: e,
				source: t,
				stack: Ue(t)
			}, Ki.set(e, t), t) : n;
		}
		return {
			value: e,
			source: t,
			stack: Ue(t)
		};
	}
	var Ji = [], Yi = 0, Xi = null, Zi = 0, Qi = [], $i = 0, ea = null, ta = 1, na = "";
	function ra(e, t) {
		Ji[Yi++] = Zi, Ji[Yi++] = Xi, Xi = e, Zi = t;
	}
	function ia(e, t, n) {
		Qi[$i++] = ta, Qi[$i++] = na, Qi[$i++] = ea, ea = e;
		var r = ta;
		e = na;
		var i = 32 - st(r) - 1;
		r &= ~(1 << i), n += 1;
		var a = 32 - st(t) + i;
		if (30 < a) {
			var o = i - i % 5;
			a = (r & (1 << o) - 1).toString(32), r >>= o, i -= o, ta = 1 << 32 - st(t) + i | n << i | r, na = a + e;
		} else ta = 1 << a | n << i | r, na = e;
	}
	function aa(e) {
		e.return !== null && (ra(e, 1), ia(e, 1, 0));
	}
	function oa(e) {
		for (; e === Xi;) Xi = Ji[--Yi], Ji[Yi] = null, Zi = Ji[--Yi], Ji[Yi] = null;
		for (; e === ea;) ea = Qi[--$i], Qi[$i] = null, na = Qi[--$i], Qi[$i] = null, ta = Qi[--$i], Qi[$i] = null;
	}
	function sa(e, t) {
		Qi[$i++] = ta, Qi[$i++] = na, Qi[$i++] = ea, ta = t.id, na = t.overflow, ea = e;
	}
	var ca = null, la = null, F = !1, ua = null, da = !1, fa = Error(i(519));
	function pa(e) {
		throw ya(qi(Error(i(418, 1 < arguments.length && arguments[1] !== void 0 && arguments[1] ? "text" : "HTML", "")), e)), fa;
	}
	function ma(e) {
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
				V("invalid", t), pn(t, r.value, r.defaultValue, r.checked, r.defaultChecked, r.type, r.name, !0);
				break;
			case "select":
				V("invalid", t);
				break;
			case "textarea": V("invalid", t), _n(t, r.value, r.defaultValue, r.children);
		}
		n = r.children, typeof n != "string" && typeof n != "number" && typeof n != "bigint" || t.textContent === "" + n || !0 === r.suppressHydrationWarning || dp(t.textContent, n) ? (r.popover != null && (V("beforetoggle", t), V("toggle", t)), r.onScroll != null && V("scroll", t), r.onScrollEnd != null && V("scrollend", t), r.onClick != null && (t.onclick = En), t = !0) : t = !1, t || pa(e, !0);
	}
	function ha(e) {
		for (ca = e.return; ca;) switch (ca.tag) {
			case 5:
			case 31:
			case 13:
				da = !1;
				return;
			case 27:
			case 3:
				da = !0;
				return;
			default: ca = ca.return;
		}
	}
	function ga(e) {
		if (e !== ca) return !1;
		if (!F) return ha(e), F = !0, !1;
		var t = e.tag, n;
		if ((n = t !== 3 && t !== 27) && ((n = t === 5) && (n = e.type, n = n === "form" || n === "button" || Tp(e.type, e.memoizedProps)), n = !n), n && la && pa(e), ha(e), t === 13) {
			if (e = e.memoizedState, e = e === null ? null : e.dehydrated, !e) throw Error(i(317));
			la = Sm(e);
		} else if (t === 31) {
			if (e = e.memoizedState, e = e === null ? null : e.dehydrated, !e) throw Error(i(317));
			la = Sm(e);
		} else t === 27 ? (t = la, Np(e.type) ? (e = xm, xm = null, la = e) : la = t) : la = ca ? bm(e.stateNode.nextSibling) : null;
		return !0;
	}
	function _a() {
		la = ca = null, F = !1;
	}
	function va() {
		var e = ua;
		return e !== null && (wd === null ? wd = e : wd.push.apply(wd, e), ua = null), e;
	}
	function ya(e) {
		ua === null ? ua = [e] : ua.push(e);
	}
	var ba = Ee(null), xa = null, Sa = null;
	function Ca(e, t, n) {
		Oe(ba, t._currentValue), t._currentValue = n;
	}
	function wa(e) {
		e._currentValue = ba.current, De(ba);
	}
	function Ta(e, t, n) {
		for (; e !== null;) {
			var r = e.alternate;
			if ((e.childLanes & t) === t ? r !== null && (r.childLanes & t) !== t && (r.childLanes |= t) : (e.childLanes |= t, r !== null && (r.childLanes |= t)), e === n) break;
			e = e.return;
		}
	}
	function Ea(e, t, n, r) {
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
						o.lanes |= n, c = o.alternate, c !== null && (c.lanes |= n), Ta(o.return, n, e), r || (s = null);
						break a;
					}
					o = c.next;
				}
			} else if (a.tag === 18) {
				if (s = a.return, s === null) throw Error(i(341));
				s.lanes |= n, o = s.alternate, o !== null && (o.lanes |= n), Ta(s, n, e), s = null;
			} else a.tag === 13 && a.memoizedState !== null && a.memoizedState.dehydrated === null ? (a.lanes |= n, s = a.alternate, s !== null && (s.lanes |= n), Ta(a.return, n, e), s = a.child, s = s === null ? null : s.sibling) : s = a.child;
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
	function Da(e, t, n, r) {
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
		return e !== null && Ea(t, e, n, r), t.flags |= 262144, e !== null;
	}
	function Oa(e) {
		for (e = e.firstContext; e !== null;) {
			if (!qr(e.context._currentValue, e.memoizedValue)) return !0;
			e = e.next;
		}
		return !1;
	}
	function ka(e) {
		xa = e, Sa = null, e = e.dependencies, e !== null && (e.firstContext = null);
	}
	function Aa(e) {
		return Ma(xa, e);
	}
	function ja(e, t) {
		return xa === null && ka(e), Ma(e, t);
	}
	function Ma(e, t) {
		var n = t._currentValue;
		if (t = {
			context: t,
			memoizedValue: n,
			next: null
		}, Sa === null) {
			if (e === null) throw Error(i(308));
			Sa = t, e.dependencies = {
				lanes: 0,
				firstContext: t
			}, e.flags |= 524288;
		} else Sa = Sa.next = t;
		return n;
	}
	var Na = typeof AbortController < "u" ? AbortController : function() {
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
	}, Pa = t.unstable_scheduleCallback, Fa = t.unstable_NormalPriority, Ia = {
		$$typeof: oe,
		Consumer: null,
		Provider: null,
		_currentValue: null,
		_currentValue2: null,
		_threadCount: 0
	};
	function La() {
		return {
			controller: new Na(),
			data: /* @__PURE__ */ new Map(),
			refCount: 0
		};
	}
	function Ra(e) {
		e.refCount--, e.refCount === 0 && Pa(Fa, function() {
			e.controller.abort();
		});
	}
	function za(e, t) {
		if (e.pendingLanes & 4194048) {
			var n = e.transitionTypes;
			for (n === null && (n = e.transitionTypes = []), e = 0; e < t.length; e++) {
				var r = t[e];
				n.indexOf(r) === -1 && n.push(r);
			}
		}
	}
	var Ba = null;
	function Va(e) {
		var t = e.transitionTypes;
		return e.transitionTypes = null, t;
	}
	var Ha = null, Ua = 0, Wa = 0, Ga = null;
	function Ka(e, t) {
		if (Ha === null) {
			var n = Ha = [];
			Ua = 0, Wa = Gf(), Ga = {
				status: "pending",
				value: void 0,
				then: function(e) {
					n.push(e);
				}
			};
		}
		return Ua++, t.then(qa, qa), t;
	}
	function qa() {
		if (--Ua === 0 && (Ba = null, Ha !== null)) {
			Ga !== null && (Ga.status = "fulfilled");
			var e = Ha;
			Ha = null, Wa = 0, Ga = null;
			for (var t = 0; t < e.length; t++) (0, e[t])();
		}
	}
	function Ja(e, t) {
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
	var Ya = k.S;
	k.S = function(e, t) {
		if (Dd = Ye(), typeof t == "object" && t && typeof t.then == "function" && Ka(e, t), Ba !== null) for (var n = jf; n !== null;) za(n, Ba), n = n.next;
		if (n = e.types, n !== null) {
			for (var r = jf; r !== null;) za(r, n), r = r.next;
			if (Wa !== 0) {
				r = Ba, r === null && (r = Ba = []);
				for (var i = 0; i < n.length; i++) {
					var a = n[i];
					r.indexOf(a) === -1 && r.push(a);
				}
			}
		}
		Ya !== null && Ya(e, t);
	};
	var Xa = Ee(null);
	function Za() {
		var e = Xa.current;
		return e === null ? ud.pooledCache : e;
	}
	function Qa(e, t) {
		t === null ? Oe(Xa, Xa.current) : Oe(Xa, t.pool);
	}
	function $a() {
		var e = Za();
		return e === null ? null : {
			parent: Ia._currentValue,
			pool: e
		};
	}
	var eo = Error(i(460)), to = Error(i(474)), no = Error(i(542)), ro = { then: function() {} };
	function io(e) {
		return e = e.status, e === "fulfilled" || e === "rejected";
	}
	function ao(e, t, n) {
		switch (n = e[n], n === void 0 ? e.push(t) : n !== t && (t.then(En, En), t = n), t.status) {
			case "fulfilled": return t.value;
			case "rejected": throw e = t.reason, lo(e), e === void 0 && !("reason" in t) ? Error(i(600)) : e;
			default:
				if (typeof t.status == "string") t.then(En, En);
				else {
					if (e = ud, e !== null && 100 < e.shellSuspendCounter) throw Error(i(482));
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
					case "rejected": throw e = t.reason, lo(e), e;
				}
				throw so = t, eo;
		}
	}
	function oo(e) {
		try {
			var t = e._init;
			return t(e._payload);
		} catch (e) {
			throw typeof e == "object" && e && typeof e.then == "function" ? (so = e, eo) : e;
		}
	}
	var so = null;
	function co() {
		if (so === null) throw Error(i(459));
		var e = so;
		return so = null, e;
	}
	function lo(e) {
		if (e === eo || e === no) throw Error(i(483));
	}
	var uo = null, fo = 0;
	function po(e) {
		var t = fo;
		return fo += 1, uo === null && (uo = []), ao(uo, e, t);
	}
	function mo(e, t) {
		t = t.props.ref, e.ref = t === void 0 ? null : t;
	}
	function ho(e, t) {
		throw t.$$typeof === ee ? Error(i(525)) : (e = Object.prototype.toString.call(t), Error(i(31, e === "[object Object]" ? "object with keys {" + Object.keys(t).join(", ") + "}" : e)));
	}
	function go(e) {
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
			return e = zi(e, t), e.index = 0, e.sibling = null, e;
		}
		function o(t, n, r) {
			return t.index = r, e ? (r = t.alternate, r === null ? (t.flags |= 134217730, n) : (r = r.index, r < n ? (t.flags |= 2, n) : r)) : (t.flags |= 1048576, n);
		}
		function s(t) {
			return e && t.alternate === null && (t.flags |= 134217730), t;
		}
		function c(e, t, n, r) {
			return t === null || t.tag !== 6 ? (t = Ui(n, e.mode, r), t.return = e, t) : (t = a(t, n), t.return = e, t);
		}
		function l(e, t, n, r) {
			var i = n.type;
			return i === ne ? (e = d(e, t, n.props.children, r, n.key), mo(e, n), e) : t !== null && (t.elementType === i || typeof i == "object" && i && i.$$typeof === de && oo(i) === t.type) ? (t = a(t, n.props), mo(t, n), t.return = e, t) : (t = Vi(n.type, n.key, n.props, null, e.mode, r), mo(t, n), t.return = e, t);
		}
		function u(e, t, n, r) {
			return t === null || t.tag !== 4 || t.stateNode.containerInfo !== n.containerInfo || t.stateNode.implementation !== n.implementation ? (t = Gi(n, e.mode, r), t.return = e, t) : (t = a(t, n.children || []), t.return = e, t);
		}
		function d(e, t, n, r, i) {
			return t === null || t.tag !== 7 ? (t = Hi(n, e.mode, r, i), t.return = e, t) : (t = a(t, n), t.return = e, t);
		}
		function f(e, t, n) {
			if (typeof t == "string" && t !== "" || typeof t == "number" || typeof t == "bigint") return t = Ui("" + t, e.mode, n), t.return = e, t;
			if (typeof t == "object" && t) {
				switch (t.$$typeof) {
					case O: return n = Vi(t.type, t.key, t.props, null, e.mode, n), mo(n, t), n.return = e, n;
					case te: return t = Gi(t, e.mode, n), t.return = e, t;
					case de: return t = oo(t), f(e, t, n);
				}
				if (xe(t) || ve(t)) return t = Hi(t, e.mode, n, null), t.return = e, t;
				if (typeof t.then == "function") return f(e, po(t), n);
				if (t.$$typeof === oe) return f(e, ja(e, t), n);
				ho(e, t);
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
					case de: return n = oo(n), p(e, t, n, r);
				}
				if (xe(n) || ve(n)) return i === null ? d(e, t, n, r, null) : null;
				if (typeof n.then == "function") return p(e, t, po(n), r);
				if (n.$$typeof === oe) return p(e, t, ja(e, n), r);
				ho(e, n);
			}
			return null;
		}
		function m(e, t, n, r, i) {
			if (typeof r == "string" && r !== "" || typeof r == "number" || typeof r == "bigint") return e = e.get(n) || null, c(t, e, "" + r, i);
			if (typeof r == "object" && r) {
				switch (r.$$typeof) {
					case O: return e = e.get(r.key === null ? n : r.key) || null, l(t, e, r, i);
					case te: return e = e.get(r.key === null ? n : r.key) || null, u(t, e, r, i);
					case de: return r = oo(r), m(e, t, n, r, i);
				}
				if (xe(r) || ve(r)) return e = e.get(n) || null, d(t, e, r, i, null);
				if (typeof r.then == "function") return m(e, t, n, po(r), i);
				if (r.$$typeof === oe) return m(e, t, n, ja(t, r), i);
				ho(t, r);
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
			if (h === s.length) return n(i, d), F && ra(i, h), l;
			if (d === null) {
				for (; h < s.length; h++) d = f(i, s[h], c), d !== null && (a = o(d, a, h), u === null ? l = d : u.sibling = d, u = d);
				return F && ra(i, h), l;
			}
			for (d = r(d); h < s.length; h++) g = m(d, i, h, s[h], c), g !== null && (e && (_ = g.alternate, _ !== null && d.delete(_.key === null ? h : _.key)), a = o(g, a, h), u === null ? l = g : u.sibling = g, u = g);
			return e && d.forEach(function(e) {
				return t(i, e);
			}), F && ra(i, h), l;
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
			if (v.done) return n(a, h), F && ra(a, g), u;
			if (h === null) {
				for (; !v.done; g++, v = c.next()) v = f(a, v.value, l), v !== null && (s = o(v, s, g), d === null ? u = v : d.sibling = v, d = v);
				return F && ra(a, g), u;
			}
			for (h = r(h); !v.done; g++, v = c.next()) v = m(h, a, g, v.value, l), v !== null && (e && (_ = v.alternate, _ !== null && h.delete(_.key === null ? g : _.key)), s = o(v, s, g), d === null ? u = v : d.sibling = v, d = v);
			return e && h.forEach(function(e) {
				return t(a, e);
			}), F && ra(a, g), u;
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
											n(e, r.sibling), c = a(r, o.props.children), mo(c, o), c.return = e, e = c;
											break a;
										}
									} else if (r.elementType === l || typeof l == "object" && l && l.$$typeof === de && oo(l) === r.type) {
										n(e, r.sibling), c = a(r, o.props), mo(c, o), c.return = e, e = c;
										break a;
									}
									n(e, r);
									break;
								}
								t(e, r), r = r.sibling;
							}
							o.type === ne ? (c = Hi(o.props.children, e.mode, c, o.key), mo(c, o), c.return = e, e = c) : (c = Vi(o.type, o.key, o.props, null, e.mode, c), mo(c, o), c.return = e, e = c);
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
							c = Gi(o, e.mode, c), c.return = e, e = c;
						}
						return s(e);
					case de: return o = oo(o), _(e, r, o, c);
				}
				if (xe(o)) return h(e, r, o, c);
				if (ve(o)) {
					if (l = ve(o), typeof l != "function") throw Error(i(150));
					return o = l.call(o), g(e, r, o, c);
				}
				if (typeof o.then == "function") return _(e, r, po(o), c);
				if (o.$$typeof === oe) return _(e, r, ja(e, o), c);
				ho(e, o);
			}
			return typeof o == "string" && o !== "" || typeof o == "number" || typeof o == "bigint" ? (o = "" + o, r !== null && r.tag === 6 ? (n(e, r.sibling), c = a(r, o), c.return = e, e = c) : (n(e, r), c = Ui(o, e.mode, c), c.return = e, e = c), s(e)) : n(e, r);
		}
		return function(e, t, n, r) {
			try {
				fo = 0;
				var i = _(e, t, n, r);
				return uo = null, i;
			} catch (t) {
				if (t === eo || t === no) throw t;
				var a = P(29, t, null, e.mode);
				return a.lanes = r, a.return = e, a;
			}
		};
	}
	var _o = go(!0), vo = go(!1), yo = !1;
	function bo(e) {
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
	function xo(e, t) {
		e = e.updateQueue, t.updateQueue === e && (t.updateQueue = {
			baseState: e.baseState,
			firstBaseUpdate: e.firstBaseUpdate,
			lastBaseUpdate: e.lastBaseUpdate,
			shared: e.shared,
			callbacks: null
		});
	}
	function So(e) {
		return {
			lane: e,
			tag: 0,
			payload: null,
			callback: null,
			next: null
		};
	}
	function Co(e, t, n) {
		var r = e.updateQueue;
		if (r === null) return null;
		if (r = r.shared, ld & 2) {
			var i = r.pending;
			return i === null ? t.next = t : (t.next = i.next, i.next = t), r.pending = t, t = Fi(e), Pi(e, null, n), t;
		}
		return ji(e, r, t, n), Fi(e);
	}
	function wo(e, t, n) {
		if (t = t.updateQueue, t !== null && (t = t.shared, n & 4194048)) {
			var r = t.lanes;
			r &= e.pendingLanes, n |= r, t.lanes = n, A(e, n);
		}
	}
	function To(e, t) {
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
	var Eo = !1;
	function Do() {
		if (Eo) {
			var e = Ga;
			if (e !== null) throw e;
		}
	}
	function Oo(e, t, n, r) {
		Eo = !1;
		var i = e.updateQueue;
		yo = !1;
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
				if (p ? (R & f) === f : (r & f) === f) {
					f !== 0 && f === Wa && (Eo = !0), u !== null && (u = u.next = {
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
							case 2: yo = !0;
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
	function ko(e, t) {
		if (typeof e != "function") throw Error(i(191, e));
		e.call(t);
	}
	function Ao(e, t) {
		var n = e.callbacks;
		if (n !== null) for (e.callbacks = null, e = 0; e < n.length; e++) ko(n[e], t);
	}
	var jo = Ee(null), Mo = Ee(0);
	function No(e, t) {
		e = gd, Oe(Mo, e), Oe(jo, t), gd = e | t.baseLanes;
	}
	function Po() {
		Oe(Mo, gd), Oe(jo, jo.current);
	}
	function Fo() {
		gd = Mo.current, De(jo), De(Mo);
	}
	var Io = Ee(null), Lo = null;
	function Ro(e) {
		var t = e.alternate;
		Oe(Uo, Uo.current & 1), Oe(Io, e), Lo === null && (t === null || jo.current !== null || t.memoizedState !== null) && (Lo = e);
	}
	function zo(e) {
		Oe(Uo, Uo.current), Oe(Io, e), Lo === null && (Lo = e);
	}
	function Bo(e) {
		e.tag === 22 ? (Oe(Uo, Uo.current), Oe(Io, e), Lo === null && (Lo = e)) : Vo();
	}
	function Vo() {
		Oe(Uo, Uo.current), Oe(Io, Io.current);
	}
	function Ho(e) {
		De(Io), Lo === e && (Lo = null), De(Uo);
	}
	var Uo = Ee(0);
	function Wo(e, t) {
		Oe(Io, Io.current), Oe(Uo, t);
	}
	function Go(e) {
		De(Uo), De(Io), Lo === e && (Lo = null);
	}
	function Ko(e) {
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
	var qo = 0, I = null, Jo = null, Yo = null, Xo = !1, Zo = !1, Qo = !1, $o = 0, es = 0, ts = null, ns = 0;
	function rs() {
		throw Error(i(321));
	}
	function is(e, t) {
		if (t === null) return !1;
		for (var n = 0; n < t.length && n < e.length; n++) if (!qr(e[n], t[n])) return !1;
		return !0;
	}
	function as(e, t, n, r, i, a) {
		return qo = a, I = t, t.memoizedState = null, t.updateQueue = null, t.lanes = 0, k.H = e === null || e.memoizedState === null ? Sc : Cc, Qo = !1, a = n(r, i), Qo = !1, Zo && (a = ss(t, n, r, i)), os(e), a;
	}
	function os(e) {
		k.H = xc;
		var t = Jo !== null && Jo.next !== null;
		if (qo = 0, Yo = Jo = I = null, Xo = !1, es = 0, ts = null, t) throw Error(i(300));
		e === null || Bc || (e = e.dependencies, e !== null && Oa(e) && (Bc = !0));
	}
	function ss(e, t, n, r) {
		I = e;
		var a = 0;
		do {
			if (Zo && (ts = null), es = 0, Zo = !1, 25 <= a) throw Error(i(301));
			if (a += 1, Yo = Jo = null, e.updateQueue != null) {
				var o = e.updateQueue;
				o.lastEffect = null, o.events = null, o.stores = null, o.memoCache != null && (o.memoCache.index = 0);
			}
			k.H = wc, o = t(n, r);
		} while (Zo);
		return o;
	}
	function cs() {
		var e = k.H, t = e.useState()[0];
		return t = typeof t.then == "function" ? hs(t) : t, e = e.useState()[0], (Jo === null ? null : Jo.memoizedState) !== e && (I.flags |= 1024), t;
	}
	function ls() {
		var e = $o !== 0;
		return $o = 0, e;
	}
	function us(e, t, n) {
		t.updateQueue = e.updateQueue, t.flags &= -2053, e.lanes &= ~n;
	}
	function ds(e) {
		if (Xo) {
			for (e = e.memoizedState; e !== null;) {
				var t = e.queue;
				t !== null && (t.pending = null), e = e.next;
			}
			Xo = !1;
		}
		qo = 0, Yo = Jo = I = null, Zo = !1, es = $o = 0, ts = null;
	}
	function fs() {
		var e = {
			memoizedState: null,
			baseState: null,
			baseQueue: null,
			queue: null,
			next: null
		};
		return Yo === null ? I.memoizedState = Yo = e : Yo = Yo.next = e, Yo;
	}
	function ps() {
		if (Jo === null) {
			var e = I.alternate;
			e = e === null ? null : e.memoizedState;
		} else e = Jo.next;
		var t = Yo === null ? I.memoizedState : Yo.next;
		if (t !== null) Yo = t, Jo = e;
		else {
			if (e === null) throw I.alternate === null ? Error(i(467)) : Error(i(310));
			Jo = e, e = {
				memoizedState: Jo.memoizedState,
				baseState: Jo.baseState,
				baseQueue: Jo.baseQueue,
				queue: Jo.queue,
				next: null
			}, Yo === null ? I.memoizedState = Yo = e : Yo = Yo.next = e;
		}
		return Yo;
	}
	function ms() {
		return {
			lastEffect: null,
			events: null,
			stores: null,
			memoCache: null
		};
	}
	function hs(e) {
		var t = es;
		return es += 1, ts === null && (ts = []), e = ao(ts, e, t), t = I, (Yo === null ? t.memoizedState : Yo.next) === null && (t = t.alternate, k.H = t === null || t.memoizedState === null ? Sc : Cc), e;
	}
	function gs(e) {
		if (typeof e == "object" && e) {
			if (typeof e.then == "function") return hs(e);
			if (e.$$typeof === ge) return;
			if (e.$$typeof === oe) return Aa(e);
		}
		throw Error(i(438, String(e)));
	}
	function _s(e) {
		var t = null, n = I.updateQueue;
		if (n !== null && (t = n.memoCache), t == null) {
			var r = I.alternate;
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
		}, n === null && (n = ms(), I.updateQueue = n), n.memoCache = t, n = t.data[t.index], n === void 0) for (n = t.data[t.index] = Array(e), r = 0; r < e; r++) n[r] = me;
		return t.index++, n;
	}
	function vs(e, t) {
		return typeof t == "function" ? t(e) : t;
	}
	function ys(e) {
		return bs(ps(), Jo, e);
	}
	function bs(e, t, n) {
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
				if (f === u.lane ? (qo & f) === f : (R & f) === f) {
					var p = u.revertLane;
					if (p === 0) l !== null && (l = l.next = {
						lane: 0,
						revertLane: 0,
						gesture: null,
						action: u.action,
						hasEagerState: u.hasEagerState,
						eagerState: u.eagerState,
						next: null
					}), f === Wa && (d = !0);
					else if ((qo & p) === p) {
						u = u.next, p === Wa && (d = !0);
						continue;
					} else f = {
						lane: 0,
						revertLane: u.revertLane,
						gesture: null,
						action: u.action,
						hasEagerState: u.hasEagerState,
						eagerState: u.eagerState,
						next: null
					}, l === null ? (c = l = f, s = o) : l = l.next = f, I.lanes |= p, vd |= p;
					f = u.action, Qo && n(o, f), o = u.hasEagerState ? u.eagerState : n(o, f);
				} else p = {
					lane: f,
					revertLane: u.revertLane,
					gesture: u.gesture,
					action: u.action,
					hasEagerState: u.hasEagerState,
					eagerState: u.eagerState,
					next: null
				}, l === null ? (c = l = p, s = o) : l = l.next = p, I.lanes |= f, vd |= f;
				u = u.next;
			} while (u !== null && u !== t);
			if (l === null ? s = o : l.next = c, !qr(o, e.memoizedState) && (Bc = !0, d && (n = Ga, n !== null))) throw n;
			e.memoizedState = o, e.baseState = s, e.baseQueue = l, r.lastRenderedState = o;
		}
		return a === null && (r.lanes = 0), [e.memoizedState, r.dispatch];
	}
	function xs(e) {
		var t = ps(), n = t.queue;
		if (n === null) throw Error(i(311));
		n.lastRenderedReducer = e;
		var r = n.dispatch, a = n.pending, o = t.memoizedState;
		if (a !== null) {
			n.pending = null;
			var s = a = a.next;
			do
				o = e(o, s.action), s = s.next;
			while (s !== a);
			qr(o, t.memoizedState) || (Bc = !0), t.memoizedState = o, t.baseQueue === null && (t.baseState = o), n.lastRenderedState = o;
		}
		return [o, r];
	}
	function Ss(e, t, n) {
		var r = I, a = ps(), o = F;
		if (o) {
			if (n === void 0) throw Error(i(407));
			n = n();
		} else n = t();
		var s = !qr((Jo || a).memoizedState, n);
		if (s && (a.memoizedState = n, Bc = !0), a = a.queue, qs(Ts.bind(null, r, a, e), [e]), e = a.getSnapshot !== t || s || Yo !== null && !!(Yo.memoizedState.tag & 1), Hs(e ? 9 : 8, { destroy: void 0 }, ws.bind(null, r, a, n, t), null), e) {
			if (r.flags |= 2048, ud === null) throw Error(i(349));
			o || qo & 127 || Cs(r, t, n);
		}
		return n;
	}
	function Cs(e, t, n) {
		e.flags |= 16384, e = {
			getSnapshot: t,
			value: n
		}, t = I.updateQueue, t === null ? (t = ms(), I.updateQueue = t, t.stores = [e]) : (n = t.stores, n === null ? t.stores = [e] : n.push(e));
	}
	function ws(e, t, n, r) {
		t.value = n, t.getSnapshot = r, Es(t) && Ds(e);
	}
	function Ts(e, t, n) {
		return n(function() {
			Es(t) && Ds(e);
		});
	}
	function Es(e) {
		var t = e.getSnapshot;
		e = e.value;
		try {
			var n = t();
			return !qr(e, n);
		} catch {
			return !0;
		}
	}
	function Ds(e) {
		var t = Ni(e, 2);
		t !== null && Kd(t, e, 2);
	}
	function Os(e) {
		var t = fs();
		if (typeof e == "function") {
			var n = e;
			if (e = n(), Qo) {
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
			lastRenderedReducer: vs,
			lastRenderedState: e
		}, t;
	}
	function ks(e, t, n, r) {
		return e.baseState = n, bs(e, Jo, typeof r == "function" ? r : vs);
	}
	function As(e, t, n, r, a) {
		if (vc(e)) throw Error(i(485));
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
			k.T === null ? o.isTransition = !1 : n(!0), r(o), n = t.pending, n === null ? (o.next = t.pending = o, js(t, o)) : (o.next = n.next, t.pending = n.next = o);
		}
	}
	function js(e, t) {
		var n = t.action, r = t.payload, i = e.state;
		if (t.isTransition) {
			var a = k.T, o = {};
			o.types = a === null ? null : a.types, k.T = o;
			try {
				var s = n(i, r), c = k.S;
				c !== null && c(o, s), Ms(e, t, s);
			} catch (n) {
				Ps(e, t, n);
			} finally {
				a !== null && o.types !== null && (a.types = o.types), k.T = a;
			}
		} else try {
			a = n(i, r), Ms(e, t, a);
		} catch (n) {
			Ps(e, t, n);
		}
	}
	function Ms(e, t, n) {
		typeof n == "object" && n && typeof n.then == "function" ? n.then(function(n) {
			Ns(e, t, n);
		}, function(n) {
			return Ps(e, t, n);
		}) : Ns(e, t, n);
	}
	function Ns(e, t, n) {
		t.status = "fulfilled", t.value = n, Fs(t), e.state = n, t = e.pending, t !== null && (n = t.next, n === t ? e.pending = null : (n = n.next, t.next = n, js(e, n)));
	}
	function Ps(e, t, n) {
		var r = e.pending;
		if (e.pending = null, r !== null) {
			r = r.next;
			do
				t.status = "rejected", t.reason = n, Fs(t), t = t.next;
			while (t !== r);
		}
		e.action = null;
	}
	function Fs(e) {
		e = e.listeners;
		for (var t = 0; t < e.length; t++) (0, e[t])();
	}
	function Is(e, t) {
		return t;
	}
	function Ls(e, t) {
		if (F) {
			var n = ud.formState;
			if (n !== null) {
				a: {
					var r = I;
					if (F) {
						if (la) {
							b: {
								for (var i = la, a = da; i.nodeType !== 8;) if (!a || (i = bm(i.nextSibling), i === null)) {
									i = null;
									break b;
								}
								a = i.data, i = a === "F!" || a === "F" ? i : null;
							}
							if (i) {
								la = bm(i.nextSibling), r = i.data === "F!";
								break a;
							}
						}
						pa(r);
					}
					r = !1;
				}
				r && (t = n[0]);
			}
		}
		return n = fs(), n.memoizedState = n.baseState = t, r = {
			pending: null,
			lanes: 0,
			dispatch: null,
			lastRenderedReducer: Is,
			lastRenderedState: t
		}, n.queue = r, n = hc.bind(null, I, r), r.dispatch = n, r = Os(!1), a = _c.bind(null, I, !1, r.queue), r = fs(), i = {
			state: t,
			dispatch: null,
			action: e,
			pending: null
		}, r.queue = i, n = As.bind(null, I, i, a, n), i.dispatch = n, r.memoizedState = e, [
			t,
			n,
			!1
		];
	}
	function Rs(e) {
		return zs(ps(), Jo, e);
	}
	function zs(e, t, n) {
		if (t = bs(e, t, Is)[0], e = ys(vs)[0], typeof t == "object" && t && typeof t.then == "function") try {
			var r = hs(t);
		} catch (e) {
			throw e === eo ? no : e;
		}
		else r = t;
		t = ps();
		var i = t.queue, a = i.dispatch;
		return n !== t.memoizedState && (I.flags |= 2048, Hs(9, { destroy: void 0 }, Bs.bind(null, i, n), null)), [
			r,
			a,
			e
		];
	}
	function Bs(e, t) {
		e.action = t;
	}
	function Vs(e) {
		var t = ps(), n = Jo;
		if (n !== null) return zs(t, n, e);
		ps(), t = t.memoizedState, n = ps();
		var r = n.queue.dispatch;
		return n.memoizedState = e, [
			t,
			r,
			!1
		];
	}
	function Hs(e, t, n, r) {
		return e = {
			tag: e,
			create: n,
			deps: r,
			inst: t,
			next: null
		}, t = I.updateQueue, t === null && (t = ms(), I.updateQueue = t), n = t.lastEffect, n === null ? t.lastEffect = e.next = e : (r = n.next, n.next = e, e.next = r, t.lastEffect = e), e;
	}
	function Us() {
		return ps().memoizedState;
	}
	function Ws(e, t, n, r) {
		var i = fs();
		I.flags |= e, i.memoizedState = Hs(1 | t, { destroy: void 0 }, n, r === void 0 ? null : r);
	}
	function Gs(e, t, n, r) {
		var i = ps();
		r = r === void 0 ? null : r;
		var a = i.memoizedState.inst;
		Jo !== null && r !== null && is(r, Jo.memoizedState.deps) ? i.memoizedState = Hs(t, a, n, r) : (I.flags |= e, i.memoizedState = Hs(1 | t, a, n, r));
	}
	function Ks(e, t) {
		Ws(8390656, 8, e, t);
	}
	function qs(e, t) {
		Gs(2048, 8, e, t);
	}
	function Js(e) {
		I.flags |= 4;
		var t = I.updateQueue;
		if (t === null) t = ms(), I.updateQueue = t, t.events = [e];
		else {
			var n = t.events;
			n === null ? t.events = [e] : n.push(e);
		}
	}
	function Ys(e) {
		var t = ps().memoizedState;
		return Js({
			ref: t,
			nextImpl: e
		}), function() {
			if (ld & 2) throw Error(i(440));
			return t.impl.apply(void 0, arguments);
		};
	}
	function Xs(e, t) {
		return Gs(4, 2, e, t);
	}
	function Zs(e, t) {
		return Gs(4, 4, e, t);
	}
	function Qs(e, t) {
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
	function $s(e, t, n) {
		n = n == null ? null : n.concat([e]), Gs(4, 4, Qs.bind(null, t, e), n);
	}
	function ec() {}
	function tc(e, t) {
		var n = ps();
		t = t === void 0 ? null : t;
		var r = n.memoizedState;
		return t !== null && is(t, r[1]) ? r[0] : (n.memoizedState = [e, t], e);
	}
	function nc(e, t) {
		var n = ps();
		t = t === void 0 ? null : t;
		var r = n.memoizedState;
		if (t !== null && is(t, r[1])) return r[0];
		if (r = e(), Qo) {
			ot(!0);
			try {
				e();
			} finally {
				ot(!1);
			}
		}
		return n.memoizedState = [r, t], r;
	}
	function rc(e, t, n) {
		return n === void 0 || qo & 1073741824 && !(R & 261930) ? e.memoizedState = t : (e.memoizedState = n, e = Wd(), I.lanes |= e, vd |= e, n);
	}
	function ic(e, t, n, r) {
		return qr(n, t) ? n : jo.current === null ? !(qo & 106) || qo & 1073741824 && !(R & 261930) ? (Bc = !0, e.memoizedState = n) : (e = Wd(), I.lanes |= e, vd |= e, t) : (e = rc(e, n, r), qr(e, t) || (Bc = !0), e);
	}
	function ac(e, t, n, r, i) {
		var a = Se.p;
		Se.p = a !== 0 && 8 > a ? a : 8;
		var o = k.T, s = {};
		s.types = o === null ? null : o.types, k.T = s, _c(e, !1, t, n);
		try {
			var c = i(), l = k.S;
			l !== null && l(s, c), typeof c == "object" && c && typeof c.then == "function" ? gc(e, t, Ja(c, r), Ud(e)) : gc(e, t, r, Ud(e));
		} catch (n) {
			gc(e, t, {
				then: function() {},
				status: "rejected",
				reason: n
			}, Ud());
		} finally {
			Se.p = a, o !== null && s.types !== null && (o.types = s.types), k.T = o;
		}
	}
	function oc() {}
	function sc(e, t, n, r) {
		if (e.tag !== 5) throw Error(i(476));
		var a = cc(e).queue;
		ac(e, a, t, Ce, n === null ? oc : function() {
			return lc(e), n(r);
		});
	}
	function cc(e) {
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
				lastRenderedReducer: vs,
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
				lastRenderedReducer: vs,
				lastRenderedState: n
			},
			next: null
		}, e.memoizedState = t, e = e.alternate, e !== null && (e.memoizedState = t), t;
	}
	function lc(e) {
		var t = cc(e);
		t.next === null && (t = e.alternate.memoizedState), gc(e, t.next.queue, {}, Ud());
	}
	function uc() {
		return Aa(_h);
	}
	function dc() {
		return ps().memoizedState;
	}
	function fc() {
		return ps().memoizedState;
	}
	function pc(e) {
		for (var t = e.return; t !== null;) {
			switch (t.tag) {
				case 24:
				case 3:
					var n = Ud();
					e = So(n);
					var r = Co(t, e, n);
					r !== null && (Kd(r, t, n), wo(r, t, n)), t = { cache: La() }, e.payload = t;
					return;
			}
			t = t.return;
		}
	}
	function mc(e, t, n) {
		var r = Ud();
		n = {
			lane: r,
			revertLane: 0,
			gesture: null,
			action: n,
			hasEagerState: !1,
			eagerState: null,
			next: null
		}, vc(e) ? yc(t, n) : (n = Mi(e, t, n, r), n !== null && (Kd(n, e, r), bc(n, t, r)));
	}
	function hc(e, t, n) {
		gc(e, t, n, Ud());
	}
	function gc(e, t, n, r) {
		var i = {
			lane: r,
			revertLane: 0,
			gesture: null,
			action: n,
			hasEagerState: !1,
			eagerState: null,
			next: null
		};
		if (vc(e)) yc(t, i);
		else {
			var a = e.alternate;
			if (e.lanes === 0 && (a === null || a.lanes === 0) && (a = t.lastRenderedReducer, a !== null)) try {
				var o = t.lastRenderedState, s = a(o, n);
				if (i.hasEagerState = !0, i.eagerState = s, qr(s, o)) return ji(e, t, i, 0), ud === null && Ai(), !1;
			} catch {}
			if (n = Mi(e, t, i, r), n !== null) return Kd(n, e, r), bc(n, t, r), !0;
		}
		return !1;
	}
	function _c(e, t, n, r) {
		if (r = {
			lane: 2,
			revertLane: Gf(),
			gesture: null,
			action: r,
			hasEagerState: !1,
			eagerState: null,
			next: null
		}, vc(e)) {
			if (t) throw Error(i(479));
		} else t = Mi(e, n, r, 2), t !== null && Kd(t, e, 2);
	}
	function vc(e) {
		var t = e.alternate;
		return e === I || t !== null && t === I;
	}
	function yc(e, t) {
		Zo = Xo = !0;
		var n = e.pending;
		n === null ? t.next = t : (t.next = n.next, n.next = t), e.pending = t;
	}
	function bc(e, t, n) {
		if (n & 4194048) {
			var r = t.lanes;
			r &= e.pendingLanes, n |= r, t.lanes = n, A(e, n);
		}
	}
	var xc = {
		readContext: Aa,
		use: gs,
		useCallback: rs,
		useContext: rs,
		useEffect: rs,
		useImperativeHandle: rs,
		useLayoutEffect: rs,
		useInsertionEffect: rs,
		useMemo: rs,
		useReducer: rs,
		useRef: rs,
		useState: rs,
		useDebugValue: rs,
		useDeferredValue: rs,
		useTransition: rs,
		useSyncExternalStore: rs,
		useId: rs,
		useHostTransitionStatus: rs,
		useFormState: rs,
		useActionState: rs,
		useOptimistic: rs,
		useMemoCache: rs,
		useCacheRefresh: rs,
		useEffectEvent: rs
	}, Sc = {
		readContext: Aa,
		use: gs,
		useCallback: function(e, t) {
			return fs().memoizedState = [e, t === void 0 ? null : t], e;
		},
		useContext: Aa,
		useEffect: Ks,
		useImperativeHandle: function(e, t, n) {
			n = n == null ? null : n.concat([e]), Ws(4194308, 4, Qs.bind(null, t, e), n);
		},
		useLayoutEffect: function(e, t) {
			return Ws(4194308, 4, e, t);
		},
		useInsertionEffect: function(e, t) {
			Ws(4, 2, e, t);
		},
		useMemo: function(e, t) {
			var n = fs();
			t = t === void 0 ? null : t;
			var r = e();
			if (Qo) {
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
			var r = fs();
			if (n !== void 0) {
				var i = n(t);
				if (Qo) {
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
			}, r.queue = e, e = e.dispatch = mc.bind(null, I, e), [r.memoizedState, e];
		},
		useRef: function(e) {
			var t = fs();
			return e = { current: e }, t.memoizedState = e;
		},
		useState: function(e) {
			e = Os(e);
			var t = e.queue, n = hc.bind(null, I, t);
			return t.dispatch = n, [e.memoizedState, n];
		},
		useDebugValue: ec,
		useDeferredValue: function(e, t) {
			return rc(fs(), e, t);
		},
		useTransition: function() {
			var e = Os(!1);
			return e = ac.bind(null, I, e.queue, !0, !1), fs().memoizedState = e, [!1, e];
		},
		useSyncExternalStore: function(e, t, n) {
			var r = I, a = fs();
			if (F) {
				if (n === void 0) throw Error(i(407));
				n = n();
			} else {
				if (n = t(), ud === null) throw Error(i(349));
				R & 127 || Cs(r, t, n);
			}
			a.memoizedState = n;
			var o = {
				value: n,
				getSnapshot: t
			};
			return a.queue = o, Ks(Ts.bind(null, r, o, e), [e]), r.flags |= 2048, Hs(9, { destroy: void 0 }, ws.bind(null, r, o, n, t), null), n;
		},
		useId: function() {
			var e = fs(), t = ud.identifierPrefix;
			if (F) {
				var n = na, r = ta;
				n = (r & ~(1 << 32 - st(r) - 1)).toString(32) + n, t = "_" + t + "R_" + n, n = $o++, 0 < n && (t += "H" + n.toString(32)), t += "_";
			} else n = ns++, t = "_" + t + "r_" + n.toString(32) + "_";
			return e.memoizedState = t;
		},
		useHostTransitionStatus: uc,
		useFormState: Ls,
		useActionState: Ls,
		useOptimistic: function(e) {
			var t = fs();
			t.memoizedState = t.baseState = e;
			var n = {
				pending: null,
				lanes: 0,
				dispatch: null,
				lastRenderedReducer: null,
				lastRenderedState: null
			};
			return t.queue = n, t = _c.bind(null, I, !0, n), n.dispatch = t, [e, t];
		},
		useMemoCache: _s,
		useCacheRefresh: function() {
			return fs().memoizedState = pc.bind(null, I);
		},
		useEffectEvent: function(e) {
			var t = fs(), n = { impl: e };
			return t.memoizedState = n, function() {
				if (ld & 2) throw Error(i(440));
				return n.impl.apply(void 0, arguments);
			};
		}
	}, Cc = {
		readContext: Aa,
		use: gs,
		useCallback: tc,
		useContext: Aa,
		useEffect: qs,
		useImperativeHandle: $s,
		useInsertionEffect: Xs,
		useLayoutEffect: Zs,
		useMemo: nc,
		useReducer: ys,
		useRef: Us,
		useState: function() {
			return ys(vs);
		},
		useDebugValue: ec,
		useDeferredValue: function(e, t) {
			return ic(ps(), Jo.memoizedState, e, t);
		},
		useTransition: function() {
			var e = ys(vs)[0], t = ps().memoizedState;
			return [typeof e == "boolean" ? e : hs(e), t];
		},
		useSyncExternalStore: Ss,
		useId: dc,
		useHostTransitionStatus: uc,
		useFormState: Rs,
		useActionState: Rs,
		useOptimistic: function(e, t) {
			return ks(ps(), Jo, e, t);
		},
		useMemoCache: _s,
		useCacheRefresh: fc,
		useEffectEvent: Ys
	}, wc = {
		readContext: Aa,
		use: gs,
		useCallback: tc,
		useContext: Aa,
		useEffect: qs,
		useImperativeHandle: $s,
		useInsertionEffect: Xs,
		useLayoutEffect: Zs,
		useMemo: nc,
		useReducer: xs,
		useRef: Us,
		useState: function() {
			return xs(vs);
		},
		useDebugValue: ec,
		useDeferredValue: function(e, t) {
			var n = ps();
			return Jo === null ? rc(n, e, t) : ic(n, Jo.memoizedState, e, t);
		},
		useTransition: function() {
			var e = xs(vs)[0], t = ps().memoizedState;
			return [typeof e == "boolean" ? e : hs(e), t];
		},
		useSyncExternalStore: Ss,
		useId: dc,
		useHostTransitionStatus: uc,
		useFormState: Vs,
		useActionState: Vs,
		useOptimistic: function(e, t) {
			var n = ps();
			return Jo === null ? (n.baseState = e, [e, n.queue.dispatch]) : ks(n, Jo, e, t);
		},
		useMemoCache: _s,
		useCacheRefresh: fc,
		useEffectEvent: Ys
	};
	function Tc(e, t, n, r) {
		t = e.memoizedState, n = n(r, t), n = n == null ? t : D({}, t, n), e.memoizedState = n, e.lanes === 0 && (e.updateQueue.baseState = n);
	}
	var Ec = {
		enqueueSetState: function(e, t, n) {
			e = e._reactInternals;
			var r = Ud(), i = So(r);
			i.payload = t, n != null && (i.callback = n), t = Co(e, i, r), t !== null && (Kd(t, e, r), wo(t, e, r));
		},
		enqueueReplaceState: function(e, t, n) {
			e = e._reactInternals;
			var r = Ud(), i = So(r);
			i.tag = 1, i.payload = t, n != null && (i.callback = n), t = Co(e, i, r), t !== null && (Kd(t, e, r), wo(t, e, r));
		},
		enqueueForceUpdate: function(e, t) {
			e = e._reactInternals;
			var n = Ud(), r = So(n);
			r.tag = 2, t != null && (r.callback = t), t = Co(e, r, n), t !== null && (Kd(t, e, n), wo(t, e, n));
		}
	};
	function Dc(e, t, n, r, i, a, o) {
		return e = e.stateNode, typeof e.shouldComponentUpdate == "function" ? e.shouldComponentUpdate(r, a, o) : t.prototype && t.prototype.isPureReactComponent ? !Jr(n, r) || !Jr(i, a) : !0;
	}
	function Oc(e, t, n, r) {
		e = t.state, typeof t.componentWillReceiveProps == "function" && t.componentWillReceiveProps(n, r), typeof t.UNSAFE_componentWillReceiveProps == "function" && t.UNSAFE_componentWillReceiveProps(n, r), t.state !== e && Ec.enqueueReplaceState(t, t.state, null);
	}
	function kc(e, t) {
		var n = t;
		if ("ref" in t) for (var r in n = {}, t) r !== "ref" && (n[r] = t[r]);
		if (e = e.defaultProps) for (var i in n === t && (n = D({}, n)), e) n[i] === void 0 && (n[i] = e[i]);
		return n;
	}
	function Ac(e) {
		Ei(e);
	}
	function jc(e) {
		console.error(e);
	}
	function Mc(e) {
		Ei(e);
	}
	function Nc(e, t) {
		try {
			var n = e.onUncaughtError;
			n(t.value, { componentStack: t.stack });
		} catch (e) {
			setTimeout(function() {
				throw e;
			});
		}
	}
	function Pc(e, t, n) {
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
	function Fc(e, t, n) {
		return n = So(n), n.tag = 3, n.payload = { element: null }, n.callback = function() {
			Nc(e, t);
		}, n;
	}
	function Ic(e) {
		return e = So(e), e.tag = 3, e;
	}
	function Lc(e, t, n, r) {
		var i = n.type.getDerivedStateFromError;
		if (typeof i == "function") {
			var a = r.value;
			e.payload = function() {
				return i(a);
			}, e.callback = function() {
				Pc(t, n, r);
			};
		}
		var o = n.stateNode;
		o !== null && typeof o.componentDidCatch == "function" && (e.callback = function() {
			Pc(t, n, r), typeof i != "function" && (Ad === null ? Ad = /* @__PURE__ */ new Set([this]) : Ad.add(this));
			var e = r.stack;
			this.componentDidCatch(r.value, { componentStack: e === null ? "" : e });
		});
	}
	function Rc(e, t, n, r, a) {
		if (n.flags |= 32768, typeof r == "object" && r && typeof r.then == "function") {
			if (t = n.alternate, t !== null && Da(t, n, a, !0), n = Io.current, n !== null) {
				switch (n.tag) {
					case 31:
					case 13:
					case 19: return Lo === null ? af() : n.alternate === null && _d === 0 && (_d = 3), n.flags &= -257, n.flags |= 65536, n.lanes = a, r === ro ? n.flags |= 16384 : (t = n.updateQueue, t === null ? n.updateQueue = /* @__PURE__ */ new Set([r]) : t.add(r), z(e, r, a)), !1;
					case 22: return n.flags |= 65536, r === ro ? n.flags |= 16384 : (t = n.updateQueue, t === null ? (t = {
						transitions: null,
						markerInstances: null,
						retryQueue: /* @__PURE__ */ new Set([r])
					}, n.updateQueue = t) : (n = t.retryQueue, n === null ? t.retryQueue = /* @__PURE__ */ new Set([r]) : n.add(r)), z(e, r, a)), !1;
				}
				throw Error(i(435, n.tag));
			}
			return z(e, r, a), af(), !1;
		}
		if (F) return t = Io.current, t === null ? (r !== fa && (t = Error(i(423), { cause: r }), ya(qi(t, n))), e = e.current.alternate, e.flags |= 65536, a &= -a, e.lanes |= a, r = qi(r, n), a = Fc(e.stateNode, r, a), To(e, a), _d !== 4 && (_d = 2)) : (!(t.flags & 65536) && (t.flags |= 256), t.flags |= 65536, t.lanes = a, r !== fa && (e = Error(i(422), { cause: r }), ya(qi(e, n)))), !1;
		var o = Error(i(520), { cause: r });
		if (o = qi(o, n), Cd === null ? Cd = [o] : Cd.push(o), _d !== 4 && (_d = 2), t === null) return !0;
		r = qi(r, n), n = t;
		do {
			switch (n.tag) {
				case 3: return n.flags |= 65536, e = a & -a, n.lanes |= e, e = Fc(n.stateNode, r, e), To(n, e), !1;
				case 1:
					if (t = n.type, o = n.stateNode, !(n.flags & 128) && (typeof t.getDerivedStateFromError == "function" || o !== null && typeof o.componentDidCatch == "function" && (Ad === null || !Ad.has(o)))) return n.flags |= 65536, a &= -a, n.lanes |= a, a = Ic(a), Lc(a, e, n, r), To(n, a), !1;
					break;
				case 22: if (n.memoizedState !== null) return n.flags |= 65536, !1;
			}
			n = n.return;
		} while (n !== null);
		return !1;
	}
	var zc = Error(i(461)), Bc = !1;
	function Vc(e, t, n, r) {
		t.child = e === null ? vo(t, null, n, r) : _o(t, e.child, n, r);
	}
	function Hc(e, t, n, r, i) {
		n = n.render;
		var a = t.ref;
		if ("ref" in r) {
			var o = {};
			for (var s in r) s !== "ref" && (o[s] = r[s]);
		} else o = r;
		return ka(t), r = as(e, t, n, o, a, i), s = ls(), e !== null && !Bc ? (us(e, t, i), gl(e, t, i)) : (F && s && aa(t), t.flags |= 1, Vc(e, t, r, i), t.child);
	}
	function Uc(e, t, n, r, i) {
		if (e === null) {
			var a = n.type;
			return typeof a == "function" && !Ri(a) && a.defaultProps === void 0 && n.compare === null ? (t.tag = 15, t.type = a, Wc(e, t, a, r, i)) : (e = Vi(n.type, null, r, t, t.mode, i), e.ref = t.ref, e.return = t, t.child = e);
		}
		if (a = e.child, !_l(e, i)) {
			var o = a.memoizedProps;
			if (n = n.compare, n = n === null ? Jr : n, n(o, r) && e.ref === t.ref) return gl(e, t, i);
		}
		return t.flags |= 1, e = zi(a, r), e.ref = t.ref, e.return = t, t.child = e;
	}
	function Wc(e, t, n, r, i) {
		if (e !== null) {
			var a = e.memoizedProps;
			if (Jr(a, r) && e.ref === t.ref) {
				if (Bc = !1, t.pendingProps = r = a, _l(e, i)) e.flags & 131072 && (Bc = !0);
				else return t.lanes = e.lanes, gl(e, t, i);
			}
		}
		return Qc(e, t, n, r, i);
	}
	function Gc(e, t, n, r) {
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
				return qc(e, t, a, n, r);
			}
			if (n & 536870912) t.memoizedState = {
				baseLanes: 0,
				cachePool: null
			}, e !== null && Qa(t, a === null ? null : a.cachePool), a === null ? Po() : No(t, a), Bo(t);
			else return r = t.lanes = 536870912, qc(e, t, a === null ? n : a.baseLanes | n, n, r);
		} else a === null ? (e !== null && Qa(t, null), Po(), Vo()) : (Qa(t, a.cachePool), No(t, a), Vo(), t.memoizedState = null);
		return Vc(e, t, i, n), t.child;
	}
	function Kc(e, t) {
		return e !== null && e.tag === 22 || t.stateNode !== null || (t.stateNode = {
			_visibility: 1,
			_pendingMarkers: null,
			_retryCache: null,
			_transitions: null
		}), t.sibling;
	}
	function qc(e, t, n, r, i) {
		var a = Za();
		return a = a === null ? null : {
			parent: Ia._currentValue,
			pool: a
		}, t.memoizedState = {
			baseLanes: n,
			cachePool: a
		}, e !== null && Qa(t, null), Po(), Bo(t), e !== null && Da(e, t, r, !0), t.childLanes = i, null;
	}
	function Jc(e, t) {
		return t = sl({
			mode: t.mode,
			children: t.children
		}, e.mode), t.ref = e.ref, e.child = t, t.return = e, t;
	}
	function Yc(e, t, n) {
		return _o(t, e.child, null, n), e = Jc(t, t.pendingProps), e.flags |= 2, Ho(t), t.memoizedState = null, e;
	}
	function Xc(e, t, n) {
		var r = t.pendingProps, a = !!(t.flags & 128);
		if (t.flags &= -129, e === null) {
			if (F) {
				if (r.mode === "hidden") return e = Jc(t, r), t.lanes = 536870912, e.memoizedState = {
					baseLanes: 0,
					cachePool: null
				}, Kc(null, e);
				if (zo(t), (e = la) ? (e = gm(e, da), e = e !== null && e.data === "&" ? e : null, e !== null && (t.memoizedState = {
					dehydrated: e,
					treeContext: ea === null ? null : {
						id: ta,
						overflow: na
					},
					retryLane: 536870912,
					hydrationErrors: null
				}, n = Wi(e), n.return = t, t.child = n, ca = t, la = null)) : e = null, e === null) throw pa(t);
				return t.lanes = 536870912, null;
			}
			return Jc(t, r);
		}
		var o = e.memoizedState;
		if (o !== null) {
			var s = o.dehydrated;
			if (zo(t), a) {
				if (t.flags & 256) t.flags &= -257, t = Yc(e, t, n);
				else if (t.memoizedState !== null) t.child = e.child, t.flags |= 128, t = null;
				else throw Error(i(558));
			} else if (Bc || Da(e, t, n, !1), a = (n & e.childLanes) !== 0, Bc || a) {
				if (jo.current === null) {
					if (r = ud, r !== null && (s = wt(r, n), s !== 0 && s !== o.retryLane)) throw o.retryLane = s, Ni(e, s), Kd(r, e, s), zc;
					af();
				}
				t = Yc(e, t, n);
			} else e = o.treeContext, la = bm(s.nextSibling), ca = t, F = !0, ua = null, da = !1, e !== null && sa(t, e), t = Jc(t, r), t.flags |= 134221824;
			return t;
		}
		return e = zi(e.child, {
			mode: r.mode,
			children: r.children
		}), e.ref = t.ref, t.child = e, e.return = t, e;
	}
	function Zc(e, t) {
		var n = t.ref;
		if (n === null) e !== null && e.ref !== null && (t.flags |= 4194816);
		else {
			if (typeof n != "function" && typeof n != "object") throw Error(i(284));
			(e === null || e.ref !== n) && (t.flags |= 4194816);
		}
	}
	function Qc(e, t, n, r, i) {
		return ka(t), n = as(e, t, n, r, void 0, i), r = ls(), e !== null && !Bc ? (us(e, t, i), gl(e, t, i)) : (F && r && aa(t), t.flags |= 1, Vc(e, t, n, i), t.child);
	}
	function $c(e, t, n, r, i, a) {
		return ka(t), t.updateQueue = null, n = ss(t, r, n, i), os(e), r = ls(), e !== null && !Bc ? (us(e, t, a), gl(e, t, a)) : (F && r && aa(t), t.flags |= 1, Vc(e, t, n, a), t.child);
	}
	function el(e, t, n, r, i) {
		if (ka(t), t.stateNode === null) {
			var a = Ii, o = n.contextType;
			typeof o == "object" && o && (a = Aa(o)), a = new n(r, a), t.memoizedState = a.state !== null && a.state !== void 0 ? a.state : null, a.updater = Ec, t.stateNode = a, a._reactInternals = t, a = t.stateNode, a.props = r, a.state = t.memoizedState, a.refs = {}, bo(t), o = n.contextType, a.context = typeof o == "object" && o ? Aa(o) : Ii, a.state = t.memoizedState, o = n.getDerivedStateFromProps, typeof o == "function" && (Tc(t, n, o, r), a.state = t.memoizedState), typeof n.getDerivedStateFromProps == "function" || typeof a.getSnapshotBeforeUpdate == "function" || typeof a.UNSAFE_componentWillMount != "function" && typeof a.componentWillMount != "function" || (o = a.state, typeof a.componentWillMount == "function" && a.componentWillMount(), typeof a.UNSAFE_componentWillMount == "function" && a.UNSAFE_componentWillMount(), o !== a.state && Ec.enqueueReplaceState(a, a.state, null), Oo(t, r, a, i), Do(), a.state = t.memoizedState), typeof a.componentDidMount == "function" && (t.flags |= 4194308), r = !0;
		} else if (e === null) {
			a = t.stateNode;
			var s = t.memoizedProps, c = kc(n, s);
			a.props = c;
			var l = a.context, u = n.contextType;
			o = Ii, typeof u == "object" && u && (o = Aa(u));
			var d = n.getDerivedStateFromProps;
			u = typeof d == "function" || typeof a.getSnapshotBeforeUpdate == "function", s = t.pendingProps !== s, u || typeof a.UNSAFE_componentWillReceiveProps != "function" && typeof a.componentWillReceiveProps != "function" || (s || l !== o) && Oc(t, a, r, o), yo = !1;
			var f = t.memoizedState;
			a.state = f, Oo(t, r, a, i), Do(), l = t.memoizedState, s || f !== l || yo ? (typeof d == "function" && (Tc(t, n, d, r), l = t.memoizedState), (c = yo || Dc(t, n, c, r, f, l, o)) ? (u || typeof a.UNSAFE_componentWillMount != "function" && typeof a.componentWillMount != "function" || (typeof a.componentWillMount == "function" && a.componentWillMount(), typeof a.UNSAFE_componentWillMount == "function" && a.UNSAFE_componentWillMount()), typeof a.componentDidMount == "function" && (t.flags |= 4194308)) : (typeof a.componentDidMount == "function" && (t.flags |= 4194308), t.memoizedProps = r, t.memoizedState = l), a.props = r, a.state = l, a.context = o, r = c) : (typeof a.componentDidMount == "function" && (t.flags |= 4194308), r = !1);
		} else {
			a = t.stateNode, xo(e, t), o = t.memoizedProps, u = kc(n, o), a.props = u, d = t.pendingProps, f = a.context, l = n.contextType, c = Ii, typeof l == "object" && l && (c = Aa(l)), s = n.getDerivedStateFromProps, (l = typeof s == "function" || typeof a.getSnapshotBeforeUpdate == "function") || typeof a.UNSAFE_componentWillReceiveProps != "function" && typeof a.componentWillReceiveProps != "function" || (o !== d || f !== c) && Oc(t, a, r, c), yo = !1, f = t.memoizedState, a.state = f, Oo(t, r, a, i), Do();
			var p = t.memoizedState;
			o !== d || f !== p || yo || e !== null && e.dependencies !== null && Oa(e.dependencies) ? (typeof s == "function" && (Tc(t, n, s, r), p = t.memoizedState), (u = yo || Dc(t, n, u, r, f, p, c) || e !== null && e.dependencies !== null && Oa(e.dependencies)) ? (l || typeof a.UNSAFE_componentWillUpdate != "function" && typeof a.componentWillUpdate != "function" || (typeof a.componentWillUpdate == "function" && a.componentWillUpdate(r, p, c), typeof a.UNSAFE_componentWillUpdate == "function" && a.UNSAFE_componentWillUpdate(r, p, c)), typeof a.componentDidUpdate == "function" && (t.flags |= 4), typeof a.getSnapshotBeforeUpdate == "function" && (t.flags |= 1024)) : (typeof a.componentDidUpdate != "function" || o === e.memoizedProps && f === e.memoizedState || (t.flags |= 4), typeof a.getSnapshotBeforeUpdate != "function" || o === e.memoizedProps && f === e.memoizedState || (t.flags |= 1024), t.memoizedProps = r, t.memoizedState = p), a.props = r, a.state = p, a.context = c, r = u) : (typeof a.componentDidUpdate != "function" || o === e.memoizedProps && f === e.memoizedState || (t.flags |= 4), typeof a.getSnapshotBeforeUpdate != "function" || o === e.memoizedProps && f === e.memoizedState || (t.flags |= 1024), r = !1);
		}
		return a = r, Zc(e, t), r = !!(t.flags & 128), a || r ? (a = t.stateNode, n = r && typeof n.getDerivedStateFromError != "function" ? null : a.render(), t.flags |= 1, e !== null && r ? (t.child = _o(t, e.child, null, i), t.child = _o(t, null, n, i)) : Vc(e, t, n, i), t.memoizedState = a.state, e = t.child) : e = gl(e, t, i), e;
	}
	function tl(e, t, n, r) {
		return _a(), t.flags |= 256, Vc(e, t, n, r), t.child;
	}
	var nl = {
		dehydrated: null,
		treeContext: null,
		retryLane: 0,
		hydrationErrors: null
	};
	function rl(e) {
		return {
			baseLanes: e,
			cachePool: $a()
		};
	}
	function il(e, t, n) {
		return e = e === null ? 0 : e.childLanes & ~n, t && (e |= xd), e;
	}
	function al(e, t, n) {
		var r = t.pendingProps, i = !1, a = !!(t.flags & 128), o;
		if ((o = a) || (o = e !== null && e.memoizedState === null ? !1 : !!(Uo.current & 2)), o && (i = !0, t.flags &= -129), o = !!(t.flags & 32), t.flags &= -33, e === null) {
			if (F) {
				if (i ? Ro(t) : Vo(), (e = la) ? (e = gm(e, da), e = e !== null && e.data !== "&" ? e : null, e !== null && (t.memoizedState = {
					dehydrated: e,
					treeContext: ea === null ? null : {
						id: ta,
						overflow: na
					},
					retryLane: 536870912,
					hydrationErrors: null
				}, n = Wi(e), n.return = t, t.child = n, ca = t, la = null)) : e = null, e === null) throw pa(t);
				return t.lanes = vm(e) ? 32 : 536870912, null;
			}
			return a = r.children, r = r.fallback, i ? (Vo(), i = t.mode, a = sl({
				mode: "hidden",
				children: a
			}, i), r = Hi(r, i, n, null), a.return = t, r.return = t, a.sibling = r, t.child = a, r = t.child, r.memoizedState = rl(n), r.childLanes = il(e, o, n), t.memoizedState = nl, Kc(null, r)) : (Ro(t), ol(t, a));
		}
		var s = e.memoizedState;
		if (s !== null) {
			var c = s.dehydrated;
			if (c !== null) return ll(e, t, a, o, r, c, s, n);
		}
		return i ? (Vo(), i = r.fallback, a = t.mode, s = e.child, c = s.sibling, r = zi(s, {
			mode: "hidden",
			children: r.children
		}), r.subtreeFlags = s.subtreeFlags & 1206910976, c === null ? (i = Hi(i, a, n, null), i.flags |= 2) : i = zi(c, i), i.return = t, r.return = t, r.sibling = i, t.child = r, Kc(null, r), r = t.child, i = e.child.memoizedState, i === null ? i = rl(n) : (a = i.cachePool, a === null ? a = $a() : (s = Ia._currentValue, a = a.parent === s ? a : {
			parent: s,
			pool: s
		}), i = {
			baseLanes: i.baseLanes | n,
			cachePool: a
		}), r.memoizedState = i, r.childLanes = il(e, o, n), t.memoizedState = nl, Kc(e.child, r)) : (Ro(t), n = e.child, e = n.sibling, n = zi(n, {
			mode: "visible",
			children: r.children
		}), n.return = t, n.sibling = null, e !== null && (o = t.deletions, o === null ? (t.deletions = [e], t.flags |= 16) : o.push(e)), t.child = n, t.memoizedState = null, n);
	}
	function ol(e, t) {
		return t = sl({
			mode: "visible",
			children: t
		}, e.mode), t.return = e, e.child = t;
	}
	function sl(e, t) {
		return e = P(22, e, null, t), e.lanes = 0, e;
	}
	function cl(e, t, n) {
		return _o(t, e.child, null, n), e = ol(t, t.pendingProps.children), e.flags |= 2, t.memoizedState = null, e;
	}
	function ll(e, t, n, r, a, o, s, c) {
		if (n) return t.flags & 256 ? (Ro(t), t.flags &= -257, cl(e, t, c)) : t.memoizedState === null ? (Vo(), o = a.fallback, s = t.mode, a = sl({
			mode: "visible",
			children: a.children
		}, s), o = Hi(o, s, c, null), o.flags |= 2, a.return = t, o.return = t, a.sibling = o, t.child = a, _o(t, e.child, null, c), a = t.child, a.memoizedState = rl(c), a.childLanes = il(e, r, c), t.memoizedState = nl, Kc(null, a)) : (Vo(), t.child = e.child, t.flags |= 128, null);
		if (Ro(t), vm(o)) {
			if (r = o.nextSibling && o.nextSibling.dataset, r) var l = r.dgst;
			return r = l, r !== "" && (a = Error(i(419)), a.stack = "", a.digest = r, ya({
				value: a,
				source: null,
				stack: null
			})), cl(e, t, c);
		}
		if (Bc || Da(e, t, c, !1), r = (c & e.childLanes) !== 0, Bc || r) {
			if (jo.current !== null) return cl(e, t, c);
			if (r = ud, r !== null && (a = wt(r, c), a !== 0 && a !== s.retryLane)) throw s.retryLane = a, Ni(e, a), Kd(r, e, a), zc;
			return _m(o) || af(), cl(e, t, c);
		}
		return _m(o) ? (t.flags |= 192, t.child = e.child, null) : (e = s.treeContext, la = bm(o.nextSibling), ca = t, F = !0, ua = null, da = !1, e !== null && sa(t, e), t = ol(t, a.children), t.flags |= 134221824, t);
	}
	function ul(e, t, n) {
		e.lanes |= t;
		var r = e.alternate;
		r !== null && (r.lanes |= t), Ta(e.return, t, n);
	}
	function dl(e) {
		for (var t = null; e !== null;) {
			var n = e.alternate;
			n !== null && Ko(n) === null && (t = e), e = e.sibling;
		}
		return t;
	}
	function fl(e, t, n, r, i, a) {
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
	function pl(e) {
		var t = e.child;
		for (e.child = null; t !== null;) {
			var n = t.sibling;
			t.sibling = e.child, e.child = t, t = n;
		}
	}
	function ml(e, t, n) {
		var r = t.pendingProps, i = r.revealOrder, a = r.tail;
		r = r.children;
		var o = Uo.current;
		if (t.flags & 128) return Wo(t, o), null;
		var s = !!(o & 2);
		if (s ? (o = o & 1 | 2, t.flags |= 128) : o &= 1, Wo(t, o), i === "backwards" && e !== null ? (pl(e), Vc(e, t, r, n), pl(e)) : Vc(e, t, r, n), r = F ? Zi : 0, !s && e !== null && e.flags & 128) a: for (e = t.child; e !== null;) {
			if (e.tag === 13) e.memoizedState !== null && ul(e, n, t);
			else if (e.tag === 19) ul(e, n, t);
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
				n = dl(t.child), n === null ? (i = t.child, t.child = null) : (i = n.sibling, n.sibling = null, pl(t)), fl(t, !0, i, null, a, r);
				break;
			case "unstable_legacy-backwards":
				for (n = null, i = t.child, t.child = null; i !== null;) {
					if (e = i.alternate, e !== null && Ko(e) === null) {
						t.child = i;
						break;
					}
					e = i.sibling, i.sibling = n, n = i, i = e;
				}
				fl(t, !0, n, null, a, r);
				break;
			case "together":
				fl(t, !1, null, null, void 0, r);
				break;
			case "independent":
				t.memoizedState = null;
				break;
			default: n = dl(t.child), n === null ? (i = t.child, t.child = null) : (i = n.sibling, n.sibling = null), fl(t, !1, i, n, a, r);
		}
		return t.child;
	}
	function hl(e, t, n) {
		var r = t.pendingProps;
		return Ca(t, t.type, r.value), Vc(e, t, r.children, n), t.child;
	}
	function gl(e, t, n) {
		if (e !== null && (t.dependencies = e.dependencies), vd |= t.lanes, (n & t.childLanes) === 0) {
			if (e !== null) {
				if (Da(e, t, n, !1), (n & t.childLanes) === 0) return null;
			} else return null;
		}
		if (e !== null && t.child !== e.child) throw Error(i(153));
		if (t.child !== null) {
			for (e = t.child, n = zi(e, e.pendingProps), t.child = n, n.return = t; e.sibling !== null;) e = e.sibling, n = n.sibling = zi(e, e.pendingProps), n.return = t;
			n.sibling = null;
		}
		return t.child;
	}
	function _l(e, t) {
		return (e.lanes & t) !== 0 || (e = e.dependencies, !!(e !== null && Oa(e)));
	}
	function vl(e, t, n) {
		switch (t.tag) {
			case 3:
				Ne(t, t.stateNode.containerInfo), Ca(t, Ia, e.memoizedState.cache), _a();
				break;
			case 27:
			case 5:
				Fe(t);
				break;
			case 4:
				Ne(t, t.stateNode.containerInfo);
				break;
			case 10:
				Ca(t, t.type, t.memoizedProps.value);
				break;
			case 31:
				if (t.memoizedState !== null) return t.flags |= 128, zo(t), null;
				break;
			case 13:
				var r = t.memoizedState;
				if (r !== null) {
					if (r.dehydrated !== null) return Ro(t), t.flags |= 128, null;
					r = Da(e, t, n, !1);
					var i = t.child.childLanes;
					return r || (n & i) !== 0 ? al(e, t, n) : (Ro(t), e = gl(e, t, n), e === null ? null : e.sibling);
				}
				Ro(t);
				break;
			case 19:
				if (t.flags & 128) return ml(e, t, n);
				if (i = !!(e.flags & 128), r = (n & t.childLanes) !== 0, r ||= (Da(e, t, n, !1), (n & t.childLanes) !== 0), i) {
					if (r) return ml(e, t, n);
					t.flags |= 128;
				}
				if (i = t.memoizedState, i !== null && (i.rendering = null, i.tail = null, i.lastEffect = null), Wo(t, Uo.current), r) break;
				return null;
			case 22: return t.lanes = 0, Gc(e, t, n, t.pendingProps);
			case 24: Ca(t, Ia, e.memoizedState.cache);
		}
		return gl(e, t, n);
	}
	function yl(e, t, n) {
		if (e !== null) {
			if (e.memoizedProps !== t.pendingProps) Bc = !0;
			else {
				if (!_l(e, n) && !(t.flags & 128)) return Bc = !1, vl(e, t, n);
				Bc = !!(e.flags & 131072);
			}
		} else Bc = !1, F && t.flags & 1048576 && ia(t, Zi, t.index);
		switch (t.lanes = 0, t.tag) {
			case 16:
				a: {
					var r = t.pendingProps;
					if (e = oo(t.elementType), t.type = e, typeof e == "function") Ri(e) ? (r = kc(e, r), t.tag = 1, t = el(null, t, e, r, n)) : (t.tag = 0, t = Qc(null, t, e, r, n));
					else {
						if (e != null) {
							var a = e.$$typeof;
							if (a === se) {
								t.tag = 11, t = Hc(null, t, e, r, n);
								break a;
							}
							if (a === ue) {
								t.tag = 14, t = Uc(null, t, e, r, n);
								break a;
							}
							if (a === oe) {
								t.tag = 10, t.type = e, t = hl(null, t, n);
								break a;
							}
						}
						throw t = be(e) || e, Error(i(306, t, ""));
					}
				}
				return t;
			case 0: return Qc(e, t, t.type, t.pendingProps, n);
			case 1: return r = t.type, a = kc(r, t.pendingProps), el(e, t, r, a, n);
			case 3:
				a: {
					if (Ne(t, t.stateNode.containerInfo), e === null) throw Error(i(387));
					r = t.pendingProps;
					var o = t.memoizedState;
					a = o.element, xo(e, t), Oo(t, r, null, n);
					var s = t.memoizedState;
					if (r = s.cache, Ca(t, Ia, r), r !== o.cache && Ea(t, [Ia], n, !0), Do(), r = s.element, o.isDehydrated) {
						if (o = {
							element: r,
							isDehydrated: !1,
							cache: s.cache
						}, t.updateQueue.baseState = o, t.memoizedState = o, t.flags & 256) {
							t = tl(e, t, r, n);
							break a;
						}
						if (r !== a) {
							a = qi(Error(i(424)), t), ya(a), t = tl(e, t, r, n);
							break a;
						}
						switch (e = t.stateNode.containerInfo, e.nodeType) {
							case 9:
								e = e.body;
								break;
							default: e = e.nodeName === "HTML" ? e.ownerDocument.body : e;
						}
						for (la = bm(e.firstChild), ca = t, F = !0, ua = null, da = !0, n = vo(t, null, r, n), t.child = n; n;) n.flags = n.flags & -3 | 134221824, n = n.sibling;
					} else {
						if (_a(), r === a) {
							t = gl(e, t, n);
							break a;
						}
						Vc(e, t, r, n);
					}
					t = t.child;
				}
				return t;
			case 26: return Zc(e, t), e === null ? (n = Um(t.type, null, t.pendingProps, null)) ? t.memoizedState = n : F || (t.stateNode = wp(t.type, t.pendingProps, je.current, t)) : t.memoizedState = Um(t.type, e.memoizedProps, t.pendingProps, e.memoizedState), null;
			case 27: return Fe(t), e === null && F && (r = t.stateNode = Em(t.type, t.pendingProps, je.current), ca = t, da = !0, a = la, Np(t.type) ? (xm = a, la = bm(r.firstChild)) : la = a), Vc(e, t, t.pendingProps.children, n), Zc(e, t), e === null && (t.flags |= 4194304), t.child;
			case 5: return e === null && F && ((a = r = la) && (r = mm(r, t.type, t.pendingProps, da), r === null ? a = !1 : (t.stateNode = r, ca = t, la = bm(r.firstChild), da = !1, a = !0)), a || pa(t)), Fe(t), a = t.type, o = t.pendingProps, s = e === null ? null : e.memoizedProps, r = o.children, Tp(a, o) ? r = null : s !== null && Tp(a, s) && (t.flags |= 32), t.memoizedState !== null && (a = as(e, t, cs, null, null, n), _h._currentValue = a), Zc(e, t), Vc(e, t, r, n), t.child;
			case 6: return e === null && F && ((e = n = la) && (n = hm(n, t.pendingProps, da), n === null ? e = !1 : (t.stateNode = n, ca = t, la = null, e = !0)), e || pa(t)), null;
			case 13: return al(e, t, n);
			case 4: return Ne(t, t.stateNode.containerInfo), r = t.pendingProps, e === null ? t.child = _o(t, null, r, n) : Vc(e, t, r, n), t.child;
			case 11: return Hc(e, t, t.type, t.pendingProps, n);
			case 7: return r = t.pendingProps, Zc(e, t), Vc(e, t, r, n), t.child;
			case 8: return Vc(e, t, t.pendingProps.children, n), t.child;
			case 12: return Vc(e, t, t.pendingProps.children, n), t.child;
			case 10: return hl(e, t, n);
			case 9: return a = t.type._context, r = t.pendingProps.children, ka(t), a = Aa(a), r = r(a), t.flags |= 1, Vc(e, t, r, n), t.child;
			case 14: return Uc(e, t, t.type, t.pendingProps, n);
			case 15: return Wc(e, t, t.type, t.pendingProps, n);
			case 19: return ml(e, t, n);
			case 31: return Xc(e, t, n);
			case 22: return Gc(e, t, n, t.pendingProps);
			case 24: return ka(t), r = Aa(Ia), e === null ? (a = Za(), a === null && (a = ud, o = La(), a.pooledCache = o, o.refCount++, o !== null && (a.pooledCacheLanes |= n), a = o), t.memoizedState = {
				parent: r,
				cache: a
			}, bo(t), Ca(t, Ia, a)) : ((e.lanes & n) !== 0 && (xo(e, t), Oo(t, null, null, n), Do()), a = e.memoizedState, o = t.memoizedState, a.parent === r ? (r = o.cache, Ca(t, Ia, r), r !== a.cache && Ea(t, [Ia], n, !0)) : (a = {
				parent: r,
				cache: r
			}, t.memoizedState = a, t.lanes === 0 && (t.memoizedState = t.updateQueue.baseState = a), Ca(t, Ia, r))), Vc(e, t, t.pendingProps.children, n), t.child;
			case 30: return t.stateNode === null && (t.stateNode = {
				autoName: null,
				paired: null,
				clones: null,
				ref: null
			}), r = t.pendingProps, r.name != null && r.name !== "auto" ? t.flags |= e === null ? 18882560 : 18874368 : F && aa(t), e !== null && e.memoizedProps.name !== r.name ? t.flags |= 4194816 : Zc(e, t), Vc(e, t, r.children, n), t.child;
			case 29: throw t.pendingProps;
		}
		throw Error(i(156, t.tag));
	}
	function bl(e) {
		e.flags |= 4;
	}
	function xl(e, t, n, r, i) {
		var a;
		if ((a = !!(e.mode & 32)) && (a = n === null ? ih(t, r) : ih(t, r) && (r.src !== n.src || r.srcSet !== n.srcSet)), a) {
			if (e.flags |= 16777216, (i & 335544128) === i) {
				if (e.stateNode.complete) e.flags |= 8192;
				else if (tf()) e.flags |= 8192;
				else throw so = ro, to;
			}
		} else e.flags &= -16777217;
	}
	function Sl(e, t) {
		if (t.type !== "stylesheet" || t.state.loading & 4) e.flags &= -16777217;
		else if (e.flags |= 16777216, !ah(t)) {
			if (tf()) e.flags |= 8192;
			else throw so = ro, to;
		}
	}
	function Cl(e, t) {
		t !== null && (e.flags |= 4), e.flags & 16384 && (t = e.tag === 22 ? 536870912 : yt(), e.lanes |= t, Sd |= t);
	}
	function wl(e, t) {
		if (!F) switch (e.tailMode) {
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
	function Tl(e) {
		var t = e.alternate !== null && e.alternate.child === e.child, n = 0, r = 0;
		if (t) for (var i = e.child; i !== null;) n |= i.lanes | i.childLanes, r |= i.subtreeFlags & 1206910976, r |= i.flags & 1206910976, i.return = e, i = i.sibling;
		else for (i = e.child; i !== null;) n |= i.lanes | i.childLanes, r |= i.subtreeFlags, r |= i.flags, i.return = e, i = i.sibling;
		return e.subtreeFlags |= r, e.childLanes = n, t;
	}
	function El(e, t, n) {
		var r = t.pendingProps;
		switch (oa(t), t.tag) {
			case 16:
			case 15:
			case 0:
			case 11:
			case 7:
			case 8:
			case 12:
			case 9:
			case 14: return Tl(t), null;
			case 1: return Tl(t), null;
			case 3: return n = t.stateNode, r = null, e !== null && (r = e.memoizedState.cache), t.memoizedState.cache !== r && (t.flags |= 2048), wa(Ia), Pe(), n.pendingContext && (n.context = n.pendingContext, n.pendingContext = null), (e === null || e.child === null) && (ga(t) ? bl(t) : e === null || e.memoizedState.isDehydrated && !(t.flags & 256) || (t.flags |= 1024, va())), Tl(t), null;
			case 26:
				var a = t.type, o = t.memoizedState;
				return e === null ? (bl(t), o === null ? (Tl(t), xl(t, a, null, r, n)) : (Tl(t), Sl(t, o))) : o ? o === e.memoizedState ? (Tl(t), t.flags &= -16777217) : (bl(t), Tl(t), Sl(t, o)) : (e = e.memoizedProps, e !== r && bl(t), Tl(t), xl(t, a, e, r, n)), null;
			case 27:
				if (Ie(t), n = je.current, a = t.type, e !== null && t.stateNode != null) e.memoizedProps !== r && bl(t);
				else {
					if (!r) {
						if (t.stateNode === null) throw Error(i(166));
						return Tl(t), t.subtreeFlags &= -33554433, null;
					}
					e = ke.current, ga(t) ? ma(t, e) : (e = Em(a, r, n), t.stateNode = e, bl(t));
				}
				return Tl(t), t.subtreeFlags &= -33554433, null;
			case 5:
				if (Ie(t), a = t.type, e !== null && t.stateNode != null) e.memoizedProps !== r && bl(t);
				else {
					if (!r) {
						if (t.stateNode === null) throw Error(i(166));
						return Tl(t), t.subtreeFlags &= -33554433, null;
					}
					if (o = ke.current, ga(t)) ma(t, o);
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
						r && bl(t);
					}
				}
				return Tl(t), t.subtreeFlags &= -33554433, xl(t, t.type, e === null ? null : e.memoizedProps, t.pendingProps, n), null;
			case 6:
				if (e && t.stateNode != null) e.memoizedProps !== r && bl(t);
				else {
					if (typeof r != "string" && t.stateNode === null) throw Error(i(166));
					if (e = je.current, ga(t)) {
						if (e = t.stateNode, n = t.memoizedProps, r = null, a = ca, a !== null) switch (a.tag) {
							case 27:
							case 5: r = a.memoizedProps;
						}
						e[At] = t, e = !!(e.nodeValue === n || r !== null && !0 === r.suppressHydrationWarning || dp(e.nodeValue, n)), e || pa(t, !0);
					} else e = xp(e).createTextNode(r), e[At] = t, t.stateNode = e;
				}
				return Tl(t), null;
			case 31:
				if (n = t.memoizedState, e === null || e.memoizedState !== null) {
					if (r = ga(t), n !== null) {
						if (e === null) {
							if (!r) throw Error(i(318));
							if (e = t.memoizedState, e = e === null ? null : e.dehydrated, !e) throw Error(i(557));
							e[At] = t;
						} else _a(), !(t.flags & 128) && (t.memoizedState = null), t.flags |= 4;
						Tl(t), e = !1;
					} else n = va(), e !== null && e.memoizedState !== null && (e.memoizedState.hydrationErrors = n), e = !0;
					if (!e) return t.flags & 256 ? (Ho(t), t) : (Ho(t), null);
					if (t.flags & 128) throw Error(i(558));
				}
				return Tl(t), null;
			case 13:
				if (r = t.memoizedState, e === null || e.memoizedState !== null && e.memoizedState.dehydrated !== null) {
					if (a = ga(t), r !== null && r.dehydrated !== null) {
						if (e === null) {
							if (!a) throw Error(i(318));
							if (a = t.memoizedState, a = a === null ? null : a.dehydrated, !a) throw Error(i(317));
							a[At] = t;
						} else _a(), !(t.flags & 128) && (t.memoizedState = null), t.flags |= 4;
						Tl(t), a = !1;
					} else a = va(), e !== null && e.memoizedState !== null && (e.memoizedState.hydrationErrors = a), a = !0;
					if (!a) return t.flags & 256 ? (Ho(t), t) : (Ho(t), null);
				}
				return Ho(t), t.flags & 128 ? (t.lanes = n, t) : (n = r !== null, e = e !== null && e.memoizedState !== null, n && (r = t.child, a = null, r.alternate !== null && r.alternate.memoizedState !== null && r.alternate.memoizedState.cachePool !== null && (a = r.alternate.memoizedState.cachePool.pool), o = null, r.memoizedState !== null && r.memoizedState.cachePool !== null && (o = r.memoizedState.cachePool.pool), o !== a && (r.flags |= 2048)), n !== e && n && (t.child.flags |= 8192), Cl(t, t.updateQueue), Tl(t), null);
			case 4: return Pe(), e === null && tp(t.stateNode.containerInfo), t.flags |= 67108864, Tl(t), null;
			case 10: return wa(t.type), Tl(t), null;
			case 19:
				if (Go(t), r = t.memoizedState, r === null) return Tl(t), null;
				if (a = !!(t.flags & 128), o = r.rendering, o === null) {
					if (a) wl(r, !1);
					else {
						if (_d !== 0 || e !== null && e.flags & 128) for (e = t.child; e !== null;) {
							if (o = Ko(e), o !== null) {
								for (t.flags |= 128, wl(r, !1), e = o.updateQueue, t.updateQueue = e, Cl(t, e), t.subtreeFlags = 0, e = n, n = t.child; n !== null;) Bi(n, e), n = n.sibling;
								return Wo(t, Uo.current & 1 | 2), F && ra(t, r.treeForkCount), t.child;
							}
							e = e.sibling;
						}
						r.tail !== null && Ye() > Od && (t.flags |= 128, a = !0, wl(r, !1), t.lanes = 4194304);
					}
				} else {
					if (!a) {
						if (e = Ko(o), e !== null) {
							if (t.flags |= 128, a = !0, e = e.updateQueue, t.updateQueue = e, Cl(t, e), wl(r, !0), r.tail === null && r.tailMode !== "collapsed" && r.tailMode !== "visible" && !o.alternate && !F) return Tl(t), null;
						} else 2 * Ye() - r.renderingStartTime > Od && n !== 536870912 && (t.flags |= 128, a = !0, wl(r, !1), t.lanes = 4194304);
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
					return r.rendering = e, r.tail = e.sibling, r.renderingStartTime = Ye(), e.sibling = null, o = Uo.current, o = a ? o & 1 | 2 : o & 1, r.tailMode === "visible" || r.tailMode === "collapsed" || !n || F ? Wo(t, o) : (n = o, Oe(Io, t), Oe(Uo, n), Lo === null && (Lo = t)), F && ra(t, r.treeForkCount), e;
				}
				return Tl(t), null;
			case 22:
			case 23: return Ho(t), Fo(), r = t.memoizedState !== null, e === null ? r && (t.flags |= 8192) : e.memoizedState !== null !== r && (t.flags |= 8192), r ? n & 536870912 && !(t.flags & 128) && (Tl(t), t.subtreeFlags & 6 && (t.flags |= 8192)) : Tl(t), n = t.updateQueue, n !== null && Cl(t, n.retryQueue), n = null, e !== null && e.memoizedState !== null && e.memoizedState.cachePool !== null && (n = e.memoizedState.cachePool.pool), r = null, t.memoizedState !== null && t.memoizedState.cachePool !== null && (r = t.memoizedState.cachePool.pool), r !== n && (t.flags |= 2048), e !== null && De(Xa), null;
			case 24: return n = null, e !== null && (n = e.memoizedState.cache), t.memoizedState.cache !== n && (t.flags |= 2048), wa(Ia), Tl(t), null;
			case 25: return null;
			case 30: return t.flags |= 33554432, Tl(t), null;
		}
		throw Error(i(156, t.tag));
	}
	function Dl(e, t) {
		switch (oa(t), t.tag) {
			case 1: return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
			case 3: return wa(Ia), Pe(), e = t.flags, e & 65536 && !(e & 128) ? (t.flags = e & -65537 | 128, t) : null;
			case 26:
			case 27:
			case 5: return Ie(t), null;
			case 31:
				if (t.memoizedState !== null) {
					if (Ho(t), t.alternate === null) throw Error(i(340));
					_a();
				}
				return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
			case 13:
				if (Ho(t), e = t.memoizedState, e !== null && e.dehydrated !== null) {
					if (t.alternate === null) throw Error(i(340));
					_a();
				}
				return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
			case 19: return Go(t), e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, e = t.memoizedState, e !== null && (e.rendering = null, e.tail = null), t.flags |= 4, t) : null;
			case 4: return Pe(), null;
			case 10: return wa(t.type), null;
			case 22:
			case 23: return Ho(t), Fo(), e !== null && De(Xa), e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
			case 24: return wa(Ia), null;
			case 25: return null;
			default: return null;
		}
	}
	function Ol(e, t) {
		switch (oa(t), t.tag) {
			case 3:
				wa(Ia), Pe();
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
				t.memoizedState !== null && Ho(t);
				break;
			case 13:
				Ho(t);
				break;
			case 19:
				Go(t);
				break;
			case 10:
				wa(t.type);
				break;
			case 22:
			case 23:
				Ho(t), Fo(), e !== null && De(Xa);
				break;
			case 24: wa(Ia);
		}
	}
	function kl(e, t) {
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
			Ef(t, t.return, e);
		}
	}
	function Al(e, t, n) {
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
								Ef(i, c, e);
							}
						}
					}
					r = r.next;
				} while (r !== a);
			}
		} catch (e) {
			Ef(t, t.return, e);
		}
	}
	function jl(e) {
		var t = e.updateQueue;
		if (t !== null) {
			var n = e.stateNode;
			try {
				Ao(t, n);
			} catch (t) {
				Ef(e, e.return, t);
			}
		}
	}
	function Ml(e, t, n) {
		n.props = kc(e.type, e.memoizedProps), n.state = e.memoizedState;
		try {
			n.componentWillUnmount();
		} catch (n) {
			Ef(e, t, n);
		}
	}
	function Nl(e, t) {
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
			Ef(e, t, n);
		}
	}
	function Pl(e, t) {
		var n = e.ref, r = e.refCleanup;
		if (n !== null) {
			if (typeof r == "function") try {
				r();
			} catch (n) {
				Ef(e, t, n);
			} finally {
				e.refCleanup = null, e = e.alternate, e != null && (e.refCleanup = null);
			}
			else if (typeof n == "function") try {
				n(null);
			} catch (n) {
				Ef(e, t, n);
			}
			else n.current = null;
		}
	}
	function Fl(e, t) {
		if ((e.tag === 5 || e.tag === 27 || e.tag === 6) && e.alternate === null && t !== null) for (var n = 0; n < t.length; n++) dm(e.stateNode, t[n]);
	}
	function Il(e) {
		for (var t = e.return; t !== null && (zl(t) && dm(e.stateNode, t.stateNode), !Rl(t));) t = t.return;
	}
	function Ll(e) {
		for (var t = e.return; t !== null && (zl(t) && fm(e.stateNode, t.stateNode), !Rl(t));) t = t.return;
	}
	function Rl(e) {
		return e.tag === 5 || e.tag === 3 || e.tag === 27;
	}
	function zl(e) {
		return e && e.tag === 7 && e.stateNode !== null;
	}
	function Bl(e) {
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
			Ef(e, e.return, t);
		}
	}
	function Vl(e, t, n) {
		try {
			var r = e.stateNode;
			gp(r, e.type, n, t), r[jt] = t;
		} catch (t) {
			Ef(e, e.return, t);
		}
	}
	function Hl(e) {
		return e.tag === 5 || e.tag === 3 || e.tag === 26 || e.tag === 27 && Np(e.type) || e.tag === 4;
	}
	function Ul(e) {
		a: for (;;) {
			for (; e.sibling === null;) {
				if (e.return === null || Hl(e.return)) return null;
				e = e.return;
			}
			for (e.sibling.return = e.return, e = e.sibling; e.tag !== 5 && e.tag !== 6 && e.tag !== 18;) {
				if (e.tag === 27 && Np(e.type) || e.flags & 2 || e.child === null || e.tag === 4) continue a;
				e.child.return = e, e = e.child;
			}
			if (!(e.flags & 2)) return e.stateNode;
		}
	}
	function Wl(e, t, n, r) {
		var i = e.tag;
		if (i === 5 || i === 6) i = e.stateNode, t ? (n.nodeType === 9 ? n.body : n.nodeName === "HTML" ? n.ownerDocument.body : n).insertBefore(i, t) : (t = n.nodeType === 9 ? n.body : n.nodeName === "HTML" ? n.ownerDocument.body : n, t.appendChild(i), n = n._reactRootContainer, n != null || t.onclick !== null || (t.onclick = En)), Fl(e, r), $t = !0;
		else if (i !== 4 && (i === 27 && (Fl(e, r), r = null, Np(e.type) && (n = e.stateNode, t = null)), e = e.child, e !== null)) for (Wl(e, t, n, r), e = e.sibling; e !== null;) Wl(e, t, n, r), e = e.sibling;
	}
	function Gl(e, t, n, r) {
		var i = e.tag;
		if (i === 5 || i === 6) i = e.stateNode, t ? n.insertBefore(i, t) : n.appendChild(i), Fl(e, r), $t = !0;
		else if (i !== 4 && (i === 27 && (Fl(e, r), r = null, Np(e.type) && (n = e.stateNode)), e = e.child, e !== null)) for (Gl(e, t, n, r), e = e.sibling; e !== null;) Gl(e, t, n, r), e = e.sibling;
	}
	function Kl(e) {
		var t = e.stateNode, n = e.memoizedProps;
		try {
			for (var r = e.type, i = t.attributes; i.length;) t.removeAttributeNode(i[0]);
			mp(t, r, n), t[At] = e, t[jt] = n;
		} catch (t) {
			Ef(e, e.return, t);
		}
	}
	var ql = !1, Jl = null;
	function Yl(e) {
		(e.tag === 30 || e.subtreeFlags & 33554432) && (ql = !0);
	}
	var Xl = null;
	function Zl() {
		var e = Xl;
		return Xl = null, e;
	}
	var Ql = 0;
	function $l(e, t, n, r, i) {
		return Ql = 0, eu(e.child, t, n, r, i);
	}
	function eu(e, t, n, r, i) {
		for (var a = !1; e !== null;) {
			if (e.tag === 5) {
				var o = e.stateNode;
				if (r !== null) {
					var s = zp(o);
					r.push(s), s.view && (a = !0);
				} else a || zp(o).view && (a = !0);
				ql = !0, Ip(o, Ql === 0 ? t : t + "_" + Ql, n), Ql++;
			} else e.tag === 22 && e.memoizedState !== null || e.tag === 30 && i || eu(e.child, t, n, r, i) && (a = !0);
			e = e.sibling;
		}
		return a;
	}
	function tu(e, t) {
		for (; e !== null;) e.tag === 5 ? Lp(e.stateNode, e.memoizedProps) : e.tag === 22 && e.memoizedState !== null || e.tag === 30 && t || tu(e.child, t), e = e.sibling;
	}
	function nu(e) {
		if (e.subtreeFlags & 18874368) for (e = e.child; e !== null;) {
			if ((e.tag !== 22 || e.memoizedState === null) && (nu(e), e.tag === 30 && e.flags & 18874368 && e.stateNode.paired)) {
				var t = e.memoizedProps;
				if (t.name == null || t.name === "auto") throw Error(i(544));
				var n = t.name;
				t = Ti(t.default, t.share), t !== "none" && ($l(e, n, t, null, !1) || tu(e.child, !1));
			}
			e = e.sibling;
		}
	}
	function ru(e, t) {
		if (e.tag === 30) {
			var n = e.stateNode, r = e.memoizedProps, i = Ci(r, n), a = Ti(r.default, n.paired ? r.share : r.enter);
			a === "none" ? nu(e) : $l(e, i, a, null, !1) ? (nu(e), n.paired || t || Gd(e, r.onEnter)) : tu(e.child, !1);
		} else if (e.subtreeFlags & 33554432) for (e = e.child; e !== null;) ru(e, t), e = e.sibling;
		else nu(e);
	}
	function iu(e) {
		if (Jl !== null && Jl.size !== 0) {
			var t = Jl;
			if (e.subtreeFlags & 18874368) for (e = e.child; e !== null;) {
				if (e.tag !== 22 || e.memoizedState === null) {
					if (e.tag === 30 && e.flags & 18874368) {
						var n = e.memoizedProps, r = n.name;
						if (r != null && r !== "auto") {
							var i = t.get(r);
							if (i !== void 0) {
								var a = Ti(n.default, n.share);
								if (a !== "none" && ($l(e, r, a, null, !1) ? (a = e.stateNode, i.paired = a, a.paired = i, Gd(e, n.onShare)) : tu(e.child, !1)), t.delete(r), t.size === 0) break;
							}
						}
					}
					iu(e);
				}
				e = e.sibling;
			}
		}
	}
	function au(e) {
		if (e.tag === 30) {
			var t = e.memoizedProps, n = Ci(t, e.stateNode), r = Jl === null ? void 0 : Jl.get(n), i = Ti(t.default, r === void 0 ? t.exit : t.share);
			i !== "none" && ($l(e, n, i, null, !1) ? r === void 0 ? Gd(e, t.onExit) : (i = e.stateNode, r.paired = i, i.paired = r, Jl.delete(n), Gd(e, t.onShare)) : tu(e.child, !1)), Jl !== null && iu(e);
		} else if (e.subtreeFlags & 33554432) for (e = e.child; e !== null;) au(e), e = e.sibling;
		else Jl !== null && iu(e);
	}
	function ou(e) {
		for (e = e.child; e !== null;) {
			if (e.tag === 30) {
				var t = e.memoizedProps, n = Ci(t, e.stateNode);
				t = Ti(t.default, t.update), e.flags &= -5, t !== "none" && $l(e, n, t, e.memoizedState = [], !1);
			} else e.subtreeFlags & 33554432 && ou(e);
			e = e.sibling;
		}
	}
	function su(e) {
		if (e.subtreeFlags & 18874368) for (e = e.child; e !== null;) {
			if (e.tag !== 22 || e.memoizedState === null) {
				if (e.tag === 30 && e.flags & 18874368) {
					var t = e.stateNode;
					t.paired !== null && (t.paired = null, tu(e.child, !1));
				}
				su(e);
			}
			e = e.sibling;
		}
	}
	function cu(e) {
		if (e.tag === 30) e.stateNode.paired = null, tu(e.child, !1), su(e);
		else if (e.subtreeFlags & 33554432) for (e = e.child; e !== null;) cu(e), e = e.sibling;
		else su(e);
	}
	function lu(e) {
		for (e = e.child; e !== null;) e.tag === 30 ? tu(e.child, !1) : e.subtreeFlags & 33554432 && lu(e), e = e.sibling;
	}
	function uu(e, t, n, r, i, a, o) {
		for (var s = !1; t !== null;) {
			if (t.tag === 5) {
				var c = t.stateNode;
				if (a !== null && Ql < a.length) {
					var l = a[Ql], u = zp(c);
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
				e.flags & 4 && Ip(c, Ql === 0 ? n : n + "_" + Ql, i), s && e.flags & 4 || (Xl === null && (Xl = []), Xl.push(c, Ql === 0 ? r : r + "_" + Ql, t.memoizedProps)), Ql++;
			} else (t.tag !== 22 || t.memoizedState === null) && (t.tag === 30 && o ? e.flags |= t.flags & 32 : uu(e, t.child, n, r, i, a, o) && (s = !0));
			t = t.sibling;
		}
		return s;
	}
	function du(e, t) {
		for (e = e.child; e !== null;) {
			if (e.tag === 30) {
				var n = e.memoizedProps, r = e.stateNode, i = Ci(n, r), a = Ti(n.default, n.update);
				if (t) {
					r = r.clones;
					var o = r === null ? null : r.map(Bp);
				} else o = e.memoizedState, e.memoizedState = null;
				r = e;
				var s = e.child;
				Ql = 0, i = uu(r, s, i, i, a, o, !1), e.flags & 4 && i && (t || Gd(e, n.onUpdate));
			} else e.subtreeFlags & 33554432 && du(e, t);
			e = e.sibling;
		}
	}
	var fu = !1, pu = !1, mu = !1, hu = !1, gu = typeof WeakSet == "function" ? WeakSet : Set, _u = null, vu = !1, yu = !1, bu = !1, xu = !1;
	function Su(e, t, n) {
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
		}, Eh = !1, n = (n & 335544064) === n, _u = t, t = n ? 9270 : 1024; _u !== null;) {
			if (e = _u, n && (r = e.deletions, r !== null)) for (a = 0; a < r.length; a++) n && au(r[a]);
			if (e.alternate === null && e.flags & 2) n && Yl(e), Cu(n);
			else {
				if (e.tag === 22) {
					if (r = e.alternate, e.memoizedState !== null) {
						r !== null && r.memoizedState === null && n && au(r), Cu(n);
						continue;
					}
					if (r !== null && r.memoizedState !== null) {
						n && Yl(e), Cu(n);
						continue;
					}
				}
				r = e.child, (e.subtreeFlags & t) !== 0 && r !== null ? (r.return = e, _u = r) : (n && ou(e), Cu(n));
			}
		}
		Jl = null;
	}
	function Cu(e) {
		for (; _u !== null;) {
			var t = _u, n = e, r = t.alternate, a = t.flags;
			switch (t.tag) {
				case 0:
				case 11:
				case 15: break;
				case 1:
					if (a & 1024 && r !== null) {
						n = void 0, a = r.memoizedProps, r = r.memoizedState;
						var o = t.stateNode;
						try {
							var s = kc(t.type, a);
							n = o.getSnapshotBeforeUpdate(s, r), o.__reactInternalSnapshotBeforeUpdate = n;
						} catch (e) {
							Ef(t, t.return, e);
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
					n && r !== null && (n = Ci(r.memoizedProps, r.stateNode), a = t.memoizedProps, a = Ti(a.default, a.update), a !== "none" && $l(r, n, a, r.memoizedState = [], !0));
					break;
				default: if (a & 1024) throw Error(i(163));
			}
			if (r = t.sibling, r !== null) {
				r.return = t.return, _u = r;
				break;
			}
			_u = t.return;
		}
	}
	function wu(e, t, n) {
		var r = n.flags;
		switch (n.tag) {
			case 0:
			case 11:
			case 15:
				Wu(e, n), r & 4 && kl(5, n);
				break;
			case 1:
				if (Wu(e, n), r & 4) {
					if (e = n.stateNode, t === null) try {
						e.componentDidMount();
					} catch (e) {
						Ef(n, n.return, e);
					}
					else {
						var i = kc(n.type, t.memoizedProps);
						t = t.memoizedState;
						try {
							e.componentDidUpdate(i, t, e.__reactInternalSnapshotBeforeUpdate);
						} catch (e) {
							Ef(n, n.return, e);
						}
					}
				}
				r & 64 && jl(n), r & 512 && Nl(n, n.return);
				break;
			case 3:
				if (Wu(e, n), r & 64 && (e = n.updateQueue, e !== null)) {
					if (t = null, n.child !== null) switch (n.child.tag) {
						case 27:
						case 5:
							t = n.child.stateNode;
							break;
						case 1: t = n.child.stateNode;
					}
					try {
						Ao(e, t);
					} catch (e) {
						Ef(n, n.return, e);
					}
				}
				break;
			case 27: t === null && r & 4 && Kl(n);
			case 26:
			case 5:
				Wu(e, n), t === null && r & 4 && Bl(n), r & 512 && Nl(n, n.return);
				break;
			case 12:
				Wu(e, n);
				break;
			case 31:
				Wu(e, n), r & 4 && Nu(e, n);
				break;
			case 13:
				Wu(e, n), r & 4 && Pu(e, n), r & 64 && (e = n.memoizedState, e !== null && (e = e.dehydrated, e !== null && (n = Of.bind(null, n), ym(e, n))));
				break;
			case 22:
				if (r = n.memoizedState !== null || fu, !r) {
					var a = t !== null && t.memoizedState !== null || pu;
					t = fu, i = pu, fu = r, (pu = a) && !i ? (r = 2, n.subtreeFlags & 8772 && (r |= 1), Ku(e, n, r)) : Wu(e, n), fu = t, pu = i;
				}
				break;
			case 30:
				Wu(e, n), r & 512 && Nl(n, n.return);
				break;
			case 7: r & 512 && Nl(n, n.return);
			default: Wu(e, n);
		}
	}
	function Tu(e, t) {
		for (e = e.child; e !== null;) Eu(e, t), e = e.sibling;
	}
	function Eu(e, t) {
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
					Ef(e, e.return, t);
				}
				Du(e, t);
				break;
			case 6:
				try {
					e.stateNode.nodeValue = t ? "" : e.memoizedProps, $t = !0;
				} catch (t) {
					Ef(e, e.return, t);
				}
				break;
			case 18:
				try {
					var s = e.stateNode;
					t ? Fp(s, !0) : Fp(e.stateNode, !1);
				} catch (t) {
					Ef(e, e.return, t);
				}
				break;
			case 22:
			case 23:
				e.memoizedState === null && Tu(e, t);
				break;
			default: Tu(e, t);
		}
	}
	function Du(e, t) {
		if (e.subtreeFlags & 67108864) for (e = e.child; e !== null;) {
			a: {
				var n = e, r = t;
				switch (n.tag) {
					case 4:
						Eu(n, r);
						break a;
					case 22:
						n.memoizedState === null && Du(n, r);
						break a;
					default: Du(n, r);
				}
			}
			e = e.sibling;
		}
	}
	function Ou(e) {
		var t = e.alternate;
		t !== null && (e.alternate = null, Ou(t)), e.child = null, e.deletions = null, e.sibling = null, e.tag === 5 && (t = e.stateNode, t !== null && zt(t)), e.stateNode = null, e.return = null, e.dependencies = null, e.memoizedProps = null, e.memoizedState = null, e.pendingProps = null, e.stateNode = null, e.updateQueue = null;
	}
	var ku = null, Au = !1;
	function ju(e, t, n) {
		for (n = n.child; n !== null;) Mu(e, t, n), n = n.sibling;
	}
	function Mu(e, t, n) {
		if (at && typeof at.onCommitFiberUnmount == "function") try {
			at.onCommitFiberUnmount(it, n);
		} catch {}
		switch (n.tag) {
			case 26:
				pu || Pl(n, t), ju(e, t, n), n.memoizedState ? n.memoizedState.count-- : n.stateNode && !pu && (n = n.stateNode, n.parentNode.removeChild(n));
				break;
			case 27:
				pu || Pl(n, t), Ll(n);
				var r = ku, i = Au;
				Np(n.type) && (ku = n.stateNode, Au = !1), ju(e, t, n), Dm(n.stateNode, n.type, n.memoizedProps), ku = r, Au = i;
				break;
			case 5: pu || Pl(n, t), Ll(n);
			case 6:
				if (n.tag === 6 && Ll(n), r = ku, i = Au, ku = null, ju(e, t, n), ku = r, Au = i, ku !== null) {
					if (Au) try {
						(ku.nodeType === 9 ? ku.body : ku.nodeName === "HTML" ? ku.ownerDocument.body : ku).removeChild(n.stateNode), $t = !0;
					} catch (e) {
						Ef(n, t, e);
					}
					else try {
						ku.removeChild(n.stateNode), $t = !0;
					} catch (e) {
						Ef(n, t, e);
					}
				}
				break;
			case 18:
				ku !== null && (Au ? (e = ku, Pp(e.nodeType === 9 ? e.body : e.nodeName === "HTML" ? e.ownerDocument.body : e, n.stateNode), Qh(e)) : Pp(ku, n.stateNode));
				break;
			case 4:
				r = ku, i = Au, ku = n.stateNode.containerInfo, Au = !0, ju(e, t, n), ku = r, Au = i;
				break;
			case 0:
			case 11:
			case 14:
			case 15:
				Al(2, n, t), pu || Al(4, n, t), ju(e, t, n);
				break;
			case 1:
				pu || (Pl(n, t), r = n.stateNode, typeof r.componentWillUnmount == "function" && Ml(n, t, r)), ju(e, t, n);
				break;
			case 21:
				ju(e, t, n);
				break;
			case 22:
				pu = (r = pu) || n.memoizedState !== null, ju(e, t, n), pu = r;
				break;
			case 30:
				Pl(n, t), ju(e, t, n);
				break;
			case 7:
				pu || Pl(n, t), ju(e, t, n);
				break;
			default: ju(e, t, n);
		}
	}
	function Nu(e, t) {
		if (t.memoizedState === null && (e = t.alternate, e !== null && (e = e.memoizedState, e !== null))) {
			e = e.dehydrated;
			try {
				Qh(e);
			} catch (e) {
				Ef(t, t.return, e);
			}
		}
	}
	function Pu(e, t) {
		if (t.memoizedState === null && (e = t.alternate, e !== null && (e = e.memoizedState, e !== null && (e = e.dehydrated, e !== null)))) try {
			Qh(e);
		} catch (e) {
			Ef(t, t.return, e);
		}
	}
	function Fu(e) {
		switch (e.tag) {
			case 31:
			case 13:
			case 19:
				var t = e.stateNode;
				return t === null && (t = e.stateNode = new gu()), t;
			case 22: return e = e.stateNode, t = e._retryCache, t === null && (t = e._retryCache = new gu()), t;
			default: throw Error(i(435, e.tag));
		}
	}
	function Iu(e, t) {
		var n = Fu(e);
		t.forEach(function(t) {
			if (!n.has(t)) {
				n.add(t);
				var r = kf.bind(null, e, t);
				t.then(r, r);
			}
		});
	}
	function Lu(e, t, n) {
		var r = t.deletions;
		if (r !== null) for (var a = 0; a < r.length; a++) {
			var o = r[a], s = e, c = t, l = c;
			a: for (; l !== null;) {
				switch (l.tag) {
					case 27:
						if (Np(l.type)) {
							ku = l.stateNode, Au = !1;
							break a;
						}
						break;
					case 5:
						ku = l.stateNode, Au = !1;
						break a;
					case 3:
					case 4:
						ku = l.stateNode.containerInfo, Au = !0;
						break a;
				}
				l = l.return;
			}
			if (ku === null) throw Error(i(160));
			Mu(s, c, o), ku = null, Au = !1, s = o.alternate, s !== null && (s.return = null), o.return = null;
		}
		if (t.subtreeFlags & 13886) for (t = t.child; t !== null;) zu(t, e, n), t = t.sibling;
	}
	var Ru = null;
	function zu(e, t, n) {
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
				Lu(t, e, n), Bu(e), a & 4 && (Al(3, e, e.return), kl(3, e), Al(5, e, e.return));
				break;
			case 1:
				Lu(t, e, n), Bu(e), a & 512 && (pu || r === null || Pl(r, r.return)), a & 64 && fu && (e = e.updateQueue, e !== null && (t = e.callbacks, t !== null && (n = e.shared.hiddenCallbacks, e.shared.hiddenCallbacks = n === null ? t : n.concat(t))));
				break;
			case 26:
				if (o = Ru, Lu(t, e, n), Bu(e), a & 512 && (pu || r === null || Pl(r, r.return)), a & 4) {
					if (a = r === null ? null : r.memoizedState, n = e.memoizedState, r === null) {
						if (n === null) {
							if (e.stateNode === null) {
								if (fu) e.stateNode = wp(e.type, e.memoizedProps, t.containerInfo, e);
								else {
									a: {
										t = e.type, n = e.memoizedProps, a = o.ownerDocument || o;
										b: switch (t) {
											case "title":
												r = a.getElementsByTagName("title")[0], (!r || r[Lt] || r[At] || r.namespaceURI === "http://www.w3.org/2000/svg" || r.hasAttribute("itemprop")) && (r = a.createElement(t), a.head.insertBefore(r, a.querySelector("head > title"))), mp(r, t, n), r[At] = e, Ut(r), t = r;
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
										r[At] = e, Ut(r), t = r;
									}
									e.stateNode = t;
								}
							} else fu || nh(o, e.type, e.stateNode);
						} else e.stateNode = Xm(o, n, e.memoizedProps);
					} else a === n ? n === null && e.stateNode !== null && Vl(e, e.memoizedProps, r.memoizedProps) : (a === null ? (t = r.stateNode, t === null || pu || t.parentNode.removeChild(t)) : a.count--, n === null ? fu || nh(o, e.type, e.stateNode) : Xm(o, n, e.memoizedProps));
				}
				break;
			case 27:
				Lu(t, e, n), Bu(e), a & 512 && (pu || r === null || Pl(r, r.return)), r !== null && a & 4 && Vl(e, e.memoizedProps, r.memoizedProps);
				break;
			case 5:
				if (o = mu, mu = !1, Lu(t, e, n), mu = o, Bu(e), a & 512 && (pu || r === null || Pl(r, r.return)), e.flags & 32) {
					t = e.stateNode;
					try {
						vn(t, ""), $t = !0;
					} catch (t) {
						Ef(e, e.return, t);
					}
				}
				a & 4 && e.stateNode != null && (t = e.memoizedProps, Vl(e, t, r === null ? t : r.memoizedProps)), a & 1024 && (hu = !0);
				break;
			case 6:
				if (Lu(t, e, n), Bu(e), a & 4) {
					if (e.stateNode === null) throw Error(i(162));
					t = e.memoizedProps, n = e.stateNode;
					try {
						n.nodeValue = t, $t = !0;
					} catch (t) {
						Ef(e, e.return, t);
					}
				}
				break;
			case 3:
				if ($t = !1, eh = null, o = Ru, Ru = Am(t.containerInfo), Lu(t, e, n), Ru = o, Bu(e), a & 4 && r !== null && r.memoizedState.isDehydrated) try {
					Qh(t.containerInfo);
				} catch (t) {
					Ef(e, e.return, t);
				}
				hu && (hu = !1, Vu(e)), $t = !1;
				break;
			case 4:
				a = mu, mu = fu, r = en(), o = Ru, Ru = Am(e.stateNode.containerInfo), Lu(t, e, n), Bu(e), Ru = o, $t && yu && (bu = !0), $t = r, mu = a;
				break;
			case 12:
				Lu(t, e, n), Bu(e);
				break;
			case 31:
				Lu(t, e, n), Bu(e), a & 4 && (t = e.updateQueue, t !== null && (e.updateQueue = null, Iu(e, t)));
				break;
			case 13:
				Lu(t, e, n), Bu(e), e.child.flags & 8192 && e.memoizedState !== null != (r !== null && r.memoizedState !== null) && (Ed = Ye()), a & 4 && (t = e.updateQueue, t !== null && (e.updateQueue = null, Iu(e, t)));
				break;
			case 22:
				o = e.memoizedState !== null, s = r !== null && r.memoizedState !== null;
				var c = fu, l = pu, u = mu;
				fu = c || o, mu = u || o, pu = l || s, Lu(t, e, n), pu = l, mu = u, fu = c, Bu(e), a & 8192 && (t = e.stateNode, t._visibility = o ? t._visibility & -2 : t._visibility | 1, !o || r === null || s || fu || pu || (t = s || pu, n = fu, r = pu, fu = o || fu, pu = t, Gu(e, 2), fu = n, pu = r), !o && mu || Tu(e, o)), a & 4 && (t = e.updateQueue, t !== null && (n = t.retryQueue, n !== null && (t.retryQueue = null, Iu(e, n))));
				break;
			case 19:
				Lu(t, e, n), Bu(e), a & 4 && (t = e.updateQueue, t !== null && (e.updateQueue = null, Iu(e, t)));
				break;
			case 30:
				a & 512 && (pu || r === null || Pl(r, r.return)), a = en(), o = yu, s = (n & 335544064) === n, c = e.memoizedProps, yu = s && Ti(c.default, c.update) !== "none", Lu(t, e, n), Bu(e), s && r !== null && $t && (e.flags |= 4), yu = o, $t = a;
				break;
			case 21: break;
			case 7: a & 512 && (pu || r === null || Pl(r, r.return)), r && r.stateNode !== null && (r.stateNode._fragmentFiber = e);
			default: Lu(t, e, n), Bu(e);
		}
	}
	function Bu(e) {
		var t = e.flags;
		if (t & 2) {
			try {
				for (var n, r = e.return; r !== null;) {
					if (Hl(r)) {
						n = r;
						break;
					}
					r = r.return;
				}
				r = null;
				for (var a = e.return; a !== null;) {
					if (zl(a)) {
						var o = a.stateNode;
						r === null ? r = [o] : r.push(o);
					}
					if (Rl(a)) break;
					a = a.return;
				}
				var s = r;
				if (n == null) throw Error(i(160));
				switch (n.tag) {
					case 27:
						var c = n.stateNode;
						Gl(e, Ul(e), c, s);
						break;
					case 5:
						var l = n.stateNode;
						n.flags & 32 && (vn(l, ""), n.flags &= -33), Gl(e, Ul(e), l, s);
						break;
					case 3:
					case 4:
						var u = n.stateNode.containerInfo;
						Wl(e, Ul(e), u, s);
						break;
					default: throw Error(i(161));
				}
			} catch (t) {
				Ef(e, e.return, t);
			}
			e.flags &= -3;
		}
		t & 4096 && (e.flags &= -4097);
	}
	function Vu(e) {
		if (e.subtreeFlags & 1024) for (e = e.child; e !== null;) {
			var t = e;
			Vu(t), t.tag === 5 && t.flags & 1024 && (t = t.stateNode, Eh = !0, t.reset(), Eh = !1), e = e.sibling;
		}
	}
	function Hu(e, t) {
		if (t.subtreeFlags & 9270) for (t = t.child; t !== null;) Uu(t, e), t = t.sibling;
		else du(t, !1);
	}
	function Uu(e, t) {
		var n = e.alternate;
		if (n === null) ru(e, !1);
		else switch (e.tag) {
			case 3:
				if (xu = vu = !1, Zl(), Hu(t, e), !vu && !bu) {
					if (e = Xl, e !== null) for (var r = 0; r < e.length; r += 3) {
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
					})), xu = !0;
				}
				Xl = null;
				break;
			case 5:
				Hu(t, e);
				break;
			case 4:
				r = vu, vu = !1, Hu(t, e), vu && (bu = !0), vu = r;
				break;
			case 22:
				e.memoizedState === null && (n.memoizedState === null ? Hu(t, e) : ru(e, !1));
				break;
			case 30:
				r = vu, i = Zl(), vu = !1, Hu(t, e), vu && (e.flags |= 4);
				var a = e.memoizedProps, o = e.stateNode;
				t = Ci(a, o), o = Ci(n.memoizedProps, o);
				var s = Ti(a.default, a.update);
				s === "none" ? t = !1 : (a = n.memoizedState, n.memoizedState = null, n = e.child, Ql = 0, t = uu(e, n, t, o, s, a, !0), Ql !== (a === null ? 0 : a.length) && (e.flags |= 32)), e.flags & 4 && t ? (Gd(e, e.memoizedProps.onUpdate), Xl = i) : i !== null && (i.push.apply(i, Xl), Xl = i), vu = e.flags & 32 ? !0 : r;
				break;
			default: Hu(t, e);
		}
	}
	function Wu(e, t) {
		if (t.subtreeFlags & 8772) for (t = t.child; t !== null;) wu(e, t.alternate, t), t = t.sibling;
	}
	function Gu(e, t) {
		for (e = e.child; e !== null;) {
			var n = e, r = t;
			switch (n.tag) {
				case 0:
				case 11:
				case 14:
				case 15:
					Al(4, n, n.return), Gu(n, r);
					break;
				case 1:
					Pl(n, n.return);
					var i = n.stateNode;
					typeof i.componentWillUnmount == "function" && Ml(n, n.return, i), Gu(n, r);
					break;
				case 27: r & 2 && Dm(n.stateNode, n.type, n.memoizedProps);
				case 5:
					Pl(n, n.return), n.tag !== 5 && n.tag !== 27 || Ll(n), Gu(n, r);
					break;
				case 6:
					Ll(n);
					break;
				case 26:
					Pl(n, n.return), i = n.stateNode, n.memoizedState !== null || i === null || pu || i.parentNode.removeChild(i), Gu(n, r);
					break;
				case 22:
					n.memoizedState === null && Gu(n, r);
					break;
				case 30:
					Pl(n, n.return), Gu(n, r);
					break;
				case 7: Pl(n, n.return);
				default: Gu(n, r);
			}
			e = e.sibling;
		}
	}
	function Ku(e, t, n) {
		for (n = t.subtreeFlags & 8772 ? n : n & -2, t = t.child; t !== null;) {
			var r = t.alternate, i = e, a = t, o = a.flags, s = !!(n & 1);
			switch (a.tag) {
				case 0:
				case 11:
				case 15:
					Ku(i, a, n), kl(4, a);
					break;
				case 1:
					if (Ku(i, a, n), r = a, i = r.stateNode, typeof i.componentDidMount == "function") try {
						i.componentDidMount();
					} catch (e) {
						Ef(r, r.return, e);
					}
					if (r = a, i = r.updateQueue, i !== null) {
						var c = r.stateNode;
						try {
							var l = i.shared.hiddenCallbacks;
							if (l !== null) for (i.shared.hiddenCallbacks = null, i = 0; i < l.length; i++) ko(l[i], c);
						} catch (e) {
							Ef(r, r.return, e);
						}
					}
					s && o & 64 && jl(a), Nl(a, a.return);
					break;
				case 27: n & 2 && Kl(a);
				case 5:
					a.tag !== 5 && a.tag !== 27 || Il(a), Ku(i, a, n), s && r === null && o & 4 && Bl(a), Nl(a, a.return);
					break;
				case 6:
					Il(a);
					break;
				case 26:
					c = a.stateNode, a.memoizedState !== null || c === null || fu || nh(Am(c.ownerDocument), a.type, c), Ku(i, a, n), s && r === null && o & 4 && Bl(a), Nl(a, a.return);
					break;
				case 12:
					Ku(i, a, n);
					break;
				case 31:
					Ku(i, a, n), s && o & 4 && Nu(i, a);
					break;
				case 13:
					Ku(i, a, n), s && o & 4 && Pu(i, a);
					break;
				case 22:
					a.memoizedState === null && Ku(i, a, n), Nl(a, a.return);
					break;
				case 30:
					Ku(i, a, n), Nl(a, a.return);
					break;
				case 7: Nl(a, a.return);
				default: Ku(i, a, n);
			}
			t = t.sibling;
		}
	}
	function qu(e, t) {
		var n = null;
		e !== null && e.memoizedState !== null && e.memoizedState.cachePool !== null && (n = e.memoizedState.cachePool.pool), e = null, t.memoizedState !== null && t.memoizedState.cachePool !== null && (e = t.memoizedState.cachePool.pool), e !== n && (e != null && e.refCount++, n != null && Ra(n));
	}
	function Ju(e, t) {
		e = null, t.alternate !== null && (e = t.alternate.memoizedState.cache), t = t.memoizedState.cache, t !== e && (t.refCount++, e != null && Ra(e));
	}
	function Yu(e, t, n, r) {
		var i = (n & 335544064) === n;
		if (t.subtreeFlags & (i ? 10262 : 10256)) for (t = t.child; t !== null;) Xu(e, t, n, r), t = t.sibling;
		else i && lu(t);
	}
	function Xu(e, t, n, r) {
		var i = (n & 335544064) === n;
		i && t.alternate === null && t.return !== null && t.return.alternate !== null && cu(t);
		var a = t.flags;
		switch (t.tag) {
			case 0:
			case 11:
			case 15:
				Yu(e, t, n, r), a & 2048 && kl(9, t);
				break;
			case 1:
				Yu(e, t, n, r);
				break;
			case 3:
				Yu(e, t, n, r), i && xu && (e = e.containerInfo, e = e.nodeType === 9 ? e.body : e.nodeName === "HTML" ? e.ownerDocument.body : e, e.style.viewTransitionName === "root" && (e.style.viewTransitionName = ""), e = e.ownerDocument.documentElement, e !== null && e.style.viewTransitionName === "none" && (e.style.viewTransitionName = "")), a & 2048 && (a = null, t.alternate !== null && (a = t.alternate.memoizedState.cache), t = t.memoizedState.cache, t !== a && (t.refCount++, a != null && Ra(a)));
				break;
			case 12:
				if (a & 2048) {
					Yu(e, t, n, r), a = t.stateNode;
					try {
						var o = t.memoizedProps, s = o.id, c = o.onPostCommit;
						typeof c == "function" && c(s, t.alternate === null ? "mount" : "update", a.passiveEffectDuration, -0);
					} catch (e) {
						Ef(t, t.return, e);
					}
				} else Yu(e, t, n, r);
				break;
			case 31:
				Yu(e, t, n, r);
				break;
			case 13:
				Yu(e, t, n, r);
				break;
			case 23: break;
			case 22:
				o = t.stateNode, s = t.alternate, t.memoizedState === null ? (i && s !== null && s.memoizedState !== null && cu(t), o._visibility & 2 ? Yu(e, t, n, r) : (o._visibility |= 2, Zu(e, t, n, r, !!(t.subtreeFlags & 10256) || !1))) : (i && s !== null && s.memoizedState === null && cu(s), o._visibility & 2 ? Yu(e, t, n, r) : Qu(e, t)), a & 2048 && qu(s, t);
				break;
			case 24:
				Yu(e, t, n, r), a & 2048 && Ju(t.alternate, t);
				break;
			case 30:
				i && (a = t.alternate, a !== null && (tu(a.child, !0), tu(t.child, !0))), Yu(e, t, n, r);
				break;
			default: Yu(e, t, n, r);
		}
	}
	function Zu(e, t, n, r, i) {
		for (i &&= !!(t.subtreeFlags & 10256) || !1, t = t.child; t !== null;) {
			var a = e, o = t, s = n, c = r, l = o.flags;
			switch (o.tag) {
				case 0:
				case 11:
				case 15:
					Zu(a, o, s, c, i), kl(8, o);
					break;
				case 23: break;
				case 22:
					var u = o.stateNode;
					o.memoizedState === null ? (u._visibility |= 2, Zu(a, o, s, c, i)) : u._visibility & 2 ? Zu(a, o, s, c, i) : Qu(a, o), i && l & 2048 && qu(o.alternate, o);
					break;
				case 24:
					Zu(a, o, s, c, i), i && l & 2048 && Ju(o.alternate, o);
					break;
				default: Zu(a, o, s, c, i);
			}
			t = t.sibling;
		}
	}
	function Qu(e, t) {
		if (t.subtreeFlags & 10256) for (t = t.child; t !== null;) {
			var n = e, r = t, i = r.flags;
			switch (r.tag) {
				case 22:
					Qu(n, r), i & 2048 && qu(r.alternate, r);
					break;
				case 24:
					Qu(n, r), i & 2048 && Ju(r.alternate, r);
					break;
				default: Qu(n, r);
			}
			t = t.sibling;
		}
	}
	var $u = 8192;
	function ed(e, t, n) {
		if (e.subtreeFlags & $u) for (e = e.child; e !== null;) td(e, t, n), e = e.sibling;
	}
	function td(e, t, n) {
		switch (e.tag) {
			case 26:
				ed(e, t, n), e.flags & $u && (e.memoizedState === null ? (e = e.stateNode, (t & 335544128) === t && sh(n, e)) : ch(n, Ru, e.memoizedState, e.memoizedProps));
				break;
			case 5:
				ed(e, t, n), e.flags & $u && (e = e.stateNode, (t & 335544128) === t && sh(n, e));
				break;
			case 3:
			case 4:
				var r = Ru;
				Ru = Am(e.stateNode.containerInfo), ed(e, t, n), Ru = r;
				break;
			case 22:
				e.memoizedState === null && (r = e.alternate, r !== null && r.memoizedState !== null ? (r = $u, $u = 16777216, ed(e, t, n), $u = r) : ed(e, t, n));
				break;
			case 30:
				if ((e.flags & $u) !== 0 && (r = e.memoizedProps.name, r != null && r !== "auto")) {
					var i = e.stateNode;
					i.paired = null, Jl === null && (Jl = /* @__PURE__ */ new Map()), Jl.set(r, i);
				}
				ed(e, t, n);
				break;
			default: ed(e, t, n);
		}
	}
	function nd(e) {
		var t = e.alternate;
		if (t !== null && (e = t.child, e !== null)) {
			t.child = null;
			do
				t = e.sibling, e.sibling = null, e = t;
			while (e !== null);
		}
	}
	function rd(e) {
		var t = e.deletions;
		if (e.flags & 16) {
			if (t !== null) for (var n = 0; n < t.length; n++) {
				var r = t[n];
				_u = r, od(r, e);
			}
			nd(e);
		}
		if (e.subtreeFlags & 10256) for (e = e.child; e !== null;) id(e), e = e.sibling;
	}
	function id(e) {
		switch (e.tag) {
			case 0:
			case 11:
			case 15:
				rd(e), e.flags & 2048 && Al(9, e, e.return);
				break;
			case 3:
				rd(e);
				break;
			case 12:
				rd(e);
				break;
			case 22:
				var t = e.stateNode;
				e.memoizedState !== null && t._visibility & 2 && (e.return === null || e.return.tag !== 13) ? (t._visibility &= -3, ad(e)) : rd(e);
				break;
			default: rd(e);
		}
	}
	function ad(e) {
		var t = e.deletions;
		if (e.flags & 16) {
			if (t !== null) for (var n = 0; n < t.length; n++) {
				var r = t[n];
				_u = r, od(r, e);
			}
			nd(e);
		}
		for (e = e.child; e !== null;) {
			switch (t = e, t.tag) {
				case 0:
				case 11:
				case 15:
					Al(8, t, t.return), ad(t);
					break;
				case 22:
					n = t.stateNode, n._visibility & 2 && (n._visibility &= -3, ad(t));
					break;
				default: ad(t);
			}
			e = e.sibling;
		}
	}
	function od(e, t) {
		for (; _u !== null;) {
			var n = _u;
			switch (n.tag) {
				case 0:
				case 11:
				case 15:
					Al(8, n, t);
					break;
				case 23:
				case 22:
					if (n.memoizedState !== null && n.memoizedState.cachePool !== null) {
						var r = n.memoizedState.cachePool.pool;
						r != null && r.refCount++;
					}
					break;
				case 24: Ra(n.memoizedState.cache);
			}
			if (r = n.child, r !== null) r.return = n, _u = r;
			else a: for (n = e; _u !== null;) {
				r = _u;
				var i = r.sibling, a = r.return;
				if (Ou(r), r === n) {
					_u = null;
					break a;
				}
				if (i !== null) {
					i.return = a, _u = i;
					break a;
				}
				_u = a;
			}
		}
	}
	var sd = {
		getCacheForType: function(e) {
			var t = Aa(Ia), n = t.data.get(e);
			return n === void 0 && (n = e(), t.data.set(e, n)), n;
		},
		cacheSignal: function() {
			return Aa(Ia).controller.signal;
		}
	}, cd = typeof WeakMap == "function" ? WeakMap : Map, ld = 0, ud = null, L = null, R = 0, dd = 0, fd = null, pd = !1, md = !1, hd = !1, gd = 0, _d = 0, vd = 0, yd = 0, bd = 0, xd = 0, Sd = 0, Cd = null, wd = null, Td = !1, Ed = 0, Dd = 0, Od = Infinity, kd = null, Ad = null, jd = 0, Md = null, Nd = null, Pd = 0, Fd = 0, Id = null, Ld = null, Rd = null, zd = null, Bd = null, Vd = 0, Hd = null;
	function Ud() {
		return ld & 2 && R !== 0 ? R & -R : k.T === null ? Dt() : Gf();
	}
	function Wd() {
		if (xd === 0) {
			if (!(R & 536870912) || F) {
				var e = ft;
				ft <<= 1, !(ft & 3932160) && (ft = 262144), xd = e;
			} else xd = 536870912;
		}
		return e = Io.current, e !== null && (e.flags |= 32), xd;
	}
	function Gd(e, t) {
		if (t != null) {
			var n = e.stateNode, r = n.ref;
			r === null && (r = n.ref = Gp(Ci(e.memoizedProps, n))), zd === null && (zd = []), zd.push(t.bind(null, r));
		}
	}
	function Kd(e, t, n) {
		(e === ud && (dd === 2 || dd === 9) || e.cancelPendingCommit !== null) && ($d(e, 0), Xd(e, R, xd, !1)), xt(e, n), ld & 2 && e === ud || (e === ud && (!(ld & 2) && (yd |= n), _d === 4 && Xd(e, R, xd, !1)), Lf(e));
	}
	function qd(e, t, n) {
		if (ld & 6) throw Error(i(327));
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
			unsuspend: En
		}, Jl = null, td(t, a, d), h && (m = d, h = e.containerInfo, h = (h.nodeType === 9 ? h : h.ownerDocument).__reactViewTransition, h != null && (m.count++, m.waitingForViewTransition = !0, m = fh.bind(m), h.finished.then(m, m))), m = (a & 62914560) === a ? Ed - Ye() : (a & 4194048) === a ? Dd - Ye() : 0, m = uh(d, m), m !== null) ? (Pd = a, e.cancelPendingCommit = m(hf.bind(null, e, t, a, n, r, i, o, s, c, l, u, d, null, f, p)), Xd(e, a, o, !l)) : hf(e, t, a, n, r, i, o, s, c, l, u, d);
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
		n !== 0 && Ct(e, n, t);
	}
	function Zd() {
		return ld & 6 ? !0 : (Rf(0, !1), !1);
	}
	function Qd() {
		if (L !== null) {
			if (dd === 0) var e = L.return;
			else e = L, Sa = xa = null, ds(e), uo = null, fo = 0, e = L;
			for (; e !== null;) Ol(e.alternate, e), e = e.return;
			L = null;
		}
	}
	function $d(e, t) {
		var n = e.timeoutHandle;
		return n !== -1 && (e.timeoutHandle = -1, kp(n)), n = e.cancelPendingCommit, n !== null && (e.cancelPendingCommit = null, n()), Pd = 0, Qd(), ud = e, L = n = zi(e.current, null), R = t, dd = 0, fd = null, pd = !1, md = gt(e, t), hd = !1, Sd = xd = bd = yd = vd = _d = 0, wd = Cd = null, Td = !1, gd = _t(e, t), Ai(), n;
	}
	function ef(e, t) {
		I = null, k.H = xc, t === eo || t === no ? (t = co(), dd = 3) : t === to ? (t = co(), dd = 4) : dd = t === zc ? 8 : typeof t == "object" && t && typeof t.then == "function" ? 6 : 1, fd = t, L === null && (_d = 1, Nc(e, qi(t, e.current)));
	}
	function tf() {
		var e = Io.current;
		return e === null ? !0 : (R & 4194048) === R ? Lo === null : (R & 62914560) === R || R & 536870912 ? e === Lo : !1;
	}
	function nf() {
		var e = k.H;
		return k.H = xc, e === null ? xc : e;
	}
	function rf() {
		var e = k.A;
		return k.A = sd, e;
	}
	function af() {
		_d = 4, pd || (R & 4194048) !== R && Io.current !== null || (md = !0), !(vd & 134217727) && !(yd & 134217727) || ud === null || Xd(ud, R, xd, !1);
	}
	function of(e, t, n) {
		var r = ld;
		ld |= 2;
		var i = nf(), a = rf();
		(ud !== e || R !== t) && (kd = null, $d(e, t)), t = !1;
		var o = _d;
		a: do
			try {
				if (dd !== 0 && L !== null) {
					var s = L, c = fd;
					switch (dd) {
						case 8:
							Qd(), o = 6;
							break a;
						case 3:
						case 2:
						case 9:
						case 6:
							Io.current === null && (t = !0);
							var l = dd;
							if (dd = 0, fd = null, ff(e, s, c, l), n && md) {
								o = 0;
								break a;
							}
							break;
						default: l = dd, dd = 0, fd = null, ff(e, s, c, l);
					}
				}
				sf(), o = _d;
				break;
			} catch (t) {
				ef(e, t);
			}
		while (1);
		return t && e.shellSuspendCounter++, Sa = xa = null, ld = r, k.H = i, k.A = a, L === null && (ud = null, R = 0, Ai()), o;
	}
	function sf() {
		for (; L !== null;) uf(L);
	}
	function cf(e, t) {
		var n = ld;
		ld |= 2;
		var r = nf(), a = rf();
		ud !== e || R !== t ? (kd = null, Od = Ye() + 500, $d(e, t)) : md = gt(e, t);
		a: do
			try {
				if (dd !== 0 && L !== null) {
					t = L;
					var o = fd;
					b: switch (dd) {
						case 1:
							dd = 0, fd = null, ff(e, t, o, 1);
							break;
						case 2:
						case 9:
							if (io(o)) {
								dd = 0, fd = null, df(t);
								break;
							}
							t = function() {
								dd !== 2 && dd !== 9 || ud !== e || (dd = 7), Lf(e);
							}, o.then(t, t);
							break a;
						case 3:
							dd = 7;
							break a;
						case 4:
							dd = 5;
							break a;
						case 7:
							io(o) ? (dd = 0, fd = null, df(t)) : (dd = 0, fd = null, ff(e, t, o, 7));
							break;
						case 5:
							var s = null;
							switch (L.tag) {
								case 26: s = L.memoizedState;
								case 5:
								case 27:
									var c = L;
									if (s ? ah(s) : c.stateNode.complete) {
										dd = 0, fd = null;
										var l = c.sibling;
										if (l !== null) L = l;
										else {
											var u = c.return;
											u === null ? L = null : (L = u, pf(u));
										}
										break b;
									}
							}
							dd = 0, fd = null, ff(e, t, o, 5);
							break;
						case 6:
							dd = 0, fd = null, ff(e, t, o, 6);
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
		return Sa = xa = null, k.H = r, k.A = a, ld = n, L === null ? (ud = null, R = 0, Ai(), _d) : 0;
	}
	function lf() {
		for (; L !== null && !qe();) uf(L);
	}
	function uf(e) {
		var t = yl(e.alternate, e, gd);
		e.memoizedProps = e.pendingProps, t === null ? pf(e) : L = t;
	}
	function df(e) {
		var t = e, n = t.alternate;
		switch (t.tag) {
			case 15:
			case 0:
				t = $c(n, t, t.pendingProps, t.type, void 0, R);
				break;
			case 11:
				t = $c(n, t, t.pendingProps, t.type.render, t.ref, R);
				break;
			case 5:
				ds(t);
				var r = t;
				r === ca && (F ? (ha(r), r.tag === 5 && r.stateNode != null && (la = r.stateNode)) : (ha(r), F = !0));
			default: Ol(n, t), t = L = Bi(t, gd), t = yl(n, t, gd);
		}
		e.memoizedProps = e.pendingProps, t === null ? pf(e) : L = t;
	}
	function ff(e, t, n, r) {
		Sa = xa = null, ds(t), uo = null, fo = 0;
		var i = t.return;
		try {
			if (Rc(e, i, t, n, R)) {
				_d = 1, Nc(e, qi(n, e.current)), L = null;
				return;
			}
		} catch (t) {
			if (i !== null) throw L = i, t;
			_d = 1, Nc(e, qi(n, e.current)), L = null;
			return;
		}
		t.flags & 32768 ? (F || r === 1 ? e = !0 : md || R & 536870912 ? e = !1 : (pd = e = !0, (r === 2 || r === 9 || r === 3 || r === 6) && (r = Io.current, r !== null && r.tag === 13 && (r.flags |= 16384))), mf(t, e)) : pf(t);
	}
	function pf(e) {
		var t = e;
		do {
			if (t.flags & 32768) {
				mf(t, pd);
				return;
			}
			e = t.return;
			var n = El(t.alternate, t, gd);
			if (n !== null) {
				L = n;
				return;
			}
			if (t = t.sibling, t !== null) {
				L = t;
				return;
			}
			L = t = e;
		} while (t !== null);
		_d === 0 && (_d = 5);
	}
	function mf(e, t) {
		do {
			var n = Dl(e.alternate, e);
			if (n !== null) {
				n.flags &= 32767, L = n;
				return;
			}
			if (n = e.return, n !== null && (n.flags |= 32768, n.subtreeFlags = 0, n.deletions = null), !t && (e = e.sibling, e !== null)) {
				L = e;
				return;
			}
			L = e = n;
		} while (e !== null);
		_d = 6, L = null;
	}
	function hf(e, t, n, r, a, o, s, c, l, u, d, f) {
		e.cancelPendingCommit = null;
		do
			Cf();
		while (jd !== 0);
		if (ld & 6) throw Error(i(327));
		if (t !== null) {
			if (t === e.current) throw Error(i(177));
			e === ud && (L = ud = null, R = 0), Nd = t, Md = e, Pd = n, Id = a, Ld = r, gf(e, t, n, s, c, l, f);
		}
	}
	function gf(e, t, n, r, i, a, o) {
		var s = t.lanes | t.childLanes;
		if (Fd = s, s |= ki, St(e, n, s, r, i, a), zd = null, (n & 335544064) === n ? (Bd = Va(e), r = 10262) : (Bd = null, r = 10256), (t.subtreeFlags & r) !== 0 || (t.flags & r) !== 0 ? (e.callbackNode = null, e.callbackPriority = 0, Af($e, function() {
			return wf(), null;
		})) : (e.callbackNode = null, e.callbackPriority = 0), ql = !1, r = !!(t.flags & 13878), t.subtreeFlags & 13878 || r) {
			r = k.T, k.T = null, i = Se.p, Se.p = 2, a = ld, ld |= 4;
			try {
				Su(e, t, n);
			} finally {
				ld = a, Se.p = i, k.T = r;
			}
		}
		jd = 1, ql ? Rd = Up(o, e.containerInfo, Bd, yf, bf, vf, xf, wf, _f, null, null) : (yf(), bf(), xf());
	}
	function _f(e) {
		if (jd !== 0) {
			var t = Md.onRecoverableError;
			t(e, { componentStack: null });
		}
	}
	function vf() {
		jd === 3 && (jd = 0, Uu(Nd, Md), jd = 4);
	}
	function yf() {
		if (jd === 1) {
			jd = 0;
			var e = Md, t = Nd, n = Pd, r = !!(t.flags & 13878);
			if (t.subtreeFlags & 13878 || r) {
				r = k.T, k.T = null;
				var i = Se.p;
				Se.p = 2;
				var a = ld;
				ld |= 4;
				try {
					yu = bu = !1, zu(t, e, n), n = bp;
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
					ld = a, Se.p = i, k.T = r;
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
				var i = ld;
				ld |= 4;
				try {
					wu(e, t.alternate, t);
				} finally {
					ld = i, Se.p = r, k.T = n;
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
		(e.pooledCacheLanes &= t) === 0 && (t = e.pooledCache, t != null && (e.pooledCache = null, Ra(t)));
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
			if (jd = 0, Nd = Md = null, Pd = 0, ld & 6) throw Error(i(331));
			var c = ld;
			if (ld |= 4, id(o.current), Xu(o, o.current, s, n), ld = c, Rf(0, !1), at && typeof at.onPostCommitFiberRoot == "function") try {
				at.onPostCommitFiberRoot(it, o);
			} catch {}
			return !0;
		} finally {
			Se.p = a, k.T = r, Sf(e, t);
		}
	}
	function Tf(e, t, n) {
		t = qi(n, t), t = Fc(e.stateNode, t, 2), e = Co(e, t, 2), e !== null && (xt(e, 2), Lf(e));
	}
	function Ef(e, t, n) {
		if (e.tag === 3) Tf(e, e, n);
		else for (; t !== null;) {
			if (t.tag === 3) {
				Tf(t, e, n);
				break;
			}
			if (t.tag === 1) {
				var r = t.stateNode;
				if (typeof t.type.getDerivedStateFromError == "function" || typeof r.componentDidCatch == "function" && (Ad === null || !Ad.has(r))) {
					e = qi(n, e), n = Ic(2), r = Co(t, n, 2), r !== null && (Lc(n, r, t, e), xt(r, 2), Lf(r));
					break;
				}
			}
			t = t.return;
		}
	}
	function z(e, t, n) {
		var r = e.pingCache;
		if (r === null) {
			r = e.pingCache = new cd();
			var i = /* @__PURE__ */ new Set();
			r.set(t, i);
		} else i = r.get(t), i === void 0 && (i = /* @__PURE__ */ new Set(), r.set(t, i));
		i.has(n) || (hd = !0, i.add(n), e = Df.bind(null, e, t, n), t.then(e, e));
	}
	function Df(e, t, n) {
		var r = e.pingCache;
		r !== null && r.delete(t), e.pingedLanes |= e.suspendedLanes & n, e.warmLanes &= ~n, ud === e && (R & n) === n && (_d === 4 || _d === 3 && (R & 62914560) === R && 300 > Ye() - Ed ? ld & 2 ? bd |= n : $d(e, 0) : bd |= n, Sd === R && (Sd = 0)), Lf(e);
	}
	function B(e, t) {
		t === 0 && (t = yt()), e = Ni(e, t), e !== null && (xt(e, t), Lf(e));
	}
	function Of(e) {
		var t = e.memoizedState, n = 0;
		t !== null && (n = t.retryLane), B(e, n);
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
		r !== null && r.delete(t), B(e, n);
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
						} else a = R, a = ht(r, r === ud ? a : 0, r.cancelPendingCommit !== null || r.timeoutHandle !== -1), !(a & 3) || gt(r, a) || (n = !0, Uf(r, a));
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
		if (t = ud, n = R, n = ht(e, e === t ? n : 0, e.cancelPendingCommit !== null || e.timeoutHandle !== -1), r = e.callbackNode, n === 0 || e === t && (dd === 2 || dd === 9) || e.cancelPendingCommit !== null) return r !== null && r !== null && Ke(r), e.callbackNode = null, e.callbackPriority = 0;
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
		var r = R;
		return r = ht(e, e === ud ? r : 0, e.cancelPendingCommit !== null || e.timeoutHandle !== -1), r === 0 ? null : (qd(e, r, t), Vf(e, Ye()), e.callbackNode != null && e.callbackNode === n ? Hf.bind(null, e) : null);
	}
	function Uf(e, t) {
		if (Cf()) return null;
		qd(e, t, !0);
	}
	function Wf() {
		Mp(function() {
			ld & 6 ? Ge(Ze, zf) : Bf();
		});
	}
	function Gf() {
		if (If === 0) {
			var e = Wa;
			e === 0 && (e = dt, dt <<= 1, !(dt & 261888) && (dt = 256)), If = e;
		}
		return If;
	}
	function Kf(e) {
		return e == null || typeof e == "symbol" || typeof e == "boolean" ? null : typeof e == "function" ? e : Tn(e);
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
								sc(n, {
									pending: !0,
									data: e,
									method: i.method,
									action: a
								}, null, e);
							}
						} else typeof a == "function" && (s.preventDefault(), e = new FormData(i, o), sc(n, {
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
	xi(fi, "onAnimationEnd"), xi(pi, "onAnimationIteration"), xi(mi, "onAnimationStart"), xi("dblclick", "onDoubleClick"), xi("focusin", "onFocus"), xi("focusout", "onBlur"), xi(hi, "onTransitionRun"), xi(gi, "onTransitionStart"), xi(_i, "onTransitionCancel"), xi(vi, "onTransitionEnd"), Jt("onMouseEnter", ["mouseout", "mouseover"]), Jt("onMouseLeave", ["mouseout", "mouseover"]), Jt("onPointerEnter", ["pointerout", "pointerover"]), Jt("onPointerLeave", ["pointerout", "pointerover"]), qt("onChange", "change click focusin focusout input keydown keyup selectionchange".split(" ")), qt("onSelect", "focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" ")), qt("onBeforeInput", [
		"compositionend",
		"keypress",
		"textInput",
		"paste"
	]), qt("onCompositionEnd", "compositionend focusout keydown keypress keyup mousedown".split(" ")), qt("onCompositionStart", "compositionstart focusout keydown keypress keyup mousedown".split(" ")), qt("onCompositionUpdate", "compositionupdate focusout keydown keypress keyup mousedown".split(" "));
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
			e[ep] = !0, Gt.forEach(function(t) {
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
		n = i.bind(null, t, n, e), i = void 0, !In || t !== "touchstart" && t !== "touchmove" && t !== "wheel" || (i = !0), r ? i === void 0 ? e.addEventListener(t, n, !0) : e.addEventListener(t, n, {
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
		Nn(function() {
			var r = a, i = On(n), s = [];
			a: {
				var c = yi.get(e);
				if (c !== void 0) {
					var l = Kn, u = e;
					switch (e) {
						case "keypress": if (Hn(n) === 0) break a;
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
						if (h = g.stateNode, g = g.tag, g !== 5 && g !== 26 && g !== 27 || h === null || p === null || (g = Pn(m, p), g != null && d.push(ip(m, g, h))), f) break;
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
					if (l = e === "mouseover" || e === "pointerover", c = e === "mouseout" || e === "pointerout", l && n !== Dn && (u = n.relatedTarget || n.fromElement) && (Bt(u) || u[Mt])) break a;
					(c || l) && (u = i.window === i ? i : (l = i.ownerDocument) ? l.defaultView || l.parentWindow : window, c ? (l = n.relatedTarget || n.toElement, c = r, l = l ? Bt(l) : null, l !== null && (f = o(l), d = l.tag, l !== f || d !== 5 && d !== 27 && d !== 6) && (l = null)) : (c = null, l = r), c !== l && (d = $n, g = "onMouseLeave", p = "onMouseEnter", m = "mouse", (e === "pointerout" || e === "pointerover") && (d = dr, g = "onPointerLeave", p = "onPointerEnter", m = "pointer"), f = c == null ? u : j(c), h = l == null ? u : j(l), u = new d(g, m + "leave", c, n, i), u.target = f, u.relatedTarget = h, g = null, Bt(i) === r && (d = new d(p, m + "enter", l, n, i), d.target = h, d.relatedTarget = f, g = d), f = g, d = c && l ? E(c, l, op) : null, c !== null && sp(s, u, c, d, !1), l !== null && f !== null && sp(s, f, l, d, !0)));
				}
				a: {
					if (c = r ? j(r) : window, l = c.nodeName && c.nodeName.toLowerCase(), l === "select" || l === "input" && c.type === "file") var _ = Fr;
					else if (kr(c)) {
						if (Ir) _ = Gr;
						else {
							_ = Ur;
							var v = Hr;
						}
					} else l = c.nodeName, !l || l.toLowerCase() !== "input" || c.type !== "checkbox" && c.type !== "radio" ? r && Sn(r.elementType) && (_ = Fr) : _ = Wr;
					if (_ &&= _(e, r)) {
						Ar(s, _, n, i);
						break a;
					}
					v && v(e, c, r);
				}
				switch (v = r ? j(r) : window, e) {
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
				b && (xr && n.locale !== "ko" && (Er || b !== "onCompositionStart" ? b === "onCompositionEnd" && Er && (y = Vn()) : (Rn = i, zn = "value" in Rn ? Rn.value : Rn.textContent, Er = !0)), v = ap(r, b), 0 < v.length && (b = new ir(b, e, null, n, i), s.push({
					event: b,
					listeners: v
				}), y ? b.data = y : (y = Tr(n), y !== null && (b.data = y)))), (y = br ? Dr(e, n) : N(e, n)) && (b = ap(r, "onBeforeInput"), 0 < b.length && (v = new ir("onBeforeInput", "beforeinput", null, n, i), s.push({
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
			if (i = i.tag, i !== 5 && i !== 26 && i !== 27 || a === null || (i = Pn(e, n), i != null && r.unshift(ip(e, i, a)), i = Pn(e, t), i != null && r.push(ip(e, i, a))), e.tag === 3) return r;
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
			s !== 5 && s !== 26 && s !== 27 || l === null || (c = l, i ? (l = Pn(n, a), l != null && o.unshift(ip(n, l, c))) : i || (l = Pn(n, a), l != null && o.push(ip(n, l, c)))), n = n.return;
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
				if (typeof r == "string") t === "body" || t === "textarea" && r === "" || vn(e, r);
				else if (typeof r == "number" || typeof r == "bigint") t !== "body" && vn(e, "" + r);
				else return;
				break;
			case "className":
				nn(e, "class", r);
				break;
			case "tabIndex":
				nn(e, "tabindex", r);
				break;
			case "dir":
			case "role":
			case "viewBox":
			case "width":
			case "height":
				nn(e, n, r);
				break;
			case "style":
				xn(e, r, o);
				return;
			case "data": if (t !== "object") {
				nn(e, "data", r);
				break;
			}
			case "src":
			case "href":
				if (r === "" && (t !== "a" || n !== "href") || r == null || typeof r == "function" || typeof r == "symbol" || typeof r == "boolean") {
					e.removeAttribute(n);
					break;
				}
				r = Tn(r), e.setAttribute(n, r);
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
				r = Tn(r), e.setAttribute(n, r);
				break;
			case "onClick":
				r != null && (e.onclick = En);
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
				n = Tn(r), e.setAttributeNS("http://www.w3.org/1999/xlink", "xlink:href", n);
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
				V("beforetoggle", e), V("toggle", e), tn(e, "popover", r);
				break;
			case "xlinkActuate":
				rn(e, "http://www.w3.org/1999/xlink", "xlink:actuate", r);
				break;
			case "xlinkArcrole":
				rn(e, "http://www.w3.org/1999/xlink", "xlink:arcrole", r);
				break;
			case "xlinkRole":
				rn(e, "http://www.w3.org/1999/xlink", "xlink:role", r);
				break;
			case "xlinkShow":
				rn(e, "http://www.w3.org/1999/xlink", "xlink:show", r);
				break;
			case "xlinkTitle":
				rn(e, "http://www.w3.org/1999/xlink", "xlink:title", r);
				break;
			case "xlinkType":
				rn(e, "http://www.w3.org/1999/xlink", "xlink:type", r);
				break;
			case "xmlBase":
				rn(e, "http://www.w3.org/XML/1998/namespace", "xml:base", r);
				break;
			case "xmlLang":
				rn(e, "http://www.w3.org/XML/1998/namespace", "xml:lang", r);
				break;
			case "xmlSpace":
				rn(e, "http://www.w3.org/XML/1998/namespace", "xml:space", r);
				break;
			case "is":
				tn(e, "is", r);
				break;
			case "innerText":
			case "textContent": return;
			default: if (!(2 < n.length) || n[0] !== "o" && n[0] !== "O" || n[1] !== "n" && n[1] !== "N") n = Cn.get(n) || n, tn(e, n, r);
			else return;
		}
		$t = !0;
	}
	function pp(e, t, n, r, a, o) {
		switch (n) {
			case "style":
				xn(e, r, o);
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
				if (typeof r == "string") vn(e, r);
				else if (typeof r == "number" || typeof r == "bigint") vn(e, "" + r);
				else return;
				break;
			case "onScroll":
				r != null && V("scroll", e);
				return;
			case "onScrollEnd":
				r != null && V("scrollend", e);
				return;
			case "onClick":
				r != null && (e.onclick = En);
				return;
			case "suppressContentEditableWarning":
			case "suppressHydrationWarning":
			case "innerHTML":
			case "ref": return;
			case "innerText":
			case "textContent": return;
			default:
				if (!Kt.hasOwnProperty(n)) a: {
					if (n[0] === "o" && n[1] === "n" && (a = n.endsWith("Capture"), o = n.slice(2, a ? n.length - 7 : void 0), t = e[jt] || null, t = t == null ? null : t[n], typeof t == "function" && e.removeEventListener(o, t, a), typeof r == "function")) {
						typeof t != "function" && t !== null && (n in e ? e[n] = null : e.hasAttribute(n) && e.removeAttribute(n)), e.addEventListener(o, r, a);
						break a;
					}
					$t = !0, n in e ? e[n] = r : !0 === r ? e.setAttribute(n, "") : tn(e, n, r);
				}
				return;
		}
		$t = !0;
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
				pn(e, o, c, l, u, s, a, !1);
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
				t = o, n = s, e.multiple = !!r, t == null ? n != null && hn(e, !!r, n, !0) : hn(e, !!r, t, !1);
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
				_n(e, r, a, o);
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
			default: if (Sn(t)) {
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
							m !== f && ($t = !0), o = m;
							break;
						case "name":
							m !== f && ($t = !0), a = m;
							break;
						case "checked":
							m !== f && ($t = !0), u = m;
							break;
						case "defaultChecked":
							m !== f && ($t = !0), d = m;
							break;
						case "value":
							m !== f && ($t = !0), s = m;
							break;
						case "defaultValue":
							m !== f && ($t = !0), c = m;
							break;
						case "children":
						case "dangerouslySetInnerHTML":
							if (m != null) throw Error(i(137, t));
							break;
						default: m !== f && fp(e, t, p, m, r, f);
					}
				}
				fn(e, s, c, l, u, d, o, a);
				return;
			case "select":
				for (o in m = s = c = p = null, n) if (l = n[o], n.hasOwnProperty(o) && l != null) switch (o) {
					case "value": break;
					case "multiple": m = l;
					default: r.hasOwnProperty(o) || fp(e, t, o, null, r, l);
				}
				for (a in r) if (o = r[a], l = n[a], r.hasOwnProperty(a) && (o != null || l != null)) switch (a) {
					case "value":
						o !== l && ($t = !0), p = o;
						break;
					case "defaultValue":
						o !== l && ($t = !0), c = o;
						break;
					case "multiple": o !== l && ($t = !0), s = o;
					default: o !== l && fp(e, t, a, o, r, l);
				}
				t = c, n = s, r = m, p == null ? !!r != !!n && (t == null ? hn(e, !!n, n ? [] : "", !1) : hn(e, !!n, t, !0)) : hn(e, !!n, p, !1);
				return;
			case "textarea":
				for (c in m = p = null, n) if (a = n[c], n.hasOwnProperty(c) && a != null && !r.hasOwnProperty(c)) switch (c) {
					case "value": break;
					case "children": break;
					default: fp(e, t, c, null, r, a);
				}
				for (s in r) if (a = r[s], o = n[s], r.hasOwnProperty(s) && (a != null || o != null)) switch (s) {
					case "value":
						a !== o && ($t = !0), p = a;
						break;
					case "defaultValue":
						a !== o && ($t = !0), m = a;
						break;
					case "children": break;
					case "dangerouslySetInnerHTML":
						if (a != null) throw Error(i(91));
						break;
					default: a !== o && fp(e, t, s, a, r, o);
				}
				gn(e, p, m);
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
						p !== m && ($t = !0), e.selected = p && typeof p != "function" && typeof p != "symbol";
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
			default: if (Sn(t)) {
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
		return n = xp(n).createElement(e), n[At] = r, n[jt] = t, mp(n, e, t), Ut(n), n;
	}
	function Tp(e, t) {
		return e === "textarea" || e === "noscript" || typeof t.children == "string" || typeof t.children == "number" || typeof t.children == "bigint" || typeof t.dangerouslySetInnerHTML == "object" && t.dangerouslySetInnerHTML !== null && t.dangerouslySetInnerHTML.__html != null;
	}
	var Ep = null;
	function Dp() {
		var e = window.event;
		return e && e.type === "popstate" ? e !== Ep && (Ep = e, !0) : (Ep = null, !1);
	}
	var Op = typeof setTimeout == "function" ? setTimeout : void 0, kp = typeof clearTimeout == "function" ? clearTimeout : void 0, Ap = typeof Promise == "function" ? Promise : void 0, jp = typeof requestAnimationFrame == "function" ? requestAnimationFrame : Op, Mp = typeof queueMicrotask == "function" ? queueMicrotask : Ap === void 0 ? Op : function(e) {
		return Ap.resolve(null).then(e).catch(H);
	};
	function H(e) {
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
		n.dangerouslySetInnerHTML != null && (e.textContent = ""), e.onclick === En && (e.onclick = null), zt(e);
	}
	function Om(e) {
		for (var t = e.attributes; t.length;) e.removeAttributeNode(t[0]);
		zt(e);
	}
	var km = /* @__PURE__ */ new Map(), U = /* @__PURE__ */ new Set();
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
		var t = Vt(e);
		t !== null && t.tag === 5 && t.type === "form" ? lc(t) : jm.r(e);
	}
	var Pm = typeof document > "u" ? null : document;
	function Fm(e, t, n) {
		var r = Pm;
		if (r && typeof t == "string" && t) {
			var i = dn(t);
			i = "link[rel=\"" + e + "\"][href=\"" + i + "\"]", typeof n == "string" && (i += "[crossorigin=\"" + n + "\"]"), U.has(i) || (U.add(i), e = {
				rel: e,
				crossOrigin: n,
				href: t
			}, r.querySelector(i) === null && (t = r.createElement("link"), mp(t, "link", e), Ut(t), r.head.appendChild(t)));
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
			var i = "link[rel=\"preload\"][as=\"" + dn(t) + "\"]";
			t === "image" && n && n.imageSrcSet ? (i += "[imagesrcset=\"" + dn(n.imageSrcSet) + "\"]", typeof n.imageSizes == "string" && (i += "[imagesizes=\"" + dn(n.imageSizes) + "\"]")) : i += "[href=\"" + dn(e) + "\"]";
			var a = i;
			switch (t) {
				case "style":
					a = Wm(e);
					break;
				case "script": a = Jm(e);
			}
			if (!(km.has(a) || (e = D({
				rel: "preload",
				href: t === "image" && n && n.imageSrcSet ? void 0 : e,
				as: t
			}, n), km.set(a, e), r.querySelector(i) !== null || t === "style" && r.querySelector(Gm(a)) || t === "script" && r.querySelector(Ym(a))))) {
				var o = r.createElement("link");
				mp(o, "link", e), t === "style" && (o[Rt] = !0, o.onload = o.onerror = function() {
					Wt(o);
				}), Ut(o), r.head.appendChild(o);
			}
		}
	}
	function zm(e, t) {
		jm.m(e, t);
		var n = Pm;
		if (n && e) {
			var r = t && typeof t.as == "string" ? t.as : "script", i = "link[rel=\"modulepreload\"][as=\"" + dn(r) + "\"][href=\"" + dn(e) + "\"]", a = i;
			switch (r) {
				case "audioworklet":
				case "paintworklet":
				case "serviceworker":
				case "sharedworker":
				case "worker":
				case "script": a = Jm(e);
			}
			if (!km.has(a) && (e = D({
				rel: "modulepreload",
				href: e
			}, t), km.set(a, e), n.querySelector(i) === null)) {
				switch (r) {
					case "audioworklet":
					case "paintworklet":
					case "serviceworker":
					case "sharedworker":
					case "worker":
					case "script": if (n.querySelector(Ym(a))) return;
				}
				r = n.createElement("link"), mp(r, "link", e), Ut(r), n.head.appendChild(r);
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
					}, n), (n = km.get(a)) && Qm(e, n);
					var c = o = r.createElement("link");
					Ut(c), mp(c, "link", e), c._p = new Promise(function(e, t) {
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
			}, t), (t = km.get(i)) && $m(e, t), a = n.createElement("script"), Ut(a), mp(a, "link", e), n.head.appendChild(a)), a = {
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
			}, t), (t = km.get(i)) && $m(e, t), a = n.createElement("script"), Ut(a), mp(a, "link", e), n.head.appendChild(a)), a = {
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
					}, o.set(e, s), (o = a.querySelector(Gm(e))) ? o._p || (s.instance = o, s.state.loading = 5) : (o = km.get(e), o || (o = {
						rel: "preload",
						as: "style",
						href: n.href,
						crossOrigin: n.crossOrigin,
						integrity: n.integrity,
						media: n.media,
						hrefLang: n.hrefLang,
						referrerPolicy: n.referrerPolicy
					}, km.set(e, o)), qm(a, e, o, s.state))), t && r === null) throw Error(i(528, ""));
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
		return "href=\"" + dn(e) + "\"";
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
		} else t = e.createElement("link"), t[Rt] = !0, t.onload = t.onerror = Wt.bind(null, t), mp(t, "link", n), Ut(t), e.head.appendChild(t);
		r.preload = t, t.addEventListener("load", function() {
			return r.loading |= 1;
		}), t.addEventListener("error", function() {
			return r.loading |= 2;
		});
	}
	function Jm(e) {
		return "[src=\"" + dn(e) + "\"]";
	}
	function Ym(e) {
		return "script[async]" + e;
	}
	function Xm(e, t, n) {
		if (t.count++, t.instance === null) switch (t.type) {
			case "style":
				var r = e.querySelector("style[data-href~=\"" + dn(n.href) + "\"]");
				if (r) return t.instance = r, Ut(r), r;
				var a = D({}, n, {
					"data-href": n.href,
					"data-precedence": n.precedence,
					href: null,
					precedence: null
				});
				return r = (e.ownerDocument || e).createElement("style"), Ut(r), mp(r, "style", a), Zm(r, n.precedence, e), t.instance = r;
			case "stylesheet":
				a = Wm(n.href);
				var o = e.querySelector(Gm(a));
				if (o) return t.state.loading |= 4, t.instance = o, Ut(o), o;
				r = Km(n), (a = km.get(a)) && Qm(r, a), o = (e.ownerDocument || e).createElement("link"), Ut(o);
				var s = o;
				return s._p = new Promise(function(e, t) {
					s.onload = e, s.onerror = t;
				}), mp(o, "link", r), t.state.loading |= 4, Zm(o, n.precedence, e), t.instance = o;
			case "script": return o = Jm(n.src), (a = e.querySelector(Ym(o))) ? (t.instance = a, Ut(a), a) : (r = n, (a = km.get(o)) && (r = D({}, n), $m(r, a)), e = e.ownerDocument || e, a = e.createElement("script"), Ut(a), mp(a, "link", r), e.head.appendChild(a), t.instance = a);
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
					t = a._p, typeof t == "object" && t && typeof t.then == "function" && (e.count++, e = fh.bind(e), t.then(e, e)), n.state.loading |= 4, n.instance = a, Ut(a);
					return;
				}
				a = t.ownerDocument || t, r = Km(r), (i = km.get(i)) && Qm(r, i), a = a.createElement("link"), Ut(a);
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
		return e = new vh(e, t, n, o, c, l, u, d, s), t = 1, !0 === a && (t |= 24), a = P(3, null, null, t), e.current = a, a.stateNode = e, t = La(), t.refCount++, e.pooledCache = t, t.refCount++, a.memoizedState = {
			element: r,
			isDehydrated: n,
			cache: t
		}, bo(a), e;
	}
	function bh(e) {
		return e ? (e = Ii, e) : Ii;
	}
	function xh(e, t, n, r, i, a) {
		i = bh(i), r.context === null ? r.context = i : r.pendingContext = i, r = So(t), r.payload = { element: n }, a = a === void 0 ? null : a, a !== null && (r.callback = a), n = Co(e, r, t), n !== null && (Kd(n, e, t), wo(n, e, t));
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
					var a = Vt(i);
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
									Lf(a), !(ld & 6) && (Od = Ye() + 500, Rf(0, !1));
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
		return e = On(e), Mh(e);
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
		}, t !== null && (t = Vt(t), t !== null && wh(t)), e) : (e.eventSystemFlags |= r, t = e.targetContainers, i !== null && t.indexOf(i) === -1 && t.push(i), e);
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
				Dn = r, n.target.dispatchEvent(r), Dn = null;
			} else return t = Vt(n), t !== null && wh(t), e.blockedOn = n, !1;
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
				var a = Vt(n);
				a !== null && (e.splice(t, 3), t -= 3, sc(a, {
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
		var n = !1, r = "", o = Ac, s = jc, c = Mc;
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
	return e.replace(ie, (e, t, n) => `${t}${n}:${te}@`).replace(ae, (e, t) => `${t}${te}@`).replace(oe, (e, t, n) => `${t}${n}${te}`).replace(ne, te);
}
function O(e) {
	try {
		return JSON.parse(JSON.stringify(e, (e, t) => typeof t == "string" ? ee(t) : typeof t == "bigint" ? ee(t.toString()) : t));
	} catch {
		return se;
	}
}
var te, ne, re, ie, ae, oe, se, ce = o((() => {
	te = "[REDACTED]", ne = /* @__PURE__ */ RegExp("(?:gh[pousr]_[A-Za-z0-9]{16,}|github_pat_[A-Za-z0-9_]{20,}|AKIA[0-9A-Z]{16}|xox[baprs]-[A-Za-z0-9-]{10,}|-----BEGIN[ A-Z]*PRIVATE KEY(?:-----[^-]{0,4096})?|Bearer\\s+[A-Za-z0-9._~+/-]{20,})", "g"), re = "[a-zA-Z][a-zA-Z0-9+.\\-]{0,31}://", ie = RegExp("(" + re + ")([^/\\s:@]+):([^/\\s@]+)@", "g"), ae = RegExp("(" + re + ")([^/\\s:@]{20,})@", "g"), oe = /* @__PURE__ */ RegExp("(password|passwd|pwd|secret|token|api_key)(\\s*=\\s*)(?:'(?:\\\\[^\\n]|[^'\\\\])*'?|\"(?:\\\\[^\\n]|[^\"\\\\])*\"?|[^\\s'\"]+)", "gi"), se = "[unserializable]";
}));
// ../../../../modules/ts/tslogger/dist/browser-log.js
function le(e) {
	let t = pe.exec(e);
	if (t) return {
		func: (t[1] || "anonymous").trim(),
		line: parseInt(t[2], 10) || 0
	};
	let n = me.exec(e);
	return n ? {
		func: (n[1] || "anonymous").trim(),
		line: parseInt(n[2], 10) || 0
	} : {
		func: "Unknown",
		line: 0
	};
}
function ue(e) {
	let t = (/* @__PURE__ */ Error()).stack;
	if (!t) return {
		func: "Unknown",
		line: 0
	};
	let n = t.split("\n").filter((e) => e.trim() !== "");
	return n.length > 0 && !/^\s*at\s/.test(n[0]) && !n[0].includes("@") && n.shift(), le(n[3 + e] ?? n[n.length - 1] ?? "");
}
function de(e, t, n) {
	try {
		let r = ee(String(e)), { func: i, line: a } = ue(n.depth ?? 0), o = n.context || w() || "browser";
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
function fe(e, t = "info", n = {}) {
	de(e, t, n);
}
var pe, me, he = o((() => {
	D(), ce(), pe = /^\s*at\s+(?:(.+?)\s+\()?(?:.*?):(\d+):\d+\)?\s*$/, me = /^(.*?)@.*?:(\d+):\d+\s*$/;
})), ge, _e, ve, ye = o((() => {
	ge = {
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
	}, _e = {
		debug: 10,
		verbose: 15,
		info: 20,
		success: 25,
		warning: 30,
		error: 40
	}, ve = [
		"debug",
		"verbose",
		"info"
	];
}));
// ../../../../modules/ts/tslogger/dist/browser-sink.js
function be(e, t) {
	let n = globalThis;
	return n.navigator?.sendBeacon && n.Blob && n.navigator.sendBeacon(e, new n.Blob([t], { type: "application/json" })) ? !0 : n.fetch ? (n.fetch(e, {
		method: "POST",
		keepalive: !0,
		headers: { "content-type": "application/json" },
		body: t
	}).catch(() => C("beacon fetch")), !0) : !1;
}
function xe(e) {
	if (e === void 0) return _e.info;
	if (!ve.includes(e)) throw RangeError("Unknown sink log level.");
	return _e[e];
}
function k(e, t) {
	let n = {
		level: t,
		context: e.context,
		component: e.component,
		source: e.source,
		line: e.line,
		target: e.target,
		message: e.message.slice(0, Te)
	};
	if (e.data) {
		let t = JSON.stringify({
			...n,
			data: O(e.data)
		});
		if (t.length <= Ee) return t;
	}
	return JSON.stringify(n);
}
function Se(e) {
	if (typeof e.endpoint != "string" || !e.endpoint) throw TypeError("endpoint must be a non-empty string.");
	let t = xe(e.level), n = e.transport ?? be;
	return (r) => {
		let i = ge[r.level];
		_e[i] < t || n(e.endpoint, k(r, i)) === !1 && C("beacon transport");
	};
}
function Ce() {
	return (e) => {
		let t = ge[e.level];
		console[De[t]](`[${e.component}] ${t.toUpperCase()}: ${e.message}`);
	};
}
function we(e) {
	let t = [Se({
		endpoint: e.endpoint,
		level: e.level
	})];
	e.console && t.push(Ce());
	let n = e.context || "browser";
	S({
		context: () => n,
		sinks: t
	});
}
var Te, Ee, De, Oe = o((() => {
	D(), he(), ye(), ce(), Te = 1e3, Ee = 6e4, De = {
		info: "info",
		success: "info",
		warning: "warn",
		error: "error",
		verbose: "debug",
		debug: "debug"
	};
}));
// ../../../../modules/ts/tslogger/dist/browser-errors.js
function ke(e) {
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
function Ae(e, t = {}) {
	let n = ke(e), r = {
		...t.data,
		error_name: n.name
	};
	n.stack && (r.stack = ee(n.stack)), t.componentStack && (r.component_stack = ee(t.componentStack)), de(`${n.name}: ${n.message}`, t.level ?? "error", {
		component: t.source ?? "browser",
		target: t.target,
		data: r
	});
}
function je(e = globalThis) {
	let t = Me.get(e);
	if (t) return t;
	let n = (e) => {
		Ae(e.error ?? e.message ?? "Script error", {
			source: "window.onerror",
			data: {
				filename: typeof e.filename == "string" ? ee(e.filename) : void 0,
				lineno: e.lineno,
				colno: e.colno
			}
		});
	}, r = (e) => {
		Ae(e.reason ?? "Unhandled promise rejection", { source: "window.unhandledrejection" });
	};
	e.addEventListener("error", n), e.addEventListener("unhandledrejection", r);
	let i = () => {
		e.removeEventListener("error", n), e.removeEventListener("unhandledrejection", r), Me.delete(e);
	};
	return Me.set(e, i), i;
}
var Me, Ne = o((() => {
	he(), ce(), Me = /* @__PURE__ */ new WeakMap();
})), Pe = o((() => {
	D(), ce(), he(), Oe(), Ne();
})), Fe = o((() => {
	Pe();
})), Ie = v();
Fe();
var Le = {
	endpoint: "/api/client-log",
	context: "synapse.page"
}, Re, ze, Be, Ve, He, Ue = o((() => {
	Re = "web/config/site.json", ze = [
		"foundation/frontend/src",
		"_modules/ts/tslogger/browser.ts",
		"_modules/ts/tslogger/src",
		"_modules/ts/tslogger/dist",
		"config/paths.json",
		"web/config",
		"brand-media/site/portal-master.png"
	], Be = {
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
	}, Ve = /*#__PURE__*/ JSON.parse("{\"palimpsest\":{\"page\":\"web/pages/palimpsest/mockup/Palimpsest.dc.html\",\"endpoint\":\"web/pages/palimpsest/mockup/mock-endpoint.js\",\"api\":\"web/pages/palimpsest/config/api.legacy.json\",\"sources\":\"web/pages/palimpsest/config/sources.legacy.json\",\"strings\":\"web/pages/palimpsest/config/page-text.json\",\"help\":\"web/pages/palimpsest/config/help.config.json\",\"page_config\":\"web/pages/palimpsest/config/page.legacy.json\",\"showcase_data\":\"web/pages/palimpsest/config/showcase-data.legacy.json\",\"historical_adapter_capture\":\"web/pages/palimpsest/config/adapter-status-handoff.legacy.json\",\"presentation_series\":\"web/pages/palimpsest/config/usage-series.legacy.json\",\"client_log\":\"web/pages/palimpsest/config/client-log.json\",\"dir\":\"web/pages/palimpsest/\",\"post_api\":\"web/pages/palimpsest/config/data/post_api/\",\"capture_source\":{\"source\":\"json\",\"routes\":{},\"json\":\"web/pages/palimpsest/config/data/post_api/\",\"scenario\":\"web/pages/palimpsest/config/data/scenario/\",\"api\":\"/api\"},\"data\":{\"agent\":\"web/pages/palimpsest/config/agent.json\",\"claude\":\"web/pages/palimpsest/config/claude.json\",\"cli\":\"web/pages/palimpsest/config/cli.json\",\"corpus\":\"web/pages/palimpsest/config/corpus.json\",\"forensics\":\"web/pages/palimpsest/config/forensics.json\",\"health\":\"web/pages/palimpsest/config/health.json\",\"operations\":\"web/pages/palimpsest/config/operations.json\",\"provider-usage\":\"web/pages/palimpsest/config/provider-usage.json\",\"routes\":\"web/pages/palimpsest/config/routes.json\",\"synapse\":\"web/pages/palimpsest/config/synapse.json\",\"usage\":\"web/pages/palimpsest/config/usage.json\"},\"captures\":{\"usage-summary\":[\"usage\",\"summary\"],\"usage-daily-state\":[\"usage\",\"daily-state\"],\"projects\":[\"usage\",\"projects\"],\"usage-project-daily-by-scope\":[\"usage\",\"project-daily-by-scope\"],\"usage-calendar\":[\"usage\",\"calendar\"],\"usage-flow\":[\"usage\",\"flow\"],\"usage-models\":[\"usage\",\"models\"],\"usage-model-prices\":[\"usage\",\"model-prices\"],\"usage-daily-by-lane\":[\"usage\",\"daily-by-lane\"],\"usage-daily-by-lane-series\":[\"usage\",\"daily-by-lane-series\"],\"usage-cost-by-provider\":[\"usage\",\"cost-by-provider\"],\"usage-cost-by-provider-series\":[\"usage\",\"cost-by-provider-series\"],\"usage-day-models\":[\"usage\",\"day-models\"],\"usage-day-models-by-date\":[\"usage\",\"day-models-by-date\"],\"usage-daily\":[\"usage\",\"daily\"],\"usage-burn\":[\"usage\",\"burn\"],\"adapter-status\":[\"operations\",\"adapter-status\"],\"import-runs\":[\"operations\",\"import-runs\"],\"component-health\":[\"operations\",\"component-health\"],\"sweeps\":[\"operations\",\"sweeps\"],\"agent-sessions\":[\"agent\",\"sessions\"],\"provider-usage-latest\":[\"provider-usage\",\"latest\"],\"claude-rate-limits-live\":[\"cli\",\"rate-limits-live\",\"claude\"],\"claude-context-sessions\":[\"cli\",\"context-sessions\",\"claude\"],\"claude-token-check-alerts\":[\"forensics\",\"token-check-alerts\"],\"health\":[\"health\",\"health\"],\"codex-rate-limits-live\":[\"cli\",\"rate-limits-live\",\"codex\"],\"claude-session-windows\":[\"cli\",\"session-windows\",\"claude\"],\"collector-status\":[\"operations\",\"collector-status\"],\"engine-runs\":[\"operations\",\"engine-runs\"],\"ingest-failures\":[\"operations\",\"ingest-failures\"],\"ingest-file-state\":[\"operations\",\"ingest-file-state\"],\"corpus-cortex-sessions\":[\"corpus\",\"cortex-sessions\"],\"corpus-coverage\":[\"corpus\",\"coverage\"],\"block-composition\":[\"forensics\",\"block-composition\"],\"activity-by-agent\":[\"agent\",\"activity-by-agent\"],\"cap-forensics-daily\":[\"forensics\",\"cap-forensics-daily\"],\"cap-forensics-weekly\":[\"forensics\",\"cap-forensics-weekly\"],\"cap-forensics-intervals\":[\"forensics\",\"cap-forensics-intervals\"],\"quota-capture-gaps\":[\"forensics\",\"quota-capture-gaps\"],\"claude-usage-latest\":[\"cli\",\"usage-latest\",\"claude\"],\"claude-alerts\":[\"cli\",\"alerts\",\"claude\"],\"engine-commands\":[\"operations\",\"engine-commands\"],\"source-file-changes\":[\"operations\",\"source-file-changes\"],\"source-keys\":[\"operations\",\"source-keys\"],\"sweeps-summary\":[\"operations\",\"sweeps-summary\"],\"ingest-failures-summary\":[\"operations\",\"ingest-failures-summary\"],\"audit-session-agent-binding\":[\"operations\",\"audit-session-agent-binding\"],\"audit-session-agent-binding-totals\":[\"operations\",\"audit-session-agent-binding-totals\"],\"audit-title-coverage\":[\"operations\",\"audit-title-coverage\"],\"audit-subagent-metadata\":[\"operations\",\"audit-subagent-metadata\"]}},\"synapse\":{\"page\":\"web/pages/synapse/mockup/Synapse Watch.dc.html\",\"config\":\"web/pages/synapse/config/\",\"dir\":\"web/pages/synapse/\",\"post_api\":\"web/pages/synapse/config/data/post_api/\",\"capture_source\":{\"source\":\"json\",\"routes\":{},\"json\":\"web/pages/synapse/config/\",\"scenario\":null,\"api\":\"/api/synapse\"},\"data\":{\"tasks\":\"web/pages/synapse/config/tasks.json\"},\"message_module\":\"web/pages/synapse/mockup/synapse-messages.mjs\",\"status_glyphs\":{\"working\":{\"animated\":\"foundation/frontend/src/core/components/icons/status/working.svg\",\"still\":\"foundation/frontend/src/core/components/icons/status/working.still.svg\"},\"reviewing\":{\"animated\":\"foundation/frontend/src/core/components/icons/status/reviewing.svg\",\"still\":\"foundation/frontend/src/core/components/icons/status/reviewing.still.svg\"},\"idle\":{\"animated\":\"foundation/frontend/src/core/components/icons/status/idle.svg\",\"still\":\"foundation/frontend/src/core/components/icons/status/idle.still.svg\"},\"stuck\":{\"animated\":\"foundation/frontend/src/core/components/icons/status/stalled.svg\",\"still\":\"foundation/frontend/src/core/components/icons/status/stalled.still.svg\"},\"stalling\":{\"animated\":\"foundation/frontend/src/core/components/icons/status/attention.svg\",\"still\":\"foundation/frontend/src/core/components/icons/status/attention.still.svg\"},\"unknown\":{\"animated\":\"foundation/frontend/src/core/components/icons/status/offline.svg\",\"still\":\"foundation/frontend/src/core/components/icons/status/offline.still.svg\"}},\"task_glyphs\":{\"states\":{\"open\":{\"animated\":\"foundation/frontend/src/core/components/icons/status/queued.svg\",\"still\":\"foundation/frontend/src/core/components/icons/status/queued.still.svg\"},\"in_progress\":{\"animated\":\"foundation/frontend/src/core/components/icons/status/working.svg\",\"still\":\"foundation/frontend/src/core/components/icons/status/working.still.svg\"},\"review\":{\"animated\":\"foundation/frontend/src/core/components/icons/status/reviewing.svg\",\"still\":\"foundation/frontend/src/core/components/icons/status/reviewing.still.svg\"},\"reviewing\":{\"animated\":\"foundation/frontend/src/core/components/icons/status/reviewing.svg\",\"still\":\"foundation/frontend/src/core/components/icons/status/reviewing.still.svg\"},\"rework\":{\"animated\":\"foundation/frontend/src/core/components/icons/status/rework.svg\",\"still\":\"foundation/frontend/src/core/components/icons/status/rework.svg\"},\"resolved\":{\"animated\":\"foundation/frontend/src/core/components/icons/status/completed.svg\",\"still\":\"foundation/frontend/src/core/components/icons/status/completed.svg\"}},\"flags\":{\"attention\":{\"animated\":\"foundation/frontend/src/core/components/icons/status/attention.svg\",\"still\":\"foundation/frontend/src/core/components/icons/status/attention.still.svg\"},\"rework\":{\"animated\":\"foundation/frontend/src/core/components/icons/status/rework.svg\",\"still\":\"foundation/frontend/src/core/components/icons/status/rework.svg\"},\"offline\":{\"animated\":\"foundation/frontend/src/core/components/icons/status/offline.svg\",\"still\":\"foundation/frontend/src/core/components/icons/status/offline.still.svg\"},\"stuck\":{\"animated\":\"foundation/frontend/src/core/components/icons/status/stalled.svg\",\"still\":\"foundation/frontend/src/core/components/icons/status/stalled.still.svg\"},\"blocked\":{\"animated\":\"foundation/frontend/src/core/components/icons/status/blocked.svg\",\"still\":\"foundation/frontend/src/core/components/icons/status/blocked.still.svg\"}}},\"fleet_icons\":{\"moving\":{\"animated\":\"foundation/frontend/src/core/components/icons/utility/moving.svg\",\"still\":\"foundation/frontend/src/core/components/icons/utility/moving.still.svg\"},\"static\":{\"animated\":\"foundation/frontend/src/core/components/icons/utility/static.svg\",\"still\":\"foundation/frontend/src/core/components/icons/utility/static.svg\"},\"no_capture\":{\"animated\":\"foundation/frontend/src/core/components/icons/utility/noCapture.svg\",\"still\":\"foundation/frontend/src/core/components/icons/utility/noCapture.svg\"},\"heartbeat\":{\"animated\":\"foundation/frontend/src/core/components/icons/utility/heartbeat.svg\",\"still\":\"foundation/frontend/src/core/components/icons/utility/heartbeat.still.svg\"}},\"provider_icons\":{\"claude\":\"foundation/frontend/src/core/components/icons/providers/claude.svg\",\"codex\":\"foundation/frontend/src/core/components/icons/providers/codex.svg\",\"gemini\":\"foundation/frontend/src/core/components/icons/providers/gemini.svg\",\"grok\":\"foundation/frontend/src/core/components/icons/providers/grok.svg\",\"deepseek\":\"foundation/frontend/src/core/components/icons/providers/deepseek.svg\"},\"task_empty_icon\":\"foundation/frontend/src/core/components/icons/utility/task.svg\"},\"myelindrite\":{\"page\":\"web/pages/myelindrite/mockup/myelindrite.dc.html\",\"config\":\"web/pages/myelindrite/config/\",\"dir\":\"web/pages/myelindrite/\",\"post_api\":\"web/pages/myelindrite/config/data/post_api/\",\"data\":{\"agents\":\"web/pages/myelindrite/config/agents.json\"}},\"telemetry\":{\"dir\":\"web/pages/telemetry/\",\"strings\":\"web/pages/telemetry/config/page-text.json\",\"help\":\"web/pages/telemetry/config/help.config.json\",\"client_log\":\"web/pages/telemetry/config/client-log.json\",\"data\":{\"overview\":\"web/pages/telemetry/config/overview.json\",\"thermals\":\"web/pages/telemetry/config/thermals.json\",\"processes\":\"web/pages/telemetry/config/processes.json\",\"lab\":\"web/pages/telemetry/config/lab.json\",\"gpu\":\"web/pages/telemetry/config/gpu.json\",\"cpu\":\"web/pages/telemetry/config/cpu.json\",\"disk\":\"web/pages/telemetry/config/disk.json\"},\"captures\":{\"summary\":[\"overview\",\"summary\"],\"runtimes\":[\"overview\",\"runtimes\"],\"cpu\":[\"overview\",\"cpu\"],\"cpu_threads\":[\"overview\",\"cpu_threads\"],\"gpu\":[\"overview\",\"gpu\"],\"vram\":[\"overview\",\"vram\"],\"vram_processes\":[\"overview\",\"vram_processes\"],\"memory\":[\"overview\",\"memory\"],\"memory_processes\":[\"overview\",\"memory_processes\"],\"bottleneck\":[\"overview\",\"bottleneck\"],\"history_vram_mb\":[\"overview\",\"history_vram_mb\"],\"history_gpu_temp_c\":[\"overview\",\"history_gpu_temp_c\"],\"history_power_w\":[\"overview\",\"history_power_w\"],\"history_cpu_percent\":[\"overview\",\"history_cpu_percent\"],\"disk_now\":[\"disk\",\"disk_now\"],\"disk_space\":[\"disk\",\"disk_space\"],\"disk_folders_root\":[\"disk\",\"disk_folders_root\"],\"disk_folders_home\":[\"disk\",\"disk_folders_home\"],\"disk_incidents_daily\":[\"disk\",\"disk_incidents_daily\"],\"disk_incident_sources\":[\"disk\",\"disk_incident_sources\"],\"history_disk_io\":[\"disk\",\"history_disk_io\"],\"history_disk_util\":[\"disk\",\"history_disk_util\"],\"history_disk_latency\":[\"disk\",\"history_disk_latency\"],\"history_disk_backlog\":[\"disk\",\"history_disk_backlog\"],\"history_disk_daily\":[\"disk\",\"history_disk_daily\"],\"history_cpu_threads\":[\"cpu\",\"history_cpu_threads\"],\"cpu_now\":[\"cpu\",\"cpu_now\"],\"cpu_cores\":[\"cpu\",\"cpu_cores\"],\"history_cpu_total\":[\"cpu\",\"history_cpu_total\"],\"history_cpu_time\":[\"cpu\",\"history_cpu_time\"],\"history_cpu_load\":[\"cpu\",\"history_cpu_load\"],\"history_cpu_pressure\":[\"cpu\",\"history_cpu_pressure\"],\"history_cpu_events\":[\"cpu\",\"history_cpu_events\"],\"history_cpu_forks\":[\"cpu\",\"history_cpu_forks\"],\"history_cpu_run_queue\":[\"cpu\",\"history_cpu_run_queue\"],\"sensors\":[\"thermals\",\"sensors\"],\"fans\":[\"thermals\",\"fans\"],\"fan_history\":[\"thermals\",\"fan_history\"],\"top_cpu\":[\"processes\",\"top_cpu\"],\"gpu_processes\":[\"processes\",\"gpu_processes\"],\"llama_server\":[\"lab\",\"llama_server\"],\"models\":[\"lab\",\"models\"],\"history_memory_mb\":[\"overview\",\"history_memory_mb\"],\"disk\":[\"overview\",\"disk\"],\"network\":[\"overview\",\"network\"],\"history_disk_mb_s\":[\"overview\",\"history_disk_mb_s\"],\"history_network_mbps\":[\"overview\",\"history_network_mbps\"],\"gpu_spec\":[\"gpu\",\"gpu_spec\"],\"history_gpu_sm_percent\":[\"gpu\",\"history_gpu_sm_percent\"],\"history_gpu_mem_ctrl_percent\":[\"gpu\",\"history_gpu_mem_ctrl_percent\"],\"history_gpu_encoder_percent\":[\"gpu\",\"history_gpu_encoder_percent\"],\"history_gpu_decoder_percent\":[\"gpu\",\"history_gpu_decoder_percent\"],\"history_pcie_bandwidth\":[\"gpu\",\"history_pcie_bandwidth\"],\"history_pcie_bandwidth_percent\":[\"gpu\",\"history_pcie_bandwidth_percent\"]}},\"axon\":{\"page\":\"web/pages/axon/mockup/axon.dc.html\"}}"), He = {
		schema_version: 1,
		site: Re,
		serve_root: ".",
		build_inputs: ze,
		builds: Be,
		pages: Ve
	};
}));
// ../../../foundation/frontend/src/core/data/captureSource.ts
function We(e, t) {
	return {
		...e,
		json: e.json ? t(e.json) : null,
		scenario: e.scenario ? t(e.scenario) : null
	};
}
function Ge(e, t) {
	return e.routes?.[t] ?? e.source;
}
function Ke(e, t) {
	return e.endsWith("/") ? e + t : `${e}/${t}`;
}
function qe(e, t = {}) {
	let n = new URLSearchParams({ view: e });
	for (let [e, r] of Object.entries(t)) r !== void 0 && n.append(e, r === null ? "" : String(r));
	return n.toString();
}
function Je(e, t, n, r = {}) {
	let i = Ge(e, t), a = e[i];
	if (!a) throw Error(`No ${i} base is set for route ${t}`);
	return i === "api" ? `${Ke(a, t)}?${qe(n, r)}` : Ke(a, `${t}.json`);
}
function Ye(e) {
	return typeof e == "object" && !!e && !Array.isArray(e);
}
function Xe(e) {
	let t = [], n = (e) => {
		if (Array.isArray(e)) e.forEach(n);
		else if (Ye(e)) {
			"query" in e && "response" in e && Ye(e.query) && t.push({
				query: e.query,
				response: e.response
			});
			for (let [t, r] of Object.entries(e)) t !== "query" && t !== "response" && n(r);
		}
	};
	return n(e), t;
}
function Ze(e, t) {
	return e === null || t === null ? e === t : String(e) === String(t);
}
function Qe(e, t) {
	let n = Object.entries(t).filter(([, e]) => e !== void 0);
	return Object.keys(e).length === n.length && n.every(([t, n]) => t in e && Ze(e[t], n));
}
function $e(e, t, n) {
	return {
		ok: !1,
		source: e,
		error: "not_captured",
		message: t,
		run: n
	};
}
function et(e, t, n = {}, r = "json") {
	let i = typeof e.capture?.run == "string" ? e.capture.run : null, a = e.views?.[t], o = a === void 0 ? void 0 : Xe(a).find((e) => Qe(e.query, n));
	if (o) return {
		ok: !0,
		source: r,
		response: o.response,
		run: i
	};
	let s = typeof n.project_path == "string" ? n.project_path : null, c = (s === null ? void 0 : e.not_captured?.[`${t}.${s}`]) ?? e.not_captured?.[t];
	return c ? $e(r, `Not captured: ${c.reason ?? c.error ?? "the capture lists this view as not captured"}`, i) : a === void 0 ? $e(r, `Not captured: ${e.route ?? "this route"} has no ${t} view`, i) : $e(r, `Not captured for these parameters: ${qe(t, n)}`, i);
}
async function tt(e, t) {
	let n = await t.json().catch(() => null), r = Ye(n) ? n.error : null;
	return Ye(r) && typeof r.message == "string" ? r.message : `${e} responded ${t.status}`;
}
function nt(e, t = (e, t) => fetch(e, t)) {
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
		let o = Ge(e, n), s;
		try {
			s = Je(e, n, i, a);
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
				message: await tt(s, e),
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
			return et(await r(s), i, a, o);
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
		if (Ge(e, t) === "api") return null;
		try {
			let n = await r(Je(e, t, ""));
			return typeof n.capture?.run == "string" ? n.capture.run : null;
		} catch {
			return null;
		}
	}
	function o(t) {
		if (Ge(e, t) === "api") return Promise.reject(/* @__PURE__ */ Error(`Route ${t} reads from the API, which has no route file`));
		try {
			return r(Je(e, t, ""));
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
var rt = o((() => {}));
// src/data/postApi.ts
function it() {
	if (yt === null) {
		let e = He.pages.synapse.capture_source;
		yt = We(e, (e) => new URL("../../../" + e, window.location.href).href);
	}
	return yt;
}
async function at() {
	let e = nt(it());
	await Promise.all(gt.map(async (t) => {
		try {
			_t.set(t, await e.loadRoute(t)), vt.delete(t);
		} catch (e) {
			vt.set(t, e.message);
		}
	}));
}
function ot(e, t, n = {}) {
	let r = yt ? Ge(yt, e) : "json", i = _t.get(e);
	return i ? et(i, t, n, r) : {
		ok: !1,
		source: r,
		error: "unavailable",
		message: vt.get(e) ?? `The ${e} route file is not loaded`,
		run: null
	};
}
function st(e, t, n = {}) {
	let r = ot(e, t, n);
	return r.ok ? r.response : null;
}
function ct(e) {
	let t = _t.get(e)?.capture?.run;
	return typeof t == "string" && t ? t : null;
}
function lt(e, t) {
	let n = _t.get(e)?.views?.[t];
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
function ut(e, t, n) {
	let r = lt(e, t).find((e) => e.project_path === n);
	return r ? r.response : null;
}
function dt(e, t) {
	let n = lt(e, t)[0];
	return n ? n.response : null;
}
function ft() {
	return lt("agents", "roster").flatMap((e) => e.project_path === null ? [] : [e.project_path]);
}
function pt() {
	return st("projects", "list")?.projects ?? [];
}
function mt(e) {
	return pt().find((t) => t.project_path === e)?.display_name ?? null;
}
function ht(e) {
	if (e === null) return "Viewing all projects";
	let t = mt(e);
	return t ? `Viewing ${t}` : "Viewing a project the project list does not name";
}
var gt, _t, vt, yt, bt, xt, St = o((() => {
	Ue(), rt(), gt = [
		"projects",
		"agents",
		"fleet",
		"tasks",
		"sessions",
		"thread",
		"research",
		"advisor"
	], _t = /* @__PURE__ */ new Map(), vt = /* @__PURE__ */ new Map(), yt = null, bt = {
		page: 1,
		page_size: 100
	}, xt = {
		only_online: "true",
		page: 1,
		page_size: 100
	};
})), Ct = /* @__PURE__ */ s(((e) => {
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
	t.exports = Ct();
}));
// ../../../foundation/frontend/src/core/format/missing.ts
function wt(e) {
	return e.trim().toLowerCase() === Tt;
}
var Tt, Et = o((() => {
	Tt = "not reported";
})), Dt = o((() => {}));
// ../../../foundation/frontend/src/core/components/icons/VisageIcons.tsx
function Ot({ id: e, label: t, size: n = 16 }) {
	return /* @__PURE__ */ (0, Pt.jsx)("span", {
		className: "cv-icon",
		role: "img",
		"aria-label": t,
		title: t,
		style: {
			width: n,
			height: n,
			color: It[e] ?? "var(--cortex-steel-bright, #ada9c4)"
		},
		dangerouslySetInnerHTML: { __html: Ft[e] ?? Ft["utility:agent"] }
	});
}
function kt(e) {
	if (!e) return null;
	let t = e.trim().toLowerCase(), n = Rt[t] ?? t;
	if (Ft["providers:" + n]) return n;
	let r = t.split(/[\s_\-/.:()]+/)[0], i = Rt[r] ?? r;
	return Ft["providers:" + i] ? i : null;
}
function At(e) {
	let t = kt(e);
	return t ? It["providers:" + t] ?? null : null;
}
function jt({ provider: e, size: t = 16, withBadge: n = !1 }) {
	let r = e.trim().toLowerCase(), i = Lt[r] ?? r;
	return /* @__PURE__ */ (0, Pt.jsx)("span", {
		className: n ? "cv-provider cv-provider-badge" : "cv-provider",
		style: { color: It["providers:" + i] ?? "#b2b7c6" },
		children: /* @__PURE__ */ (0, Pt.jsx)(Ot, {
			id: "providers:" + i,
			label: e,
			size: t
		})
	});
}
function Mt({ status: e, duration: t, size: n = 16 }) {
	let r = t === void 0 ? e : `${e} ${t}`;
	return /* @__PURE__ */ (0, Pt.jsxs)("span", {
		className: "cv-status",
		style: { color: It["status:" + e] },
		title: r,
		children: [/* @__PURE__ */ (0, Pt.jsx)(Ot, {
			id: "status:" + e,
			label: r,
			size: n
		}), t !== void 0 && /* @__PURE__ */ (0, Pt.jsx)("span", {
			className: "cv-time",
			children: t
		})]
	});
}
function Nt({ name: e, size: t = 16, title: n }) {
	return /* @__PURE__ */ (0, Pt.jsx)(Ot, {
		id: "utility:" + e,
		label: n ?? e,
		size: t
	});
}
var Pt, Ft, It, Lt, Rt, zt = o((() => {
	m(), Dt(), Pt = A(), Ft = {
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
	}, It = {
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
	}, Lt = {
		anthropic: "claude",
		openai: "codex",
		google: "gemini",
		xai: "grok",
		meta: "llama",
		moonshot: "kimi",
		zhipu: "glm"
	}, Ft["utility:dateRange"] = "<svg color=\"var(--cortex-data-frost, #5ee7ff)\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><title>dateRange</title><path d=\"M4 6h16v14H4zM4 10h16M8 3v4M16 3v4\"/><g class=\"cv-nudge\"><path d=\"M7 15h10M14 12.5l3 2.5-3 2.5\"/></g></svg>", Ft["utility:coverage"] = "<svg color=\"var(--cortex-far-sodium, #ff9e1b)\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><title>coverage</title><path d=\"M4 12l8-8h8v8l-8 8-8-8z\"/><g class=\"cv-pulse\"><circle cx=\"15.5\" cy=\"8.5\" r=\"1.5\"/></g></svg>", Ft["utility:exhibition"] = "<svg color=\"var(--cortex-data-frost, #5ee7ff)\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><title>exhibition</title><path d=\"M4 4h16v11H4zM7 12l3-3 2 2 2-2 3 3M12 15v3M8 21l4-3 4 3\"/></svg>", Ft["utility:behavior"] = "<svg color=\"var(--cortex-threshold-luminous, #9b6bff)\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><title>behavior</title><path d=\"M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM15.5 8.5 13.5 13.5 8.5 15.5 10.5 10.5z\"/></svg>", It["utility:dateRange"] = "var(--cortex-data-frost, #5ee7ff)", It["utility:coverage"] = "var(--cortex-far-sodium, #ff9e1b)", It["utility:exhibition"] = "var(--cortex-data-frost, #5ee7ff)", It["utility:behavior"] = "var(--cortex-threshold-luminous, #9b6bff)", Rt = {
		...Lt,
		chatgpt: "codex",
		antigravity: "gemini"
	};
})), Bt = o((() => {}));
// ../../../foundation/frontend/src/core/components/RecessedWell.tsx
function Vt(e) {
	return typeof e == "string" ? wt(e) : (0, Ht.isValidElement)(e) ? Vt(e.props.children) : !1;
}
function j({ tone: e = "quiet", valueState: t, valueThreshold: n, utilityIcon: r, statusIcon: i, iconSize: a = 14, tooltip: o, title: s, tipPos: c = "above", role: l, dataLabel: u, ariaLabel: d, onClick: f, stacked: p = !1, iconOnly: m = !1, className: h, style: g, children: _ }) {
	let v = !m && _ === null || t !== void 0 && _ == null || !m && Vt(_) ? "missing" : t, y = (0, Ht.useId)(), b = [
		"cortex-metric-pill",
		`cortex-tone--${e}`,
		h
	].filter(Boolean).join(" "), x = v ? {
		ready: "completed",
		good: "completed",
		warning: "attention",
		critical: "blocked",
		missing: "offline"
	}[v] : i, S = x ? /* @__PURE__ */ (0, Ut.jsx)("span", {
		"aria-hidden": "true",
		children: /* @__PURE__ */ (0, Ut.jsx)(Mt, {
			status: x,
			size: a
		})
	}) : !v && r ? /* @__PURE__ */ (0, Ut.jsx)("span", {
		"aria-hidden": "true",
		children: /* @__PURE__ */ (0, Ut.jsx)(Nt, {
			name: r,
			size: a
		})
	}) : null, C = v && /* @__PURE__ */ (0, Ut.jsxs)("span", {
		className: "cortex-value-state-label",
		children: [
			v,
			n !== void 0 && `: threshold ${n}`,
			": "
		]
	}), w = v === "missing" ? "not reported" : _, T = o ? /* @__PURE__ */ (0, Ut.jsx)("span", {
		id: y,
		role: "tooltip",
		className: "cortex-metric-pill__tip cortex-tooltip",
		children: o
	}) : null;
	return f ? /* @__PURE__ */ (0, Ut.jsxs)("button", {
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
	}) : /* @__PURE__ */ (0, Ut.jsxs)("span", {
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
var Ht, Ut, Wt = o((() => {
	Ht = /* @__PURE__ */ u(m()), Et(), zt(), Bt(), Ut = A();
})), Gt = o((() => {}));
// ../../../foundation/frontend/src/core/layout/backdropFilm.js
function Kt(e, t = {}) {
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
var qt = o((() => {}));
// ../../../foundation/frontend/src/core/layout/useBackdropFilm.ts
function Jt(e) {
	let t = (0, Yt.useRef)(null), [n, r] = (0, Yt.useState)(e ? "film" : "still");
	return (0, Yt.useEffect)(() => {
		let n = t.current;
		if (!e || !n) return;
		let i = Kt(n, {
			onState: r,
			onFailure: ({ kind: t, error: n }) => {
				Ae(n ?? /* @__PURE__ */ Error(t === "media" ? "Background film media error" : "Background film playback refused"), {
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
var Yt, Xt = o((() => {
	Yt = /* @__PURE__ */ u(m()), qt();
}));
// ../../../foundation/frontend/src/core/layout/Backdrop.tsx
function Zt({ light: e, dim: t = !1, backgroundVideo: n = en }) {
	let { video: r, state: i } = Jt(n);
	return /* @__PURE__ */ (0, Qt.jsxs)("div", {
		className: "cortex-backdrop",
		"data-light": e,
		"data-dim": t || void 0,
		"data-film": n ? i : "still",
		"aria-hidden": "true",
		style: {
			"--backdrop-artwork": `url("${$t}")`,
			"--backdrop-poster": `url("${tn}")`
		},
		children: [
			/* @__PURE__ */ (0, Qt.jsx)("div", { className: "cortex-backdrop__atmosphere" }),
			/* @__PURE__ */ (0, Qt.jsx)("div", { className: "cortex-backdrop__still" }),
			n ? /* @__PURE__ */ (0, Qt.jsx)("video", {
				ref: r,
				className: "cortex-backdrop__film",
				src: n,
				poster: tn,
				muted: !0,
				loop: !0,
				playsInline: !0,
				autoPlay: !0,
				preload: "auto",
				tabIndex: -1,
				"aria-hidden": "true"
			}) : null,
			/* @__PURE__ */ (0, Qt.jsx)("div", { className: "cortex-backdrop__fog" })
		]
	});
}
var Qt, $t, en, tn, nn = o((() => {
	Gt(), Xt(), Qt = A(), $t = "/brand-media/brand_artwork/divergent-cortex-master-00.png", en = "/brand-media/beyond-the-portal-assets/beyond-the-portal-1440p.mp4", tn = "/brand-media/beyond-the-portal-assets/beyond-the-portal-poster.png";
})), rn, an = o((() => {
	rn = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAG4AAADACAYAAADlTVZlAAAoUUlEQVR42u19eZxkVXn28557b+1VvU73LAwzzQwjIMsnmOBGxAQl8KmYROP3U6OCJmgiASQxfOaLUWPUuAUxiUjQKAHUIIjLKBMxCig7DMvAMMMMzNJLrV1V3V3bvfec9/vjVnVXVdfeXT3dWM/8aqrr3lu37jnPfd/zbudcQg9dBTPj9pvuRTqdQiY7h3Q6hVR6GuHIJG669d+w6/bd3oOHnuufnUmvz+dzY6ZlnmRL+2Svx7t9ZHj9P+TN3E8+/NH3LjovHeuGvVjw/Zt/BU3TkUpPI5GII51OIjWTwvj4Ydz6w6/TD759n+fo+OG+2dmZ0Xwhd7xpmmO2bZ1o2dYJUsrjpLRHlFR9ipVHCEGTU+MYHhy55k1vestVf/iOc1X17/WIaxN33v4okslpzM3NIj2TQjqdwnQyjn3P7cXP7r6dvvefd3vHxw8PzM3NjeYLuS2maW6zbWu7ZVtj0rY3SynXSSVDSikXM4OZK86v6wai0Sm177m9YmzLtqe2btl2/te+9U9T1dfRI64G7rrjSUQTEXjcHkTjUaRT00imppFIxLB33x7c++BPxU3X3+mPRKf65+ZmN+QLuS2WZW03LXObbdsnSNs+Tko5VCRIXyCoRFLtbhdCwLZtvv/Be0gIgZHh0fzQ4Lp3XPTmt3//T//yLRXH/sYTd8ctv0YqnUIuO4fEdAKpdBKJRBT3PXAPnn3+Me0//u3H/mg0PJjJzG4sSZBlWyfaljVmS7lRSntYKRlQijVmBUeAyqWotS4mAgzdxU889RgmJo9QX18/QsE+uN3uGz7xsc994A0XnSnR9llfBPjZD59CLDqFWCyCVDqFZGoa4fAkbvvBdzATTek33nxbIB6PDWcycxsKhfxYwSxst2xrm21bW23b3iilHFRSBhQrUUvFLRVulxtHJ47ws/ueJsUKwWAIQX8QpmU+99rXnPf6r/7HZw6XH/+iIu7he47g4IH9yOfzSKWSSEzHMJ1MYCo8gdt3fhN7HkwYv7h7V3A6mRjOZDKbCoXcCaZpbrMsc5tl21ultDdIaQ9IqfxKKapUb92DrhvI5bL8+BOPkGmZUKwQDAQRDPRxKj0tTz7p1PecfdY5t3z8c5fNf2fNEveD79yPWDSC6WQC08k4kslpjE8cwc67vo377zroeujh+0LxRGxdLp89Lp/Pj5lmYbtlWdst2zpe2vZ6W8oBpaRPKTUvPcwMopXtEiKCoRv85J7HKD2TBsCQyiEuFOzjaCxMmzZuvvnDl//fi//PxW+w5r93rAlohB999yHMzKRQKOQQiYSRTE0jnojiwMH9uOfBndh1+273k0/t7kulp0cz2cymQiG/zTQLJ1qWNWbZ1hbbtkallH1KKe8CQYySlnM4OrZd4PX6+NChA5iYPEoMgFlBKoVAIIi+YB+HI5MUCvUdfvUrzz3v6zd96UDpxloVxDEz/utbv0AsGkEqnUQ8EUMsHsGBg/vw4O6f4/b/vNe7b/8z/emZ1Eg2m9mSL6o40zK32Za12ZZyREq7T0rpLo0/1WPQCgtSC20GPB4PZmbS/Nxze0mxgmJeIM4fQF+wnyOxKdI0Tb5kxymXrus//uvf/uG1TntW8mK/d+PdsG0bqdQ0piKTSCTiiMUj2LPnCex57gG65Yb/9j5/6OBAKpVcn8tlji8U8tsKhcJ2y7ZOsC3rONu210lp90mlDKUUyqUHWH3k1AMzoOs6NKHx3mefokIhDwYvIi4U7OdobIoUK2xYv+n2v7j0ine8/7K3FgBA78aF/eS2xxAJTyJVVG2J6TjC4Ulc+qF3IZ4+Ir75rz/ygXnQMIz1/X0DW15+1iu2v+OPPrjdMq2tlm0dZ9vWOillQClpKFUuPYzSvbZWSKoGszOuuVwufv7556hgFpzGNLBSmRkzM6lX/PKen29n5qeJqHPi7t31HA4fOghN1zE5NYF4PIJINIyp8AQu+qNzYXJau+5Lt/oBGjQM18bh4ZGtF7zhzdveftGfbbcsc8yyrI22tIeltANSqiX5QGsLjEAgyNFIGOl0CkTU1LUgANlcZsPRicOvI6KnW+6Z2268F/FEBMlUEtFoGIlEDBNT47jr3tuRi7J+/Tdu8U9NTQzPzKQ25XLZLflC4cSCmd9mWdZW27I22rY1JKX0SyW74gOtJXg8XoCZn3/+OZJKQrEqjsmLx7hQqJ+j0SlSSkIqidHRDT9533s/+LYrr744O0/cD799P3z+ACbGj2Ji8gii8Qii0QgOHT6I+x7dhReeyhm33n5LMBKZGp7LzG7KZjMn5Av5bZZpbjdNc4tlWxts2x6UUvqUkqTUyvhAawmapiMUCPLzhw5QPpcrjmutEWdLGz6/P3b2y199/hc/e91uuvG6n+Lue+7Ck0/txsNP/Q9+dedzrnvv+59QNBpZNzM7c1w+nzuhUMhvLxQK20zL3GJb5qgt7QEppU9KBWYncO34QMCLU70tDwb6BzkaDSOZTBDD0TwtE6dsEBFO3H7SR+576Gef14WmDfj9gd/etu3EbZs3b9nxmc9/7ATLsjZbtrXetq1+KaWn5AMtMrGrSFo8RvUAAAxGKBjiTGYO6XSSWhnXqkEg2LaFxHTs/E9+9Nqv6c/sferl8UTspomJo8MFs9DWCblHUktwuz3QhIZoZGrJ6mh2Nv2yRx9/8Ex9cmrcFYlFPKG+fsTjUTj+UQ/LBSE0BP1Bnpw8SlLKJZ6NkMvnBienxt+iCyEok82QaZkYHhpR0WhYSKV6I9Uyob+/n1OpBHK5bEumf0MQIKWN6WTizTozCADNzM6AQDQwOMzxeIQULzi7PXQAZgSDIbYtC8lkZ+NandPCNAvH6QwIwKEoNZOigf4BHhpcx7F4lICe2uwIDLjcbvi8Xp4YPyo6N9jqfo91gKk8oZ5MTtPQ4DAPDAxyIhFfq5GlYwoSAgP9A5yIx4Rt23B6thPy6ve+7uxdII8BxBMxGh5ax/19/ZxMTVNPZbYDxnD/EOfmMshmM83CkB1DB0NU3wzMQCweo9GR9SoU7EM6naI1G9VdQTAzgoEgdKEjnopQ55I2f8a6e3QGE4oiVX4Ys0IkGhaj60bZsm3Mzc325K4BGIDLcKE/1K9i0bBYlnhsg1PoYFCFI132p5QSkViE1o+sZyUlZTJzazef0mUQEYaH1vFMOiUsywSBlh6gaNDVOsAErj5k4Qdt20IkGqaRdeuVbdsin8/9ZpLHJRq4rDySoAkBTdcxNDDMyraQyczB6fHuWuQ6l3idD+ZX3yWEgmkiGguL4aF1HI9FqWAWinHKF1/Iy+mCBZKICEII6IYBl+GGx+WFzxtgrzsAnycEnysIrzvAypijhx+9m1aqV8oSqZU/t6Cinah/vpBHYjpB69aNqnB4UliWtSYFr4KYYiPnydF1hxyPj32eAPzeEPyeEHzuEDyuAFyaFzq5QNAJisAKYMVwuQ2awQtSsdKW/2Jro+gOVB7J1d9kJzqdzWaQIBLD60Y4Ep5yYm+rkbyi5pgvu4Oj3R1yDLhdbnjcPvZ7Qwj4QvB7+zjg7SOvKwi37oMhPBCkE1gDlMPvojJyrfhiwOt3cSJlr2gTnbr2smG0XmaGAYCA2bkZCCIaGXEkzwlKHwv2eD6NxFxS+Atjjtvlgdfjh98b4KC/H0H/AALePvg9/fAYPrg0LzThImIBMFElOWWd0FSGCB6vwTKuVkxNAlXFQlXKcv6tsgqEkEqnIISgdetGORye6lporHQTMXhBd5MTcdc1HW63B16PjwO+PgT9/QgFBhDyD86rN7fugy5cJEgDWMxLToWhsUQITcDt0sBqZcd7R1VWOHANunG+kJSQmE7Q0NAwhofXcTQWobICrNZRNo5yiaDiaUpqzeVyw+8LIOALcSgwiP7gEIL+AQ75B+FzB8lj+GBoHhKkA3DCgg45pfN1sUMZMDw6BBHxCicn9eKdXNsdYCw2gcuQSMQxMjKK4VJQusGlV1YRM0AEQY5B4HF74fX6EPL3cyjokDMQGi6qt3543QEYmoc0YYDgqDaUCl/Lr3eFwQz4Q242s9bST9YmargDZRdW94JL3cWIRsM0OrKe+/r6MZ1MzLeoJIAkBIyiQeD3Bzno70NfaAiDfSPoDw6hPziMoK8fXncQbsNLujBApAFM8+dZqckXjVArEEIE9A/4Ec/PdCkiWR813IHSBIjq7bU+AYoZkWiY1o9uYMNwgSVTX2iAB/rWYSA0jKGBUfQHhxHyD8Dv7YNb90LX3M64g9VDzuL2UtESJQiNoBsCukvAcGlweTTb5dYyHp+e13V9MDE1Y6z09erM3MAdqGxLue9TAgGQSiESDdN5r32TfMWpr6eBwHqhCQMalZIPjnQeM3Jqa3oQASQImkbQdIJmCBguAcMlLMOj5QyXSLs82rTh0iKGW5syXGLCcGvjuiEmDReFdQPeyAuFmwDatNJN0oH6RC1uce1Od8iTiIRj9Ky+j37rZUMc9PXTsaj6qpiJQ0Wp0YrkGATdIOguYRkukTXcYkZ3UcJwiajuEpOGS0xohhg3XGJSMyhsuJBwe5AiL7IA8rt3TfOGrUEIQbAtQNNpCzOvrANXhF4ipMp7WdwhdTZWGKSKaXx8koR8mM866yzesHETCRJdq1wukSOEQ44oSo5ukKUZIqsblNYNMa0ZFNUNmtQNMa4ZNKHrNKk5EhN3eZDWfMgAKOy9Z5YHRj3QdQFpMaQN5BdqhjF26iBMAxgedbZlYixWjqpK6GDMB5krBaQ6fsItCQ8RYTadpWcePwiw4LEdG8kwjDaG7rJ8PBXVWVGllQjSdLKERhlNpxlNp2lNp4im06Sm0YTQaVzTaVLTKawZSBhupI2AQ8y+X2V5YNQNJQiwGNImFHIAks4vDp8UxMjoagwFLYZem40azncbQkNEsE2Fieemye0xeOtJI/D5PIvdBZoPeIBowRggAVNolCWBGaFRQgiKCg0TQqMJodG4EJgUOkU0DQndhbQ7gAw0FF54tMCBfh1CI0ibISXBzANIOz83eoIPA5vWBjHN0KI7UN3jXPFi8KKqZgBgJswlLEpG59gzpnGwz0tEBBBMImSIMEOCEkSIksAkEY2TwIQQNEkCESEQ13SkXT5kNS8KE3ss9vg1MBGUBJQELBPIFTMpJ7zcc6z7c8VQY5oVV7zVErXawldfJJVFxFLA49fuIIGdRDRJhAgICU1DWnMh6+mHGdkv2XALMDFYAkoRbBso5J3z+AYNDL5IJGap0Cv9tzoyVp4g52qLpJWfcdImRLQTzDc4sUdHc7IELAvIZQG3XwMTXjTqrJsoFcRWgOu4A23zVXlWACwGjj9mhtiLCgIojVIOGroDv8ETElcbBJhbdwd6WDUQqJmMqTZQUNOwbJtK6rG/XBDFusqa7gDQorS1SEdP0y4fBBiipmi17HwvMN6seKhnKy4fBAM1g8GtO9/l6FGzUhDg8kBpDee7yh1YorbrKctlgiiGvCpEpX7ZCdfTqq2hJ5DLhqLElflxS3C+e7ysHMrGuKU7302P6C3T0BYarZ25MMZVDGCtZb4X/9KxbupvDoTzWlx3UvGpReebivUlPSwXGkgcM4uGxUEtMdFiurUXOWkLjfxix6qcF6sa3lujyuby0vAeVhQC4Mp4JbfqfPe0YrfQiqkgeFHIq4Rld76xPKf4zQE1GuMAFuUzizpyvue398zK5UKtGR3lKEpcNS/V0lZfeZajSZC558W1jeZ+XN0jWilGbo2P3jo3baORxAE10jqN3IElSQ31ZK4NNLrPBZePcfUzqU029fhYfjTuU4H5Ki+u8bY8me8eOkWjyEmx0qscLTvf7TsJPapbRZOemk/rlA5ubD82db6b2ZU9tAFqYpzQ4qhVLee7lV7vFZ2sFOZVJXfgfHeAnsy1hcZ+HNVzB4qfav5d63MjieoJ2/JCwIme1ERLme+y3T1ylhfN/LjKJGqbubg2dV9PVS4TipEToKVcXJ1xcGGOdxOZ69HWHppZlbXr7Frt5TbqUXq6dNkgaoci65mYZU73Kljt58WMZj27ULrQcPZNg9mq7V1Lj+m20DiRupiW5c9899A2GqdSG+binO+3Wnbeo3clURVg7izz7YBasT167C4TBFendVD2qVk3d2SF9tASGA0fXSoqRrGOM9890lYai8a4dpLhHdDVY3iZUGPCB9C0f+sduxYfRLBGIapN/ybFlYte1ZN8elhONPbjqLmv1iDz3SOrK2iWuBaLbMlOMt+tk9ejeZlQZpzUskbanvPdG+SWGfU6VFQ4bB07350c2kNDNMmU1Qx5dex8Nw+e9IhdJggujWvLkfnu0bLcqNujFRLXbuZ7EXoj3IqhuF5lG9m2CnbbSvpwb2p/O2h57kDx4AaZb64iq10Weqy1jqYZ8MqlMmp9nRvv7uGYoLiW1+LahXbClz13YeXhTPqoXXPXUjf3mOgSms3W4fIHRsx/p/GCGW3/Sg/LDgGujFe273z30B00ti8qStDrZb5bT6A2deR6lLeI5lYlo2K9yo5s/B4dKw7HHWiVtZrOd+us9QIr7aHRRKn5BWpqO99c9t7c+aa6exadsIdmaDoHHDWWPaz4ZuuZ7x4ry466XapzecFQ2dGdrGbYVBV2qCuf/fqHQADcpo6tH7ymmx21atC0dKF6KnHNWah1Mt9tc9vhal4vueQreOy5Kfxy//O478vv73qnrR40dAeqp1o1yRPUVJHdrfM6+J2/EgNB77m6Lra/6vIbcMNlF+C+f7642722GtBg0kfZAyNacr47R8dryW48ZQzPj8cvOTSZ2PmZd53zd4aub3/Vlf+BGy+/EA9e+yKVwBZCXqKdRE21cDZalaECLZic9eA99XxEp2eFtOWOVDr7yYNHIj/55/f+zt8burbj7L+8ATdfcQHuv/bSrvflyoIbDi2Vj2jpKPO9cES3jBOIEJRSsEwLIb+LzXzhxOnk3McPj0d3/tv7XvsJl0t/ySv/8mv43lUX4oFrXhwqtChMdXusaFW24Ehz2ekaON/d0bQMQYS8aWHA74LyGrAtG6Zpbk+n7Y+Z+fw7v3Hpud/RdO3msy//xrM/mAjz1q3H44y/+NrK9HLX0MA4AReNk5Yy341O18oMus4bUJqWYBYK1B/wsEsTMASggWFb1rbZmbm/jUZiO2/5i9/9tG7op5z+59fRzr+5AA988T3d799jgKp1ThY6qv3MaQtLZXS8uK9TXyEIkFLCgELQ52JdEHQNMARBA0Na1lh2dvbq6Wh85+2X/+5nNV0/9ewPf1l894o34P4vvbgIdFYWqugirjT/WunqVszRJQUqHYkjci7YMk3q87ng1gUMQdAFFggkQFrW1tmZuY9EwrGdN3/won9yGfrpr7jyUvGND/wefv7ZPzkmHd1+kxvf5RXLHjbq/7rOd0UldH12lhpgJhRrCQkAK5CyEPS7WSNAFw5phgA0AhQDpqUwly0cP52c/aujE7Eff+2Sj3zB63Gd8bt/837xlUvOxc8+865ud/2S0EwW5pfLqHYHOtNp3HjPEh7RUpI4IoIggm1aNDQQ4LHNAyrgc0EjgJlhSUbBVijYCqbNyFsSs9nC5mhi5sqDRyI7v/DOq7/ocRsvO++S12ufecc52PXZd5etjLTaUP+6dKCBO9D6eUrd27UmEIqkwSFQMcPrNfj0HUMikzU5HMtjfGoGiWSG8paCrRhSMSwJ2Moh1C7kN8nZ/BWxZOaPP/7n/3rb0EDwW8JlPDFx4wfsrl14l6CjzuT9VjLf1UmfRoucL41SriCttMCmcHspsOMsyz8Xdw1tTGFsewHhWJYPHprGkfFpyszlYUmGZDjElQjMFzYmZguXRZLZtxLR9aedd8ZnABSOHQ3tQy9FTjqvbi1Tr9y90oUSaaUXM0CGIdwbtn2PsH23nEu81TWX+F+hDWn32Ik5xBMZ3n8whr37pzAVSVPelLAZkAqwigQO9BkbBlx8fjgc+xLWGnGLFxqt1d21HO/2st9LG0UqrUoCgaEAECDlITkT+4Kx9Yxv6tnU76jc7B8bufTrNo/MjGzathlnvSKLgwcjvPuJw3j2QJiSMzlYijEyEODjBz0Eq8CmXK1jXH3oqLEQWyNyGqvP5hOSOwNXWJVEjuSUDB7jhDPAmZk4lLxd23jSTm0mepoys3/AZuaiwYHsSUPHbdTO+O1TMD6e4IcfPsB79hwivw5IswB4vceo65cGfXE8rAkVHfZ+cdXDJVuVgmheVTonI0mBVy5cXmRXgZkfyT595yOBM9/2Vbbz58EuvN3jL7xqi8sTHBY5hMwUP7Q3KoJeZ0KfWnsCBx0V5XnL8Nwi7mBPC3BIW1j2UjGDnZmUquK40fOdH4vsAktzHEp+k7yDt8LKXKUKk5+QySkSdo6dSIzT9LVI3LyarIghl9As893d/GkFHMIcaSMAqkQXkax5/Oj5EKPng5QA7HyGgHESpSmz5NwERRUg1yBzznMHAHSS+e4AnccqaUHqgAWJQ5XEVYOOuxA0+oZSW51t5efiJidYpRDzpK3qm86pISxJCQDI0iXXkbhGKAWsCYACr+LISX041nULVUCNMt/dh+OAlyxLhiNxqDHGtdxwctQl81od4+p2VSNUuQsr0PDyWCUzQ3HxyfSdSFyZoaN4CcUw3UeD0gU0CXfUzHy3cur2LqQZyv04LnY2kQCAjlQllfwT5tVMXF00dL6bZb65zvZuoCRtRXsCih31CVBnqhIOgZKdcW6toWq5jFYnfdTZ2bX2L2TAS5kBxQAJAlEHEldunarVbpjVhliQmnZq7aoPa7W4bxnycXB8OMUomZhtS1y1870GeSv5cfWvvrnzvRLg+YhJKWoyryo7ME6AcrdibY5xerWKW51t4CrnGwtWZScSVzxXyRVYnW1ujObPHQCWs2VLsiqpLGpSJI7blTjGggPO4GIEZu1RJ2rpwob++KL9dQKay32hxQy4Y1E6ZjwRcadWJcGROKm6f+1d6Q+0VVXQJJHaxcGiVHPCzAvGiTP4daAqnaiJo3LXorwtWtq3ClyfpJrlDl1TulxRsrCgKoFOJK7iJljdkZO6EIt9gHLnu2xPs8aVPOP6WFo+DmXqjYv+F4jRgR9XbDgkr82UTun6F6V1OkJXrbMFiVNFg6JoDTKoA4krnUutZYljOOXOS7j47o8SC36cUiUHvKSsO1SVKB/j1h5ztY2TFjPfHTjjnZfnUaXzPR856UDiSpCKF/J6awy1l/YtxyppFZWFqEqSUtTyHcUqnXPxWo5VNq9ibQQul76udYAxf3dVSVxn7kDxXaq1HDkpX9q3bed70RH14QwsHfaRmC/sUbwwxnVsnBSvWzKv3VhlexLXyAHvbusdV4CLlmDZGIcOgsylm2DtS1y9IpPaJNVXiw26oL2K9UVfprKgsORSeV7nqtLxB4uxyjXInA6AuIqk1uZ81+uShruWFGRmLHT2/BjXoTvARedbdXdw7hoEly+XUQ9N29XtIgbHYy4RVlJvRAKdSByKWXTJqz4fV3+5jEU7mzViKcmAju3X4vycYqhLKUcnCEHc0RgHLJwLaFovtRoxb5w0K61cppuyw9OQM76pBT+O5/NxnY1xJYlTzGuyWEgHo7mqrIcVa69eNEzUggkPQIjOqrxKFqVUDLmSzVjOHmnoDrRYQtlywzvsodjEYbi9bvJ63ey2iLUck5P4Jgtub378m2+HZA2W1CChg2EAEJAgCM2Nky++ZtF1zBs5q778vjaKEsctOd/Ve7k9G7/jkWTPg3uwJ6HzWWOjeNUwyfSczZkC24MqFgv/6OuvUdA2MGiSgDSApNCM/Inv/Zf8f//1S9nbtxl3/8MbAU0UitNYBQMkFUMqQC7P5LIVR+WqC3XRJPM9f0xLJ2obr/vDt+If/vHfcc/Tij504aj+yhNdBGaX4uQOztI1OsiSjDmleI5txC07mXj8mj+YGFy/I2wrGlcK4Wd23Wn29bmvZ0u8DJqxSdM0n65rbgW9UKyIXlPQudZaCdyEpOqqsFbp6Nh4ExACODiVxadunaBLfm+U33SmjwzNKS1kxS7bVoO2zYPS5uMti2EV1zmxbMCy2U49vSdr2ZxmiIKmu/ZuHdu40zeQf3q2oBJ+r57lA18Fbf/gseSiLTiqsswBX5T5rvpCbY5WRtkIQUjMmPjKzkmanB7md7+2DwG3I262zbBKL6kW/rYVLIt10+aQZauQaTMsaW5XpJ/u87h+MjTg+dbxQwH9i5/+kX3HJ96N4T4PXnPF9ceAijb7orVJH0vYv5Sja12wIBQsiW/fG6XP3hHH4TizKq1fUiTLtis/W7JEImBJgiWBXEGOJmfzF49HZ+/4xWNHbuwLeS7sD7j8P77/KG756Lvw5PUf6nrnL6kfuHyqVbvVzE03dgelQp9fPDlNn7otjCePSJYKZQQtJs+WDEuh+CJYCjAlkDVlf2Km8LYjkbnv3vPE5HdGBjx/GPBqfZ/+r3244a/fiZkfXb1yDWsDotaqMnU5WEXGFxVXX3j6yBx97odh3LvPYlsS7Go1WSJPoviiine7+J4tyEA8bb7xhXDmprufin/v5OOC7/S5taHf/9jD+Ncr/wQPfvfDx7rJFVh4DFk1ukDScp+SiKAJQng6T9f9d5h+/HiO85ZgKatUZZmk2WUSV/nu/J0tsDeaNs87MJX5xv88Of39c1468H6PS4y++2/24NrL34t7v7ySBkz9UcxZoKaDLu3wgRJdkVkhCHN5G7feH6Nwqp/PP9XHOmzHaKkjaZaksn1lxyjn3ZTsmi3Y58zk8q9MzKo/e8s5Q/9p6PT9c64aH7/2ivfjtI35bjRlUYfVbXNJVbZfdt7Ip1t5CHLU5C/2JOmm+9OIZgQrVVstLiKrfF9R8hQLEAnYivRURv3WkZh1ze7n8zuvfsfgRwyNTnjdR/rg8XV3wQYq+78aOrfkXbVCVMu5n+41tGi0PHVolpJzNl9weh+v8xNZqlxd1lOVxXcJKEUgEiChQZAGIg2ShZjJ4fSsJU9PZa1Lrn6PvOVXO29/8PixC7qYWqh/6kVL+9ZecK2s52tMyVodMldsatFoGY/n6NaHErQ3qlhBK5O2aumrfJeKgCJZgkSRQDH/t2KB2Ty9ZDJJn7jr7se/lcnOjXavMfV3lVmVzZ3v+mi5FnpFOCYiCEFIZSz8dHeCdh8tsCKN7UaSpgBbEVBGFs0T6LyXJFCQBoZAtoBRy7LdXW1Lne2ioapcRuf7WKQqBTnO+q+fnaYHDs7BhsZSVUsaYMty0qrJKhJZ/iqSauiCDY26djNSqYS7VtvmIycdZr5Xk5qs2XgiKMXYczhN9+1LwmRihoApUeEKKKYqYkqvSmmjspeuaQVN18xuXn29Pc7Svlw1jpWhVWJWM4Elo+VwLENzeZtPHxtkoRlkWQq2hEOa0OqqRmd7JamAgMelpQ3dcAHoqrqshYZzB+qizv6WHhlxjFBaPT0xW6CH9sVoNptnQ9cgi2a/qClt5cZJJbGCNLgMLaZpRtccOmpQQCxacQcaS+HayiALImQLNh4/GKfkzCyHvBqLptK2eLwTQsDtMsZJ66aqbPT8uGZF5Ys+VL1aJG01cUtFZ/3Zo0kajyYQ9BDrmrZY0mqMd6JEqtDgcbsmCKKjKrPmHTY/qaUmKlVljfKE1RYhWS7Mj3uRGdp3eBJuzWS3S3d8uCppK5FVPtZpQkifzz3e5Y5pJHEltFCewDX/rLOhJjpvJEM4C6YtvJbcK0WjLZLK0hMHjpKy0uxziwWCqsY7UYymEGnQNFEI+H2TrUWelh+Vj9ks76cWK7wW9jbOgi+tdRoPBN3PDgbdB/0efc7QBURRYpZKZslomc2aeGz/UUqnw8rvZi4RVCltCy9NiGwo5I/V97SWDmpwZmfuQCdnbSR9yw4//ujVx3/+2aPpb04msmPJjHXKbNY6PZO3T8mZ9ljBUussW3mkWkweUWv9SkQwLYknD06K7XmTt2waY1MFyJniVZK2BenTNUwPDg3Flzq/sFPojYJVy1zdvBR+2ZIqx4wjc3n7yCP743cfmtyL7/39uwMP74+vj6Zy21Jz1kvnctbpmYJ9ct6UxxcsOWRJNlQbZJac9f1HY5TJFfjkbTsY2hBJXixxuqamB4YG57o776A0W30x9HJRX62Z7+qOfurfP4RM4Vw8eyQ9x8wH0hnrwC+enNqVTO0S/37VR0N7j85sjKfzO2ay1qlzOeu0TN7ekbfkZtNS/bZUWmllolq/UTJaxuMzlC3swRk7diiPf7OwlVYheYbGk+vWb8pEp46RxLVcrtzq/m5+u4jT/vRfFm2TP/sU7vjkp1TBUimlOBVN5Z/Z9dD+O/jZv9WvufbXAy+E546LzxReks6Yp2Xy9qnZgjyxYMmNpiVDtmJSVeudCCJMz+bx4J5nxBknFtTwuh3CUq558nQhw96+oIUpazma1HZH6Us9YcuFeVT81yVor/9/i7bd+8+XYudte2xmxCxbxcbjmd33PP7Idw7fcqXrpp8/P3Q0ltmSnCucPJOxTsvk7ZfmTLm9YMlR01Z+KR1VlM3bePiZ/eKUsSyPbTkDNvqIAOiaOkp+TQLdIa4ZFk2zaivz3YaCl5JzSqncSjbunCsXP5X46a9fhl8/HTUBTOVNOXVgYvaBR/c9jrs+937vPXsiI1PT2bHkXOGU2ax9ejZvn5I17a0FU63be2jck8nlcPL2l0F3j0AXPIFjOIg4EseoMwYu3QF3VgOSsZn03Md8A/zksWpoCS9931cqW/jLj+Knj56NydhsDsDhTN4+/Mj+xC9fmHiGbv3YuwOPHUyMhqdz29IZ89R0NndaOPzUyaeeeOrogM83ruwG1sMyod7JF1RlB5nv8i11aSU+bKv8VbtfeOj7F45dsOoeqkHnfrrm9vuu/QCnMuasUphNzZkH7to9tWt27ofi85de3Tc6kFi/edicKMxySErVvaqhBreFXmtXZ7JV9S0CNBc/Q2778slvnXrXjqsYm3b4u9bG5carL69Us49d90H86B+/oLxuT5KhJRULFMx8NpXI3AnwjpW+vtrGSbuWZTVnRHD7xP3+YXFZ+Gn56Muu2ovXvvGUlW7bsuLMD3x10bbUn3zJnpst/MCW8mKAAsv9m40iI8Ugc5NlLtC68y0EwRd0/XRwo/fi2KHMo2f+sR/nrnHS6qF/vQeaSzxq2vnHqdUQTXuoH2RmZsFFh3T+hcV/o2obKo4HwICmaRwa8N+8afvgnyZjmX1v/7sz8doLTz7W/dtVvOYPNs5YKruTlvCo7Hqo59ozmPRQMPQCs9LhrCauSotHcJEV5z8ubimtiMIKzuJnzjuz9Hi9cmTDwK9fsm3sn9LxzPR7rvjf2HLCwLHu165j6qBkd0DsIl1dwcD6UgixVr1cfROuhRA+O36loRvwenyz+tkvf9Xr82aehUaKIBQJYudxlsREBBJi/rMQxUAriIlIaUJjTdOUbhjs9/nVGy96ffbm6++UH/vye0Da2luCohNs3K7jgV1Hnn3ywL13BQLB35NSCimlLpU0pLR1xUpjZmJWQipFSkohlSSUwm7KufuZi6t6zxerlp5uIuBxe/Iul2vc6/M9Hgr1/Xr9yMZH6MoPfAoFMw9NdwpAhShVOxFIUDE2R/P7hNDm43zOExQJQhNwuz0YGV6P91325mPdlyuO6z5+N6atZzZFwlNDBdMUplnwWLYVsG07ALBHSqkpJQ3Ltn22bfXZ0g4ppbxKSU0xu6W0g7Zt91m2FZBSuooa0L35uC08M5N+JBgM3bVx4+aH//zPPnz4jFeNmr9/3tvw/wF3HB8lavioTwAAAABJRU5ErkJggg==";
})), on = o((() => {}));
// ../../../foundation/frontend/src/core/layout/SiteShell.tsx
function sn() {
	try {
		fe("Reading sidebar preference", "verbose");
		let e = window.localStorage.getItem(dn) !== "hidden";
		return fe("Sidebar preference read", "verbose"), e;
	} catch (e) {
		return fe(`Sidebar preference read failed: ${String(e)}`, "warning"), !0;
	}
}
function cn({ siteName: e, doors: t, pages: n, sitePages: r, currentDoor: i, currentPage: a, homeHref: o = "../portal/", homeDoor: s, tray: c, children: l, onPage: u }) {
	let [d, f] = (0, ln.useState)(sn), p = t.find((e) => e.id === i), m = s !== void 0 && t.some((e) => e.id === s) ? s : null, h = /* @__PURE__ */ (0, un.jsx)("a", {
		className: "app-shell__link",
		href: o,
		children: "Portal"
	});
	return /* @__PURE__ */ (0, un.jsxs)("div", {
		className: "app-shell",
		"data-light": p?.light,
		children: [
			/* @__PURE__ */ (0, un.jsx)(Zt, {
				light: p?.light,
				dim: !0
			}),
			/* @__PURE__ */ (0, un.jsx)("a", {
				className: "app-shell__skip",
				href: "#workspace",
				children: "Skip to workspace"
			}),
			/* @__PURE__ */ (0, un.jsxs)("header", {
				className: "app-shell__header",
				children: [
					/* @__PURE__ */ (0, un.jsxs)("button", {
						type: "button",
						className: "app-shell__brand",
						"aria-expanded": d,
						"aria-controls": "site-nav",
						onClick: () => {
							f((e) => {
								let t = !e, n = t ? "shown" : "hidden";
								try {
									fe(`Writing sidebar preference ${n}`, "info"), window.localStorage.setItem(dn, n), fe(`Sidebar preference written ${n}`, "success");
								} catch (e) {
									fe(`Sidebar preference write failed: ${String(e)}`, "warning");
								}
								return t;
							});
						},
						title: "Show or hide the site navigation",
						children: [
							/* @__PURE__ */ (0, un.jsx)("span", {
								className: "app-shell__mark",
								children: /* @__PURE__ */ (0, un.jsx)("img", {
									className: "cortex-brand-mark",
									src: rn,
									alt: "",
									draggable: !1
								})
							}),
							e,
							/* @__PURE__ */ (0, un.jsx)("span", {
								className: "app-shell__brand-caret",
								"aria-hidden": "true"
							})
						]
					}),
					/* @__PURE__ */ (0, un.jsx)("nav", {
						className: "app-shell__doors",
						"aria-label": "Projects",
						children: t.map((e) => /* @__PURE__ */ (0, un.jsx)("a", {
							className: "app-shell__door",
							"data-light": e.light,
							href: e.href,
							"aria-current": e.id === i ? "location" : void 0,
							children: /* @__PURE__ */ (0, un.jsx)("span", {
								className: "app-shell__door-name",
								children: e.display_name
							})
						}, e.id))
					}),
					/* @__PURE__ */ (0, un.jsx)("div", {
						className: "app-shell__tray",
						children: c
					})
				]
			}),
			/* @__PURE__ */ (0, un.jsxs)("div", {
				className: "app-shell__body",
				children: [/* @__PURE__ */ (0, un.jsxs)("nav", {
					className: "app-shell__sidebar",
					id: "site-nav",
					"aria-label": "Site navigation",
					hidden: !d,
					children: [/* @__PURE__ */ (0, un.jsxs)("div", {
						className: "app-shell__group",
						"data-light": p?.light,
						children: [
							/* @__PURE__ */ (0, un.jsx)("span", {
								className: "app-shell__group-heading",
								children: p?.display_name
							}),
							n.map((e) => {
								let t = r?.find((t) => t.door === i && t.id === e.id);
								return t ? /* @__PURE__ */ (0, un.jsx)("a", {
									className: "app-shell__link",
									"data-current-area": "",
									href: t.href,
									"aria-current": e.id === a ? "page" : void 0,
									onClick: (t) => {
										t.button !== 0 || t.metaKey || t.ctrlKey || t.shiftKey || t.altKey || (t.preventDefault(), u(e.id));
									},
									children: e.title
								}, e.id) : /* @__PURE__ */ (0, un.jsx)("button", {
									type: "button",
									className: "app-shell__link",
									"aria-current": e.id === a ? "page" : void 0,
									onClick: () => u(e.id),
									children: e.title
								}, e.id);
							}),
							m === i && h
						]
					}), /* @__PURE__ */ (0, un.jsxs)("div", {
						className: "app-shell__site",
						children: [m === null && h, r && t.filter((e) => e.id !== i).map((e) => /* @__PURE__ */ (0, un.jsxs)("div", {
							className: "app-shell__group",
							"data-light": e.light,
							children: [
								/* @__PURE__ */ (0, un.jsx)("span", {
									className: "app-shell__group-heading",
									children: e.display_name
								}),
								r.filter((t) => t.door === e.id).map((e) => /* @__PURE__ */ (0, un.jsx)("a", {
									className: "app-shell__link",
									href: e.href,
									children: e.title
								}, e.id)),
								m === e.id && h
							]
						}, e.id))]
					})]
				}), /* @__PURE__ */ (0, un.jsx)("main", {
					id: "workspace",
					tabIndex: -1,
					className: "app-shell__main",
					children: l
				})]
			})
		]
	});
}
var ln, un, dn, fn = o((() => {
	ln = /* @__PURE__ */ u(m()), Fe(), nn(), an(), on(), un = A(), dn = "cortex-shell.sidebar";
}));
// node_modules/@radix-ui/react-compose-refs/dist/index.mjs
function pn(e, t) {
	if (typeof e == "function") return e(t);
	e != null && (e.current = t);
}
function mn(...e) {
	return (t) => {
		let n = !1, r = e.map((e) => {
			let r = pn(e, t);
			return !n && typeof r == "function" && (n = !0), r;
		});
		if (n) return () => {
			for (let t = 0; t < r.length; t++) {
				let n = r[t];
				typeof n == "function" ? n() : pn(e[t], null);
			}
		};
	};
}
function hn(...e) {
	return gn.useCallback(mn(...e), e);
}
var gn, _n, vn, yn = o((() => {
	gn = /* @__PURE__ */ u(m(), 1), _n = Object.defineProperty, vn = (e, t) => _n(e, "name", {
		value: t,
		configurable: !0
	}), vn(pn, "setRef"), vn(mn, "composeRefs"), vn(hn, "useComposedRefs");
}));
// node_modules/@radix-ui/react-slot/dist/index.mjs
// @__NO_SIDE_EFFECTS__
function bn(e) {
	let t = kn.forwardRef((t, n) => {
		let { children: r, ...i } = t, a = null, o = !1, s = [];
		r = Dn(r), kn.Children.forEach(r, (e) => {
			if (wn(e)) {
				o = !0;
				let t = e, n = "child" in t.props ? t.props.child : t.props.children;
				for (; Tn(n) && typeof Ln == "function";) n = Ln(n._payload);
				a = Nn(t, n), s.push(a?.props?.children);
			} else s.push(e);
		}), a ? a = kn.cloneElement(a, void 0, s) : !o && kn.Children.count(r) === 1 && kn.isValidElement(r) && (a = r);
		let c = a ? Cn(a) : void 0, l = hn(n, c);
		if (!a) {
			if (r || r === 0) throw Error(o ? In(e) : Fn(e));
			return r;
		}
		let u = Sn(i, a.props ?? {});
		return a.type !== kn.Fragment && (u.ref = n ? l : c), kn.cloneElement(a, u);
	});
	return t.displayName = `${e}.Slot`, t;
}
// @__NO_SIDE_EFFECTS__
function xn(e) {
	let t = /* @__PURE__ */ jn((e) => "child" in e ? e.children(e.child) : e.children, "Slottable");
	return t.displayName = `${e}.Slottable`, t.__radixId = Mn, t;
}
function Sn(e, t) {
	let n = { ...t };
	for (let r in t) {
		let i = e[r], a = t[r];
		/^on[A-Z]/.test(r) ? i && a ? n[r] = (...e) => {
			let t = a(...e);
			return i(...e), t;
		} : i && (n[r] = i) : r === "style" ? n[r] = {
			...i,
			...a
		} : r === "className" ? n[r] = [i, a].filter(Boolean).join(" ") : r === "aria-describedby" && (n[r] = On(a, i));
	}
	return {
		...e,
		...n
	};
}
function Cn(e) {
	let t = Object.getOwnPropertyDescriptor(e.props, "ref")?.get, n = t && "isReactWarning" in t && t.isReactWarning;
	return n ? e.ref : (t = Object.getOwnPropertyDescriptor(e, "ref")?.get, n = t && "isReactWarning" in t && t.isReactWarning, n ? e.props.ref : e.props.ref || e.ref);
}
function wn(e) {
	return kn.isValidElement(e) && typeof e.type == "function" && "__radixId" in e.type && e.type.__radixId === Mn;
}
function Tn(e) {
	return typeof e == "object" && !!e && "$$typeof" in e && e.$$typeof === Pn && "_payload" in e && En(e._payload);
}
function En(e) {
	return typeof e == "object" && !!e && "then" in e;
}
function Dn(e) {
	let t = e;
	for (; Tn(t) && typeof Ln == "function";) t = Ln(t._payload);
	return t;
}
function On(...e) {
	let t = /* @__PURE__ */ new Set();
	for (let n of e) if (typeof n == "string") for (let e of String(n).trim().split(/\s+/)) e && t.add(e);
	return t.size > 0 ? Array.from(t).join(" ") : void 0;
}
var kn, An, jn, Mn, Nn, Pn, Fn, In, Ln, Rn = o((() => {
	kn = /* @__PURE__ */ u(m(), 1), yn(), An = Object.defineProperty, jn = (e, t) => An(e, "name", {
		value: t,
		configurable: !0
	}), jn(bn, "createSlot"), Mn = Symbol.for("radix.slottable"), jn(xn, "createSlottable"), Nn = /* @__PURE__ */ jn((e, t) => "child" in e.props ? kn.isValidElement(t) ? kn.cloneElement(t, void 0, e.props.children(t.props.children)) : null : kn.isValidElement(t) ? t : null, "getSlottableElementFromSlottable"), jn(Sn, "mergeProps"), jn(Cn, "getElementRef"), jn(wn, "isSlottable"), Pn = Symbol.for("react.lazy"), jn(Tn, "isLazyComponent"), jn(En, "isPromiseLike"), jn(Dn, "useUnwrappedLazy"), jn(On, "concatAriaDescribedby"), Fn = /* @__PURE__ */ jn((e) => `${e} failed to slot onto its children. Expected a single React element child or \`Slottable\`.`, "createSlotError"), In = /* @__PURE__ */ jn((e) => `${e} failed to slot onto its \`Slottable\`. Expected \`Slottable\` to receive a single React element child.`, "createSlottableError"), Ln = kn.use;
}));
// node_modules/@radix-ui/react-primitive/dist/index.mjs
function zn(e, t) {
	e && Vn.flushSync(() => e.dispatchEvent(t));
}
var Bn, Vn, Hn, Un, Wn, M, Gn = o((() => {
	Bn = /* @__PURE__ */ u(m(), 1), Vn = /* @__PURE__ */ u(g(), 1), Rn(), Hn = A(), Un = Object.defineProperty, Wn = (e, t) => Un(e, "name", {
		value: t,
		configurable: !0
	}), M = [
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
		let n = /* @__PURE__ */ bn(`Primitive.${t}`), r = Bn.forwardRef((e, r) => {
			let { asChild: i, ...a } = e, o = i ? n : t;
			return typeof window < "u" && (window[Symbol.for("radix-ui")] = !0), /* @__PURE__ */ (0, Hn.jsx)(o, {
				...a,
				ref: r
			});
		});
		return r.displayName = `Primitive.${t}`, {
			...e,
			[t]: r
		};
	}, {}), Wn(zn, "dispatchDiscreteCustomEvent");
})), Kn, qn, Jn, Yn, Xn, Zn, Qn = o((() => {
	Kn = /* @__PURE__ */ u(m(), 1), Gn(), qn = A(), Jn = Object.defineProperty, Yn = (e, t) => Jn(e, "name", {
		value: t,
		configurable: !0
	}), Xn = Object.freeze({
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
	}), Zn = /* @__PURE__ */ Kn.forwardRef(/* @__PURE__ */ Yn(function(e, t) {
		return /* @__PURE__ */ (0, qn.jsx)(M.span, {
			...e,
			ref: t,
			style: {
				...Xn,
				...e.style
			}
		});
	}, "VisuallyHidden"));
}));
// node_modules/@radix-ui/react-context/dist/index.mjs
// @__NO_SIDE_EFFECTS__
function $n(e, t) {
	let n = nr.createContext(t);
	n.displayName = e + "Context";
	let r = /* @__PURE__ */ ar((e) => {
		let { children: t, ...r } = e, i = nr.useMemo(() => r, Object.values(r));
		return /* @__PURE__ */ (0, rr.jsx)(n.Provider, {
			value: i,
			children: t
		});
	}, "Provider");
	r.displayName = e + "Provider";
	function i(r, i = {}) {
		let { optional: a = !1 } = i, o = nr.useContext(n);
		if (o) return o;
		if (t !== void 0) return t;
		if (!a) throw Error(`\`${r}\` must be used within \`${e}\``);
	}
	return ar(i, "useContext"), [r, i];
}
// @__NO_SIDE_EFFECTS__
function er(e, t = []) {
	let n = [];
	function r(t, r) {
		let i = nr.createContext(r);
		i.displayName = t + "Context";
		let a = n.length;
		n = [...n, r];
		let o = /* @__PURE__ */ ar((t) => {
			let { scope: n, children: r, ...o } = t, s = n?.[e]?.[a] || i, c = nr.useMemo(() => o, Object.values(o));
			return /* @__PURE__ */ (0, rr.jsx)(s.Provider, {
				value: c,
				children: r
			});
		}, "Provider");
		o.displayName = t + "Provider";
		function s(n, o, s = {}) {
			let { optional: c = !1 } = s, l = o?.[e]?.[a] || i, u = nr.useContext(l);
			if (u) return u;
			if (r !== void 0) return r;
			if (!c) throw Error(`\`${n}\` must be used within \`${t}\``);
		}
		return ar(s, "useContext"), [o, s];
	}
	ar(r, "createContext");
	let i = /* @__PURE__ */ ar(() => {
		let t = n.map((e) => nr.createContext(e));
		return /* @__PURE__ */ ar(function(n) {
			let r = n?.[e] || t;
			return nr.useMemo(() => ({ [`__scope${e}`]: {
				...n,
				[e]: r
			} }), [n, r]);
		}, "useScope");
	}, "createScope");
	return i.scopeName = e, [r, tr(i, ...t)];
}
function tr(...e) {
	let t = e[0];
	if (e.length === 1) return t;
	let n = /* @__PURE__ */ ar(() => {
		let n = e.map((e) => ({
			useScope: e(),
			scopeName: e.scopeName
		}));
		return /* @__PURE__ */ ar(function(e) {
			let r = n.reduce((t, { useScope: n, scopeName: r }) => {
				let i = n(e)[`__scope${r}`];
				return {
					...t,
					...i
				};
			}, {});
			return nr.useMemo(() => ({ [`__scope${t.scopeName}`]: r }), [r]);
		}, "useComposedScopes");
	}, "createScope");
	return n.scopeName = t.scopeName, n;
}
var nr, rr, ir, ar, or = o((() => {
	nr = /* @__PURE__ */ u(m(), 1), rr = A(), ir = Object.defineProperty, ar = (e, t) => ir(e, "name", {
		value: t,
		configurable: !0
	}), ar($n, "createContext"), ar(er, "createContextScope"), ar(tr, "composeContextScopes");
})), sr, cr, lr = o((() => {
	sr = /* @__PURE__ */ u(m(), 1), cr = globalThis?.document ? sr.useLayoutEffect : () => {};
}));
// node_modules/@radix-ui/react-collection/dist/index.mjs
// @__NO_SIDE_EFFECTS__
function ur(e) {
	let t = e + "CollectionProvider", [n, r] = /* @__PURE__ */ er(t), [i, a] = n(t, {
		collectionRef: { current: null },
		itemMap: /* @__PURE__ */ new Map()
	}), o = /* @__PURE__ */ wr((e) => {
		let { scope: t, children: n } = e, r = br.useRef(null), a = br.useRef(/* @__PURE__ */ new Map()).current;
		return /* @__PURE__ */ (0, xr.jsx)(i, {
			scope: t,
			itemMap: a,
			collectionRef: r,
			children: n
		});
	}, "CollectionProvider");
	o.displayName = t;
	let s = e + "CollectionSlot", c = /* @__PURE__ */ bn(s), l = br.forwardRef((e, t) => {
		let { scope: n, children: r } = e, i = hn(t, a(s, n).collectionRef);
		return /* @__PURE__ */ (0, xr.jsx)(c, {
			ref: i,
			children: r
		});
	});
	l.displayName = s;
	let u = e + "CollectionItemSlot", d = "data-radix-collection-item", f = /* @__PURE__ */ bn(u), p = br.forwardRef((e, t) => {
		let { scope: n, children: r, ...i } = e, o = br.useRef(null), s = hn(t, o), c = a(u, n);
		return br.useEffect(() => (c.itemMap.set(o, {
			ref: o,
			...i
		}), () => void c.itemMap.delete(o))), /* @__PURE__ */ (0, xr.jsx)(f, {
			[d]: "",
			ref: s,
			children: r
		});
	});
	p.displayName = u;
	function m(t) {
		let n = a(e + "CollectionConsumer", t);
		return br.useCallback(() => {
			let e = n.collectionRef.current;
			if (!e) return [];
			let t = Array.from(e.querySelectorAll(`[${d}]`));
			return Array.from(n.itemMap.values()).sort((e, n) => t.indexOf(e.ref.current) - t.indexOf(n.ref.current));
		}, [n.collectionRef, n.itemMap]);
	}
	return wr(m, "useCollection"), [
		{
			Provider: o,
			Slot: l,
			ItemSlot: p
		},
		m,
		r
	];
}
function dr(e, t) {
	if ("at" in Array.prototype) return Array.prototype.at.call(e, t);
	let n = fr(e, t);
	return n === -1 ? void 0 : e[n];
}
function fr(e, t) {
	let n = e.length, r = pr(t), i = r >= 0 ? r : n + r;
	return i < 0 || i >= n ? -1 : i;
}
function pr(e) {
	return e !== e || e === 0 ? 0 : Math.trunc(e);
}
// @__NO_SIDE_EFFECTS__
function mr(e) {
	let t = e + "CollectionProvider", [n, r] = /* @__PURE__ */ er(t), [i, a] = n(t);
	i.displayName = e + "CollectionStableContextProvider";
	let [o, s] = n(t);
	o.displayName = e + "CollectionStatefulContextProvider";
	let c = /* @__PURE__ */ wr(({ state: e, ...t }) => e ? /* @__PURE__ */ (0, xr.jsx)(u, {
		...t,
		state: e
	}) : /* @__PURE__ */ (0, xr.jsx)(l, { ...t }), "CollectionProvider");
	c.displayName = t;
	let l = /* @__PURE__ */ wr((e) => {
		let t = _();
		return /* @__PURE__ */ (0, xr.jsx)(u, {
			...e,
			state: t
		});
	}, "CollectionInit");
	l.displayName = e + "CollectionInit";
	let u = /* @__PURE__ */ wr((e) => {
		let { scope: t, children: n, state: r } = e, a = Sr.useRef(null), [s, c] = Sr.useState(null), l = hn(a, c), [u, d] = r, f = Sr.useRef(new Er()), p = Sr.useCallback(() => {
			let e = f.current;
			return _r(e) || e.sort(vr), e;
		}, []);
		return Sr.useEffect(() => {
			if (!s) return;
			let e = yr(() => {
				d((e) => {
					let t = e.toSorted(vr);
					return t.some(([t], n) => e.keyAt(n) !== t) ? t : e;
				});
			});
			return e.observe(s, {
				childList: !0,
				subtree: !0
			}), () => {
				e.disconnect();
			};
		}, [s, d]), /* @__PURE__ */ (0, xr.jsx)(i, {
			scope: t,
			collectionElementRef: l,
			collectionElementRefObject: a,
			getCollection: p,
			setCollection: d,
			registryRef: f,
			children: /* @__PURE__ */ (0, xr.jsx)(o, {
				scope: t,
				collectionElement: s,
				collection: u,
				children: n
			})
		});
	}, "CollectionProviderImpl");
	u.displayName = e + "CollectionProviderImpl";
	let d = e + "CollectionSlot", f = /* @__PURE__ */ bn(d), p = Sr.forwardRef((e, t) => {
		let { scope: n, children: r } = e, i = hn(t, a(d, n).collectionElementRef);
		return /* @__PURE__ */ (0, xr.jsx)(f, {
			ref: i,
			children: r
		});
	});
	p.displayName = d;
	let m = e + "CollectionItemSlot", h = /* @__PURE__ */ bn(m), g = Sr.forwardRef((e, t) => {
		let { scope: n, children: r, ...i } = e, o = Sr.useRef(null), { setCollection: s, registryRef: c } = a(m, n), l = Sr.useRef(i);
		hr(l.current, i) || (l.current = i);
		let u = l.current, d = hn(t, Sr.useCallback((e) => {
			let t = c.current;
			e ? t.set(e, {
				...l.current,
				element: e
			}) : o.current && t.delete(o.current);
		}, [c]), o);
		cr(() => {
			let e = o.current, t = c.current;
			e && t.has(e) && t.set(e, {
				...u,
				element: e
			});
		}, [u, c]);
		let f = Sr.useRef(null);
		return Sr.useEffect(() => {
			let e = o.current, t = f.current;
			((t?.element ?? null) !== e || e && t?.itemData !== u) && (f.current = e ? {
				element: e,
				itemData: u
			} : null, s((n) => {
				let r = new Er(n);
				return t && t.element !== e && r.delete(t.element), e && r.set(e, {
					...u,
					element: e
				}), r.sort(vr);
			}));
		}), Sr.useEffect(() => () => {
			let e = f.current;
			f.current = null, e && s((t) => {
				if (!t.has(e.element)) return t;
				let n = new Er(t);
				return n.delete(e.element), n;
			});
		}, [s]), /* @__PURE__ */ (0, xr.jsx)(h, {
			"data-radix-collection-item": "",
			ref: d,
			children: r
		});
	});
	g.displayName = m;
	function _() {
		return Sr.useState(new Er());
	}
	wr(_, "useInitCollection");
	function v(t) {
		let { collection: n } = s(e + "CollectionConsumer", t);
		return n;
	}
	wr(v, "useCollection");
	function y(t) {
		let { getCollection: n } = a(e + "CollectionConsumer", t);
		return n;
	}
	return wr(y, "useGetCollection"), [{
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
function hr(e, t) {
	if (e === t) return !0;
	if (typeof e != "object" || typeof t != "object" || e == null || t == null) return !1;
	let n = Object.keys(e), r = Object.keys(t);
	if (n.length !== r.length) return !1;
	for (let r of n) if (!Object.prototype.hasOwnProperty.call(t, r) || e[r] !== t[r]) return !1;
	return !0;
}
function gr(e, t) {
	return !!(t.compareDocumentPosition(e) & Node.DOCUMENT_POSITION_PRECEDING);
}
function _r(e) {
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
function vr(e, t) {
	return !e[1].element || !t[1].element ? 0 : gr(e[1].element, t[1].element) ? -1 : 1;
}
function yr(e) {
	return new MutationObserver((t) => {
		for (let n of t) if (n.type === "childList") {
			e();
			return;
		}
	});
}
var br, xr, Sr, Cr, wr, Tr, Er, Dr = o((() => {
	br = /* @__PURE__ */ u(m(), 1), or(), yn(), Rn(), xr = A(), Sr = /* @__PURE__ */ u(m(), 1), lr(), Cr = Object.defineProperty, wr = (e, t) => Cr(e, "name", {
		value: t,
		configurable: !0
	}), wr(ur, "createCollection"), Tr = /* @__PURE__ */ new WeakMap(), Er = class e extends Map {
		static {
			wr(this, "OrderedDict");
		}
		#e;
		constructor(e) {
			super(e), this.#e = [...super.keys()], Tr.set(this, !0);
		}
		set(e, t) {
			return Tr.get(this) && !this.has(e) && this.#e.push(e), super.set(e, t), this;
		}
		insert(e, t, n) {
			let r = this.has(t), i = r ? this.size : this.size + 1, a = pr(e), o = a >= 0 ? Math.min(a, i - 1) : Math.max(i + a, 0);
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
			let t = dr(this.#e, e);
			if (t !== void 0) return this.get(t);
		}
		entryAt(e) {
			let t = dr(this.#e, e);
			if (t !== void 0) return [t, this.get(t)];
		}
		indexOf(e) {
			return this.#e.indexOf(e);
		}
		keyAt(e) {
			return dr(this.#e, e);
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
	}, wr(dr, "at"), wr(fr, "toSafeIndex"), wr(pr, "toSafeInteger"), wr(mr, "createCollection"), wr(hr, "shallowEqual"), wr(gr, "isElementPreceding"), wr(_r, "isInDocumentOrder"), wr(vr, "sortByDocumentPosition"), wr(yr, "getChildListObserver");
}));
// node_modules/@radix-ui/primitive/dist/index.mjs
function N(e, t, { checkForDefaultPrevented: n = !0 } = {}) {
	return /* @__PURE__ */ Nr(function(r) {
		if (e?.(r), n === !1 || !r || !r.defaultPrevented) return t?.(r);
	}, "handleEvent");
}
function Or(e) {
	if (!Pr) throw Error("Cannot access window outside of the DOM");
	return e?.ownerDocument?.defaultView ?? window;
}
function kr(e) {
	if (!Pr) throw Error("Cannot access document outside of the DOM");
	return e?.ownerDocument ?? document;
}
function Ar(e, t = !1) {
	let { activeElement: n } = kr(e);
	if (!n?.nodeName) return null;
	if (jr(n) && n.contentDocument) return Ar(n.contentDocument.body, t);
	if (t) {
		let e = n.getAttribute("aria-activedescendant");
		if (e) {
			let t = kr(n).getElementById(e);
			if (t) return t;
		}
	}
	return n;
}
function jr(e) {
	return e.tagName === "IFRAME";
}
var Mr, Nr, Pr, Fr = o((() => {
	Mr = Object.defineProperty, Nr = (e, t) => Mr(e, "name", {
		value: t,
		configurable: !0
	}), Pr = !!(typeof window < "u" && window.document && window.document.createElement), Nr(N, "composeEventHandlers"), Nr(Or, "getOwnerWindow"), Nr(kr, "getOwnerDocument"), Nr(Ar, "getActiveElement"), Nr(jr, "isFrame");
})), Ir = o((() => {}));
// node_modules/@radix-ui/react-use-effect-event/dist/index.mjs
function Lr(e) {
	if (typeof Vr == "function") return Vr(e);
	let t = Rr.useRef(() => {
		throw Error("Cannot call an event handler while rendering.");
	});
	return typeof Hr == "function" ? Hr(() => {
		t.current = e;
	}) : cr(() => {
		t.current = e;
	}), Rr.useMemo(() => ((...e) => t.current?.(...e)), []);
}
var Rr, zr, Br, Vr, Hr, Ur = o((() => {
	lr(), Rr = /* @__PURE__ */ u(m(), 1), zr = Object.defineProperty, Br = (e, t) => zr(e, "name", {
		value: t,
		configurable: !0
	}), Vr = Rr.useEffectEvent, Hr = Rr.useInsertionEffect, Br(Lr, "useEffectEvent");
}));
// node_modules/@radix-ui/react-use-controllable-state/dist/index.mjs
function Wr({ prop: e, defaultProp: t, onChange: n = /* @__PURE__ */ Zr(() => {}, "onChange"), caller: r }) {
	let [i, a, o] = Gr({
		defaultProp: t,
		onChange: n
	}), s = e !== void 0;
	return [s ? e : i, Jr.useCallback((t) => {
		if (s) {
			let n = Kr(t) ? t(e) : t;
			n !== e && o.current?.(n);
		} else a(t);
	}, [
		s,
		e,
		a,
		o
	])];
}
function Gr({ defaultProp: e, onChange: t }) {
	let [n, r] = Jr.useState(e), i = Jr.useRef(n), a = Jr.useRef(t);
	return Qr(() => {
		a.current = t;
	}, [t]), Jr.useEffect(() => {
		i.current !== n && (a.current?.(n), i.current = n);
	}, [n, i]), [
		n,
		r,
		a
	];
}
function Kr(e) {
	return typeof e == "function";
}
function qr(e, t, n, r) {
	let { prop: i, defaultProp: a, onChange: o, caller: s } = t, c = i !== void 0, l = Lr(o), u = [{
		...n,
		state: a
	}];
	r && u.push(r);
	let [d, f] = Yr.useReducer((t, n) => {
		if (n.type === $r) return {
			...t,
			state: n.state
		};
		let r = e(t, n);
		return c && !Object.is(r.state, t.state) && l(r.state), r;
	}, ...u), p = d.state, m = Yr.useRef(p);
	Yr.useEffect(() => {
		m.current !== p && (m.current = p, c || l(p));
	}, [
		p,
		m,
		c
	]);
	let h = Yr.useMemo(() => i === void 0 ? d : {
		...d,
		state: i
	}, [d, i]);
	return Yr.useEffect(() => {
		c && !Object.is(i, d.state) && f({
			type: $r,
			state: i
		});
	}, [
		i,
		d.state,
		c
	]), [h, f];
}
var Jr, Yr, Xr, Zr, Qr, $r, ei = o((() => {
	Jr = /* @__PURE__ */ u(m(), 1), Ir(), lr(), Yr = /* @__PURE__ */ u(m(), 1), Ur(), Xr = Object.defineProperty, Zr = (e, t) => Xr(e, "name", {
		value: t,
		configurable: !0
	}), Qr = Jr.useInsertionEffect || cr, Zr(Wr, "useControllableState"), Zr(Gr, "useUncontrolledState"), Zr(Kr, "isFunction"), $r = Symbol("RADIX:SYNC_STATE"), Zr(qr, "useControllableStateReducer");
}));
// node_modules/@radix-ui/react-presence/dist/index.mjs
function ti(e, t) {
	return ci.useReducer((e, n) => t[e][n] ?? e, e);
}
function ni(e) {
	let [t, n] = si.useState(), r = si.useRef(null), i = si.useRef(e), a = si.useRef("none"), o = si.useRef(void 0), [s, c] = ti(e ? "mounted" : "unmounted", {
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
	return si.useEffect(() => {
		s === "mounted" ? (a.current = o.current ?? ai(r.current), o.current = void 0) : a.current = "none";
	}, [s]), cr(() => {
		let t = r.current, n = i.current;
		if (n !== e) {
			let r = a.current, s = ai(t);
			e ? (o.current = s, c("MOUNT")) : s === "none" || t?.display === "none" ? c("UNMOUNT") : c(n && r !== s ? "ANIMATION_OUT" : "UNMOUNT"), i.current = e;
		}
	}, [e, c]), cr(() => {
		if (t) {
			let e, n = t.ownerDocument.defaultView ?? window, o = /* @__PURE__ */ ui((a) => {
				let o = ai(r.current).includes(CSS.escape(a.animationName));
				if (a.target === t && o && (c("ANIMATION_END"), !i.current)) {
					let r = t.style.animationFillMode;
					t.style.animationFillMode = "forwards", e = n.setTimeout(() => {
						t.style.animationFillMode === "forwards" && (t.style.animationFillMode = r);
					});
				}
			}, "handleAnimationEnd"), s = /* @__PURE__ */ ui((e) => {
				e.target === t && (a.current = ai(r.current));
			}, "handleAnimationStart");
			return t.addEventListener("animationstart", s), t.addEventListener("animationcancel", o), t.addEventListener("animationend", o), () => {
				n.clearTimeout(e), t.removeEventListener("animationstart", s), t.removeEventListener("animationcancel", o), t.removeEventListener("animationend", o);
			};
		}
		c("ANIMATION_END");
	}, [t, c]), {
		isPresent: ["mounted", "unmountSuspended"].includes(s),
		ref: si.useCallback((e) => {
			if (e) {
				let t = getComputedStyle(e);
				r.current = t, o.current = ai(t);
			} else r.current = null;
			n(e);
		}, [])
	};
}
function ri(e, t) {
	if (typeof e == "function") return e(t);
	e != null && (e.current = t);
}
function ii(...e) {
	let t = si.useRef(e);
	return t.current = e, si.useCallback((e) => {
		let n = t.current, r = !1, i = n.map((t) => {
			let n = ri(t, e);
			return !r && typeof n == "function" && (r = !0), n;
		});
		if (r) return () => {
			for (let e = 0; e < i.length; e++) {
				let t = i[e];
				typeof t == "function" ? t() : ri(n[e], null);
			}
		};
	}, []);
}
function ai(e) {
	return e?.animationName || "none";
}
function oi(e) {
	let t = Object.getOwnPropertyDescriptor(e.props, "ref")?.get, n = t && "isReactWarning" in t && t.isReactWarning;
	return n ? e.ref : (t = Object.getOwnPropertyDescriptor(e, "ref")?.get, n = t && "isReactWarning" in t && t.isReactWarning, n ? e.props.ref : e.props.ref || e.ref);
}
var si, ci, li, ui, di, fi = o((() => {
	si = /* @__PURE__ */ u(m(), 1), lr(), ci = /* @__PURE__ */ u(m(), 1), li = Object.defineProperty, ui = (e, t) => li(e, "name", {
		value: t,
		configurable: !0
	}), ui(ti, "useStateMachine"), di = /* @__PURE__ */ ui((e) => {
		let { present: t, children: n } = e, r = ni(t), i = typeof n == "function" ? n({ present: r.isPresent }) : si.Children.only(n), a = ii(r.ref, oi(i));
		return typeof n == "function" || r.isPresent ? si.cloneElement(i, { ref: a }) : null;
	}, "Presence"), ui(ni, "usePresence"), ui(ri, "setRef"), ui(ii, "useStableComposedRefs"), ui(ai, "getAnimationName"), ui(oi, "getElementRef");
}));
// node_modules/@radix-ui/react-id/dist/index.mjs
function pi(e) {
	let [t, n] = mi.useState(_i());
	return cr(() => {
		e || n((e) => e ?? String(vi++));
	}, [e]), e || (t ? `radix-${t}` : "");
}
var mi, hi, gi, _i, vi, yi = o((() => {
	mi = /* @__PURE__ */ u(m(), 1), lr(), hi = Object.defineProperty, gi = (e, t) => hi(e, "name", {
		value: t,
		configurable: !0
	}), _i = mi.useId || (() => void 0), vi = 0, gi(pi, "useId");
}));
// node_modules/@radix-ui/react-direction/dist/index.mjs
function bi(e) {
	let t = xi.useContext(Ti);
	return e || t || wi.LTR;
}
var xi, Si, Ci, wi, Ti, Ei = o((() => {
	xi = /* @__PURE__ */ u(m(), 1), A(), Si = Object.defineProperty, Ci = (e, t) => Si(e, "name", {
		value: t,
		configurable: !0
	}), wi = {
		LTR: "ltr",
		RTL: "rtl"
	}, Ti = xi.createContext(void 0), Ci(bi, "useDirection");
}));
// node_modules/@radix-ui/react-use-callback-ref/dist/index.mjs
function Di(e) {
	let t = Oi.useRef(e);
	return typeof ji == "function" ? ji(() => {
		t.current = e;
	}) : cr(() => {
		t.current = e;
	}), Oi.useMemo(() => ((...e) => t.current?.(...e)), []);
}
var Oi, ki, Ai, ji, Mi = o((() => {
	lr(), Oi = /* @__PURE__ */ u(m(), 1), ki = Object.defineProperty, Ai = (e, t) => ki(e, "name", {
		value: t,
		configurable: !0
	}), ji = Oi.useInsertionEffect, Ai(Di, "useCallbackRef");
}));
// node_modules/@radix-ui/react-dismissable-layer/dist/index.mjs
function Ni() {
	let e = P.useContext(Gi), [t, n] = P.useState(null);
	return P.useEffect(() => {
		if (t) return e.dismissableSurfaces.add(t), () => {
			e.dismissableSurfaces.delete(t);
		};
	}, [t, e.dismissableSurfaces]), n;
}
function Pi(e, t) {
	let { ownerDocument: n = globalThis?.document, deferPointerDownOutside: r = !1, isDeferredPointerDownOutsideRef: i, dismissableSurfaces: a, shouldHandlePointerDownOutside: o = qi } = t, s = Di(e), c = P.useRef(!1), l = P.useRef(!1), u = P.useRef(/* @__PURE__ */ new Map()), d = P.useRef(() => {});
	return P.useEffect(() => {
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
					e(), r || Li(Hi, s, p, { discrete: !0 });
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
function Fi(e, t = globalThis?.document) {
	let n = Di(e), r = P.useRef(!1);
	return P.useEffect(() => {
		let e = /* @__PURE__ */ Bi((e) => {
			e.target && !r.current && Li(Ui, n, { originalEvent: e }, { discrete: !1 });
		}, "handleFocus");
		return t.addEventListener("focusin", e), () => t.removeEventListener("focusin", e);
	}, [t, n]), {
		onFocusCapture: /* @__PURE__ */ Bi(() => r.current = !0, "onFocusCapture"),
		onBlurCapture: /* @__PURE__ */ Bi(() => r.current = !1, "onBlurCapture")
	};
}
function Ii() {
	let e = new CustomEvent(Vi);
	document.dispatchEvent(e);
}
function Li(e, t, n, { discrete: r }) {
	let i = n.originalEvent.target, a = new CustomEvent(e, {
		bubbles: !1,
		cancelable: !0,
		detail: n
	});
	t && i.addEventListener(e, t, { once: !0 }), r ? zn(i, a) : i.dispatchEvent(a);
}
var P, Ri, zi, Bi, Vi, Hi, Ui, Wi, Gi, Ki, qi, Ji = o((() => {
	P = /* @__PURE__ */ u(m(), 1), Fr(), Gn(), yn(), Mi(), Ri = A(), zi = Object.defineProperty, Bi = (e, t) => zi(e, "name", {
		value: t,
		configurable: !0
	}), Vi = "dismissableLayer.update", Hi = "dismissableLayer.pointerDownOutside", Ui = "dismissableLayer.focusOutside", Gi = P.createContext({
		layers: /* @__PURE__ */ new Set(),
		layersWithOutsidePointerEventsDisabled: /* @__PURE__ */ new Set(),
		branches: /* @__PURE__ */ new Set(),
		dismissableSurfaces: /* @__PURE__ */ new Set()
	}), Ki = /* @__PURE__ */ P.forwardRef(/* @__PURE__ */ Bi(function(e, t) {
		let { disableOutsidePointerEvents: n = !1, deferPointerDownOutside: r = !1, onEscapeKeyDown: i, onPointerDownOutside: a, onFocusOutside: o, onInteractOutside: s, onDismiss: c, ...l } = e, u = P.useContext(Gi), [d, f] = P.useState(null), p = d?.ownerDocument ?? globalThis?.document, [, m] = P.useState({}), h = hn(t, f), g = Array.from(u.layers), [_] = [...u.layersWithOutsidePointerEventsDisabled].slice(-1), v = _ ? g.indexOf(_) : -1, y = d ? g.indexOf(d) : -1, b = u.layersWithOutsidePointerEventsDisabled.size > 0, x = y >= v, S = P.useRef(!1), C = Pi((e) => {
			a?.(e), s?.(e), e.defaultPrevented || c?.();
		}, {
			ownerDocument: p,
			deferPointerDownOutside: r,
			isDeferredPointerDownOutsideRef: S,
			dismissableSurfaces: u.dismissableSurfaces,
			shouldHandlePointerDownOutside: P.useCallback((e) => {
				if (!(e instanceof Node)) return !1;
				let t = [...u.branches].some((t) => t.contains(e));
				return x && !t;
			}, [u.branches, x])
		}), w = Fi((e) => {
			if (r && S.current) return;
			let t = e.target;
			[...u.branches].some((e) => e.contains(t)) || (o?.(e), s?.(e), e.defaultPrevented || c?.());
		}, p), T = d ? y === g.length - 1 : !1, E = Di((e) => {
			e.key === "Escape" && (i?.(e), !e.defaultPrevented && c && (e.preventDefault(), c()));
		});
		return P.useEffect(() => {
			if (T) return p.addEventListener("keydown", E, { capture: !0 }), () => p.removeEventListener("keydown", E, { capture: !0 });
		}, [
			p,
			T,
			E
		]), P.useEffect(() => {
			if (d) return n && (u.layersWithOutsidePointerEventsDisabled.size === 0 && (Wi = p.body.style.pointerEvents, p.body.style.pointerEvents = "none"), u.layersWithOutsidePointerEventsDisabled.add(d)), u.layers.add(d), Ii(), () => {
				n && (u.layersWithOutsidePointerEventsDisabled.delete(d), u.layersWithOutsidePointerEventsDisabled.size === 0 && (p.body.style.pointerEvents = Wi));
			};
		}, [
			d,
			p,
			n,
			u
		]), P.useEffect(() => () => {
			d && (u.layers.delete(d), u.layersWithOutsidePointerEventsDisabled.delete(d), Ii());
		}, [d, u]), P.useEffect(() => {
			let e = /* @__PURE__ */ Bi(() => m({}), "handleUpdate");
			return document.addEventListener(Vi, e), () => document.removeEventListener(Vi, e);
		}, []), /* @__PURE__ */ (0, Ri.jsx)(M.div, {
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
	}, "DismissableLayer")), Bi(Ni, "useDismissableLayerSurface"), qi = /* @__PURE__ */ Bi(() => !0, "IS_TRUE"), Bi(Pi, "usePointerDownOutside"), Bi(Fi, "useFocusOutside"), Bi(Ii, "dispatchUpdate"), Bi(Li, "handleAndDispatchCustomEvent");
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
			add: /* @__PURE__ */ ua((e) => t((t) => t.includes(e) ? t : [...t, e]), "add"),
			remove: /* @__PURE__ */ ua((e) => t((t) => t.filter((t) => t !== e)), "remove")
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
	let t = [], n = e.ownerDocument.createTreeWalker(e, NodeFilter.SHOW_ELEMENT, { acceptNode: /* @__PURE__ */ ua((e) => {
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
var ca, la, F, ua, da, fa, pa, ma, ha, ga, _a = o((() => {
	ca = /* @__PURE__ */ u(m(), 1), yn(), Gn(), Mi(), la = A(), F = Object.defineProperty, ua = (e, t) => F(e, "name", {
		value: t,
		configurable: !0
	}), da = "focusScope.autoFocusOnMount", fa = "focusScope.autoFocusOnUnmount", pa = {
		bubbles: !1,
		cancelable: !0
	}, ma = /* @__PURE__ */ ca.forwardRef(/* @__PURE__ */ ua(function(e, t) {
		let { loop: n = !1, trapped: r = !1, branches: i, onMountAutoFocus: a, onUnmountAutoFocus: o, ...s } = e, [c, l] = ca.useState(null), u = Di(a), d = Di(o), f = ca.useRef(null), p = hn(t, l), m = ca.useRef(i);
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
				ua(e, "handleFocusIn"), ua(t, "handleFocusOut"), ua(n, "handleMutations"), document.addEventListener("focusin", e), document.addEventListener("focusout", t);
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
		return /* @__PURE__ */ (0, la.jsx)(M.div, {
			tabIndex: -1,
			...s,
			ref: p,
			onKeyDown: _
		});
	}, "FocusScope")), ha = ca.createContext(null), ua(Yi, "FocusScopeBranchProvider"), ua(Xi, "useFocusScopeBranchRegistry"), ua(Zi, "useFocusScopeBranch"), ua(Qi, "focusFirst"), ua($i, "getTabbableEdges"), ua(ea, "getTabbableCandidates"), ua(ta, "findVisible"), ua(na, "isHidden"), ua(ra, "isSelectableInput"), ua(ia, "focus"), ga = aa(), ua(aa, "createFocusScopesStack"), ua(oa, "arrayRemove"), ua(sa, "removeLinks");
})), va, ya, ba, xa, Sa, Ca, wa = o((() => {
	va = /* @__PURE__ */ u(m(), 1), ya = /* @__PURE__ */ u(g(), 1), Gn(), lr(), ba = A(), xa = Object.defineProperty, Sa = (e, t) => xa(e, "name", {
		value: t,
		configurable: !0
	}), Ca = /* @__PURE__ */ va.forwardRef(/* @__PURE__ */ Sa(function(e, t) {
		let { container: n, ...r } = e, [i, a] = va.useState(!1);
		cr(() => a(!0), []);
		let o = n || i && globalThis?.document?.body;
		return o ? ya.createPortal(/* @__PURE__ */ (0, ba.jsx)(M.div, {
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
})), qo, I, Jo, Yo, Xo, Zo, Qo, $o, es, ts, ns, rs = o((() => {
	qo = function(e) {
		return e.tagName === "TEXTAREA";
	}, I = function(e, t) {
		if (!(e instanceof Element)) return !1;
		var n = window.getComputedStyle(e);
		return n[t] !== "hidden" && !(n.overflowY === n.overflowX && !qo(e) && n[t] === "visible");
	}, Jo = function(e) {
		return I(e, "overflowY");
	}, Yo = function(e) {
		return I(e, "overflowX");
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
		return e === "v" ? Jo(t) : Yo(t);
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
	Ns = /* @__PURE__ */ u(m(), 1), Fr(), yn(), or(), yi(), ei(), Ji(), _a(), wa(), fi(), Gn(), Na(), lr(), bs(), As(), Rn(), Ps = A(), Fs = Object.defineProperty, Is = (e, t) => Fs(e, "name", {
		value: t,
		configurable: !0
	}), Ls = "Dialog", [Rs, zs] = /* @__PURE__ */ er(Ls), [Bs, Vs] = Rs(Ls), Hs = /* @__PURE__ */ Is((e) => {
		let { __scopeDialog: t, children: n, open: r, defaultOpen: i, onOpenChange: a, modal: o = !0 } = e, s = Ns.useRef(null), c = Ns.useRef(null), { nodes: l, registry: u } = Xi(), [d, f] = Wr({
			prop: r,
			defaultProp: i ?? !1,
			onChange: a,
			caller: Ls
		}), [p, m] = Ns.useState(0), [h, g] = Ns.useState(0);
		return /* @__PURE__ */ (0, Ps.jsx)(Bs, {
			scope: t,
			triggerRef: s,
			contentRef: c,
			contentId: pi(),
			titleId: pi(),
			descriptionId: pi(),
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
			children: Ns.Children.map(r, (e) => /* @__PURE__ */ (0, Ps.jsx)(di, {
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
		return a.modal ? /* @__PURE__ */ (0, Ps.jsx)(di, {
			present: r || a.open,
			children: /* @__PURE__ */ (0, Ps.jsx)(Xs, {
				...i,
				ref: t
			})
		}) : null;
	}, "DialogOverlay")), Ys = /* @__PURE__ */ bn("DialogOverlay.RemoveScroll"), Xs = /* @__PURE__ */ Ns.forwardRef(/* @__PURE__ */ Is(function(e, t) {
		let { __scopeDialog: n, ...r } = e, i = Vs(qs, n), a = hn(t, Ni());
		return /* @__PURE__ */ (0, Ps.jsx)(vs, {
			as: Ys,
			allowPinchZoom: !0,
			shards: Ns.useMemo(() => [i.contentRef, ...i.branchNodes.map((e) => ({ current: e }))], [i.contentRef, i.branchNodes]),
			children: /* @__PURE__ */ (0, Ps.jsx)(M.div, {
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
		return /* @__PURE__ */ (0, Ps.jsx)(di, {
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
		let n = Vs(Zs, e.__scopeDialog), r = Ns.useRef(null), i = hn(t, n.contentRef, r);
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
		return cr(() => (a((e) => e + 1), () => a((e) => e - 1)), [a]), /* @__PURE__ */ (0, Ps.jsx)(M.h2, {
			id: i.titleId,
			...r,
			ref: t
		});
	}, "DialogTitle")), rc = /* @__PURE__ */ Ns.forwardRef(/* @__PURE__ */ Is(function(e, t) {
		let { __scopeDialog: n, ...r } = e, i = Vs("DialogDescription", n), { setDescriptionCount: a } = i;
		return cr(() => (a((e) => e + 1), () => a((e) => e - 1)), [a]), /* @__PURE__ */ (0, Ps.jsx)(M.p, {
			id: i.descriptionId,
			...r,
			ref: t
		});
	}, "DialogDescription")), ic = "DialogClose", ac = /* @__PURE__ */ Ns.forwardRef(/* @__PURE__ */ Is(function(e, t) {
		let { __scopeDialog: n, ...r } = e, i = Vs(ic, n);
		return /* @__PURE__ */ (0, Ps.jsx)(M.button, {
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
	return cr(() => {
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
	cc = /* @__PURE__ */ u(m(), 1), lr(), lc = Object.defineProperty, uc = (e, t) => lc(e, "name", {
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
	Nu = /* @__PURE__ */ u(m(), 1), Au(), yn(), or(), Gn(), Mi(), lr(), dc(), Pu = A(), Fu = Object.defineProperty, Iu = (e, t) => Fu(e, "name", {
		value: t,
		configurable: !0
	}), Lu = {
		Partial: "partial",
		Always: "always"
	}, Ru = {
		Optimized: "optimized",
		Always: "always"
	}, zu = "Popper", [Bu, Vu] = /* @__PURE__ */ er(zu), [Hu, Uu] = Bu(zu), Wu = /* @__PURE__ */ Iu((e) => {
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
		let { __scopePopper: n, virtualRef: r, ...i } = e, a = Uu(Gu, n), o = Nu.useRef(null), s = a.onAnchorChange, c = hn(t, Nu.useCallback((e) => {
			o.current = e, e && s(e);
		}, [s])), l = Nu.useRef(null);
		Nu.useEffect(() => {
			if (!r) return;
			let e = l.current;
			l.current = r.current, e !== l.current && s(l.current);
		});
		let u = a.placementState && Mu(a.placementState), d = u?.[0], f = u?.[1];
		return r ? null : /* @__PURE__ */ (0, Pu.jsx)(M.div, {
			"data-radix-popper-side": d,
			"data-radix-popper-align": f,
			...i,
			ref: c
		});
	}, "PopperAnchor")), qu = "PopperContent", [Ju, Yu] = Bu(qu), Xu = /* @__PURE__ */ Nu.forwardRef(/* @__PURE__ */ Iu(function(e, t) {
		let { __scopePopper: n, side: r = "bottom", sideOffset: i = 0, align: a = "center", alignOffset: o = 0, arrowPadding: s = 0, avoidCollisions: c = !0, collisionBoundary: l = [], collisionPadding: u = 0, sticky: d = Lu.Partial, hideWhenDetached: f = !1, updatePositionStrategy: p = Ru.Optimized, onPlaced: m, ...h } = e, g = Uu(qu, n), [_, v] = Nu.useState(null), y = hn(t, v), [b, x] = Nu.useState(null), S = sc(b), C = S?.width ?? 0, w = S?.height ?? 0, T = r + (a === "center" ? "" : "-" + a), E = typeof u == "number" ? u : {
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
		cr(() => (oe(re), () => {
			oe(void 0);
		}), [re, oe]);
		let [se, ce] = Mu(re), le = Di(m);
		cr(() => {
			ie && le?.();
		}, [ie, le]);
		let ue = ae.arrow?.x, de = ae.arrow?.y, fe = ae.arrow?.centerOffset !== 0, [pe, me] = Nu.useState();
		return cr(() => {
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
				children: /* @__PURE__ */ (0, Pu.jsx)(M.div, {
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
	return t === Td.RTL ? e === "ArrowLeft" ? "ArrowRight" : e === "ArrowRight" ? "ArrowLeft" : e : e;
}
function L(e, t, n) {
	let r = ud(e.key, n);
	if (!(t === wd.Vertical && ["ArrowLeft", "ArrowRight"].includes(r)) && !(t === wd.Horizontal && ["ArrowUp", "ArrowDown"].includes(r))) return Md[r];
}
function R(e, t = !1) {
	let n = document.activeElement;
	for (let r of e) if (r === n || (r.focus({ preventScroll: t }), document.activeElement !== n)) return;
}
function dd(e, t) {
	return e.map((n, r) => e[(t + r) % e.length]);
}
var fd, pd, md, hd, gd, _d, vd, yd, bd, xd, Sd, Cd, wd, Td, Ed, Dd, Od, kd, Ad, jd, Md, Nd = o((() => {
	fd = /* @__PURE__ */ u(m(), 1), Fr(), Dr(), yn(), or(), yi(), Gn(), Mi(), ei(), Ei(), lr(), ld(), pd = A(), md = Object.defineProperty, hd = (e, t) => md(e, "name", {
		value: t,
		configurable: !0
	}), gd = "rovingFocusGroup.onEntryFocus", _d = {
		bubbles: !1,
		cancelable: !0
	}, vd = "RovingFocusGroup", [yd, bd, xd] = /* @__PURE__ */ ur(vd), [Sd, Cd] = /* @__PURE__ */ er(vd, [xd]), wd = {
		Vertical: "vertical",
		Horizontal: "horizontal"
	}, Td = {
		LTR: "ltr",
		RTL: "rtl"
	}, [Ed, Dd] = Sd(vd), Od = /* @__PURE__ */ fd.forwardRef(/* @__PURE__ */ hd(function(e, t) {
		return /* @__PURE__ */ (0, pd.jsx)(yd.Provider, {
			scope: e.__scopeRovingFocusGroup,
			children: /* @__PURE__ */ (0, pd.jsx)(yd.Slot, {
				scope: e.__scopeRovingFocusGroup,
				children: /* @__PURE__ */ (0, pd.jsx)(kd, {
					...e,
					ref: t
				})
			})
		});
	}, "RovingFocusGroup")), kd = /* @__PURE__ */ fd.forwardRef(/* @__PURE__ */ hd(function(e, t) {
		let { __scopeRovingFocusGroup: n, orientation: r, loop: i = !1, dir: a, currentTabStopId: o, defaultCurrentTabStopId: s, onCurrentTabStopIdChange: c, onEntryFocus: l, preventScrollOnEntryFocus: u = !1, ...d } = e, f = fd.useRef(null), p = hn(t, f), m = bi(a), [h, g] = Wr({
			prop: o,
			defaultProp: s ?? null,
			onChange: c,
			caller: vd
		}), [_, v] = fd.useState(!1), y = Di(l), b = bd(n), x = fd.useRef(!1), [S, C] = fd.useState(0);
		return fd.useEffect(() => {
			let e = f.current;
			if (e) return e.addEventListener(gd, y), () => e.removeEventListener(gd, y);
		}, [y]), /* @__PURE__ */ (0, pd.jsx)(Ed, {
			scope: n,
			orientation: r,
			dir: m,
			loop: i,
			currentTabStopId: h,
			onItemFocus: fd.useCallback((e) => g(e), [g]),
			onItemShiftTab: fd.useCallback(() => v(!0), []),
			onFocusableItemAdd: fd.useCallback(() => C((e) => e + 1), []),
			onFocusableItemRemove: fd.useCallback(() => C((e) => e - 1), []),
			children: /* @__PURE__ */ (0, pd.jsx)(M.div, {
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
						let t = new CustomEvent(gd, _d);
						if (e.currentTarget.dispatchEvent(t), !t.defaultPrevented) {
							let e = b().filter((e) => e.focusable);
							R([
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
	}, "RovingFocusGroupImpl")), Ad = "RovingFocusGroupItem", jd = /* @__PURE__ */ fd.forwardRef(/* @__PURE__ */ hd(function(e, t) {
		let { __scopeRovingFocusGroup: n, focusable: r = !0, active: i = !1, tabStopId: a, children: o, ...s } = e, c = pi(), l = a || c, u = Dd(Ad, n), d = u.currentTabStopId === l, f = bd(n), { onFocusableItemAdd: p, onFocusableItemRemove: m, currentTabStopId: h } = u, g = cd();
		return cr(() => {
			if (g && r) return p(), () => m();
		}, [
			g,
			r,
			p,
			m
		]), fd.useEffect(() => {
			if (!g && r) return p(), () => m();
		}, [
			g,
			r,
			p,
			m
		]), /* @__PURE__ */ (0, pd.jsx)(yd.ItemSlot, {
			scope: n,
			id: l,
			focusable: r,
			active: i,
			children: /* @__PURE__ */ (0, pd.jsx)(M.span, {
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
					let t = L(e, u.orientation, u.dir);
					if (t !== void 0) {
						if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
						e.preventDefault();
						let n = f().filter((e) => e.focusable).map((e) => e.ref.current);
						if (t === "last") n.reverse();
						else if (t === "prev" || t === "next") {
							t === "prev" && n.reverse();
							let r = n.indexOf(e.currentTarget);
							n = u.loop ? dd(n, r + 1) : n.slice(r + 1);
						}
						setTimeout(() => R(n));
					}
				}),
				children: typeof o == "function" ? o({
					isCurrentTabStop: d,
					hasTabStop: h != null
				}) : o
			})
		});
	}, "RovingFocusGroupItem")), Md = {
		ArrowLeft: "prev",
		ArrowUp: "prev",
		ArrowRight: "next",
		ArrowDown: "next",
		PageUp: "first",
		Home: "first",
		PageDown: "last",
		End: "last"
	}, hd(ud, "getDirectionAwareKey"), hd(L, "getFocusIntent"), hd(R, "focusFirst"), hd(dd, "wrapArray");
}));
// node_modules/@radix-ui/number/dist/index.mjs
function Pd(e, [t, n]) {
	return Math.min(n, Math.max(t, e));
}
var Fd, Id, Ld = o((() => {
	Fd = Object.defineProperty, Id = (e, t) => Fd(e, "name", {
		value: t,
		configurable: !0
	}), Id(Pd, "clamp");
}));
// node_modules/@radix-ui/react-radio-group/dist/index.mjs
function Rd(e) {
	let { __scopeRadio: t, checked: n = !1, children: r, disabled: i, form: a, name: o, onCheck: s, required: c, value: l = "on", internal_do_not_use_render: u } = e, [d, f] = Ud.useState(null), [p, m] = Ud.useState(null), [h, g] = Ud.useState(null), _ = {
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
		onCheck: /* @__PURE__ */ Kd(() => s?.(), "onCheck")
	};
	return /* @__PURE__ */ (0, Wd.jsx)(Xd, {
		scope: t,
		..._,
		children: zd(u) ? u(_) : r
	});
}
function zd(e) {
	return typeof e == "function";
}
function Bd(e) {
	return e ? "checked" : "unchecked";
}
function Vd(e) {
	let { __scopeRadioGroup: t, value: n, disabled: r, children: i, internal_do_not_use_render: a } = e, o = ff(mf, t), s = uf(t), c = o.disabled || r;
	return /* @__PURE__ */ (0, Wd.jsx)(Rd, {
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
var Hd, Ud, Wd, Gd, Kd, qd, Jd, Yd, Xd, Zd, Qd, $d, ef, tf, nf, rf, af, of, sf, cf, lf, uf, df, ff, pf, mf, hf, gf, _f, vf, yf, bf = o((() => {
	Hd = /* @__PURE__ */ u(m(), 1), Fr(), yn(), or(), Gn(), Nd(), ei(), Ei(), Ud = /* @__PURE__ */ u(m(), 1), dc(), fi(), Wd = A(), Gd = Object.defineProperty, Kd = (e, t) => Gd(e, "name", {
		value: t,
		configurable: !0
	}), qd = "Radio", [Jd, Yd] = /* @__PURE__ */ er(qd), [Xd, Zd] = Jd(qd), Kd(Rd, "RadioProvider"), Qd = "RadioTrigger", $d = /* @__PURE__ */ Ud.forwardRef(/* @__PURE__ */ Kd(function({ __scopeRadio: e, onClick: t, ...n }, r) {
		let { checked: i, disabled: a, value: o, setControl: s, onCheck: c, onUserClick: l, isFormControl: u, bubbleInput: d } = Zd(Qd, e), f = hn(r, s);
		return /* @__PURE__ */ (0, Wd.jsx)(M.button, {
			type: "button",
			role: "radio",
			"aria-checked": i,
			"data-state": Bd(i),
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
	}, "RadioTrigger")), ef = "RadioIndicator", tf = /* @__PURE__ */ Ud.forwardRef(/* @__PURE__ */ Kd(function(e, t) {
		let { __scopeRadio: n, forceMount: r, ...i } = e, a = Zd(ef, n);
		return /* @__PURE__ */ (0, Wd.jsx)(di, {
			present: r || a.checked,
			children: /* @__PURE__ */ (0, Wd.jsx)(M.span, {
				"data-state": Bd(a.checked),
				"data-disabled": a.disabled ? "" : void 0,
				...i,
				ref: t
			})
		});
	}, "RadioIndicator")), nf = "RadioBubbleInput", rf = /* @__PURE__ */ Ud.forwardRef(/* @__PURE__ */ Kd(function({ __scopeRadio: e, onClick: t, ...n }, r) {
		let { control: i, checked: a, required: o, disabled: s, name: c, value: l, form: u, bubbleInput: d, setBubbleInput: f, userClick: p } = Zd(nf, e), m = hn(r, f), h = sc(i), g = Ud.useRef(!1), _ = Ud.useRef(a), v = Ud.useRef(p), y = Ud.useRef(null);
		Ud.useEffect(() => {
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
		let b = Ud.useRef(a);
		return /* @__PURE__ */ (0, Wd.jsx)(M.input, {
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
	}, "RadioBubbleInput")), Kd(zd, "isFunction"), Kd(Bd, "getState"), af = [
		"ArrowUp",
		"ArrowDown",
		"ArrowLeft",
		"ArrowRight"
	], of = "RadioGroup", [sf, cf] = /* @__PURE__ */ er(of, [Cd, Yd]), lf = Cd(), uf = Yd(), [df, ff] = sf(of), pf = /* @__PURE__ */ Hd.forwardRef(/* @__PURE__ */ Kd(function(e, t) {
		let { __scopeRadioGroup: n, name: r, form: i, defaultValue: a, value: o, required: s = !1, disabled: c = !1, orientation: l, dir: u, loop: d = !0, onValueChange: f, ...p } = e, m = lf(n), h = bi(u), [g, _] = Wr({
			prop: o,
			defaultProp: a ?? null,
			onChange: f,
			caller: of
		}), [v, y] = Hd.useState(null), b = hn(t, y), x = Hd.useRef(g);
		return Hd.useEffect(() => {
			let e = i ? v?.ownerDocument.getElementById(i) : v?.closest("form");
			if (e instanceof HTMLFormElement) {
				let t = /* @__PURE__ */ Kd(() => _(x.current), "reset");
				return e.addEventListener("reset", t), () => e.removeEventListener("reset", t);
			}
		}, [
			v,
			i,
			_
		]), /* @__PURE__ */ (0, Wd.jsx)(df, {
			scope: n,
			name: r,
			form: i,
			required: s,
			disabled: c,
			value: g,
			onValueChange: _,
			children: /* @__PURE__ */ (0, Wd.jsx)(Od, {
				asChild: !0,
				...m,
				orientation: l,
				dir: h,
				loop: d,
				children: /* @__PURE__ */ (0, Wd.jsx)(M.div, {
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
	}, "RadioGroup")), mf = "RadioGroupItemProvider", hf = "RadioGroupItemTrigger", Kd(Vd, "RadioGroupItemProvider"), gf = /* @__PURE__ */ Hd.forwardRef(/* @__PURE__ */ Kd(function(e, t) {
		let { __scopeRadioGroup: n, ...r } = e, i = lf(n), a = uf(n), { checked: o, disabled: s } = Zd(hf, a.__scopeRadio), c = Hd.useRef(null), l = hn(t, c), u = Hd.useRef(!1);
		return Hd.useEffect(() => {
			let e = /* @__PURE__ */ Kd((e) => {
				af.includes(e.key) && (u.current = !0);
			}, "handleKeyDown"), t = /* @__PURE__ */ Kd(() => u.current = !1, "handleKeyUp");
			return document.addEventListener("keydown", e), document.addEventListener("keyup", t), () => {
				document.removeEventListener("keydown", e), document.removeEventListener("keyup", t);
			};
		}, []), /* @__PURE__ */ (0, Wd.jsx)(jd, {
			asChild: !0,
			...i,
			focusable: !s,
			active: o,
			children: /* @__PURE__ */ (0, Wd.jsx)($d, {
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
	}, "RadioGroupItemTrigger")), _f = /* @__PURE__ */ Hd.forwardRef(/* @__PURE__ */ Kd(function(e, t) {
		let { __scopeRadioGroup: n, value: r, disabled: i, ...a } = e;
		return /* @__PURE__ */ (0, Wd.jsx)(Vd, {
			__scopeRadioGroup: n,
			value: r,
			disabled: i,
			internal_do_not_use_render: ({ isFormControl: e }) => /* @__PURE__ */ (0, Wd.jsxs)(Wd.Fragment, { children: [/* @__PURE__ */ (0, Wd.jsx)(gf, {
				...a,
				ref: t,
				__scopeRadioGroup: n
			}), e && /* @__PURE__ */ (0, Wd.jsx)(vf, { __scopeRadioGroup: n })] })
		});
	}, "RadioGroupItem")), vf = /* @__PURE__ */ Hd.forwardRef(/* @__PURE__ */ Kd(function(e, t) {
		let { __scopeRadioGroup: n, ...r } = e, i = uf(n);
		return /* @__PURE__ */ (0, Wd.jsx)(rf, {
			...i,
			...r,
			ref: t
		});
	}, "RadioGroupItemBubbleInput")), yf = /* @__PURE__ */ Hd.forwardRef(/* @__PURE__ */ Kd(function(e, t) {
		let { __scopeRadioGroup: n, ...r } = e, i = uf(n);
		return /* @__PURE__ */ (0, Wd.jsx)(tf, {
			...i,
			...r,
			ref: t
		});
	}, "RadioGroupIndicator"));
}));
// node_modules/@radix-ui/react-select/dist/index.mjs
function xf(e) {
	let { __scopeSelect: t, children: n, open: r, defaultOpen: i, onOpenChange: a, value: o, defaultValue: s, onValueChange: c, dir: l, name: u, autoComplete: d, disabled: f, required: p, form: m, internal_do_not_use_render: h } = e, g = Bf(t), [_, v] = z.useState(null), [y, b] = z.useState(null), [x, S] = z.useState(!1), C = bi(l), [w, T] = Wr({
		prop: r,
		defaultProp: i ?? !1,
		onChange: a,
		caller: Pf
	}), [E, D] = Wr({
		prop: o,
		defaultProp: s,
		onChange: c,
		caller: Pf
	}), ee = z.useRef(null), O = z.useRef(!1), [te, ne] = z.useState(null), re = /* @__PURE__ */ kf((e) => {
		ne({
			value: e,
			hasConsumerStoppedPropagation: O.current
		}), D(e);
	}, "handleUserSelect"), ie = z.useRef(E);
	z.useEffect(() => {
		let e = m ? _?.ownerDocument.getElementById(m) : _?.form;
		if (e instanceof HTMLFormElement) {
			let t = /* @__PURE__ */ kf(() => D(ie.current), "reset");
			return e.addEventListener("reset", t), () => e.removeEventListener("reset", t);
		}
	}, [
		m,
		_,
		D
	]);
	let ae = !_ || !!m || !!_.closest("form"), [oe, se] = z.useState(/* @__PURE__ */ new Set()), ce = pi(), le = Array.from(oe).map((e) => e.props.value).join(";"), ue = z.useCallback((e) => {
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
		children: /* @__PURE__ */ (0, B.jsx)(Vf, {
			scope: t,
			...fe,
			children: /* @__PURE__ */ (0, B.jsx)(Ff.Provider, {
				scope: t,
				children: /* @__PURE__ */ (0, B.jsx)(Uf, {
					scope: t,
					onNativeOptionAdd: ue,
					onNativeOptionRemove: de,
					children: Sf(h) ? h(fe) : n
				})
			})
		})
	});
}
function Sf(e) {
	return typeof e == "function";
}
function Cf(e) {
	return e === "" || e === void 0;
}
function wf(e) {
	let t = Di(e), n = z.useRef(""), r = z.useRef(0), i = z.useCallback((e) => {
		let i = n.current + e;
		t(i);
		function a(e) {
			n.current = e, window.clearTimeout(r.current), e !== "" && (r.current = window.setTimeout(() => a(""), 1e3));
		}
		kf(a, "updateSearch"), a(i);
	}, [t]), a = z.useCallback(() => {
		n.current = "", window.clearTimeout(r.current);
	}, []);
	return z.useEffect(() => () => window.clearTimeout(r.current), []), [
		n,
		i,
		a
	];
}
function Tf(e, t, n) {
	let r = t.length > 1 && Array.from(t).every((e) => e === t[0]) ? t[0] : t, i = n ? e.indexOf(n) : -1, a = Ef(e, Math.max(i, 0));
	r.length === 1 && (a = a.filter((e) => e !== n));
	let o = a.find((e) => e.textValue.toLowerCase().startsWith(r.toLowerCase()));
	return o === n ? void 0 : o;
}
function Ef(e, t) {
	return e.map((n, r) => e[(t + r) % e.length]);
}
var z, Df, B, Of, kf, Af, jf, Mf, Nf, Pf, Ff, If, Lf, Rf, zf, Bf, Vf, Hf, Uf, Wf, Gf, Kf, qf, Jf, Yf, Xf, Zf, Qf, V, $f, ep, tp, np, rp, ip, ap, op, sp, cp, lp, up, dp, fp, pp, mp, hp, gp, _p, vp, yp, bp, xp, Sp, Cp, wp, Tp = o((() => {
	z = /* @__PURE__ */ u(m(), 1), Df = /* @__PURE__ */ u(g(), 1), Ld(), Fr(), Dr(), yn(), or(), Ei(), Ji(), Na(), _a(), yi(), Qu(), wa(), fi(), Gn(), Rn(), Mi(), ei(), lr(), Qn(), As(), bs(), B = A(), Of = Object.defineProperty, kf = (e, t) => Of(e, "name", {
		value: t,
		configurable: !0
	}), Af = {
		ItemAligned: "item-aligned",
		Popper: "popper"
	}, jf = {
		LTR: "ltr",
		RTL: "rtl"
	}, Mf = [
		" ",
		"Enter",
		"ArrowUp",
		"ArrowDown"
	], Nf = [" ", "Enter"], Pf = "Select", [Ff, If, Lf] = /* @__PURE__ */ ur(Pf), [Rf, zf] = /* @__PURE__ */ er(Pf, [Lf, Vu]), Bf = Vu(), [Vf, Hf] = Rf(Pf), [Uf, Wf] = Rf(Pf), kf(xf, "SelectProvider"), Gf = /* @__PURE__ */ kf((e) => {
		let { __scopeSelect: t, children: n, ...r } = e;
		return /* @__PURE__ */ (0, B.jsx)(xf, {
			__scopeSelect: t,
			...r,
			internal_do_not_use_render: ({ isFormControl: e }) => /* @__PURE__ */ (0, B.jsxs)(B.Fragment, { children: [n, e ? /* @__PURE__ */ (0, B.jsx)(wp, { __scopeSelect: t }) : null] })
		});
	}, "Select"), Kf = "SelectTrigger", qf = /* @__PURE__ */ z.forwardRef(/* @__PURE__ */ kf(function(e, t) {
		let { __scopeSelect: n, disabled: r = !1, ...i } = e, a = Bf(n), o = Hf(Kf, n), s = o.disabled || r, c = hn(t, o.onTriggerChange), l = If(n), u = z.useRef("touch"), [d, f, p] = wf((e) => {
			let t = l().filter((e) => !e.disabled), n = Tf(t, e, t.find((e) => e.value === o.value));
			n !== void 0 && o.onUserSelect(n.value);
		}), m = /* @__PURE__ */ kf((e) => {
			s || (o.onOpenChange(!0), p()), e && (o.triggerPointerDownPosRef.current = {
				x: Math.round(e.pageX),
				y: Math.round(e.pageY)
			});
		}, "handleOpen");
		return /* @__PURE__ */ (0, B.jsx)(Ku, {
			asChild: !0,
			...a,
			children: /* @__PURE__ */ (0, B.jsx)(M.button, {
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
				"data-placeholder": Cf(o.value) ? "" : void 0,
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
					!(e.ctrlKey || e.altKey || e.metaKey) && e.key.length === 1 && (o.hasConsumerStoppedPropagationRef.current = e.isPropagationStopped(), f(e.key)), t && e.key === " " || Mf.includes(e.key) && (m(), e.preventDefault());
				})
			})
		});
	}, "SelectTrigger")), Jf = "SelectValue", Yf = /* @__PURE__ */ z.forwardRef(/* @__PURE__ */ kf(function(e, t) {
		let { __scopeSelect: n, className: r, style: i, children: a, placeholder: o = "", ...s } = e, c = Hf(Jf, n), { onValueNodeHasChildrenChange: l } = c, u = a !== void 0, d = hn(t, c.onValueNodeChange);
		cr(() => {
			l(u);
		}, [l, u]);
		let f = Cf(c.value);
		return /* @__PURE__ */ (0, B.jsx)(M.span, {
			...s,
			asChild: !f && s.asChild,
			ref: d,
			style: { pointerEvents: "none" },
			children: /* @__PURE__ */ (0, B.jsx)(z.Fragment, { children: f ? o : a }, f ? "placeholder" : "value")
		});
	}, "SelectValue")), Xf = /* @__PURE__ */ z.forwardRef(/* @__PURE__ */ kf(function(e, t) {
		let { __scopeSelect: n, children: r, ...i } = e;
		return /* @__PURE__ */ (0, B.jsx)(M.span, {
			"aria-hidden": !0,
			...i,
			ref: t,
			children: r || "▼"
		});
	}, "SelectIcon")), [Zf, Qf] = Rf("SelectPortal", { forceMount: void 0 }), V = /* @__PURE__ */ kf((e) => {
		let { __scopeSelect: t, forceMount: n, ...r } = e;
		return /* @__PURE__ */ (0, B.jsx)(Zf, {
			scope: e.__scopeSelect,
			forceMount: n,
			children: /* @__PURE__ */ (0, B.jsx)(Ca, {
				asChild: !0,
				...r
			})
		});
	}, "SelectPortal"), $f = "SelectContent", ep = /* @__PURE__ */ z.forwardRef(/* @__PURE__ */ kf(function(e, t) {
		let n = Qf($f, e.__scopeSelect), { forceMount: r = n.forceMount, ...i } = e, a = Hf($f, e.__scopeSelect), [o, s] = z.useState();
		return cr(() => {
			s(new DocumentFragment());
		}, []), /* @__PURE__ */ (0, B.jsx)(di, {
			present: r || a.open,
			children: ({ present: e }) => e ? /* @__PURE__ */ (0, B.jsx)(op, {
				...i,
				ref: t
			}) : /* @__PURE__ */ (0, B.jsx)(tp, {
				...i,
				fragment: o
			})
		});
	}, "SelectContent")), tp = /* @__PURE__ */ z.forwardRef(/* @__PURE__ */ kf(function(e, t) {
		let { __scopeSelect: n, children: r, fragment: i } = e;
		return i ? Df.createPortal(/* @__PURE__ */ (0, B.jsx)(rp, {
			scope: n,
			children: /* @__PURE__ */ (0, B.jsx)(Ff.Slot, {
				scope: n,
				children: /* @__PURE__ */ (0, B.jsx)("div", {
					ref: t,
					children: r
				})
			})
		}), i) : null;
	}, "SelectContentFragment")), np = 10, [rp, ip] = Rf($f), ap = /* @__PURE__ */ bn("SelectContent.RemoveScroll"), op = /* @__PURE__ */ z.forwardRef(/* @__PURE__ */ kf(function(e, t) {
		let { __scopeSelect: n } = e, { position: r = Af.ItemAligned, onCloseAutoFocus: i, onEscapeKeyDown: a, onPointerDownOutside: o, side: s, sideOffset: c, align: l, alignOffset: u, arrowPadding: d, collisionBoundary: f, collisionPadding: p, sticky: m, hideWhenDetached: h, avoidCollisions: g, ..._ } = e, v = Hf($f, n), [y, b] = z.useState(null), [x, S] = z.useState(null), C = hn(t, b), [w, T] = z.useState(null), [E, D] = z.useState(null), ee = If(n), [O, te] = z.useState(!1), ne = z.useRef(!1), re = z.useRef(!1), ie = z.useRef(!1);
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
				}, t = /* @__PURE__ */ kf((t) => {
					e = {
						x: Math.abs(Math.round(t.pageX) - (ce.current?.x ?? 0)),
						y: Math.abs(Math.round(t.pageY) - (ce.current?.y ?? 0))
					};
				}, "handlePointerMove"), n = /* @__PURE__ */ kf((n) => {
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
			let e = /* @__PURE__ */ kf(() => se(!1), "close");
			return window.addEventListener("blur", e), window.addEventListener("resize", e), () => {
				window.removeEventListener("blur", e), window.removeEventListener("resize", e);
			};
		}, [se]);
		let [le, ue] = wf((e) => {
			let t = ee().filter((e) => !e.disabled), n = Tf(t, e, t.find((e) => e.ref.current === document.activeElement));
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
		}, [v.value]), me = r === Af.Popper ? cp : sp, he = me === cp ? {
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
		return /* @__PURE__ */ (0, B.jsx)(rp, {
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
				as: ap,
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
	}, "SelectContentImpl")), sp = /* @__PURE__ */ z.forwardRef(/* @__PURE__ */ kf(function(e, t) {
		let { __scopeSelect: n, onPlaced: r, ...i } = e, a = Hf($f, n), o = ip($f, n), [s, c] = z.useState(null), [l, u] = z.useState(null), d = hn(t, u), f = If(n), p = z.useRef(!1), m = z.useRef(!0), { viewport: h, selectedItem: g, selectedItemText: _, focusSelectedItem: v } = o, y = z.useCallback(() => {
			if (a.trigger && a.valueNode && s && l && h && g && _) {
				let e = a.trigger.getBoundingClientRect(), t = l.getBoundingClientRect(), n = a.valueNode.getBoundingClientRect(), i = _.getBoundingClientRect();
				if (a.dir !== jf.RTL) {
					let r = i.left - t.left, a = n.left - r, o = e.left - a, c = e.width + o, l = Math.max(c, t.width), u = window.innerWidth - np, d = Pd(a, [np, Math.max(np, u - l)]);
					s.style.minWidth = c + "px", s.style.left = d + "px";
				} else {
					let r = t.right - i.right, a = window.innerWidth - n.right - r, o = window.innerWidth - e.right - a, c = e.width + o, l = Math.max(c, t.width), u = window.innerWidth - np, d = Pd(a, [np, Math.max(np, u - l)]);
					s.style.minWidth = c + "px", s.style.right = d + "px";
				}
				let o = f(), c = window.innerHeight - np * 2, u = h.scrollHeight, d = window.getComputedStyle(l), m = parseInt(d.borderTopWidth, 10), v = parseInt(d.paddingTop, 10), y = parseInt(d.borderBottomWidth, 10), b = parseInt(d.paddingBottom, 10), x = m + v + u + b + y, S = Math.min(g.offsetHeight * 5, x), C = window.getComputedStyle(h), w = parseInt(C.paddingTop, 10), T = parseInt(C.paddingBottom, 10), E = e.top + e.height / 2 - np, D = c - E, ee = g.offsetHeight / 2, O = g.offsetTop + ee, te = m + v + O, ne = x - te;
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
				s.style.margin = `${np}px 0`, s.style.minHeight = S + "px", s.style.maxHeight = c + "px", r?.(), requestAnimationFrame(() => p.current = !0);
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
		cr(() => y(), [y]);
		let [b, x] = z.useState();
		cr(() => {
			l && x(window.getComputedStyle(l).zIndex);
		}, [l]);
		let S = z.useCallback((e) => {
			e && m.current === !0 && (y(), v?.(), m.current = !1);
		}, [y, v]);
		return /* @__PURE__ */ (0, B.jsx)(lp, {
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
				children: /* @__PURE__ */ (0, B.jsx)(M.div, {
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
	}, "SelectItemAlignedPosition")), cp = /* @__PURE__ */ z.forwardRef(/* @__PURE__ */ kf(function(e, t) {
		let { __scopeSelect: n, align: r = "start", collisionPadding: i = np, ...a } = e, o = Bf(n);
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
	}, "SelectPopperPosition")), [lp, up] = Rf($f, {}), dp = "SelectViewport", fp = /* @__PURE__ */ z.forwardRef(/* @__PURE__ */ kf(function(e, t) {
		let { __scopeSelect: n, nonce: r, ...i } = e, a = ip(dp, n), o = up(dp, n), s = hn(t, a.onViewportChange), c = z.useRef(0);
		return /* @__PURE__ */ (0, B.jsxs)(B.Fragment, { children: [/* @__PURE__ */ (0, B.jsx)("style", {
			dangerouslySetInnerHTML: { __html: "[data-radix-select-viewport]{scrollbar-width:none;-ms-overflow-style:none;-webkit-overflow-scrolling:touch;}[data-radix-select-viewport]::-webkit-scrollbar{display:none}" },
			nonce: r
		}), /* @__PURE__ */ (0, B.jsx)(Ff.Slot, {
			scope: n,
			children: /* @__PURE__ */ (0, B.jsx)(M.div, {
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
							let r = window.innerHeight - np * 2, i = parseFloat(n.style.minHeight), a = parseFloat(n.style.height), o = Math.max(i, a);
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
	}, "SelectViewport")), [pp, mp] = Rf("SelectGroup"), hp = "SelectItem", [gp, _p] = Rf(hp), vp = /* @__PURE__ */ z.forwardRef(/* @__PURE__ */ kf(function(e, t) {
		let { __scopeSelect: n, value: r, disabled: i = !1, textValue: a, ...o } = e, s = Hf(hp, n), c = ip(hp, n), l = s.value === r, [u, d] = z.useState(a ?? ""), [f, p] = z.useState(!1), m = hn(t, Di((e) => c.itemRefCallback?.(e, r, i))), h = pi(), g = z.useRef("touch");
		function _(e) {
			s.hasConsumerStoppedPropagationRef.current = e.isPropagationStopped(), s.onUserSelect(r), s.onOpenChange(!1);
		}
		return kf(_, "handleSelect"), /* @__PURE__ */ (0, B.jsx)(gp, {
			scope: n,
			value: r,
			disabled: i,
			textId: h,
			isSelected: l,
			onItemTextChange: z.useCallback((e) => {
				d((t) => t || (e?.textContent ?? "").trim());
			}, []),
			children: /* @__PURE__ */ (0, B.jsx)(Ff.ItemSlot, {
				scope: n,
				value: r,
				disabled: i,
				textValue: u,
				children: /* @__PURE__ */ (0, B.jsx)(M.div, {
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
						i || e.target !== e.currentTarget || (c.searchRef?.current === "" || e.key !== " ") && (Nf.includes(e.key) && _(e), e.key === " " && e.preventDefault());
					})
				})
			})
		});
	}, "SelectItem")), yp = "SelectItemText", bp = /* @__PURE__ */ z.forwardRef(/* @__PURE__ */ kf(function(e, t) {
		let { __scopeSelect: n, className: r, style: i, ...a } = e, o = Hf(yp, n), s = ip(yp, n), c = _p(yp, n), l = Wf(yp, n), [u, d] = z.useState(null), f = Di((e) => s.itemTextRefCallback?.(e, c.value, c.disabled)), p = hn(t, d, c.onItemTextChange, f), m = u?.textContent, h = z.useMemo(() => /* @__PURE__ */ (0, B.jsx)("option", {
			value: c.value,
			disabled: c.disabled,
			children: m
		}, c.value), [
			c.disabled,
			c.value,
			m
		]), { onNativeOptionAdd: g, onNativeOptionRemove: _ } = l;
		return cr(() => (g(h), () => _(h)), [
			g,
			_,
			h
		]), /* @__PURE__ */ (0, B.jsxs)(B.Fragment, { children: [/* @__PURE__ */ (0, B.jsx)(M.span, {
			id: c.textId,
			...a,
			ref: p
		}), c.isSelected && o.valueNode && !o.valueNodeHasChildren && !Cf(o.value) ? Df.createPortal(a.children, o.valueNode) : null] });
	}, "SelectItemText")), xp = "SelectItemIndicator", Sp = /* @__PURE__ */ z.forwardRef(/* @__PURE__ */ kf(function(e, t) {
		let { __scopeSelect: n, ...r } = e;
		return _p(xp, n).isSelected ? /* @__PURE__ */ (0, B.jsx)(M.span, {
			"aria-hidden": !0,
			...r,
			ref: t
		}) : null;
	}, "SelectItemIndicator")), Cp = "SelectBubbleInput", wp = /* @__PURE__ */ z.forwardRef(/* @__PURE__ */ kf(function({ __scopeSelect: e, ...t }, n) {
		let r = Hf(Cp, e), { value: i, onValueChange: a, required: o, disabled: s, name: c, autoComplete: l, form: u, userSelection: d } = r, { nativeOptions: f, nativeSelectKey: p } = r, m = z.useRef(null), h = hn(n, m), g = i ?? "", _ = z.useRef(g), v = z.useRef(d), y = z.useRef(!1), b = Array.from(f).some((e) => (e.props.value ?? "") === "");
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
		}, [g, d]), /* @__PURE__ */ (0, B.jsxs)(M.select, {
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
				...Xn,
				...t.style
			},
			ref: h,
			defaultValue: g,
			children: [Cf(i) && !b ? /* @__PURE__ */ (0, B.jsx)("option", { value: "" }) : null, Array.from(f)]
		}, p);
	}, "SelectBubbleInput")), kf(Sf, "isFunction"), kf(Cf, "shouldShowPlaceholder"), kf(wf, "useTypeaheadSearch"), kf(Tf, "findNextItem"), kf(Ef, "wrapArray");
}));
// node_modules/@radix-ui/react-tooltip/dist/index.mjs
function Ep(e, t) {
	let n = Math.abs(t.top - e.y), r = Math.abs(t.bottom - e.y), i = Math.abs(t.right - e.x), a = Math.abs(t.left - e.x);
	switch (Math.min(n, r, i, a)) {
		case a: return "left";
		case i: return "right";
		case n: return "top";
		case r: return "bottom";
		default: throw Error("unreachable");
	}
}
function Dp(e, t, n = 5) {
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
function Op(e) {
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
function kp(e, t) {
	let { x: n, y: r } = e, i = !1;
	for (let e = 0, a = t.length - 1; e < t.length; a = e++) {
		let o = t[e], s = t[a], c = o.x, l = o.y, u = s.x, d = s.y;
		l > r != d > r && n < (u - c) * (r - l) / (d - l) + c && (i = !i);
	}
	return i;
}
function Ap(e) {
	let t = e.slice();
	return t.sort((e, t) => e.x < t.x ? -1 : e.x > t.x ? 1 : e.y < t.y ? -1 : +(e.y > t.y)), jp(t);
}
function jp(e) {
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
function Mp(...e) {
	let t = /* @__PURE__ */ new Set();
	for (let n of e) if (typeof n == "string") for (let e of String(n).trim().split(/\s+/)) e && t.add(e);
	return t.size > 0 ? Array.from(t).join(" ") : void 0;
}
var H, Np, Pp, Fp, Ip, Lp, Rp, zp, Bp, Vp, Hp, Up, Wp, Gp, Kp, qp, Jp, Yp, Xp, Zp, Qp, $p, em, tm, nm, rm, im, am, om = o((() => {
	H = /* @__PURE__ */ u(m(), 1), Fr(), yn(), or(), Ji(), _a(), yi(), Qu(), wa(), fi(), Gn(), Rn(), ei(), lr(), Qn(), Np = A(), Pp = Object.defineProperty, Fp = (e, t) => Pp(e, "name", {
		value: t,
		configurable: !0
	}), [Ip, Lp] = /* @__PURE__ */ er("Tooltip", [Vu]), Rp = Vu(), zp = "TooltipProvider", Bp = 700, Vp = "tooltip.open", [Hp, Up] = Ip(zp), Wp = /* @__PURE__ */ Fp((e) => {
		let { __scopeTooltip: t, delayDuration: n = Bp, skipDelayDuration: r = 300, disableHoverableContent: i = !1, children: a } = e, o = H.useRef(!0), s = H.useRef(!1), c = H.useRef(0);
		return H.useEffect(() => {
			let e = c.current;
			return () => window.clearTimeout(e);
		}, []), /* @__PURE__ */ (0, Np.jsx)(Hp, {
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
	}, "TooltipProvider"), Gp = "Tooltip", [Kp, qp] = Ip(Gp), Jp = /* @__PURE__ */ Fp((e) => {
		let { __scopeTooltip: t, children: n, open: r, defaultOpen: i, onOpenChange: a, disableHoverableContent: o, delayDuration: s } = e, c = Up(Gp, e.__scopeTooltip), l = Rp(t), [u, d] = H.useState(null), [f, p] = H.useState(void 0), m = pi(), h = H.useRef(0), g = o ?? c.disableHoverableContent, _ = s ?? c.delayDuration, v = H.useRef(!1), [y, b] = Wr({
			prop: r,
			defaultProp: i ?? !1,
			onChange: /* @__PURE__ */ Fp((e) => {
				e ? (c.onOpen(), document.dispatchEvent(new CustomEvent(Vp))) : c.onClose(), a?.(e);
			}, "onChange"),
			caller: Gp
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
		return /* @__PURE__ */ (0, Np.jsx)(Wu, {
			...l,
			children: /* @__PURE__ */ (0, Np.jsx)(Kp, {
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
	}, "Tooltip"), Yp = "TooltipTrigger", Xp = /* @__PURE__ */ H.forwardRef(/* @__PURE__ */ Fp(function(e, t) {
		let { __scopeTooltip: n, "aria-describedby": r, ...i } = e, a = qp(Yp, n), o = Up(Yp, n), s = Rp(n), c = hn(t, H.useRef(null), a.onTriggerChange), l = H.useRef(!1), u = H.useRef(!1), d = H.useCallback(() => l.current = !1, []);
		return H.useEffect(() => () => document.removeEventListener("pointerup", d), [d]), /* @__PURE__ */ (0, Np.jsx)(Ku, {
			asChild: !0,
			...s,
			children: /* @__PURE__ */ (0, Np.jsx)(M.button, {
				"aria-describedby": a.open ? Mp(r, a.contentId) : r,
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
	}, "TooltipTrigger")), Zp = "TooltipPortal", [Qp, $p] = Ip(Zp, { forceMount: void 0 }), em = /* @__PURE__ */ Fp((e) => {
		let { __scopeTooltip: t, forceMount: n, children: r, container: i } = e, a = qp(Zp, t);
		return /* @__PURE__ */ (0, Np.jsx)(Qp, {
			scope: t,
			forceMount: n,
			children: /* @__PURE__ */ (0, Np.jsx)(di, {
				present: n || a.open,
				children: /* @__PURE__ */ (0, Np.jsx)(Ca, {
					asChild: !0,
					container: i,
					children: r
				})
			})
		});
	}, "TooltipPortal"), tm = "TooltipContent", nm = /* @__PURE__ */ H.forwardRef(/* @__PURE__ */ Fp(function(e, t) {
		let n = $p(tm, e.__scopeTooltip), { forceMount: r = n.forceMount, side: i = "top", ...a } = e, o = qp(tm, e.__scopeTooltip);
		return /* @__PURE__ */ (0, Np.jsx)(di, {
			present: r || o.open,
			children: o.disableHoverableContent ? /* @__PURE__ */ (0, Np.jsx)(am, {
				side: i,
				...a,
				ref: t
			}) : /* @__PURE__ */ (0, Np.jsx)(rm, {
				side: i,
				...a,
				ref: t
			})
		});
	}, "TooltipContent")), rm = /* @__PURE__ */ H.forwardRef(/* @__PURE__ */ Fp(function(e, t) {
		let n = qp(tm, e.__scopeTooltip), r = Up(tm, e.__scopeTooltip), i = H.useRef(null), a = hn(t, i), [o, s] = H.useState(null), { trigger: c, onClose: l } = n, u = i.current, { onPointerInTransitChange: d } = r, f = H.useCallback(() => {
			s(null), d(!1);
		}, [d]), p = H.useCallback((e, t) => {
			let n = e.currentTarget, r = {
				x: e.clientX,
				y: e.clientY
			}, i = Dp(r, Ep(r, n.getBoundingClientRect())), a = Op(t.getBoundingClientRect()), o = Ap([...i, ...a]);
			s(o), d(!0);
		}, [d]);
		return H.useEffect(() => () => f(), [f]), H.useEffect(() => {
			if (c && u) {
				let e = /* @__PURE__ */ Fp((e) => p(e, u), "handleTriggerLeave"), t = /* @__PURE__ */ Fp((e) => p(e, c), "handleContentLeave");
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
				let e = /* @__PURE__ */ Fp((e) => {
					let t = e.target, n = {
						x: e.clientX,
						y: e.clientY
					}, r = c?.contains(t) || u?.contains(t), i = !kp(n, o);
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
		]), /* @__PURE__ */ (0, Np.jsx)(am, {
			...e,
			ref: a
		});
	}, "TooltipContentHoverable")), im = /* @__PURE__ */ xn("TooltipContent"), am = /* @__PURE__ */ H.forwardRef(/* @__PURE__ */ Fp(function(e, t) {
		let { __scopeTooltip: n, children: r, "aria-label": i, id: a, onEscapeKeyDown: o, onPointerDownOutside: s, ...c } = e, l = qp(tm, n), u = Rp(n), { onClose: d } = l, [f, p] = H.useState(null), m = hn(t, p);
		Zi(f), H.useEffect(() => (document.addEventListener(Vp, d), () => document.removeEventListener(Vp, d)), [d]), H.useEffect(() => {
			if (l.trigger) {
				let e = /* @__PURE__ */ Fp((e) => {
					e.target instanceof Node && e.target.contains(l.trigger) && d();
				}, "handleScroll");
				return window.addEventListener("scroll", e, { capture: !0 }), () => window.removeEventListener("scroll", e, { capture: !0 });
			}
		}, [l.trigger, d]);
		let { setContentId: h } = l;
		return cr(() => (h(a), () => {
			h(void 0);
		}), [a, h]), /* @__PURE__ */ (0, Np.jsx)(Ki, {
			asChild: !0,
			disableOutsidePointerEvents: !1,
			onEscapeKeyDown: o,
			onPointerDownOutside: s,
			onFocusOutside: (e) => e.preventDefault(),
			onDismiss: d,
			children: /* @__PURE__ */ (0, Np.jsxs)(Xu, {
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
				children: [/* @__PURE__ */ (0, Np.jsx)(im, { children: r }), i ? /* @__PURE__ */ (0, Np.jsx)(Zn, {
					id: l.contentId,
					role: "tooltip",
					children: i
				}) : null]
			})
		});
	}, "TooltipContentImpl")), Fp(Ep, "getExitSideFromRect"), Fp(Dp, "getPaddedExitPoints"), Fp(Op, "getPointsFromRect"), Fp(kp, "isPointInPolygon"), Fp(Ap, "getHull"), Fp(jp, "getHullPresorted"), Fp(Mp, "concatAriaDescribedby");
})), sm = o((() => {
	oc(), bf(), Tp(), om();
})), cm = o((() => {}));
// ../../../foundation/frontend/src/core/components/SelectBox.tsx
function lm({ state: e, onToggle: t, labels: n }) {
	return /* @__PURE__ */ (0, um.jsx)("button", {
		type: "button",
		className: "cortex-select-box",
		"data-state": e,
		"aria-pressed": e === "staged",
		"aria-label": n[e],
		title: n[e],
		onClick: t
	});
}
var um, dm = o((() => {
	cm(), um = A();
})), fm = o((() => {}));
// ../../../foundation/frontend/src/core/components/OverviewModal.tsx
function pm(e) {
	return e instanceof Element && e.closest(vm) !== null;
}
function mm({ open: e, onOpen: t, onClose: n, title: r, subtitle: i, view: a, filters: o, body: s, groups: c = ym, emptyText: l = "", renderCard: u = Sm, selected: d = bm, onSelected: f = xm, drillId: p = null, onDrill: m = xm, renderDrill: h = Sm, drillAccent: g, backLabel: _ = "", footer: v, openKey: y }) {
	let b = c.flatMap((e) => e.items), x = b.findIndex((e) => e.id === p), S = x === -1 ? null : b[x];
	(0, gm.useEffect)(() => {
		if (e || y === void 0 || t === void 0) return;
		let n = (e) => {
			e.key.toLowerCase() !== y.toLowerCase() || e.ctrlKey || e.metaKey || e.altKey || pm(e.target) || (e.preventDefault(), t());
		};
		return window.addEventListener("keydown", n), () => window.removeEventListener("keydown", n);
	}, [
		e,
		y,
		t
	]);
	let C = (e) => m(b[(x + e + b.length) % b.length].id), w = (e) => {
		S === null || pm(e.target) || (e.key === "ArrowLeft" && C(-1), e.key === "ArrowRight" && C(1));
	}, T = (e) => f(d.includes(e) ? d.filter((t) => t !== e) : [...d, e]), E = c.filter((e) => e.items.length > 0);
	return /* @__PURE__ */ (0, _m.jsx)(Hs, {
		open: e,
		onOpenChange: (e) => {
			e || n();
		},
		children: /* @__PURE__ */ (0, _m.jsxs)(Ks, { children: [/* @__PURE__ */ (0, _m.jsx)(Js, { className: "cortex-overview-backdrop" }), /* @__PURE__ */ (0, _m.jsxs)(Qs, {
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
				/* @__PURE__ */ (0, _m.jsxs)("header", {
					className: "cortex-overview__head",
					children: [
						S !== null && /* @__PURE__ */ (0, _m.jsx)("button", {
							type: "button",
							className: "cortex-overview__back",
							onClick: () => m(null),
							children: _
						}),
						/* @__PURE__ */ (0, _m.jsx)(nc, {
							className: "cortex-overview__title",
							"data-hidden": S !== null || void 0,
							children: r
						}),
						S === null && i !== void 0 && /* @__PURE__ */ (0, _m.jsx)("span", {
							className: "cortex-overview__subtitle",
							children: i
						}),
						/* @__PURE__ */ (0, _m.jsxs)("span", {
							className: "cortex-overview__tools",
							children: [S === null ? o : /* @__PURE__ */ (0, _m.jsxs)(_m.Fragment, { children: [
								/* @__PURE__ */ (0, _m.jsx)("button", {
									type: "button",
									className: "cortex-overview__step",
									"aria-label": "Previous",
									title: "Previous (left arrow)",
									onClick: () => C(-1),
									children: "‹"
								}),
								/* @__PURE__ */ (0, _m.jsxs)("span", {
									className: "cortex-overview__position",
									children: [
										x + 1,
										" / ",
										b.length
									]
								}),
								/* @__PURE__ */ (0, _m.jsx)("button", {
									type: "button",
									className: "cortex-overview__step",
									"aria-label": "Next",
									title: "Next (right arrow)",
									onClick: () => C(1),
									children: "›"
								})
							] }), /* @__PURE__ */ (0, _m.jsx)(ac, {
								className: "cortex-overview__close",
								"aria-label": "Close",
								title: S === null ? "Close (Esc)" : "Close (Esc goes back)",
								children: "×"
							})]
						})
					]
				}),
				/* @__PURE__ */ (0, _m.jsx)("div", {
					className: "cortex-overview__body",
					children: S === null ? /* @__PURE__ */ (0, _m.jsxs)(_m.Fragment, { children: [
						s,
						s === void 0 && E.length === 0 && /* @__PURE__ */ (0, _m.jsx)("p", {
							className: "cortex-overview__empty",
							children: l
						}),
						E.map((e) => /* @__PURE__ */ (0, _m.jsxs)("section", {
							className: "cortex-overview__group",
							"aria-label": e.label,
							children: [/* @__PURE__ */ (0, _m.jsxs)("div", {
								className: "cortex-overview__group-head",
								children: [
									e.swatch !== void 0 && /* @__PURE__ */ (0, _m.jsx)("span", {
										className: "cortex-overview__swatch",
										style: { "--swatch": e.swatch }
									}),
									/* @__PURE__ */ (0, _m.jsx)("span", {
										className: "cortex-overview__group-name",
										children: e.label
									}),
									/* @__PURE__ */ (0, _m.jsx)("span", { className: "cortex-overview__rule" }),
									e.summary !== void 0 && /* @__PURE__ */ (0, _m.jsx)("span", { children: e.summary })
								]
							}), /* @__PURE__ */ (0, _m.jsx)("div", {
								className: "cortex-overview__grid",
								children: e.items.map((e) => u(e, d.includes(e.id), () => T(e.id), () => m(e.id)))
							})]
						}, e.id))
					] }) : h(S)
				}),
				/* @__PURE__ */ (0, _m.jsx)("footer", {
					className: "cortex-overview__foot",
					children: v
				})
			]
		})] })
	});
}
function hm({ label: e, tone: t = "plain", note: n, children: r }) {
	return /* @__PURE__ */ (0, _m.jsxs)("div", {
		className: "cortex-fact",
		"data-tone": t,
		children: [
			/* @__PURE__ */ (0, _m.jsx)("span", {
				className: "cortex-fact__label",
				children: e
			}),
			/* @__PURE__ */ (0, _m.jsx)("span", {
				className: "cortex-fact__value",
				children: r
			}),
			n !== void 0 && /* @__PURE__ */ (0, _m.jsx)("span", {
				className: "cortex-fact__note",
				children: n
			})
		]
	});
}
var gm, _m, vm, ym, bm, xm, Sm, Cm = o((() => {
	gm = /* @__PURE__ */ u(m()), sm(), dm(), fm(), _m = A(), vm = "input, textarea, select, [contenteditable=\"true\"], [role=\"radiogroup\"], [role=\"listbox\"], [role=\"combobox\"]", ym = [], bm = [], xm = () => {}, Sm = () => null;
})), wm = o((() => {}));
// ../../../foundation/frontend/src/core/loading/Loader.tsx
function Tm({ variant: e = "spinner", label: t = "Loading" }) {
	let n = e === "skeleton" ? Dm.map((e) => /* @__PURE__ */ (0, Em.jsx)("span", { className: "loader__bar" }, e)) : /* @__PURE__ */ (0, Em.jsxs)(Em.Fragment, { children: [/* @__PURE__ */ (0, Em.jsx)("span", {
		className: "loader__spinner",
		"aria-hidden": "true"
	}), /* @__PURE__ */ (0, Em.jsx)("span", { children: t })] });
	return e === "button" ? /* @__PURE__ */ (0, Em.jsx)("span", {
		className: "loader loader--button",
		role: "status",
		children: n
	}) : /* @__PURE__ */ (0, Em.jsx)("div", {
		className: `loader loader--${e}`,
		role: "status",
		"aria-label": e === "skeleton" ? t : void 0,
		children: n
	});
}
var Em, Dm, Om = o((() => {
	wm(), Em = A(), Dm = [
		"heading",
		"body",
		"detail"
	];
})), km = o((() => {}));
// ../../../foundation/frontend/src/core/components/Button.tsx
function U({ variant: e = "primary", size: t = "medium", compact: n = !1, iconOnly: r = !1, pending: i = !1, pulse: a = !1, disabled: o, children: s, className: c = "", ...l }) {
	return /* @__PURE__ */ (0, Am.jsx)("button", {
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
		children: /* @__PURE__ */ (0, Am.jsx)("span", {
			className: "cortex-button__face",
			children: i ? /* @__PURE__ */ (0, Am.jsx)(Tm, {
				variant: "button",
				label: r ? "" : typeof s == "string" ? s : "Working"
			}) : s
		})
	});
}
var Am, jm = o((() => {
	Om(), km(), Am = A();
})), Mm = o((() => {}));
// ../../../foundation/frontend/src/core/components/ErrorNotice.tsx
function Nm({ title: e, detail: t }) {
	return /* @__PURE__ */ (0, Pm.jsxs)("div", {
		className: "error-notice",
		role: "alert",
		children: [/* @__PURE__ */ (0, Pm.jsx)("p", {
			className: "error-notice__title",
			children: e
		}), t !== void 0 && /* @__PURE__ */ (0, Pm.jsx)("p", {
			className: "error-notice__detail",
			children: t
		})]
	});
}
var Pm, Fm = o((() => {
	Mm(), Pm = A();
})), Im, Lm, Rm, zm = o((() => {
	Im = /* @__PURE__ */ u(m()), Fm(), Lm = A(), Rm = class extends Im.Component {
		state = { error: null };
		static getDerivedStateFromError(e) {
			return { error: e };
		}
		render() {
			return this.state.error === null ? this.props.children : /* @__PURE__ */ (0, Lm.jsx)(Nm, {
				title: this.props.title,
				detail: this.state.error.message
			});
		}
	};
})), Bm, Vm, Hm = o((() => {
	Bm = (e) => e.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase(), Vm = (...e) => e.filter((e, t, n) => !!e && e.trim() !== "" && n.indexOf(e) === t).join(" ").trim();
})), Um, Wm = o((() => {
	Um = {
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
})), Gm, Km, qm = o((() => {
	Gm = /* @__PURE__ */ u(m()), Wm(), Hm(), Km = (0, Gm.forwardRef)(({ color: e = "currentColor", size: t = 24, strokeWidth: n = 2, absoluteStrokeWidth: r, className: i = "", children: a, iconNode: o, ...s }, c) => (0, Gm.createElement)("svg", {
		ref: c,
		...Um,
		width: t,
		height: t,
		stroke: e,
		strokeWidth: r ? Number(n) * 24 / Number(t) : n,
		className: Vm("lucide", i),
		...s
	}, [...o.map(([e, t]) => (0, Gm.createElement)(e, t)), ...Array.isArray(a) ? a : [a]]));
})), Jm, Ym, Xm = o((() => {
	Jm = /* @__PURE__ */ u(m()), Hm(), qm(), Ym = (e, t) => {
		let n = (0, Jm.forwardRef)(({ className: n, ...r }, i) => (0, Jm.createElement)(Km, {
			ref: i,
			iconNode: t,
			className: Vm(`lucide-${Bm(e)}`, n),
			...r
		}));
		return n.displayName = `${e}`, n;
	};
})), Zm, Qm = o((() => {
	Xm(), Zm = Ym("Check", [["path", {
		d: "M20 6 9 17l-5-5",
		key: "1gmf2c"
	}]]);
})), $m, eh = o((() => {
	Xm(), $m = Ym("ChevronDown", [["path", {
		d: "m6 9 6 6 6-6",
		key: "qrunsl"
	}]]);
})), th, nh = o((() => {
	Xm(), th = Ym("MonitorOff", [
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
})), rh, ih = o((() => {
	Xm(), rh = Ym("SquareTerminal", [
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
})), ah, oh = o((() => {
	Xm(), ah = Ym("Wrench", [["path", {
		d: "M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z",
		key: "cbrjhi"
	}]]);
})), sh, ch = o((() => {
	Xm(), sh = Ym("X", [["path", {
		d: "M18 6 6 18",
		key: "1bl5f8"
	}], ["path", {
		d: "m6 6 12 12",
		key: "d8bk6v"
	}]]);
})), lh = o((() => {
	Xm(), Qm(), eh(), nh(), ih(), oh(), ch(), qm();
})), uh = o((() => {}));
// ../../../foundation/frontend/src/core/components/FormControls.tsx
function dh({ pending: e = !1, compact: t = !1, className: n = "", ...r }) {
	return /* @__PURE__ */ (0, gh.jsx)("input", {
		...r,
		"data-slot": "input",
		"data-compact": t || void 0,
		disabled: e || r.disabled,
		"aria-busy": e || r["aria-busy"],
		readOnly: r.readOnly,
		className: `cortex-input ${n}`
	});
}
function fh({ toolbar: e, inline: t = !1, pending: n = !1, compact: r = !1, className: i = "", ...a }) {
	let o = t ? "span" : "div";
	return /* @__PURE__ */ (0, gh.jsxs)(o, {
		className: "cortex-composer",
		"data-disabled": a.disabled || void 0,
		"data-compact": r || void 0,
		"data-invalid": a["aria-invalid"] || void 0,
		"aria-busy": n || void 0,
		children: [/* @__PURE__ */ (0, gh.jsx)("textarea", {
			...a,
			"data-slot": "textarea",
			"aria-busy": n || a["aria-busy"],
			readOnly: n || a.readOnly,
			className: `cortex-textarea ${i}`
		}), e && /* @__PURE__ */ (0, gh.jsx)(o, {
			className: "cortex-composer__toolbar",
			children: e
		})]
	});
}
function ph({ label: e, options: t, placeholder: n = "Select", pending: r = !1, compact: i = !1, id: a, "aria-invalid": o, "aria-describedby": s, ...c }) {
	return /* @__PURE__ */ (0, gh.jsxs)(Gf, {
		...c,
		disabled: c.disabled || r,
		children: [/* @__PURE__ */ (0, gh.jsxs)(qf, {
			id: a,
			className: "cortex-select",
			"aria-label": e,
			"aria-invalid": o,
			"aria-describedby": s,
			"aria-busy": r || void 0,
			"data-compact": i || void 0,
			children: [/* @__PURE__ */ (0, gh.jsx)(Yf, { placeholder: n }), /* @__PURE__ */ (0, gh.jsx)(Xf, { children: /* @__PURE__ */ (0, gh.jsx)($m, { "aria-hidden": "true" }) })]
		}), /* @__PURE__ */ (0, gh.jsx)(V, { children: /* @__PURE__ */ (0, gh.jsx)(ep, {
			className: "cortex-select__menu",
			position: "popper",
			sideOffset: 4,
			children: /* @__PURE__ */ (0, gh.jsx)(fp, { children: t.map((e) => /* @__PURE__ */ (0, gh.jsxs)(vp, {
				value: e.value,
				disabled: e.disabled,
				className: "cortex-select__item",
				children: [/* @__PURE__ */ (0, gh.jsx)(bp, { children: e.label }), /* @__PURE__ */ (0, gh.jsx)(Sp, { children: /* @__PURE__ */ (0, gh.jsx)(Zm, { "aria-hidden": "true" }) })]
			}, e.value)) })
		}) })]
	});
}
function mh({ label: e, options: t, segmented: n = !1, className: r = "", ...i }) {
	let a = (0, hh.useId)();
	return /* @__PURE__ */ (0, gh.jsx)(pf, {
		...i,
		"aria-label": e,
		"data-segmented": n || void 0,
		className: `cortex-radio-group ${r}`,
		children: t.map((e) => /* @__PURE__ */ (0, gh.jsxs)("label", {
			className: "cortex-choice",
			htmlFor: a + e.value,
			children: [/* @__PURE__ */ (0, gh.jsx)(_f, {
				id: a + e.value,
				value: e.value,
				disabled: e.disabled,
				className: "cortex-radio",
				children: /* @__PURE__ */ (0, gh.jsx)(yf, { className: "cortex-radio__indicator" })
			}), /* @__PURE__ */ (0, gh.jsx)("span", { children: e.label })]
		}, e.value))
	});
}
var hh, gh, _h = o((() => {
	hh = /* @__PURE__ */ u(m()), sm(), lh(), uh(), gh = A();
}));
// ../../../foundation/frontend/src/core/layout/balancedColumns.ts
function vh(e, t) {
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
function yh(e) {
	let t = (0, bh.useRef)(null), n = (0, bh.useRef)(null), r = (0, bh.useRef)(null);
	return (0, bh.useLayoutEffect)(() => {
		let e = t.current, i = n.current, a = r.current;
		if (!e || !i || !a) return;
		let o = () => {
			let e = getComputedStyle(a).gridTemplateColumns.trim().split(/\s+/).length, t = vh(Array.from(i.children), e);
			i.style.setProperty("--balanced-columns", String(t)), i.dataset.wideEnabled = t >= 2 ? "true" : "false";
		}, s = new ResizeObserver(o);
		return s.observe(e), o(), () => s.disconnect();
	}, e), {
		frame: t,
		grid: n,
		probe: r
	};
}
var bh, xh = o((() => {
	bh = /* @__PURE__ */ u(m());
})), Sh = o((() => {}));
// ../../../foundation/frontend/src/core/layout/BalancedCardGrid.tsx
function Ch({ size: e = "normal", ...t }) {
	return /* @__PURE__ */ (0, Th.jsx)("div", {
		...t,
		"data-size": e
	});
}
function wh({ children: e, compact: t = !1 }) {
	let { frame: n, grid: r, probe: i } = yh([e]);
	return /* @__PURE__ */ (0, Th.jsxs)("div", {
		ref: n,
		className: "cortex-balanced-card-frame",
		"data-compact": t || void 0,
		children: [/* @__PURE__ */ (0, Th.jsx)("div", {
			ref: i,
			className: "cortex-balanced-card-probe",
			"aria-hidden": "true"
		}), /* @__PURE__ */ (0, Th.jsx)("div", {
			ref: r,
			className: "cortex-balanced-card-grid",
			children: e
		})]
	});
}
var Th, Eh = o((() => {
	xh(), Sh(), Th = A();
}));
// src/format/stateTone.ts
function Dh(e) {
	return e && Ph[e] || "quiet";
}
function Oh(e) {
	return e ? Fh[e] : void 0;
}
function kh(e) {
	return e && Ih[e] || "quiet";
}
function Ah(e) {
	return e && Lh[e] || "quiet";
}
function jh(e) {
	return e && Rh[e] || "agent";
}
function Mh(e) {
	return e && zh[e] || "quiet";
}
var Nh, Ph, Fh, Ih, Lh, Rh, zh, Bh = o((() => {
	Nh = "not reported", Ph = {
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
	}, Fh = {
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
	}, Ih = {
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
	}, Lh = {
		Kitty: "violet",
		Process: "frost"
	}, Rh = {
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
	}, zh = {
		ok: "ok",
		warning: "warning",
		critical: "critical",
		frost: "frost",
		sodium: "sodium",
		violet: "violet",
		quiet: "quiet"
	};
})), Vh, Hh, Uh, Wh, Gh, Kh, qh, Jh = o((() => {
	Vh = {
		name: "Divergent Cortex",
		context: "Foundation"
	}, Hh = { dir: "../foundation" }, Uh = "../../../", Wh = "myelindrite", Gh = {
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
	}, Kh = [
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
	], qh = {
		site: Vh,
		foundation: Hh,
		home: Uh,
		home_door: Wh,
		portal: Gh,
		pages: Kh
	};
})), Yh, Xh, Zh, Qh, $h, eg, tg, ng, rg, ig, ag, og, sg, cg, lg, ug, dg, fg, pg, mg, hg, gg, _g, vg, yg, bg, xg, Sg, Cg, wg, Tg, Eg, Dg, Og, kg, Ag, jg, Mg, Ng, Pg, Fg, Ig, Lg = o((() => {
	Yh = {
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
	}, Xh = {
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
	}, Zh = {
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
	}, Qh = {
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
	}, $h = {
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
	}, eg = {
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
	}, tg = {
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
	}, ng = {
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
	}, rg = {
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
	}, ig = {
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
	}, ag = {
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
	}, og = {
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
	}, sg = {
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
	}, cg = {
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
	}, lg = {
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
	}, ug = {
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
	}, dg = {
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
	}, fg = {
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
	}, pg = {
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
	}, mg = {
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
	}, hg = {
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
	}, gg = {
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
	}, _g = {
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
	}, vg = {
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
	}, yg = {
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
	}, bg = {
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
	}, xg = {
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
	}, Sg = {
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
	}, Cg = {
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
	}, wg = {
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
	}, Tg = {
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
	}, Eg = {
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
	}, Dg = {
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
	}, Og = {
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
	}, kg = {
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
	}, Ag = {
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
	}, jg = {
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
	}, Mg = {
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
	}, Ng = {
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
	}, Pg = {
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
	}, Fg = {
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
	}, Ig = {
		efficiency: Yh,
		fleet_detail_overview: Xh,
		fleet_detail_identity: Zh,
		fleet_detail_liveness: Qh,
		fleet_detail_work: $h,
		fleet_detail_version: eg,
		fleet_detail_tokens: tg,
		fleet_detail_tasks: ng,
		advisor_overview: rg,
		advisor_seats: ig,
		advisor_conversation: ag,
		advisor_attention: og,
		advisor_authority: sg,
		roadmap_overview: cg,
		roadmap_facts: lg,
		roadmap_milestones: ug,
		roadmap_blocking: dg,
		roadmap_next: fg,
		roadmap_decisions: pg,
		fleet_overview: mg,
		system_overview: hg,
		settings_overview: gg,
		perf_overview: _g,
		perf_card_resolved: vg,
		perf_card_output: yg,
		perf_card_no_task: bg,
		perf_card_agents: xg,
		perf_card_waiting: Sg,
		perf_leaderboard: Cg,
		perf_col_agent: wg,
		perf_col_output: Tg,
		perf_col_resolved: Eg,
		perf_col_first_pass: Dg,
		perf_col_held: Og,
		perf_col_no_task: kg,
		perf_col_rework: Ag,
		requests_overview: jg,
		requests_list: Mg,
		research_list: Ng,
		fleet_detail_thread: Pg,
		threads_overview: Fg
	};
})), Rg, zg, Bg, Vg, Hg, Ug, Wg, Gg, Kg, qg, Jg, Yg, Xg, Zg, Qg = o((() => {
	Rg = {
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
	}, zg = {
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
	}, Bg = {
		settings: [
			["auto", "automations"],
			["presence", "presence"],
			["pipeline", "task pipeline"],
			["wake", "seat wake"],
			["console", "operator console"],
			["sweep", "work sweep"]
		],
		requests: [["req", "requests · 4"], ["res", "research · 3"]]
	}, Vg = {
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
	}, Hg = [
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
	], Ug = [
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
	], Wg = [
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
	], Gg = [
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
	], Kg = [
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
	], qg = [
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
	], Jg = [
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
	], Yg = [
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
	], Xg = 412900, Zg = {
		meta: Rg,
		advisor: zg,
		tabs: Bg,
		defaults: Vg,
		roadmap_facts: Hg,
		system_facts: Ug,
		milestones: Wg,
		scoreboard: Gg,
		perf_cards: Kg,
		services: qg,
		requests: Jg,
		decisions: Yg,
		max_tokens: Xg
	};
})), $g, e_, t_, n_, r_ = o((() => {
	$g = {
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
	}, e_ = {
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
	}, t_ = {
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
	}, n_ = {
		efficiency: $g,
		tasks: e_,
		fleet: t_
	};
})), i_, a_ = o((() => {
	Lg(), Qg(), r_(), i_ = {
		help: Ig,
		popouts: Zg,
		strings: n_
	};
})), o_ = o((() => {}));
// ../../../foundation/frontend/src/core/components/ProviderName.tsx
function s_({ provider: e, children: t, size: n = 14, live: r = !0 }) {
	let i = kt(e), a = t ?? e;
	return i ? /* @__PURE__ */ (0, c_.jsxs)("span", {
		className: "cortex-provider-name",
		"data-provider": i,
		"data-live": r || void 0,
		style: { "--provider-ink": At(i) },
		children: [/* @__PURE__ */ (0, c_.jsx)(jt, {
			provider: i,
			size: n
		}), /* @__PURE__ */ (0, c_.jsx)("span", {
			className: "cortex-provider-name__text",
			children: a
		})]
	}) : /* @__PURE__ */ (0, c_.jsx)("span", {
		className: "cortex-provider-name",
		"data-provider": "none",
		children: a
	});
}
var c_, l_ = o((() => {
	zt(), o_(), c_ = A();
})), u_ = o((() => {})), d_ = o((() => {}));
// ../../../foundation/frontend/src/core/components/Surface.tsx
function f_({ title: e, provider: t, actions: n, footer: r, scroll: i = !1, accent: a, toolbar: o, bodyRef: s, valueState: c, children: l, className: u = "", style: d, ...f }) {
	let p = a ? {
		...d,
		"--card-accent": a
	} : d;
	return /* @__PURE__ */ (0, m_.jsxs)("section", {
		...f,
		"data-value-state": c,
		"data-scroll": i || void 0,
		"data-accent": a ? "" : void 0,
		style: p,
		className: `cortex-card ${u}`,
		children: [
			(e || n) && /* @__PURE__ */ (0, m_.jsxs)("div", {
				className: "cortex-card__head",
				children: [e && /* @__PURE__ */ (0, m_.jsx)("h2", {
					className: "cortex-card__title",
					children: t ? /* @__PURE__ */ (0, m_.jsx)(s_, {
						provider: t,
						children: e
					}) : e
				}), n && /* @__PURE__ */ (0, m_.jsx)("div", {
					className: "cortex-card__actions",
					children: n
				})]
			}),
			o && /* @__PURE__ */ (0, m_.jsx)("div", {
				className: "cortex-card__toolbar",
				children: o
			}),
			/* @__PURE__ */ (0, m_.jsx)("div", {
				ref: s,
				className: "cortex-card__body",
				children: l
			}),
			r && /* @__PURE__ */ (0, m_.jsx)("div", {
				className: "cortex-card__foot",
				children: r
			})
		]
	});
}
function p_({ className: e = "", ...t }) {
	return /* @__PURE__ */ (0, m_.jsx)("div", {
		...t,
		className: `cortex-well ${e}`
	});
}
var m_, h_ = o((() => {
	l_(), u_(), d_(), m_ = A();
}));
// src/data/messageViews.ts
function g_(e, t, n, r) {
	return `filter=${e}&order=${t}` + (n ? `&project_path=${n}` : "") + (r === null ? "" : `&topic=${r}`);
}
function __() {
	return st("thread", "messages", bt);
}
function v_() {
	let e = {}, t = __();
	t && (e[g_("all", "newest", null, null)] = t);
	for (let t of lt("thread", "messages")) t.project_path !== null && (e[g_("all", "newest", t.project_path, null)] = t.response);
	return e;
}
function y_(e) {
	return (e === void 0 ? __() : lt("thread", "messages").find((t) => t.project_path === e)?.response)?.copy_projection ?? null;
}
var b_ = o((() => {
	St();
}));
// ../../../foundation/frontend/src/core/components/InfoButton.tsx
function x_({ label: e, onClick: t }) {
	return /* @__PURE__ */ (0, S_.jsx)(U, {
		variant: "quiet",
		compact: !0,
		"aria-label": e,
		onClick: t,
		children: "?"
	});
}
var S_, C_ = o((() => {
	jm(), S_ = A();
})), w_, T_, E_, D_, O_, k_, A_, j_, M_, N_, P_, F_, I_, L_, R_, z_, B_, V_, H_, U_, W_, G_, K_, q_, J_, Y_, X_, Z_, Q_, $_, ev, tv, nv, rv, iv, av, ov, sv, cv, lv, uv, dv, fv, pv, mv, hv, gv, _v, vv, yv, bv, xv, Sv, Cv, wv, Tv, Ev, Dv, Ov, kv, Av, jv, Mv, Nv, Pv, Fv, Iv, Lv, Rv, zv, Bv, Vv, Hv, Uv, Wv, Gv, Kv, qv, Jv, Yv, Xv, Zv, Qv, $v, ey, ty, ny, ry, iy, ay, oy, sy, cy, ly, uy, dy, fy, py, my, hy, gy, _y, vy, yy, by, xy, Sy, Cy, wy, Ty, Ey, Dy, Oy, ky, Ay, jy, My, Ny, Py, Fy, Iy, Ly, Ry, zy, By, Vy, Hy, Uy, Wy, Gy, Ky, qy, Jy, Yy, Xy, Zy, Qy, $y, eb, tb, nb, rb, ib, ab, ob, sb, cb, lb, ub, db, fb, pb, mb, hb, gb, _b, vb, yb, bb, xb, Sb, Cb, wb, Tb, Eb, Db, Ob, kb, Ab, jb, Mb, Nb, Pb, Fb, Ib, Lb, Rb, zb, Bb = o((() => {
	w_ = "adapters failing", T_ = "adapters processing", E_ = "agent", D_ = "kind", O_ = "gauge at day end", k_ = "gain that day", A_ = "blocks", j_ = "bottleneck", M_ = "captured", N_ = "clock", P_ = "collectors failing", F_ = "command", I_ = "state", L_ = "commands orphaned", R_ = "commands pending", z_ = "compactions", B_ = "compute", V_ = "failures", H_ = "context switches", U_ = "context", W_ = "core", G_ = "threads", K_ = "decoder", q_ = "degraded", J_ = "free", Y_ = "reserved for root", X_ = "capacity", Z_ = "used", Q_ = "disk used", $_ = "took", ev = "duty", tv = "encoder", nv = "heartbeat", rv = "version", iv = "est tok/s", av = "VRAM", ov = "events", sv = "model", cv = "when", lv = "files", uv = "files", dv = "failed", fv = "folder", pv = "resets", mv = "5-hour", hv = "length", gv = "from", _v = "GPU MB", vv = "GPU temperature", yv = "implied_week_capacity_tokens", bv = "date", xv = "errors", Sv = "out-of-space errors, 90 days", Cv = "inodes used", wv = "interface", Tv = "interrupts", Ev = "last", Dv = "last", Ov = "last event", kv = "last event at", Av = "last failure", jv = "last", Mv = "model", Nv = "last tick", Pv = "latest", Fv = "latest", Iv = "link speed", Lv = "load 15m", Rv = "load 1m", zv = "load 5m", Bv = "date", Vv = "location", Hv = "max context", Uv = "available", Wv = "buffers", Gv = "memory bandwidth", Kv = "cached", qv = "memory clock", Jv = "memory controller", Yv = "memory", Xv = "total", Zv = "used", Qv = "memory", $v = "messages", ey = "metric", ty = "migrations", ny = "model", ry = "model", iy = "models resident", ay = "CPU MoE layers", oy = "CPU MoE max", sy = "when", cy = "output %", ly = "active", uy = "params", dy = "part", fy = "PCIe gen", py = "PCIe", my = "PCIe RX", hy = "PCIe TX", gy = "PCIe lanes", _y = "power limit", vy = "power", yy = "power", by = "preset", xy = "pressure 10s", Sy = "process", Cy = "running", wy = "project", Ty = "provider", Ey = "quant", Dy = "plan", Oy = "resets", ky = "primary", Ay = "resets", jy = "secondary", My = "read", Ny = "reason", Py = "records", Fy = "refreshed", Iy = "requested", Ly = "resets", Ry = "rows", zy = "RSS MB", By = "relative to top", Vy = "runtime", Hy = "state", Uy = "download", Wy = "download", Gy = "sampled", Ky = "sampled", qy = "group", Jy = "sensor", Yy = "state", Xy = "sessions", Zy = "resets", Qy = "7-day", $y = "severity", eb = "share of used", tb = "captured", nb = "size", rb = "SM clock", ib = "program", ab = "cost (as the stream reported it)", ob = "space", sb = "started", cb = "state", lb = "swap size", ub = "swap used", db = "swap", fb = "state", pb = "sweeps", mb = "temperature", hb = "shift", gb = "thread", _b = "throttle", vb = "days", yb = "tokens/min", bb = "tok/s", xb = "tool calls", Sb = "speed source", Cb = "tracked", wb = "trigger", Tb = "upload", Eb = "upload", Db = "events", Ob = "rows", kb = "utilization", Ab = "free", jb = "VRAM MB", Mb = "relative to top", Nb = "share", Pb = "total", Fb = "used", Ib = "VRAM used", Lb = "window", Rb = "write", zb = {
		adapters_failing: w_,
		adapters_processing: T_,
		agent_label: E_,
		alert_kind: D_,
		anthropic_week_percent_end: O_,
		anthropic_week_percent_gain: k_,
		blocks: A_,
		bottleneck: j_,
		captured_age_seconds: M_,
		clock_ghz: N_,
		collectors_failing: P_,
		command: F_,
		command_state: I_,
		commands_orphaned: L_,
		commands_pending: R_,
		compactions: z_,
		compute_percent: B_,
		consecutive_failures: V_,
		context_switches_per_s: H_,
		context_tokens: U_,
		core_index: W_,
		cpu_percent: "CPU",
		cpu_threads: G_,
		decoder_percent: K_,
		degraded: q_,
		disk_free_gb: J_,
		disk_reserved_gb: Y_,
		disk_total_gb: X_,
		disk_used_gb: Z_,
		disk_used_percent: Q_,
		duration_seconds: $_,
		duty_percent: ev,
		encoder_percent: tv,
		engine_heartbeat_age_seconds: nv,
		engine_version: rv,
		est_tokens_per_second: iv,
		est_vram_gb: av,
		events: ov,
		exact_model: sv,
		failed_at: cv,
		fan_label: "fan",
		fan_percent: "fan",
		files: lv,
		files_done: uv,
		files_failed: dv,
		folder: fv,
		five_hour_resets_at_local: pv,
		five_hour_used_percentage: mv,
		gap_ended_local: "to",
		gap_seconds: hv,
		gap_started_local: gv,
		gpu_mb: _v,
		gpu_model: "GPU",
		gpu_temp_c: vv,
		implied_week_capacity_tokens: yv,
		incident_date: bv,
		incidents: xv,
		incidents_90d: Sv,
		inodes_used_percent: Cv,
		interface_label: wv,
		interrupts_per_s: Tv,
		last_activity_at: Ev,
		last_activity_local: Dv,
		last_event: Ov,
		last_event_at: kv,
		last_failure_at: Av,
		last_local_date: jv,
		last_model: Mv,
		last_tick_at: Nv,
		latest_migration: Pv,
		latest_value: Fv,
		link_speed_mbps: Iv,
		load_15m: Lv,
		load_1m: Rv,
		load_5m: zv,
		local_date: Bv,
		location: Vv,
		max_context_tokens: Hv,
		mem_available_gb: Uv,
		mem_buffers_gb: Wv,
		mem_bw_percent: Gv,
		mem_cached_gb: Kv,
		mem_clock_mhz: qv,
		mem_ctrl_percent: Jv,
		mem_percent: Yv,
		mem_total_gb: Xv,
		mem_used_gb: Zv,
		mem_used_percent: Qv,
		messages: $v,
		metric: ey,
		migrations_applied: ty,
		model_loaded: ny,
		model_name: ry,
		models_loaded: iy,
		n_cpu_moe: ay,
		n_cpu_moe_max: oy,
		observed_at: sy,
		observed_on: "on",
		output_share_percent: cy,
		params_active_b: ly,
		params_total_b: uy,
		part: dy,
		pcie_gen: fy,
		pcie_percent: py,
		pcie_rx_kbps: my,
		pcie_tx_kbps: hy,
		pcie_width: gy,
		pid: "PID",
		power_limit_w: _y,
		power_percent: vy,
		power_w: yy,
		preset: by,
		pressure_10s_percent: xy,
		process_name: Sy,
		processes_running: Cy,
		project: wy,
		provider: Ty,
		quant: Ey,
		ram_gb: "RAM",
		rate_limit_plan_type: Dy,
		rate_limit_primary_resets_at_local: Oy,
		rate_limit_primary_used_percent: ky,
		rate_limit_secondary_resets_at_local: Ay,
		rate_limit_secondary_used_percent: jy,
		read_mb_s: My,
		reason: Ny,
		records: Py,
		refreshed_age_seconds: Fy,
		requested_at: Iy,
		resets_at_local: Ly,
		rows_inserted: Ry,
		rpm: "RPM",
		rss_mb: zy,
		rss_relative_percent: By,
		run_id: "run",
		runtime: Vy,
		runtime_state: Hy,
		rx_mbps: Uy,
		rx_percent: Wy,
		sample_age_seconds: Gy,
		sampled_age_seconds: Ky,
		sensor_group: qy,
		sensor_label: Jy,
		server_state: Yy,
		sessions: Xy,
		seven_day_resets_at_local: Zy,
		seven_day_used_percentage: Qy,
		severity: $y,
		share_percent: eb,
		since_capture_seconds: tb,
		size_gb: nb,
		sm_clock_mhz: rb,
		sm_util_percent: "SM",
		source: ib,
		source_cost_usd: ab,
		space_gb: ob,
		started_at: sb,
		store_state: cb,
		swap_total_gb: lb,
		swap_used_gb: ub,
		swap_used_percent: db,
		sweep_state: fb,
		sweeps: pb,
		temp_c: mb,
		text_only_median_shift_tokens: hb,
		thread_index: gb,
		throttle_reason: _b,
		token_days: vb,
		tokens_per_minute: yb,
		tokens_per_second: bb,
		tool_calls: xb,
		tps_source: Sb,
		tracked_tokens: Cb,
		trigger: wb,
		tx_mbps: Tb,
		tx_percent: Eb,
		usage_events: Db,
		usage_rows: Ob,
		util_percent: kb,
		verdict: "fit",
		vram_free_gb: Ab,
		vram_mb: jb,
		vram_relative_percent: Mb,
		vram_share_percent: Nb,
		vram_total_gb: Pb,
		vram_used_gb: Fb,
		vram_used_percent: Ib,
		window_minutes: Lb,
		write_mb_s: Rb
	};
}));
// ../../../foundation/frontend/src/core/data/fieldLabels.ts
function Vb(e) {
	return Ub[e] ?? e;
}
function Hb(e) {
	return Ub[e] !== void 0 && Ub[e] !== e;
}
var Ub, Wb = o((() => {
	Bb(), Ub = zb;
}));
// ../../../foundation/frontend/src/core/components/useModalLayer.ts
function Gb(e) {
	let t = (0, Kb.useRef)(null), n = (0, Kb.useRef)(e);
	return n.current = e, (0, Kb.useEffect)(() => {
		let e = new AbortController(), r = document.activeElement, i = t.current;
		return i?.focus({ preventScroll: !0 }), document.addEventListener("keydown", (e) => {
			if (e.key === "Escape" && n.current) {
				e.preventDefault(), n.current();
				return;
			}
			if (e.key !== "Tab" || !i) return;
			let t = Array.from(i.querySelectorAll(qb));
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
var Kb, qb, Jb = o((() => {
	Kb = /* @__PURE__ */ u(m()), qb = "button:not(:disabled), a[href], select:not(:disabled), input:not(:disabled), [tabindex]:not([tabindex=\"-1\"])";
})), Yb = o((() => {}));
// ../../../foundation/frontend/src/core/components/SourceDialog.tsx
function Xb(e) {
	return typeof e == "string" || typeof e == "number" || typeof e == "boolean";
}
function Zb(e) {
	return typeof e == "object" && !!e && !Array.isArray(e);
}
function Qb(e) {
	let t = [];
	for (let n of e) for (let e of Object.keys(n)) t.includes(e) || t.push(e);
	return t;
}
function $b({ value: e, label: t, notReported: n }) {
	if (e === null) return /* @__PURE__ */ (0, W.jsx)(j, {
		className: "cortex-source__missing",
		children: n
	});
	if (Xb(e)) return /* @__PURE__ */ (0, W.jsx)("code", {
		className: "cortex-source__value",
		children: String(e)
	});
	if (Array.isArray(e)) {
		let r = e;
		if (r.length === 0) return /* @__PURE__ */ (0, W.jsx)("code", {
			className: "cortex-source__value",
			children: "[]"
		});
		if (r.every(Xb)) return /* @__PURE__ */ (0, W.jsx)("ul", {
			className: "cortex-source__chips",
			"aria-label": t,
			children: r.map((e, t) => /* @__PURE__ */ (0, W.jsx)("li", {
				className: "cortex-source__chip",
				children: /* @__PURE__ */ (0, W.jsx)("code", { children: String(e) })
			}, `${t}-${String(e)}`))
		});
		if (r.every(Zb)) {
			let e = r, i = Qb(e);
			return /* @__PURE__ */ (0, W.jsx)("ol", {
				className: "cortex-source__rows",
				"aria-label": t,
				children: e.map((e, t) => /* @__PURE__ */ (0, W.jsx)("li", {
					className: "cortex-source__row",
					children: /* @__PURE__ */ (0, W.jsx)("dl", {
						className: "cortex-source__pairs",
						children: i.map((t) => /* @__PURE__ */ (0, W.jsxs)("div", {
							className: "cortex-source__pair",
							children: [/* @__PURE__ */ (0, W.jsx)("dt", { children: t }), /* @__PURE__ */ (0, W.jsx)("dd", { children: /* @__PURE__ */ (0, W.jsx)($b, {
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
			children: r.map((e, r) => /* @__PURE__ */ (0, W.jsx)("li", { children: /* @__PURE__ */ (0, W.jsx)($b, {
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
			children: [/* @__PURE__ */ (0, W.jsx)("dt", { children: e }), /* @__PURE__ */ (0, W.jsx)("dd", { children: /* @__PURE__ */ (0, W.jsx)($b, {
				value: t,
				label: e,
				notReported: n
			}) })]
		}, e))
	});
}
function ex({ text: e }) {
	let t = ix.exec(e);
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
function tx(e) {
	let { title: t, tag: n, shows: r, read: i, request: a, sqlView: o, fields: s, served: c, filters: l, formula: u, freshness: d, caveats: f, foot: p, notReported: m, onClose: h } = e, g = {
		...rx,
		...e.labels
	}, _ = Gb(h), v = (0, nx.useId)();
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
											children: [Hb(e.name) && /* @__PURE__ */ (0, W.jsx)("span", {
												className: "cortex-source__label-name",
												children: Vb(e.name)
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
											children: /* @__PURE__ */ (0, W.jsx)($b, {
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
								}), a ? /* @__PURE__ */ (0, W.jsx)(ex, { text: a }) : /* @__PURE__ */ (0, W.jsx)(j, {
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
var nx, W, rx, ix, ax = o((() => {
	nx = /* @__PURE__ */ u(m()), Wt(), Wb(), jm(), Jb(), Yb(), W = A(), rx = {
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
	}, ix = /^([A-Z]{3,7}) (\S.*)$/;
}));
// src/help/CardHelp.tsx
function ox(e) {
	return hx[e] ?? null;
}
function sx(e) {
	return e.tone ? e.tone : e.status === "captured post_api" ? "frost" : e.status === "wrong semantics" ? "critical" : "warning";
}
function cx(e, t) {
	return e.replaceAll("{run}", (t ? ct(t) : null) ?? "not reported");
}
function lx(e) {
	let t = (0, fx.useRef)(e);
	t.current = e, (0, fx.useEffect)(() => {
		let e = new AbortController();
		return window.addEventListener("keydown", (e) => {
			e.key === "Escape" && (e.preventDefault(), e.stopImmediatePropagation(), t.current());
		}, {
			capture: !0,
			signal: e.signal
		}), () => e.abort();
	}, []);
}
function ux({ entry: e, served: t, onClose: n }) {
	lx(n);
	let r = t != null, i = e.fields.map((e) => ({
		name: e.name,
		meaning: e.meaning,
		value: r && Object.prototype.hasOwnProperty.call(t, e.name) ? t[e.name] ?? null : void 0
	}));
	return /* @__PURE__ */ (0, mx.jsx)(tx, {
		title: e.title,
		tag: {
			label: e.status,
			tone: sx(e)
		},
		shows: e.shows,
		read: e.read,
		request: e.route,
		sqlView: e.sql_view,
		fields: i,
		served: r,
		filters: cx(e.filters, e.capture),
		formula: e.formula,
		freshness: cx(e.freshness, e.capture),
		caveats: e.caveats,
		foot: e.foot,
		notReported: "not reported",
		onClose: n
	});
}
function dx({ entryKey: e, served: t }) {
	let [n, r] = (0, fx.useState)(null), i = ox(e);
	return i ? /* @__PURE__ */ (0, mx.jsxs)(mx.Fragment, { children: [/* @__PURE__ */ (0, mx.jsx)(x_, {
		label: `Help: ${i.title}`,
		onClick: () => r(document.querySelector(".cortex-overview") ?? document.body)
	}), n && (0, px.createPortal)(/* @__PURE__ */ (0, mx.jsx)(ux, {
		entry: i,
		served: t,
		onClose: () => r(null)
	}), n)] }) : null;
}
var fx, px, mx, hx, gx = o((() => {
	fx = /* @__PURE__ */ u(m(), 1), px = /* @__PURE__ */ u(g(), 1), Lg(), St(), C_(), ax(), mx = A(), hx = Ig;
})), _x = o((() => {}));
// ../../../foundation/frontend/src/core/components/ContentState.tsx
function vx({ status: e, detail: t, onRetry: n }) {
	return /* @__PURE__ */ (0, yx.jsxs)("div", {
		className: "cortex-content-state",
		"data-state": e,
		children: [e === "loading" ? /* @__PURE__ */ (0, yx.jsx)(Tm, { label: "Loading content" }) : e === "error" ? /* @__PURE__ */ (0, yx.jsx)(Nm, {
			title: "Request failed",
			detail: t
		}) : /* @__PURE__ */ (0, yx.jsxs)("p", {
			role: "status",
			"aria-live": "polite",
			children: [e === "empty" ? "No observations for this selection." : e === "unavailable" ? "Data unavailable." : e === "stale" ? "Showing stale observations; refresh failed." : "Observation state unknown.", t && /* @__PURE__ */ (0, yx.jsxs)("span", { children: [" ", t] })]
		}), n && e !== "loading" && /* @__PURE__ */ (0, yx.jsx)(U, {
			compact: !0,
			variant: "quiet",
			onClick: n,
			children: "Retry"
		})]
	});
}
var yx, bx = o((() => {
	Om(), Fm(), jm(), _x(), yx = A();
}));
// ../../../foundation/frontend/src/core/components/DataSurfaces.tsx
function xx({ children: e, tone: t = "quiet", title: n }) {
	return /* @__PURE__ */ (0, Cx.jsx)(j, {
		tone: t,
		title: n,
		children: e
	});
}
function Sx({ children: e, tone: t = "quiet" }) {
	return /* @__PURE__ */ (0, Cx.jsx)(j, {
		tone: t,
		children: e
	});
}
var Cx, wx = o((() => {
	Om(), Wt(), Bt(), Cx = A();
})), Tx = o((() => {}));
// ../../../foundation/frontend/src/core/components/MessageRow.tsx
function Ex({ select: e, header: t, headerActions: n, headerEnd: r, meta: i, title: a, body: o, clampLines: s = 2, expanded: c, collapsed: l = "clamp", tone: u = "plain", receded: d = !1, sent: f = !1, staged: p = !1, actions: m, children: h, replaceBody: g = !1 }) {
	let _ = !c && l === "title", v = a != null && a !== "";
	return /* @__PURE__ */ (0, kx.jsxs)("article", {
		className: "cortex-message",
		"data-tone": u,
		"data-staged": p || void 0,
		"data-receded": d ? f ? "sent" : "read" : void 0,
		"data-folded": _ || void 0,
		children: [/* @__PURE__ */ (0, kx.jsx)("div", {
			className: "cortex-message__select",
			children: e
		}), /* @__PURE__ */ (0, kx.jsxs)("div", {
			className: "cortex-message__main",
			children: [
				/* @__PURE__ */ (0, kx.jsxs)("div", {
					className: "cortex-message__header",
					children: [
						t,
						n && /* @__PURE__ */ (0, kx.jsx)("span", {
							className: "cortex-message__header-actions",
							children: n
						}),
						r && /* @__PURE__ */ (0, kx.jsx)("span", {
							className: "cortex-message__header-end",
							children: r
						})
					]
				}),
				i && !_ && /* @__PURE__ */ (0, kx.jsx)("div", {
					className: "cortex-message__meta",
					children: i
				}),
				v && /* @__PURE__ */ (0, kx.jsx)("div", {
					className: "cortex-message__title",
					"data-clamped": _ || void 0,
					children: a
				}),
				!g && o !== void 0 && o !== "" && !(_ && v) && /* @__PURE__ */ (0, kx.jsx)("p", {
					className: "cortex-message__body",
					"data-clamped": !c || void 0,
					style: { "--message-clamp": _ ? 1 : s },
					children: o
				}),
				h,
				m && /* @__PURE__ */ (0, kx.jsx)("div", {
					className: "cortex-message__actions",
					children: m
				})
			]
		})]
	});
}
function Dx({ value: e, onChange: t, reason: n, onReason: r, onSave: i, onCancel: a, saveLabel: o = "Save revision", label: s = "Revise message" }) {
	return /* @__PURE__ */ (0, kx.jsxs)("div", {
		className: "cortex-inline-form",
		children: [/* @__PURE__ */ (0, kx.jsx)(fh, {
			compact: !0,
			rows: 4,
			"aria-label": s,
			value: e,
			onChange: (e) => t(e.target.value)
		}), /* @__PURE__ */ (0, kx.jsxs)("div", {
			className: "cortex-inline-form__row",
			children: [
				/* @__PURE__ */ (0, kx.jsx)(dh, {
					compact: !0,
					"aria-label": "Reason for revision",
					placeholder: "Reason (optional)",
					value: n,
					onChange: (e) => r(e.target.value)
				}),
				/* @__PURE__ */ (0, kx.jsx)(U, {
					size: "small",
					disabled: e.trim() === "",
					onClick: i,
					children: o
				}),
				/* @__PURE__ */ (0, kx.jsx)(U, {
					variant: "quiet",
					size: "small",
					onClick: a,
					children: "cancel"
				})
			]
		})]
	});
}
function Ox({ question: e, reason: t, onReason: n, reasonRequired: r, confirmLabel: i, onConfirm: a, onCancel: o, tone: s }) {
	return /* @__PURE__ */ (0, kx.jsxs)("div", {
		className: "cortex-inline-form__row",
		role: "group",
		"aria-label": e,
		"data-tone": s,
		children: [
			/* @__PURE__ */ (0, kx.jsx)("span", {
				className: "cortex-inline-form__question",
				children: e
			}),
			/* @__PURE__ */ (0, kx.jsx)(dh, {
				compact: !0,
				"aria-label": "Reason",
				"aria-required": r,
				placeholder: r ? "Reason (required)" : "Reason (optional)",
				value: t,
				onChange: (e) => n(e.target.value)
			}),
			/* @__PURE__ */ (0, kx.jsx)(U, {
				size: "small",
				variant: s === "critical" ? "destructive" : "consequential",
				disabled: r && t.trim() === "",
				onClick: a,
				children: i
			}),
			/* @__PURE__ */ (0, kx.jsx)(U, {
				variant: "quiet",
				size: "small",
				onClick: o,
				children: "cancel"
			})
		]
	});
}
var kx, Ax = o((() => {
	jm(), _h(), Tx(), kx = A();
})), jx = o((() => {}));
// ../../../foundation/frontend/src/core/layout/Workspace.tsx
function Mx({ children: e }) {
	return /* @__PURE__ */ (0, Nx.jsx)("div", {
		className: "cortex-control-row",
		children: e
	});
}
var Nx, Px = o((() => {
	jx(), Nx = A();
}));
// ../../../foundation/frontend/src/core/components/ProjectMark.tsx
function Fx(e) {
	let t = e?.toLowerCase().replace(/[\s_]+/g, "-") ?? "";
	return Rx.test(t) ? `var(--cortex-project-${t}, var(--cortex-project-fallback))` : "var(--cortex-project-fallback)";
}
function Ix({ project: e }) {
	return /* @__PURE__ */ (0, Lx.jsx)("span", {
		className: "cortex-overview__swatch",
		"aria-hidden": "true",
		style: { "--swatch": Fx(e) }
	});
}
var Lx, Rx, zx = o((() => {
	Lx = A(), Rx = /^[a-z0-9-]+$/;
}));
// src/threads/ThreadMessages.tsx
function Bx({ view: e, staged: t, sent: n = /* @__PURE__ */ new Set(), read: r = /* @__PURE__ */ new Set(), onStage: i, onRespond: a }) {
	let [o, s] = (0, Vx.useState)(() => /* @__PURE__ */ new Set()), [c, l] = (0, Vx.useState)({}), [u, d] = (0, Vx.useState)({}), [f, p] = (0, Vx.useState)(() => /* @__PURE__ */ new Set()), [m, h] = (0, Vx.useState)(null), [g, _] = (0, Vx.useState)(null), [v, y] = (0, Vx.useState)(null), [b, x] = (0, Vx.useState)(""), [S, C] = (0, Vx.useState)(""), [w, T] = (0, Vx.useState)(""), E = (e) => JSON.stringify([e.project_path, e.topic]);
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
		e === void 0 && /* @__PURE__ */ (0, G.jsx)(vx, {
			status: "unavailable",
			detail: "No messages response is supplied for this selection."
		}),
		e !== void 0 && /* @__PURE__ */ (0, G.jsxs)(xx, {
			tone: "quiet",
			children: [e.available == null ? `${e.returned} messages shown, the total is not reported` : `${e.returned} of ${e.available} messages shown`, e.complete ? "" : " · sample"]
		}),
		e !== void 0 && ne.length === 0 && /* @__PURE__ */ (0, G.jsx)(vx, {
			status: "empty",
			detail: `The messages response for this selection returned no messages${e.complete ? "" : ", and does not verify that there are none"}.`
		}),
		ne.map((e) => {
			let s = o.has(e.message_id), f = [
				e.edited_at == null ? null : "revised",
				e.unread_agent_count ? `unread by ${e.unread_agent_count} ${e.unread_agent_count === 1 ? "agent" : "agents"}` : null,
				e.advisor_sent_at == null ? null : `sent ${e.advisor_sent_at}`
			].filter(Boolean).join(" · "), ne = u[E(e)] ?? e.topic ?? void 0, re = c[e.message_id] ?? e.body ?? "";
			return /* @__PURE__ */ (0, G.jsxs)(Ex, {
				expanded: s,
				collapsed: "title",
				staged: t.has(e.message_id),
				sent: n.has(e.message_id),
				replaceBody: m === e.message_id,
				select: /* @__PURE__ */ (0, G.jsx)(lm, {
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
							style: { "--chip-swatch": Fx(e.project_name) }
						}), /* @__PURE__ */ (0, G.jsx)("span", {
							style: { color: Fx(e.project_name) },
							children: e.project_name
						})]
					}),
					e.sender_display_name != null && /* @__PURE__ */ (0, G.jsx)("span", {
						className: "cortex-chip-bar__chip",
						children: /* @__PURE__ */ (0, G.jsx)(s_, {
							provider: e.sender_model_provider,
							children: e.sender_display_name
						})
					}),
					e.kind != null && /* @__PURE__ */ (0, G.jsx)(xx, {
						tone: Hx[e.kind] ?? "quiet",
						children: e.kind
					}),
					!!e.response_requested && /* @__PURE__ */ (0, G.jsx)(xx, {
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
				headerEnd: /* @__PURE__ */ (0, G.jsxs)(G.Fragment, { children: [e.operator_unread && !r.has(e.message_id) && /* @__PURE__ */ (0, G.jsx)(xx, {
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
					m === e.message_id && /* @__PURE__ */ (0, G.jsx)(Dx, {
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
					g === e.message_id && /* @__PURE__ */ (0, G.jsxs)(Mx, { children: [
						/* @__PURE__ */ (0, G.jsx)(dh, {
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
					v === e.message_id && /* @__PURE__ */ (0, G.jsx)(Ox, {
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
var Vx, G, Hx, Ux = o((() => {
	Vx = /* @__PURE__ */ u(m(), 1), jm(), bx(), wx(), _h(), Ax(), dm(), Px(), zx(), l_(), G = A(), Hx = {
		proposal: "frost",
		decision: "ok",
		critique: "warning",
		steering: "violet",
		question: "quiet"
	};
}));
// src/threads/SynapseThreads.tsx
function Wx({ views: e, project_path: t = null, topic: n = null, filter: r, order: i, staged: a, sent: o, read: s, onStage: c, onRespond: l }) {
	let u = e[g_(r, i, t, n)];
	return /* @__PURE__ */ (0, Gx.jsx)(Bx, {
		view: u,
		staged: a,
		sent: o,
		read: s,
		onStage: c,
		onRespond: l
	});
}
var Gx, Kx = o((() => {
	b_(), Ux(), Gx = A();
}));
// src/threads/ThreadControls.tsx
function qx({ filter: e, order: t, onFilter: n, onOrder: r }) {
	return /* @__PURE__ */ (0, Jx.jsxs)(Jx.Fragment, { children: [/* @__PURE__ */ (0, Jx.jsx)("div", {
		title: Zx,
		children: /* @__PURE__ */ (0, Jx.jsx)(mh, {
			segmented: !0,
			label: "Thread filter",
			options: Yx,
			value: e,
			onValueChange: (e) => {
				(e === "all" || e === "mine" || e === "response" || e === "decisions") && n(e);
			}
		})
	}), /* @__PURE__ */ (0, Jx.jsx)(mh, {
		segmented: !0,
		label: "Message order",
		options: Xx,
		value: t,
		onValueChange: (e) => r(e === "oldest" ? "oldest" : "newest")
	})] });
}
var Jx, Yx, Xx, Zx, Qx = o((() => {
	_h(), Jx = A(), Yx = [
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
	], Xx = [{
		value: "newest",
		label: "newest first"
	}, {
		value: "oldest",
		label: "oldest first"
	}], Zx = "'to you' is unavailable: the messages response serves no recipient field.";
}));
// ../../../foundation/frontend/src/core/runtime/copyText.ts
async function $x(e) {
	try {
		if (navigator.clipboard?.writeText) return fe("Writing to clipboard", "info"), await navigator.clipboard.writeText(e), fe("Clipboard write succeeded", "success"), !0;
	} catch (e) {
		fe(`Clipboard write failed, trying fallback: ${String(e)}`, "warning");
	}
	let t;
	try {
		let n = document.activeElement instanceof Element ? document.activeElement.closest("[role=\"dialog\"]") : null;
		if (t = document.createElement("textarea"), t.value = e, t.style.cssText = "position:fixed;opacity:0;pointer-events:none;", (n ?? document.body).appendChild(t), t.focus(), t.select(), t.setSelectionRange(0, e.length), fe("Writing to clipboard with fallback", "info"), document.activeElement !== t) return fe("Clipboard fallback could not take focus", "warning"), !1;
		if (document.execCommand("copy") && document.activeElement === t) return fe("Clipboard fallback succeeded", "success"), !0;
		fe("Clipboard fallback returned failure", "warning");
	} catch (e) {
		fe(`Clipboard fallback failed: ${String(e)}`, "warning");
	} finally {
		t?.remove();
	}
	return !1;
}
var eS = o((() => {
	Fe();
}));
// src/threads/ThreadHandoffBar.tsx
function tS({ messages: e, staged: t, sent: n, unsent: r, unread: i, counts: a, clearStaged: o, onCopied: s, onRead: c, onResetSent: l }) {
	let [u, d] = (0, nS.useState)(10), [f, p] = (0, nS.useState)(!1), [m, h] = (0, nS.useState)(""), [g, _] = (0, nS.useState)(""), v = (0, nS.useRef)(null);
	(0, nS.useEffect)(() => {
		let e = new AbortController();
		return v.current = e, () => {
			e.abort(), v.current = null;
		};
	}, []);
	let y = (0, nS.useMemo)(() => new Map(e.map((e) => [e.message_id, e])), [e]), b = (e) => [...e].flatMap((e) => y.get(e) ?? []);
	async function x(e, t) {
		if (!e.length) return;
		let n = "Source: Synapse shared thread\n\n" + e.map((e) => `#${e.message_id} [${e.created_at ?? ""}] ${e.sender_id ?? ""} ${e.kind ?? ""}${e.topic ? ` [${e.topic}]` : ""}\nProject: ${e.project_name ?? ""} (${e.project_path})\n${e.body ?? ""}`).join("\n\n"), r = v.current?.signal;
		if (!r || r.aborted) return;
		h(n);
		let i = await $x(n);
		r.aborted || (i ? (s(e.map((e) => e.message_id)), _(`${t}: copied and marked sent. Read state unchanged. ${iS}`)) : _("Clipboard unavailable. Select and copy the text below; sent state has not changed."));
	}
	return /* @__PURE__ */ (0, rS.jsxs)(rS.Fragment, { children: [/* @__PURE__ */ (0, rS.jsxs)(p_, {
		className: "cortex-handoff",
		"aria-label": "Hand-off to advisor",
		children: [/* @__PURE__ */ (0, rS.jsxs)("div", {
			className: "cortex-handoff__actions",
			children: [
				/* @__PURE__ */ (0, rS.jsxs)(U, {
					variant: "quiet",
					size: "small",
					disabled: !r.size,
					onClick: () => void x(b(r), "Copy unsent"),
					children: ["Copy unsent · ", a.unsent ?? "not reported"]
				}),
				/* @__PURE__ */ (0, rS.jsxs)(U, {
					variant: "quiet",
					size: "small",
					disabled: !t.size,
					onClick: () => void x(b(t), "Copy selected"),
					children: ["Copy selected · ", t.size]
				}),
				/* @__PURE__ */ (0, rS.jsxs)("span", {
					role: "group",
					"aria-label": "Copy the last messages in served order",
					className: "cortex-handoff__actions",
					children: [
						/* @__PURE__ */ (0, rS.jsx)(U, {
							variant: "quiet",
							size: "small",
							disabled: u <= 5,
							"aria-label": "Five fewer",
							onClick: () => d((e) => e - 5),
							children: "−"
						}),
						/* @__PURE__ */ (0, rS.jsxs)(U, {
							variant: "secondary",
							size: "small",
							disabled: !e.length,
							onClick: () => void x(e.slice(0, u), `Copy last ${u}`),
							children: ["Copy last ", u]
						}),
						/* @__PURE__ */ (0, rS.jsx)(U, {
							variant: "quiet",
							size: "small",
							disabled: u >= 50,
							"aria-label": "Five more",
							onClick: () => d((e) => e + 5),
							children: "+"
						})
					]
				}),
				/* @__PURE__ */ (0, rS.jsx)("span", { className: "cortex-handoff__spacer" }),
				/* @__PURE__ */ (0, rS.jsxs)(U, {
					variant: "quiet",
					size: "small",
					disabled: !i.size,
					onClick: () => {
						c([...i]), _(`Marked read. ${iS}`);
					},
					children: ["mark read · ", a.unread ?? "not reported"]
				}),
				/* @__PURE__ */ (0, rS.jsxs)(U, {
					variant: "quiet",
					size: "small",
					disabled: !t.size,
					onClick: o,
					children: ["clear staged · ", t.size]
				}),
				/* @__PURE__ */ (0, rS.jsx)(U, {
					variant: "quiet",
					size: "small",
					disabled: !n.size,
					onClick: () => {
						f ? (l([...n]), p(!1), _(`Sent state reset. ${iS}`)) : p(!0);
					},
					children: f ? "confirm reset?" : `reset sent · ${a.sent ?? "not reported"}`
				})
			]
		}), /* @__PURE__ */ (0, rS.jsxs)("div", {
			className: "cortex-handoff__legend",
			children: [
				/* @__PURE__ */ (0, rS.jsxs)("span", { children: [/* @__PURE__ */ (0, rS.jsx)("span", {
					className: "cortex-handoff__swatch",
					"data-state": "unsent"
				}), "unsent"] }),
				/* @__PURE__ */ (0, rS.jsxs)("span", { children: [/* @__PURE__ */ (0, rS.jsx)("span", {
					className: "cortex-handoff__swatch",
					"data-state": "staged"
				}), "staged"] }),
				/* @__PURE__ */ (0, rS.jsxs)("span", { children: [/* @__PURE__ */ (0, rS.jsx)("span", {
					className: "cortex-handoff__swatch",
					"data-state": "sent"
				}), "sent to advisor"] }),
				/* @__PURE__ */ (0, rS.jsx)(xx, {
					tone: "sodium",
					children: "● new to you"
				}),
				/* @__PURE__ */ (0, rS.jsx)("span", { className: "cortex-handoff__spacer" }),
				/* @__PURE__ */ (0, rS.jsx)("span", {
					className: "cortex-handoff__note",
					role: "status",
					children: g
				})
			]
		})]
	}), m && /* @__PURE__ */ (0, rS.jsxs)("div", {
		className: "cortex-export",
		children: [/* @__PURE__ */ (0, rS.jsxs)("div", { children: [/* @__PURE__ */ (0, rS.jsx)("span", { children: g }), /* @__PURE__ */ (0, rS.jsx)(U, {
			variant: "quiet",
			size: "small",
			onClick: () => h(""),
			children: "Close"
		})] }), /* @__PURE__ */ (0, rS.jsx)(fh, {
			inline: !0,
			compact: !0,
			readOnly: !0,
			value: m,
			"aria-label": "Copy text"
		})]
	})] });
}
var nS, rS, iS, aS = o((() => {
	nS = /* @__PURE__ */ u(m(), 1), Et(), jm(), _h(), wx(), h_(), eS(), rS = A(), iS = "Showcase action: nothing is sent to the server, so the supplied counts are not recounted.";
}));
// src/threads/ThreadsPanel.tsx
function oS({ title: e, label: t, views: n, selection: r, project_path: i = null, handoffMessages: a, openFleet: o, onRespond: s }) {
	let c = n[g_(r.filter, r.order, i, r.topic)], l = {
		"capture.run": null,
		"capture.complete": null,
		service_version: c?.service_version ?? null,
		returned: c?.returned ?? null,
		available: c?.available ?? null,
		complete: c?.complete ?? null
	};
	return /* @__PURE__ */ (0, sS.jsx)(f_, {
		"aria-label": t,
		title: e,
		scroll: !0,
		actions: /* @__PURE__ */ (0, sS.jsxs)(sS.Fragment, { children: [/* @__PURE__ */ (0, sS.jsx)(qx, {
			filter: r.filter,
			order: r.order,
			onFilter: r.setFilter,
			onOrder: r.setOrder
		}), /* @__PURE__ */ (0, sS.jsx)(dx, {
			entryKey: "threads_overview",
			served: l
		})] }),
		toolbar: /* @__PURE__ */ (0, sS.jsxs)(sS.Fragment, { children: [r.topic && /* @__PURE__ */ (0, sS.jsxs)(j, {
			tone: "violet",
			className: "cortex-threads__topic-chip",
			ariaLabel: `Remove the topic filter ${r.topic}`,
			onClick: () => r.setTopic(null),
			children: [
				"topic · ",
				r.topic,
				" ×"
			]
		}), /* @__PURE__ */ (0, sS.jsx)(tS, {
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
		footer: /* @__PURE__ */ (0, sS.jsx)("div", {
			className: "cortex-threads__foot",
			children: /* @__PURE__ */ (0, sS.jsx)(U, {
				variant: "quiet",
				size: "small",
				"aria-label": "Agent commands",
				onClick: o,
				children: "Agent commands"
			})
		}),
		children: /* @__PURE__ */ (0, sS.jsx)(Wx, {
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
var sS, cS = o((() => {
	jm(), Wt(), h_(), b_(), gx(), Kx(), Qx(), aS(), sS = A();
}));
// src/threads/useThreadSelection.ts
function lS(e) {
	let [t, n] = (0, uS.useState)("all"), [r, i] = (0, uS.useState)("newest"), [a, o] = (0, uS.useState)(null), [s, c] = (0, uS.useState)(() => /* @__PURE__ */ new Set()), [l, u] = (0, uS.useState)(() => new Set(e?.sent_message_ids ?? dS)), [d, f] = (0, uS.useState)(() => new Set(e?.unsent_message_ids ?? dS)), [p, m] = (0, uS.useState)(() => new Set(e?.unread_message_ids ?? dS)), [h, g] = (0, uS.useState)(() => /* @__PURE__ */ new Set()), [_, v] = (0, uS.useState)({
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
		counts: e === null ? fS : {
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
var uS, dS, fS, pS = o((() => {
	uS = /* @__PURE__ */ u(m(), 1), dS = [], fS = {
		sent: null,
		unsent: null,
		unread: null
	};
})), mS = o((() => {}));
// ../../../foundation/frontend/src/core/components/Tooltip.tsx
function hS({ text: e, children: t }) {
	let [n, r] = (0, gS.useState)(), i = (0, gS.useCallback)((e) => {
		e && r(Number.parseFloat(getComputedStyle(e).getPropertyValue("--cortex-space-xs")));
	}, []);
	return /* @__PURE__ */ (0, _S.jsx)(Wp, { children: /* @__PURE__ */ (0, _S.jsxs)(Jp, { children: [/* @__PURE__ */ (0, _S.jsx)(Xp, {
		asChild: !0,
		children: t
	}), /* @__PURE__ */ (0, _S.jsx)(em, { children: /* @__PURE__ */ (0, _S.jsx)(nm, {
		ref: i,
		className: "cortex-tooltip",
		sideOffset: n,
		children: e
	}) })] }) });
}
var gS, _S, vS = o((() => {
	gS = /* @__PURE__ */ u(m()), sm(), mS(), _S = A();
})), yS = o((() => {}));
// ../../../foundation/frontend/src/core/components/Dialog.tsx
function bS({ label: e = "Close", onClick: t }) {
	return /* @__PURE__ */ (0, wS.jsx)(hS, {
		text: e,
		children: /* @__PURE__ */ (0, wS.jsx)(U, {
			compact: !0,
			iconOnly: !0,
			variant: "quiet",
			"aria-label": e,
			onClick: t,
			children: /* @__PURE__ */ (0, wS.jsx)(sh, { "aria-hidden": "true" })
		})
	});
}
function xS({ title: e, eyebrow: t, notice: n, onClose: r, closeLabel: i }) {
	return /* @__PURE__ */ (0, wS.jsxs)("header", {
		className: "cortex-dialog-heading",
		children: [
			/* @__PURE__ */ (0, wS.jsxs)("div", {
				className: "cortex-dialog-heading__title",
				children: [t !== void 0 && /* @__PURE__ */ (0, wS.jsx)("span", {
					className: "cortex-field-label",
					children: t
				}), /* @__PURE__ */ (0, wS.jsx)("h2", { children: e })]
			}),
			n !== void 0 && /* @__PURE__ */ (0, wS.jsx)("div", {
				className: "cortex-dialog-heading__notice",
				children: n
			}),
			/* @__PURE__ */ (0, wS.jsx)(bS, {
				label: i,
				onClick: r
			})
		]
	});
}
function SS({ layout: e = "standard", dismissOnBackdrop: t = !0, dismissOnEscape: n = !0, onEscapeDismiss: r, wrapFromPanel: i = !1, overlayClassName: a, contentInOverlay: o = !1, open: s, onClose: c, title: l, titleAccessory: u, toolbar: d, description: f, returnFocus: p, focusPanel: m = !1, className: h, closeLabel: g = "Close", children: _ }) {
	let v = (0, CS.useRef)(null), y = (0, CS.useRef)(null);
	if (e === "custom") {
		let e = /* @__PURE__ */ (0, wS.jsxs)(Qs, {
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
			children: [/* @__PURE__ */ (0, wS.jsx)(nc, {
				hidden: !0,
				children: l
			}), _]
		});
		return /* @__PURE__ */ (0, wS.jsxs)(Hs, {
			open: s,
			children: [/* @__PURE__ */ (0, wS.jsx)(Js, {
				className: ["cortex-dialog-overlay", a].filter(Boolean).join(" "),
				onClick: (e) => {
					t && e.target === e.currentTarget && c();
				},
				children: o && e
			}), !o && e]
		});
	}
	return /* @__PURE__ */ (0, wS.jsx)(Hs, {
		open: s,
		onOpenChange: (e) => {
			e || c();
		},
		children: /* @__PURE__ */ (0, wS.jsxs)(Ks, { children: [/* @__PURE__ */ (0, wS.jsx)(Js, {
			className: "cortex-dialog-overlay",
			onClick: (e) => {
				e.target === e.currentTarget && c();
			}
		}), /* @__PURE__ */ (0, wS.jsxs)(Qs, {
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
				/* @__PURE__ */ (0, wS.jsxs)("header", {
					className: "cortex-dialog-heading",
					children: [u ? /* @__PURE__ */ (0, wS.jsxs)("div", {
						className: "cortex-dialog-title-group",
						children: [/* @__PURE__ */ (0, wS.jsx)(nc, { children: l }), u]
					}) : /* @__PURE__ */ (0, wS.jsx)(nc, { children: l }), /* @__PURE__ */ (0, wS.jsx)(hS, {
						text: g,
						children: /* @__PURE__ */ (0, wS.jsx)(ac, {
							asChild: !0,
							children: /* @__PURE__ */ (0, wS.jsx)(U, {
								compact: !0,
								iconOnly: !0,
								variant: "quiet",
								"aria-label": g,
								children: /* @__PURE__ */ (0, wS.jsx)(sh, { "aria-hidden": "true" })
							})
						})
					})]
				}),
				f && /* @__PURE__ */ (0, wS.jsx)(rc, { children: f }),
				d,
				d ? /* @__PURE__ */ (0, wS.jsx)("div", {
					className: "cortex-dialog__body",
					children: _
				}) : _
			]
		})] })
	});
}
var CS, wS, TS = o((() => {
	CS = /* @__PURE__ */ u(m()), sm(), lh(), jm(), vS(), yS(), wS = A();
}));
// src/data/threadTopics.ts
function ES() {
	let e = st("thread", "topics", {}), t = {};
	for (let e of lt("thread", "topics")) e.project_path !== null && (t[e.project_path] = e.response);
	return {
		topics: e,
		topics_by_project: t
	};
}
var DS = o((() => {
	St();
}));
// src/threads/respondPayload.ts
function OS({ project_path: e, topic: t, kind: n, body: r, ref_message_id: i }) {
	if (e !== "@system") return {
		project_path: e,
		topic: t,
		kind: n,
		body: r,
		ref_message_id: i
	};
	let a = jS(r) ? r : `${kS}\n${r}`;
	return {
		project_path: e,
		topic: t,
		kind: AS,
		body: a,
		ref_message_id: i
	};
}
var kS, AS, jS, MS = o((() => {
	kS = "@system", AS = "steering", jS = (e) => e.split("\n", 1)[0]?.trim().toLowerCase() === kS;
}));
// src/threads/respondDraft.ts
function NS(e, t) {
	return e === null || t === "none" ? {
		kind: AS,
		topicDraft: "",
		prefix: ""
	} : {
		kind: e.kind !== null && LS.includes(e.kind) ? e.kind : AS,
		topicDraft: e.topic ?? "",
		prefix: VS(e)
	};
}
function PS(e, t) {
	let n = t ?? "@system", r = e === null ? "none" : "this", i = NS(e, r);
	return {
		destination: n,
		correlation: r,
		chosenKey: "",
		kind: i.kind,
		topicDraft: i.topicDraft,
		body: i.prefix
	};
}
function FS(e, t, n) {
	let r = {
		...t,
		...n
	}, i = NS(e, t.correlation), a = NS(e, r.correlation), o = i.prefix !== "" && t.body.startsWith(i.prefix) ? t.body.slice(i.prefix.length) : t.body;
	return {
		...r,
		kind: t.kind === i.kind ? a.kind : t.kind,
		topicDraft: t.topicDraft === i.topicDraft ? a.topicDraft : t.topicDraft,
		body: i.prefix === a.prefix ? t.body : o.startsWith(a.prefix) ? o : a.prefix + o
	};
}
function IS(e, t, n, r) {
	return BS(e, t) === "other" && !n ? "Choose a thread to link to" : r === "" ? "Name the topic" : t.body.replace(VS(e).trim(), "").replace(RS, "").trim() === "" ? "Write a message" : null;
}
var LS, RS, zS, BS, VS, HS = o((() => {
	MS(), LS = [
		"steering",
		"proposal",
		"decision",
		"critique",
		"question"
	], RS = /`?@system(?![\w-])`?/gi, zS = (e, t) => e !== null && e.project_path === t, BS = (e, t) => t.correlation === "this" && !zS(e, t.destination) ? "none" : t.correlation, VS = (e) => e === null ? "" : `Re #${e.message_id}: `;
}));
// src/threads/RespondForm.tsx
function US({ hidden: e, source: t, initialProject: n, keptDraft: r, projects: i, threadTopics: a, onPrepare: o, onCancel: s, canShowTopic: c, onShowTopic: l }) {
	let [u, d] = (0, WS.useState)(() => r ?? PS(t, n)), f = (e) => d((t) => ({
		...t,
		...e
	})), p = (0, WS.useId)(), m = (0, WS.useRef)(null), h = (0, WS.useRef)(e), { destination: g, chosenKey: _, body: v } = u;
	(0, WS.useEffect)(() => {
		h.current && !e && m.current?.focus(), h.current = e;
	}, [e]);
	let y = (e) => i?.find((t) => t.project_path === e)?.display_name ?? (t?.project_path === e ? t.project_name : null) ?? e, b = i ?? [], x = [...[...n !== null && !b.some((e) => e.project_path === n) ? [n] : [], ...b.map((e) => e.project_path)].map((e) => ({
		value: e,
		label: t?.project_path === e ? `${y(e)} (source)` : y(e)
	})), {
		value: kS,
		label: KS
	}], S = g === "@system" ? t?.project_path : g, C = S === void 0 ? a.topics : a.topics_by_project[S] ?? null, w = (C?.topics ?? []).map((e) => ({
		value: YS(e),
		label: e.project_path === g ? e.topic : `${y(e.project_path)} · ${e.topic}`
	})), T = C?.topics.find((e) => YS(e) === _), E = T !== void 0 && c(T.project_path, T.topic), D = g === "@system" ? AS : u.kind, ee = zS(t, g), O = BS(t, u), te = O === "other" ? T?.topic ?? "" : u.topicDraft.trim(), ne = O === "this" && t !== null ? t.message_id : null, re = IS(t, u, T !== void 0, te);
	function ie(e) {
		e.preventDefault(), re === null && o(OS({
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
					/* @__PURE__ */ (0, K.jsx)(ph, {
						label: "Destination",
						options: x,
						value: g,
						onValueChange: (e) => d((n) => FS(t, n, { destination: e }))
					}),
					/* @__PURE__ */ (0, K.jsxs)(Sx, {
						tone: "violet",
						children: ["Sends to: ", g === "@system" ? KS : `${y(g)} · ${g}`]
					}),
					i === null && /* @__PURE__ */ (0, K.jsx)(Sx, {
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
					/* @__PURE__ */ (0, K.jsx)(mh, {
						segmented: !0,
						label: "Correlation",
						value: O,
						onValueChange: (e) => d((n) => FS(t, n, { correlation: e })),
						options: t === null ? JS : [{
							...qS,
							disabled: !ee
						}, ...JS]
					}),
					O === "this" && /* @__PURE__ */ (0, K.jsxs)(Sx, {
						tone: "frost",
						children: ["ref_message_id: ", ne]
					}),
					O === "none" && /* @__PURE__ */ (0, K.jsx)(Sx, { children: "No thread message is referenced" }),
					t !== null && !ee && /* @__PURE__ */ (0, K.jsxs)(Sx, {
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
					/* @__PURE__ */ (0, K.jsx)(ph, {
						label: "Thread to link to",
						placeholder: "Choose a thread",
						options: w,
						value: T === void 0 ? "" : _,
						onValueChange: (e) => f({ chosenKey: e }),
						disabled: w.length === 0
					}),
					C === null && /* @__PURE__ */ (0, K.jsx)(Sx, {
						tone: "warning",
						children: "No topics response is supplied for this project"
					}),
					C !== null && !C.complete && /* @__PURE__ */ (0, K.jsxs)(Sx, {
						tone: "warning",
						children: [
							C.returned,
							" of ",
							C.available,
							" topics listed"
						]
					}),
					/* @__PURE__ */ (0, K.jsx)(Sx, { children: "Linked by topic. The topics list carries no message id, so ref_message_id is null." }),
					T !== void 0 && /* @__PURE__ */ (0, K.jsxs)("div", {
						className: "cortex-respond__linked",
						children: [
							/* @__PURE__ */ (0, K.jsxs)(Sx, {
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
							E ? /* @__PURE__ */ (0, K.jsxs)(Sx, { children: ["Show threads closes this dialog and filters the board to this topic. ", t === null ? "The draft returns when you reopen Steer." : `The draft returns on Respond on #${t.message_id}: remove the topic filter to see that message again${T.project_path === t.project_path ? "" : ", then select All projects"}.`] }) : /* @__PURE__ */ (0, K.jsx)(Sx, {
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
					/* @__PURE__ */ (0, K.jsx)(ph, {
						label: "Kind",
						options: GS,
						value: D,
						onValueChange: (e) => f({ kind: e }),
						disabled: g === kS
					}),
					g === "@system" && /* @__PURE__ */ (0, K.jsx)(Sx, { children: "@system is distributed for steering posts only" })
				]
			}),
			/* @__PURE__ */ (0, K.jsxs)("div", {
				className: "cortex-respond__field",
				children: [/* @__PURE__ */ (0, K.jsx)("label", {
					className: "cortex-field-label",
					htmlFor: p + "-topic",
					children: "Topic"
				}), /* @__PURE__ */ (0, K.jsx)(dh, {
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
				}), /* @__PURE__ */ (0, K.jsx)(fh, {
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
						children: /* @__PURE__ */ (0, K.jsx)(Sx, {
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
var WS, K, GS, KS, qS, JS, YS, XS = o((() => {
	WS = /* @__PURE__ */ u(m(), 1), jm(), wx(), _h(), HS(), MS(), K = A(), GS = LS.map((e) => ({
		value: e,
		label: e
	})), KS = "All projects (@system)", qS = {
		value: "this",
		label: "This thread"
	}, JS = [{
		value: "none",
		label: "No correlation (general steering)"
	}, {
		value: "other",
		label: "Another thread"
	}], YS = (e) => JSON.stringify([e.project_path, e.topic]);
})), ZS = o((() => {}));
// ../../../foundation/frontend/src/core/components/CodeSurface.tsx
function QS({ children: e }) {
	return /* @__PURE__ */ (0, $S.jsx)("pre", {
		className: "cortex-code",
		children: e
	});
}
var $S, eC = o((() => {
	wx(), ZS(), $S = A();
}));
// src/threads/RespondResult.tsx
function tC({ payload: e, onEdit: t, onClose: n }) {
	let [r, i] = (0, nC.useState)(null), a = (0, nC.useRef)(null);
	(0, nC.useEffect)(() => {
		let e = new AbortController();
		return a.current = e, () => {
			e.abort(), a.current = null;
		};
	}, []);
	let o = JSON.stringify(e, null, 2), s = r?.text === o ? r : null;
	async function c() {
		let t = a.current?.signal;
		if (!t || t.aborted) return;
		let n = await $x(o);
		t.aborted || (i({
			text: o,
			copied: n
		}), n && fe(`Respond payload copied to the clipboard (project_path=${e.project_path})`, "info"));
	}
	return /* @__PURE__ */ (0, rC.jsxs)("section", {
		className: "cortex-respond__result",
		"aria-label": "Showcase action result",
		children: [
			/* @__PURE__ */ (0, rC.jsx)(Sx, {
				tone: "warning",
				children: "Showcase action: prepared on this page, not delivered"
			}),
			/* @__PURE__ */ (0, rC.jsx)(Sx, { children: "This public page is static. No Synapse service is behind it to receive a post, so nothing was sent." }),
			/* @__PURE__ */ (0, rC.jsx)(QS, { children: o }),
			/* @__PURE__ */ (0, rC.jsxs)("div", {
				className: "cortex-respond__actions",
				children: [
					/* @__PURE__ */ (0, rC.jsxs)("span", {
						role: "status",
						children: [s?.copied === !0 && /* @__PURE__ */ (0, rC.jsx)(Sx, {
							tone: "ok",
							children: "Payload copied to the clipboard"
						}), s?.copied === !1 && /* @__PURE__ */ (0, rC.jsx)(Sx, {
							tone: "critical",
							children: "Clipboard unavailable. Select the payload above and copy it."
						})]
					}),
					/* @__PURE__ */ (0, rC.jsx)(U, {
						variant: "quiet",
						size: "small",
						"aria-label": "Edit message",
						onClick: t,
						children: "Edit message"
					}),
					/* @__PURE__ */ (0, rC.jsx)(U, {
						variant: "quiet",
						size: "small",
						"aria-label": "Done, close dialog",
						onClick: n,
						children: "Done"
					}),
					/* @__PURE__ */ (0, rC.jsx)(U, {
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
var nC, rC, iC = o((() => {
	nC = /* @__PURE__ */ u(m(), 1), Fe(), eS(), jm(), eC(), wx(), rC = A();
}));
// src/threads/RespondDialog.tsx
function aC({ request: e, returnFocus: t, projects: n, onClose: r, canShowTopic: i, onShowTopic: a }) {
	let [o, s] = (0, oC.useState)(null), [c, l] = (0, oC.useState)(!0), { source: u } = e, d = u === null ? "Steer" : u.topic ?? `Message #${u.message_id}`;
	function f(e) {
		s(e), l(!1), fe(`Respond payload prepared, not delivered (project_path=${e.project_path}, kind=${e.kind}, ref_message_id=${e.ref_message_id})`, "info");
	}
	return /* @__PURE__ */ (0, sC.jsxs)(SS, {
		open: e.open,
		onClose: r,
		title: d,
		returnFocus: t,
		className: "cortex-respond",
		children: [/* @__PURE__ */ (0, sC.jsx)(US, {
			hidden: !c,
			source: u,
			initialProject: e.project_path,
			keptDraft: e.draft,
			projects: n,
			threadTopics: cC,
			onPrepare: f,
			onCancel: r,
			canShowTopic: i,
			onShowTopic: a
		}), !c && o !== null && /* @__PURE__ */ (0, sC.jsx)(tC, {
			payload: o,
			onEdit: () => l(!0),
			onClose: r
		})]
	});
}
var oC, sC, cC, lC = o((() => {
	oC = /* @__PURE__ */ u(m(), 1), Fe(), TS(), DS(), XS(), iC(), sC = A(), cC = ES();
}));
// src/threads/useRespondDialog.ts
function uC() {
	let [e, t] = (0, dC.useState)(null), n = (0, dC.useRef)(null), r = (0, dC.useRef)(null), i = (0, dC.useCallback)((e, i, a) => {
		n.current = a;
		let o = r.current?.message_id === (e?.message_id ?? null) ? r.current.draft : null;
		o !== null && (r.current = null), t((t) => ({
			sequence: (t?.sequence ?? 0) + 1,
			open: !0,
			source: e,
			project_path: i,
			draft: o
		}));
	}, []), a = (0, dC.useCallback)((e, t) => i(e, e.project_path, t), [i]), o = (0, dC.useCallback)((e, t) => i(null, e, t), [i]), s = (0, dC.useCallback)(() => t((e) => e && {
		...e,
		open: !1
	}), []);
	return {
		request: e,
		returnFocus: n,
		respond: a,
		steer: o,
		close: s,
		leave: (0, dC.useCallback)((e, t, i) => {
			r.current = {
				message_id: e,
				draft: t
			}, n.current = i, s();
		}, [s])
	};
}
var dC, fC = o((() => {
	dC = /* @__PURE__ */ u(m(), 1);
}));
// ../../../foundation/frontend/src/core/components/SegmentedButtons.tsx
function pC({ label: e, options: t, value: n, onChange: r }) {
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
	return /* @__PURE__ */ (0, mC.jsx)("div", {
		role: "radiogroup",
		"aria-label": e,
		"data-segmented": "true",
		className: "cortex-radio-group",
		onKeyDown: a,
		children: t.map((e) => /* @__PURE__ */ (0, mC.jsxs)("label", {
			className: "cortex-choice",
			title: e.title,
			children: [/* @__PURE__ */ (0, mC.jsx)("button", {
				type: "button",
				role: "radio",
				"aria-label": e.label,
				"aria-checked": e.id === n,
				disabled: e.disabled,
				tabIndex: i === e ? 0 : -1,
				className: "cortex-radio",
				"data-state": e.id === n ? "checked" : "unchecked",
				onClick: () => r(e.id),
				children: /* @__PURE__ */ (0, mC.jsx)("span", { className: "cortex-radio__indicator" })
			}), /* @__PURE__ */ (0, mC.jsx)("span", { children: e.provider ? /* @__PURE__ */ (0, mC.jsx)(s_, {
				provider: e.provider,
				children: e.label
			}) : e.label })]
		}, e.id === null ? "null:" : "id:" + e.id))
	});
}
var mC, hC = o((() => {
	l_(), uh(), mC = A();
})), gC = o((() => {
	hC();
}));
// src/tasks/taskPresentation.ts
function _C(e) {
	return bC[e] ?? e;
}
function vC(e) {
	return xC[e] ?? null;
}
var yC, bC, xC, SC, CC = o((() => {
	a_(), yC = i_.strings.tasks, bC = {
		in_progress: "in progress",
		review: "in review",
		rework: "needs rework"
	}, xC = {
		open: "queued",
		in_progress: "working",
		review: "reviewing",
		reviewing: "reviewing",
		rework: "rework",
		resolved: "completed"
	}, SC = [
		["B", "operator"],
		["R", "spec"],
		["W", "work"],
		["H", "handoff"],
		["V", "verdict"],
		["X", "rework"]
	];
}));
// src/tasks/TaskActionBar.tsx
function wC({ selectionLine: e, selectionCount: t, detail: n, result: r, onAction: i, onClear: a }) {
	return /* @__PURE__ */ (0, TC.jsxs)("div", {
		"aria-label": "Task actions",
		className: "cortex-task-action-bar",
		children: [
			t === 0 && /* @__PURE__ */ (0, TC.jsx)(j, {
				tone: "quiet",
				children: yC.idle
			}),
			t > 0 && /* @__PURE__ */ (0, TC.jsxs)("div", {
				className: "cortex-task-action-bar__buttons",
				children: [
					(n ? DC : EC).map(([e, t]) => /* @__PURE__ */ (0, TC.jsx)(U, {
						variant: e === "remove" ? "consequential" : "secondary",
						size: "small",
						onClick: () => i(e),
						children: t
					}, e)),
					/* @__PURE__ */ (0, TC.jsx)(j, {
						tone: "quiet",
						children: e
					}),
					!n && /* @__PURE__ */ (0, TC.jsx)(U, {
						variant: "quiet",
						size: "small",
						onClick: a,
						children: "Clear selection"
					})
				]
			}),
			r !== "" && /* @__PURE__ */ (0, TC.jsx)(j, {
				tone: "ok",
				role: "status",
				children: r
			})
		]
	});
}
var TC, EC, DC, OC = o((() => {
	jm(), Wt(), CC(), TC = A(), EC = [
		["reconcile", "Reconcile"],
		["release", "Release claim"],
		["remove", "Remove"]
	], DC = [
		["reconcile", "Status"],
		["reassign", "Reassign"],
		["release", "Release claim"],
		["remove", "Remove"]
	];
}));
// ../../../foundation/frontend/src/core/components/ChoiceTile.tsx
function kC({ image: e }) {
	return /* @__PURE__ */ (0, MC.jsx)("span", {
		className: "cortex-choice-tile__icon",
		style: { background: "center / cover no-repeat " + e }
	});
}
function AC({ label: e, children: t, style: n, className: r, density: i }) {
	return /* @__PURE__ */ (0, MC.jsx)("div", {
		className: ["cortex-choice-tiles-scroll", r].filter(Boolean).join(" "),
		style: n,
		"data-density": i,
		children: /* @__PURE__ */ (0, MC.jsx)("div", {
			className: "cortex-choice-tiles",
			role: "group",
			"aria-label": e,
			children: t
		})
	});
}
function jC({ label: e, meta: t, metaTone: n = "quiet", detail: r, description: i, tooltip: a, selected: o, icon: s, artwork: c, mark: l, accent: u, provider: d, project: f, style: p, ...m }) {
	let h = kt(d), g = l ?? (h ? /* @__PURE__ */ (0, MC.jsx)(jt, {
		provider: h,
		size: 28
	}) : void 0), _ = u ?? (h ? At(h) ?? void 0 : f ? Fx(f) : void 0), v = s === void 0 && c === void 0 && g === void 0, y = _ === void 0 ? p : {
		...p,
		"--choice-tile-ink": _
	}, b = /* @__PURE__ */ (0, MC.jsxs)("button", {
		...m,
		type: "button",
		className: "cortex-choice-tile",
		"data-plain": v || void 0,
		"aria-pressed": o,
		style: y,
		children: [
			s !== void 0 && /* @__PURE__ */ (0, MC.jsx)("img", {
				className: "cortex-choice-tile__icon",
				src: s,
				alt: ""
			}),
			c !== void 0 && /* @__PURE__ */ (0, MC.jsx)(kC, { image: c }),
			g !== void 0 && /* @__PURE__ */ (0, MC.jsx)("span", {
				className: "cortex-choice-tile__mark",
				"data-provider-live": h && l === void 0 ? "" : void 0,
				children: g
			}),
			/* @__PURE__ */ (0, MC.jsxs)("span", {
				className: "cortex-choice-tile__body",
				children: [
					/* @__PURE__ */ (0, MC.jsx)("span", {
						className: "cortex-choice-tile__name",
						children: e
					}),
					r !== void 0 && r !== "" && /* @__PURE__ */ (0, MC.jsx)("span", {
						className: "cortex-choice-tile__meta",
						children: r
					}),
					t !== void 0 && /* @__PURE__ */ (0, MC.jsx)("span", {
						className: "cortex-choice-tile__wells",
						children: /* @__PURE__ */ (0, MC.jsx)(j, {
							tone: n,
							children: t
						})
					}),
					i !== void 0 && i !== "" && /* @__PURE__ */ (0, MC.jsx)(j, {
						className: "cortex-choice-tile__description",
						children: /* @__PURE__ */ (0, MC.jsx)("span", {
							className: "cortex-choice-tile__description-text",
							children: i
						})
					})
				]
			})
		]
	});
	return a ? /* @__PURE__ */ (0, MC.jsx)(hS, {
		text: a,
		children: b
	}) : b;
}
var MC, NC = o((() => {
	m(), Eh(), Wt(), zt(), l_(), zx(), vS(), ZS(), MC = A();
}));
// src/tasks/TaskActionDialog.tsx
function PC({ mode: e, ids: t, selectionLine: n, assignees: r, onApply: i, onClose: a, onEscapeDismiss: o }) {
	let [s, c] = (0, FC.useState)(""), [l, u] = (0, FC.useState)(yC.status_options[0].id), [d, f] = (0, FC.useState)(""), [p, m] = (0, FC.useState)(!1), [h, g] = (0, FC.useState)(""), _ = (0, FC.useRef)(null), v = t.map((e) => `#${e}`).join(", "), y = t.length === 1 ? `#${t[0]}` : String(t.length);
	function b() {
		let n = s.trim();
		n ? e === "remove" && !p ? (m(!0), g(`Removes ${v} permanently, with their history. Click again to remove.`)) : e === "reassign" && !d ? g(yC.choose_owner) : i({
			mode: e,
			ids: t,
			reason: n,
			status: l,
			owner_id: d
		}) : (g(yC.reason_required), _.current?.focus());
	}
	let x = h === yC.reason_required || h === yC.choose_owner, S = p ? "critical" : x ? "warning" : "quiet", C = {
		reconcile: `Set ${y} to ${_C(l)}`,
		reassign: `Reassign ${y}`,
		release: `Release ${y}`,
		remove: p ? `Confirm remove ${y}` : `Remove ${y}`
	}[e];
	return /* @__PURE__ */ (0, IC.jsxs)(SS, {
		open: !0,
		layout: "custom",
		contentInOverlay: !0,
		wrapFromPanel: !0,
		title: LC[e],
		className: "cortex-task-action__dialog",
		overlayClassName: "cortex-task-action__overlay",
		onClose: a,
		onEscapeDismiss: o,
		children: [
			/* @__PURE__ */ (0, IC.jsxs)("div", {
				className: "cortex-dialog-heading cortex-task-action__heading",
				children: [/* @__PURE__ */ (0, IC.jsxs)("div", { children: [/* @__PURE__ */ (0, IC.jsx)("span", {
					className: "cortex-task-action__eyebrow",
					children: yC.action_impact
				}), /* @__PURE__ */ (0, IC.jsx)("h2", {
					id: "task-action-title",
					children: LC[e]
				})] }), /* @__PURE__ */ (0, IC.jsx)(U, {
					variant: "quiet",
					size: "small",
					onClick: a,
					"aria-label": yC.action_close,
					children: "×"
				})]
			}),
			/* @__PURE__ */ (0, IC.jsxs)("div", {
				className: "cortex-task-action__context",
				children: [
					/* @__PURE__ */ (0, IC.jsx)("span", {
						className: "cortex-task-action__context-mark",
						"aria-hidden": "true",
						children: "◆"
					}),
					/* @__PURE__ */ (0, IC.jsx)("span", { children: n }),
					/* @__PURE__ */ (0, IC.jsx)("span", {
						className: "cortex-task-action__scope",
						children: yC.action_scope
					})
				]
			}),
			e === "reassign" && /* @__PURE__ */ (0, IC.jsx)(ph, {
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
			e === "reconcile" && /* @__PURE__ */ (0, IC.jsxs)("div", {
				className: "cortex-task-action__choices",
				children: [/* @__PURE__ */ (0, IC.jsx)("span", {
					className: "cortex-field-label",
					children: yC.action_choose_status
				}), /* @__PURE__ */ (0, IC.jsx)("div", {
					className: "cortex-choice-tiles cortex-task-action__choice-grid",
					role: "group",
					"aria-label": yC.action_choose_status,
					children: yC.status_options.map((e) => /* @__PURE__ */ (0, IC.jsx)(jC, {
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
			/* @__PURE__ */ (0, IC.jsxs)("label", {
				className: "cortex-task-action__field",
				children: [/* @__PURE__ */ (0, IC.jsx)("span", {
					className: "cortex-field-label",
					children: yC.action_reason
				}), /* @__PURE__ */ (0, IC.jsx)("span", {
					className: "cortex-composer cortex-task-action__well",
					"data-compact": "true",
					children: /* @__PURE__ */ (0, IC.jsx)("textarea", {
						ref: _,
						className: "cortex-textarea",
						"data-slot": "textarea",
						rows: 3,
						value: s,
						"aria-required": "true",
						placeholder: yC.action_reason_hint,
						onChange: (e) => {
							c(e.target.value), m(!1), g("");
						},
						onKeyDown: (e) => {
							e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing && (e.preventDefault(), b());
						}
					})
				})]
			}),
			/* @__PURE__ */ (0, IC.jsxs)("p", {
				className: "cortex-task-action__note",
				role: "status",
				"data-attention": x,
				"data-tone": S,
				children: [/* @__PURE__ */ (0, IC.jsx)("span", {
					className: "cortex-task-action__note-mark",
					"aria-hidden": "true",
					children: "◆"
				}), h || RC[e]]
			}),
			/* @__PURE__ */ (0, IC.jsxs)("div", {
				className: "cortex-task-action__buttons",
				children: [/* @__PURE__ */ (0, IC.jsx)(U, {
					variant: "quiet",
					size: "small",
					onClick: a,
					children: yC.action_cancel
				}), /* @__PURE__ */ (0, IC.jsx)(U, {
					variant: e === "remove" ? "consequential" : "primary",
					size: "small",
					onClick: b,
					children: C
				})]
			})
		]
	});
}
var FC, IC, LC, RC, zC = o((() => {
	FC = /* @__PURE__ */ u(m(), 1), jm(), NC(), TS(), _h(), CC(), IC = A(), LC = {
		reconcile: "Status",
		reassign: "Reassign",
		release: "Release claim",
		remove: "Remove"
	}, RC = {
		reconcile: yC.status_note,
		reassign: yC.reassign_note,
		release: yC.release_note,
		remove: yC.remove_note
	};
})), BC = o((() => {}));
// ../../../foundation/frontend/src/core/layout/FactStrip.tsx
function VC({ size: e = "compact", children: t, className: n, ...r }) {
	let { frame: i, grid: a, probe: o } = yh([t, e]);
	return /* @__PURE__ */ (0, HC.jsxs)("div", {
		ref: i,
		className: "cortex-fact-strip-frame",
		"data-size": e,
		children: [/* @__PURE__ */ (0, HC.jsx)("div", {
			ref: o,
			className: "cortex-fact-strip-probe",
			"aria-hidden": "true"
		}), /* @__PURE__ */ (0, HC.jsx)("div", {
			...r,
			ref: a,
			className: n ? `cortex-fact-strip ${n}` : "cortex-fact-strip",
			"data-size": e,
			children: t
		})]
	});
}
var HC, UC = o((() => {
	xh(), BC(), HC = A();
}));
// src/tasks/TaskAccountability.tsx
function WC(e) {
	return e && e.length > 0 ? e.join(", ") : null;
}
function GC(e, t) {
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
			value: WC(t?.review_executor_ids),
			absent: n
		},
		{
			label: "documentation",
			value: WC(t?.documentation_executor_ids),
			absent: n
		},
		{
			label: "sync",
			value: WC(t?.sync_executor_ids),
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
function KC({ task: e, accountability: t }) {
	let n = t?.ownership_transfers ?? [];
	return /* @__PURE__ */ (0, qC.jsxs)("section", {
		"aria-label": "Accountability",
		className: "cortex-task-board__panel",
		children: [
			/* @__PURE__ */ (0, qC.jsx)("span", {
				className: "cortex-task-view__section-label",
				children: "Accountability"
			}),
			/* @__PURE__ */ (0, qC.jsx)(VC, {
				size: "compact",
				className: "cortex-task-view__steps",
				children: GC(e, t).map((e) => /* @__PURE__ */ (0, qC.jsxs)("div", {
					className: "cortex-task-view__step",
					"data-kind": e.kind,
					"data-set": e.value ? "" : void 0,
					children: [
						/* @__PURE__ */ (0, qC.jsxs)("span", {
							className: "cortex-task-view__step-track",
							children: [/* @__PURE__ */ (0, qC.jsx)("span", { className: "cortex-task-view__step-dot" }), /* @__PURE__ */ (0, qC.jsx)("span", { className: "cortex-task-view__step-rail" })]
						}),
						/* @__PURE__ */ (0, qC.jsx)("span", {
							className: "cortex-task-view__step-label",
							children: e.label
						}),
						/* @__PURE__ */ (0, qC.jsx)("span", {
							className: "cortex-task-view__step-value",
							children: e.value ?? e.absent
						})
					]
				}, e.label))
			}),
			t && /* @__PURE__ */ (0, qC.jsxs)(qC.Fragment, { children: [t.resolved_by_id && /* @__PURE__ */ (0, qC.jsxs)("span", {
				className: "cortex-task-view__fact-label",
				children: ["resolved by · ", /* @__PURE__ */ (0, qC.jsx)("span", {
					className: "cortex-task-view__fact-value",
					children: t.resolved_by_id
				})]
			}), n.length === 0 ? /* @__PURE__ */ (0, qC.jsxs)("span", {
				className: "cortex-task-view__fact-label",
				children: ["ownership transfers · ", /* @__PURE__ */ (0, qC.jsx)("span", {
					className: "cortex-task-view__fact-value",
					"data-missing": "",
					children: "none recorded"
				})]
			}) : /* @__PURE__ */ (0, qC.jsxs)("details", { children: [/* @__PURE__ */ (0, qC.jsx)("summary", {
				className: "cortex-task-history__heading",
				children: "Ownership transfers"
			}), /* @__PURE__ */ (0, qC.jsx)("div", {
				className: "cortex-task-history__list",
				children: n.map((e) => /* @__PURE__ */ (0, qC.jsxs)("div", {
					className: "cortex-task-history__row",
					children: [
						/* @__PURE__ */ (0, qC.jsx)("span", {
							className: "cortex-task-board__cell",
							children: e.previous_owner_id ?? "unassigned"
						}),
						/* @__PURE__ */ (0, qC.jsx)("span", {
							className: "cortex-task-history__arrow",
							"aria-hidden": "true",
							children: "→"
						}),
						/* @__PURE__ */ (0, qC.jsx)("span", {
							className: "cortex-task-board__cell",
							children: e.new_owner_id ?? "unassigned"
						}),
						/* @__PURE__ */ (0, qC.jsx)("time", {
							className: "cortex-task-history__time",
							children: e.transferred_at
						}),
						e.note && /* @__PURE__ */ (0, qC.jsxs)("span", {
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
var qC, JC = o((() => {
	UC(), qC = A();
}));
// src/tasks/TaskDetailHeader.tsx
function YC({ task: e, project_tone: t, revision: n, onBack: r, onStep: i }) {
	return /* @__PURE__ */ (0, XC.jsxs)("div", {
		className: "cortex-task-view__detail-head",
		children: [/* @__PURE__ */ (0, XC.jsxs)("div", {
			className: "cortex-task-view__detail-main",
			children: [
				/* @__PURE__ */ (0, XC.jsx)(U, {
					variant: "quiet",
					size: "small",
					onClick: r,
					title: "Back to all tasks (Esc)",
					children: "All tasks"
				}),
				/* @__PURE__ */ (0, XC.jsxs)("div", {
					className: "cortex-task-view__meta",
					children: [
						/* @__PURE__ */ (0, XC.jsxs)("span", {
							className: "cortex-task-view__meta-id",
							children: ["#", e.task_id]
						}),
						/* @__PURE__ */ (0, XC.jsx)("span", {
							className: "cortex-task-board__flag cortex-task-view__status",
							"data-status": e.status,
							children: _C(e.status)
						}),
						/* @__PURE__ */ (0, XC.jsx)("span", {
							className: "cortex-task-board__flag",
							title: e.project_path,
							style: { "--cell-tone": t },
							children: e.project_name ?? e.project_path
						}),
						/* @__PURE__ */ (0, XC.jsxs)(j, { children: ["lane ", e.lane ?? "none"] }),
						/* @__PURE__ */ (0, XC.jsxs)(j, { children: ["milestone ", e.milestone ?? "unassigned"] }),
						/* @__PURE__ */ (0, XC.jsxs)(j, {
							tone: "violet",
							title: "Current specification revision",
							children: ["spec ", n]
						}),
						e.needs_operator && /* @__PURE__ */ (0, XC.jsx)("span", {
							className: "cortex-task-board__flag",
							"data-tone": "critical",
							children: "operator action"
						}),
						e.age_severity_label && /* @__PURE__ */ (0, XC.jsx)("span", {
							className: "cortex-task-board__flag",
							"data-severity": e.age_severity,
							title: `Age severity: ${e.age_severity_label}`,
							children: e.age_severity_label
						})
					]
				}),
				/* @__PURE__ */ (0, XC.jsx)("h2", {
					className: "cortex-task-view__title",
					children: e.title
				})
			]
		}), /* @__PURE__ */ (0, XC.jsxs)("div", {
			className: "cortex-task-view__nav",
			children: [/* @__PURE__ */ (0, XC.jsx)(U, {
				variant: "quiet",
				size: "small",
				iconOnly: !0,
				onClick: () => i("previous"),
				title: "Previous task (left arrow)",
				"aria-label": "Previous task",
				children: ZC("M15 6l-6 6 6 6")
			}), /* @__PURE__ */ (0, XC.jsx)(U, {
				variant: "quiet",
				size: "small",
				iconOnly: !0,
				onClick: () => i("next"),
				title: "Next task (right arrow)",
				"aria-label": "Next task",
				children: ZC("M9 6l6 6-6 6")
			})]
		})]
	});
}
var XC, ZC, QC = o((() => {
	Wt(), jm(), CC(), XC = A(), ZC = (e) => /* @__PURE__ */ (0, XC.jsx)("svg", {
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
		children: /* @__PURE__ */ (0, XC.jsx)("path", { d: e })
	});
}));
// src/tasks/readers/taskLanesReader.ts
function $C(e) {
	return ut("tasks", "lanes", e);
}
var ew = o((() => {
	St();
}));
// src/tasks/TaskDetails.tsx
function tw(e) {
	return e === null || e === "" ? null : String(e);
}
function nw(e) {
	return [
		["priority", `P${e.priority}`],
		["queue position", tw(e.queue_position) ?? "not queued"],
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
function rw({ task: e, onSaveMeta: t }) {
	let [n, r] = (0, iw.useState)(null), i = $C(e.project_path)?.lanes ?? [], a = e.lane && !i.includes(e.lane) ? [e.lane, ...i] : i;
	return /* @__PURE__ */ (0, aw.jsxs)("section", {
		"aria-label": "Details",
		className: "cortex-task-board__panel",
		children: [
			/* @__PURE__ */ (0, aw.jsxs)("div", {
				className: "cortex-task-view__section-bar",
				children: [
					/* @__PURE__ */ (0, aw.jsx)("span", {
						className: "cortex-task-view__section-label",
						children: "Details"
					}),
					/* @__PURE__ */ (0, aw.jsx)("span", { className: "cortex-task-view__spacer" }),
					!n && /* @__PURE__ */ (0, aw.jsx)(U, {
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
			n && /* @__PURE__ */ (0, aw.jsxs)("div", {
				className: "cortex-task-view__edit-grid",
				children: [
					/* @__PURE__ */ (0, aw.jsxs)("label", {
						className: "cortex-task-view__edit-field",
						children: ["lane", /* @__PURE__ */ (0, aw.jsx)(ph, {
							compact: !0,
							label: "lane",
							value: n.lane || ow,
							onValueChange: (e) => r({
								...n,
								lane: e === ow ? "" : e
							}),
							options: [{
								value: ow,
								label: "none"
							}, ...a.map((e) => ({
								value: e,
								label: e
							}))]
						})]
					}),
					/* @__PURE__ */ (0, aw.jsxs)("label", {
						className: "cortex-task-view__edit-field",
						children: ["milestone", /* @__PURE__ */ (0, aw.jsx)(dh, {
							compact: !0,
							value: n.milestone,
							onChange: (e) => r({
								...n,
								milestone: e.target.value
							})
						})]
					}),
					/* @__PURE__ */ (0, aw.jsx)(U, {
						variant: "quiet",
						size: "small",
						onClick: () => r(null),
						children: "Cancel"
					}),
					/* @__PURE__ */ (0, aw.jsx)(U, {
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
			/* @__PURE__ */ (0, aw.jsx)(VC, {
				size: "compact",
				children: nw(e).map(([e, t]) => /* @__PURE__ */ (0, aw.jsxs)("div", {
					className: "cortex-task-board__fact",
					children: [/* @__PURE__ */ (0, aw.jsx)("span", {
						className: "cortex-task-view__fact-label",
						children: e
					}), /* @__PURE__ */ (0, aw.jsx)("span", {
						className: "cortex-task-view__fact-value",
						"data-missing": t ? void 0 : "",
						children: t ?? sw
					})]
				}, e))
			})
		]
	});
}
var iw, aw, ow, sw, cw = o((() => {
	iw = /* @__PURE__ */ u(m(), 1), UC(), jm(), _h(), ew(), aw = A(), ow = "__none", sw = "not recorded";
}));
// src/tasks/readers/taskLedgerReader.ts
function lw(e, t) {
	let n = e?.ledger_bundle;
	return n ? t === "all" ? n.ledger : n.ledger_views?.[t] ?? null : null;
}
var uw = o((() => {})), dw = o((() => {}));
// ../../../foundation/frontend/src/core/components/Pressable.tsx
function fw({ className: e, ...t }) {
	return /* @__PURE__ */ (0, pw.jsx)("button", {
		...t,
		type: "button",
		className: ["cortex-pressable", e].filter(Boolean).join(" ")
	});
}
var pw, mw = o((() => {
	dw(), pw = A();
}));
// src/tasks/TaskLedger.tsx
function hw(e) {
	return e.title ?? [
		xw.get(e.type) ?? e.type,
		e.verdict,
		e.against_revision
	].filter(Boolean).join(" · ");
}
function gw({ entry: e, expanded: t, onToggle: n }) {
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
		}), /* @__PURE__ */ (0, q.jsxs)(fw, {
			className: "cortex-task-view__ledger-body",
			"aria-expanded": t,
			title: t ? "Click to collapse" : "Click to read all",
			onClick: n,
			children: [
				/* @__PURE__ */ (0, q.jsxs)("span", {
					className: "cortex-task-view__ledger-head",
					children: [/* @__PURE__ */ (0, q.jsx)("span", {
						className: "cortex-task-view__ledger-title",
						children: hw(e)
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
function _w({ review: e }) {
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
function vw({ type: e, onType: t }) {
	return /* @__PURE__ */ (0, q.jsx)(mh, {
		segmented: !0,
		label: "Ledger filter",
		value: e,
		onValueChange: t,
		options: [["all", "all"], ...SC].map(([e, t]) => ({
			value: e,
			label: t
		}))
	});
}
function yw({ ledgerFor: e, reviews: t }) {
	let [n, r] = (0, bw.useState)("all"), i = e("all"), a = e(n), [o, s] = (0, bw.useState)(() => /* @__PURE__ */ new Set()), c = (e) => s((t) => {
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
			}) : /* @__PURE__ */ (0, q.jsxs)(q.Fragment, { children: [/* @__PURE__ */ (0, q.jsx)(vw, {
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
					a?.map((e, t) => /* @__PURE__ */ (0, q.jsx)(gw, {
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
				children: t.map((e) => /* @__PURE__ */ (0, q.jsx)(_w, { review: e }, e.review_id))
			})] })
		]
	});
}
var bw, q, xw, Sw = o((() => {
	bw = /* @__PURE__ */ u(m(), 1), Wt(), _h(), CC(), uw(), mw(), q = A(), xw = new Map(SC);
}));
// src/tasks/TaskSpecification.tsx
function Cw({ label: e, value: t }) {
	return /* @__PURE__ */ (0, Dw.jsxs)("div", {
		className: "cortex-task-board__fact",
		children: [/* @__PURE__ */ (0, Dw.jsx)("span", {
			className: "cortex-task-view__fact-label",
			children: e
		}), /* @__PURE__ */ (0, Dw.jsx)("span", {
			className: "cortex-task-view__fact-value",
			"data-missing": t ? void 0 : "",
			children: t ?? kw
		})]
	});
}
function ww({ label: e, children: t }) {
	return /* @__PURE__ */ (0, Dw.jsxs)("label", {
		className: "cortex-task-view__edit-field",
		children: [e, t]
	});
}
function Tw({ revision: e, specification: t, onRevise: n }) {
	let [r, i] = (0, Ew.useState)(null), a = t.change_kind && !Ow.includes(t.change_kind) ? [t.change_kind, ...Ow] : Ow, o = (e) => (t) => i((n) => n && {
		...n,
		[e]: t
	});
	return /* @__PURE__ */ (0, Dw.jsxs)("section", {
		"aria-label": "Specification",
		className: "cortex-task-board__panel",
		children: [
			/* @__PURE__ */ (0, Dw.jsxs)("div", {
				className: "cortex-task-view__section-bar",
				children: [
					/* @__PURE__ */ (0, Dw.jsxs)("span", {
						className: "cortex-task-view__section-label",
						children: ["Specification · ", e]
					}),
					/* @__PURE__ */ (0, Dw.jsx)("span", { className: "cortex-task-view__spacer" }),
					!r && /* @__PURE__ */ (0, Dw.jsx)(U, {
						variant: "quiet",
						size: "small",
						onClick: () => i(t),
						title: `Edit the specification. Saving records a showcase revision; ${e} stays in the ledger unchanged.`,
						children: "Revise specification"
					})
				]
			}),
			!r && /* @__PURE__ */ (0, Dw.jsxs)(Dw.Fragment, { children: [/* @__PURE__ */ (0, Dw.jsx)("p", {
				className: "cortex-task-view__prose",
				children: t.description ?? "Not reported"
			}), /* @__PURE__ */ (0, Dw.jsxs)(VC, {
				size: "wide",
				children: [
					/* @__PURE__ */ (0, Dw.jsx)(Cw, {
						label: "artifact",
						value: t.artifact_path || null
					}),
					/* @__PURE__ */ (0, Dw.jsx)(Cw, {
						label: "change kind",
						value: t.change_kind || null
					}),
					/* @__PURE__ */ (0, Dw.jsx)(Cw, {
						label: "test evidence",
						value: t.test_evidence || null
					})
				]
			})] }),
			r && /* @__PURE__ */ (0, Dw.jsxs)(Dw.Fragment, { children: [
				/* @__PURE__ */ (0, Dw.jsx)(ww, {
					label: "title",
					children: /* @__PURE__ */ (0, Dw.jsx)(dh, {
						compact: !0,
						value: r.title,
						onChange: (e) => o("title")(e.target.value)
					})
				}),
				/* @__PURE__ */ (0, Dw.jsx)(ww, {
					label: "description and acceptance criteria",
					children: /* @__PURE__ */ (0, Dw.jsx)(fh, {
						inline: !0,
						compact: !0,
						rows: 7,
						value: r.description,
						onChange: (e) => o("description")(e.target.value)
					})
				}),
				/* @__PURE__ */ (0, Dw.jsxs)("div", {
					className: "cortex-task-view__edit-grid",
					children: [
						/* @__PURE__ */ (0, Dw.jsx)(ww, {
							label: "artifact path",
							children: /* @__PURE__ */ (0, Dw.jsx)(dh, {
								compact: !0,
								value: r.artifact_path,
								onChange: (e) => o("artifact_path")(e.target.value)
							})
						}),
						/* @__PURE__ */ (0, Dw.jsx)(ww, {
							label: "change kind",
							children: /* @__PURE__ */ (0, Dw.jsx)(ph, {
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
						/* @__PURE__ */ (0, Dw.jsx)(ww, {
							label: "test evidence",
							children: /* @__PURE__ */ (0, Dw.jsx)(dh, {
								compact: !0,
								value: r.test_evidence,
								onChange: (e) => o("test_evidence")(e.target.value)
							})
						})
					]
				}),
				/* @__PURE__ */ (0, Dw.jsxs)("div", {
					className: "cortex-task-view__edit-actions",
					children: [
						/* @__PURE__ */ (0, Dw.jsxs)("span", {
							className: "cortex-task-view__section-note",
							children: [e, " stays in the ledger unchanged."]
						}),
						/* @__PURE__ */ (0, Dw.jsx)("span", { className: "cortex-task-view__spacer" }),
						/* @__PURE__ */ (0, Dw.jsx)(U, {
							variant: "quiet",
							size: "small",
							onClick: () => i(null),
							children: "Cancel"
						}),
						/* @__PURE__ */ (0, Dw.jsx)(U, {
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
var Ew, Dw, Ow, kw, Aw = o((() => {
	Ew = /* @__PURE__ */ u(m(), 1), UC(), jm(), _h(), Dw = A(), Ow = [
		"scope change",
		"bug fix",
		"feature",
		"refactor",
		"docs"
	], kw = "not recorded";
}));
// src/tasks/TaskStatusHistory.tsx
function jw({ rows: e }) {
	return /* @__PURE__ */ (0, Mw.jsxs)("details", {
		className: "cortex-task-board__panel cortex-task-history",
		children: [/* @__PURE__ */ (0, Mw.jsx)("summary", {
			className: "cortex-task-history__heading",
			children: "Status history"
		}), /* @__PURE__ */ (0, Mw.jsx)("div", {
			className: "cortex-task-history__list",
			children: e.map((e) => /* @__PURE__ */ (0, Mw.jsxs)("div", {
				className: "cortex-task-history__row",
				children: [
					/* @__PURE__ */ (0, Mw.jsx)("span", {
						className: "cortex-task-board__cell",
						children: e.previous_status ? _C(e.previous_status) : "none"
					}),
					/* @__PURE__ */ (0, Mw.jsx)("span", {
						className: "cortex-task-history__arrow",
						"aria-hidden": "true",
						children: "→"
					}),
					/* @__PURE__ */ (0, Mw.jsx)("span", {
						className: "cortex-task-board__cell",
						children: _C(e.new_status)
					}),
					/* @__PURE__ */ (0, Mw.jsx)("time", {
						className: "cortex-task-history__time",
						children: e.changed_at
					}),
					(e.actor_id || e.rationale) && /* @__PURE__ */ (0, Mw.jsxs)("span", {
						className: "cortex-task-board__note cortex-task-view__history-note",
						children: [e.actor_id ?? "unknown", e.rationale ? ` · ${e.rationale}` : ""]
					})
				]
			}, e.history_id))
		})]
	});
}
var Mw, Nw = o((() => {
	CC(), Mw = A();
}));
// src/tasks/TaskDetailView.tsx
function Pw(e, t, n) {
	let r = t?.ledger_bundle?.effective_specification;
	return n ?? {
		title: e.title,
		description: r?.description ?? e.description ?? "",
		artifact_path: r?.artifact_path ?? e.artifact_path ?? "",
		change_kind: r?.change_kind ?? "",
		test_evidence: r?.test_evidence ?? ""
	};
}
function Fw(e, t) {
	return (n) => {
		let r = lw(e, n), i = t(n);
		return r ? [...r, ...i] : i.length > 0 ? i : null;
	};
}
function Iw({ task: e, detail: t, showcase: n, onBack: r, onStep: i, onRevise: a, onSaveMeta: o }) {
	let s = t?.ledger_bundle?.current_revision ?? `revision ${e.revision_seq}`, c = t?.status_history?.status_history;
	return /* @__PURE__ */ (0, Lw.jsxs)(Lw.Fragment, { children: [/* @__PURE__ */ (0, Lw.jsx)(YC, {
		task: e,
		project_tone: Fx(e.project_name),
		revision: s,
		onBack: r,
		onStep: i
	}), /* @__PURE__ */ (0, Lw.jsxs)("div", {
		className: "cortex-task-view__columns",
		children: [/* @__PURE__ */ (0, Lw.jsxs)("div", {
			className: "cortex-task-view__column",
			children: [
				/* @__PURE__ */ (0, Lw.jsx)(KC, {
					task: e,
					accountability: t?.accountability ?? null
				}),
				c && /* @__PURE__ */ (0, Lw.jsx)(jw, { rows: c }),
				/* @__PURE__ */ (0, Lw.jsx)(Tw, {
					revision: s,
					specification: Pw(e, t, n.specFor(e.task_id)),
					onRevise: a
				}),
				/* @__PURE__ */ (0, Lw.jsx)(rw, {
					task: e,
					onSaveMeta: o
				})
			]
		}), /* @__PURE__ */ (0, Lw.jsx)(yw, {
			ledgerFor: Fw(t, (t) => n.entriesFor(e.task_id, t)),
			reviews: t?.reviews?.reviews ?? null
		})]
	})] });
}
var Lw, Rw = o((() => {
	zx(), JC(), QC(), cw(), Sw(), uw(), Aw(), Nw(), Lw = A();
})), zw = o((() => {}));
// ../../../foundation/frontend/src/core/components/StateValue.tsx
function Bw(e) {
	return Uw.find((t) => t === e);
}
function Vw({ state: e, children: t }) {
	return /* @__PURE__ */ (0, Hw.jsx)("span", {
		className: "cortex-state-value",
		"data-value-state": e ?? void 0,
		children: t
	});
}
var Hw, Uw, Ww, Gw = o((() => {
	zw(), Hw = A(), Uw = [
		"info",
		"ready",
		"good",
		"warning",
		"critical",
		"missing"
	], Ww = {
		info: "var(--cortex-text-primary)",
		ready: "var(--cortex-status-ok)",
		good: "var(--cortex-status-ok)",
		warning: "var(--cortex-status-warning)",
		critical: "var(--cortex-status-critical-bright)",
		missing: "var(--cortex-steel-bright)"
	};
}));
// src/tasks/readers/agentPerformanceReader.ts
function Kw(e) {
	return ut("agents", "performance", e);
}
var qw = o((() => {
	St();
}));
// src/tasks/EfficiencyHelp.tsx
function Jw({ performance: e, onClose: t }) {
	let n = e.items[0] ?? null, r = Xw.fields.map((e) => ({
		name: e.name,
		meaning: e.meaning,
		value: n !== null && Object.prototype.hasOwnProperty.call(n, e.name) ? n[e.name] ?? null : null
	}));
	return /* @__PURE__ */ (0, Yw.jsx)(tx, {
		title: Xw.title,
		tag: {
			label: Xw.status,
			tone: "warning"
		},
		shows: Xw.shows,
		read: Xw.read,
		request: Xw.route,
		sqlView: Xw.sql_view,
		fields: r,
		served: !0,
		filters: Xw.filters,
		formula: Xw.formula,
		freshness: Xw.freshness,
		caveats: Xw.caveats,
		notReported: "not reported",
		onClose: t
	});
}
var Yw, Xw, Zw = o((() => {
	Lg(), ax(), Yw = A(), Xw = Ig.efficiency;
}));
// src/tasks/TaskEfficiencyView.tsx
function Qw({ label: e, tone: t, value: n, valueState: r }) {
	return /* @__PURE__ */ (0, nT.jsx)(j, {
		tone: t,
		valueState: r,
		dataLabel: e,
		ariaLabel: `${e}: ${n ?? "not reported"}`,
		children: n ?? iT
	});
}
function $w({ row: e, onShowProject: t }) {
	let n = Fx(e.project_name);
	return /* @__PURE__ */ (0, nT.jsx)("article", {
		className: "cortex-row cortex-metric-list__row",
		"data-plain": "",
		style: { "--row-hue": n },
		children: /* @__PURE__ */ (0, nT.jsx)("div", {
			className: "cortex-metric-list__jamb",
			children: /* @__PURE__ */ (0, nT.jsxs)("div", {
				className: "cortex-metric-list__face cortex-metric-list__values",
				style: aT,
				children: [
					/* @__PURE__ */ (0, nT.jsxs)(fw, {
						className: "cortex-chip-bar__chip",
						disabled: e.project_path === null,
						title: `Show this project's tasks: ${e.project_name ?? e.project_path ?? "not reported"}`,
						onClick: () => e.project_path && t(e.project_path),
						children: [/* @__PURE__ */ (0, nT.jsx)("span", {
							className: "cortex-chip-bar__swatch",
							style: { "--chip-swatch": n }
						}), /* @__PURE__ */ (0, nT.jsxs)(s_, {
							provider: e.model_provider,
							children: [
								e.agent_persona ?? "not reported",
								" · ",
								e.model_provider ?? "unknown"
							]
						})]
					}),
					/* @__PURE__ */ (0, nT.jsx)(Qw, {
						label: rT[1],
						tone: "violet",
						value: e.first_pass_rate_pct === null ? null : `${e.first_pass_rate_pct}%`,
						valueState: Bw(e.first_pass_rate_pct_state)
					}),
					/* @__PURE__ */ (0, nT.jsx)(Qw, {
						label: rT[2],
						tone: "quiet",
						value: e.tasks_completed
					}),
					/* @__PURE__ */ (0, nT.jsx)(Qw, {
						label: rT[3],
						tone: "quiet",
						value: e.reviewed_completed_tasks
					}),
					/* @__PURE__ */ (0, nT.jsx)(Qw, {
						label: rT[4],
						tone: "ok",
						value: e.first_pass_tasks
					}),
					/* @__PURE__ */ (0, nT.jsx)(Qw, {
						label: rT[5],
						tone: "warning",
						value: e.rework_rounds
					}),
					/* @__PURE__ */ (0, nT.jsx)(Qw, {
						label: rT[6],
						tone: "quiet",
						value: e.avg_review_iterations
					}),
					/* @__PURE__ */ (0, nT.jsx)(Qw, {
						label: rT[7],
						tone: "quiet",
						value: e.avg_completion_time
					})
				]
			})
		})
	});
}
function eT({ project_path: e, onShowProject: t }) {
	let n = Kw(e), [r, i] = (0, tT.useState)(!1);
	return n === null ? /* @__PURE__ */ (0, nT.jsx)("section", {
		className: "cortex-metric-list",
		"aria-label": "Task efficiency",
		children: /* @__PURE__ */ (0, nT.jsx)(j, {
			tone: "quiet",
			children: "No agent performance response is captured for this project."
		})
	}) : /* @__PURE__ */ (0, nT.jsxs)("section", {
		className: "cortex-metric-list",
		"aria-label": "Task efficiency",
		children: [
			/* @__PURE__ */ (0, nT.jsxs)("div", {
				className: "cortex-metric-list__toolbar",
				children: [
					/* @__PURE__ */ (0, nT.jsx)(j, {
						tone: "quiet",
						children: "Task outcomes by agent and provider"
					}),
					/* @__PURE__ */ (0, nT.jsx)(j, {
						tone: "quiet",
						children: "Compare review outcomes and completion times. Select an agent to see its project's tasks."
					}),
					/* @__PURE__ */ (0, nT.jsxs)(j, {
						tone: "quiet",
						children: [
							n.returned,
							" of ",
							n.available,
							" records",
							n.complete ? "" : " · more available"
						]
					}),
					/* @__PURE__ */ (0, nT.jsx)(U, {
						variant: "secondary",
						size: "small",
						"aria-label": oT,
						"aria-haspopup": "dialog",
						onClick: () => i(!0),
						children: "?"
					})
				]
			}),
			/* @__PURE__ */ (0, nT.jsx)("div", {
				className: "cortex-metric-list__columns",
				style: aT,
				"aria-hidden": "true",
				children: rT.map((e) => /* @__PURE__ */ (0, nT.jsx)("span", { children: e }, e))
			}),
			n.items.map((e, n) => /* @__PURE__ */ (0, nT.jsx)($w, {
				row: e,
				onShowProject: t
			}, `${e.project_path}-${e.agent_persona}-${e.model_provider}-${n}`)),
			n.items.length === 0 && /* @__PURE__ */ (0, nT.jsx)(j, {
				tone: "quiet",
				children: "No efficiency records in this capture."
			}),
			r && /* @__PURE__ */ (0, nT.jsx)(Jw, {
				performance: n,
				onClose: () => i(!1)
			})
		]
	});
}
var tT, nT, rT, iT, aT, oT, sT = o((() => {
	tT = /* @__PURE__ */ u(m(), 1), l_(), jm(), Wt(), Gw(), a_(), zx(), qw(), Zw(), mw(), nT = A(), rT = [
		"Agent",
		"First-pass rate",
		"Completed",
		"Reviewed",
		"First pass",
		"Rework rounds",
		"Avg. reviews",
		"Avg. completion"
	], iT = "-", aT = { "--cortex-metric-list-columns": "minmax(11rem, 1.7fr) repeat(7, minmax(0, 1fr))" }, oT = i_.help.efficiency.button;
}));
// src/tasks/readers/taskAttentionReader.ts
function cT(e) {
	return ut("tasks", "attention", e);
}
var lT = o((() => {
	St();
}));
// src/tasks/readers/taskFilterOptionsReader.ts
function uT(e) {
	return ut("tasks", "filters", e);
}
var dT = o((() => {
	St();
}));
// src/tasks/readers/taskListReader.ts
function fT(e) {
	if (e.query.trim() !== "") return {
		response: null,
		reason: "Not captured: the capture reads no task search."
	};
	if (e.project_path === null) return {
		response: null,
		reason: "Not captured: the service serves task lists per project. Choose a project."
	};
	let t = ot("tasks", "list", e.status === null ? { project_path: e.project_path } : {
		project_path: e.project_path,
		status: e.status,
		...hT
	});
	return t.ok ? {
		response: t.response,
		reason: null
	} : {
		response: null,
		reason: t.message
	};
}
function pT() {
	return lt("tasks", "list").flatMap((e) => e.project_path !== null && e.query.status == null && fT({
		project_path: e.project_path,
		status: null,
		query: ""
	}).response !== null ? [e.project_path] : []);
}
function mT() {
	return lt("tasks", "list").flatMap((e) => e.response?.items ?? []);
}
var hT, gT = o((() => {
	St(), hT = {
		page: 1,
		page_size: 10
	};
}));
// src/tasks/readers/taskMatrixReader.ts
function _T(e) {
	return ut("tasks", "board", e);
}
var vT = o((() => {
	St();
}));
// src/tasks/TaskFilters.tsx
function yT({ name: e, value: t, warn: n = !1 }) {
	return /* @__PURE__ */ (0, ST.jsxs)(j, {
		tone: n && t !== 0 ? "warning" : "quiet",
		title: "Total as served",
		children: [
			e,
			" · ",
			t
		]
	});
}
function bT({ lane: e }) {
	return /* @__PURE__ */ (0, ST.jsx)(yT, {
		name: e.board_lane,
		value: e.task_count
	});
}
function xT({ request: e, page: t, allShownTicked: n, onRequest: r, onTickShown: i }) {
	let a = e.project_path, o = pT().map((e) => ({
		id: e,
		label: mt(e) ?? e
	})), s = [{
		id: null,
		label: "all"
	}, ...(uT(a)?.statuses ?? []).map((e) => ({
		id: e,
		label: _C(e)
	}))], c = _T(a)?.items ?? null, l = Object.entries(cT(a)?.counts ?? {});
	return /* @__PURE__ */ (0, ST.jsxs)(ST.Fragment, { children: [/* @__PURE__ */ (0, ST.jsxs)("div", {
		className: "cortex-task-view__filters",
		children: [
			/* @__PURE__ */ (0, ST.jsx)(pC, {
				label: "Project",
				options: o,
				value: a,
				onChange: (t) => r({
					...e,
					project_path: t,
					status: null
				})
			}),
			/* @__PURE__ */ (0, ST.jsx)(pC, {
				label: "Task status",
				options: s,
				value: e.status,
				onChange: (t) => r({
					...e,
					status: t
				})
			}),
			/* @__PURE__ */ (0, ST.jsxs)(p_, {
				className: "cortex-task-view__search",
				children: [/* @__PURE__ */ (0, ST.jsx)("span", {
					"aria-hidden": "true",
					className: "cortex-task-view__search-mark",
					children: "⌕"
				}), /* @__PURE__ */ (0, ST.jsx)(dh, {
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
			/* @__PURE__ */ (0, ST.jsx)(U, {
				variant: "quiet",
				size: "small",
				onClick: i,
				title: "Tick every task in this view",
				children: n ? "untick shown" : "tick shown"
			})
		]
	}), /* @__PURE__ */ (0, ST.jsxs)("div", {
		className: "cortex-task-view__totals",
		"aria-label": "Board lane totals and attention counts as served",
		children: [
			c !== null && c.map((e) => /* @__PURE__ */ (0, ST.jsx)(bT, { lane: e }, e.board_lane)),
			c === null && /* @__PURE__ */ (0, ST.jsx)(j, {
				tone: "quiet",
				title: "Not supplied by this capture",
				children: "Board lane totals · not reported"
			}),
			l.map(([e, t]) => /* @__PURE__ */ (0, ST.jsx)(yT, {
				name: e.replaceAll("_", " "),
				value: t,
				warn: CT.has(e)
			}, e)),
			t !== null && /* @__PURE__ */ (0, ST.jsxs)("span", {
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
var ST, CT, wT = o((() => {
	jm(), _h(), Wt(), h_(), gC(), lT(), dT(), gT(), vT(), CC(), St(), ST = A(), CT = /* @__PURE__ */ new Set([
		"needs_attention",
		"operator_action",
		"blocked_rework"
	]);
}));
// src/tasks/TaskListRow.tsx
function TT(e) {
	return (t) => {
		(t.key === "Enter" || t.key === " ") && t.target === t.currentTarget && (t.preventDefault(), e());
	};
}
function ET({ task: e, selected: t, onToggle: n, onOpen: r }) {
	let i = vC(e.status), a = `#${e.task_id}`, o = Fx(e.project_name), s = e.owner_presentation?.display_name ?? e.owner_id, c = TT(r);
	return /* @__PURE__ */ (0, DT.jsx)("article", {
		className: "cortex-row cortex-metric-list__row cortex-task-board__row cortex-task-view__row",
		"data-plain": "",
		"data-selected": t,
		"data-status": e.status,
		style: { "--row-hue": o },
		children: /* @__PURE__ */ (0, DT.jsx)("div", {
			className: "cortex-metric-list__jamb",
			children: /* @__PURE__ */ (0, DT.jsxs)("div", {
				className: "cortex-metric-list__face cortex-task-board__face",
				children: [
					/* @__PURE__ */ (0, DT.jsx)(lm, {
						state: t ? "staged" : "empty",
						onToggle: n,
						labels: {
							empty: `Select task ${a}`,
							staged: `Select task ${a}`,
							done: `Select task ${a}`
						}
					}),
					/* @__PURE__ */ (0, DT.jsxs)("div", {
						role: "button",
						tabIndex: 0,
						className: "cortex-task-board__open",
						title: `Open task ${a}`,
						onClick: r,
						onKeyDown: c,
						children: [
							/* @__PURE__ */ (0, DT.jsxs)("span", {
								className: "cortex-task-board__identity",
								children: [/* @__PURE__ */ (0, DT.jsx)("span", {
									className: "cortex-task-board__id",
									children: a
								}), /* @__PURE__ */ (0, DT.jsx)("span", {
									className: "cortex-task-board__title",
									children: e.title
								})]
							}),
							/* @__PURE__ */ (0, DT.jsxs)("span", {
								className: "cortex-task-board__cell cortex-task-view__status",
								"data-label": yC.status,
								"aria-label": _C(e.status),
								title: _C(e.status),
								children: [i && /* @__PURE__ */ (0, DT.jsx)(Mt, { status: i }), /* @__PURE__ */ (0, DT.jsx)("span", { children: _C(e.status) })]
							}),
							/* @__PURE__ */ (0, DT.jsx)("span", {
								className: "cortex-task-board__cell",
								"data-label": yC.project,
								title: e.project_path,
								style: { "--cell-tone": o },
								children: e.project_name ?? e.project_path
							}),
							/* @__PURE__ */ (0, DT.jsx)("span", {
								className: "cortex-task-board__cell cortex-task-view__owner",
								"data-label": yC.owner,
								"data-unassigned": s ? void 0 : "",
								children: s ? /* @__PURE__ */ (0, DT.jsx)(s_, {
									provider: e.owner_presentation?.provider,
									children: s
								}) : "unassigned"
							}),
							/* @__PURE__ */ (0, DT.jsxs)("span", {
								className: "cortex-task-board__cell cortex-task-board__activity",
								"data-label": yC.activity,
								children: [e.last_activity_age, /* @__PURE__ */ (0, DT.jsx)("span", {
									className: "cortex-task-board__chevron",
									"aria-hidden": "true",
									children: "›"
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, DT.jsxs)("div", {
						className: "cortex-task-board__context",
						role: "button",
						tabIndex: 0,
						"aria-label": `Open task ${a} context`,
						onClick: r,
						onKeyDown: c,
						children: [
							/* @__PURE__ */ (0, DT.jsxs)(j, {
								tone: "violet",
								children: ["Priority ", e.priority]
							}),
							e.lane && /* @__PURE__ */ (0, DT.jsx)(j, {
								tone: "frost",
								children: e.lane
							}),
							e.milestone && /* @__PURE__ */ (0, DT.jsx)(j, { children: e.milestone }),
							e.needs_operator && /* @__PURE__ */ (0, DT.jsx)("span", {
								className: "cortex-task-board__flag",
								"data-tone": "critical",
								children: "operator action"
							}),
							e.age_severity_label && /* @__PURE__ */ (0, DT.jsx)("span", {
								className: "cortex-task-board__flag",
								"data-severity": e.age_severity,
								title: `Age severity: ${e.age_severity_label}`,
								children: e.age_severity_label
							}),
							e.review_attempts !== 0 && /* @__PURE__ */ (0, DT.jsxs)("span", {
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
var DT, OT = o((() => {
	Wt(), zt(), zx(), l_(), dm(), CC(), DT = A();
}));
// src/data/seatSignals.ts
function kT(e, t) {
	for (let n of t ?? []) n.agent_id && !e.has(n.agent_id) && e.set(n.agent_id, n);
}
function AT() {
	let e = /* @__PURE__ */ new Map();
	for (let t of lt("fleet", "terminal-frames")) kT(e, t.response?.items);
	for (let t of lt("fleet", "terminal-inventory")) kT(e, t.response?.sessions);
	let t = /* @__PURE__ */ new Map();
	for (let e of lt("fleet", "summary")) kT(t, e.response?.seats);
	return {
		watched: e,
		seats: t
	};
}
function jT(e, t) {
	let n = e, r = t.watched.get(e.agent_id), i = t.seats.get(e.agent_id), a = st("agents", "context", { agent_id: e.agent_id })?.rows?.[0] ?? null, o = a && a.context_state !== "missing" ? a.percent_used : null, s = e.activity_reason?.task_id ?? null;
	return {
		...e,
		name_agent: n.persona ?? null,
		name_instance: e.instance_no == null ? null : `i${e.instance_no}`,
		name_project: mt(e.project_path),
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
var MT = o((() => {
	St();
}));
// src/data/rosterViews.ts
function NT(e, t) {
	return `activity=${e}` + (t ? `&project_path=${t}` : "");
}
function PT() {
	let e = {}, t = AT();
	for (let n of lt("agents", "roster")) {
		let r = n.response;
		n.project_path !== null && (e[n.project_path] = {
			...r,
			items: (r.items ?? []).map((e) => jT(e, t))
		});
	}
	return e;
}
function FT() {
	let e = {};
	for (let [t, n] of Object.entries(PT())) n.returned !== void 0 && (e[NT("all", t)] = {
		ok: n.ok,
		groups: [{
			project_path: t,
			display_name: mt(t),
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
function IT() {
	let e = st("agents", "roster", xt);
	if (e === null) return null;
	let t = AT();
	return {
		...e,
		items: (e.items ?? []).map((e) => jT(e, t))
	};
}
var LT = o((() => {
	St(), MT();
}));
// src/tasks/readers/agentRosterReader.ts
function RT(e) {
	return PT()[e]?.items ?? [];
}
var zT = o((() => {
	LT();
}));
// src/tasks/readers/taskDetailReader.ts
function BT(e, t) {
	let n = {
		task_id: e,
		project_path: t
	}, r = st("tasks", "detail", n);
	if (!r) return null;
	let i = st("tasks", "ledger", n);
	return {
		task: r.task,
		accountability: st("tasks", "accountability", n),
		status_history: st("tasks", "status-history", n),
		ledger_bundle: i,
		reviews: st("tasks", "reviews", n)
	};
}
var VT = o((() => {
	St();
}));
// ../../../foundation/frontend/src/core/components/useEscapeLayer.ts
function HT(e, t) {
	let n = (0, UT.useRef)(t);
	n.current = t, (0, UT.useEffect)(() => {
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
var UT, WT = o((() => {
	UT = /* @__PURE__ */ u(m());
}));
// src/tasks/useShowcaseTasks.ts
function GT(e, t) {
	return {
		type: "B",
		label: "B",
		created_at: JT,
		author_id: "you",
		title: `Operator · ${e}`,
		summary: t
	};
}
function KT() {
	let [e, t] = (0, qT.useState)(() => /* @__PURE__ */ new Map()), [n, r] = (0, qT.useState)(() => /* @__PURE__ */ new Map()), [i, a] = (0, qT.useState)(() => /* @__PURE__ */ new Map());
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
						status: XT
					} : { owner_id: t }), s(n, GT(`owner ${r.owner_id ?? "unassigned"} → ${t ?? "unassigned"}`, e.reason));
				} else o(n, { status: e.status }), s(n, GT(`${_C(r.status)} → ${_C(e.status)}`, e.reason));
			}
		}
		return `${{
			remove: `Removed ${n}.`,
			reassign: `Reassigned ${n} to ${e.owner_id}.`,
			release: `Released ${n} back to the queue.`,
			reconcile: `Set ${n} to ${_C(e.status)}.`
		}[e.mode]} ${YT}`;
	}
	function u(e, t) {
		return o(e, {
			title: t.title,
			description: t.description,
			artifact_path: t.artifact_path
		}), a((n) => new Map(n).set(e, t)), s(e, GT("Specification revised", t.description)), `Revised the specification of #${e}. ${YT}`;
	}
	function d(e, t, n) {
		return o(e, {
			lane: t,
			milestone: n
		}), `Saved lane and milestone for #${e}. ${YT}`;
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
var qT, JT, YT, XT, ZT = o((() => {
	qT = /* @__PURE__ */ u(m(), 1), CC(), uw(), JT = "showcase action", YT = "Showcase action: kept for this session only.", XT = "open";
}));
// src/boards/TaskBoard.tsx
function QT(e) {
	return e instanceof HTMLElement && [
		"INPUT",
		"TEXTAREA",
		"SELECT"
	].includes(e.tagName);
}
function $T({ initialTask: e, onClose: t }) {
	let [n, r] = (0, eE.useState)("tasks"), [i, a] = (0, eE.useState)(e?.task_id ?? null), [o, s] = (0, eE.useState)(() => ({
		project_path: e?.project_path ?? pT()[0] ?? null,
		status: null,
		query: ""
	})), [c, l] = (0, eE.useState)(() => /* @__PURE__ */ new Set()), [u, d] = (0, eE.useState)(null), [f, p] = (0, eE.useState)(""), m = KT(), h = (0, eE.useRef)(null), { response: g, reason: _ } = fT(o), v = (g?.items ?? []).flatMap((e) => m.apply(e) ?? []), y = [
		...mT(),
		...g?.items ?? [],
		...e ? [e] : []
	], b = new Map(y.flatMap((e) => m.apply(e) ?? []).map((e) => [e.task_id, e])), x = i === null ? null : b.get(i) ?? null, S = v.map((e) => e.task_id), C = x ? [x.task_id] : [...c].filter((e) => b.has(e)), w = v.length > 0 && v.every((e) => c.has(e.task_id));
	(0, eE.useEffect)(() => {
		i !== null && h.current?.focus({ preventScroll: !0 });
	}, [i]), HT(x !== null && u === null, () => {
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
			project_path: e,
			status: null,
			query: ""
		}), r("tasks"), p("");
	}
	function ne(e) {
		QT(e.target) || u !== null || (e.key === "ArrowLeft" && (e.preventDefault(), E("previous")), e.key === "ArrowRight" && (e.preventDefault(), E("next")));
	}
	let re = x ? `#${x.task_id} · ${x.owner_id ?? "unassigned"}` : `${C.length} selected: ${C.slice(0, rE).map((e) => `#${e}`).join(" ")}${C.length > rE ? " and more" : ""}`, ie = x ? RT(x.project_path) : [], ae = x ? BT(x.task_id, x.project_path) : null, oe = x !== null || n === "tasks";
	return /* @__PURE__ */ (0, tE.jsxs)("div", {
		ref: h,
		className: "cortex-task-view",
		tabIndex: -1,
		onKeyDown: x ? ne : void 0,
		children: [
			x === null && /* @__PURE__ */ (0, tE.jsx)("div", {
				className: "cortex-task-view__bar",
				children: /* @__PURE__ */ (0, tE.jsx)(pC, {
					label: "Tasks view",
					options: nE,
					value: n,
					onChange: (e) => {
						r(e), p("");
					}
				})
			}),
			x !== null && /* @__PURE__ */ (0, tE.jsx)(Iw, {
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
			x === null && n === "efficiency" && /* @__PURE__ */ (0, tE.jsx)("div", {
				className: "cortex-task-view__scroll",
				children: /* @__PURE__ */ (0, tE.jsx)(eT, {
					project_path: o.project_path,
					onShowProject: te
				})
			}),
			x === null && n === "tasks" && /* @__PURE__ */ (0, tE.jsxs)(tE.Fragment, { children: [/* @__PURE__ */ (0, tE.jsx)(xT, {
				request: o,
				page: g,
				allShownTicked: w,
				onRequest: s,
				onTickShown: ee
			}), /* @__PURE__ */ (0, tE.jsx)("div", {
				className: "cortex-task-view__scroll",
				children: /* @__PURE__ */ (0, tE.jsxs)("div", {
					className: "cortex-task-board",
					"aria-label": "Tasks",
					children: [
						/* @__PURE__ */ (0, tE.jsxs)("div", {
							className: "cortex-task-board__columns",
							"aria-hidden": "true",
							children: [
								/* @__PURE__ */ (0, tE.jsx)("span", {}),
								/* @__PURE__ */ (0, tE.jsx)("span", { children: yC.task }),
								/* @__PURE__ */ (0, tE.jsx)("span", { children: yC.status }),
								/* @__PURE__ */ (0, tE.jsx)("span", { children: yC.project }),
								/* @__PURE__ */ (0, tE.jsx)("span", { children: yC.owner }),
								/* @__PURE__ */ (0, tE.jsx)("span", { children: yC.activity })
							]
						}),
						g === null && /* @__PURE__ */ (0, tE.jsx)(j, {
							tone: "quiet",
							title: _ ?? void 0,
							children: _ ?? yC.no_response
						}),
						g !== null && v.length === 0 && /* @__PURE__ */ (0, tE.jsx)(j, {
							tone: "quiet",
							children: yC.no_matches
						}),
						v.map((e) => /* @__PURE__ */ (0, tE.jsx)(ET, {
							task: e,
							selected: c.has(e.task_id),
							onToggle: () => D(e.task_id),
							onOpen: () => T(e.task_id)
						}, e.task_id))
					]
				})
			})] }),
			oe && /* @__PURE__ */ (0, tE.jsx)(wC, {
				selectionLine: re,
				selectionCount: C.length,
				detail: x !== null,
				result: u === null ? f : "",
				onAction: d,
				onClear: () => {
					l(/* @__PURE__ */ new Set()), p("");
				}
			}),
			u !== null && /* @__PURE__ */ (0, tE.jsx)(PC, {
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
var eE, tE, nE, rE, iE = o((() => {
	eE = /* @__PURE__ */ u(m(), 1), Wt(), gC(), OC(), zC(), Rw(), sT(), wT(), OT(), zT(), VT(), gT(), CC(), WT(), ZT(), tE = A(), nE = [{
		id: "tasks",
		label: "Tasks"
	}, {
		id: "efficiency",
		label: "Efficiency"
	}], rE = 6;
})), aE = o((() => {}));
// ../../../foundation/frontend/src/core/components/ActivityStrip.tsx
function oE({ values: e, tone: t, label: n, compact: r = !1 }) {
	return /* @__PURE__ */ (0, sE.jsx)("span", {
		className: "cortex-activity",
		role: "img",
		"aria-label": n,
		"data-tone": t,
		"data-compact": r || void 0,
		children: e.map((e, t) => /* @__PURE__ */ (0, sE.jsx)("span", {
			className: "cortex-activity__bar",
			"data-value": e ?? "none"
		}, t))
	});
}
var sE, cE = o((() => {
	aE(), sE = A();
})), lE = o((() => {}));
// ../../../foundation/frontend/src/core/components/Meter.tsx
function uE({ percent: e = null, mark: t = null, label: n, tone: r, fillColor: i, valueState: a }) {
	let o = typeof e == "string" && e.trim() !== "" ? Number(e) : e, s = typeof o == "number" && Number.isFinite(o) ? o : null;
	return /* @__PURE__ */ (0, dE.jsxs)("span", {
		className: "cortex-meter",
		role: s === null ? "img" : "meter",
		"aria-label": n,
		"aria-valuemin": s === null ? void 0 : 0,
		"aria-valuemax": s === null ? void 0 : 100,
		"aria-valuenow": s ?? void 0,
		children: [/* @__PURE__ */ (0, dE.jsx)("span", {
			className: "cortex-meter__fill",
			"data-tone": r,
			"data-value-state": a,
			style: {
				"--meter": `${s ?? 0}%`,
				background: a ? Ww[a] : i
			}
		}), t !== null && /* @__PURE__ */ (0, dE.jsx)("span", {
			className: "cortex-meter__mark",
			style: { "--meter": `${t}%` }
		})]
	});
}
var dE, fE = o((() => {
	wx(), Wt(), Gw(), lE(), dE = A();
})), pE = o((() => {}));
// ../../../foundation/frontend/src/core/components/AgentCard.tsx
function mE({ label: e }) {
	return /* @__PURE__ */ (0, J.jsx)("span", {
		className: "cortex-agent-card__empty",
		role: "img",
		"aria-label": e
	});
}
function hE({ icon: e, name: t, signal: n }) {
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
			n?.samples ? /* @__PURE__ */ (0, J.jsx)(oE, {
				values: n.samples,
				tone: n.state === "good" ? "active" : "muted",
				label: n.samplesLabel,
				compact: !0
			}) : /* @__PURE__ */ (0, J.jsx)("span", {}),
			/* @__PURE__ */ (0, J.jsx)("span", {
				className: "cortex-agent-card__signal-value",
				children: n?.label ? /* @__PURE__ */ (0, J.jsx)(Vw, {
					state: n.state,
					children: n.age ? `${n.label} · ${n.age}` : n.label
				}) : /* @__PURE__ */ (0, J.jsx)(mE, { label: `${t} not reported` })
			})
		]
	});
	return n ? /* @__PURE__ */ (0, J.jsx)(hS, {
		text: n.tip,
		children: r
	}) : r;
}
function gE({ name: e, provider: t, role: n, activity: r, status: i, statusTip: a, quiet: o, task: s, terminal: c, tools: l, tokensRate: u, tokensTotal: d, context: f, contextHelp: p, unmonitored: m, selected: h, onToggle: g, onOpen: _ }) {
	let v = `Select ${e.agent_id}`;
	return /* @__PURE__ */ (0, J.jsxs)("article", {
		className: "cortex-agent-card",
		"data-selected": h,
		"data-activity": r ?? void 0,
		"data-unmonitored": m ? !0 : void 0,
		children: [/* @__PURE__ */ (0, J.jsx)(lm, {
			state: h ? "staged" : "empty",
			onToggle: g,
			labels: {
				empty: v,
				staged: v,
				done: v
			}
		}), /* @__PURE__ */ (0, J.jsxs)(fw, {
			className: "cortex-agent-card__open",
			onClick: _,
			"aria-label": `${e.agent_id}, ${m ? m.label : r ?? "activity not reported"}`,
			children: [
				/* @__PURE__ */ (0, J.jsxs)("span", {
					className: "cortex-agent-card__head",
					children: [
						/* @__PURE__ */ (0, J.jsx)("span", {
							className: "cortex-agent-card__name",
							children: /* @__PURE__ */ (0, J.jsx)(s_, {
								provider: t,
								children: e.name_agent ?? e.agent_id
							})
						}),
						e.name_instance && /* @__PURE__ */ (0, J.jsx)("span", {
							className: "cortex-agent-card__instance",
							children: e.name_instance
						}),
						m ? /* @__PURE__ */ (0, J.jsx)(hS, {
							text: m.tip,
							children: /* @__PURE__ */ (0, J.jsxs)("span", {
								className: "cortex-agent-card__state cortex-agent-card__unmonitored",
								children: [/* @__PURE__ */ (0, J.jsx)(th, {
									size: 14,
									"aria-hidden": !0
								}), m.label]
							})
						}) : /* @__PURE__ */ (0, J.jsx)(hS, {
							text: a,
							children: /* @__PURE__ */ (0, J.jsxs)("span", {
								className: "cortex-agent-card__state",
								children: [i && /* @__PURE__ */ (0, J.jsx)(Mt, {
									status: i,
									size: 16
								}), o && /* @__PURE__ */ (0, J.jsx)(Vw, {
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
							children: [/* @__PURE__ */ (0, J.jsx)(Ix, { project: e.name_project }), e.name_project]
						}),
						n && /* @__PURE__ */ (0, J.jsx)("span", {
							className: "cortex-agent-card__chip",
							"data-role": n,
							children: n
						}),
						e.name_provider && /* @__PURE__ */ (0, J.jsx)("span", {
							className: "cortex-agent-card__chip",
							children: /* @__PURE__ */ (0, J.jsx)(s_, {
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
					children: [/* @__PURE__ */ (0, J.jsx)(hE, {
						icon: rh,
						name: "Terminal",
						signal: c
					}), (l || c) && /* @__PURE__ */ (0, J.jsx)(hE, {
						icon: ah,
						name: "Tools",
						signal: l
					})]
				}),
				!m && /* @__PURE__ */ (0, J.jsx)(hS, {
					text: p,
					children: /* @__PURE__ */ (0, J.jsxs)("span", {
						className: "cortex-agent-card__context",
						children: [
							/* @__PURE__ */ (0, J.jsx)("span", {
								className: "cortex-agent-card__context-label",
								children: "Context"
							}),
							f.percent !== null && f.display ? /* @__PURE__ */ (0, J.jsxs)(J.Fragment, { children: [/* @__PURE__ */ (0, J.jsx)(uE, {
								label: `Context used ${f.display}`,
								percent: f.percent,
								valueState: f.state
							}), /* @__PURE__ */ (0, J.jsx)(Vw, {
								state: f.state,
								children: f.display
							})] }) : /* @__PURE__ */ (0, J.jsx)(mE, { label: "context used not reported" }),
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
var J, _E = o((() => {
	lh(), cE(), fE(), zx(), l_(), mw(), dm(), Gw(), vS(), zt(), pE(), J = A();
})), vE, yE = o((() => {
	vE = [
		["all", "all"],
		["working", "working"],
		["stalled", "stalled"],
		["idle", "idle"],
		["attention", "needs a look"]
	];
}));
// src/boards/FleetToolbar.tsx
function bE({ filter: e, onFilter: t, motionPaused: n, onToggleMotion: r, allSelected: i, onToggleSelectAll: a, scopeLabel: o, onClearScope: s }) {
	return /* @__PURE__ */ (0, xE.jsxs)("div", {
		className: "cortex-fleet-toolbar",
		children: [
			/* @__PURE__ */ (0, xE.jsx)("span", {
				className: "cortex-overview__subtitle",
				children: "Select an agent to see details"
			}),
			/* @__PURE__ */ (0, xE.jsx)(U, {
				variant: i ? "primary" : "secondary",
				size: "small",
				"aria-pressed": i,
				onClick: a,
				children: i ? "Clear all" : "Select all"
			}),
			o && /* @__PURE__ */ (0, xE.jsx)(U, {
				variant: "secondary",
				size: "small",
				title: o,
				onClick: s,
				children: "All projects"
			}),
			/* @__PURE__ */ (0, xE.jsx)("span", { className: "cortex-fleet-toolbar__spacer" }),
			/* @__PURE__ */ (0, xE.jsx)(U, {
				variant: "quiet",
				size: "small",
				"aria-pressed": n,
				onClick: r,
				children: n ? "Resume motion" : "Pause motion"
			}),
			/* @__PURE__ */ (0, xE.jsx)(pC, {
				label: "Agent filter",
				options: SE,
				value: e,
				onChange: t
			})
		]
	});
}
var xE, SE, CE = o((() => {
	jm(), hC(), yE(), xE = A(), SE = vE.map(([e, t]) => ({
		id: e,
		label: t
	}));
}));
// src/data/fleetDetail.ts
function wE(e) {
	let t = st("agents", "roster", xt)?.items?.find((t) => t.agent_id === e);
	if (t) return jT(t, AT());
	for (let t of lt("agents", "roster")) {
		let n = t.response.items?.find((t) => t.agent_id === e);
		if (n) return jT(n, AT());
	}
	return null;
}
function TE(e, t) {
	let n = st("agents", "tokens", { agent_id: e })?.items?.find((t) => t.agent_id === e) ?? null, r = t === null ? null : st("agents", "readiness", {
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
var EE = o((() => {
	St(), MT();
}));
// src/format/count.ts
function DE(e) {
	return typeof e == "number" ? OE.format(e) : e;
}
var OE, kE = o((() => {
	OE = new Intl.NumberFormat("en-US");
}));
// ../../../foundation/frontend/src/core/components/UnservedNotice.tsx
function AE({ kind: e, children: t, tooltip: n }) {
	return /* @__PURE__ */ (0, ME.jsxs)(j, {
		tone: NE[e],
		utilityIcon: "noCapture",
		className: `cortex-unserved cortex-unserved--${e}`,
		tooltip: n,
		children: [
			/* @__PURE__ */ (0, ME.jsxs)("span", {
				className: "cortex-unserved__lead",
				children: [PE[e], ":"]
			}),
			" ",
			t
		]
	});
}
function jE({ children: e, tooltip: t }) {
	return /* @__PURE__ */ (0, ME.jsx)(j, {
		tone: "warning",
		utilityIcon: "noCapture",
		className: "cortex-unserved cortex-unserved--unserved",
		tooltip: t,
		children: e
	});
}
var ME, NE, PE, FE = o((() => {
	Wt(), _x(), ME = A(), NE = {
		unserved: "warning",
		wrongScope: "warning",
		wrongMeaning: "sodium"
	}, PE = {
		unserved: "UNSERVED",
		wrongScope: "WRONG SCOPE",
		wrongMeaning: "WRONG MEANING"
	};
}));
// src/boards/FleetAgentDetail.tsx
function IE({ label: e, tone: t = "quiet", utilityIcon: n, statusIcon: r, children: i }) {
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
function LE({ label: e, value: t, kind: n, utilityIcon: r }) {
	let i = t != null;
	return /* @__PURE__ */ (0, Y.jsx)(IE, {
		label: e,
		tone: i ? n : "quiet",
		utilityIcon: r,
		children: i ? t : Nh
	});
}
function RE(e) {
	return e === void 0 ? null : e.map((e) => `#${e}`).join(", ") || "none";
}
function zE({ icon: e, title: t }) {
	return /* @__PURE__ */ (0, Y.jsxs)("span", {
		className: "cortex-agent-detail__group-title",
		children: [/* @__PURE__ */ (0, Y.jsx)(Nt, {
			name: e,
			size: 16
		}), /* @__PURE__ */ (0, Y.jsx)("span", { children: t })]
	});
}
function BE(e) {
	return e && typeof e == "object" ? e : null;
}
function VE({ onBack: e, help: t }) {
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
				children: [/* @__PURE__ */ (0, Y.jsx)(Nt, {
					name: "agent",
					size: 14
				}), /* @__PURE__ */ (0, Y.jsx)("span", { children: "Agent detail" })]
			}),
			/* @__PURE__ */ (0, Y.jsx)("span", { className: "cortex-fleet-toolbar__spacer" }),
			t
		]
	});
}
function HE({ agent_id: e, onBack: t, onOpenTask: n }) {
	let r = wE(e);
	if (!r) return /* @__PURE__ */ (0, Y.jsxs)("div", {
		className: "cortex-agent-detail",
		children: [/* @__PURE__ */ (0, Y.jsx)(VE, {
			onBack: t,
			help: /* @__PURE__ */ (0, Y.jsx)(dx, { entryKey: "fleet_detail_overview" })
		}), /* @__PURE__ */ (0, Y.jsx)(f_, {
			title: e,
			children: /* @__PURE__ */ (0, Y.jsxs)(jE, { children: [
				"UNSERVED in capture: no GET /api/synapse/agents?view=roster row for agent_id=",
				e,
				" (config/data/post_api/agents.json)"
			] })
		})]
	});
	let i = TE(e, r.project_path ?? null), a = BE(r), o = i?.tokens ?? null, s = i?.readiness ?? null, c = i?.tasks ?? null, l = RE(r.relief?.task_ids), u = r.activity ?? "not reported", d = r.status ?? "not reported", f = r.lifecycle ?? "not reported", p = r.runtime_presence ?? "not reported", m = r.surface ?? "not reported", h = r.advisor_reachable == null ? Nh : r.advisor_reachable ? "reachable" : "not reachable";
	return /* @__PURE__ */ (0, Y.jsxs)("div", {
		className: "cortex-agent-detail",
		children: [
			/* @__PURE__ */ (0, Y.jsx)(VE, {
				onBack: t,
				help: /* @__PURE__ */ (0, Y.jsx)(dx, {
					entryKey: "fleet_detail_overview",
					served: a
				})
			}),
			/* @__PURE__ */ (0, Y.jsx)(f_, {
				title: r.display_name ?? r.agent_id,
				provider: r.model_provider,
				actions: /* @__PURE__ */ (0, Y.jsxs)(Y.Fragment, { children: [
					/* @__PURE__ */ (0, Y.jsx)(j, {
						tone: Dh(r.activity),
						statusIcon: Oh(r.activity),
						children: /* @__PURE__ */ (0, Y.jsxs)("span", { children: ["Activity: ", u] })
					}),
					/* @__PURE__ */ (0, Y.jsx)(j, {
						tone: kh(r.status),
						statusIcon: Oh(r.status),
						children: /* @__PURE__ */ (0, Y.jsxs)("span", { children: ["Status: ", d] })
					}),
					/* @__PURE__ */ (0, Y.jsx)(dx, {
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
							children: /* @__PURE__ */ (0, Y.jsxs)(s_, {
								provider: r.model_provider,
								size: 16,
								children: ["Provider: ", r.model_provider ?? "not reported"]
							})
						}),
						/* @__PURE__ */ (0, Y.jsx)(j, {
							tone: "violet",
							utilityIcon: jh(r.role),
							children: /* @__PURE__ */ (0, Y.jsxs)("span", { children: ["Role: ", r.role ?? "not reported"] })
						}),
						/* @__PURE__ */ (0, Y.jsxs)(j, {
							tone: "quiet",
							children: [/* @__PURE__ */ (0, Y.jsx)(Ix, { project: mt(r.project_path) }), /* @__PURE__ */ (0, Y.jsxs)("span", {
								className: "cortex-agent-detail__path",
								children: ["Project: ", r.project_path ?? "not reported"]
							})]
						}),
						/* @__PURE__ */ (0, Y.jsx)(j, {
							tone: Ah(r.surface),
							utilityIcon: "terminal",
							children: /* @__PURE__ */ (0, Y.jsxs)("span", { children: ["Surface: ", m] })
						})
					]
				})
			}),
			/* @__PURE__ */ (0, Y.jsxs)(wh, { children: [
				/* @__PURE__ */ (0, Y.jsx)(Ch, { children: /* @__PURE__ */ (0, Y.jsx)(f_, {
					title: /* @__PURE__ */ (0, Y.jsx)(zE, {
						icon: "agent",
						title: "Identity"
					}),
					actions: /* @__PURE__ */ (0, Y.jsx)(dx, {
						entryKey: "fleet_detail_identity",
						served: a
					}),
					children: /* @__PURE__ */ (0, Y.jsxs)("div", {
						className: "cortex-agent-detail__facts",
						children: [
							/* @__PURE__ */ (0, Y.jsx)(IE, {
								label: "Agent ID",
								utilityIcon: "agent",
								children: r.agent_id
							}),
							/* @__PURE__ */ (0, Y.jsx)(IE, {
								label: "Provider",
								utilityIcon: "skill",
								children: /* @__PURE__ */ (0, Y.jsx)(s_, {
									provider: r.model_provider,
									children: r.model_provider ?? "not reported"
								})
							}),
							/* @__PURE__ */ (0, Y.jsx)(LE, {
								label: "Role",
								value: r.role,
								kind: "violet",
								utilityIcon: jh(r.role)
							}),
							/* @__PURE__ */ (0, Y.jsx)(IE, {
								label: "Surface",
								tone: Ah(r.surface),
								utilityIcon: "terminal",
								children: m
							}),
							/* @__PURE__ */ (0, Y.jsx)(IE, {
								label: "Advisor reach",
								tone: r.advisor_reachable ? "ok" : "quiet",
								utilityIcon: "advisor",
								children: h
							})
						]
					})
				}) }),
				/* @__PURE__ */ (0, Y.jsx)(Ch, { children: /* @__PURE__ */ (0, Y.jsx)(f_, {
					title: /* @__PURE__ */ (0, Y.jsx)(zE, {
						icon: "heartbeat",
						title: "Liveness"
					}),
					actions: /* @__PURE__ */ (0, Y.jsx)(dx, {
						entryKey: "fleet_detail_liveness",
						served: s ? {
							...a,
							...BE(s)
						} : a
					}),
					children: /* @__PURE__ */ (0, Y.jsxs)("div", {
						className: "cortex-agent-detail__facts",
						children: [
							/* @__PURE__ */ (0, Y.jsx)(IE, {
								label: "Status",
								tone: kh(r.status),
								statusIcon: Oh(r.status),
								children: d
							}),
							/* @__PURE__ */ (0, Y.jsx)(IE, {
								label: "Lifecycle",
								tone: kh(r.lifecycle),
								utilityIcon: "sync",
								children: f
							}),
							/* @__PURE__ */ (0, Y.jsx)(IE, {
								label: "Runtime presence",
								tone: kh(r.runtime_presence),
								utilityIcon: "heartbeat",
								children: p
							}),
							/* @__PURE__ */ (0, Y.jsx)(LE, {
								label: "Last seen",
								value: r.last_seen_display,
								kind: "frost",
								utilityIcon: "history"
							}),
							s ? /* @__PURE__ */ (0, Y.jsxs)(Y.Fragment, { children: [
								/* @__PURE__ */ (0, Y.jsx)(IE, {
									label: "Readiness",
									tone: s.ready ? "ok" : "warning",
									utilityIcon: "complete",
									children: s.ready ? "ready" : "not ready"
								}),
								/* @__PURE__ */ (0, Y.jsx)(LE, {
									label: "Readiness reason",
									value: s.reason,
									kind: "frost",
									utilityIcon: "evidence"
								}),
								/* @__PURE__ */ (0, Y.jsx)(LE, {
									label: "Reservation",
									value: s.reservation_id,
									kind: "violet",
									utilityIcon: "ownership"
								})
							] }) : /* @__PURE__ */ (0, Y.jsxs)(IE, {
								label: "Readiness",
								tone: "warning",
								utilityIcon: "noCapture",
								children: ["UNSERVED in capture: GET /api/synapse/agents?view=readiness&agent_id=", r.agent_id]
							})
						]
					})
				}) }),
				/* @__PURE__ */ (0, Y.jsx)(Ch, { children: /* @__PURE__ */ (0, Y.jsx)(f_, {
					title: /* @__PURE__ */ (0, Y.jsx)(zE, {
						icon: "task",
						title: "Current work"
					}),
					actions: /* @__PURE__ */ (0, Y.jsx)(dx, {
						entryKey: "fleet_detail_work",
						served: a
					}),
					children: /* @__PURE__ */ (0, Y.jsxs)("div", {
						className: "cortex-agent-detail__facts",
						children: [
							/* @__PURE__ */ (0, Y.jsx)(IE, {
								label: "Activity",
								tone: Dh(r.activity),
								statusIcon: Oh(r.activity),
								children: u
							}),
							/* @__PURE__ */ (0, Y.jsx)(IE, {
								label: "Activity group",
								tone: Dh(r.activity_group),
								utilityIcon: "queue",
								children: r.activity_group ?? "not reported"
							}),
							/* @__PURE__ */ (0, Y.jsx)(LE, {
								label: "Last activity tool",
								value: r.last_activity_tool,
								kind: "frost",
								utilityIcon: "skill"
							}),
							/* @__PURE__ */ (0, Y.jsx)(LE, {
								label: "Activity reason",
								value: r.activity_reason?.summary,
								kind: Dh(r.activity),
								utilityIcon: "evidence"
							}),
							/* @__PURE__ */ (0, Y.jsx)(LE, {
								label: "Activity task",
								value: r.activity_reason?.task_id == null ? null : `#${r.activity_reason.task_id}`,
								kind: "violet",
								utilityIcon: "task"
							}),
							/* @__PURE__ */ (0, Y.jsx)(LE, {
								label: "Held tasks",
								value: l,
								kind: "violet",
								utilityIcon: "ownership"
							})
						]
					})
				}) }),
				/* @__PURE__ */ (0, Y.jsx)(Ch, { children: /* @__PURE__ */ (0, Y.jsx)(f_, {
					title: /* @__PURE__ */ (0, Y.jsx)(zE, {
						icon: "docs",
						title: "Version"
					}),
					actions: /* @__PURE__ */ (0, Y.jsx)(dx, {
						entryKey: "fleet_detail_version",
						served: a
					}),
					children: /* @__PURE__ */ (0, Y.jsxs)("div", {
						className: "cortex-agent-detail__facts",
						children: [
							/* @__PURE__ */ (0, Y.jsx)(LE, {
								label: "Running version",
								value: r.running_version,
								kind: "violet",
								utilityIcon: "docs"
							}),
							/* @__PURE__ */ (0, Y.jsx)(LE, {
								label: "Seat key",
								value: r.seat_key,
								kind: "quiet",
								utilityIcon: "ownership"
							}),
							/* @__PURE__ */ (0, Y.jsx)(LE, {
								label: "Instance",
								value: r.instance_no,
								kind: "violet",
								utilityIcon: "agent"
							}),
							/* @__PURE__ */ (0, Y.jsx)(LE, {
								label: "Diverged count",
								value: r.diverged_count,
								kind: "violet",
								utilityIcon: "evidence"
							})
						]
					})
				}) })
			] }),
			/* @__PURE__ */ (0, Y.jsx)(f_, {
				title: /* @__PURE__ */ (0, Y.jsx)(zE, {
					icon: "tokens",
					title: "Observed work and tokens"
				}),
				actions: /* @__PURE__ */ (0, Y.jsxs)(Y.Fragment, { children: [/* @__PURE__ */ (0, Y.jsx)(j, {
					tone: o ? "frost" : "warning",
					utilityIcon: o ? "tokens" : "noCapture",
					children: o ? "captured post_api" : "UNSERVED for seat"
				}), /* @__PURE__ */ (0, Y.jsx)(dx, {
					entryKey: "fleet_detail_tokens",
					served: BE(o)
				})] }),
				children: o ? /* @__PURE__ */ (0, Y.jsxs)(wh, { children: [
					/* @__PURE__ */ (0, Y.jsx)(Ch, { children: /* @__PURE__ */ (0, Y.jsx)(LE, {
						label: "Assigned total tokens",
						value: DE(o.assigned_total_tokens_observed_sum),
						kind: "frost",
						utilityIcon: "tokens"
					}) }),
					/* @__PURE__ */ (0, Y.jsx)(Ch, { children: /* @__PURE__ */ (0, Y.jsx)(LE, {
						label: "Assigned output tokens",
						value: DE(o.assigned_output_tokens_observed_sum),
						kind: "frost",
						utilityIcon: "tokens"
					}) }),
					/* @__PURE__ */ (0, Y.jsx)(Ch, { children: /* @__PURE__ */ (0, Y.jsx)(LE, {
						label: "Tasks worked",
						value: o.tasks_worked,
						kind: "violet",
						utilityIcon: "task"
					}) }),
					/* @__PURE__ */ (0, Y.jsx)(Ch, { children: /* @__PURE__ */ (0, Y.jsx)(LE, {
						label: "Tasks resolved",
						value: o.tasks_resolved,
						kind: "violet",
						utilityIcon: "complete"
					}) }),
					/* @__PURE__ */ (0, Y.jsx)(Ch, { children: /* @__PURE__ */ (0, Y.jsx)(LE, {
						label: "Tasks reviewed",
						value: o.tasks_reviewed,
						kind: "violet",
						utilityIcon: "reviewer"
					}) }),
					/* @__PURE__ */ (0, Y.jsx)(Ch, { children: /* @__PURE__ */ (0, Y.jsx)(LE, {
						label: "Rework submissions",
						value: o.rework_submissions,
						kind: "violet",
						utilityIcon: "reviewAttempts"
					}) }),
					/* @__PURE__ */ (0, Y.jsx)(Ch, { children: /* @__PURE__ */ (0, Y.jsx)(LE, {
						label: "Work submissions",
						value: o.work_submissions,
						kind: "violet",
						utilityIcon: "evidence"
					}) }),
					/* @__PURE__ */ (0, Y.jsx)(Ch, { children: /* @__PURE__ */ (0, Y.jsx)(LE, {
						label: "Active work seconds",
						value: DE(o.active_work_seconds ?? null),
						kind: "violet",
						utilityIcon: "history"
					}) })
				] }) : /* @__PURE__ */ (0, Y.jsxs)(jE, { children: [
					"UNSERVED in capture: GET /api/synapse/agents?view=tokens&agent_id=",
					r.agent_id,
					" (config/data/post_api/agents.json)"
				] })
			}),
			/* @__PURE__ */ (0, Y.jsxs)(wh, { children: [/* @__PURE__ */ (0, Y.jsx)(Ch, { children: /* @__PURE__ */ (0, Y.jsx)(f_, {
				title: /* @__PURE__ */ (0, Y.jsx)(zE, {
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
				}), /* @__PURE__ */ (0, Y.jsx)(dx, {
					entryKey: "fleet_detail_tasks",
					served: c ? {
						returned: c.returned,
						total: c.total,
						complete: c.complete
					} : null
				})] }),
				children: c ? /* @__PURE__ */ (0, Y.jsxs)("div", {
					className: "cortex-agent-detail__list",
					children: [c.items.map((e) => /* @__PURE__ */ (0, Y.jsxs)(fw, {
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
								tone: kh(e.status),
								statusIcon: Oh(e.status),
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
				}) : /* @__PURE__ */ (0, Y.jsxs)(jE, { children: [
					"UNSERVED in capture: GET /api/synapse/tasks?view=list&project_path=",
					r.project_path ?? "not reported",
					"&owner_id=",
					r.agent_id,
					" (config/data/post_api/tasks.json)"
				] })
			}) }), /* @__PURE__ */ (0, Y.jsx)(Ch, { children: /* @__PURE__ */ (0, Y.jsx)(f_, {
				title: /* @__PURE__ */ (0, Y.jsx)(zE, {
					icon: "thread",
					title: "Recent thread activity"
				}),
				actions: /* @__PURE__ */ (0, Y.jsx)(dx, { entryKey: "fleet_detail_thread" }),
				children: /* @__PURE__ */ (0, Y.jsxs)(jE, { children: [
					"UNSERVED: no grouped read serves both directions of this seat's thread activity. GET /api/synapse/thread?view=messages&sender_id=",
					r.agent_id,
					" returns authored posts only and is not captured (config/data/post_api/messages.json)."
				] })
			}) })] })
		]
	});
}
var Y, UE = o((() => {
	jm(), Wt(), h_(), Eh(), zt(), EE(), St(), kE(), Bh(), gx(), FE(), zx(), l_(), mw(), Y = A();
})), WE = o((() => {}));
// ../../../foundation/frontend/src/core/components/SelectionList.tsx
function GE({ label: e, items: t, onRemove: n }) {
	return /* @__PURE__ */ (0, KE.jsx)("ul", {
		className: "cortex-selection-list",
		"aria-label": e,
		children: t.map((e) => /* @__PURE__ */ (0, KE.jsxs)("li", {
			className: "cortex-selection-list__row",
			style: e.accent ? { "--selection-ink": e.accent } : void 0,
			children: [
				e.mark !== void 0 && /* @__PURE__ */ (0, KE.jsx)("span", {
					className: "cortex-selection-list__mark",
					children: e.mark
				}),
				/* @__PURE__ */ (0, KE.jsxs)("span", {
					className: "cortex-selection-list__body",
					children: [/* @__PURE__ */ (0, KE.jsx)("span", {
						className: "cortex-selection-list__name",
						children: e.name
					}), e.detail !== void 0 && e.detail !== "" && /* @__PURE__ */ (0, KE.jsx)("span", {
						className: "cortex-selection-list__detail",
						children: e.detail
					})]
				}),
				e.note !== void 0 && e.note !== "" && /* @__PURE__ */ (0, KE.jsx)(j, {
					tone: e.noteTone ?? "quiet",
					className: "cortex-selection-list__note",
					children: e.note
				}),
				n && /* @__PURE__ */ (0, KE.jsx)(hS, {
					text: `Remove ${e.name}`,
					children: /* @__PURE__ */ (0, KE.jsx)(U, {
						compact: !0,
						iconOnly: !0,
						variant: "quiet",
						"aria-label": `Remove ${e.name}`,
						onClick: () => n(e.id),
						children: /* @__PURE__ */ (0, KE.jsx)(sh, { "aria-hidden": "true" })
					})
				})
			]
		}, e.id))
	});
}
var KE, qE = o((() => {
	lh(), jm(), Wt(), vS(), WE(), KE = A();
}));
// src/boards/FleetCommandDialog.tsx
function JE(e) {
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
function YE({ action: e, agents: t, options: n, onRemove: r, onClose: i, onEscapeDismiss: a }) {
	let [o, s] = (0, XE.useState)(null), [c, l] = (0, XE.useState)(""), [u, d] = (0, XE.useState)(!1), [f, p] = (0, XE.useState)(!1), m = e.id === "skill" || e.id === "command" || e.id === "mcp" ? n?.[e.id] : void 0, h = m?.items.find((e) => e.option_name === o) ?? null, g = n?.activity_reason?.code === "showcase_sample" && m !== void 0, _ = t.length, v = _ === 1 ? t[0].display_name ?? t[0].agent_id : `${_} agents`, y = t.map((t) => {
		let n = kt(t.model_provider);
		return {
			id: t.agent_id,
			name: t.display_name ?? t.agent_id,
			mark: n ? /* @__PURE__ */ (0, ZE.jsx)(jt, {
				provider: n,
				size: 24
			}) : void 0,
			accent: At(t.model_provider) ?? void 0,
			detail: t.role ?? "not reported",
			...e.id === "relieve" ? JE(t) : { note: t.activity ?? void 0 }
		};
	}), b = m !== void 0, x = _ > 0 && (b ? h !== null : c.trim() !== ""), S = e.id === "relieve" ? u ? `Confirm relieve ${v}` : `Relieve ${v}` : e.id === "whisper" ? `Whisper to ${v}` : h ? `Send ${h.option_name} to ${v}` : `Send to ${v}`;
	function C() {
		x && (e.id === "relieve" && !u ? d(!0) : p(!0));
	}
	return /* @__PURE__ */ (0, ZE.jsxs)(SS, {
		open: !0,
		layout: "custom",
		contentInOverlay: !0,
		wrapFromPanel: !0,
		title: e.label,
		className: "cortex-task-action__dialog cortex-fleet-command",
		overlayClassName: "cortex-task-action__overlay",
		onClose: i,
		onEscapeDismiss: a,
		children: [/* @__PURE__ */ (0, ZE.jsx)(xS, {
			title: e.label,
			eyebrow: `Agent command · ${_} selected`,
			onClose: i,
			notice: g ? /* @__PURE__ */ (0, ZE.jsx)(j, {
				tone: "warning",
				children: "Sample options"
			}) : void 0
		}), f ? /* @__PURE__ */ (0, ZE.jsxs)(ZE.Fragment, { children: [/* @__PURE__ */ (0, ZE.jsxs)("p", {
			className: "cortex-fleet-command__result",
			role: "status",
			children: [
				e.label,
				" prepared for ",
				v,
				h ? `: ${h.option_name}` : "",
				". This is the showcase, so no command was sent."
			]
		}), /* @__PURE__ */ (0, ZE.jsx)("div", {
			className: "cortex-task-action__buttons",
			children: /* @__PURE__ */ (0, ZE.jsx)(U, {
				variant: "primary",
				size: "small",
				onClick: i,
				children: "Close"
			})
		})] }) : /* @__PURE__ */ (0, ZE.jsxs)(ZE.Fragment, { children: [
			/* @__PURE__ */ (0, ZE.jsxs)("section", {
				className: "cortex-fleet-command__section",
				"aria-label": "Sends to",
				children: [/* @__PURE__ */ (0, ZE.jsx)("span", {
					className: "cortex-field-label",
					children: "Sends to"
				}), _ ? /* @__PURE__ */ (0, ZE.jsx)(GE, {
					label: `${e.label} goes to`,
					items: y,
					onRemove: r
				}) : /* @__PURE__ */ (0, ZE.jsx)(vx, {
					status: "empty",
					detail: "Select agents on the board to send this command."
				})]
			}),
			b && /* @__PURE__ */ (0, ZE.jsxs)("section", {
				className: "cortex-fleet-command__section",
				"aria-label": $E[e.id],
				children: [
					/* @__PURE__ */ (0, ZE.jsx)("span", {
						className: "cortex-field-label",
						children: $E[e.id]
					}),
					m.items.length === 0 ? /* @__PURE__ */ (0, ZE.jsx)(vx, {
						status: "empty",
						detail: `The ${QE[e.id]} returned no options.`
					}) : /* @__PURE__ */ (0, ZE.jsx)(AC, {
						label: $E[e.id] ?? e.label,
						className: "cortex-fleet-command__options",
						children: m.items.map((e) => /* @__PURE__ */ (0, ZE.jsx)(jC, {
							label: e.option_name,
							detail: e.option_detail ?? void 0,
							description: e.option_description || void 0,
							tooltip: e.option_description || void 0,
							selected: o === e.option_name,
							onClick: () => s(e.option_name)
						}, e.option_name))
					}),
					h?.takes_argument && /* @__PURE__ */ (0, ZE.jsxs)("label", {
						className: "cortex-task-action__field",
						children: [/* @__PURE__ */ (0, ZE.jsx)("span", {
							className: "cortex-field-label",
							children: "Argument (optional)"
						}), /* @__PURE__ */ (0, ZE.jsx)(dh, {
							value: c,
							onChange: (e) => l(e.target.value)
						})]
					})
				]
			}),
			!b && (e.id === "skill" || e.id === "command" || e.id === "mcp") && /* @__PURE__ */ (0, ZE.jsx)(vx, {
				status: "unavailable",
				detail: `No ${QE[e.id]} is supplied.`
			}),
			(e.id === "whisper" || e.id === "relieve") && /* @__PURE__ */ (0, ZE.jsxs)("label", {
				className: "cortex-task-action__field",
				children: [/* @__PURE__ */ (0, ZE.jsx)("span", {
					className: "cortex-field-label",
					children: e.id === "relieve" ? "Reason" : "Message"
				}), /* @__PURE__ */ (0, ZE.jsx)(fh, {
					rows: 3,
					value: c,
					"aria-required": "true",
					onChange: (e) => {
						l(e.target.value), d(!1);
					}
				})]
			}),
			u && /* @__PURE__ */ (0, ZE.jsxs)("p", {
				className: "cortex-task-action__note",
				role: "status",
				"data-tone": "critical",
				children: [
					"Press again to relieve ",
					v,
					"."
				]
			}),
			/* @__PURE__ */ (0, ZE.jsxs)("div", {
				className: "cortex-task-action__buttons",
				children: [/* @__PURE__ */ (0, ZE.jsx)(U, {
					variant: "quiet",
					size: "small",
					onClick: i,
					children: "Cancel"
				}), /* @__PURE__ */ (0, ZE.jsx)(U, {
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
var XE, ZE, QE, $E, eD = o((() => {
	XE = /* @__PURE__ */ u(m(), 1), jm(), NC(), bx(), TS(), _h(), Wt(), qE(), zt(), Bh(), l_(), ZE = A(), QE = {
		skill: "skill list",
		command: "slash command list",
		mcp: "MCP server list"
	}, $E = {
		skill: "Choose a skill",
		command: "Choose a slash command",
		mcp: "Choose an MCP server to reload"
	};
}));
// src/data/commandOptions.ts
function tD() {
	return st("agents", "command-options");
}
var nD = o((() => {
	St();
}));
// ../../../foundation/frontend/src/core/format/age.ts
function rD(e) {
	if (e == null || Number.isNaN(Number(e))) return Tt;
	let t = Math.max(0, Math.floor(Number(e)));
	if (t < 60) return `${t}s ago`;
	let n = Math.floor(t / 60);
	if (n < 60) return `${n}m ago`;
	let r = Math.floor(n / 60);
	if (r < 24) return n % 60 ? `${r}h ${n % 60}m ago` : `${r}h ago`;
	let i = Math.floor(r / 24);
	return r % 24 ? `${i}d ${r % 24}h ago` : `${i}d ago`;
}
var iD = o((() => {
	Et();
})), aD = o((() => {}));
// ../../../foundation/frontend/src/core/components/SnapshotStamp.tsx
function oD({ capturedAt: e, ageSeconds: t = null }) {
	return e ? /* @__PURE__ */ (0, sD.jsxs)("span", {
		className: "cortex-snapshot-stamp",
		title: "When this snapshot was read. Raw columns: captured_at_local, captured_age_seconds",
		children: [
			"captured ",
			e,
			t != null && /* @__PURE__ */ (0, sD.jsxs)(sD.Fragment, { children: [" · ", rD(t)] })
		]
	}) : /* @__PURE__ */ (0, sD.jsx)("span", {
		className: "cortex-snapshot-stamp",
		"data-state": "missing",
		children: "capture time not reported"
	});
}
var sD, cD = o((() => {
	iD(), aD(), sD = A();
}));
// src/boards/FleetBoard.tsx
function lD(e) {
	return [
		e.activity ?? "not reported",
		e.activity_reason?.summary,
		`last seen ${e.last_seen_display ?? "not reported"}`
	].filter(Boolean).join(" · ");
}
function uD({ roster: e, rosterViews: t, scope: n, initialAgent: r = null, onClearScope: i, onOpenTask: a, onClose: o }) {
	let [s, c] = (0, dD.useState)(r), [l, u] = (0, dD.useState)(n?.activity ?? "all"), [d, f] = (0, dD.useState)(!1), p = t[NT(l, n?.project_path ?? null)], m = l === "all" && n === null ? e : null, h = m ? [{
		project_path: "",
		display_name: "Online at capture",
		items: m.items
	}] : p?.groups ?? [], g = m ?? p, [_, v] = (0, dD.useState)(() => /* @__PURE__ */ new Map()), [y, b] = (0, dD.useState)(null), x = h.flatMap((e) => e.items), S = x.length > 0 && x.every((e) => _.has(e.agent_id));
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
	return s ? /* @__PURE__ */ (0, fD.jsx)(HE, {
		agent_id: s.agent_id,
		onBack: () => c(null),
		onOpenTask: a
	}) : /* @__PURE__ */ (0, fD.jsxs)(fD.Fragment, { children: [
		/* @__PURE__ */ (0, fD.jsx)(bE, {
			filter: l,
			onFilter: u,
			motionPaused: d,
			onToggleMotion: () => f((e) => !e),
			allSelected: S,
			onToggleSelectAll: C,
			scopeLabel: n ? ht(n.project_path) : null,
			onClearScope: i
		}),
		/* @__PURE__ */ (0, fD.jsxs)("span", {
			className: "cortex-watch-overview__scope",
			role: "status",
			children: [/* @__PURE__ */ (0, fD.jsx)("span", { className: "cortex-watch-overview__scope-mark" }), ht(n?.project_path ?? null)]
		}),
		/* @__PURE__ */ (0, fD.jsxs)("div", {
			className: "cortex-fleet",
			"data-motion": d ? "paused" : "running",
			children: [g && /* @__PURE__ */ (0, fD.jsxs)("span", {
				className: "cortex-overview__subtitle",
				role: "status",
				children: [
					g.available === void 0 ? `${g.returned ?? 0} agents returned` : `${g.returned ?? 0} of ${g.available} agents returned`,
					g.complete ? "" : g.available === void 0 ? ", the total is not verified" : ", more available",
					" · ",
					/* @__PURE__ */ (0, fD.jsx)(oD, {
						capturedAt: g.captured_at_local,
						ageSeconds: g.captured_age_seconds
					})
				]
			}), h.map((e) => /* @__PURE__ */ (0, fD.jsxs)("section", {
				className: "cortex-overview__group",
				"aria-label": e.display_name ?? e.project_path,
				children: [/* @__PURE__ */ (0, fD.jsxs)("div", {
					className: "cortex-overview__group-head",
					children: [
						/* @__PURE__ */ (0, fD.jsx)(Ix, { project: e.display_name }),
						/* @__PURE__ */ (0, fD.jsx)("span", {
							className: "cortex-overview__group-name",
							children: e.display_name ?? e.project_path
						}),
						/* @__PURE__ */ (0, fD.jsx)("span", { className: "cortex-overview__rule" })
					]
				}), /* @__PURE__ */ (0, fD.jsx)(wh, { children: e.items.map((e) => /* @__PURE__ */ (0, fD.jsx)(Ch, {
					size: "normal",
					children: /* @__PURE__ */ (0, fD.jsx)(gE, {
						name: e,
						provider: e.model_provider,
						role: e.role,
						activity: e.activity,
						status: Oh(e.activity) ?? Oh(e.status),
						statusTip: lD(e),
						quiet: e.quiet_display ? {
							display: e.quiet_display,
							state: Bw(e.quiet_value_state)
						} : null,
						task: e.activity_reason?.task_id == null ? null : {
							id: e.activity_reason.task_id,
							status: e.task_status ?? null,
							reviews: e.task_review_attempts ?? null
						},
						terminal: e.terminal_movement_state ? {
							label: e.terminal_movement_label ?? null,
							age: e.terminal_movement_age_display ?? null,
							state: Bw(e.terminal_movement_value_state),
							samples: e.terminal_frame_samples ?? null,
							samplesLabel: "Terminal frame changes over the last two minutes, one bar per 15-second sample",
							tip: `Terminal: whether the tmux frame changed, from the terminal watcher's terminal_movement_state. ${e.terminal_movement_label ?? ""} ${e.terminal_movement_age_display ?? ""}`.trim()
						} : null,
						tools: e.tool_activity_state ? {
							label: e.tool_activity_label ?? null,
							age: e.tool_activity_age_display ?? null,
							state: Bw(e.tool_activity_value_state),
							samples: e.tool_call_samples ?? null,
							samplesLabel: "Tool calls over the last two minutes, one bar per 15-second sample",
							tip: `Tools: whether the seat made a tool call, from tool_activity_state.${e.tool_last_name ? ` Last tool ${e.tool_last_name}.` : ""}`
						} : null,
						tokensRate: e.tokens_per_minute_display ?? null,
						tokensTotal: e.tokens_total_display ?? null,
						context: {
							percent: e.context_used_percent ?? null,
							display: e.context_used_percent_display ?? null,
							state: Bw(e.context_used_percent_value_state)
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
		!m && p === void 0 && /* @__PURE__ */ (0, fD.jsx)("p", {
			className: "cortex-overview__empty",
			children: "No roster response is supplied for this selection."
		}),
		!m && p !== void 0 && h.length === 0 && /* @__PURE__ */ (0, fD.jsxs)("p", {
			className: "cortex-overview__empty",
			children: [
				"The roster response for this selection returned no agents",
				p.complete ? "" : ", and does not verify that there are none",
				"."
			]
		}),
		m && m.items.length === 0 && /* @__PURE__ */ (0, fD.jsxs)("p", {
			className: "cortex-overview__empty",
			children: [
				"The roster response returned no agents",
				m.complete ? "" : ", and does not verify that there are none",
				"."
			]
		}),
		/* @__PURE__ */ (0, fD.jsxs)("div", {
			className: "cortex-agent-actions",
			"aria-label": "Agent controls",
			children: [/* @__PURE__ */ (0, fD.jsx)("span", { children: _.size ? `${_.size} selected for commands` : "Select agents to open commands" }), _.size > 0 && /* @__PURE__ */ (0, fD.jsxs)(fD.Fragment, { children: [pD.map((e) => /* @__PURE__ */ (0, fD.jsx)(U, {
				variant: "secondary",
				size: "small",
				onClick: () => b(e),
				children: e.label
			}, e.id)), /* @__PURE__ */ (0, fD.jsx)(U, {
				variant: "quiet",
				size: "small",
				onClick: () => v(/* @__PURE__ */ new Map()),
				children: "Clear selection"
			})] })]
		}),
		y && /* @__PURE__ */ (0, fD.jsx)(YE, {
			action: y,
			agents: [..._.values()],
			options: mD,
			onRemove: T,
			onClose: () => b(null),
			onEscapeDismiss: o
		}, y.id)
	] });
}
var dD, fD, pD, mD, hD = o((() => {
	dD = /* @__PURE__ */ u(m(), 1), zx(), _E(), jm(), Eh(), CE(), UE(), eD(), nD(), a_(), LT(), Bh(), cD(), Gw(), St(), fD = A(), pD = i_.strings.fleet.actions, mD = tD();
}));
// src/data/activeProjects.ts
function gD() {
	let e = pt();
	if (e.length === 0 && lt("projects", "list").length === 0) return null;
	let t = PT();
	return e.filter((e) => t[e.project_path] !== void 0).map((e) => ({
		project_path: e.project_path,
		display_name: e.display_name,
		active_agents: e.active_agents ?? null,
		project_color: Fx(e.display_name ?? e.project_path),
		group_counts: t[e.project_path]?.group_counts ?? [],
		agents: t[e.project_path]?.items ?? []
	}));
}
var _D = o((() => {
	zx(), St(), LT();
}));
// src/format/duration.ts
function vD(e) {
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
var yD = o((() => {})), bD, xD, SD = o((() => {
	bD = [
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
	], xD = [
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
function CD({ column: e, value: t, tone: n = "quiet" }) {
	return /* @__PURE__ */ (0, X.jsx)(j, {
		tone: t === null ? "quiet" : n,
		role: "cell",
		dataLabel: e.label,
		children: t ?? "not reported"
	});
}
function wD(e, t) {
	return e === null || t === null ? null : `${e} of ${t}`;
}
function TD({ card: e, summary: t }) {
	let n = t?.[e.field] ?? null, r = e.band ? t?.[e.band] ?? null : null, i = n === null ? null : e.percent ? `${n}%` : typeof n == "number" ? DE(n) : n;
	return /* @__PURE__ */ (0, X.jsxs)("article", {
		className: "status-card status-card--idle",
		children: [/* @__PURE__ */ (0, X.jsxs)("div", {
			className: "status-card__head",
			children: [/* @__PURE__ */ (0, X.jsxs)("span", {
				className: "cortex-perf__name",
				children: [/* @__PURE__ */ (0, X.jsx)(Nt, {
					name: e.utility,
					size: 16
				}), /* @__PURE__ */ (0, X.jsx)("span", { children: e.label })]
			}), /* @__PURE__ */ (0, X.jsx)(dx, {
				entryKey: e.help,
				served: t === null ? void 0 : {
					[e.field]: n,
					...e.band ? { [e.band]: r } : {}
				}
			})]
		}), t === null ? /* @__PURE__ */ (0, X.jsx)(jE, { children: "not served" }) : /* @__PURE__ */ (0, X.jsx)(j, {
			tone: i === null ? "quiet" : e.band ? Mh(typeof r == "string" ? r : null) : "violet",
			children: i ?? "not reported"
		})]
	});
}
function ED({ column: e }) {
	return /* @__PURE__ */ (0, X.jsxs)("span", {
		role: "columnheader",
		className: "cortex-perf__name",
		children: [
			e.status ? /* @__PURE__ */ (0, X.jsx)(Mt, { status: e.status }) : /* @__PURE__ */ (0, X.jsx)(Nt, {
				name: e.utility ?? "agent",
				size: 16
			}),
			/* @__PURE__ */ (0, X.jsx)("span", { children: e.label }),
			/* @__PURE__ */ (0, X.jsx)(dx, { entryKey: e.help })
		]
	});
}
function DD({ row: e }) {
	return /* @__PURE__ */ (0, X.jsx)("article", {
		className: "cortex-row cortex-metric-list__row cortex-perf__row",
		role: "row",
		"data-plain": "",
		children: /* @__PURE__ */ (0, X.jsx)("div", {
			className: "cortex-metric-list__jamb",
			children: /* @__PURE__ */ (0, X.jsxs)("div", {
				className: "cortex-metric-list__face cortex-metric-list__values",
				style: kD,
				children: [
					/* @__PURE__ */ (0, X.jsx)(j, {
						tone: "quiet",
						className: "cortex-popout__nowrap",
						role: "cell",
						dataLabel: AD.label,
						children: /* @__PURE__ */ (0, X.jsx)(s_, {
							provider: e.model_provider,
							children: e.agent_persona ?? "not reported"
						})
					}),
					/* @__PURE__ */ (0, X.jsxs)(j, {
						tone: e.output_tokens_per_resolved_task === null ? "quiet" : "frost",
						className: "cortex-perf__meter-cell",
						role: "cell",
						dataLabel: jD.label,
						children: [e.output_per_task_pct_of_max !== null && /* @__PURE__ */ (0, X.jsx)(uE, {
							percent: e.output_per_task_pct_of_max,
							label: "Output tokens per resolved task"
						}), /* @__PURE__ */ (0, X.jsx)("span", {
							className: "cortex-popout__score-value",
							children: DE(e.output_tokens_per_resolved_task) ?? "not reported"
						})]
					}),
					/* @__PURE__ */ (0, X.jsx)(CD, {
						column: MD,
						value: wD(e.tasks_resolved, e.tasks_measured),
						tone: "violet"
					}),
					/* @__PURE__ */ (0, X.jsx)(CD, {
						column: ND,
						value: e.first_pass_pct === null ? null : wD(`${e.first_pass_pct}%`, e.tasks_reviewed),
						tone: Mh(e.first_pass_band)
					}),
					/* @__PURE__ */ (0, X.jsx)(CD, {
						column: PD,
						value: vD(e.median_held_time_resolved)
					}),
					/* @__PURE__ */ (0, X.jsx)(CD, {
						column: FD,
						value: e.no_task_output_pct === null ? null : `${e.no_task_output_pct}%`,
						tone: Mh(e.no_task_band)
					}),
					/* @__PURE__ */ (0, X.jsx)(CD, {
						column: ID,
						value: e.rework_submissions,
						tone: "violet"
					})
				]
			})
		})
	});
}
function OD() {
	let e = dt("agents", "scoreboard"), t = dt("agents", "scoreboard-summary")?.items?.[0] ?? null, n = {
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
				children: bD.map((e) => /* @__PURE__ */ (0, X.jsx)(TD, {
					card: e,
					summary: t
				}, e.label))
			}),
			t === null && /* @__PURE__ */ (0, X.jsx)(jE, { children: "UNSERVED in capture: no GET /api/synapse/agents?view=scoreboard-summary response (config/data/post_api/agents.json)" }),
			/* @__PURE__ */ (0, X.jsxs)("div", {
				className: "cortex-popout__section-head",
				children: [
					/* @__PURE__ */ (0, X.jsxs)("span", {
						className: "cortex-perf__name",
						children: [/* @__PURE__ */ (0, X.jsx)(Nt, {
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
					/* @__PURE__ */ (0, X.jsx)(dx, {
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
						style: kD,
						children: xD.map(LD)
					}),
					e.items.map(RD),
					e.returned === 0 && /* @__PURE__ */ (0, X.jsx)(j, {
						tone: "quiet",
						children: "0 rows returned"
					})
				]
			}) : /* @__PURE__ */ (0, X.jsx)(jE, { children: "UNSERVED in capture: no GET /api/synapse/agents?view=scoreboard response (config/data/post_api/agents.json)" })
		]
	});
}
var X, kD, AD, jD, MD, ND, PD, FD, ID, LD, RD, zD = o((() => {
	Wt(), zt(), fE(), St(), kE(), yD(), Bh(), gx(), SD(), FE(), l_(), X = A(), kD = { "--cortex-metric-list-columns": "minmax(12rem, 1.8fr) minmax(11rem, 1.8fr) repeat(5, minmax(0, 1fr))" }, [AD, jD, MD, ND, PD, FD, ID] = xD, LD = (e) => /* @__PURE__ */ (0, X.jsx)(ED, { column: e }, e.label), RD = (e) => /* @__PURE__ */ (0, X.jsx)(DD, { row: e }, `${e.agent_persona}:${e.model_provider}`);
}));
// src/boards/SystemBoard.tsx
function BD({ services: e }) {
	return /* @__PURE__ */ (0, VD.jsxs)("section", {
		"aria-label": "Services",
		className: "cortex-row-list",
		children: [
			/* @__PURE__ */ (0, VD.jsx)("div", {
				className: "cortex-popout__section-head",
				children: /* @__PURE__ */ (0, VD.jsx)("h2", {
					className: "cortex-popout__section-title",
					children: "Services"
				})
			}),
			/* @__PURE__ */ (0, VD.jsx)("div", {
				className: "cortex-row-bar",
				role: "toolbar",
				"aria-label": "Service actions",
				children: /* @__PURE__ */ (0, VD.jsx)("span", {
					className: "cortex-row-bar__line",
					children: "Service controls are unavailable in this local view."
				})
			}),
			e.map((e) => /* @__PURE__ */ (0, VD.jsx)("article", {
				className: "cortex-row cortex-data-board-row",
				"data-plain": "",
				children: /* @__PURE__ */ (0, VD.jsxs)("div", {
					className: "cortex-row__main",
					children: [/* @__PURE__ */ (0, VD.jsx)("div", {
						className: "cortex-row__head cortex-popout__row-head",
						children: /* @__PURE__ */ (0, VD.jsxs)("div", {
							className: "cortex-row__chips",
							children: [/* @__PURE__ */ (0, VD.jsxs)(j, { children: ["● ", e.status ?? "Not reported"] }), /* @__PURE__ */ (0, VD.jsx)("span", {
								className: "cortex-row__title cortex-popout__row-title",
								children: e.name
							})]
						})
					}), /* @__PURE__ */ (0, VD.jsxs)("div", {
						className: "cortex-popout__row-tags",
						children: [e.transport && /* @__PURE__ */ (0, VD.jsx)(j, {
							tone: "frost",
							children: e.transport
						}), e.memory_mb != null && /* @__PURE__ */ (0, VD.jsxs)(j, {
							tone: "quiet",
							children: [e.memory_mb, " MB"]
						})]
					})]
				})
			}, e.id)),
			e.length === 0 && /* @__PURE__ */ (0, VD.jsx)("p", {
				className: "cortex-overview__empty",
				children: "No services available."
			})
		]
	});
}
var VD, HD = o((() => {
	Wt(), VD = A();
}));
// src/boards/ProjectLanes.tsx
function UD({ projects: e, rosterViews: t, messageViews: n, onOpen: r, onOpenAgent: i, onRespond: a }) {
	return /* @__PURE__ */ (0, WD.jsxs)("main", {
		className: "cortex-lanes",
		"aria-label": "Threads by project",
		children: [e.length === 0 && /* @__PURE__ */ (0, WD.jsx)("p", {
			className: "cortex-overview__empty",
			children: "Project lanes are not supplied by this capture."
		}), e.map((e) => {
			let o = t[NT("all", e.project_path)], s = n[g_("all", "newest", e.project_path, null)];
			return /* @__PURE__ */ (0, WD.jsxs)("section", {
				className: "cortex-lane",
				style: { "--lane-hue": e.project_color },
				children: [
					/* @__PURE__ */ (0, WD.jsxs)("header", {
						className: "cortex-lane__header",
						children: [/* @__PURE__ */ (0, WD.jsxs)("div", { children: [/* @__PURE__ */ (0, WD.jsx)("h2", {
							title: e.project_path,
							children: e.display_name
						}), /* @__PURE__ */ (0, WD.jsx)(U, {
							variant: "quiet",
							size: "small",
							onClick: () => r(e.project_path),
							children: "Open in stream"
						})] }), /* @__PURE__ */ (0, WD.jsxs)("span", { children: ["active agents: ", e.active_agents ?? "not reported"] })]
					}),
					/* @__PURE__ */ (0, WD.jsxs)("div", {
						className: "cortex-lane__agents",
						children: [o === void 0 && /* @__PURE__ */ (0, WD.jsx)("p", { children: "No roster response is supplied for this project." }), o?.groups.map((t) => t.items.map((t) => /* @__PURE__ */ (0, WD.jsxs)(fw, {
							className: "cortex-lane__agent",
							"aria-label": `Open ${t.display_name ?? t.agent_id}`,
							onClick: () => i(e.project_path, t),
							children: [/* @__PURE__ */ (0, WD.jsx)(s_, {
								provider: t.model_provider,
								children: t.display_name ?? t.agent_id
							}), /* @__PURE__ */ (0, WD.jsx)("span", { children: t.activity ?? "Not reported" })]
						}, t.agent_id)))]
					}),
					/* @__PURE__ */ (0, WD.jsxs)("div", {
						className: "cortex-lane__messages",
						children: [
							s === void 0 && /* @__PURE__ */ (0, WD.jsx)("p", { children: "No messages response is supplied for this project." }),
							s !== void 0 && !s.complete && /* @__PURE__ */ (0, WD.jsx)("p", { children: s.available === void 0 ? `${s.returned} messages shown, the total is not verified` : `${s.returned} of ${s.available} messages shown` }),
							s?.items.map((e) => /* @__PURE__ */ (0, WD.jsx)("article", {
								className: "cortex-row",
								"data-plain": "",
								children: /* @__PURE__ */ (0, WD.jsxs)("div", {
									className: "cortex-row__main",
									children: [
										/* @__PURE__ */ (0, WD.jsxs)("div", {
											className: "cortex-row__chips",
											children: [
												/* @__PURE__ */ (0, WD.jsx)(j, { children: e.sender_display_name ?? e.sender_id ?? "Not reported" }),
												/* @__PURE__ */ (0, WD.jsx)(j, { children: e.kind }),
												/* @__PURE__ */ (0, WD.jsx)("span", { children: e.created_at })
											]
										}),
										/* @__PURE__ */ (0, WD.jsx)("p", {
											className: "cortex-row__body",
											children: e.body
										}),
										/* @__PURE__ */ (0, WD.jsx)(U, {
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
var WD, GD = o((() => {
	Wt(), jm(), l_(), b_(), LT(), mw(), WD = A();
}));
// src/threads/ThreadComposer.tsx
function KD({ projects: e, topics: t, openFleet: n, labels: r }) {
	let [i, a] = (0, qD.useState)("steering"), [o, s] = (0, qD.useState)(XD), [c, l] = (0, qD.useState)(""), [u, d] = (0, qD.useState)(""), [f, p] = (0, qD.useState)(""), m = (0, qD.useId)(), h = o === XD ? void 0 : t[Number(o)], g = (t) => e.find((e) => e.project_path === t)?.display_name ?? t, _ = [{
		value: XD,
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
	return /* @__PURE__ */ (0, JD.jsxs)("div", {
		className: "cortex-composer-panel",
		children: [
			/* @__PURE__ */ (0, JD.jsxs)("div", {
				className: "cortex-composer-panel__controls",
				children: [
					/* @__PURE__ */ (0, JD.jsx)("span", {
						className: "cortex-field-label",
						children: "to"
					}),
					/* @__PURE__ */ (0, JD.jsx)(j, {
						tone: "violet",
						children: r.audience
					}),
					/* @__PURE__ */ (0, JD.jsx)("span", {
						className: "cortex-field-label",
						children: "thread as"
					}),
					/* @__PURE__ */ (0, JD.jsx)(ph, {
						compact: !0,
						label: "Thread kind",
						options: YD,
						value: i,
						onValueChange: a
					}),
					/* @__PURE__ */ (0, JD.jsx)("span", {
						className: "cortex-field-label",
						children: "topic"
					}),
					/* @__PURE__ */ (0, JD.jsx)(ph, {
						compact: !0,
						label: "Thread topic",
						options: _,
						value: o,
						onValueChange: (e) => {
							s(e), p("");
						}
					}),
					!h && /* @__PURE__ */ (0, JD.jsx)(dh, {
						id: m + "-new-topic",
						compact: !0,
						value: c,
						onChange: (e) => l(e.target.value),
						placeholder: "name the new topic",
						"aria-label": "New topic"
					}),
					/* @__PURE__ */ (0, JD.jsx)("span", { className: "cortex-handoff__spacer" }),
					/* @__PURE__ */ (0, JD.jsx)(U, {
						variant: "quiet",
						size: "small",
						onClick: n,
						children: "Agent commands"
					})
				]
			}),
			/* @__PURE__ */ (0, JD.jsxs)("div", {
				className: "cortex-composer-panel__entry",
				children: [/* @__PURE__ */ (0, JD.jsx)(fh, {
					id: m + "-draft",
					compact: !0,
					rows: 2,
					"aria-label": r.ariaLabel,
					placeholder: r.placeholder,
					value: u,
					onChange: (e) => d(e.target.value)
				}), /* @__PURE__ */ (0, JD.jsx)(U, {
					variant: "primary",
					onClick: v,
					children: r.submit
				})]
			}),
			h && /* @__PURE__ */ (0, JD.jsxs)("div", {
				className: "cortex-composer-panel__link",
				children: [
					/* @__PURE__ */ (0, JD.jsx)("span", {
						className: "cortex-composer-panel__link-label",
						children: "links to"
					}),
					/* @__PURE__ */ (0, JD.jsx)("span", {
						className: "cortex-composer-panel__link-topic",
						children: h.topic
					}),
					/* @__PURE__ */ (0, JD.jsx)("span", { children: h.last_used_at })
				]
			}),
			f && /* @__PURE__ */ (0, JD.jsx)("span", {
				className: "cortex-composer-panel__note",
				role: "status",
				children: f
			})
		]
	});
}
var qD, JD, YD, XD, ZD = o((() => {
	qD = /* @__PURE__ */ u(m(), 1), jm(), _h(), Wt(), JD = A(), YD = [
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
	], XD = "__new__";
}));
// src/popouts/AdvisorView.tsx
function QD() {
	let e = lt("advisor", "conversation").flatMap((e) => e.project_path === null ? [] : [e.project_path]), t = e.filter((e) => e.endsWith("/myelindrite"));
	return [...t, ...e.filter((e) => !t.includes(e))];
}
function $D(e) {
	let t = e.summary ?? e.title ?? e.text ?? e.reason ?? e.body;
	return typeof t == "string" && t ? t : JSON.stringify(e);
}
function eO({ items: e, empty: t }) {
	return e.length === 0 ? /* @__PURE__ */ (0, Z.jsx)("p", {
		className: "cortex-overview__empty",
		children: t
	}) : /* @__PURE__ */ (0, Z.jsx)("ol", {
		className: "cortex-feed",
		children: e.map((e, t) => /* @__PURE__ */ (0, Z.jsx)("li", {
			className: "cortex-feed__item",
			children: /* @__PURE__ */ (0, Z.jsx)("span", {
				className: "cortex-popout__feed-text",
				children: $D(e)
			})
		}, t))
	});
}
function tO() {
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
			/* @__PURE__ */ (0, Z.jsx)(dx, { entryKey: "advisor_overview" })
		]
	});
}
function nO({ projects: e, topics: t, openFleet: n }) {
	let r = QD(), [i, a] = (0, rO.useState)(r[0] ?? null), o = r.map((e) => ({
		id: e,
		label: mt(e) ?? e
	})), s = ut("advisor", "conversation", i), c = ut("advisor", "unread-state", i), l = ut("advisor", "agents", i)?.agents ?? null, u = ut("advisor", "attention", i);
	return /* @__PURE__ */ (0, Z.jsxs)("div", {
		className: "cortex-popout__advisor",
		children: [/* @__PURE__ */ (0, Z.jsxs)(f_, {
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
				/* @__PURE__ */ (0, Z.jsx)(dx, { entryKey: "advisor_conversation" })
			] }),
			footer: /* @__PURE__ */ (0, Z.jsx)(KD, {
				projects: e,
				topics: t,
				openFleet: n,
				labels: iO
			}),
			children: [o.length > 1 && /* @__PURE__ */ (0, Z.jsx)(pC, {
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
			}) : /* @__PURE__ */ (0, Z.jsx)(jE, { children: "UNSERVED in capture: no GET /api/synapse/advisor?view=conversation response for this project (config/advisor.json)." })]
		}), /* @__PURE__ */ (0, Z.jsxs)("aside", {
			className: "cortex-popout__advisor-side",
			"aria-label": "Advisor seats, attention and authority",
			children: [
				/* @__PURE__ */ (0, Z.jsx)(f_, {
					title: "Live advisor seats",
					actions: /* @__PURE__ */ (0, Z.jsx)(dx, { entryKey: "advisor_seats" }),
					children: l === null ? /* @__PURE__ */ (0, Z.jsx)(jE, { children: "UNSERVED in capture: no GET /api/synapse/advisor?view=agents response for this project (config/advisor.json)." }) : l.length === 0 ? /* @__PURE__ */ (0, Z.jsx)("p", {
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
				/* @__PURE__ */ (0, Z.jsx)(f_, {
					title: "Attention",
					actions: /* @__PURE__ */ (0, Z.jsxs)(Z.Fragment, { children: [u && /* @__PURE__ */ (0, Z.jsxs)(j, {
						tone: "violet",
						children: [
							u.current_count ?? "not reported",
							" now · ",
							u.earlier_count ?? "not reported",
							" earlier"
						]
					}), /* @__PURE__ */ (0, Z.jsx)(dx, { entryKey: "advisor_attention" })] }),
					children: u ? /* @__PURE__ */ (0, Z.jsxs)(Z.Fragment, { children: [/* @__PURE__ */ (0, Z.jsx)(eO, {
						items: u.current,
						empty: "Nothing is waiting on the operator now."
					}), u.earlier.length > 0 && /* @__PURE__ */ (0, Z.jsx)(eO, {
						items: u.earlier,
						empty: ""
					})] }) : /* @__PURE__ */ (0, Z.jsx)(jE, { children: "UNSERVED in capture: no GET /api/synapse/advisor?view=attention response for this project (config/advisor.json)." })
				}),
				/* @__PURE__ */ (0, Z.jsx)(f_, {
					title: "Authority",
					actions: /* @__PURE__ */ (0, Z.jsx)(dx, { entryKey: "advisor_authority" }),
					children: /* @__PURE__ */ (0, Z.jsx)(jE, { children: "UNSERVED in capture: GET /api/synapse/advisor?view=capabilities&agent_id=<agent_id> serves each seat's authority. It is not captured." })
				})
			]
		})]
	});
}
var rO, Z, iO, aO = o((() => {
	rO = /* @__PURE__ */ u(m(), 1), Wt(), h_(), gx(), FE(), ZD(), gC(), Bh(), St(), Z = A(), iO = {
		audience: "all live advisor seats",
		placeholder: "Ask the advisor: what needs my attention? Clean up this backlog. What shipped?",
		ariaLabel: "Message to the advisor",
		submit: "Send to advisor"
	};
}));
// src/popouts/readers/advisorReader.ts
function oO() {
	return i_.popouts.meta.advisor;
}
var sO = o((() => {
	a_();
}));
// src/popouts/readers/fleetDecisionsReader.ts
function cO() {
	return dt("fleet", "decisions");
}
var lO = o((() => {
	St();
}));
// src/popouts/RoadmapView.tsx
function uO({ items: e, empty: t }) {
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
function dO({ roadmap: e }) {
	let t = [
		["stage", e.stage ?? "not reported"],
		["progress", e.resolved_tasks === null || e.total_tasks === null ? Nh : `${e.resolved_tasks} of ${e.total_tasks} resolved${e.resolved_pct === null ? "" : ` · ${e.resolved_pct}%`}`],
		["blockers", e.blocker_count === null ? Nh : String(e.blocker_count)],
		["in review", e.in_review_count === null ? Nh : String(e.in_review_count)],
		["roadmap approval", e.approval_required === null ? Nh : e.approval_required ? "required" : "not required"]
	];
	return /* @__PURE__ */ (0, Q.jsx)(VC, {
		size: "roomy",
		children: t.map(([e, t]) => /* @__PURE__ */ (0, Q.jsx)(hm, {
			label: e,
			children: t
		}, e))
	});
}
function fO({ decision: e, id: t }) {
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
function pO({ decision: e, open: t, onToggle: n }) {
	let r = mt(e.project_path), i = `synapse-decision-${e.decision_id}`;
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
						children: [/* @__PURE__ */ (0, Q.jsx)(Ix, { project: r }), /* @__PURE__ */ (0, Q.jsx)("span", { children: r ?? e.project_path ?? "not reported" })]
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
			t && /* @__PURE__ */ (0, Q.jsx)(fO, {
				decision: e,
				id: i
			})
		]
	});
}
function mO() {
	let e = cO(), [t, n] = (0, hO.useState)(null), r = ft().filter((e) => ut("projects", "roadmap", e) !== null), [i, a] = (0, hO.useState)(r[0] ?? null), o = ut("projects", "roadmap", i), s = r.map((e) => ({
		id: e,
		label: mt(e) ?? e
	}));
	return /* @__PURE__ */ (0, Q.jsxs)(Q.Fragment, { children: [
		s.length > 0 && /* @__PURE__ */ (0, Q.jsx)(pC, {
			label: "Project",
			options: s,
			value: i,
			onChange: a
		}),
		/* @__PURE__ */ (0, Q.jsx)(f_, {
			title: "Progress and approval",
			actions: /* @__PURE__ */ (0, Q.jsx)(dx, { entryKey: "roadmap_facts" }),
			children: o ? /* @__PURE__ */ (0, Q.jsx)(dO, { roadmap: o }) : /* @__PURE__ */ (0, Q.jsx)(jE, { children: "UNSERVED in capture: no GET /api/synapse/projects?view=roadmap response for this project (config/data/post_api/projects.json)." })
		}),
		/* @__PURE__ */ (0, Q.jsxs)("div", {
			className: "cortex-popout__roadmap",
			children: [/* @__PURE__ */ (0, Q.jsx)(f_, {
				className: "cortex-popout__roadmap-card",
				title: "Milestones",
				actions: /* @__PURE__ */ (0, Q.jsx)(dx, { entryKey: "roadmap_milestones" }),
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
				}) : /* @__PURE__ */ (0, Q.jsx)(jE, { children: "UNSERVED in capture: no roadmap read for this project." })
			}), /* @__PURE__ */ (0, Q.jsxs)("div", {
				className: "cortex-popout__roadmap-column",
				children: [/* @__PURE__ */ (0, Q.jsxs)(f_, {
					title: "Blocking forward movement",
					actions: /* @__PURE__ */ (0, Q.jsx)(dx, { entryKey: "roadmap_blocking" }),
					children: [/* @__PURE__ */ (0, Q.jsx)(AE, {
						kind: "wrongMeaning",
						children: "the roadmap read's blocking_items lists every task in rework, at most 10, not what blocks forward movement. No blocker read exists."
					}), o && /* @__PURE__ */ (0, Q.jsx)(uO, {
						items: o.blocking_items,
						empty: "The roadmap read serves no task in rework for this project."
					})]
				}), /* @__PURE__ */ (0, Q.jsx)(f_, {
					title: "Next steps",
					actions: /* @__PURE__ */ (0, Q.jsx)(dx, { entryKey: "roadmap_next" }),
					children: o ? /* @__PURE__ */ (0, Q.jsx)(uO, {
						items: o.current_work,
						empty: "The roadmap read serves no current work for this project."
					}) : /* @__PURE__ */ (0, Q.jsx)(jE, { children: "UNSERVED in capture: no roadmap read for this project." })
				})]
			})]
		}),
		e ? /* @__PURE__ */ (0, Q.jsx)(f_, {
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
			}), /* @__PURE__ */ (0, Q.jsx)(dx, {
				entryKey: "roadmap_decisions",
				served: {
					returned: e.returned,
					available: e.available,
					complete: e.complete
				}
			})] }),
			children: /* @__PURE__ */ (0, Q.jsx)("ol", {
				className: "cortex-feed",
				children: e.items.map((e) => /* @__PURE__ */ (0, Q.jsx)(pO, {
					decision: e,
					open: t === e.decision_id,
					onToggle: () => n(t === e.decision_id ? null : e.decision_id)
				}, e.decision_id))
			})
		}) : /* @__PURE__ */ (0, Q.jsx)(f_, {
			title: "Recent decisions",
			actions: /* @__PURE__ */ (0, Q.jsx)(dx, { entryKey: "roadmap_decisions" }),
			children: /* @__PURE__ */ (0, Q.jsx)(jE, { children: "UNSERVED in capture: no GET /api/synapse/fleet?view=decisions response (config/data/post_api/fleet.json)" })
		})
	] });
}
var hO, Q, gO = o((() => {
	hO = /* @__PURE__ */ u(m(), 1), jm(), Cm(), Wt(), h_(), St(), gC(), Bh(), gx(), FE(), zx(), lO(), UC(), Q = A();
}));
// src/boards/SettingsBoard.tsx
function _O(e, t) {
	if (e === null) return null;
	let n = e[t];
	return typeof n == "boolean" ? n ? "on" : "off" : null;
}
function vO() {
	let e = ft().filter((e) => bO.some(([, t]) => ut("projects", t, e) !== null));
	return e.length === 0 ? /* @__PURE__ */ (0, yO.jsx)(jE, {
		tooltip: "post_api/projects.json holds no settings read for a captured project.",
		children: "UNSERVED: GET /api/synapse/projects?view=auto-sync (and the other settings views) per project are not captured."
	}) : /* @__PURE__ */ (0, yO.jsxs)("section", {
		"aria-label": "Project settings",
		className: "cortex-row-list",
		children: [
			/* @__PURE__ */ (0, yO.jsx)("div", {
				className: "cortex-row-bar",
				role: "toolbar",
				"aria-label": "Settings actions",
				children: /* @__PURE__ */ (0, yO.jsx)("span", {
					className: "cortex-row-bar__line",
					children: "Read only. Settings change in Synapse itself, not from this site."
				})
			}),
			e.map((e) => /* @__PURE__ */ (0, yO.jsx)("article", {
				className: "cortex-row cortex-data-board-row",
				"data-plain": "",
				children: /* @__PURE__ */ (0, yO.jsxs)("div", {
					className: "cortex-row__main",
					children: [/* @__PURE__ */ (0, yO.jsx)("div", {
						className: "cortex-row__head cortex-popout__row-head",
						children: /* @__PURE__ */ (0, yO.jsx)("div", {
							className: "cortex-row__chips",
							children: /* @__PURE__ */ (0, yO.jsx)("span", {
								className: "cortex-row__title cortex-popout__row-title",
								children: mt(e) ?? e
							})
						})
					}), /* @__PURE__ */ (0, yO.jsx)("div", {
						className: "cortex-popout__row-tags",
						children: bO.map(([t, n, r]) => /* @__PURE__ */ (0, yO.jsx)(j, {
							tone: "quiet",
							tooltip: `GET /api/synapse/projects?view=${n} · ${r}`,
							children: `${t} · ${_O(ut("projects", n, e), r) ?? "not reported"}`
						}, t))
					})]
				})
			}, e)),
			e.length === 0 && /* @__PURE__ */ (0, yO.jsx)("p", {
				className: "cortex-overview__empty",
				children: "The capture lists no project settings."
			})
		]
	});
}
var yO, bO, xO = o((() => {
	Wt(), FE(), St(), yO = A(), bO = [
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
function SO({ tab: e, onTab: t }) {
	return /* @__PURE__ */ (0, DO.jsx)(pC, {
		label: "Section",
		options: OO,
		value: e,
		onChange: t
	});
}
function CO(e) {
	return AO[e];
}
function wO() {
	let e = ft().filter((e) => ut("research", "search", e) !== null), [t, n] = (0, EO.useState)(e[0] ?? null), r = ut("research", "search", t), i = kO.res;
	return /* @__PURE__ */ (0, DO.jsxs)(f_, {
		title: i.title,
		actions: /* @__PURE__ */ (0, DO.jsxs)(DO.Fragment, { children: [r ? /* @__PURE__ */ (0, DO.jsxs)(j, {
			tone: "violet",
			children: [
				r.returned,
				" of ",
				r.available,
				" · ",
				r.complete ? "complete" : "partial"
			]
		}) : /* @__PURE__ */ (0, DO.jsx)(j, {
			tone: "warning",
			children: "count not served"
		}), /* @__PURE__ */ (0, DO.jsx)(dx, { entryKey: i.help })] }),
		children: [
			e.length > 0 && /* @__PURE__ */ (0, DO.jsx)(pC, {
				label: "Project",
				options: e.map((e) => ({
					id: e,
					label: mt(e) ?? e
				})),
				value: t,
				onChange: n
			}),
			r === null && /* @__PURE__ */ (0, DO.jsx)(jE, { children: i.unserved }),
			r !== null && r.items.length === 0 && /* @__PURE__ */ (0, DO.jsx)("p", {
				className: "cortex-overview__empty",
				children: "The research read serves no records for this project."
			}),
			r !== null && r.items.length > 0 && /* @__PURE__ */ (0, DO.jsx)("ol", {
				className: "cortex-feed",
				children: r.items.map((e) => /* @__PURE__ */ (0, DO.jsxs)("li", {
					className: "cortex-feed__item",
					children: [/* @__PURE__ */ (0, DO.jsxs)("div", {
						className: "cortex-popout__feed-line",
						children: [
							/* @__PURE__ */ (0, DO.jsxs)(j, {
								tone: "violet",
								children: ["#", e.research_id]
							}),
							/* @__PURE__ */ (0, DO.jsx)(j, {
								tone: "quiet",
								utilityIcon: "agent",
								children: e.created_by ?? "not reported"
							}),
							/* @__PURE__ */ (0, DO.jsx)(j, {
								tone: "quiet",
								utilityIcon: "history",
								children: e.created_at ?? "not reported"
							}),
							/* @__PURE__ */ (0, DO.jsxs)(j, {
								tone: "quiet",
								children: ["revisions · ", e.revision_count ?? "not reported"]
							})
						]
					}), /* @__PURE__ */ (0, DO.jsx)("div", {
						className: "cortex-popout__feed-line",
						children: /* @__PURE__ */ (0, DO.jsx)("span", {
							className: "cortex-popout__feed-text",
							children: e.title ?? e.source_path ?? "not reported"
						})
					})]
				}, e.research_id))
			})
		]
	});
}
function TO({ tab: e }) {
	if (e === "res") return /* @__PURE__ */ (0, DO.jsx)(wO, {});
	let t = kO[e];
	return /* @__PURE__ */ (0, DO.jsx)(f_, {
		title: t.title,
		actions: /* @__PURE__ */ (0, DO.jsxs)(DO.Fragment, { children: [/* @__PURE__ */ (0, DO.jsx)(j, {
			tone: "warning",
			children: "count not served"
		}), /* @__PURE__ */ (0, DO.jsx)(dx, { entryKey: t.help })] }),
		children: /* @__PURE__ */ (0, DO.jsx)(jE, { children: t.unserved })
	});
}
var EO, DO, OO, kO, AO, jO = o((() => {
	Wt(), h_(), gC(), gx(), FE(), EO = /* @__PURE__ */ u(m(), 1), St(), DO = A(), OO = [{
		id: "req",
		label: "requests"
	}, {
		id: "res",
		label: "research"
	}], kO = {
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
	}, AO = {
		req: "A request is a deferred task.",
		res: "Records are independent of task review and status."
	};
}));
// src/popouts/PopoutFoot.tsx
function MO({ note: e, children: t }) {
	return /* @__PURE__ */ (0, NO.jsxs)("div", {
		className: "cortex-popout__foot-line",
		children: [/* @__PURE__ */ (0, NO.jsx)("span", {
			className: "cortex-overview__subtitle cortex-popout__foot-note",
			children: e
		}), t]
	});
}
var NO, PO = o((() => {
	NO = A();
})), FO = o((() => {}));
// ../../../foundation/frontend/src/core/components/PageHeader.tsx
function IO({ title: e, description: t, actions: n, inline: r = !1 }) {
	return /* @__PURE__ */ (0, LO.jsxs)("header", {
		className: "cortex-page-header",
		"data-inline": r || void 0,
		children: [/* @__PURE__ */ (0, LO.jsxs)("div", {
			className: "cortex-page-header__text",
			children: [/* @__PURE__ */ (0, LO.jsx)("h1", { children: e }), t && /* @__PURE__ */ (0, LO.jsx)("p", { children: t })]
		}), n && /* @__PURE__ */ (0, LO.jsx)("div", {
			className: "cortex-page-header__actions",
			children: n
		})]
	});
}
var LO, RO = o((() => {
	FO(), LO = A();
})), zO = /* @__PURE__ */ c({ SynapseWorkspace: () => HO });
function BO() {
	let e = new URLSearchParams(window.location.search), t = e.get("open") ?? e.get("p");
	return !t || t === "watch" ? null : tk.some((e) => e.id === t) ? t : null;
}
function VO({ children: e, onClick: t, disabled: n = !1, indicator: r = !1 }) {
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
function HO() {
	let [e, t] = (0, UO.useState)(BO), [n, r] = (0, UO.useState)("req"), [i, a] = (0, UO.useState)(null), [o, s] = (0, UO.useState)(null), [c, l] = (0, UO.useState)("stream"), [u, d] = (0, UO.useState)(null), [f, p] = (0, UO.useState)(null), m = lS(QO), h = uC(), g = $O[g_(m.filter, m.order, i, m.topic)];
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
			JO && /* @__PURE__ */ (0, $.jsxs)(j, {
				tone: JO === "healthy" ? "ok" : JO === "critical" ? "critical" : "warning",
				children: ["● ", JO]
			}),
			/* @__PURE__ */ (0, $.jsx)(mh, {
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
			/* @__PURE__ */ (0, $.jsx)(VO, {
				onClick: () => v("tasks"),
				children: "Tasks"
			}),
			/* @__PURE__ */ (0, $.jsx)(VO, {
				onClick: () => v("advisor"),
				indicator: !0,
				children: "Advisor"
			}),
			/* @__PURE__ */ (0, $.jsx)(VO, {
				disabled: !0,
				children: "Pause"
			})
		]
	});
	return /* @__PURE__ */ (0, $.jsxs)(cn, {
		siteName: qh.site.name,
		doors: nk,
		pages: tk,
		sitePages: qh.pages,
		currentDoor: "synapse",
		currentPage: e ?? "watch",
		homeHref: qh.home,
		homeDoor: qh.home_door,
		tray: b,
		onPage: v,
		children: [
			/* @__PURE__ */ (0, $.jsxs)("div", {
				className: "cortex-site-workspace",
				children: [
					/* @__PURE__ */ (0, $.jsx)(IO, {
						title: tk.find((e) => e.id === "watch")?.title ?? i_.popouts.meta.watch.title,
						description: i_.popouts.meta.watch.subtitle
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
										children: [/* @__PURE__ */ (0, $.jsx)("span", { className: "cortex-watch-overview__scope-mark" }), ht(i)]
									})]
								}), /* @__PURE__ */ (0, $.jsx)(wh, { children: XO.map((e) => /* @__PURE__ */ (0, $.jsx)(Ch, {
									size: "compact",
									children: /* @__PURE__ */ (0, $.jsxs)("div", {
										className: "cortex-watch-project",
										"data-selected": i === e.project_path,
										style: { "--project-color": e.project_color },
										children: [
											/* @__PURE__ */ (0, $.jsxs)(fw, {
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
													tone: n === 0 ? "quiet" : Dh(t),
													statusIcon: Oh(t),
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
													let n = Oh(t.activity_group);
													return /* @__PURE__ */ (0, $.jsx)("li", { children: /* @__PURE__ */ (0, $.jsxs)(fw, {
														className: "cortex-watch-project__agent",
														"data-group": t.activity_group ?? void 0,
														title: `${t.agent_id}: ${t.activity_group ?? "not reported"}`,
														"aria-label": `Open ${t.agent_id} in Fleet`,
														onClick: () => y({
															project_path: e.project_path,
															activity: "all"
														}, t),
														children: [n && /* @__PURE__ */ (0, $.jsx)(Mt, { status: n }), /* @__PURE__ */ (0, $.jsx)(s_, {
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
							qO === null && /* @__PURE__ */ (0, $.jsx)("p", {
								className: "cortex-overview__empty",
								role: "status",
								children: "The project list is not supplied by this capture, so no project buttons can be shown."
							}),
							qO?.length === 0 && /* @__PURE__ */ (0, $.jsx)("p", {
								className: "cortex-overview__empty",
								role: "status",
								children: "The capture holds no per-project read for a listed project."
							})
						]
					}),
					c === "stream" ? /* @__PURE__ */ (0, $.jsx)(oS, {
						title: "Threads",
						label: "Threads",
						views: $O,
						selection: m,
						project_path: i,
						handoffMessages: g?.items ?? ZO,
						openFleet: () => v("fleet"),
						onRespond: h.respond
					}) : /* @__PURE__ */ (0, $.jsx)(UD, {
						projects: i === null ? XO : XO.filter((e) => e.project_path === i),
						rosterViews: KO,
						messageViews: $O,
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
			h.request && /* @__PURE__ */ (0, $.jsx)(aC, {
				request: h.request,
				returnFocus: h.returnFocus,
				projects: qO,
				onClose: h.close,
				canShowTopic: (e, t) => $O[g_("all", m.order, e, t)] !== void 0,
				onShowTopic: (e, t, n) => {
					(0, WO.flushSync)(() => {
						a(e), m.setFilter("all"), m.setTopic(t), l("stream");
					}), h.leave(h.request?.source?.message_id ?? null, n, document.querySelector(".cortex-threads__topic-chip"));
				}
			}, h.request.sequence),
			e !== null && /* @__PURE__ */ (0, $.jsx)(mm, {
				open: !0,
				view: e === "advisor" ? "advisor" : void 0,
				onClose: _,
				title: e === "advisor" ? oO().title : tk.find((t) => t.id === e)?.title ?? e,
				subtitle: e === "advisor" ? /* @__PURE__ */ (0, $.jsx)(tO, {}) : e === "roadmap" ? /* @__PURE__ */ (0, $.jsx)(dx, { entryKey: "roadmap_overview" }) : e === "requests" ? /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [
					i_.popouts.meta.requests.subtitle,
					" ",
					/* @__PURE__ */ (0, $.jsx)(dx, { entryKey: "requests_overview" })
				] }) : e === "performance" ? /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [
					i_.popouts.meta.performance.subtitle,
					" ",
					/* @__PURE__ */ (0, $.jsx)(dx, { entryKey: "perf_overview" })
				] }) : e === "system" ? /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [
					i_.popouts.meta.system.subtitle,
					" ",
					/* @__PURE__ */ (0, $.jsx)(dx, { entryKey: "system_overview" })
				] }) : e === "fleet" ? /* @__PURE__ */ (0, $.jsx)(dx, { entryKey: "fleet_overview" }) : e === "settings" ? /* @__PURE__ */ (0, $.jsx)(dx, { entryKey: "settings_overview" }) : void 0,
				filters: e === "requests" ? /* @__PURE__ */ (0, $.jsx)(SO, {
					tab: n,
					onTab: r
				}) : void 0,
				footer: e === "requests" ? /* @__PURE__ */ (0, $.jsx)(MO, { note: CO(n) }) : null,
				body: /* @__PURE__ */ (0, $.jsx)(Rm, {
					title: "This view could not render",
					children: /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [
						e === "tasks" && /* @__PURE__ */ (0, $.jsx)($T, {
							initialTask: o,
							onClose: _
						}),
						e === "fleet" && /* @__PURE__ */ (0, $.jsx)(uD, {
							roster: GO,
							rosterViews: KO,
							scope: u,
							initialAgent: f,
							onClearScope: () => d(null),
							onOpenTask: (e) => {
								s(e), t("tasks");
							},
							onClose: _
						}),
						e === "performance" && /* @__PURE__ */ (0, $.jsx)(OD, {}),
						e === "system" && (YO === null ? /* @__PURE__ */ (0, $.jsx)(jE, { children: "UNSERVED: GET /api/synapse/fleet?view=services is not captured." }) : /* @__PURE__ */ (0, $.jsx)(BD, { services: YO })),
						e === "advisor" && /* @__PURE__ */ (0, $.jsx)(nO, {
							projects: XO,
							topics: ek,
							openFleet: () => v("fleet")
						}),
						e === "roadmap" && /* @__PURE__ */ (0, $.jsx)(mO, {}),
						e === "requests" && /* @__PURE__ */ (0, $.jsx)(TO, { tab: n }),
						e === "settings" && /* @__PURE__ */ (0, $.jsx)(vO, {}),
						![
							"tasks",
							"fleet",
							"performance",
							"system",
							"advisor",
							"roadmap",
							"requests",
							"settings"
						].includes(e) && /* @__PURE__ */ (0, $.jsx)(jE, { children: "UNSERVED: this page has no captured read in this showcase, so nothing is shown." })
					] })
				}, e)
			})
		]
	});
}
var UO, WO, $, GO, KO, qO, JO, YO, XO, ZO, QO, $O, ek, tk, nk, rk = o((() => {
	UO = /* @__PURE__ */ u(m(), 1), Wt(), WO = /* @__PURE__ */ u(g(), 1), fn(), Cm(), jm(), zm(), _h(), zt(), Eh(), Bh(), Jh(), a_(), St(), cS(), pS(), lC(), fC(), b_(), DS(), iE(), hD(), _D(), LT(), zD(), HD(), GD(), aO(), sO(), gO(), gx(), xO(), FE(), jO(), PO(), l_(), mw(), RO(), $ = A(), GO = IT(), KO = FT(), qO = gD(), JO = dt("fleet", "health")?.health_status?.overall, YO = dt("fleet", "services")?.services ?? null, XO = qO ?? [], ZO = [], QO = y_(), $O = v_(), ek = ES().topics?.topics ?? [], tk = qh.pages.filter((e) => e.door === "synapse"), nk = qh.portal.doors;
}));
Fe(), St();
var ik = A();
we({
	endpoint: Le.endpoint,
	context: Le.context
}), je();
var ak = document.getElementById("root");
if (!ak) throw Error("Synapse root element is missing");
await at();
var { SynapseWorkspace: ok } = await Promise.resolve().then(() => (rk(), zO));
(0, Ie.createRoot)(ak).render(/* @__PURE__ */ (0, ik.jsx)(ok, {}));

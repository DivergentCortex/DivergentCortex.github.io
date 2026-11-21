// \0rolldown/runtime.js
var e = (e, t) => () => (t || (e((t = { exports: {} }).exports, t, t.exports), e = null), t.exports), t = /* @__PURE__ */ e(((e) => {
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
			if (n(c) !== null) m = !0, S || (S = !0, D());
			else {
				var t = n(l);
				t !== null && A(x, t.startTime - e);
			}
		}
	}
	var S = !1, C = -1, w = 5, T = -1;
	function ee() {
		return g ? !0 : !(e.unstable_now() - T < w);
	}
	function E() {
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
							for (b(t), d = n(c); d !== null && !(d.expirationTime > t && ee());) {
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
								u !== null && A(x, u.startTime - t), i = !1;
							}
						}
						break a;
					} finally {
						d = null, f = a, p = !1;
					}
					i = void 0;
				}
			} finally {
				i ? D() : S = !1;
			}
		}
	}
	var D;
	if (typeof y == "function") D = function() {
		y(E);
	};
	else if (typeof MessageChannel < "u") {
		var O = new MessageChannel(), k = O.port2;
		O.port1.onmessage = E, D = function() {
			k.postMessage(null);
		};
	} else D = function() {
		_(E, 0);
	};
	function A(t, n) {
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
		}, a > o ? (r.sortIndex = a, t(l, r), n(c) === null && r === n(l) && (h ? (v(C), C = -1) : h = !0, A(x, a - o))) : (r.sortIndex = s, t(c, r), m || p || (m = !0, S || (S = !0, D()))), r;
	}, e.unstable_shouldYield = ee, e.unstable_wrapCallback = function(e) {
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
})), n = /* @__PURE__ */ e(((e, n) => {
	n.exports = t();
})), r = /* @__PURE__ */ e(((e) => {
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
	}, ee = Object.prototype.hasOwnProperty;
	function E(e, n, r) {
		var i = r.ref;
		return {
			$$typeof: t,
			type: e,
			key: n,
			ref: i === void 0 ? null : i,
			props: r
		};
	}
	function D(e, t) {
		return E(e.type, t, e.props);
	}
	function O(e) {
		return typeof e == "object" && !!e && e.$$typeof === t;
	}
	function k(e) {
		var t = {
			"=": "=0",
			":": "=2"
		};
		return "$" + e.replace(/[=:]/g, function(e) {
			return t[e];
		});
	}
	var A = /\/+/g;
	function j(e, t) {
		return typeof e == "object" && e && e.key != null ? k("" + e.key) : t.toString(36);
	}
	function te(e) {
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
	function M(e, r, i, a, o) {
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
				case d: return c = e._init, M(c(e._payload), r, i, a, o);
			}
		}
		if (c) return o = o(e), c = a === "" ? "." + j(e, 0) : a, C(o) ? (i = "", c != null && (i = c.replace(A, "$&/") + "/"), M(o, r, i, "", function(e) {
			return e;
		})) : o != null && (O(o) && (o = D(o, i + (o.key == null || e && e.key === o.key ? "" : ("" + o.key).replace(A, "$&/") + "/") + c)), r.push(o)), 1;
		c = 0;
		var l = a === "" ? "." : a + ":";
		if (C(e)) for (var u = 0; u < e.length; u++) a = e[u], s = l + j(a, u), c += M(a, r, i, s, o);
		else if (u = h(e), typeof u == "function") for (e = u.call(e), u = 0; !(a = e.next()).done;) a = a.value, s = l + j(a, u++), c += M(a, r, i, s, o);
		else if (s === "object") {
			if (typeof e.then == "function") return M(te(e), r, i, a, o);
			throw r = String(e), Error("Objects are not valid as a React child (found: " + (r === "[object Object]" ? "object with keys {" + Object.keys(e).join(", ") + "}" : r) + "). If you meant to render a collection of children, use an array instead.");
		}
		return c;
	}
	function N(e, t, n) {
		if (e == null) return e;
		var r = [], i = 0;
		return M(e, r, "", "", function(e) {
			return t.call(n, e, i++);
		}), r;
	}
	function ne(e) {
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
	var re = typeof reportError == "function" ? reportError : function(e) {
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
	function ie(e) {
		var t = T.T, n = {};
		n.types = t === null ? null : t.types, T.T = n;
		try {
			var r = e(), i = T.S;
			i !== null && i(n, r), typeof r == "object" && r && typeof r.then == "function" && r.then(w, re);
		} catch (e) {
			re(e);
		} finally {
			t !== null && n.types !== null && (t.types = n.types), T.T = t;
		}
	}
	function ae(e) {
		var t = T.T;
		if (t !== null) {
			var n = t.types;
			n === null ? t.types = [e] : n.indexOf(e) === -1 && n.push(e);
		} else ie(ae.bind(null, e));
	}
	var oe = {
		map: N,
		forEach: function(e, t, n) {
			N(e, function() {
				t.apply(this, arguments);
			}, n);
		},
		count: function(e) {
			var t = 0;
			return N(e, function() {
				t++;
			}), t;
		},
		toArray: function(e) {
			return N(e, function(e) {
				return e;
			}) || [];
		},
		only: function(e) {
			if (!O(e)) throw Error("React.Children.only expected to receive a single React element child.");
			return e;
		}
	};
	e.Activity = f, e.Children = oe, e.Component = y, e.Fragment = r, e.Profiler = a, e.PureComponent = x, e.StrictMode = i, e.Suspense = l, e.ViewTransition = p, e.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = T, e.__COMPILER_RUNTIME = {
		__proto__: null,
		c: function(e) {
			return T.H.useMemoCache(e);
		}
	}, e.addTransitionType = ae, e.cache = function(e) {
		return function() {
			return e.apply(null, arguments);
		};
	}, e.cacheSignal = function() {
		return null;
	}, e.cloneElement = function(e, t, n) {
		if (e == null) throw Error("The argument must be a React element, but you passed " + e + ".");
		var r = _({}, e.props), i = e.key;
		if (t != null) for (a in t.key !== void 0 && (i = "" + t.key), t) !ee.call(t, a) || a === "key" || a === "__self" || a === "__source" || a === "ref" && t.ref === void 0 || (r[a] = t[a]);
		var a = arguments.length - 2;
		if (a === 1) r.children = n;
		else if (1 < a) {
			for (var o = Array(a), s = 0; s < a; s++) o[s] = arguments[s + 2];
			r.children = o;
		}
		return E(e.type, i, r);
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
		if (t != null) for (r in t.key !== void 0 && (a = "" + t.key), t) ee.call(t, r) && r !== "key" && r !== "__self" && r !== "__source" && (i[r] = t[r]);
		var o = arguments.length - 2;
		if (o === 1) i.children = n;
		else if (1 < o) {
			for (var s = Array(o), c = 0; c < o; c++) s[c] = arguments[c + 2];
			i.children = s;
		}
		if (e && e.defaultProps) for (r in o = e.defaultProps, o) i[r] === void 0 && (i[r] = o[r]);
		return E(e, a, i);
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
			_init: ne
		};
	}, e.memo = function(e, t) {
		return {
			$$typeof: u,
			type: e,
			compare: t === void 0 ? null : t
		};
	}, e.startTransition = ie, e.unstable_useCacheRefresh = function() {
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
})), i = /* @__PURE__ */ e(((e, t) => {
	t.exports = r();
})), a = /* @__PURE__ */ e(((e) => {
	var t = i();
	function n(e) {
		var t = "https://react.dev/errors/" + e;
		if (1 < arguments.length) {
			t += "?args[]=" + encodeURIComponent(arguments[1]);
			for (var n = 2; n < arguments.length; n++) t += "&args[]=" + encodeURIComponent(arguments[n]);
		}
		return "Minified React error #" + e + "; visit " + t + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
	}
	function r() {}
	var a = {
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
	}, o = Symbol.for("react.portal"), s = Symbol.for("react.recoverable"), c = Symbol.for("react.optimistic_key");
	function l(e, t, n) {
		var r = 3 < arguments.length && arguments[3] !== void 0 ? arguments[3] : null;
		return {
			$$typeof: o,
			key: r == null ? null : r === c ? c : "" + r,
			children: e,
			containerInfo: t,
			implementation: n
		};
	}
	var u = t.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
	function d(e, t) {
		if (e === "font") return "";
		if (typeof t == "string") return t === "use-credentials" ? t : "";
	}
	e.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = a, e.browser = function(e) {
		return {
			$$typeof: s,
			_reason: e
		};
	}, e.createPortal = function(e, t) {
		var r = 2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : null;
		if (!t || t.nodeType !== 1 && t.nodeType !== 9 && t.nodeType !== 11) throw Error(n(299));
		return l(e, t, null, r);
	}, e.flushSync = function(e) {
		var t = u.T, n = a.p;
		try {
			if (u.T = null, a.p = 2, e) return e();
		} finally {
			u.T = t, a.p = n, a.d.f();
		}
	}, e.preconnect = function(e, t) {
		typeof e == "string" && (t ? (t = t.crossOrigin, t = typeof t == "string" ? t === "use-credentials" ? t : "" : void 0) : t = null, a.d.C(e, t));
	}, e.prefetchDNS = function(e) {
		typeof e == "string" && a.d.D(e);
	}, e.preinit = function(e, t) {
		if (typeof e == "string" && t && typeof t.as == "string") {
			var n = t.as, r = d(n, t.crossOrigin), i = typeof t.integrity == "string" ? t.integrity : void 0, o = typeof t.fetchPriority == "string" ? t.fetchPriority : void 0;
			n === "style" ? a.d.S(e, typeof t.precedence == "string" ? t.precedence : void 0, {
				crossOrigin: r,
				integrity: i,
				fetchPriority: o
			}) : n === "script" && a.d.X(e, {
				crossOrigin: r,
				integrity: i,
				fetchPriority: o,
				nonce: typeof t.nonce == "string" ? t.nonce : void 0
			});
		}
	}, e.preinitModule = function(e, t) {
		if (typeof e == "string") {
			if (typeof t == "object" && t) {
				if (t.as == null || t.as === "script") {
					var n = d(t.as, t.crossOrigin);
					a.d.M(e, {
						crossOrigin: n,
						integrity: typeof t.integrity == "string" ? t.integrity : void 0,
						nonce: typeof t.nonce == "string" ? t.nonce : void 0,
						fetchPriority: typeof t.fetchPriority == "string" ? t.fetchPriority : void 0
					});
				}
			} else t ?? a.d.M(e);
		}
	}, e.preload = function(e, t) {
		if (typeof e == "string" && typeof t == "object" && t && typeof t.as == "string") {
			var n = t.as, r = d(n, t.crossOrigin);
			a.d.L(e, n, {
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
				var n = d(t.as, t.crossOrigin);
				a.d.m(e, {
					as: typeof t.as == "string" && t.as !== "script" ? t.as : void 0,
					crossOrigin: n,
					integrity: typeof t.integrity == "string" ? t.integrity : void 0,
					nonce: typeof t.nonce == "string" ? t.nonce : void 0,
					fetchPriority: typeof t.fetchPriority == "string" ? t.fetchPriority : void 0
				});
			} else a.d.m(e);
		}
	}, e.requestFormReset = function(e) {
		a.d.r(e);
	}, e.unstable_batchedUpdates = function(e, t) {
		return e(t);
	}, e.useFormState = function(e, t, n) {
		return u.H.useFormState(e, t, n);
	}, e.useFormStatus = function() {
		return u.H.useHostTransitionStatus();
	}, e.version = "19.3.1";
})), o = /* @__PURE__ */ e(((e, t) => {
	function n() {
		if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < "u" && typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE == "function") try {
			__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(n);
		} catch (e) {
			console.error(e);
		}
	}
	n(), t.exports = a();
})), s = /* @__PURE__ */ e(((e) => {
	var t = n(), r = i(), a = o();
	function s(e) {
		var t = "https://react.dev/errors/" + e;
		if (1 < arguments.length) {
			t += "?args[]=" + encodeURIComponent(arguments[1]);
			for (var n = 2; n < arguments.length; n++) t += "&args[]=" + encodeURIComponent(arguments[n]);
		}
		return "Minified React error #" + e + "; visit " + t + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
	}
	function c(e) {
		return !(!e || e.nodeType !== 1 && e.nodeType !== 9 && e.nodeType !== 11);
	}
	function l(e) {
		for (var t = e, n = t; n && !n.alternate;) t = n, t.flags & 4098 && (e = t.return), n = t.return;
		for (; t.return;) t = t.return;
		return t.tag === 3 ? e : null;
	}
	function u(e) {
		if (e.tag === 13) {
			var t = e.memoizedState;
			if (t === null && (e = e.alternate, e !== null && (t = e.memoizedState)), t !== null) return t.dehydrated;
		}
		return null;
	}
	function d(e) {
		if (e.tag === 31) {
			var t = e.memoizedState;
			if (t === null && (e = e.alternate, e !== null && (t = e.memoizedState)), t !== null) return t.dehydrated;
		}
		return null;
	}
	function f(e) {
		if (l(e) !== e) throw Error(s(188));
	}
	function p(e) {
		var t = e.alternate;
		if (!t) {
			if (t = l(e), t === null) throw Error(s(188));
			return t === e ? e : null;
		}
		for (var n = e, r = t;;) {
			var i = n.return;
			if (i === null) break;
			var a = i.alternate;
			if (a === null) {
				if (r = i.return, r !== null) {
					n = r;
					continue;
				}
				break;
			}
			if (i.child === a.child) {
				for (a = i.child; a;) {
					if (a === n) return f(i), e;
					if (a === r) return f(i), t;
					a = a.sibling;
				}
				throw Error(s(188));
			}
			if (n.return !== r.return) n = i, r = a;
			else {
				for (var o = !1, c = i.child; c;) {
					if (c === n) {
						o = !0, n = i, r = a;
						break;
					}
					if (c === r) {
						o = !0, r = i, n = a;
						break;
					}
					c = c.sibling;
				}
				if (!o) {
					for (c = a.child; c;) {
						if (c === n) {
							o = !0, n = a, r = i;
							break;
						}
						if (c === r) {
							o = !0, r = a, n = i;
							break;
						}
						c = c.sibling;
					}
					if (!o) throw Error(s(189));
				}
			}
			if (n.alternate !== r) throw Error(s(190));
		}
		if (n.tag !== 3) throw Error(s(188));
		return n.stateNode.current === n ? e : t;
	}
	function m(e) {
		var t = e.tag;
		if (t === 5 || t === 26 || t === 27 || t === 6) return e;
		for (e = e.child; e !== null;) {
			if (t = m(e), t !== null) return t;
			e = e.sibling;
		}
		return null;
	}
	function h(e, t, n, r, i, a) {
		for (; e !== null;) {
			if ((e.tag === 5 || e.tag === 27 || e.tag === 6) && n(e, r, i, a) || (e.tag !== 22 || e.memoizedState === null) && (t || e.tag !== 5 && e.tag !== 27) && h(e.child, t, n, r, i, a)) return !0;
			e = e.sibling;
		}
		return !1;
	}
	function g(e) {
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
		var t = [null, null], n = g(e);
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
			default: throw Error(s(559));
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
	function ee(e, t, n) {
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
	var E = Object.assign, D = Symbol.for("react.element"), O = Symbol.for("react.transitional.element"), k = Symbol.for("react.portal"), A = Symbol.for("react.fragment"), j = Symbol.for("react.strict_mode"), te = Symbol.for("react.profiler"), M = Symbol.for("react.consumer"), N = Symbol.for("react.context"), ne = Symbol.for("react.forward_ref"), re = Symbol.for("react.suspense"), ie = Symbol.for("react.suspense_list"), ae = Symbol.for("react.memo"), oe = Symbol.for("react.lazy"), se = Symbol.for("react.activity"), ce = Symbol.for("react.legacy_hidden"), le = Symbol.for("react.memo_cache_sentinel"), ue = Symbol.for("react.view_transition"), de = Symbol.for("react.recoverable"), fe = Symbol.iterator;
	function pe(e) {
		return typeof e != "object" || !e ? null : (e = fe && e[fe] || e["@@iterator"], typeof e == "function" ? e : null);
	}
	var me = Symbol.for("react.client.reference");
	function he(e) {
		if (e == null) return null;
		if (typeof e == "function") return e.$$typeof === me ? null : e.displayName || e.name || null;
		if (typeof e == "string") return e;
		switch (e) {
			case A: return "Fragment";
			case te: return "Profiler";
			case j: return "StrictMode";
			case re: return "Suspense";
			case ie: return "SuspenseList";
			case se: return "Activity";
			case ue: return "ViewTransition";
		}
		if (typeof e == "object") switch (e.$$typeof) {
			case k: return "Portal";
			case N: return e.displayName || "Context";
			case M: return (e._context.displayName || "Context") + ".Consumer";
			case ne:
				var t = e.render;
				return e = e.displayName, e ||= (e = t.displayName || t.name || "", e === "" ? "ForwardRef" : "ForwardRef(" + e + ")"), e;
			case ae: return t = e.displayName || null, t === null ? he(e.type) || "Memo" : t;
			case oe:
				t = e._payload, e = e._init;
				try {
					return he(e(t));
				} catch {}
		}
		return null;
	}
	var ge = Array.isArray, P = r.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, F = a.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, _e = {
		pending: !1,
		data: null,
		method: null,
		action: null
	}, ve = [], ye = -1;
	function be(e) {
		return { current: e };
	}
	function xe(e) {
		0 > ye || (e.current = ve[ye], ve[ye] = null, ye--);
	}
	function I(e, t) {
		ye++, ve[ye] = e.current, e.current = t;
	}
	var Se = be(null), Ce = be(null), we = be(null), Te = be(null);
	function Ee(e, t) {
		switch (I(we, t), I(Ce, e), I(Se, null), t.nodeType) {
			case 9:
			case 11:
				e = (e = t.documentElement) && (e = e.namespaceURI) ? up(e) : 0;
				break;
			default: if (e = t.tagName, t = t.namespaceURI) t = up(t), e = dp(t, e);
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
		xe(Se), I(Se, e);
	}
	function De() {
		xe(Se), xe(Ce), xe(we);
	}
	function Oe(e) {
		var t = e.memoizedState;
		t !== null && (sh._currentValue = t.memoizedState, I(Te, e)), t = Se.current;
		var n = dp(t, e.type);
		t !== n && (I(Ce, e), I(Se, n));
	}
	function ke(e) {
		Ce.current === e && (xe(Se), xe(Ce)), Te.current === e && (xe(Te), sh._currentValue = _e);
	}
	var Ae, je;
	function Me(e) {
		if (Ae === void 0) try {
			throw Error();
		} catch (e) {
			var t = e.stack.trim().match(/\n( *(at )?)/);
			Ae = t && t[1] || "", je = -1 < e.stack.indexOf("\n    at") ? " (<anonymous>)" : -1 < e.stack.indexOf("@") ? "@unknown:0:0" : "";
		}
		return "\n" + Ae + e + je;
	}
	var Ne = !1;
	function Pe(e, t) {
		if (!e || Ne) return "";
		Ne = !0;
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
			Ne = !1, Error.prepareStackTrace = n;
		}
		return (n = e ? e.displayName || e.name : "") ? Me(n) : "";
	}
	function Fe(e, t) {
		switch (e.tag) {
			case 26:
			case 27:
			case 5: return Me(e.type);
			case 16: return Me("Lazy");
			case 13: return e.child !== t && t !== null ? Me("Suspense Fallback") : Me("Suspense");
			case 19: return Me("SuspenseList");
			case 0:
			case 15: return Pe(e.type, !1);
			case 11: return Pe(e.type.render, !1);
			case 1: return Pe(e.type, !0);
			case 31: return Me("Activity");
			case 30: return Me("ViewTransition");
			default: return "";
		}
	}
	function Ie(e) {
		try {
			var t = "", n = null;
			do
				t += Fe(e, n), n = e, e = e.return;
			while (e);
			return t;
		} catch (e) {
			return "\nError generating stack: " + e.message + "\n" + e.stack;
		}
	}
	var Le = Object.prototype.hasOwnProperty, Re = t.unstable_scheduleCallback, ze = t.unstable_cancelCallback, Be = t.unstable_shouldYield, Ve = t.unstable_requestPaint, He = t.unstable_now, Ue = t.unstable_getCurrentPriorityLevel, We = t.unstable_ImmediatePriority, Ge = t.unstable_UserBlockingPriority, Ke = t.unstable_NormalPriority, qe = t.unstable_LowPriority, Je = t.unstable_IdlePriority, Ye = t.log, Xe = t.unstable_setDisableYieldValue, Ze = null, Qe = null;
	function $e(e) {
		if (typeof Ye == "function" && Xe(e), Qe && typeof Qe.setStrictMode == "function") try {
			Qe.setStrictMode(Ze, e);
		} catch {}
	}
	var et = Math.clz32 ? Math.clz32 : rt, tt = Math.log, nt = Math.LN2;
	function rt(e) {
		return e >>>= 0, e === 0 ? 32 : 31 - (tt(e) / nt | 0) | 0;
	}
	var it = 256, at = 262144, ot = 4194304;
	function st(e) {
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
	function ct(e, t, n) {
		var r = e.pendingLanes;
		if (r === 0) return 0;
		var i = 0, a = e.suspendedLanes, o = e.pingedLanes;
		e = e.warmLanes;
		var s = r & 134217727;
		return s === 0 ? (s = r & ~a, s === 0 ? o === 0 ? n || (n = r & ~e, n !== 0 && (i = st(n))) : i = st(o) : i = st(s)) : (r = s & ~a, r === 0 ? (o &= s, o === 0 ? n || (n = s & ~e, n !== 0 && (i = st(n))) : i = st(o)) : i = st(r)), i === 0 ? 0 : t !== 0 && t !== i && (t & a) === 0 && (a = i & -i, n = t & -t, a >= n || a === 32 && n & 4194048) ? t : i;
	}
	function lt(e, t) {
		return (e.pendingLanes & ~(e.suspendedLanes & ~e.pingedLanes) & t) === 0;
	}
	function ut(e, t) {
		t & 8 && (t |= t & 32);
		var n = e.entangledLanes;
		if (n !== 0) for (e = e.entanglements, n &= t; 0 < n;) {
			var r = 31 - et(n), i = 1 << r;
			t |= e[r], n &= ~i;
		}
		return t;
	}
	function dt(e, t) {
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
	function ft() {
		var e = ot;
		return ot <<= 1, !(ot & 62914560) && (ot = 4194304), e;
	}
	function pt(e) {
		for (var t = [], n = 0; 31 > n; n++) t.push(e);
		return t;
	}
	function mt(e, t) {
		e.pendingLanes |= t, t !== 268435456 && (e.suspendedLanes = 0, e.pingedLanes = 0, e.warmLanes = 0);
	}
	function ht(e, t, n, r, i, a) {
		var o = e.pendingLanes;
		e.pendingLanes = n, e.suspendedLanes = 0, e.pingedLanes = 0, e.warmLanes = 0, e.expiredLanes &= n, e.entangledLanes &= n, e.errorRecoveryDisabledLanes &= n, e.shellSuspendCounter = 0;
		var s = e.entanglements, c = e.expirationTimes, l = e.hiddenUpdates;
		for (n = o & ~n; 0 < n;) {
			var u = 31 - et(n), d = 1 << u;
			s[u] = 0, c[u] = -1;
			var f = l[u];
			if (f !== null) for (l[u] = null, u = 0; u < f.length; u++) {
				var p = f[u];
				p !== null && (p.lane &= -536870913);
			}
			n &= ~d;
		}
		r !== 0 && gt(e, r, 0), a !== 0 && i === 0 && e.tag !== 0 && (e.suspendedLanes |= a & ~(o & ~t));
	}
	function gt(e, t, n) {
		e.pendingLanes |= t, e.suspendedLanes &= ~t;
		var r = 31 - et(t);
		e.entangledLanes |= t, e.entanglements[r] = e.entanglements[r] | 1073741824 | n & 261930;
	}
	function _t(e, t) {
		var n = e.entangledLanes |= t;
		for (e = e.entanglements; n;) {
			var r = 31 - et(n), i = 1 << r;
			i & t | e[r] & t && (e[r] |= t), n &= ~i;
		}
	}
	function vt(e, t) {
		var n = t & -t;
		return n = n & 42 ? 1 : yt(n), (n & (e.suspendedLanes | t)) === 0 ? n : 0;
	}
	function yt(e) {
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
	function bt(e) {
		return e &= -e, 2 < e ? 8 < e ? e & 134217727 ? 32 : 268435456 : 8 : 2;
	}
	function xt() {
		var e = F.p;
		return e === 0 ? (e = window.event, e === void 0 ? 32 : Ch(e.type)) : e;
	}
	function St(e, t) {
		var n = F.p;
		try {
			return F.p = e, t();
		} finally {
			F.p = n;
		}
	}
	var Ct = Math.random().toString(36).slice(2), wt = "__reactFiber$" + Ct, Tt = "__reactProps$" + Ct, Et = "__reactContainer$" + Ct, Dt = "__reactEvents$" + Ct, Ot = "__reactListeners$" + Ct, kt = "__reactHandles$" + Ct, At = "__reactResources$" + Ct, jt = "__reactMarker$" + Ct, Mt = "__reactLoad$" + Ct;
	function Nt(e) {
		delete e[wt], delete e[Tt], delete e[Ot], delete e[kt];
	}
	function Pt(e) {
		var t;
		if (t = e[wt]) return t;
		for (var n = e.parentNode; n;) {
			if (t = n[Et] || n[wt]) {
				if (n = t.alternate, t.child !== null || n !== null && n.child !== null) for (e = fm(e); e !== null;) {
					if (n = e[wt]) return n;
					e = fm(e);
				}
				return t;
			}
			e = n, n = e.parentNode;
		}
		return null;
	}
	function Ft(e) {
		if (e = e[wt] || e[Et]) {
			var t = e.tag;
			if (t === 5 || t === 6 || t === 13 || t === 31 || t === 26 || t === 27 || t === 3) return e;
		}
		return null;
	}
	function It(e) {
		var t = e.tag;
		if (t === 5 || t === 26 || t === 27 || t === 6) return e.stateNode;
		throw Error(s(33));
	}
	function Lt(e) {
		var t = e[At];
		return t ||= e[At] = {
			hoistableStyles: /* @__PURE__ */ new Map(),
			hoistableScripts: /* @__PURE__ */ new Map()
		}, t;
	}
	function Rt(e) {
		e[jt] = !0;
	}
	function zt(e) {
		e[Mt] = void 0;
	}
	var Bt = /* @__PURE__ */ new Set(), Vt = {};
	function Ht(e, t) {
		Ut(e, t), Ut(e + "Capture", t);
	}
	function Ut(e, t) {
		for (Vt[e] = t, e = 0; e < t.length; e++) Bt.add(t[e]);
	}
	var Wt = RegExp("^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$"), Gt = {}, Kt = {};
	function qt(e) {
		return Le.call(Kt, e) ? !0 : Le.call(Gt, e) ? !1 : Wt.test(e) ? Kt[e] = !0 : (Gt[e] = !0, !1);
	}
	var L = !1;
	function Jt() {
		var e = L;
		return L = !1, e;
	}
	function Yt(e, t, n) {
		if (qt(t)) {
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
	function Xt(e, t, n) {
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
	function Zt(e, t, n, r) {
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
	function Qt(e) {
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
	function $t(e) {
		var t = e.type;
		return (e = e.nodeName) && e.toLowerCase() === "input" && (t === "checkbox" || t === "radio");
	}
	function en(e, t, n) {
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
	function tn(e) {
		if (!e._valueTracker) {
			var t = $t(e) ? "checked" : "value";
			e._valueTracker = en(e, t, "" + e[t]);
		}
	}
	function nn(e) {
		if (!e) return !1;
		var t = e._valueTracker;
		if (!t) return !0;
		var n = t.getValue(), r = "";
		return e && (r = $t(e) ? e.checked ? "true" : "false" : e.value), e = r, e !== n && (t.setValue(e), !0);
	}
	var rn = /[\n"\\]/g;
	function an(e) {
		return e.replace(rn, function(e) {
			return "\\" + e.charCodeAt(0).toString(16) + " ";
		});
	}
	function on(e, t, n, r, i, a, o, s) {
		e.name = "", o != null && typeof o != "function" && typeof o != "symbol" && typeof o != "boolean" ? e.type = o : e.removeAttribute("type"), t == null ? o !== "submit" && o !== "reset" || e.removeAttribute("value") : o === "number" ? (t === 0 && e.value === "" || e.value != t) && (e.value = "" + Qt(t)) : e.value !== "" + Qt(t) && (e.value = "" + Qt(t)), t == null ? n == null ? r != null && e.removeAttribute("value") : cn(e, Qt(n)) : o === "number" && e.value == t ? cn(e, Qt(e.value)) : cn(e, Qt(t)), i == null && a != null && (e.defaultChecked = !!a), i != null && (e.checked = i && typeof i != "function" && typeof i != "symbol"), s != null && typeof s != "function" && typeof s != "symbol" && typeof s != "boolean" ? e.name = "" + Qt(s) : e.removeAttribute("name");
	}
	function sn(e, t, n, r, i, a, o, s) {
		if (a != null && typeof a != "function" && typeof a != "symbol" && typeof a != "boolean" && (e.type = a), t != null || n != null) {
			if (!(a !== "submit" && a !== "reset" || t != null)) {
				tn(e);
				return;
			}
			n = n == null ? "" : "" + Qt(n), t = t == null ? n : "" + Qt(t), s || t === e.value || (e.value = t), e.defaultValue = t;
		}
		r ??= i, r = typeof r != "function" && typeof r != "symbol" && !!r, e.checked = s ? e.checked : !!r, e.defaultChecked = !!r, o != null && typeof o != "function" && typeof o != "symbol" && typeof o != "boolean" && (e.name = o), tn(e);
	}
	function cn(e, t) {
		e.defaultValue !== "" + t && (e.defaultValue = "" + t);
	}
	function ln(e, t, n, r) {
		if (e = e.options, t) {
			t = {};
			for (var i = 0; i < n.length; i++) t["$" + n[i]] = !0;
			for (n = 0; n < e.length; n++) i = t.hasOwnProperty("$" + e[n].value), e[n].selected !== i && (e[n].selected = i), i && r && (e[n].defaultSelected = !0);
		} else {
			for (n = "" + Qt(n), t = null, i = 0; i < e.length; i++) {
				if (e[i].value === n) {
					e[i].selected = !0, r && (e[i].defaultSelected = !0);
					return;
				}
				t !== null || e[i].disabled || (t = e[i]);
			}
			t !== null && (t.selected = !0);
		}
	}
	function un(e, t, n) {
		t != null && (t = "" + Qt(t), t !== e.value && (e.value = t), n == null) ? e.defaultValue !== t && (e.defaultValue = t) : e.defaultValue = n == null ? "" : "" + Qt(n);
	}
	function dn(e, t, n, r) {
		if (t == null) {
			if (r != null) {
				if (n != null) throw Error(s(92));
				if (ge(r)) {
					if (1 < r.length) throw Error(s(93));
					r = r[0];
				}
				n = r;
			}
			n ??= "", t = n;
		}
		n = Qt(t), e.defaultValue = n, r = e.textContent, r === n && r !== "" && r !== null && (e.value = r), tn(e);
	}
	function fn(e, t) {
		if (t) {
			var n = e.firstChild;
			if (n && n === e.lastChild && n.nodeType === 3) {
				n.nodeValue = t;
				return;
			}
		}
		e.textContent = t;
	}
	var pn = new Set("animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp".split(" "));
	function mn(e, t, n) {
		var r = t.indexOf("--") === 0;
		n == null || typeof n == "boolean" || n === "" ? r ? e.setProperty(t, "") : t === "float" ? e.cssFloat = "" : e[t] = "" : r ? e.setProperty(t, n) : typeof n != "number" || n === 0 || pn.has(t) ? t === "float" ? e.cssFloat = n : e[t] = ("" + n).trim() : e[t] = n + "px";
	}
	function hn(e, t, n) {
		if (t != null && typeof t != "object") throw Error(s(62));
		if (e = e.style, n != null) {
			for (var r in n) !n.hasOwnProperty(r) || t != null && t.hasOwnProperty(r) || (r.indexOf("--") === 0 ? e.setProperty(r, "") : r === "float" ? e.cssFloat = "" : e[r] = "", L = !0);
			for (var i in t) r = t[i], t.hasOwnProperty(i) && n[i] !== r && (mn(e, i, r), L = !0);
		} else for (var a in t) t.hasOwnProperty(a) && mn(e, a, t[a]);
	}
	function gn(e) {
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
	var _n = /* @__PURE__ */ new Map([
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
	]), vn = /^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;
	function yn(e) {
		return vn.test("" + e) ? "javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')" : e;
	}
	function bn() {}
	var xn = null;
	function Sn(e) {
		return e = e.target || e.srcElement || window, e.correspondingUseElement && (e = e.correspondingUseElement), e.nodeType === 3 ? e.parentNode : e;
	}
	var Cn = null, wn = null;
	function Tn(e) {
		var t = Ft(e);
		if (t && (e = t.stateNode)) {
			var n = e[Tt] || null;
			a: switch (e = t.stateNode, t.type) {
				case "input":
					if (on(e, n.value, n.defaultValue, n.defaultValue, n.checked, n.defaultChecked, n.type, n.name), t = n.name, n.type === "radio" && t != null) {
						for (n = e; n.parentNode;) n = n.parentNode;
						for (n = n.querySelectorAll("input[name=\"" + an("" + t) + "\"][type=\"radio\"]"), t = 0; t < n.length; t++) {
							var r = n[t];
							if (r !== e && r.form === e.form) {
								var i = r[Tt] || null;
								if (!i) throw Error(s(90));
								on(r, i.value, i.defaultValue, i.defaultValue, i.checked, i.defaultChecked, i.type, i.name);
							}
						}
						for (t = 0; t < n.length; t++) r = n[t], r.form === e.form && nn(r);
					}
					break a;
				case "textarea":
					un(e, n.value, n.defaultValue);
					break a;
				case "select": t = n.value, t != null && ln(e, !!n.multiple, t, !1);
			}
		}
	}
	var En = !1;
	function Dn(e, t, n) {
		if (En) return e(t, n);
		En = !0;
		try {
			return e(t);
		} finally {
			if (En = !1, (Cn !== null || wn !== null) && (zd(), Cn && (t = Cn, e = wn, wn = Cn = null, Tn(t), e))) for (t = 0; t < e.length; t++) Tn(e[t]);
		}
	}
	function On(e, t) {
		var n = e.stateNode;
		if (n === null) return null;
		var r = n[Tt] || null;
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
		if (n && typeof n != "function") throw Error(s(231, t, typeof n));
		return n;
	}
	var kn = typeof window < "u" && window.document !== void 0 && window.document.createElement !== void 0, An = !1;
	if (kn) try {
		var jn = {};
		Object.defineProperty(jn, "passive", { get: function() {
			An = !0;
		} }), window.addEventListener("test", jn, jn), window.removeEventListener("test", jn, jn);
	} catch {
		An = !1;
	}
	var Mn = null, Nn = null, Pn = null;
	function Fn() {
		if (Pn) return Pn;
		var e, t = Nn, n = t.length, r, i = "value" in Mn ? Mn.value : Mn.textContent, a = i.length;
		for (e = 0; e < n && t[e] === i[e]; e++);
		var o = n - e;
		for (r = 1; r <= o && t[n - r] === i[a - r]; r++);
		return Pn = i.slice(e, 1 < r ? 1 - r : void 0);
	}
	function In(e) {
		var t = e.keyCode;
		return "charCode" in e ? (e = e.charCode, e === 0 && t === 13 && (e = 13)) : e = t, e === 10 && (e = 13), 32 <= e || e === 13 ? e : 0;
	}
	function Ln() {
		return !0;
	}
	function Rn() {
		return !1;
	}
	function zn(e) {
		function t(t, n, r, i, a) {
			for (var o in this._reactName = t, this._targetInst = r, this.type = n, this.nativeEvent = i, this.target = a, this.currentTarget = null, e) e.hasOwnProperty(o) && (t = e[o], this[o] = t ? t(i) : i[o]);
			return this.isDefaultPrevented = (i.defaultPrevented == null ? !1 === i.returnValue : i.defaultPrevented) ? Ln : Rn, this.isPropagationStopped = Rn, this;
		}
		return E(t.prototype, {
			preventDefault: function() {
				this.defaultPrevented = !0;
				var e = this.nativeEvent;
				e && (e.preventDefault ? e.preventDefault() : typeof e.returnValue != "unknown" && (e.returnValue = !1), this.isDefaultPrevented = Ln);
			},
			stopPropagation: function() {
				var e = this.nativeEvent;
				e && (e.stopPropagation ? e.stopPropagation() : typeof e.cancelBubble != "unknown" && (e.cancelBubble = !0), this.isPropagationStopped = Ln);
			},
			persist: function() {},
			isPersistent: Ln
		}), t;
	}
	var Bn = {
		eventPhase: 0,
		bubbles: 0,
		cancelable: 0,
		timeStamp: function(e) {
			return e.timeStamp || Date.now();
		},
		defaultPrevented: 0,
		isTrusted: 0
	}, Vn = zn(Bn), Hn = E({}, Bn, {
		view: 0,
		detail: 0
	}), Un = zn(Hn), Wn, Gn, Kn, qn = E({}, Hn, {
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
		getModifierState: ir,
		button: 0,
		buttons: 0,
		relatedTarget: function(e) {
			return e.relatedTarget === void 0 ? e.fromElement === e.srcElement ? e.toElement : e.fromElement : e.relatedTarget;
		},
		movementX: function(e) {
			return "movementX" in e ? e.movementX : (e !== Kn && (Kn && e.type === "mousemove" ? (Wn = e.screenX - Kn.screenX, Gn = e.screenY - Kn.screenY) : Gn = Wn = 0, Kn = e), Wn);
		},
		movementY: function(e) {
			return "movementY" in e ? e.movementY : Gn;
		}
	}), Jn = zn(qn), Yn = zn(E({}, qn, { dataTransfer: 0 })), Xn = zn(E({}, Hn, { relatedTarget: 0 })), Zn = zn(E({}, Bn, {
		animationName: 0,
		elapsedTime: 0,
		pseudoElement: 0
	})), Qn = zn(E({}, Bn, { clipboardData: function(e) {
		return "clipboardData" in e ? e.clipboardData : window.clipboardData;
	} })), $n = zn(E({}, Bn, { data: 0 })), er = {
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
	}, tr = {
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
	}, nr = {
		Alt: "altKey",
		Control: "ctrlKey",
		Meta: "metaKey",
		Shift: "shiftKey"
	};
	function rr(e) {
		var t = this.nativeEvent;
		return t.getModifierState ? t.getModifierState(e) : (e = nr[e]) ? !!t[e] : !1;
	}
	function ir() {
		return rr;
	}
	var ar = zn(E({}, Hn, {
		key: function(e) {
			if (e.key) {
				var t = er[e.key] || e.key;
				if (t !== "Unidentified") return t;
			}
			return e.type === "keypress" ? (e = In(e), e === 13 ? "Enter" : String.fromCharCode(e)) : e.type === "keydown" || e.type === "keyup" ? tr[e.keyCode] || "Unidentified" : "";
		},
		code: 0,
		location: 0,
		ctrlKey: 0,
		shiftKey: 0,
		altKey: 0,
		metaKey: 0,
		repeat: 0,
		locale: 0,
		getModifierState: ir,
		charCode: function(e) {
			return e.type === "keypress" ? In(e) : 0;
		},
		keyCode: function(e) {
			return e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
		},
		which: function(e) {
			return e.type === "keypress" ? In(e) : e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
		}
	})), or = zn(E({}, qn, {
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
	})), sr = zn(E({}, Bn, { submitter: 0 })), cr = zn(E({}, Hn, {
		touches: 0,
		targetTouches: 0,
		changedTouches: 0,
		altKey: 0,
		metaKey: 0,
		ctrlKey: 0,
		shiftKey: 0,
		getModifierState: ir
	})), lr = zn(E({}, Bn, {
		propertyName: 0,
		elapsedTime: 0,
		pseudoElement: 0
	})), ur = zn(E({}, qn, {
		deltaX: function(e) {
			return "deltaX" in e ? e.deltaX : "wheelDeltaX" in e ? -e.wheelDeltaX : 0;
		},
		deltaY: function(e) {
			return "deltaY" in e ? e.deltaY : "wheelDeltaY" in e ? -e.wheelDeltaY : "wheelDelta" in e ? -e.wheelDelta : 0;
		},
		deltaZ: 0,
		deltaMode: 0
	})), dr = zn(E({}, Bn, {
		newState: 0,
		oldState: 0,
		source: 0
	})), fr = [
		9,
		13,
		27,
		32
	], pr = kn && "CompositionEvent" in window, mr = null;
	kn && "documentMode" in document && (mr = document.documentMode);
	var hr = kn && "TextEvent" in window && !mr, gr = kn && (!pr || mr && 8 < mr && 11 >= mr), _r = " ", vr = !1;
	function yr(e, t) {
		switch (e) {
			case "keyup": return fr.indexOf(t.keyCode) !== -1;
			case "keydown": return t.keyCode !== 229;
			case "keypress":
			case "mousedown":
			case "focusout": return !0;
			default: return !1;
		}
	}
	function br(e) {
		return e = e.detail, typeof e == "object" && "data" in e ? e.data : null;
	}
	var xr = !1;
	function Sr(e, t) {
		switch (e) {
			case "compositionend": return br(t);
			case "keypress": return t.which === 32 ? (vr = !0, _r) : null;
			case "textInput": return e = t.data, e === _r && vr ? null : e;
			default: return null;
		}
	}
	function Cr(e, t) {
		if (xr) return e === "compositionend" || !pr && yr(e, t) ? (e = Fn(), Pn = Nn = Mn = null, xr = !1, e) : null;
		switch (e) {
			case "paste": return null;
			case "keypress":
				if (!(t.ctrlKey || t.altKey || t.metaKey) || t.ctrlKey && t.altKey) {
					if (t.char && 1 < t.char.length) return t.char;
					if (t.which) return String.fromCharCode(t.which);
				}
				return null;
			case "compositionend": return gr && t.locale !== "ko" ? null : t.data;
			default: return null;
		}
	}
	var wr = {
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
	function Tr(e) {
		var t = e && e.nodeName && e.nodeName.toLowerCase();
		return t === "input" ? !!wr[e.type] : t === "textarea";
	}
	function Er(e, t, n, r) {
		Cn ? wn ? wn.push(r) : wn = [r] : Cn = r, t = Jf(t, "onChange"), 0 < t.length && (n = new Vn("onChange", "change", null, n, r), e.push({
			event: n,
			listeners: t
		}));
	}
	var Dr = null, Or = null;
	function kr(e) {
		Vf(e, 0);
	}
	function Ar(e) {
		if (nn(It(e))) return e;
	}
	function jr(e, t) {
		if (e === "change") return t;
	}
	var Mr = !1;
	if (kn) {
		var Nr;
		if (kn) {
			var Pr = "oninput" in document;
			if (!Pr) {
				var Fr = document.createElement("div");
				Fr.setAttribute("oninput", "return;"), Pr = typeof Fr.oninput == "function";
			}
			Nr = Pr;
		} else Nr = !1;
		Mr = Nr && (!document.documentMode || 9 < document.documentMode);
	}
	function Ir() {
		Dr && (Dr.detachEvent("onpropertychange", Lr), Or = Dr = null);
	}
	function Lr(e) {
		if (e.propertyName === "value" && Ar(Or)) {
			var t = [];
			Er(t, Or, e, Sn(e)), Dn(kr, t);
		}
	}
	function Rr(e, t, n) {
		e === "focusin" ? (Ir(), Dr = t, Or = n, Dr.attachEvent("onpropertychange", Lr)) : e === "focusout" && Ir();
	}
	function zr(e) {
		if (e === "selectionchange" || e === "keyup" || e === "keydown") return Ar(Or);
	}
	function Br(e, t) {
		if (e === "click") return Ar(t);
	}
	function Vr(e, t) {
		if (e === "input" || e === "change") return Ar(t);
	}
	function Hr(e, t) {
		return e === t && (e !== 0 || 1 / e == 1 / t) || e !== e && t !== t;
	}
	var Ur = typeof Object.is == "function" ? Object.is : Hr;
	function Wr(e, t) {
		if (Ur(e, t)) return !0;
		if (typeof e != "object" || !e || typeof t != "object" || !t) return !1;
		var n = Object.keys(e), r = Object.keys(t);
		if (n.length !== r.length) return !1;
		for (r = 0; r < n.length; r++) {
			var i = n[r];
			if (!Le.call(t, i) || !Ur(e[i], t[i])) return !1;
		}
		return !0;
	}
	function Gr(e) {
		if (e ||= typeof document < "u" ? document : void 0, e === void 0) return null;
		try {
			return e.activeElement || e.body;
		} catch {
			return e.body;
		}
	}
	function Kr(e) {
		for (; e && e.firstChild;) e = e.firstChild;
		return e;
	}
	function qr(e, t) {
		var n = Kr(e);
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
			n = Kr(n);
		}
	}
	function Jr(e, t) {
		return e && t ? e === t ? !0 : e && e.nodeType === 3 ? !1 : t && t.nodeType === 3 ? Jr(e, t.parentNode) : "contains" in e ? e.contains(t) : e.compareDocumentPosition ? !!(e.compareDocumentPosition(t) & 16) : !1 : !1;
	}
	function Yr(e) {
		e = e != null && e.ownerDocument != null && e.ownerDocument.defaultView != null ? e.ownerDocument.defaultView : window;
		for (var t = Gr(e.document); t instanceof e.HTMLIFrameElement;) {
			try {
				var n = typeof t.contentWindow.location.href == "string";
			} catch {
				n = !1;
			}
			if (n) e = t.contentWindow;
			else break;
			t = Gr(e.document);
		}
		return t;
	}
	function Xr(e) {
		var t = e && e.nodeName && e.nodeName.toLowerCase();
		return t && (t === "input" && (e.type === "text" || e.type === "search" || e.type === "tel" || e.type === "url" || e.type === "password") || t === "textarea" || e.contentEditable === "true");
	}
	var Zr = kn && "documentMode" in document && 11 >= document.documentMode, Qr = null, $r = null, ei = null, ti = !1;
	function ni(e, t, n) {
		var r = n.window === n ? n.document : n.nodeType === 9 ? n : n.ownerDocument;
		ti || Qr == null || Qr !== Gr(r) || (r = Qr, "selectionStart" in r && Xr(r) ? r = {
			start: r.selectionStart,
			end: r.selectionEnd
		} : (r = (r.ownerDocument && r.ownerDocument.defaultView || window).getSelection(), r = {
			anchorNode: r.anchorNode,
			anchorOffset: r.anchorOffset,
			focusNode: r.focusNode,
			focusOffset: r.focusOffset
		}), ei && Wr(ei, r) || (ei = r, r = Jf($r, "onSelect"), 0 < r.length && (t = new Vn("onSelect", "select", null, t, n), e.push({
			event: t,
			listeners: r
		}), t.target = Qr)));
	}
	function ri(e, t) {
		var n = {};
		return n[e.toLowerCase()] = t.toLowerCase(), n["Webkit" + e] = "webkit" + t, n["Moz" + e] = "moz" + t, n;
	}
	var ii = {
		animationend: ri("Animation", "AnimationEnd"),
		animationiteration: ri("Animation", "AnimationIteration"),
		animationstart: ri("Animation", "AnimationStart"),
		transitionrun: ri("Transition", "TransitionRun"),
		transitionstart: ri("Transition", "TransitionStart"),
		transitioncancel: ri("Transition", "TransitionCancel"),
		transitionend: ri("Transition", "TransitionEnd")
	}, ai = {}, oi = {};
	kn && (oi = document.createElement("div").style, "AnimationEvent" in window || (delete ii.animationend.animation, delete ii.animationiteration.animation, delete ii.animationstart.animation), "TransitionEvent" in window || delete ii.transitionend.transition);
	function si(e) {
		if (ai[e]) return ai[e];
		if (!ii[e]) return e;
		var t = ii[e], n;
		for (n in t) if (t.hasOwnProperty(n) && n in oi) return ai[e] = t[n];
		return e;
	}
	var ci = si("animationend"), li = si("animationiteration"), ui = si("animationstart"), di = si("transitionrun"), fi = si("transitionstart"), pi = si("transitioncancel"), mi = si("transitionend"), hi = /* @__PURE__ */ new Map(), gi = "abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error fullscreenChange fullscreenError gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(" ");
	gi.push("scrollEnd");
	function _i(e, t) {
		hi.set(e, t), Ht(t, [e]);
	}
	var vi = 0;
	function yi(e, t) {
		if (e.name != null && e.name !== "auto") return e.name;
		if (t.autoName !== null) return t.autoName;
		e = bd.identifierPrefix;
		var n = vi++;
		return e = "_" + e + "t_" + n.toString(32) + "_", t.autoName = e;
	}
	function bi(e) {
		if (e == null || typeof e == "string") return e;
		var t = null, n = Od;
		if (n !== null) for (var r = 0; r < n.length; r++) {
			var i = e[n[r]];
			if (i != null) {
				if (i === "none") return "none";
				t = t == null ? i : t + (" " + i);
			}
		}
		return t ?? e.default;
	}
	function xi(e, t) {
		return e = bi(e), t = bi(t), t == null ? e === "auto" ? null : e : t === "auto" ? null : t;
	}
	var Si = typeof reportError == "function" ? reportError : function(e) {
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
	}, Ci = [], wi = 0, Ti = 0;
	function Ei() {
		for (var e = wi, t = Ti = wi = 0; t < e;) {
			var n = Ci[t];
			Ci[t++] = null;
			var r = Ci[t];
			Ci[t++] = null;
			var i = Ci[t];
			Ci[t++] = null;
			var a = Ci[t];
			if (Ci[t++] = null, r !== null && i !== null) {
				var o = r.pending;
				o === null ? i.next = i : (i.next = o.next, o.next = i), r.pending = i;
			}
			a !== 0 && Ai(n, i, a);
		}
	}
	function Di(e, t, n, r) {
		Ci[wi++] = e, Ci[wi++] = t, Ci[wi++] = n, Ci[wi++] = r, Ti |= r, e.lanes |= r, e = e.alternate, e !== null && (e.lanes |= r);
	}
	function Oi(e, t, n, r) {
		return Di(e, t, n, r), ji(e);
	}
	function ki(e, t) {
		return Di(e, null, null, t), ji(e);
	}
	function Ai(e, t, n) {
		e.lanes |= n;
		var r = e.alternate;
		r !== null && (r.lanes |= n);
		for (var i = !1, a = e.return; a !== null;) a.childLanes |= n, r = a.alternate, r !== null && (r.childLanes |= n), a.tag === 22 && (e = a.stateNode, e === null || e._visibility & 1 || (i = !0)), e = a, a = a.return;
		return e.tag === 3 ? (a = e.stateNode, i && t !== null && (i = 31 - et(n), e = a.hiddenUpdates, r = e[i], r === null ? e[i] = [t] : r.push(t), t.lane = n | 536870912), a) : null;
	}
	function ji(e) {
		if (50 < kd) throw kd = 0, Ad = null, Error(s(185));
		for (var t = e.return; t !== null;) e = t, t = e.return;
		return e.tag === 3 ? e.stateNode : null;
	}
	var Mi = {};
	function Ni(e, t, n, r) {
		this.tag = e, this.key = n, this.sibling = this.child = this.return = this.stateNode = this.type = this.elementType = null, this.index = 0, this.refCleanup = this.ref = null, this.pendingProps = t, this.dependencies = this.memoizedState = this.updateQueue = this.memoizedProps = null, this.mode = r, this.subtreeFlags = this.flags = 0, this.deletions = null, this.childLanes = this.lanes = 0, this.alternate = null;
	}
	function Pi(e, t, n, r) {
		return new Ni(e, t, n, r);
	}
	function Fi(e) {
		return e = e.prototype, !(!e || !e.isReactComponent);
	}
	function Ii(e, t) {
		var n = e.alternate;
		return n === null ? (n = Pi(e.tag, t, e.key, e.mode), n.elementType = e.elementType, n.type = e.type, n.stateNode = e.stateNode, n.alternate = e, e.alternate = n) : (n.pendingProps = t, n.type = e.type, n.flags = 0, n.subtreeFlags = 0, n.deletions = null), n.flags = e.flags & 1206910976, n.childLanes = e.childLanes, n.lanes = e.lanes, n.child = e.child, n.memoizedProps = e.memoizedProps, n.memoizedState = e.memoizedState, n.updateQueue = e.updateQueue, t = e.dependencies, n.dependencies = t === null ? null : {
			lanes: t.lanes,
			firstContext: t.firstContext
		}, n.sibling = e.sibling, n.index = e.index, n.ref = e.ref, n.refCleanup = e.refCleanup, n;
	}
	function Li(e, t) {
		e.flags &= 1206910978;
		var n = e.alternate;
		return n === null ? (e.childLanes = 0, e.lanes = t, e.child = null, e.subtreeFlags = 0, e.memoizedProps = null, e.memoizedState = null, e.updateQueue = null, e.dependencies = null, e.stateNode = null) : (e.childLanes = n.childLanes, e.lanes = n.lanes, e.child = n.child, e.subtreeFlags = 0, e.deletions = null, e.memoizedProps = n.memoizedProps, e.memoizedState = n.memoizedState, e.updateQueue = n.updateQueue, e.type = n.type, t = n.dependencies, e.dependencies = t === null ? null : {
			lanes: t.lanes,
			firstContext: t.firstContext
		}), e;
	}
	function Ri(e, t, n, r, i, a) {
		var o = 0;
		if (r = e, typeof r == "function") Fi(r) && (o = 1);
		else if (typeof r == "string") o = qm(e, n, Se.current) ? 26 : e === "html" || e === "head" || e === "body" ? 27 : 5;
		else a: switch (r) {
			case se: return e = Pi(31, n, t, i), e.elementType = se, e.lanes = a, e;
			case A: return zi(n.children, i, a, t);
			case j:
				o = 8, i |= 24;
				break;
			case te: return e = Pi(12, n, t, i | 2), e.elementType = te, e.lanes = a, e;
			case re: return e = Pi(13, n, t, i), e.elementType = re, e.lanes = a, e;
			case ie: return e = Pi(19, n, t, i), e.elementType = ie, e.lanes = a, e;
			case ce:
			case ue: return e = i | 32, e = Pi(30, n, t, e), e.elementType = ue, e.lanes = a, e.stateNode = {
				autoName: null,
				paired: null,
				clones: null,
				ref: null
			}, e;
			default:
				if (typeof r == "object" && r) switch (r.$$typeof) {
					case N:
						o = 10;
						break a;
					case M:
						o = 9;
						break a;
					case ne:
						o = 11;
						break a;
					case ae:
						o = 14;
						break a;
					case oe:
						o = 16, r = null;
						break a;
				}
				o = 29, n = Error(s(130, e === null ? "null" : typeof e, "")), r = null;
		}
		return t = Pi(o, n, t, i), t.elementType = e, t.type = r, t.lanes = a, t;
	}
	function zi(e, t, n, r) {
		return e = Pi(7, e, r, t), e.lanes = n, e;
	}
	function Bi(e, t, n) {
		return e = Pi(6, e, null, t), e.lanes = n, e;
	}
	function Vi(e) {
		var t = Pi(18, null, null, 0);
		return t.stateNode = e, t;
	}
	function Hi(e, t, n) {
		return t = Pi(4, e.children === null ? [] : e.children, e.key, t), t.lanes = n, t.stateNode = {
			containerInfo: e.containerInfo,
			pendingChildren: null,
			implementation: e.implementation
		}, t;
	}
	var Ui = /* @__PURE__ */ new WeakMap();
	function Wi(e, t) {
		if (typeof e == "object" && e) {
			var n = Ui.get(e);
			return n === void 0 ? (t = {
				value: e,
				source: t,
				stack: Ie(t)
			}, Ui.set(e, t), t) : n;
		}
		return {
			value: e,
			source: t,
			stack: Ie(t)
		};
	}
	var Gi = [], Ki = 0, qi = null, Ji = 0, Yi = [], Xi = 0, Zi = null, Qi = 1, $i = "";
	function ea(e, t) {
		Gi[Ki++] = Ji, Gi[Ki++] = qi, qi = e, Ji = t;
	}
	function ta(e, t, n) {
		Yi[Xi++] = Qi, Yi[Xi++] = $i, Yi[Xi++] = Zi, Zi = e;
		var r = Qi;
		e = $i;
		var i = 32 - et(r) - 1;
		r &= ~(1 << i), n += 1;
		var a = 32 - et(t) + i;
		if (30 < a) {
			var o = i - i % 5;
			a = (r & (1 << o) - 1).toString(32), r >>= o, i -= o, Qi = 1 << 32 - et(t) + i | n << i | r, $i = a + e;
		} else Qi = 1 << a | n << i | r, $i = e;
	}
	function na(e) {
		e.return !== null && (ea(e, 1), ta(e, 1, 0));
	}
	function ra(e) {
		for (; e === qi;) qi = Gi[--Ki], Gi[Ki] = null, Ji = Gi[--Ki], Gi[Ki] = null;
		for (; e === Zi;) Zi = Yi[--Xi], Yi[Xi] = null, $i = Yi[--Xi], Yi[Xi] = null, Qi = Yi[--Xi], Yi[Xi] = null;
	}
	function ia(e, t) {
		Yi[Xi++] = Qi, Yi[Xi++] = $i, Yi[Xi++] = Zi, Qi = t.id, $i = t.overflow, Zi = e;
	}
	var aa = null, R = null, z = !1, oa = null, sa = !1, ca = Error(s(519));
	function la(e) {
		throw ha(Wi(Error(s(418, 1 < arguments.length && arguments[1] !== void 0 && arguments[1] ? "text" : "HTML", "")), e)), ca;
	}
	function ua(e) {
		var t = e.stateNode, n = e.type, r = e.memoizedProps;
		switch (t[wt] = e, t[Tt] = r, n) {
			case "dialog":
				Q("cancel", t), Q("close", t);
				break;
			case "iframe":
			case "object":
			case "embed":
				Q("load", t);
				break;
			case "video":
			case "audio":
				for (n = 0; n < zf.length; n++) Q(zf[n], t);
				break;
			case "source":
				Q("error", t);
				break;
			case "img":
			case "image":
			case "link":
				Q("error", t), Q("load", t);
				break;
			case "details":
				Q("toggle", t);
				break;
			case "input":
				Q("invalid", t), sn(t, r.value, r.defaultValue, r.checked, r.defaultChecked, r.type, r.name, !0);
				break;
			case "select":
				Q("invalid", t);
				break;
			case "textarea": Q("invalid", t), dn(t, r.value, r.defaultValue, r.children);
		}
		n = r.children, typeof n != "string" && typeof n != "number" && typeof n != "bigint" || t.textContent === "" + n || !0 === r.suppressHydrationWarning || ep(t.textContent, n) ? (r.popover != null && (Q("beforetoggle", t), Q("toggle", t)), r.onScroll != null && Q("scroll", t), r.onScrollEnd != null && Q("scrollend", t), r.onClick != null && (t.onclick = bn), t = !0) : t = !1, t || la(e, !0);
	}
	function da(e) {
		for (aa = e.return; aa;) switch (aa.tag) {
			case 5:
			case 31:
			case 13:
				sa = !1;
				return;
			case 27:
			case 3:
				sa = !0;
				return;
			default: aa = aa.return;
		}
	}
	function fa(e) {
		if (e !== aa) return !1;
		if (!z) return da(e), z = !0, !1;
		var t = e.tag, n;
		if ((n = t !== 3 && t !== 27) && ((n = t === 5) && (n = e.type, n = n === "form" || n === "button" || pp(e.type, e.memoizedProps)), n = !n), n && R && la(e), da(e), t === 13) {
			if (e = e.memoizedState, e = e === null ? null : e.dehydrated, !e) throw Error(s(317));
			R = dm(e);
		} else if (t === 31) {
			if (e = e.memoizedState, e = e === null ? null : e.dehydrated, !e) throw Error(s(317));
			R = dm(e);
		} else t === 27 ? (t = R, Sp(e.type) ? (e = um, um = null, R = e) : R = t) : R = aa ? lm(e.stateNode.nextSibling) : null;
		return !0;
	}
	function pa() {
		R = aa = null, z = !1;
	}
	function ma() {
		var e = oa;
		return e !== null && (pd === null ? pd = e : pd.push.apply(pd, e), oa = null), e;
	}
	function ha(e) {
		oa === null ? oa = [e] : oa.push(e);
	}
	var ga = be(null), _a = null, va = null;
	function ya(e, t, n) {
		I(ga, t._currentValue), t._currentValue = n;
	}
	function ba(e) {
		e._currentValue = ga.current, xe(ga);
	}
	function xa(e, t, n) {
		for (; e !== null;) {
			var r = e.alternate;
			if ((e.childLanes & t) === t ? r !== null && (r.childLanes & t) !== t && (r.childLanes |= t) : (e.childLanes |= t, r !== null && (r.childLanes |= t)), e === n) break;
			e = e.return;
		}
	}
	function Sa(e, t, n, r) {
		var i = e.child;
		for (i !== null && (i.return = e); i !== null;) {
			var a = i.dependencies;
			if (a !== null) {
				var o = i.child;
				a = a.firstContext;
				a: for (; a !== null;) {
					var c = a;
					a = i;
					for (var l = 0; l < t.length; l++) if (c.context === t[l]) {
						a.lanes |= n, c = a.alternate, c !== null && (c.lanes |= n), xa(a.return, n, e), r || (o = null);
						break a;
					}
					a = c.next;
				}
			} else if (i.tag === 18) {
				if (o = i.return, o === null) throw Error(s(341));
				o.lanes |= n, a = o.alternate, a !== null && (a.lanes |= n), xa(o, n, e), o = null;
			} else i.tag === 13 && i.memoizedState !== null && i.memoizedState.dehydrated === null ? (i.lanes |= n, o = i.alternate, o !== null && (o.lanes |= n), xa(i.return, n, e), o = i.child, o = o === null ? null : o.sibling) : o = i.child;
			if (o !== null) o.return = i;
			else for (o = i; o !== null;) {
				if (o === e) {
					o = null;
					break;
				}
				if (i = o.sibling, i !== null) {
					i.return = o.return, o = i;
					break;
				}
				o = o.return;
			}
			i = o;
		}
	}
	function Ca(e, t, n, r) {
		e = null;
		for (var i = t, a = !1; i !== null;) {
			if (!a) {
				if (i.flags & 524288) a = !0;
				else if (i.flags & 262144) break;
			}
			if (i.tag === 10) {
				var o = i.alternate;
				if (o === null) throw Error(s(387));
				if (o = o.memoizedProps, o !== null) {
					var c = i.type;
					Ur(i.pendingProps.value, o.value) || (e === null ? e = [c] : e.push(c));
				}
			} else if (i === Te.current) {
				if (o = i.alternate, o === null) throw Error(s(387));
				o.memoizedState.memoizedState !== i.memoizedState.memoizedState && (e === null ? e = [sh] : e.push(sh));
			}
			i = i.return;
		}
		return e !== null && Sa(t, e, n, r), t.flags |= 262144, e !== null;
	}
	function wa(e) {
		for (e = e.firstContext; e !== null;) {
			if (!Ur(e.context._currentValue, e.memoizedValue)) return !0;
			e = e.next;
		}
		return !1;
	}
	function Ta(e) {
		_a = e, va = null, e = e.dependencies, e !== null && (e.firstContext = null);
	}
	function Ea(e) {
		return Oa(_a, e);
	}
	function Da(e, t) {
		return _a === null && Ta(e), Oa(e, t);
	}
	function Oa(e, t) {
		var n = t._currentValue;
		if (t = {
			context: t,
			memoizedValue: n,
			next: null
		}, va === null) {
			if (e === null) throw Error(s(308));
			va = t, e.dependencies = {
				lanes: 0,
				firstContext: t
			}, e.flags |= 524288;
		} else va = va.next = t;
		return n;
	}
	var ka = typeof AbortController < "u" ? AbortController : function() {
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
	}, Aa = t.unstable_scheduleCallback, ja = t.unstable_NormalPriority, Ma = {
		$$typeof: N,
		Consumer: null,
		Provider: null,
		_currentValue: null,
		_currentValue2: null,
		_threadCount: 0
	};
	function Na() {
		return {
			controller: new ka(),
			data: /* @__PURE__ */ new Map(),
			refCount: 0
		};
	}
	function Pa(e) {
		e.refCount--, e.refCount === 0 && Aa(ja, function() {
			e.controller.abort();
		});
	}
	function Fa(e, t) {
		if (e.pendingLanes & 4194048) {
			var n = e.transitionTypes;
			for (n === null && (n = e.transitionTypes = []), e = 0; e < t.length; e++) {
				var r = t[e];
				n.indexOf(r) === -1 && n.push(r);
			}
		}
	}
	var Ia = null;
	function La(e) {
		var t = e.transitionTypes;
		return e.transitionTypes = null, t;
	}
	var Ra = null, za = 0, Ba = 0, Va = null;
	function Ha(e, t) {
		if (Ra === null) {
			var n = Ra = [];
			za = 0, Ba = Pf(), Va = {
				status: "pending",
				value: void 0,
				then: function(e) {
					n.push(e);
				}
			};
		}
		return za++, t.then(Ua, Ua), t;
	}
	function Ua() {
		if (--za === 0 && (Ia = null, Ra !== null)) {
			Va !== null && (Va.status = "fulfilled");
			var e = Ra;
			Ra = null, Ba = 0, Va = null;
			for (var t = 0; t < e.length; t++) (0, e[t])();
		}
	}
	function Wa(e, t) {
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
	var Ga = P.S;
	P.S = function(e, t) {
		if (gd = He(), typeof t == "object" && t && typeof t.then == "function" && Ha(e, t), Ia !== null) for (var n = bf; n !== null;) Fa(n, Ia), n = n.next;
		if (n = e.types, n !== null) {
			for (var r = bf; r !== null;) Fa(r, n), r = r.next;
			if (Ba !== 0) {
				r = Ia, r === null && (r = Ia = []);
				for (var i = 0; i < n.length; i++) {
					var a = n[i];
					r.indexOf(a) === -1 && r.push(a);
				}
			}
		}
		Ga !== null && Ga(e, t);
	};
	var Ka = be(null);
	function qa() {
		var e = Ka.current;
		return e === null ? K.pooledCache : e;
	}
	function Ja(e, t) {
		t === null ? I(Ka, Ka.current) : I(Ka, t.pool);
	}
	function Ya() {
		var e = qa();
		return e === null ? null : {
			parent: Ma._currentValue,
			pool: e
		};
	}
	var Xa = Error(s(460)), Za = Error(s(474)), Qa = Error(s(542)), $a = { then: function() {} };
	function eo(e) {
		return e = e.status, e === "fulfilled" || e === "rejected";
	}
	function to(e, t, n) {
		switch (n = e[n], n === void 0 ? e.push(t) : n !== t && (t.then(bn, bn), t = n), t.status) {
			case "fulfilled": return t.value;
			case "rejected": throw e = t.reason, ao(e), e === void 0 && !("reason" in t) ? Error(s(600)) : e;
			default:
				if (typeof t.status == "string") t.then(bn, bn);
				else {
					if (e = K, e !== null && 100 < e.shellSuspendCounter) throw Error(s(482));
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
					case "rejected": throw e = t.reason, ao(e), e;
				}
				throw ro = t, Xa;
		}
	}
	function no(e) {
		try {
			var t = e._init;
			return t(e._payload);
		} catch (e) {
			throw typeof e == "object" && e && typeof e.then == "function" ? (ro = e, Xa) : e;
		}
	}
	var ro = null;
	function io() {
		if (ro === null) throw Error(s(459));
		var e = ro;
		return ro = null, e;
	}
	function ao(e) {
		if (e === Xa || e === Qa) throw Error(s(483));
	}
	var oo = null, so = 0;
	function co(e) {
		var t = so;
		return so += 1, oo === null && (oo = []), to(oo, e, t);
	}
	function lo(e, t) {
		t = t.props.ref, e.ref = t === void 0 ? null : t;
	}
	function uo(e, t) {
		throw t.$$typeof === D ? Error(s(525)) : (e = Object.prototype.toString.call(t), Error(s(31, e === "[object Object]" ? "object with keys {" + Object.keys(t).join(", ") + "}" : e)));
	}
	function fo(e) {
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
		function i(e, t) {
			return e = Ii(e, t), e.index = 0, e.sibling = null, e;
		}
		function a(t, n, r) {
			return t.index = r, e ? (r = t.alternate, r === null ? (t.flags |= 134217730, n) : (r = r.index, r < n ? (t.flags |= 2, n) : r)) : (t.flags |= 1048576, n);
		}
		function o(t) {
			return e && t.alternate === null && (t.flags |= 134217730), t;
		}
		function c(e, t, n, r) {
			return t === null || t.tag !== 6 ? (t = Bi(n, e.mode, r), t.return = e, t) : (t = i(t, n), t.return = e, t);
		}
		function l(e, t, n, r) {
			var a = n.type;
			return a === A ? (e = d(e, t, n.props.children, r, n.key), lo(e, n), e) : t !== null && (t.elementType === a || typeof a == "object" && a && a.$$typeof === oe && no(a) === t.type) ? (t = i(t, n.props), lo(t, n), t.return = e, t) : (t = Ri(n.type, n.key, n.props, null, e.mode, r), lo(t, n), t.return = e, t);
		}
		function u(e, t, n, r) {
			return t === null || t.tag !== 4 || t.stateNode.containerInfo !== n.containerInfo || t.stateNode.implementation !== n.implementation ? (t = Hi(n, e.mode, r), t.return = e, t) : (t = i(t, n.children || []), t.return = e, t);
		}
		function d(e, t, n, r, a) {
			return t === null || t.tag !== 7 ? (t = zi(n, e.mode, r, a), t.return = e, t) : (t = i(t, n), t.return = e, t);
		}
		function f(e, t, n) {
			if (typeof t == "string" && t !== "" || typeof t == "number" || typeof t == "bigint") return t = Bi("" + t, e.mode, n), t.return = e, t;
			if (typeof t == "object" && t) {
				switch (t.$$typeof) {
					case O: return n = Ri(t.type, t.key, t.props, null, e.mode, n), lo(n, t), n.return = e, n;
					case k: return t = Hi(t, e.mode, n), t.return = e, t;
					case oe: return t = no(t), f(e, t, n);
				}
				if (ge(t) || pe(t)) return t = zi(t, e.mode, n, null), t.return = e, t;
				if (typeof t.then == "function") return f(e, co(t), n);
				if (t.$$typeof === N) return f(e, Da(e, t), n);
				uo(e, t);
			}
			return null;
		}
		function p(e, t, n, r) {
			var i = t === null ? null : t.key;
			if (typeof n == "string" && n !== "" || typeof n == "number" || typeof n == "bigint") return i === null ? c(e, t, "" + n, r) : null;
			if (typeof n == "object" && n) {
				switch (n.$$typeof) {
					case O: return n.key === i ? l(e, t, n, r) : null;
					case k: return n.key === i ? u(e, t, n, r) : null;
					case oe: return n = no(n), p(e, t, n, r);
				}
				if (ge(n) || pe(n)) return i === null ? d(e, t, n, r, null) : null;
				if (typeof n.then == "function") return p(e, t, co(n), r);
				if (n.$$typeof === N) return p(e, t, Da(e, n), r);
				uo(e, n);
			}
			return null;
		}
		function m(e, t, n, r, i) {
			if (typeof r == "string" && r !== "" || typeof r == "number" || typeof r == "bigint") return e = e.get(n) || null, c(t, e, "" + r, i);
			if (typeof r == "object" && r) {
				switch (r.$$typeof) {
					case O: return e = e.get(r.key === null ? n : r.key) || null, l(t, e, r, i);
					case k: return e = e.get(r.key === null ? n : r.key) || null, u(t, e, r, i);
					case oe: return r = no(r), m(e, t, n, r, i);
				}
				if (ge(r) || pe(r)) return e = e.get(n) || null, d(t, e, r, i, null);
				if (typeof r.then == "function") return m(e, t, n, co(r), i);
				if (r.$$typeof === N) return m(e, t, n, Da(t, r), i);
				uo(t, r);
			}
			return null;
		}
		function h(i, o, s, c) {
			for (var l = null, u = null, d = o, h = o = 0, g = null; d !== null && h < s.length; h++) {
				d.index > h ? (g = d, d = null) : g = d.sibling;
				var _ = p(i, d, s[h], c);
				if (_ === null) {
					d === null && (d = g);
					break;
				}
				e && d && _.alternate === null && t(i, d), o = a(_, o, h), u === null ? l = _ : u.sibling = _, u = _, d = g;
			}
			if (h === s.length) return n(i, d), z && ea(i, h), l;
			if (d === null) {
				for (; h < s.length; h++) d = f(i, s[h], c), d !== null && (o = a(d, o, h), u === null ? l = d : u.sibling = d, u = d);
				return z && ea(i, h), l;
			}
			for (d = r(d); h < s.length; h++) g = m(d, i, h, s[h], c), g !== null && (e && (_ = g.alternate, _ !== null && d.delete(_.key === null ? h : _.key)), o = a(g, o, h), u === null ? l = g : u.sibling = g, u = g);
			return e && d.forEach(function(e) {
				return t(i, e);
			}), z && ea(i, h), l;
		}
		function g(i, o, c, l) {
			if (c == null) throw Error(s(151));
			for (var u = null, d = null, h = o, g = o = 0, _ = null, v = c.next(); h !== null && !v.done; g++, v = c.next()) {
				h.index > g ? (_ = h, h = null) : _ = h.sibling;
				var y = p(i, h, v.value, l);
				if (y === null) {
					h === null && (h = _);
					break;
				}
				e && h && y.alternate === null && t(i, h), o = a(y, o, g), d === null ? u = y : d.sibling = y, d = y, h = _;
			}
			if (v.done) return n(i, h), z && ea(i, g), u;
			if (h === null) {
				for (; !v.done; g++, v = c.next()) v = f(i, v.value, l), v !== null && (o = a(v, o, g), d === null ? u = v : d.sibling = v, d = v);
				return z && ea(i, g), u;
			}
			for (h = r(h); !v.done; g++, v = c.next()) v = m(h, i, g, v.value, l), v !== null && (e && (_ = v.alternate, _ !== null && h.delete(_.key === null ? g : _.key)), o = a(v, o, g), d === null ? u = v : d.sibling = v, d = v);
			return e && h.forEach(function(e) {
				return t(i, e);
			}), z && ea(i, g), u;
		}
		function _(e, r, a, c) {
			if (typeof a == "object" && a && a.type === A && a.key === null && a.props.ref === void 0 && (a = a.props.children), typeof a == "object" && a) {
				switch (a.$$typeof) {
					case O:
						a: {
							for (var l = a.key; r !== null;) {
								if (r.key === l) {
									if (l = a.type, l === A) {
										if (r.tag === 7) {
											n(e, r.sibling), c = i(r, a.props.children), lo(c, a), c.return = e, e = c;
											break a;
										}
									} else if (r.elementType === l || typeof l == "object" && l && l.$$typeof === oe && no(l) === r.type) {
										n(e, r.sibling), c = i(r, a.props), lo(c, a), c.return = e, e = c;
										break a;
									}
									n(e, r);
									break;
								}
								t(e, r), r = r.sibling;
							}
							a.type === A ? (c = zi(a.props.children, e.mode, c, a.key), lo(c, a), c.return = e, e = c) : (c = Ri(a.type, a.key, a.props, null, e.mode, c), lo(c, a), c.return = e, e = c);
						}
						return o(e);
					case k:
						a: {
							for (l = a.key; r !== null;) {
								if (r.key === l) {
									if (r.tag === 4 && r.stateNode.containerInfo === a.containerInfo && r.stateNode.implementation === a.implementation) {
										n(e, r.sibling), c = i(r, a.children || []), c.return = e, e = c;
										break a;
									}
									n(e, r);
									break;
								}
								t(e, r), r = r.sibling;
							}
							c = Hi(a, e.mode, c), c.return = e, e = c;
						}
						return o(e);
					case oe: return a = no(a), _(e, r, a, c);
				}
				if (ge(a)) return h(e, r, a, c);
				if (pe(a)) {
					if (l = pe(a), typeof l != "function") throw Error(s(150));
					return a = l.call(a), g(e, r, a, c);
				}
				if (typeof a.then == "function") return _(e, r, co(a), c);
				if (a.$$typeof === N) return _(e, r, Da(e, a), c);
				uo(e, a);
			}
			return typeof a == "string" && a !== "" || typeof a == "number" || typeof a == "bigint" ? (a = "" + a, r !== null && r.tag === 6 ? (n(e, r.sibling), c = i(r, a), c.return = e, e = c) : (n(e, r), c = Bi(a, e.mode, c), c.return = e, e = c), o(e)) : n(e, r);
		}
		return function(e, t, n, r) {
			try {
				so = 0;
				var i = _(e, t, n, r);
				return oo = null, i;
			} catch (t) {
				if (t === Xa || t === Qa) throw t;
				var a = Pi(29, t, null, e.mode);
				return a.lanes = r, a.return = e, a;
			}
		};
	}
	var po = fo(!0), mo = fo(!1), ho = !1;
	function go(e) {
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
	function _o(e, t) {
		e = e.updateQueue, t.updateQueue === e && (t.updateQueue = {
			baseState: e.baseState,
			firstBaseUpdate: e.firstBaseUpdate,
			lastBaseUpdate: e.lastBaseUpdate,
			shared: e.shared,
			callbacks: null
		});
	}
	function vo(e) {
		return {
			lane: e,
			tag: 0,
			payload: null,
			callback: null,
			next: null
		};
	}
	function yo(e, t, n) {
		var r = e.updateQueue;
		if (r === null) return null;
		if (r = r.shared, G & 2) {
			var i = r.pending;
			return i === null ? t.next = t : (t.next = i.next, i.next = t), r.pending = t, t = ji(e), Ai(e, null, n), t;
		}
		return Di(e, r, t, n), ji(e);
	}
	function bo(e, t, n) {
		if (t = t.updateQueue, t !== null && (t = t.shared, n & 4194048)) {
			var r = t.lanes;
			r &= e.pendingLanes, n |= r, t.lanes = n, _t(e, n);
		}
	}
	function xo(e, t) {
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
	var So = !1;
	function Co() {
		if (So) {
			var e = Va;
			if (e !== null) throw e;
		}
	}
	function wo(e, t, n, r) {
		So = !1;
		var i = e.updateQueue;
		ho = !1;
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
				if (p ? (J & f) === f : (r & f) === f) {
					f !== 0 && f === Ba && (So = !0), u !== null && (u = u.next = {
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
								d = E({}, d, f);
								break a;
							case 2: ho = !0;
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
			u === null && (c = d), i.baseState = c, i.firstBaseUpdate = l, i.lastBaseUpdate = u, a === null && (i.shared.lanes = 0), sd |= o, e.lanes = o, e.memoizedState = d;
		}
	}
	function To(e, t) {
		if (typeof e != "function") throw Error(s(191, e));
		e.call(t);
	}
	function Eo(e, t) {
		var n = e.callbacks;
		if (n !== null) for (e.callbacks = null, e = 0; e < n.length; e++) To(n[e], t);
	}
	var Do = be(null), Oo = be(0);
	function ko(e, t) {
		e = ad, I(Oo, e), I(Do, t), ad = e | t.baseLanes;
	}
	function Ao() {
		I(Oo, ad), I(Do, Do.current);
	}
	function jo() {
		ad = Oo.current, xe(Do), xe(Oo);
	}
	var Mo = be(null), No = null;
	function Po(e) {
		var t = e.alternate;
		I(zo, zo.current & 1), I(Mo, e), No === null && (t === null || Do.current !== null || t.memoizedState !== null) && (No = e);
	}
	function Fo(e) {
		I(zo, zo.current), I(Mo, e), No === null && (No = e);
	}
	function Io(e) {
		e.tag === 22 ? (I(zo, zo.current), I(Mo, e), No === null && (No = e)) : Lo();
	}
	function Lo() {
		I(zo, zo.current), I(Mo, Mo.current);
	}
	function Ro(e) {
		xe(Mo), No === e && (No = null), xe(zo);
	}
	var zo = be(0);
	function Bo(e, t) {
		I(Mo, Mo.current), I(zo, t);
	}
	function Vo(e) {
		xe(zo), xe(Mo), No === e && (No = null);
	}
	function Ho(e) {
		for (var t = e; t !== null;) {
			if (t.tag === 13) {
				var n = t.memoizedState;
				if (n !== null && (n = n.dehydrated, n === null || om(n) || sm(n))) return t;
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
	var Uo = 0, B = null, V = null, Wo = null, Go = !1, Ko = !1, qo = !1, Jo = 0, Yo = 0, Xo = null, Zo = 0;
	function Qo() {
		throw Error(s(321));
	}
	function $o(e, t) {
		if (t === null) return !1;
		for (var n = 0; n < t.length && n < e.length; n++) if (!Ur(e[n], t[n])) return !1;
		return !0;
	}
	function es(e, t, n, r, i, a) {
		return Uo = a, B = t, t.memoizedState = null, t.updateQueue = null, t.lanes = 0, P.H = e === null || e.memoizedState === null ? _c : vc, qo = !1, a = n(r, i), qo = !1, Ko && (a = ns(t, n, r, i)), ts(e), a;
	}
	function ts(e) {
		P.H = gc;
		var t = V !== null && V.next !== null;
		if (Uo = 0, Wo = V = B = null, Go = !1, Yo = 0, Xo = null, t) throw Error(s(300));
		e === null || Fc || (e = e.dependencies, e !== null && wa(e) && (Fc = !0));
	}
	function ns(e, t, n, r) {
		B = e;
		var i = 0;
		do {
			if (Ko && (Xo = null), Yo = 0, Ko = !1, 25 <= i) throw Error(s(301));
			if (i += 1, Wo = V = null, e.updateQueue != null) {
				var a = e.updateQueue;
				a.lastEffect = null, a.events = null, a.stores = null, a.memoCache != null && (a.memoCache.index = 0);
			}
			P.H = yc, a = t(n, r);
		} while (Ko);
		return a;
	}
	function rs() {
		var e = P.H, t = e.useState()[0];
		return t = typeof t.then == "function" ? us(t) : t, e = e.useState()[0], (V === null ? null : V.memoizedState) !== e && (B.flags |= 1024), t;
	}
	function is() {
		var e = Jo !== 0;
		return Jo = 0, e;
	}
	function as(e, t, n) {
		t.updateQueue = e.updateQueue, t.flags &= -2053, e.lanes &= ~n;
	}
	function os(e) {
		if (Go) {
			for (e = e.memoizedState; e !== null;) {
				var t = e.queue;
				t !== null && (t.pending = null), e = e.next;
			}
			Go = !1;
		}
		Uo = 0, Wo = V = B = null, Ko = !1, Yo = Jo = 0, Xo = null;
	}
	function ss() {
		var e = {
			memoizedState: null,
			baseState: null,
			baseQueue: null,
			queue: null,
			next: null
		};
		return Wo === null ? B.memoizedState = Wo = e : Wo = Wo.next = e, Wo;
	}
	function cs() {
		if (V === null) {
			var e = B.alternate;
			e = e === null ? null : e.memoizedState;
		} else e = V.next;
		var t = Wo === null ? B.memoizedState : Wo.next;
		if (t !== null) Wo = t, V = e;
		else {
			if (e === null) throw B.alternate === null ? Error(s(467)) : Error(s(310));
			V = e, e = {
				memoizedState: V.memoizedState,
				baseState: V.baseState,
				baseQueue: V.baseQueue,
				queue: V.queue,
				next: null
			}, Wo === null ? B.memoizedState = Wo = e : Wo = Wo.next = e;
		}
		return Wo;
	}
	function ls() {
		return {
			lastEffect: null,
			events: null,
			stores: null,
			memoCache: null
		};
	}
	function us(e) {
		var t = Yo;
		return Yo += 1, Xo === null && (Xo = []), e = to(Xo, e, t), t = B, (Wo === null ? t.memoizedState : Wo.next) === null && (t = t.alternate, P.H = t === null || t.memoizedState === null ? _c : vc), e;
	}
	function ds(e) {
		if (typeof e == "object" && e) {
			if (typeof e.then == "function") return us(e);
			if (e.$$typeof === de) return;
			if (e.$$typeof === N) return Ea(e);
		}
		throw Error(s(438, String(e)));
	}
	function fs(e) {
		var t = null, n = B.updateQueue;
		if (n !== null && (t = n.memoCache), t == null) {
			var r = B.alternate;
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
		}, n === null && (n = ls(), B.updateQueue = n), n.memoCache = t, n = t.data[t.index], n === void 0) for (n = t.data[t.index] = Array(e), r = 0; r < e; r++) n[r] = le;
		return t.index++, n;
	}
	function ps(e, t) {
		return typeof t == "function" ? t(e) : t;
	}
	function ms(e) {
		return hs(cs(), V, e);
	}
	function hs(e, t, n) {
		var r = e.queue;
		if (r === null) throw Error(s(311));
		r.lastRenderedReducer = n;
		var i = e.baseQueue, a = r.pending;
		if (a !== null) {
			if (i !== null) {
				var o = i.next;
				i.next = a.next, a.next = o;
			}
			t.baseQueue = i = a, r.pending = null;
		}
		if (a = e.baseState, i === null) e.memoizedState = a;
		else {
			t = i.next;
			var c = o = null, l = null, u = t, d = !1;
			do {
				var f = u.lane & -536870913;
				if (f === u.lane ? (Uo & f) === f : (J & f) === f) {
					var p = u.revertLane;
					if (p === 0) l !== null && (l = l.next = {
						lane: 0,
						revertLane: 0,
						gesture: null,
						action: u.action,
						hasEagerState: u.hasEagerState,
						eagerState: u.eagerState,
						next: null
					}), f === Ba && (d = !0);
					else if ((Uo & p) === p) {
						u = u.next, p === Ba && (d = !0);
						continue;
					} else f = {
						lane: 0,
						revertLane: u.revertLane,
						gesture: null,
						action: u.action,
						hasEagerState: u.hasEagerState,
						eagerState: u.eagerState,
						next: null
					}, l === null ? (c = l = f, o = a) : l = l.next = f, B.lanes |= p, sd |= p;
					f = u.action, qo && n(a, f), a = u.hasEagerState ? u.eagerState : n(a, f);
				} else p = {
					lane: f,
					revertLane: u.revertLane,
					gesture: u.gesture,
					action: u.action,
					hasEagerState: u.hasEagerState,
					eagerState: u.eagerState,
					next: null
				}, l === null ? (c = l = p, o = a) : l = l.next = p, B.lanes |= f, sd |= f;
				u = u.next;
			} while (u !== null && u !== t);
			if (l === null ? o = a : l.next = c, !Ur(a, e.memoizedState) && (Fc = !0, d && (n = Va, n !== null))) throw n;
			e.memoizedState = a, e.baseState = o, e.baseQueue = l, r.lastRenderedState = a;
		}
		return i === null && (r.lanes = 0), [e.memoizedState, r.dispatch];
	}
	function gs(e) {
		var t = cs(), n = t.queue;
		if (n === null) throw Error(s(311));
		n.lastRenderedReducer = e;
		var r = n.dispatch, i = n.pending, a = t.memoizedState;
		if (i !== null) {
			n.pending = null;
			var o = i = i.next;
			do
				a = e(a, o.action), o = o.next;
			while (o !== i);
			Ur(a, t.memoizedState) || (Fc = !0), t.memoizedState = a, t.baseQueue === null && (t.baseState = a), n.lastRenderedState = a;
		}
		return [a, r];
	}
	function _s(e, t, n) {
		var r = B, i = cs(), a = z;
		if (a) {
			if (n === void 0) throw Error(s(407));
			n = n();
		} else n = t();
		var o = !Ur((V || i).memoizedState, n);
		if (o && (i.memoizedState = n, Fc = !0), i = i.queue, Hs(bs.bind(null, r, i, e), [e]), e = i.getSnapshot !== t || o || Wo !== null && !!(Wo.memoizedState.tag & 1), Ls(e ? 9 : 8, { destroy: void 0 }, ys.bind(null, r, i, n, t), null), e) {
			if (r.flags |= 2048, K === null) throw Error(s(349));
			a || Uo & 127 || vs(r, t, n);
		}
		return n;
	}
	function vs(e, t, n) {
		e.flags |= 16384, e = {
			getSnapshot: t,
			value: n
		}, t = B.updateQueue, t === null ? (t = ls(), B.updateQueue = t, t.stores = [e]) : (n = t.stores, n === null ? t.stores = [e] : n.push(e));
	}
	function ys(e, t, n, r) {
		t.value = n, t.getSnapshot = r, xs(t) && Ss(e);
	}
	function bs(e, t, n) {
		return n(function() {
			xs(t) && Ss(e);
		});
	}
	function xs(e) {
		var t = e.getSnapshot;
		e = e.value;
		try {
			var n = t();
			return !Ur(e, n);
		} catch {
			return !0;
		}
	}
	function Ss(e) {
		var t = ki(e, 2);
		t !== null && Pd(t, e, 2);
	}
	function Cs(e) {
		var t = ss();
		if (typeof e == "function") {
			var n = e;
			if (e = n(), qo) {
				$e(!0);
				try {
					n();
				} finally {
					$e(!1);
				}
			}
		}
		return t.memoizedState = t.baseState = e, t.queue = {
			pending: null,
			lanes: 0,
			dispatch: null,
			lastRenderedReducer: ps,
			lastRenderedState: e
		}, t;
	}
	function ws(e, t, n, r) {
		return e.baseState = n, hs(e, V, typeof r == "function" ? r : ps);
	}
	function Ts(e, t, n, r, i) {
		if (pc(e)) throw Error(s(485));
		if (e = t.action, e !== null) {
			var a = {
				payload: i,
				action: e,
				next: null,
				isTransition: !0,
				status: "pending",
				value: null,
				reason: null,
				listeners: [],
				then: function(e) {
					a.listeners.push(e);
				}
			};
			P.T === null ? a.isTransition = !1 : n(!0), r(a), n = t.pending, n === null ? (a.next = t.pending = a, Es(t, a)) : (a.next = n.next, t.pending = n.next = a);
		}
	}
	function Es(e, t) {
		var n = t.action, r = t.payload, i = e.state;
		if (t.isTransition) {
			var a = P.T, o = {};
			o.types = a === null ? null : a.types, P.T = o;
			try {
				var s = n(i, r), c = P.S;
				c !== null && c(o, s), Ds(e, t, s);
			} catch (n) {
				ks(e, t, n);
			} finally {
				a !== null && o.types !== null && (a.types = o.types), P.T = a;
			}
		} else try {
			a = n(i, r), Ds(e, t, a);
		} catch (n) {
			ks(e, t, n);
		}
	}
	function Ds(e, t, n) {
		typeof n == "object" && n && typeof n.then == "function" ? n.then(function(n) {
			Os(e, t, n);
		}, function(n) {
			return ks(e, t, n);
		}) : Os(e, t, n);
	}
	function Os(e, t, n) {
		t.status = "fulfilled", t.value = n, As(t), e.state = n, t = e.pending, t !== null && (n = t.next, n === t ? e.pending = null : (n = n.next, t.next = n, Es(e, n)));
	}
	function ks(e, t, n) {
		var r = e.pending;
		if (e.pending = null, r !== null) {
			r = r.next;
			do
				t.status = "rejected", t.reason = n, As(t), t = t.next;
			while (t !== r);
		}
		e.action = null;
	}
	function As(e) {
		e = e.listeners;
		for (var t = 0; t < e.length; t++) (0, e[t])();
	}
	function js(e, t) {
		return t;
	}
	function Ms(e, t) {
		if (z) {
			var n = K.formState;
			if (n !== null) {
				a: {
					var r = B;
					if (z) {
						if (R) {
							b: {
								for (var i = R, a = sa; i.nodeType !== 8;) if (!a || (i = lm(i.nextSibling), i === null)) {
									i = null;
									break b;
								}
								a = i.data, i = a === "F!" || a === "F" ? i : null;
							}
							if (i) {
								R = lm(i.nextSibling), r = i.data === "F!";
								break a;
							}
						}
						la(r);
					}
					r = !1;
				}
				r && (t = n[0]);
			}
		}
		return n = ss(), n.memoizedState = n.baseState = t, r = {
			pending: null,
			lanes: 0,
			dispatch: null,
			lastRenderedReducer: js,
			lastRenderedState: t
		}, n.queue = r, n = uc.bind(null, B, r), r.dispatch = n, r = Cs(!1), a = fc.bind(null, B, !1, r.queue), r = ss(), i = {
			state: t,
			dispatch: null,
			action: e,
			pending: null
		}, r.queue = i, n = Ts.bind(null, B, i, a, n), i.dispatch = n, r.memoizedState = e, [
			t,
			n,
			!1
		];
	}
	function Ns(e) {
		return Ps(cs(), V, e);
	}
	function Ps(e, t, n) {
		if (t = hs(e, t, js)[0], e = ms(ps)[0], typeof t == "object" && t && typeof t.then == "function") try {
			var r = us(t);
		} catch (e) {
			throw e === Xa ? Qa : e;
		}
		else r = t;
		t = cs();
		var i = t.queue, a = i.dispatch;
		return n !== t.memoizedState && (B.flags |= 2048, Ls(9, { destroy: void 0 }, Fs.bind(null, i, n), null)), [
			r,
			a,
			e
		];
	}
	function Fs(e, t) {
		e.action = t;
	}
	function Is(e) {
		var t = cs(), n = V;
		if (n !== null) return Ps(t, n, e);
		cs(), t = t.memoizedState, n = cs();
		var r = n.queue.dispatch;
		return n.memoizedState = e, [
			t,
			r,
			!1
		];
	}
	function Ls(e, t, n, r) {
		return e = {
			tag: e,
			create: n,
			deps: r,
			inst: t,
			next: null
		}, t = B.updateQueue, t === null && (t = ls(), B.updateQueue = t), n = t.lastEffect, n === null ? t.lastEffect = e.next = e : (r = n.next, n.next = e, e.next = r, t.lastEffect = e), e;
	}
	function Rs() {
		return cs().memoizedState;
	}
	function zs(e, t, n, r) {
		var i = ss();
		B.flags |= e, i.memoizedState = Ls(1 | t, { destroy: void 0 }, n, r === void 0 ? null : r);
	}
	function Bs(e, t, n, r) {
		var i = cs();
		r = r === void 0 ? null : r;
		var a = i.memoizedState.inst;
		V !== null && r !== null && $o(r, V.memoizedState.deps) ? i.memoizedState = Ls(t, a, n, r) : (B.flags |= e, i.memoizedState = Ls(1 | t, a, n, r));
	}
	function Vs(e, t) {
		zs(8390656, 8, e, t);
	}
	function Hs(e, t) {
		Bs(2048, 8, e, t);
	}
	function Us(e) {
		B.flags |= 4;
		var t = B.updateQueue;
		if (t === null) t = ls(), B.updateQueue = t, t.events = [e];
		else {
			var n = t.events;
			n === null ? t.events = [e] : n.push(e);
		}
	}
	function Ws(e) {
		var t = cs().memoizedState;
		return Us({
			ref: t,
			nextImpl: e
		}), function() {
			if (G & 2) throw Error(s(440));
			return t.impl.apply(void 0, arguments);
		};
	}
	function Gs(e, t) {
		return Bs(4, 2, e, t);
	}
	function Ks(e, t) {
		return Bs(4, 4, e, t);
	}
	function qs(e, t) {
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
	function Js(e, t, n) {
		n = n == null ? null : n.concat([e]), Bs(4, 4, qs.bind(null, t, e), n);
	}
	function Ys() {}
	function Xs(e, t) {
		var n = cs();
		t = t === void 0 ? null : t;
		var r = n.memoizedState;
		return t !== null && $o(t, r[1]) ? r[0] : (n.memoizedState = [e, t], e);
	}
	function Zs(e, t) {
		var n = cs();
		t = t === void 0 ? null : t;
		var r = n.memoizedState;
		if (t !== null && $o(t, r[1])) return r[0];
		if (r = e(), qo) {
			$e(!0);
			try {
				e();
			} finally {
				$e(!1);
			}
		}
		return n.memoizedState = [r, t], r;
	}
	function Qs(e, t, n) {
		return n === void 0 || Uo & 1073741824 && !(J & 261930) ? e.memoizedState = t : (e.memoizedState = n, e = Md(), B.lanes |= e, sd |= e, n);
	}
	function $s(e, t, n, r) {
		return Ur(n, t) ? n : Do.current === null ? !(Uo & 106) || Uo & 1073741824 && !(J & 261930) ? (Fc = !0, e.memoizedState = n) : (e = Md(), B.lanes |= e, sd |= e, t) : (e = Qs(e, n, r), Ur(e, t) || (Fc = !0), e);
	}
	function ec(e, t, n, r, i) {
		var a = F.p;
		F.p = a !== 0 && 8 > a ? a : 8;
		var o = P.T, s = {};
		s.types = o === null ? null : o.types, P.T = s, fc(e, !1, t, n);
		try {
			var c = i(), l = P.S;
			l !== null && l(s, c), typeof c == "object" && c && typeof c.then == "function" ? dc(e, t, Wa(c, r), jd(e)) : dc(e, t, r, jd(e));
		} catch (n) {
			dc(e, t, {
				then: function() {},
				status: "rejected",
				reason: n
			}, jd());
		} finally {
			F.p = a, o !== null && s.types !== null && (o.types = s.types), P.T = o;
		}
	}
	function tc() {}
	function nc(e, t, n, r) {
		if (e.tag !== 5) throw Error(s(476));
		var i = rc(e).queue;
		ec(e, i, t, _e, n === null ? tc : function() {
			return ic(e), n(r);
		});
	}
	function rc(e) {
		var t = e.memoizedState;
		if (t !== null) return t;
		t = {
			memoizedState: _e,
			baseState: _e,
			baseQueue: null,
			queue: {
				pending: null,
				lanes: 0,
				dispatch: null,
				lastRenderedReducer: ps,
				lastRenderedState: _e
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
				lastRenderedReducer: ps,
				lastRenderedState: n
			},
			next: null
		}, e.memoizedState = t, e = e.alternate, e !== null && (e.memoizedState = t), t;
	}
	function ic(e) {
		var t = rc(e);
		t.next === null && (t = e.alternate.memoizedState), dc(e, t.next.queue, {}, jd());
	}
	function ac() {
		return Ea(sh);
	}
	function oc() {
		return cs().memoizedState;
	}
	function sc() {
		return cs().memoizedState;
	}
	function cc(e) {
		for (var t = e.return; t !== null;) {
			switch (t.tag) {
				case 24:
				case 3:
					var n = jd();
					e = vo(n);
					var r = yo(t, e, n);
					r !== null && (Pd(r, t, n), bo(r, t, n)), t = { cache: Na() }, e.payload = t;
					return;
			}
			t = t.return;
		}
	}
	function lc(e, t, n) {
		var r = jd();
		n = {
			lane: r,
			revertLane: 0,
			gesture: null,
			action: n,
			hasEagerState: !1,
			eagerState: null,
			next: null
		}, pc(e) ? mc(t, n) : (n = Oi(e, t, n, r), n !== null && (Pd(n, e, r), hc(n, t, r)));
	}
	function uc(e, t, n) {
		dc(e, t, n, jd());
	}
	function dc(e, t, n, r) {
		var i = {
			lane: r,
			revertLane: 0,
			gesture: null,
			action: n,
			hasEagerState: !1,
			eagerState: null,
			next: null
		};
		if (pc(e)) mc(t, i);
		else {
			var a = e.alternate;
			if (e.lanes === 0 && (a === null || a.lanes === 0) && (a = t.lastRenderedReducer, a !== null)) try {
				var o = t.lastRenderedState, s = a(o, n);
				if (i.hasEagerState = !0, i.eagerState = s, Ur(s, o)) return Di(e, t, i, 0), K === null && Ei(), !1;
			} catch {}
			if (n = Oi(e, t, i, r), n !== null) return Pd(n, e, r), hc(n, t, r), !0;
		}
		return !1;
	}
	function fc(e, t, n, r) {
		if (r = {
			lane: 2,
			revertLane: Pf(),
			gesture: null,
			action: r,
			hasEagerState: !1,
			eagerState: null,
			next: null
		}, pc(e)) {
			if (t) throw Error(s(479));
		} else t = Oi(e, n, r, 2), t !== null && Pd(t, e, 2);
	}
	function pc(e) {
		var t = e.alternate;
		return e === B || t !== null && t === B;
	}
	function mc(e, t) {
		Ko = Go = !0;
		var n = e.pending;
		n === null ? t.next = t : (t.next = n.next, n.next = t), e.pending = t;
	}
	function hc(e, t, n) {
		if (n & 4194048) {
			var r = t.lanes;
			r &= e.pendingLanes, n |= r, t.lanes = n, _t(e, n);
		}
	}
	var gc = {
		readContext: Ea,
		use: ds,
		useCallback: Qo,
		useContext: Qo,
		useEffect: Qo,
		useImperativeHandle: Qo,
		useLayoutEffect: Qo,
		useInsertionEffect: Qo,
		useMemo: Qo,
		useReducer: Qo,
		useRef: Qo,
		useState: Qo,
		useDebugValue: Qo,
		useDeferredValue: Qo,
		useTransition: Qo,
		useSyncExternalStore: Qo,
		useId: Qo,
		useHostTransitionStatus: Qo,
		useFormState: Qo,
		useActionState: Qo,
		useOptimistic: Qo,
		useMemoCache: Qo,
		useCacheRefresh: Qo,
		useEffectEvent: Qo
	}, _c = {
		readContext: Ea,
		use: ds,
		useCallback: function(e, t) {
			return ss().memoizedState = [e, t === void 0 ? null : t], e;
		},
		useContext: Ea,
		useEffect: Vs,
		useImperativeHandle: function(e, t, n) {
			n = n == null ? null : n.concat([e]), zs(4194308, 4, qs.bind(null, t, e), n);
		},
		useLayoutEffect: function(e, t) {
			return zs(4194308, 4, e, t);
		},
		useInsertionEffect: function(e, t) {
			zs(4, 2, e, t);
		},
		useMemo: function(e, t) {
			var n = ss();
			t = t === void 0 ? null : t;
			var r = e();
			if (qo) {
				$e(!0);
				try {
					e();
				} finally {
					$e(!1);
				}
			}
			return n.memoizedState = [r, t], r;
		},
		useReducer: function(e, t, n) {
			var r = ss();
			if (n !== void 0) {
				var i = n(t);
				if (qo) {
					$e(!0);
					try {
						n(t);
					} finally {
						$e(!1);
					}
				}
			} else i = t;
			return r.memoizedState = r.baseState = i, e = {
				pending: null,
				lanes: 0,
				dispatch: null,
				lastRenderedReducer: e,
				lastRenderedState: i
			}, r.queue = e, e = e.dispatch = lc.bind(null, B, e), [r.memoizedState, e];
		},
		useRef: function(e) {
			var t = ss();
			return e = { current: e }, t.memoizedState = e;
		},
		useState: function(e) {
			e = Cs(e);
			var t = e.queue, n = uc.bind(null, B, t);
			return t.dispatch = n, [e.memoizedState, n];
		},
		useDebugValue: Ys,
		useDeferredValue: function(e, t) {
			return Qs(ss(), e, t);
		},
		useTransition: function() {
			var e = Cs(!1);
			return e = ec.bind(null, B, e.queue, !0, !1), ss().memoizedState = e, [!1, e];
		},
		useSyncExternalStore: function(e, t, n) {
			var r = B, i = ss();
			if (z) {
				if (n === void 0) throw Error(s(407));
				n = n();
			} else {
				if (n = t(), K === null) throw Error(s(349));
				J & 127 || vs(r, t, n);
			}
			i.memoizedState = n;
			var a = {
				value: n,
				getSnapshot: t
			};
			return i.queue = a, Vs(bs.bind(null, r, a, e), [e]), r.flags |= 2048, Ls(9, { destroy: void 0 }, ys.bind(null, r, a, n, t), null), n;
		},
		useId: function() {
			var e = ss(), t = K.identifierPrefix;
			if (z) {
				var n = $i, r = Qi;
				n = (r & ~(1 << 32 - et(r) - 1)).toString(32) + n, t = "_" + t + "R_" + n, n = Jo++, 0 < n && (t += "H" + n.toString(32)), t += "_";
			} else n = Zo++, t = "_" + t + "r_" + n.toString(32) + "_";
			return e.memoizedState = t;
		},
		useHostTransitionStatus: ac,
		useFormState: Ms,
		useActionState: Ms,
		useOptimistic: function(e) {
			var t = ss();
			t.memoizedState = t.baseState = e;
			var n = {
				pending: null,
				lanes: 0,
				dispatch: null,
				lastRenderedReducer: null,
				lastRenderedState: null
			};
			return t.queue = n, t = fc.bind(null, B, !0, n), n.dispatch = t, [e, t];
		},
		useMemoCache: fs,
		useCacheRefresh: function() {
			return ss().memoizedState = cc.bind(null, B);
		},
		useEffectEvent: function(e) {
			var t = ss(), n = { impl: e };
			return t.memoizedState = n, function() {
				if (G & 2) throw Error(s(440));
				return n.impl.apply(void 0, arguments);
			};
		}
	}, vc = {
		readContext: Ea,
		use: ds,
		useCallback: Xs,
		useContext: Ea,
		useEffect: Hs,
		useImperativeHandle: Js,
		useInsertionEffect: Gs,
		useLayoutEffect: Ks,
		useMemo: Zs,
		useReducer: ms,
		useRef: Rs,
		useState: function() {
			return ms(ps);
		},
		useDebugValue: Ys,
		useDeferredValue: function(e, t) {
			return $s(cs(), V.memoizedState, e, t);
		},
		useTransition: function() {
			var e = ms(ps)[0], t = cs().memoizedState;
			return [typeof e == "boolean" ? e : us(e), t];
		},
		useSyncExternalStore: _s,
		useId: oc,
		useHostTransitionStatus: ac,
		useFormState: Ns,
		useActionState: Ns,
		useOptimistic: function(e, t) {
			return ws(cs(), V, e, t);
		},
		useMemoCache: fs,
		useCacheRefresh: sc,
		useEffectEvent: Ws
	}, yc = {
		readContext: Ea,
		use: ds,
		useCallback: Xs,
		useContext: Ea,
		useEffect: Hs,
		useImperativeHandle: Js,
		useInsertionEffect: Gs,
		useLayoutEffect: Ks,
		useMemo: Zs,
		useReducer: gs,
		useRef: Rs,
		useState: function() {
			return gs(ps);
		},
		useDebugValue: Ys,
		useDeferredValue: function(e, t) {
			var n = cs();
			return V === null ? Qs(n, e, t) : $s(n, V.memoizedState, e, t);
		},
		useTransition: function() {
			var e = gs(ps)[0], t = cs().memoizedState;
			return [typeof e == "boolean" ? e : us(e), t];
		},
		useSyncExternalStore: _s,
		useId: oc,
		useHostTransitionStatus: ac,
		useFormState: Is,
		useActionState: Is,
		useOptimistic: function(e, t) {
			var n = cs();
			return V === null ? (n.baseState = e, [e, n.queue.dispatch]) : ws(n, V, e, t);
		},
		useMemoCache: fs,
		useCacheRefresh: sc,
		useEffectEvent: Ws
	};
	function bc(e, t, n, r) {
		t = e.memoizedState, n = n(r, t), n = n == null ? t : E({}, t, n), e.memoizedState = n, e.lanes === 0 && (e.updateQueue.baseState = n);
	}
	var xc = {
		enqueueSetState: function(e, t, n) {
			e = e._reactInternals;
			var r = jd(), i = vo(r);
			i.payload = t, n != null && (i.callback = n), t = yo(e, i, r), t !== null && (Pd(t, e, r), bo(t, e, r));
		},
		enqueueReplaceState: function(e, t, n) {
			e = e._reactInternals;
			var r = jd(), i = vo(r);
			i.tag = 1, i.payload = t, n != null && (i.callback = n), t = yo(e, i, r), t !== null && (Pd(t, e, r), bo(t, e, r));
		},
		enqueueForceUpdate: function(e, t) {
			e = e._reactInternals;
			var n = jd(), r = vo(n);
			r.tag = 2, t != null && (r.callback = t), t = yo(e, r, n), t !== null && (Pd(t, e, n), bo(t, e, n));
		}
	};
	function Sc(e, t, n, r, i, a, o) {
		return e = e.stateNode, typeof e.shouldComponentUpdate == "function" ? e.shouldComponentUpdate(r, a, o) : t.prototype && t.prototype.isPureReactComponent ? !Wr(n, r) || !Wr(i, a) : !0;
	}
	function Cc(e, t, n, r) {
		e = t.state, typeof t.componentWillReceiveProps == "function" && t.componentWillReceiveProps(n, r), typeof t.UNSAFE_componentWillReceiveProps == "function" && t.UNSAFE_componentWillReceiveProps(n, r), t.state !== e && xc.enqueueReplaceState(t, t.state, null);
	}
	function wc(e, t) {
		var n = t;
		if ("ref" in t) for (var r in n = {}, t) r !== "ref" && (n[r] = t[r]);
		if (e = e.defaultProps) for (var i in n === t && (n = E({}, n)), e) n[i] === void 0 && (n[i] = e[i]);
		return n;
	}
	function Tc(e) {
		Si(e);
	}
	function Ec(e) {
		console.error(e);
	}
	function Dc(e) {
		Si(e);
	}
	function Oc(e, t) {
		try {
			var n = e.onUncaughtError;
			n(t.value, { componentStack: t.stack });
		} catch (e) {
			setTimeout(function() {
				throw e;
			});
		}
	}
	function kc(e, t, n) {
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
	function Ac(e, t, n) {
		return n = vo(n), n.tag = 3, n.payload = { element: null }, n.callback = function() {
			Oc(e, t);
		}, n;
	}
	function jc(e) {
		return e = vo(e), e.tag = 3, e;
	}
	function Mc(e, t, n, r) {
		var i = n.type.getDerivedStateFromError;
		if (typeof i == "function") {
			var a = r.value;
			e.payload = function() {
				return i(a);
			}, e.callback = function() {
				kc(t, n, r);
			};
		}
		var o = n.stateNode;
		o !== null && typeof o.componentDidCatch == "function" && (e.callback = function() {
			kc(t, n, r), typeof i != "function" && (yd === null ? yd = /* @__PURE__ */ new Set([this]) : yd.add(this));
			var e = r.stack;
			this.componentDidCatch(r.value, { componentStack: e === null ? "" : e });
		});
	}
	function Nc(e, t, n, r, i) {
		if (n.flags |= 32768, typeof r == "object" && r && typeof r.then == "function") {
			if (t = n.alternate, t !== null && Ca(t, n, i, !0), n = Mo.current, n !== null) {
				switch (n.tag) {
					case 31:
					case 13:
					case 19: return No === null ? Kd() : n.alternate === null && od === 0 && (od = 3), n.flags &= -257, n.flags |= 65536, n.lanes = i, r === $a ? n.flags |= 16384 : (t = n.updateQueue, t === null ? n.updateQueue = /* @__PURE__ */ new Set([r]) : t.add(r), mf(e, r, i)), !1;
					case 22: return n.flags |= 65536, r === $a ? n.flags |= 16384 : (t = n.updateQueue, t === null ? (t = {
						transitions: null,
						markerInstances: null,
						retryQueue: /* @__PURE__ */ new Set([r])
					}, n.updateQueue = t) : (n = t.retryQueue, n === null ? t.retryQueue = /* @__PURE__ */ new Set([r]) : n.add(r)), mf(e, r, i)), !1;
				}
				throw Error(s(435, n.tag));
			}
			return mf(e, r, i), Kd(), !1;
		}
		if (z) return t = Mo.current, t === null ? (r !== ca && (t = Error(s(423), { cause: r }), ha(Wi(t, n))), e = e.current.alternate, e.flags |= 65536, i &= -i, e.lanes |= i, r = Wi(r, n), i = Ac(e.stateNode, r, i), xo(e, i), od !== 4 && (od = 2)) : (!(t.flags & 65536) && (t.flags |= 256), t.flags |= 65536, t.lanes = i, r !== ca && (e = Error(s(422), { cause: r }), ha(Wi(e, n)))), !1;
		var a = Error(s(520), { cause: r });
		if (a = Wi(a, n), fd === null ? fd = [a] : fd.push(a), od !== 4 && (od = 2), t === null) return !0;
		r = Wi(r, n), n = t;
		do {
			switch (n.tag) {
				case 3: return n.flags |= 65536, e = i & -i, n.lanes |= e, e = Ac(n.stateNode, r, e), xo(n, e), !1;
				case 1:
					if (t = n.type, a = n.stateNode, !(n.flags & 128) && (typeof t.getDerivedStateFromError == "function" || a !== null && typeof a.componentDidCatch == "function" && (yd === null || !yd.has(a)))) return n.flags |= 65536, i &= -i, n.lanes |= i, i = jc(i), Mc(i, e, n, r), xo(n, i), !1;
					break;
				case 22: if (n.memoizedState !== null) return n.flags |= 65536, !1;
			}
			n = n.return;
		} while (n !== null);
		return !1;
	}
	var Pc = Error(s(461)), Fc = !1;
	function Ic(e, t, n, r) {
		t.child = e === null ? mo(t, null, n, r) : po(t, e.child, n, r);
	}
	function Lc(e, t, n, r, i) {
		n = n.render;
		var a = t.ref;
		if ("ref" in r) {
			var o = {};
			for (var s in r) s !== "ref" && (o[s] = r[s]);
		} else o = r;
		return Ta(t), r = es(e, t, n, o, a, i), s = is(), e !== null && !Fc ? (as(e, t, i), dl(e, t, i)) : (z && s && na(t), t.flags |= 1, Ic(e, t, r, i), t.child);
	}
	function Rc(e, t, n, r, i) {
		if (e === null) {
			var a = n.type;
			return typeof a == "function" && !Fi(a) && a.defaultProps === void 0 && n.compare === null ? (t.tag = 15, t.type = a, zc(e, t, a, r, i)) : (e = Ri(n.type, null, r, t, t.mode, i), e.ref = t.ref, e.return = t, t.child = e);
		}
		if (a = e.child, !fl(e, i)) {
			var o = a.memoizedProps;
			if (n = n.compare, n = n === null ? Wr : n, n(o, r) && e.ref === t.ref) return dl(e, t, i);
		}
		return t.flags |= 1, e = Ii(a, r), e.ref = t.ref, e.return = t, t.child = e;
	}
	function zc(e, t, n, r, i) {
		if (e !== null) {
			var a = e.memoizedProps;
			if (Wr(a, r) && e.ref === t.ref) {
				if (Fc = !1, t.pendingProps = r = a, fl(e, i)) e.flags & 131072 && (Fc = !0);
				else return t.lanes = e.lanes, dl(e, t, i);
			}
		}
		return qc(e, t, n, r, i);
	}
	function Bc(e, t, n, r) {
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
				return Hc(e, t, a, n, r);
			}
			if (n & 536870912) t.memoizedState = {
				baseLanes: 0,
				cachePool: null
			}, e !== null && Ja(t, a === null ? null : a.cachePool), a === null ? Ao() : ko(t, a), Io(t);
			else return r = t.lanes = 536870912, Hc(e, t, a === null ? n : a.baseLanes | n, n, r);
		} else a === null ? (e !== null && Ja(t, null), Ao(), Lo()) : (Ja(t, a.cachePool), ko(t, a), Lo(), t.memoizedState = null);
		return Ic(e, t, i, n), t.child;
	}
	function Vc(e, t) {
		return e !== null && e.tag === 22 || t.stateNode !== null || (t.stateNode = {
			_visibility: 1,
			_pendingMarkers: null,
			_retryCache: null,
			_transitions: null
		}), t.sibling;
	}
	function Hc(e, t, n, r, i) {
		var a = qa();
		return a = a === null ? null : {
			parent: Ma._currentValue,
			pool: a
		}, t.memoizedState = {
			baseLanes: n,
			cachePool: a
		}, e !== null && Ja(t, null), Ao(), Io(t), e !== null && Ca(e, t, r, !0), t.childLanes = i, null;
	}
	function Uc(e, t) {
		return t = nl({
			mode: t.mode,
			children: t.children
		}, e.mode), t.ref = e.ref, e.child = t, t.return = e, t;
	}
	function Wc(e, t, n) {
		return po(t, e.child, null, n), e = Uc(t, t.pendingProps), e.flags |= 2, Ro(t), t.memoizedState = null, e;
	}
	function Gc(e, t, n) {
		var r = t.pendingProps, i = !!(t.flags & 128);
		if (t.flags &= -129, e === null) {
			if (z) {
				if (r.mode === "hidden") return e = Uc(t, r), t.lanes = 536870912, e.memoizedState = {
					baseLanes: 0,
					cachePool: null
				}, Vc(null, e);
				if (Fo(t), (e = R) ? (e = am(e, sa), e = e !== null && e.data === "&" ? e : null, e !== null && (t.memoizedState = {
					dehydrated: e,
					treeContext: Zi === null ? null : {
						id: Qi,
						overflow: $i
					},
					retryLane: 536870912,
					hydrationErrors: null
				}, n = Vi(e), n.return = t, t.child = n, aa = t, R = null)) : e = null, e === null) throw la(t);
				return t.lanes = 536870912, null;
			}
			return Uc(t, r);
		}
		var a = e.memoizedState;
		if (a !== null) {
			var o = a.dehydrated;
			if (Fo(t), i) {
				if (t.flags & 256) t.flags &= -257, t = Wc(e, t, n);
				else if (t.memoizedState !== null) t.child = e.child, t.flags |= 128, t = null;
				else throw Error(s(558));
			} else if (Fc || Ca(e, t, n, !1), i = (n & e.childLanes) !== 0, Fc || i) {
				if (Do.current === null) {
					if (r = K, r !== null && (o = vt(r, n), o !== 0 && o !== a.retryLane)) throw a.retryLane = o, ki(e, o), Pd(r, e, o), Pc;
					Kd();
				}
				t = Wc(e, t, n);
			} else e = a.treeContext, R = lm(o.nextSibling), aa = t, z = !0, oa = null, sa = !1, e !== null && ia(t, e), t = Uc(t, r), t.flags |= 134221824;
			return t;
		}
		return e = Ii(e.child, {
			mode: r.mode,
			children: r.children
		}), e.ref = t.ref, t.child = e, e.return = t, e;
	}
	function Kc(e, t) {
		var n = t.ref;
		if (n === null) e !== null && e.ref !== null && (t.flags |= 4194816);
		else {
			if (typeof n != "function" && typeof n != "object") throw Error(s(284));
			(e === null || e.ref !== n) && (t.flags |= 4194816);
		}
	}
	function qc(e, t, n, r, i) {
		return Ta(t), n = es(e, t, n, r, void 0, i), r = is(), e !== null && !Fc ? (as(e, t, i), dl(e, t, i)) : (z && r && na(t), t.flags |= 1, Ic(e, t, n, i), t.child);
	}
	function Jc(e, t, n, r, i, a) {
		return Ta(t), t.updateQueue = null, n = ns(t, r, n, i), ts(e), r = is(), e !== null && !Fc ? (as(e, t, a), dl(e, t, a)) : (z && r && na(t), t.flags |= 1, Ic(e, t, n, a), t.child);
	}
	function Yc(e, t, n, r, i) {
		if (Ta(t), t.stateNode === null) {
			var a = Mi, o = n.contextType;
			typeof o == "object" && o && (a = Ea(o)), a = new n(r, a), t.memoizedState = a.state !== null && a.state !== void 0 ? a.state : null, a.updater = xc, t.stateNode = a, a._reactInternals = t, a = t.stateNode, a.props = r, a.state = t.memoizedState, a.refs = {}, go(t), o = n.contextType, a.context = typeof o == "object" && o ? Ea(o) : Mi, a.state = t.memoizedState, o = n.getDerivedStateFromProps, typeof o == "function" && (bc(t, n, o, r), a.state = t.memoizedState), typeof n.getDerivedStateFromProps == "function" || typeof a.getSnapshotBeforeUpdate == "function" || typeof a.UNSAFE_componentWillMount != "function" && typeof a.componentWillMount != "function" || (o = a.state, typeof a.componentWillMount == "function" && a.componentWillMount(), typeof a.UNSAFE_componentWillMount == "function" && a.UNSAFE_componentWillMount(), o !== a.state && xc.enqueueReplaceState(a, a.state, null), wo(t, r, a, i), Co(), a.state = t.memoizedState), typeof a.componentDidMount == "function" && (t.flags |= 4194308), r = !0;
		} else if (e === null) {
			a = t.stateNode;
			var s = t.memoizedProps, c = wc(n, s);
			a.props = c;
			var l = a.context, u = n.contextType;
			o = Mi, typeof u == "object" && u && (o = Ea(u));
			var d = n.getDerivedStateFromProps;
			u = typeof d == "function" || typeof a.getSnapshotBeforeUpdate == "function", s = t.pendingProps !== s, u || typeof a.UNSAFE_componentWillReceiveProps != "function" && typeof a.componentWillReceiveProps != "function" || (s || l !== o) && Cc(t, a, r, o), ho = !1;
			var f = t.memoizedState;
			a.state = f, wo(t, r, a, i), Co(), l = t.memoizedState, s || f !== l || ho ? (typeof d == "function" && (bc(t, n, d, r), l = t.memoizedState), (c = ho || Sc(t, n, c, r, f, l, o)) ? (u || typeof a.UNSAFE_componentWillMount != "function" && typeof a.componentWillMount != "function" || (typeof a.componentWillMount == "function" && a.componentWillMount(), typeof a.UNSAFE_componentWillMount == "function" && a.UNSAFE_componentWillMount()), typeof a.componentDidMount == "function" && (t.flags |= 4194308)) : (typeof a.componentDidMount == "function" && (t.flags |= 4194308), t.memoizedProps = r, t.memoizedState = l), a.props = r, a.state = l, a.context = o, r = c) : (typeof a.componentDidMount == "function" && (t.flags |= 4194308), r = !1);
		} else {
			a = t.stateNode, _o(e, t), o = t.memoizedProps, u = wc(n, o), a.props = u, d = t.pendingProps, f = a.context, l = n.contextType, c = Mi, typeof l == "object" && l && (c = Ea(l)), s = n.getDerivedStateFromProps, (l = typeof s == "function" || typeof a.getSnapshotBeforeUpdate == "function") || typeof a.UNSAFE_componentWillReceiveProps != "function" && typeof a.componentWillReceiveProps != "function" || (o !== d || f !== c) && Cc(t, a, r, c), ho = !1, f = t.memoizedState, a.state = f, wo(t, r, a, i), Co();
			var p = t.memoizedState;
			o !== d || f !== p || ho || e !== null && e.dependencies !== null && wa(e.dependencies) ? (typeof s == "function" && (bc(t, n, s, r), p = t.memoizedState), (u = ho || Sc(t, n, u, r, f, p, c) || e !== null && e.dependencies !== null && wa(e.dependencies)) ? (l || typeof a.UNSAFE_componentWillUpdate != "function" && typeof a.componentWillUpdate != "function" || (typeof a.componentWillUpdate == "function" && a.componentWillUpdate(r, p, c), typeof a.UNSAFE_componentWillUpdate == "function" && a.UNSAFE_componentWillUpdate(r, p, c)), typeof a.componentDidUpdate == "function" && (t.flags |= 4), typeof a.getSnapshotBeforeUpdate == "function" && (t.flags |= 1024)) : (typeof a.componentDidUpdate != "function" || o === e.memoizedProps && f === e.memoizedState || (t.flags |= 4), typeof a.getSnapshotBeforeUpdate != "function" || o === e.memoizedProps && f === e.memoizedState || (t.flags |= 1024), t.memoizedProps = r, t.memoizedState = p), a.props = r, a.state = p, a.context = c, r = u) : (typeof a.componentDidUpdate != "function" || o === e.memoizedProps && f === e.memoizedState || (t.flags |= 4), typeof a.getSnapshotBeforeUpdate != "function" || o === e.memoizedProps && f === e.memoizedState || (t.flags |= 1024), r = !1);
		}
		return a = r, Kc(e, t), r = !!(t.flags & 128), a || r ? (a = t.stateNode, n = r && typeof n.getDerivedStateFromError != "function" ? null : a.render(), t.flags |= 1, e !== null && r ? (t.child = po(t, e.child, null, i), t.child = po(t, null, n, i)) : Ic(e, t, n, i), t.memoizedState = a.state, e = t.child) : e = dl(e, t, i), e;
	}
	function Xc(e, t, n, r) {
		return pa(), t.flags |= 256, Ic(e, t, n, r), t.child;
	}
	var Zc = {
		dehydrated: null,
		treeContext: null,
		retryLane: 0,
		hydrationErrors: null
	};
	function Qc(e) {
		return {
			baseLanes: e,
			cachePool: Ya()
		};
	}
	function $c(e, t, n) {
		return e = e === null ? 0 : e.childLanes & ~n, t && (e |= ud), e;
	}
	function el(e, t, n) {
		var r = t.pendingProps, i = !1, a = !!(t.flags & 128), o;
		if ((o = a) || (o = e !== null && e.memoizedState === null ? !1 : !!(zo.current & 2)), o && (i = !0, t.flags &= -129), o = !!(t.flags & 32), t.flags &= -33, e === null) {
			if (z) {
				if (i ? Po(t) : Lo(), (e = R) ? (e = am(e, sa), e = e !== null && e.data !== "&" ? e : null, e !== null && (t.memoizedState = {
					dehydrated: e,
					treeContext: Zi === null ? null : {
						id: Qi,
						overflow: $i
					},
					retryLane: 536870912,
					hydrationErrors: null
				}, n = Vi(e), n.return = t, t.child = n, aa = t, R = null)) : e = null, e === null) throw la(t);
				return t.lanes = sm(e) ? 32 : 536870912, null;
			}
			return a = r.children, r = r.fallback, i ? (Lo(), i = t.mode, a = nl({
				mode: "hidden",
				children: a
			}, i), r = zi(r, i, n, null), a.return = t, r.return = t, a.sibling = r, t.child = a, r = t.child, r.memoizedState = Qc(n), r.childLanes = $c(e, o, n), t.memoizedState = Zc, Vc(null, r)) : (Po(t), tl(t, a));
		}
		var s = e.memoizedState;
		if (s !== null) {
			var c = s.dehydrated;
			if (c !== null) return il(e, t, a, o, r, c, s, n);
		}
		return i ? (Lo(), i = r.fallback, a = t.mode, s = e.child, c = s.sibling, r = Ii(s, {
			mode: "hidden",
			children: r.children
		}), r.subtreeFlags = s.subtreeFlags & 1206910976, c === null ? (i = zi(i, a, n, null), i.flags |= 2) : i = Ii(c, i), i.return = t, r.return = t, r.sibling = i, t.child = r, Vc(null, r), r = t.child, i = e.child.memoizedState, i === null ? i = Qc(n) : (a = i.cachePool, a === null ? a = Ya() : (s = Ma._currentValue, a = a.parent === s ? a : {
			parent: s,
			pool: s
		}), i = {
			baseLanes: i.baseLanes | n,
			cachePool: a
		}), r.memoizedState = i, r.childLanes = $c(e, o, n), t.memoizedState = Zc, Vc(e.child, r)) : (Po(t), n = e.child, e = n.sibling, n = Ii(n, {
			mode: "visible",
			children: r.children
		}), n.return = t, n.sibling = null, e !== null && (o = t.deletions, o === null ? (t.deletions = [e], t.flags |= 16) : o.push(e)), t.child = n, t.memoizedState = null, n);
	}
	function tl(e, t) {
		return t = nl({
			mode: "visible",
			children: t
		}, e.mode), t.return = e, e.child = t;
	}
	function nl(e, t) {
		return e = Pi(22, e, null, t), e.lanes = 0, e;
	}
	function rl(e, t, n) {
		return po(t, e.child, null, n), e = tl(t, t.pendingProps.children), e.flags |= 2, t.memoizedState = null, e;
	}
	function il(e, t, n, r, i, a, o, c) {
		if (n) return t.flags & 256 ? (Po(t), t.flags &= -257, rl(e, t, c)) : t.memoizedState === null ? (Lo(), a = i.fallback, o = t.mode, i = nl({
			mode: "visible",
			children: i.children
		}, o), a = zi(a, o, c, null), a.flags |= 2, i.return = t, a.return = t, i.sibling = a, t.child = i, po(t, e.child, null, c), i = t.child, i.memoizedState = Qc(c), i.childLanes = $c(e, r, c), t.memoizedState = Zc, Vc(null, i)) : (Lo(), t.child = e.child, t.flags |= 128, null);
		if (Po(t), sm(a)) {
			if (r = a.nextSibling && a.nextSibling.dataset, r) var l = r.dgst;
			return r = l, r !== "" && (i = Error(s(419)), i.stack = "", i.digest = r, ha({
				value: i,
				source: null,
				stack: null
			})), rl(e, t, c);
		}
		if (Fc || Ca(e, t, c, !1), r = (c & e.childLanes) !== 0, Fc || r) {
			if (Do.current !== null) return rl(e, t, c);
			if (r = K, r !== null && (i = vt(r, c), i !== 0 && i !== o.retryLane)) throw o.retryLane = i, ki(e, i), Pd(r, e, i), Pc;
			return om(a) || Kd(), rl(e, t, c);
		}
		return om(a) ? (t.flags |= 192, t.child = e.child, null) : (e = o.treeContext, R = lm(a.nextSibling), aa = t, z = !0, oa = null, sa = !1, e !== null && ia(t, e), t = tl(t, i.children), t.flags |= 134221824, t);
	}
	function al(e, t, n) {
		e.lanes |= t;
		var r = e.alternate;
		r !== null && (r.lanes |= t), xa(e.return, t, n);
	}
	function ol(e) {
		for (var t = null; e !== null;) {
			var n = e.alternate;
			n !== null && Ho(n) === null && (t = e), e = e.sibling;
		}
		return t;
	}
	function sl(e, t, n, r, i, a) {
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
	function cl(e) {
		var t = e.child;
		for (e.child = null; t !== null;) {
			var n = t.sibling;
			t.sibling = e.child, e.child = t, t = n;
		}
	}
	function ll(e, t, n) {
		var r = t.pendingProps, i = r.revealOrder, a = r.tail;
		r = r.children;
		var o = zo.current;
		if (t.flags & 128) return Bo(t, o), null;
		var s = !!(o & 2);
		if (s ? (o = o & 1 | 2, t.flags |= 128) : o &= 1, Bo(t, o), i === "backwards" && e !== null ? (cl(e), Ic(e, t, r, n), cl(e)) : Ic(e, t, r, n), r = z ? Ji : 0, !s && e !== null && e.flags & 128) a: for (e = t.child; e !== null;) {
			if (e.tag === 13) e.memoizedState !== null && al(e, n, t);
			else if (e.tag === 19) al(e, n, t);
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
				n = ol(t.child), n === null ? (i = t.child, t.child = null) : (i = n.sibling, n.sibling = null, cl(t)), sl(t, !0, i, null, a, r);
				break;
			case "unstable_legacy-backwards":
				for (n = null, i = t.child, t.child = null; i !== null;) {
					if (e = i.alternate, e !== null && Ho(e) === null) {
						t.child = i;
						break;
					}
					e = i.sibling, i.sibling = n, n = i, i = e;
				}
				sl(t, !0, n, null, a, r);
				break;
			case "together":
				sl(t, !1, null, null, void 0, r);
				break;
			case "independent":
				t.memoizedState = null;
				break;
			default: n = ol(t.child), n === null ? (i = t.child, t.child = null) : (i = n.sibling, n.sibling = null), sl(t, !1, i, n, a, r);
		}
		return t.child;
	}
	function ul(e, t, n) {
		var r = t.pendingProps;
		return ya(t, t.type, r.value), Ic(e, t, r.children, n), t.child;
	}
	function dl(e, t, n) {
		if (e !== null && (t.dependencies = e.dependencies), sd |= t.lanes, (n & t.childLanes) === 0) {
			if (e !== null) {
				if (Ca(e, t, n, !1), (n & t.childLanes) === 0) return null;
			} else return null;
		}
		if (e !== null && t.child !== e.child) throw Error(s(153));
		if (t.child !== null) {
			for (e = t.child, n = Ii(e, e.pendingProps), t.child = n, n.return = t; e.sibling !== null;) e = e.sibling, n = n.sibling = Ii(e, e.pendingProps), n.return = t;
			n.sibling = null;
		}
		return t.child;
	}
	function fl(e, t) {
		return (e.lanes & t) !== 0 || (e = e.dependencies, !!(e !== null && wa(e)));
	}
	function pl(e, t, n) {
		switch (t.tag) {
			case 3:
				Ee(t, t.stateNode.containerInfo), ya(t, Ma, e.memoizedState.cache), pa();
				break;
			case 27:
			case 5:
				Oe(t);
				break;
			case 4:
				Ee(t, t.stateNode.containerInfo);
				break;
			case 10:
				ya(t, t.type, t.memoizedProps.value);
				break;
			case 31:
				if (t.memoizedState !== null) return t.flags |= 128, Fo(t), null;
				break;
			case 13:
				var r = t.memoizedState;
				if (r !== null) {
					if (r.dehydrated !== null) return Po(t), t.flags |= 128, null;
					r = Ca(e, t, n, !1);
					var i = t.child.childLanes;
					return r || (n & i) !== 0 ? el(e, t, n) : (Po(t), e = dl(e, t, n), e === null ? null : e.sibling);
				}
				Po(t);
				break;
			case 19:
				if (t.flags & 128) return ll(e, t, n);
				if (i = !!(e.flags & 128), r = (n & t.childLanes) !== 0, r ||= (Ca(e, t, n, !1), (n & t.childLanes) !== 0), i) {
					if (r) return ll(e, t, n);
					t.flags |= 128;
				}
				if (i = t.memoizedState, i !== null && (i.rendering = null, i.tail = null, i.lastEffect = null), Bo(t, zo.current), r) break;
				return null;
			case 22: return t.lanes = 0, Bc(e, t, n, t.pendingProps);
			case 24: ya(t, Ma, e.memoizedState.cache);
		}
		return dl(e, t, n);
	}
	function ml(e, t, n) {
		if (e !== null) {
			if (e.memoizedProps !== t.pendingProps) Fc = !0;
			else {
				if (!fl(e, n) && !(t.flags & 128)) return Fc = !1, pl(e, t, n);
				Fc = !!(e.flags & 131072);
			}
		} else Fc = !1, z && t.flags & 1048576 && ta(t, Ji, t.index);
		switch (t.lanes = 0, t.tag) {
			case 16:
				a: {
					var r = t.pendingProps;
					if (e = no(t.elementType), t.type = e, typeof e == "function") Fi(e) ? (r = wc(e, r), t.tag = 1, t = Yc(null, t, e, r, n)) : (t.tag = 0, t = qc(null, t, e, r, n));
					else {
						if (e != null) {
							var i = e.$$typeof;
							if (i === ne) {
								t.tag = 11, t = Lc(null, t, e, r, n);
								break a;
							}
							if (i === ae) {
								t.tag = 14, t = Rc(null, t, e, r, n);
								break a;
							}
							if (i === N) {
								t.tag = 10, t.type = e, t = ul(null, t, n);
								break a;
							}
						}
						throw t = he(e) || e, Error(s(306, t, ""));
					}
				}
				return t;
			case 0: return qc(e, t, t.type, t.pendingProps, n);
			case 1: return r = t.type, i = wc(r, t.pendingProps), Yc(e, t, r, i, n);
			case 3:
				a: {
					if (Ee(t, t.stateNode.containerInfo), e === null) throw Error(s(387));
					r = t.pendingProps;
					var a = t.memoizedState;
					i = a.element, _o(e, t), wo(t, r, null, n);
					var o = t.memoizedState;
					if (r = o.cache, ya(t, Ma, r), r !== a.cache && Sa(t, [Ma], n, !0), Co(), r = o.element, a.isDehydrated) {
						if (a = {
							element: r,
							isDehydrated: !1,
							cache: o.cache
						}, t.updateQueue.baseState = a, t.memoizedState = a, t.flags & 256) {
							t = Xc(e, t, r, n);
							break a;
						}
						if (r !== i) {
							i = Wi(Error(s(424)), t), ha(i), t = Xc(e, t, r, n);
							break a;
						}
						switch (e = t.stateNode.containerInfo, e.nodeType) {
							case 9:
								e = e.body;
								break;
							default: e = e.nodeName === "HTML" ? e.ownerDocument.body : e;
						}
						for (R = lm(e.firstChild), aa = t, z = !0, oa = null, sa = !0, n = mo(t, null, r, n), t.child = n; n;) n.flags = n.flags & -3 | 134221824, n = n.sibling;
					} else {
						if (pa(), r === i) {
							t = dl(e, t, n);
							break a;
						}
						Ic(e, t, r, n);
					}
					t = t.child;
				}
				return t;
			case 26: return Kc(e, t), e === null ? (n = Nm(t.type, null, t.pendingProps, null)) ? t.memoizedState = n : z || (t.stateNode = fp(t.type, t.pendingProps, we.current, t)) : t.memoizedState = Nm(t.type, e.memoizedProps, t.pendingProps, e.memoizedState), null;
			case 27: return Oe(t), e === null && z && (r = t.stateNode = hm(t.type, t.pendingProps, we.current), aa = t, sa = !0, i = R, Sp(t.type) ? (um = i, R = lm(r.firstChild)) : R = i), Ic(e, t, t.pendingProps.children, n), Kc(e, t), e === null && (t.flags |= 4194304), t.child;
			case 5: return e === null && z && ((i = r = R) && (r = rm(r, t.type, t.pendingProps, sa), r === null ? i = !1 : (t.stateNode = r, aa = t, R = lm(r.firstChild), sa = !1, i = !0)), i || la(t)), Oe(t), i = t.type, a = t.pendingProps, o = e === null ? null : e.memoizedProps, r = a.children, pp(i, a) ? r = null : o !== null && pp(i, o) && (t.flags |= 32), t.memoizedState !== null && (i = es(e, t, rs, null, null, n), sh._currentValue = i), Kc(e, t), Ic(e, t, r, n), t.child;
			case 6: return e === null && z && ((e = n = R) && (n = im(n, t.pendingProps, sa), n === null ? e = !1 : (t.stateNode = n, aa = t, R = null, e = !0)), e || la(t)), null;
			case 13: return el(e, t, n);
			case 4: return Ee(t, t.stateNode.containerInfo), r = t.pendingProps, e === null ? t.child = po(t, null, r, n) : Ic(e, t, r, n), t.child;
			case 11: return Lc(e, t, t.type, t.pendingProps, n);
			case 7: return r = t.pendingProps, Kc(e, t), Ic(e, t, r, n), t.child;
			case 8: return Ic(e, t, t.pendingProps.children, n), t.child;
			case 12: return Ic(e, t, t.pendingProps.children, n), t.child;
			case 10: return ul(e, t, n);
			case 9: return i = t.type._context, r = t.pendingProps.children, Ta(t), i = Ea(i), r = r(i), t.flags |= 1, Ic(e, t, r, n), t.child;
			case 14: return Rc(e, t, t.type, t.pendingProps, n);
			case 15: return zc(e, t, t.type, t.pendingProps, n);
			case 19: return ll(e, t, n);
			case 31: return Gc(e, t, n);
			case 22: return Bc(e, t, n, t.pendingProps);
			case 24: return Ta(t), r = Ea(Ma), e === null ? (i = qa(), i === null && (i = K, a = Na(), i.pooledCache = a, a.refCount++, a !== null && (i.pooledCacheLanes |= n), i = a), t.memoizedState = {
				parent: r,
				cache: i
			}, go(t), ya(t, Ma, i)) : ((e.lanes & n) !== 0 && (_o(e, t), wo(t, null, null, n), Co()), i = e.memoizedState, a = t.memoizedState, i.parent === r ? (r = a.cache, ya(t, Ma, r), r !== i.cache && Sa(t, [Ma], n, !0)) : (i = {
				parent: r,
				cache: r
			}, t.memoizedState = i, t.lanes === 0 && (t.memoizedState = t.updateQueue.baseState = i), ya(t, Ma, r))), Ic(e, t, t.pendingProps.children, n), t.child;
			case 30: return t.stateNode === null && (t.stateNode = {
				autoName: null,
				paired: null,
				clones: null,
				ref: null
			}), r = t.pendingProps, r.name != null && r.name !== "auto" ? t.flags |= e === null ? 18882560 : 18874368 : z && na(t), e !== null && e.memoizedProps.name !== r.name ? t.flags |= 4194816 : Kc(e, t), Ic(e, t, r.children, n), t.child;
			case 29: throw t.pendingProps;
		}
		throw Error(s(156, t.tag));
	}
	function hl(e) {
		e.flags |= 4;
	}
	function gl(e, t, n, r, i) {
		var a;
		if ((a = !!(e.mode & 32)) && (a = n === null ? Jm(t, r) : Jm(t, r) && (r.src !== n.src || r.srcSet !== n.srcSet)), a) {
			if (e.flags |= 16777216, (i & 335544128) === i) {
				if (e.stateNode.complete) e.flags |= 8192;
				else if (Ud()) e.flags |= 8192;
				else throw ro = $a, Za;
			}
		} else e.flags &= -16777217;
	}
	function _l(e, t) {
		if (t.type !== "stylesheet" || t.state.loading & 4) e.flags &= -16777217;
		else if (e.flags |= 16777216, !Ym(t)) {
			if (Ud()) e.flags |= 8192;
			else throw ro = $a, Za;
		}
	}
	function vl(e, t) {
		t !== null && (e.flags |= 4), e.flags & 16384 && (t = e.tag === 22 ? 536870912 : ft(), e.lanes |= t, dd |= t);
	}
	function yl(e, t) {
		if (!z) switch (e.tailMode) {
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
	function H(e) {
		var t = e.alternate !== null && e.alternate.child === e.child, n = 0, r = 0;
		if (t) for (var i = e.child; i !== null;) n |= i.lanes | i.childLanes, r |= i.subtreeFlags & 1206910976, r |= i.flags & 1206910976, i.return = e, i = i.sibling;
		else for (i = e.child; i !== null;) n |= i.lanes | i.childLanes, r |= i.subtreeFlags, r |= i.flags, i.return = e, i = i.sibling;
		return e.subtreeFlags |= r, e.childLanes = n, t;
	}
	function bl(e, t, n) {
		var r = t.pendingProps;
		switch (ra(t), t.tag) {
			case 16:
			case 15:
			case 0:
			case 11:
			case 7:
			case 8:
			case 12:
			case 9:
			case 14: return H(t), null;
			case 1: return H(t), null;
			case 3: return n = t.stateNode, r = null, e !== null && (r = e.memoizedState.cache), t.memoizedState.cache !== r && (t.flags |= 2048), ba(Ma), De(), n.pendingContext && (n.context = n.pendingContext, n.pendingContext = null), (e === null || e.child === null) && (fa(t) ? hl(t) : e === null || e.memoizedState.isDehydrated && !(t.flags & 256) || (t.flags |= 1024, ma())), H(t), null;
			case 26:
				var i = t.type, a = t.memoizedState;
				return e === null ? (hl(t), a === null ? (H(t), gl(t, i, null, r, n)) : (H(t), _l(t, a))) : a ? a === e.memoizedState ? (H(t), t.flags &= -16777217) : (hl(t), H(t), _l(t, a)) : (e = e.memoizedProps, e !== r && hl(t), H(t), gl(t, i, e, r, n)), null;
			case 27:
				if (ke(t), n = we.current, i = t.type, e !== null && t.stateNode != null) e.memoizedProps !== r && hl(t);
				else {
					if (!r) {
						if (t.stateNode === null) throw Error(s(166));
						return H(t), t.subtreeFlags &= -33554433, null;
					}
					e = Se.current, fa(t) ? ua(t, e) : (e = hm(i, r, n), t.stateNode = e, hl(t));
				}
				return H(t), t.subtreeFlags &= -33554433, null;
			case 5:
				if (ke(t), i = t.type, e !== null && t.stateNode != null) e.memoizedProps !== r && hl(t);
				else {
					if (!r) {
						if (t.stateNode === null) throw Error(s(166));
						return H(t), t.subtreeFlags &= -33554433, null;
					}
					if (a = Se.current, fa(t)) ua(t, a);
					else {
						var o = lp(we.current);
						switch (a) {
							case 1:
								a = o.createElementNS("http://www.w3.org/2000/svg", i);
								break;
							case 2:
								a = o.createElementNS("http://www.w3.org/1998/Math/MathML", i);
								break;
							default: switch (i) {
								case "svg":
									a = o.createElementNS("http://www.w3.org/2000/svg", i);
									break;
								case "math":
									a = o.createElementNS("http://www.w3.org/1998/Math/MathML", i);
									break;
								case "script":
									a = o.createElement("div"), a.innerHTML = "<script><\/script>", a = a.removeChild(a.firstChild);
									break;
								case "select":
									a = typeof r.is == "string" ? o.createElement("select", { is: r.is }) : o.createElement("select"), r.multiple ? a.multiple = !0 : r.size && (a.size = r.size);
									break;
								default: a = typeof r.is == "string" ? o.createElement(i, { is: r.is }) : o.createElement(i);
							}
						}
						a[wt] = t, a[Tt] = r;
						a: for (o = t.child; o !== null;) {
							if (o.tag === 5 || o.tag === 6) a.appendChild(o.stateNode);
							else if (o.tag !== 4 && o.tag !== 27 && o.child !== null) {
								o.child.return = o, o = o.child;
								continue;
							}
							if (o === t) break a;
							for (; o.sibling === null;) {
								if (o.return === null || o.return === t) break a;
								o = o.return;
							}
							o.sibling.return = o.return, o = o.sibling;
						}
						t.stateNode = a;
						a: switch (np(a, i, r), i) {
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
						r && hl(t);
					}
				}
				return H(t), t.subtreeFlags &= -33554433, gl(t, t.type, e === null ? null : e.memoizedProps, t.pendingProps, n), null;
			case 6:
				if (e && t.stateNode != null) e.memoizedProps !== r && hl(t);
				else {
					if (typeof r != "string" && t.stateNode === null) throw Error(s(166));
					if (e = we.current, fa(t)) {
						if (e = t.stateNode, n = t.memoizedProps, r = null, i = aa, i !== null) switch (i.tag) {
							case 27:
							case 5: r = i.memoizedProps;
						}
						e[wt] = t, e = !!(e.nodeValue === n || r !== null && !0 === r.suppressHydrationWarning || ep(e.nodeValue, n)), e || la(t, !0);
					} else e = lp(e).createTextNode(r), e[wt] = t, t.stateNode = e;
				}
				return H(t), null;
			case 31:
				if (n = t.memoizedState, e === null || e.memoizedState !== null) {
					if (r = fa(t), n !== null) {
						if (e === null) {
							if (!r) throw Error(s(318));
							if (e = t.memoizedState, e = e === null ? null : e.dehydrated, !e) throw Error(s(557));
							e[wt] = t;
						} else pa(), !(t.flags & 128) && (t.memoizedState = null), t.flags |= 4;
						H(t), e = !1;
					} else n = ma(), e !== null && e.memoizedState !== null && (e.memoizedState.hydrationErrors = n), e = !0;
					if (!e) return t.flags & 256 ? (Ro(t), t) : (Ro(t), null);
					if (t.flags & 128) throw Error(s(558));
				}
				return H(t), null;
			case 13:
				if (r = t.memoizedState, e === null || e.memoizedState !== null && e.memoizedState.dehydrated !== null) {
					if (i = fa(t), r !== null && r.dehydrated !== null) {
						if (e === null) {
							if (!i) throw Error(s(318));
							if (i = t.memoizedState, i = i === null ? null : i.dehydrated, !i) throw Error(s(317));
							i[wt] = t;
						} else pa(), !(t.flags & 128) && (t.memoizedState = null), t.flags |= 4;
						H(t), i = !1;
					} else i = ma(), e !== null && e.memoizedState !== null && (e.memoizedState.hydrationErrors = i), i = !0;
					if (!i) return t.flags & 256 ? (Ro(t), t) : (Ro(t), null);
				}
				return Ro(t), t.flags & 128 ? (t.lanes = n, t) : (n = r !== null, e = e !== null && e.memoizedState !== null, n && (r = t.child, i = null, r.alternate !== null && r.alternate.memoizedState !== null && r.alternate.memoizedState.cachePool !== null && (i = r.alternate.memoizedState.cachePool.pool), a = null, r.memoizedState !== null && r.memoizedState.cachePool !== null && (a = r.memoizedState.cachePool.pool), a !== i && (r.flags |= 2048)), n !== e && n && (t.child.flags |= 8192), vl(t, t.updateQueue), H(t), null);
			case 4: return De(), e === null && Wf(t.stateNode.containerInfo), t.flags |= 67108864, H(t), null;
			case 10: return ba(t.type), H(t), null;
			case 19:
				if (Vo(t), r = t.memoizedState, r === null) return H(t), null;
				if (i = !!(t.flags & 128), a = r.rendering, a === null) {
					if (i) yl(r, !1);
					else {
						if (od !== 0 || e !== null && e.flags & 128) for (e = t.child; e !== null;) {
							if (a = Ho(e), a !== null) {
								for (t.flags |= 128, yl(r, !1), e = a.updateQueue, t.updateQueue = e, vl(t, e), t.subtreeFlags = 0, e = n, n = t.child; n !== null;) Li(n, e), n = n.sibling;
								return Bo(t, zo.current & 1 | 2), z && ea(t, r.treeForkCount), t.child;
							}
							e = e.sibling;
						}
						r.tail !== null && He() > _d && (t.flags |= 128, i = !0, yl(r, !1), t.lanes = 4194304);
					}
				} else {
					if (!i) {
						if (e = Ho(a), e !== null) {
							if (t.flags |= 128, i = !0, e = e.updateQueue, t.updateQueue = e, vl(t, e), yl(r, !0), r.tail === null && r.tailMode !== "collapsed" && r.tailMode !== "visible" && !a.alternate && !z) return H(t), null;
						} else 2 * He() - r.renderingStartTime > _d && n !== 536870912 && (t.flags |= 128, i = !0, yl(r, !1), t.lanes = 4194304);
					}
					r.isBackwards ? (a.sibling = t.child, t.child = a) : (e = r.last, e === null ? t.child = a : e.sibling = a, r.last = a);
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
					return r.rendering = e, r.tail = e.sibling, r.renderingStartTime = He(), e.sibling = null, a = zo.current, a = i ? a & 1 | 2 : a & 1, r.tailMode === "visible" || r.tailMode === "collapsed" || !n || z ? Bo(t, a) : (n = a, I(Mo, t), I(zo, n), No === null && (No = t)), z && ea(t, r.treeForkCount), e;
				}
				return H(t), null;
			case 22:
			case 23: return Ro(t), jo(), r = t.memoizedState !== null, e === null ? r && (t.flags |= 8192) : e.memoizedState !== null !== r && (t.flags |= 8192), r ? n & 536870912 && !(t.flags & 128) && (H(t), t.subtreeFlags & 6 && (t.flags |= 8192)) : H(t), n = t.updateQueue, n !== null && vl(t, n.retryQueue), n = null, e !== null && e.memoizedState !== null && e.memoizedState.cachePool !== null && (n = e.memoizedState.cachePool.pool), r = null, t.memoizedState !== null && t.memoizedState.cachePool !== null && (r = t.memoizedState.cachePool.pool), r !== n && (t.flags |= 2048), e !== null && xe(Ka), null;
			case 24: return n = null, e !== null && (n = e.memoizedState.cache), t.memoizedState.cache !== n && (t.flags |= 2048), ba(Ma), H(t), null;
			case 25: return null;
			case 30: return t.flags |= 33554432, H(t), null;
		}
		throw Error(s(156, t.tag));
	}
	function xl(e, t) {
		switch (ra(t), t.tag) {
			case 1: return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
			case 3: return ba(Ma), De(), e = t.flags, e & 65536 && !(e & 128) ? (t.flags = e & -65537 | 128, t) : null;
			case 26:
			case 27:
			case 5: return ke(t), null;
			case 31:
				if (t.memoizedState !== null) {
					if (Ro(t), t.alternate === null) throw Error(s(340));
					pa();
				}
				return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
			case 13:
				if (Ro(t), e = t.memoizedState, e !== null && e.dehydrated !== null) {
					if (t.alternate === null) throw Error(s(340));
					pa();
				}
				return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
			case 19: return Vo(t), e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, e = t.memoizedState, e !== null && (e.rendering = null, e.tail = null), t.flags |= 4, t) : null;
			case 4: return De(), null;
			case 10: return ba(t.type), null;
			case 22:
			case 23: return Ro(t), jo(), e !== null && xe(Ka), e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
			case 24: return ba(Ma), null;
			case 25: return null;
			default: return null;
		}
	}
	function Sl(e, t) {
		switch (ra(t), t.tag) {
			case 3:
				ba(Ma), De();
				break;
			case 26:
			case 27:
			case 5:
				ke(t);
				break;
			case 4:
				De();
				break;
			case 31:
				t.memoizedState !== null && Ro(t);
				break;
			case 13:
				Ro(t);
				break;
			case 19:
				Vo(t);
				break;
			case 10:
				ba(t.type);
				break;
			case 22:
			case 23:
				Ro(t), jo(), e !== null && xe(Ka);
				break;
			case 24: ba(Ma);
		}
	}
	function Cl(e, t) {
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
			Z(t, t.return, e);
		}
	}
	function wl(e, t, n) {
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
								Z(i, c, e);
							}
						}
					}
					r = r.next;
				} while (r !== a);
			}
		} catch (e) {
			Z(t, t.return, e);
		}
	}
	function Tl(e) {
		var t = e.updateQueue;
		if (t !== null) {
			var n = e.stateNode;
			try {
				Eo(t, n);
			} catch (t) {
				Z(e, e.return, t);
			}
		}
	}
	function El(e, t, n) {
		n.props = wc(e.type, e.memoizedProps), n.state = e.memoizedState;
		try {
			n.componentWillUnmount();
		} catch (n) {
			Z(e, t, n);
		}
	}
	function Dl(e, t) {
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
						var i = e.stateNode, a = yi(e.memoizedProps, i);
						(i.ref === null || i.ref.name !== a) && (i.ref = Pp(a)), r = i.ref;
						break;
					case 7:
						if (e.stateNode === null) {
							var o = new Fp(e);
							h(e.child, !1, Qp, o, void 0, void 0), e.stateNode = o;
						}
						r = e.stateNode;
						break;
					default: r = e.stateNode;
				}
				typeof n == "function" ? e.refCleanup = n(r) : n.current = r;
			}
		} catch (n) {
			Z(e, t, n);
		}
	}
	function Ol(e, t) {
		var n = e.ref, r = e.refCleanup;
		if (n !== null) {
			if (typeof r == "function") try {
				r();
			} catch (n) {
				Z(e, t, n);
			} finally {
				e.refCleanup = null, e = e.alternate, e != null && (e.refCleanup = null);
			}
			else if (typeof n == "function") try {
				n(null);
			} catch (n) {
				Z(e, t, n);
			}
			else n.current = null;
		}
	}
	function kl(e, t) {
		if ((e.tag === 5 || e.tag === 27 || e.tag === 6) && e.alternate === null && t !== null) for (var n = 0; n < t.length; n++) em(e.stateNode, t[n]);
	}
	function Al(e) {
		for (var t = e.return; t !== null && (Nl(t) && em(e.stateNode, t.stateNode), !Ml(t));) t = t.return;
	}
	function jl(e) {
		for (var t = e.return; t !== null && (Nl(t) && tm(e.stateNode, t.stateNode), !Ml(t));) t = t.return;
	}
	function Ml(e) {
		return e.tag === 5 || e.tag === 3 || e.tag === 27;
	}
	function Nl(e) {
		return e && e.tag === 7 && e.stateNode !== null;
	}
	function Pl(e) {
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
			Z(e, e.return, t);
		}
	}
	function Fl(e, t, n) {
		try {
			var r = e.stateNode;
			ip(r, e.type, n, t), r[Tt] = t;
		} catch (t) {
			Z(e, e.return, t);
		}
	}
	function Il(e) {
		return e.tag === 5 || e.tag === 3 || e.tag === 26 || e.tag === 27 && Sp(e.type) || e.tag === 4;
	}
	function Ll(e) {
		a: for (;;) {
			for (; e.sibling === null;) {
				if (e.return === null || Il(e.return)) return null;
				e = e.return;
			}
			for (e.sibling.return = e.return, e = e.sibling; e.tag !== 5 && e.tag !== 6 && e.tag !== 18;) {
				if (e.tag === 27 && Sp(e.type) || e.flags & 2 || e.child === null || e.tag === 4) continue a;
				e.child.return = e, e = e.child;
			}
			if (!(e.flags & 2)) return e.stateNode;
		}
	}
	function Rl(e, t, n, r) {
		var i = e.tag;
		if (i === 5 || i === 6) i = e.stateNode, t ? (n.nodeType === 9 ? n.body : n.nodeName === "HTML" ? n.ownerDocument.body : n).insertBefore(i, t) : (t = n.nodeType === 9 ? n.body : n.nodeName === "HTML" ? n.ownerDocument.body : n, t.appendChild(i), n = n._reactRootContainer, n != null || t.onclick !== null || (t.onclick = bn)), kl(e, r), L = !0;
		else if (i !== 4 && (i === 27 && (kl(e, r), r = null, Sp(e.type) && (n = e.stateNode, t = null)), e = e.child, e !== null)) for (Rl(e, t, n, r), e = e.sibling; e !== null;) Rl(e, t, n, r), e = e.sibling;
	}
	function zl(e, t, n, r) {
		var i = e.tag;
		if (i === 5 || i === 6) i = e.stateNode, t ? n.insertBefore(i, t) : n.appendChild(i), kl(e, r), L = !0;
		else if (i !== 4 && (i === 27 && (kl(e, r), r = null, Sp(e.type) && (n = e.stateNode)), e = e.child, e !== null)) for (zl(e, t, n, r), e = e.sibling; e !== null;) zl(e, t, n, r), e = e.sibling;
	}
	function Bl(e) {
		var t = e.stateNode, n = e.memoizedProps;
		try {
			for (var r = e.type, i = t.attributes; i.length;) t.removeAttributeNode(i[0]);
			np(t, r, n), t[wt] = e, t[Tt] = n;
		} catch (t) {
			Z(e, e.return, t);
		}
	}
	var Vl = !1, Hl = null;
	function Ul(e) {
		(e.tag === 30 || e.subtreeFlags & 33554432) && (Vl = !0);
	}
	var Wl = null;
	function Gl() {
		var e = Wl;
		return Wl = null, e;
	}
	var Kl = 0;
	function ql(e, t, n, r, i) {
		return Kl = 0, Jl(e.child, t, n, r, i);
	}
	function Jl(e, t, n, r, i) {
		for (var a = !1; e !== null;) {
			if (e.tag === 5) {
				var o = e.stateNode;
				if (r !== null) {
					var s = Op(o);
					r.push(s), s.view && (a = !0);
				} else a || Op(o).view && (a = !0);
				Vl = !0, Tp(o, Kl === 0 ? t : t + "_" + Kl, n), Kl++;
			} else e.tag === 22 && e.memoizedState !== null || e.tag === 30 && i || Jl(e.child, t, n, r, i) && (a = !0);
			e = e.sibling;
		}
		return a;
	}
	function Yl(e, t) {
		for (; e !== null;) e.tag === 5 ? Ep(e.stateNode, e.memoizedProps) : e.tag === 22 && e.memoizedState !== null || e.tag === 30 && t || Yl(e.child, t), e = e.sibling;
	}
	function Xl(e) {
		if (e.subtreeFlags & 18874368) for (e = e.child; e !== null;) {
			if ((e.tag !== 22 || e.memoizedState === null) && (Xl(e), e.tag === 30 && e.flags & 18874368 && e.stateNode.paired)) {
				var t = e.memoizedProps;
				if (t.name == null || t.name === "auto") throw Error(s(544));
				var n = t.name;
				t = xi(t.default, t.share), t !== "none" && (ql(e, n, t, null, !1) || Yl(e.child, !1));
			}
			e = e.sibling;
		}
	}
	function Zl(e, t) {
		if (e.tag === 30) {
			var n = e.stateNode, r = e.memoizedProps, i = yi(r, n), a = xi(r.default, n.paired ? r.share : r.enter);
			a === "none" ? Xl(e) : ql(e, i, a, null, !1) ? (Xl(e), n.paired || t || Nd(e, r.onEnter)) : Yl(e.child, !1);
		} else if (e.subtreeFlags & 33554432) for (e = e.child; e !== null;) Zl(e, t), e = e.sibling;
		else Xl(e);
	}
	function Ql(e) {
		if (Hl !== null && Hl.size !== 0) {
			var t = Hl;
			if (e.subtreeFlags & 18874368) for (e = e.child; e !== null;) {
				if (e.tag !== 22 || e.memoizedState === null) {
					if (e.tag === 30 && e.flags & 18874368) {
						var n = e.memoizedProps, r = n.name;
						if (r != null && r !== "auto") {
							var i = t.get(r);
							if (i !== void 0) {
								var a = xi(n.default, n.share);
								if (a !== "none" && (ql(e, r, a, null, !1) ? (a = e.stateNode, i.paired = a, a.paired = i, Nd(e, n.onShare)) : Yl(e.child, !1)), t.delete(r), t.size === 0) break;
							}
						}
					}
					Ql(e);
				}
				e = e.sibling;
			}
		}
	}
	function $l(e) {
		if (e.tag === 30) {
			var t = e.memoizedProps, n = yi(t, e.stateNode), r = Hl === null ? void 0 : Hl.get(n), i = xi(t.default, r === void 0 ? t.exit : t.share);
			i !== "none" && (ql(e, n, i, null, !1) ? r === void 0 ? Nd(e, t.onExit) : (i = e.stateNode, r.paired = i, i.paired = r, Hl.delete(n), Nd(e, t.onShare)) : Yl(e.child, !1)), Hl !== null && Ql(e);
		} else if (e.subtreeFlags & 33554432) for (e = e.child; e !== null;) $l(e), e = e.sibling;
		else Hl !== null && Ql(e);
	}
	function eu(e) {
		for (e = e.child; e !== null;) {
			if (e.tag === 30) {
				var t = e.memoizedProps, n = yi(t, e.stateNode);
				t = xi(t.default, t.update), e.flags &= -5, t !== "none" && ql(e, n, t, e.memoizedState = [], !1);
			} else e.subtreeFlags & 33554432 && eu(e);
			e = e.sibling;
		}
	}
	function tu(e) {
		if (e.subtreeFlags & 18874368) for (e = e.child; e !== null;) {
			if (e.tag !== 22 || e.memoizedState === null) {
				if (e.tag === 30 && e.flags & 18874368) {
					var t = e.stateNode;
					t.paired !== null && (t.paired = null, Yl(e.child, !1));
				}
				tu(e);
			}
			e = e.sibling;
		}
	}
	function nu(e) {
		if (e.tag === 30) e.stateNode.paired = null, Yl(e.child, !1), tu(e);
		else if (e.subtreeFlags & 33554432) for (e = e.child; e !== null;) nu(e), e = e.sibling;
		else tu(e);
	}
	function ru(e) {
		for (e = e.child; e !== null;) e.tag === 30 ? Yl(e.child, !1) : e.subtreeFlags & 33554432 && ru(e), e = e.sibling;
	}
	function iu(e, t, n, r, i, a, o) {
		for (var s = !1; t !== null;) {
			if (t.tag === 5) {
				var c = t.stateNode;
				if (a !== null && Kl < a.length) {
					var l = a[Kl], u = Op(c);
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
				e.flags & 4 && Tp(c, Kl === 0 ? n : n + "_" + Kl, i), s && e.flags & 4 || (Wl === null && (Wl = []), Wl.push(c, Kl === 0 ? r : r + "_" + Kl, t.memoizedProps)), Kl++;
			} else (t.tag !== 22 || t.memoizedState === null) && (t.tag === 30 && o ? e.flags |= t.flags & 32 : iu(e, t.child, n, r, i, a, o) && (s = !0));
			t = t.sibling;
		}
		return s;
	}
	function au(e, t) {
		for (e = e.child; e !== null;) {
			if (e.tag === 30) {
				var n = e.memoizedProps, r = e.stateNode, i = yi(n, r), a = xi(n.default, n.update);
				if (t) {
					r = r.clones;
					var o = r === null ? null : r.map(kp);
				} else o = e.memoizedState, e.memoizedState = null;
				r = e;
				var s = e.child;
				Kl = 0, i = iu(r, s, i, i, a, o, !1), e.flags & 4 && i && (t || Nd(e, n.onUpdate));
			} else e.subtreeFlags & 33554432 && au(e, t);
			e = e.sibling;
		}
	}
	var ou = !1, U = !1, su = !1, cu = !1, lu = typeof WeakSet == "function" ? WeakSet : Set, uu = null, du = !1, fu = !1, pu = !1, mu = !1;
	function hu(e, t, n) {
		if (e = e.containerInfo, sp = gh, e = Yr(e), Xr(e)) {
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
		for (cp = {
			focusedElem: e,
			selectionRange: r
		}, gh = !1, n = (n & 335544064) === n, uu = t, t = n ? 9270 : 1024; uu !== null;) {
			if (e = uu, n && (r = e.deletions, r !== null)) for (a = 0; a < r.length; a++) n && $l(r[a]);
			if (e.alternate === null && e.flags & 2) n && Ul(e), gu(n);
			else {
				if (e.tag === 22) {
					if (r = e.alternate, e.memoizedState !== null) {
						r !== null && r.memoizedState === null && n && $l(r), gu(n);
						continue;
					}
					if (r !== null && r.memoizedState !== null) {
						n && Ul(e), gu(n);
						continue;
					}
				}
				r = e.child, (e.subtreeFlags & t) !== 0 && r !== null ? (r.return = e, uu = r) : (n && eu(e), gu(n));
			}
		}
		Hl = null;
	}
	function gu(e) {
		for (; uu !== null;) {
			var t = uu, n = e, r = t.alternate, i = t.flags;
			switch (t.tag) {
				case 0:
				case 11:
				case 15: break;
				case 1:
					if (i & 1024 && r !== null) {
						n = void 0, i = r.memoizedProps, r = r.memoizedState;
						var a = t.stateNode;
						try {
							var o = wc(t.type, i);
							n = a.getSnapshotBeforeUpdate(o, r), a.__reactInternalSnapshotBeforeUpdate = n;
						} catch (e) {
							Z(t, t.return, e);
						}
					}
					break;
				case 3:
					if (i & 1024) {
						if (r = t.stateNode.containerInfo, n = r.nodeType, n === 9) nm(r);
						else if (n === 1) switch (r.nodeName) {
							case "HEAD":
							case "HTML":
							case "BODY":
								nm(r);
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
					n && r !== null && (n = yi(r.memoizedProps, r.stateNode), i = t.memoizedProps, i = xi(i.default, i.update), i !== "none" && ql(r, n, i, r.memoizedState = [], !0));
					break;
				default: if (i & 1024) throw Error(s(163));
			}
			if (r = t.sibling, r !== null) {
				r.return = t.return, uu = r;
				break;
			}
			uu = t.return;
		}
	}
	function _u(e, t, n) {
		var r = n.flags;
		switch (n.tag) {
			case 0:
			case 11:
			case 15:
				Iu(e, n), r & 4 && Cl(5, n);
				break;
			case 1:
				if (Iu(e, n), r & 4) {
					if (e = n.stateNode, t === null) try {
						e.componentDidMount();
					} catch (e) {
						Z(n, n.return, e);
					}
					else {
						var i = wc(n.type, t.memoizedProps);
						t = t.memoizedState;
						try {
							e.componentDidUpdate(i, t, e.__reactInternalSnapshotBeforeUpdate);
						} catch (e) {
							Z(n, n.return, e);
						}
					}
				}
				r & 64 && Tl(n), r & 512 && Dl(n, n.return);
				break;
			case 3:
				if (Iu(e, n), r & 64 && (e = n.updateQueue, e !== null)) {
					if (t = null, n.child !== null) switch (n.child.tag) {
						case 27:
						case 5:
							t = n.child.stateNode;
							break;
						case 1: t = n.child.stateNode;
					}
					try {
						Eo(e, t);
					} catch (e) {
						Z(n, n.return, e);
					}
				}
				break;
			case 27: t === null && r & 4 && Bl(n);
			case 26:
			case 5:
				Iu(e, n), t === null && r & 4 && Pl(n), r & 512 && Dl(n, n.return);
				break;
			case 12:
				Iu(e, n);
				break;
			case 31:
				Iu(e, n), r & 4 && Tu(e, n);
				break;
			case 13:
				Iu(e, n), r & 4 && Eu(e, n), r & 64 && (e = n.memoizedState, e !== null && (e = e.dehydrated, e !== null && (n = _f.bind(null, n), cm(e, n))));
				break;
			case 22:
				if (r = n.memoizedState !== null || ou, !r) {
					var a = t !== null && t.memoizedState !== null || U;
					t = ou, i = U, ou = r, (U = a) && !i ? (r = 2, n.subtreeFlags & 8772 && (r |= 1), Ru(e, n, r)) : Iu(e, n), ou = t, U = i;
				}
				break;
			case 30:
				Iu(e, n), r & 512 && Dl(n, n.return);
				break;
			case 7: r & 512 && Dl(n, n.return);
			default: Iu(e, n);
		}
	}
	function vu(e, t) {
		for (e = e.child; e !== null;) yu(e, t), e = e.sibling;
	}
	function yu(e, t) {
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
					Z(e, e.return, t);
				}
				bu(e, t);
				break;
			case 6:
				try {
					e.stateNode.nodeValue = t ? "" : e.memoizedProps, L = !0;
				} catch (t) {
					Z(e, e.return, t);
				}
				break;
			case 18:
				try {
					var s = e.stateNode;
					t ? wp(s, !0) : wp(e.stateNode, !1);
				} catch (t) {
					Z(e, e.return, t);
				}
				break;
			case 22:
			case 23:
				e.memoizedState === null && vu(e, t);
				break;
			default: vu(e, t);
		}
	}
	function bu(e, t) {
		if (e.subtreeFlags & 67108864) for (e = e.child; e !== null;) {
			a: {
				var n = e, r = t;
				switch (n.tag) {
					case 4:
						yu(n, r);
						break a;
					case 22:
						n.memoizedState === null && bu(n, r);
						break a;
					default: bu(n, r);
				}
			}
			e = e.sibling;
		}
	}
	function xu(e) {
		var t = e.alternate;
		t !== null && (e.alternate = null, xu(t)), e.child = null, e.deletions = null, e.sibling = null, e.tag === 5 && (t = e.stateNode, t !== null && Nt(t)), e.stateNode = null, e.return = null, e.dependencies = null, e.memoizedProps = null, e.memoizedState = null, e.pendingProps = null, e.stateNode = null, e.updateQueue = null;
	}
	var W = null, Su = !1;
	function Cu(e, t, n) {
		for (n = n.child; n !== null;) wu(e, t, n), n = n.sibling;
	}
	function wu(e, t, n) {
		if (Qe && typeof Qe.onCommitFiberUnmount == "function") try {
			Qe.onCommitFiberUnmount(Ze, n);
		} catch {}
		switch (n.tag) {
			case 26:
				U || Ol(n, t), Cu(e, t, n), n.memoizedState ? n.memoizedState.count-- : n.stateNode && !U && (n = n.stateNode, n.parentNode.removeChild(n));
				break;
			case 27:
				U || Ol(n, t), jl(n);
				var r = W, i = Su;
				Sp(n.type) && (W = n.stateNode, Su = !1), Cu(e, t, n), gm(n.stateNode, n.type, n.memoizedProps), W = r, Su = i;
				break;
			case 5: U || Ol(n, t), jl(n);
			case 6:
				if (n.tag === 6 && jl(n), r = W, i = Su, W = null, Cu(e, t, n), W = r, Su = i, W !== null) {
					if (Su) try {
						(W.nodeType === 9 ? W.body : W.nodeName === "HTML" ? W.ownerDocument.body : W).removeChild(n.stateNode), L = !0;
					} catch (e) {
						Z(n, t, e);
					}
					else try {
						W.removeChild(n.stateNode), L = !0;
					} catch (e) {
						Z(n, t, e);
					}
				}
				break;
			case 18:
				W !== null && (Su ? (e = W, Cp(e.nodeType === 9 ? e.body : e.nodeName === "HTML" ? e.ownerDocument.body : e, n.stateNode), Hh(e)) : Cp(W, n.stateNode));
				break;
			case 4:
				r = W, i = Su, W = n.stateNode.containerInfo, Su = !0, Cu(e, t, n), W = r, Su = i;
				break;
			case 0:
			case 11:
			case 14:
			case 15:
				wl(2, n, t), U || wl(4, n, t), Cu(e, t, n);
				break;
			case 1:
				U || (Ol(n, t), r = n.stateNode, typeof r.componentWillUnmount == "function" && El(n, t, r)), Cu(e, t, n);
				break;
			case 21:
				Cu(e, t, n);
				break;
			case 22:
				U = (r = U) || n.memoizedState !== null, Cu(e, t, n), U = r;
				break;
			case 30:
				Ol(n, t), Cu(e, t, n);
				break;
			case 7:
				U || Ol(n, t), Cu(e, t, n);
				break;
			default: Cu(e, t, n);
		}
	}
	function Tu(e, t) {
		if (t.memoizedState === null && (e = t.alternate, e !== null && (e = e.memoizedState, e !== null))) {
			e = e.dehydrated;
			try {
				Hh(e);
			} catch (e) {
				Z(t, t.return, e);
			}
		}
	}
	function Eu(e, t) {
		if (t.memoizedState === null && (e = t.alternate, e !== null && (e = e.memoizedState, e !== null && (e = e.dehydrated, e !== null)))) try {
			Hh(e);
		} catch (e) {
			Z(t, t.return, e);
		}
	}
	function Du(e) {
		switch (e.tag) {
			case 31:
			case 13:
			case 19:
				var t = e.stateNode;
				return t === null && (t = e.stateNode = new lu()), t;
			case 22: return e = e.stateNode, t = e._retryCache, t === null && (t = e._retryCache = new lu()), t;
			default: throw Error(s(435, e.tag));
		}
	}
	function Ou(e, t) {
		var n = Du(e);
		t.forEach(function(t) {
			if (!n.has(t)) {
				n.add(t);
				var r = vf.bind(null, e, t);
				t.then(r, r);
			}
		});
	}
	function ku(e, t, n) {
		var r = t.deletions;
		if (r !== null) for (var i = 0; i < r.length; i++) {
			var a = r[i], o = e, c = t, l = c;
			a: for (; l !== null;) {
				switch (l.tag) {
					case 27:
						if (Sp(l.type)) {
							W = l.stateNode, Su = !1;
							break a;
						}
						break;
					case 5:
						W = l.stateNode, Su = !1;
						break a;
					case 3:
					case 4:
						W = l.stateNode.containerInfo, Su = !0;
						break a;
				}
				l = l.return;
			}
			if (W === null) throw Error(s(160));
			wu(o, c, a), W = null, Su = !1, o = a.alternate, o !== null && (o.return = null), a.return = null;
		}
		if (t.subtreeFlags & 13886) for (t = t.child; t !== null;) ju(t, e, n), t = t.sibling;
	}
	var Au = null;
	function ju(e, t, n) {
		var r = e.alternate, i = e.flags;
		switch (e.tag) {
			case 0:
			case 11:
			case 14:
			case 15:
				if (i & 4 && (r = e.updateQueue, r = r === null ? null : r.events, r !== null)) for (var a = 0; a < r.length; a++) {
					var o = r[a];
					o.ref.impl = o.nextImpl;
				}
				ku(t, e, n), Mu(e), i & 4 && (wl(3, e, e.return), Cl(3, e), wl(5, e, e.return));
				break;
			case 1:
				ku(t, e, n), Mu(e), i & 512 && (U || r === null || Ol(r, r.return)), i & 64 && ou && (e = e.updateQueue, e !== null && (t = e.callbacks, t !== null && (n = e.shared.hiddenCallbacks, e.shared.hiddenCallbacks = n === null ? t : n.concat(t))));
				break;
			case 26:
				if (a = Au, ku(t, e, n), Mu(e), i & 512 && (U || r === null || Ol(r, r.return)), i & 4) {
					if (i = r === null ? null : r.memoizedState, n = e.memoizedState, r === null) {
						if (n === null) {
							if (e.stateNode === null) {
								if (ou) e.stateNode = fp(e.type, e.memoizedProps, t.containerInfo, e);
								else {
									a: {
										t = e.type, n = e.memoizedProps, i = a.ownerDocument || a;
										b: switch (t) {
											case "title":
												r = i.getElementsByTagName("title")[0], (!r || r[jt] || r[wt] || r.namespaceURI === "http://www.w3.org/2000/svg" || r.hasAttribute("itemprop")) && (r = i.createElement(t), i.head.insertBefore(r, i.querySelector("head > title"))), np(r, t, n), r[wt] = e, Rt(r), t = r;
												break a;
											case "link":
												if (a = Gm("link", "href", i).get(t + (n.href || ""))) {
													for (o = 0; o < a.length; o++) if (r = a[o], r.getAttribute("href") === (n.href == null || n.href === "" ? null : n.href) && r.getAttribute("rel") === (n.rel == null ? null : n.rel) && r.getAttribute("title") === (n.title == null ? null : n.title) && r.getAttribute("crossorigin") === (n.crossOrigin == null ? null : n.crossOrigin)) {
														a.splice(o, 1);
														break b;
													}
												}
												r = i.createElement(t), np(r, t, n), i.head.appendChild(r);
												break;
											case "meta":
												if (a = Gm("meta", "content", i).get(t + (n.content || ""))) {
													for (o = 0; o < a.length; o++) if (r = a[o], r.getAttribute("content") === (n.content == null ? null : "" + n.content) && r.getAttribute("name") === (n.name == null ? null : n.name) && r.getAttribute("property") === (n.property == null ? null : n.property) && r.getAttribute("http-equiv") === (n.httpEquiv == null ? null : n.httpEquiv) && r.getAttribute("charset") === (n.charSet == null ? null : n.charSet)) {
														a.splice(o, 1);
														break b;
													}
												}
												r = i.createElement(t), np(r, t, n), i.head.appendChild(r);
												break;
											default: throw Error(s(468, t));
										}
										r[wt] = e, Rt(r), t = r;
									}
									e.stateNode = t;
								}
							} else ou || Km(a, e.type, e.stateNode);
						} else e.stateNode = Bm(a, n, e.memoizedProps);
					} else i === n ? n === null && e.stateNode !== null && Fl(e, e.memoizedProps, r.memoizedProps) : (i === null ? (t = r.stateNode, t === null || U || t.parentNode.removeChild(t)) : i.count--, n === null ? ou || Km(a, e.type, e.stateNode) : Bm(a, n, e.memoizedProps));
				}
				break;
			case 27:
				ku(t, e, n), Mu(e), i & 512 && (U || r === null || Ol(r, r.return)), r !== null && i & 4 && Fl(e, e.memoizedProps, r.memoizedProps);
				break;
			case 5:
				if (a = su, su = !1, ku(t, e, n), su = a, Mu(e), i & 512 && (U || r === null || Ol(r, r.return)), e.flags & 32) {
					t = e.stateNode;
					try {
						fn(t, ""), L = !0;
					} catch (t) {
						Z(e, e.return, t);
					}
				}
				i & 4 && e.stateNode != null && (t = e.memoizedProps, Fl(e, t, r === null ? t : r.memoizedProps)), i & 1024 && (cu = !0);
				break;
			case 6:
				if (ku(t, e, n), Mu(e), i & 4) {
					if (e.stateNode === null) throw Error(s(162));
					t = e.memoizedProps, n = e.stateNode;
					try {
						n.nodeValue = t, L = !0;
					} catch (t) {
						Z(e, e.return, t);
					}
				}
				break;
			case 3:
				if (L = !1, Wm = null, a = Au, Au = bm(t.containerInfo), ku(t, e, n), Au = a, Mu(e), i & 4 && r !== null && r.memoizedState.isDehydrated) try {
					Hh(t.containerInfo);
				} catch (t) {
					Z(e, e.return, t);
				}
				cu && (cu = !1, Nu(e)), L = !1;
				break;
			case 4:
				i = su, su = ou, r = Jt(), a = Au, Au = bm(e.stateNode.containerInfo), ku(t, e, n), Mu(e), Au = a, L && fu && (pu = !0), L = r, su = i;
				break;
			case 12:
				ku(t, e, n), Mu(e);
				break;
			case 31:
				ku(t, e, n), Mu(e), i & 4 && (t = e.updateQueue, t !== null && (e.updateQueue = null, Ou(e, t)));
				break;
			case 13:
				ku(t, e, n), Mu(e), e.child.flags & 8192 && e.memoizedState !== null != (r !== null && r.memoizedState !== null) && (hd = He()), i & 4 && (t = e.updateQueue, t !== null && (e.updateQueue = null, Ou(e, t)));
				break;
			case 22:
				a = e.memoizedState !== null, o = r !== null && r.memoizedState !== null;
				var c = ou, l = U, u = su;
				ou = c || a, su = u || a, U = l || o, ku(t, e, n), U = l, su = u, ou = c, Mu(e), i & 8192 && (t = e.stateNode, t._visibility = a ? t._visibility & -2 : t._visibility | 1, !a || r === null || o || ou || U || (t = o || U, n = ou, r = U, ou = a || ou, U = t, Lu(e, 2), ou = n, U = r), !a && su || vu(e, a)), i & 4 && (t = e.updateQueue, t !== null && (n = t.retryQueue, n !== null && (t.retryQueue = null, Ou(e, n))));
				break;
			case 19:
				ku(t, e, n), Mu(e), i & 4 && (t = e.updateQueue, t !== null && (e.updateQueue = null, Ou(e, t)));
				break;
			case 30:
				i & 512 && (U || r === null || Ol(r, r.return)), i = Jt(), a = fu, o = (n & 335544064) === n, c = e.memoizedProps, fu = o && xi(c.default, c.update) !== "none", ku(t, e, n), Mu(e), o && r !== null && L && (e.flags |= 4), fu = a, L = i;
				break;
			case 21: break;
			case 7: i & 512 && (U || r === null || Ol(r, r.return)), r && r.stateNode !== null && (r.stateNode._fragmentFiber = e);
			default: ku(t, e, n), Mu(e);
		}
	}
	function Mu(e) {
		var t = e.flags;
		if (t & 2) {
			try {
				for (var n, r = e.return; r !== null;) {
					if (Il(r)) {
						n = r;
						break;
					}
					r = r.return;
				}
				r = null;
				for (var i = e.return; i !== null;) {
					if (Nl(i)) {
						var a = i.stateNode;
						r === null ? r = [a] : r.push(a);
					}
					if (Ml(i)) break;
					i = i.return;
				}
				var o = r;
				if (n == null) throw Error(s(160));
				switch (n.tag) {
					case 27:
						var c = n.stateNode;
						zl(e, Ll(e), c, o);
						break;
					case 5:
						var l = n.stateNode;
						n.flags & 32 && (fn(l, ""), n.flags &= -33), zl(e, Ll(e), l, o);
						break;
					case 3:
					case 4:
						var u = n.stateNode.containerInfo;
						Rl(e, Ll(e), u, o);
						break;
					default: throw Error(s(161));
				}
			} catch (t) {
				Z(e, e.return, t);
			}
			e.flags &= -3;
		}
		t & 4096 && (e.flags &= -4097);
	}
	function Nu(e) {
		if (e.subtreeFlags & 1024) for (e = e.child; e !== null;) {
			var t = e;
			Nu(t), t.tag === 5 && t.flags & 1024 && (t = t.stateNode, gh = !0, t.reset(), gh = !1), e = e.sibling;
		}
	}
	function Pu(e, t) {
		if (t.subtreeFlags & 9270) for (t = t.child; t !== null;) Fu(t, e), t = t.sibling;
		else au(t, !1);
	}
	function Fu(e, t) {
		var n = e.alternate;
		if (n === null) Zl(e, !1);
		else switch (e.tag) {
			case 3:
				if (mu = du = !1, Gl(), Pu(t, e), !du && !pu) {
					if (e = Wl, e !== null) for (var r = 0; r < e.length; r += 3) {
						n = e[r];
						var i = e[r + 1];
						Ep(n, e[r + 2]), n = n.ownerDocument.documentElement, n !== null && n.animate({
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
					})), mu = !0;
				}
				Wl = null;
				break;
			case 5:
				Pu(t, e);
				break;
			case 4:
				r = du, du = !1, Pu(t, e), du && (pu = !0), du = r;
				break;
			case 22:
				e.memoizedState === null && (n.memoizedState === null ? Pu(t, e) : Zl(e, !1));
				break;
			case 30:
				r = du, i = Gl(), du = !1, Pu(t, e), du && (e.flags |= 4);
				var a = e.memoizedProps, o = e.stateNode;
				t = yi(a, o), o = yi(n.memoizedProps, o);
				var s = xi(a.default, a.update);
				s === "none" ? t = !1 : (a = n.memoizedState, n.memoizedState = null, n = e.child, Kl = 0, t = iu(e, n, t, o, s, a, !0), Kl !== (a === null ? 0 : a.length) && (e.flags |= 32)), e.flags & 4 && t ? (Nd(e, e.memoizedProps.onUpdate), Wl = i) : i !== null && (i.push.apply(i, Wl), Wl = i), du = e.flags & 32 ? !0 : r;
				break;
			default: Pu(t, e);
		}
	}
	function Iu(e, t) {
		if (t.subtreeFlags & 8772) for (t = t.child; t !== null;) _u(e, t.alternate, t), t = t.sibling;
	}
	function Lu(e, t) {
		for (e = e.child; e !== null;) {
			var n = e, r = t;
			switch (n.tag) {
				case 0:
				case 11:
				case 14:
				case 15:
					wl(4, n, n.return), Lu(n, r);
					break;
				case 1:
					Ol(n, n.return);
					var i = n.stateNode;
					typeof i.componentWillUnmount == "function" && El(n, n.return, i), Lu(n, r);
					break;
				case 27: r & 2 && gm(n.stateNode, n.type, n.memoizedProps);
				case 5:
					Ol(n, n.return), n.tag !== 5 && n.tag !== 27 || jl(n), Lu(n, r);
					break;
				case 6:
					jl(n);
					break;
				case 26:
					Ol(n, n.return), i = n.stateNode, n.memoizedState !== null || i === null || U || i.parentNode.removeChild(i), Lu(n, r);
					break;
				case 22:
					n.memoizedState === null && Lu(n, r);
					break;
				case 30:
					Ol(n, n.return), Lu(n, r);
					break;
				case 7: Ol(n, n.return);
				default: Lu(n, r);
			}
			e = e.sibling;
		}
	}
	function Ru(e, t, n) {
		for (n = t.subtreeFlags & 8772 ? n : n & -2, t = t.child; t !== null;) {
			var r = t.alternate, i = e, a = t, o = a.flags, s = !!(n & 1);
			switch (a.tag) {
				case 0:
				case 11:
				case 15:
					Ru(i, a, n), Cl(4, a);
					break;
				case 1:
					if (Ru(i, a, n), r = a, i = r.stateNode, typeof i.componentDidMount == "function") try {
						i.componentDidMount();
					} catch (e) {
						Z(r, r.return, e);
					}
					if (r = a, i = r.updateQueue, i !== null) {
						var c = r.stateNode;
						try {
							var l = i.shared.hiddenCallbacks;
							if (l !== null) for (i.shared.hiddenCallbacks = null, i = 0; i < l.length; i++) To(l[i], c);
						} catch (e) {
							Z(r, r.return, e);
						}
					}
					s && o & 64 && Tl(a), Dl(a, a.return);
					break;
				case 27: n & 2 && Bl(a);
				case 5:
					a.tag !== 5 && a.tag !== 27 || Al(a), Ru(i, a, n), s && r === null && o & 4 && Pl(a), Dl(a, a.return);
					break;
				case 6:
					Al(a);
					break;
				case 26:
					c = a.stateNode, a.memoizedState !== null || c === null || ou || Km(bm(c.ownerDocument), a.type, c), Ru(i, a, n), s && r === null && o & 4 && Pl(a), Dl(a, a.return);
					break;
				case 12:
					Ru(i, a, n);
					break;
				case 31:
					Ru(i, a, n), s && o & 4 && Tu(i, a);
					break;
				case 13:
					Ru(i, a, n), s && o & 4 && Eu(i, a);
					break;
				case 22:
					a.memoizedState === null && Ru(i, a, n), Dl(a, a.return);
					break;
				case 30:
					Ru(i, a, n), Dl(a, a.return);
					break;
				case 7: Dl(a, a.return);
				default: Ru(i, a, n);
			}
			t = t.sibling;
		}
	}
	function zu(e, t) {
		var n = null;
		e !== null && e.memoizedState !== null && e.memoizedState.cachePool !== null && (n = e.memoizedState.cachePool.pool), e = null, t.memoizedState !== null && t.memoizedState.cachePool !== null && (e = t.memoizedState.cachePool.pool), e !== n && (e != null && e.refCount++, n != null && Pa(n));
	}
	function Bu(e, t) {
		e = null, t.alternate !== null && (e = t.alternate.memoizedState.cache), t = t.memoizedState.cache, t !== e && (t.refCount++, e != null && Pa(e));
	}
	function Vu(e, t, n, r) {
		var i = (n & 335544064) === n;
		if (t.subtreeFlags & (i ? 10262 : 10256)) for (t = t.child; t !== null;) Hu(e, t, n, r), t = t.sibling;
		else i && ru(t);
	}
	function Hu(e, t, n, r) {
		var i = (n & 335544064) === n;
		i && t.alternate === null && t.return !== null && t.return.alternate !== null && nu(t);
		var a = t.flags;
		switch (t.tag) {
			case 0:
			case 11:
			case 15:
				Vu(e, t, n, r), a & 2048 && Cl(9, t);
				break;
			case 1:
				Vu(e, t, n, r);
				break;
			case 3:
				Vu(e, t, n, r), i && mu && (e = e.containerInfo, e = e.nodeType === 9 ? e.body : e.nodeName === "HTML" ? e.ownerDocument.body : e, e.style.viewTransitionName === "root" && (e.style.viewTransitionName = ""), e = e.ownerDocument.documentElement, e !== null && e.style.viewTransitionName === "none" && (e.style.viewTransitionName = "")), a & 2048 && (a = null, t.alternate !== null && (a = t.alternate.memoizedState.cache), t = t.memoizedState.cache, t !== a && (t.refCount++, a != null && Pa(a)));
				break;
			case 12:
				if (a & 2048) {
					Vu(e, t, n, r), a = t.stateNode;
					try {
						var o = t.memoizedProps, s = o.id, c = o.onPostCommit;
						typeof c == "function" && c(s, t.alternate === null ? "mount" : "update", a.passiveEffectDuration, -0);
					} catch (e) {
						Z(t, t.return, e);
					}
				} else Vu(e, t, n, r);
				break;
			case 31:
				Vu(e, t, n, r);
				break;
			case 13:
				Vu(e, t, n, r);
				break;
			case 23: break;
			case 22:
				o = t.stateNode, s = t.alternate, t.memoizedState === null ? (i && s !== null && s.memoizedState !== null && nu(t), o._visibility & 2 ? Vu(e, t, n, r) : (o._visibility |= 2, Uu(e, t, n, r, !!(t.subtreeFlags & 10256) || !1))) : (i && s !== null && s.memoizedState === null && nu(s), o._visibility & 2 ? Vu(e, t, n, r) : Wu(e, t)), a & 2048 && zu(s, t);
				break;
			case 24:
				Vu(e, t, n, r), a & 2048 && Bu(t.alternate, t);
				break;
			case 30:
				i && (a = t.alternate, a !== null && (Yl(a.child, !0), Yl(t.child, !0))), Vu(e, t, n, r);
				break;
			default: Vu(e, t, n, r);
		}
	}
	function Uu(e, t, n, r, i) {
		for (i &&= !!(t.subtreeFlags & 10256) || !1, t = t.child; t !== null;) {
			var a = e, o = t, s = n, c = r, l = o.flags;
			switch (o.tag) {
				case 0:
				case 11:
				case 15:
					Uu(a, o, s, c, i), Cl(8, o);
					break;
				case 23: break;
				case 22:
					var u = o.stateNode;
					o.memoizedState === null ? (u._visibility |= 2, Uu(a, o, s, c, i)) : u._visibility & 2 ? Uu(a, o, s, c, i) : Wu(a, o), i && l & 2048 && zu(o.alternate, o);
					break;
				case 24:
					Uu(a, o, s, c, i), i && l & 2048 && Bu(o.alternate, o);
					break;
				default: Uu(a, o, s, c, i);
			}
			t = t.sibling;
		}
	}
	function Wu(e, t) {
		if (t.subtreeFlags & 10256) for (t = t.child; t !== null;) {
			var n = e, r = t, i = r.flags;
			switch (r.tag) {
				case 22:
					Wu(n, r), i & 2048 && zu(r.alternate, r);
					break;
				case 24:
					Wu(n, r), i & 2048 && Bu(r.alternate, r);
					break;
				default: Wu(n, r);
			}
			t = t.sibling;
		}
	}
	var Gu = 8192;
	function Ku(e, t, n) {
		if (e.subtreeFlags & Gu) for (e = e.child; e !== null;) qu(e, t, n), e = e.sibling;
	}
	function qu(e, t, n) {
		switch (e.tag) {
			case 26:
				Ku(e, t, n), e.flags & Gu && (e.memoizedState === null ? (e = e.stateNode, (t & 335544128) === t && Zm(n, e)) : Qm(n, Au, e.memoizedState, e.memoizedProps));
				break;
			case 5:
				Ku(e, t, n), e.flags & Gu && (e = e.stateNode, (t & 335544128) === t && Zm(n, e));
				break;
			case 3:
			case 4:
				var r = Au;
				Au = bm(e.stateNode.containerInfo), Ku(e, t, n), Au = r;
				break;
			case 22:
				e.memoizedState === null && (r = e.alternate, r !== null && r.memoizedState !== null ? (r = Gu, Gu = 16777216, Ku(e, t, n), Gu = r) : Ku(e, t, n));
				break;
			case 30:
				if ((e.flags & Gu) !== 0 && (r = e.memoizedProps.name, r != null && r !== "auto")) {
					var i = e.stateNode;
					i.paired = null, Hl === null && (Hl = /* @__PURE__ */ new Map()), Hl.set(r, i);
				}
				Ku(e, t, n);
				break;
			default: Ku(e, t, n);
		}
	}
	function Ju(e) {
		var t = e.alternate;
		if (t !== null && (e = t.child, e !== null)) {
			t.child = null;
			do
				t = e.sibling, e.sibling = null, e = t;
			while (e !== null);
		}
	}
	function Yu(e) {
		var t = e.deletions;
		if (e.flags & 16) {
			if (t !== null) for (var n = 0; n < t.length; n++) {
				var r = t[n];
				uu = r, Qu(r, e);
			}
			Ju(e);
		}
		if (e.subtreeFlags & 10256) for (e = e.child; e !== null;) Xu(e), e = e.sibling;
	}
	function Xu(e) {
		switch (e.tag) {
			case 0:
			case 11:
			case 15:
				Yu(e), e.flags & 2048 && wl(9, e, e.return);
				break;
			case 3:
				Yu(e);
				break;
			case 12:
				Yu(e);
				break;
			case 22:
				var t = e.stateNode;
				e.memoizedState !== null && t._visibility & 2 && (e.return === null || e.return.tag !== 13) ? (t._visibility &= -3, Zu(e)) : Yu(e);
				break;
			default: Yu(e);
		}
	}
	function Zu(e) {
		var t = e.deletions;
		if (e.flags & 16) {
			if (t !== null) for (var n = 0; n < t.length; n++) {
				var r = t[n];
				uu = r, Qu(r, e);
			}
			Ju(e);
		}
		for (e = e.child; e !== null;) {
			switch (t = e, t.tag) {
				case 0:
				case 11:
				case 15:
					wl(8, t, t.return), Zu(t);
					break;
				case 22:
					n = t.stateNode, n._visibility & 2 && (n._visibility &= -3, Zu(t));
					break;
				default: Zu(t);
			}
			e = e.sibling;
		}
	}
	function Qu(e, t) {
		for (; uu !== null;) {
			var n = uu;
			switch (n.tag) {
				case 0:
				case 11:
				case 15:
					wl(8, n, t);
					break;
				case 23:
				case 22:
					if (n.memoizedState !== null && n.memoizedState.cachePool !== null) {
						var r = n.memoizedState.cachePool.pool;
						r != null && r.refCount++;
					}
					break;
				case 24: Pa(n.memoizedState.cache);
			}
			if (r = n.child, r !== null) r.return = n, uu = r;
			else a: for (n = e; uu !== null;) {
				r = uu;
				var i = r.sibling, a = r.return;
				if (xu(r), r === n) {
					uu = null;
					break a;
				}
				if (i !== null) {
					i.return = a, uu = i;
					break a;
				}
				uu = a;
			}
		}
	}
	var $u = {
		getCacheForType: function(e) {
			var t = Ea(Ma), n = t.data.get(e);
			return n === void 0 && (n = e(), t.data.set(e, n)), n;
		},
		cacheSignal: function() {
			return Ea(Ma).controller.signal;
		}
	}, ed = typeof WeakMap == "function" ? WeakMap : Map, G = 0, K = null, q = null, J = 0, Y = 0, td = null, nd = !1, rd = !1, id = !1, ad = 0, od = 0, sd = 0, cd = 0, ld = 0, ud = 0, dd = 0, fd = null, pd = null, md = !1, hd = 0, gd = 0, _d = Infinity, vd = null, yd = null, X = 0, bd = null, xd = null, Sd = 0, Cd = 0, wd = null, Td = null, Ed = null, Dd = null, Od = null, kd = 0, Ad = null;
	function jd() {
		return G & 2 && J !== 0 ? J & -J : P.T === null ? xt() : Pf();
	}
	function Md() {
		if (ud === 0) {
			if (!(J & 536870912) || z) {
				var e = at;
				at <<= 1, !(at & 3932160) && (at = 262144), ud = e;
			} else ud = 536870912;
		}
		return e = Mo.current, e !== null && (e.flags |= 32), ud;
	}
	function Nd(e, t) {
		if (t != null) {
			var n = e.stateNode, r = n.ref;
			r === null && (r = n.ref = Pp(yi(e.memoizedProps, n))), Dd === null && (Dd = []), Dd.push(t.bind(null, r));
		}
	}
	function Pd(e, t, n) {
		(e === K && (Y === 2 || Y === 9) || e.cancelPendingCommit !== null) && (Vd(e, 0), Rd(e, J, ud, !1)), mt(e, n), G & 2 && e === K || (e === K && (!(G & 2) && (cd |= n), od === 4 && Rd(e, J, ud, !1)), Ef(e));
	}
	function Fd(e, t, n) {
		if (G & 6) throw Error(s(327));
		var r = !n && !(t & 127) && (t & e.expiredLanes) === 0 || lt(e, t), i = r ? Yd(e, t) : qd(e, t, !0), a = r;
		do {
			if (i === 0) {
				rd && !r && Rd(e, t, 0, !1);
				break;
			}
			if (n = e.current.alternate, a && !Ld(n)) i = qd(e, t, !1), a = !1;
			else {
				if (i === 2) {
					if (a = t, e.errorRecoveryDisabledLanes & a) var o = 0;
					else o = e.pendingLanes & -536870913, o = o === 0 ? o & 536870912 ? 536870912 : 0 : o;
					if (o !== 0) {
						t = o;
						a: {
							var c = e;
							i = fd;
							var l = c.current.memoizedState.isDehydrated;
							if (l && (Vd(c, o).flags |= 256), o = qd(c, o, !1), o !== 2 && o !== 6) {
								if (id && !l) {
									c.errorRecoveryDisabledLanes |= a, cd |= a, i = 4;
									break a;
								}
								a = pd, pd = i, a !== null && (pd === null ? pd = a : pd.push.apply(pd, a));
							}
							i = o;
						}
						if (a = !1, i !== 2) continue;
					}
				}
				if (i === 1) {
					Vd(e, 0), Rd(e, t, 0, !0);
					break;
				}
				a: {
					switch (r = e, a = i, a) {
						case 0:
						case 1: throw Error(s(345));
						case 4: if ((t & 4194048) !== t && (t & 62914560) !== t) break;
						case 6:
							Rd(r, t, ud, !nd);
							break a;
						case 2:
							pd = null;
							break;
						case 3:
						case 5: break;
						default: throw Error(s(329));
					}
					if ((t & 62914560) === t && (i = hd + 300 - He(), 10 < i)) {
						if (Rd(r, t, ud, !nd), ct(r, 0, !0) !== 0) break a;
						Sd = t, r.timeoutHandle = gp(Id.bind(null, r, n, pd, vd, md, t, ud, cd, dd, nd, a, "Throttled", -0, 0), i);
						break a;
					}
					Id(r, n, pd, vd, md, t, ud, cd, dd, nd, a, null, -0, 0);
				}
				break;
			}
		} while (1);
		Ef(e);
	}
	function Id(e, t, n, r, i, a, o, s, c, l, u, d, f, p) {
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
			unsuspend: bn
		}, Hl = null, qu(t, a, d), h && (m = d, h = e.containerInfo, h = (h.nodeType === 9 ? h : h.ownerDocument).__reactViewTransition, h != null && (m.count++, m.waitingForViewTransition = !0, m = nh.bind(m), h.finished.then(m, m))), m = (a & 62914560) === a ? hd - He() : (a & 4194048) === a ? gd - He() : 0, m = eh(d, m), m !== null) ? (Sd = a, e.cancelPendingCommit = m(nf.bind(null, e, t, a, n, r, i, o, s, c, l, u, d, null, f, p)), Rd(e, a, o, !l)) : nf(e, t, a, n, r, i, o, s, c, l, u, d);
	}
	function Ld(e) {
		for (var t = e;;) {
			var n = t.tag;
			if ((n === 0 || n === 11 || n === 15) && t.flags & 16384 && (n = t.updateQueue, n !== null && (n = n.stores, n !== null))) for (var r = 0; r < n.length; r++) {
				var i = n[r], a = i.getSnapshot;
				i = i.value;
				try {
					if (!Ur(a(), i)) return !1;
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
	function Rd(e, t, n, r) {
		t = ut(e, t), t &= ~ld, t &= ~cd, e.suspendedLanes |= t, e.pingedLanes &= ~t, r && (e.warmLanes |= t), r = e.expirationTimes;
		for (var i = t; 0 < i;) {
			var a = 31 - et(i), o = 1 << a;
			r[a] = -1, i &= ~o;
		}
		n !== 0 && gt(e, n, t);
	}
	function zd() {
		return G & 6 ? !0 : (Df(0, !1), !1);
	}
	function Bd() {
		if (q !== null) {
			if (Y === 0) var e = q.return;
			else e = q, va = _a = null, os(e), oo = null, so = 0, e = q;
			for (; e !== null;) Sl(e.alternate, e), e = e.return;
			q = null;
		}
	}
	function Vd(e, t) {
		var n = e.timeoutHandle;
		return n !== -1 && (e.timeoutHandle = -1, _p(n)), n = e.cancelPendingCommit, n !== null && (e.cancelPendingCommit = null, n()), Sd = 0, Bd(), K = e, q = n = Ii(e.current, null), J = t, Y = 0, td = null, nd = !1, rd = lt(e, t), id = !1, dd = ud = ld = cd = sd = od = 0, pd = fd = null, md = !1, ad = ut(e, t), Ei(), n;
	}
	function Hd(e, t) {
		B = null, P.H = gc, t === Xa || t === Qa ? (t = io(), Y = 3) : t === Za ? (t = io(), Y = 4) : Y = t === Pc ? 8 : typeof t == "object" && t && typeof t.then == "function" ? 6 : 1, td = t, q === null && (od = 1, Oc(e, Wi(t, e.current)));
	}
	function Ud() {
		var e = Mo.current;
		return e === null ? !0 : (J & 4194048) === J ? No === null : (J & 62914560) === J || J & 536870912 ? e === No : !1;
	}
	function Wd() {
		var e = P.H;
		return P.H = gc, e === null ? gc : e;
	}
	function Gd() {
		var e = P.A;
		return P.A = $u, e;
	}
	function Kd() {
		od = 4, nd || (J & 4194048) !== J && Mo.current !== null || (rd = !0), !(sd & 134217727) && !(cd & 134217727) || K === null || Rd(K, J, ud, !1);
	}
	function qd(e, t, n) {
		var r = G;
		G |= 2;
		var i = Wd(), a = Gd();
		(K !== e || J !== t) && (vd = null, Vd(e, t)), t = !1;
		var o = od;
		a: do
			try {
				if (Y !== 0 && q !== null) {
					var s = q, c = td;
					switch (Y) {
						case 8:
							Bd(), o = 6;
							break a;
						case 3:
						case 2:
						case 9:
						case 6:
							Mo.current === null && (t = !0);
							var l = Y;
							if (Y = 0, td = null, $d(e, s, c, l), n && rd) {
								o = 0;
								break a;
							}
							break;
						default: l = Y, Y = 0, td = null, $d(e, s, c, l);
					}
				}
				Jd(), o = od;
				break;
			} catch (t) {
				Hd(e, t);
			}
		while (1);
		return t && e.shellSuspendCounter++, va = _a = null, G = r, P.H = i, P.A = a, q === null && (K = null, J = 0, Ei()), o;
	}
	function Jd() {
		for (; q !== null;) Zd(q);
	}
	function Yd(e, t) {
		var n = G;
		G |= 2;
		var r = Wd(), i = Gd();
		K !== e || J !== t ? (vd = null, _d = He() + 500, Vd(e, t)) : rd = lt(e, t);
		a: do
			try {
				if (Y !== 0 && q !== null) {
					t = q;
					var a = td;
					b: switch (Y) {
						case 1:
							Y = 0, td = null, $d(e, t, a, 1);
							break;
						case 2:
						case 9:
							if (eo(a)) {
								Y = 0, td = null, Qd(t);
								break;
							}
							t = function() {
								Y !== 2 && Y !== 9 || K !== e || (Y = 7), Ef(e);
							}, a.then(t, t);
							break a;
						case 3:
							Y = 7;
							break a;
						case 4:
							Y = 5;
							break a;
						case 7:
							eo(a) ? (Y = 0, td = null, Qd(t)) : (Y = 0, td = null, $d(e, t, a, 7));
							break;
						case 5:
							var o = null;
							switch (q.tag) {
								case 26: o = q.memoizedState;
								case 5:
								case 27:
									var c = q;
									if (o ? Ym(o) : c.stateNode.complete) {
										Y = 0, td = null;
										var l = c.sibling;
										if (l !== null) q = l;
										else {
											var u = c.return;
											u === null ? q = null : (q = u, ef(u));
										}
										break b;
									}
							}
							Y = 0, td = null, $d(e, t, a, 5);
							break;
						case 6:
							Y = 0, td = null, $d(e, t, a, 6);
							break;
						case 8:
							Bd(), od = 6;
							break a;
						default: throw Error(s(462));
					}
				}
				Xd();
				break;
			} catch (t) {
				Hd(e, t);
			}
		while (1);
		return va = _a = null, P.H = r, P.A = i, G = n, q === null ? (K = null, J = 0, Ei(), od) : 0;
	}
	function Xd() {
		for (; q !== null && !Be();) Zd(q);
	}
	function Zd(e) {
		var t = ml(e.alternate, e, ad);
		e.memoizedProps = e.pendingProps, t === null ? ef(e) : q = t;
	}
	function Qd(e) {
		var t = e, n = t.alternate;
		switch (t.tag) {
			case 15:
			case 0:
				t = Jc(n, t, t.pendingProps, t.type, void 0, J);
				break;
			case 11:
				t = Jc(n, t, t.pendingProps, t.type.render, t.ref, J);
				break;
			case 5:
				os(t);
				var r = t;
				r === aa && (z ? (da(r), r.tag === 5 && r.stateNode != null && (R = r.stateNode)) : (da(r), z = !0));
			default: Sl(n, t), t = q = Li(t, ad), t = ml(n, t, ad);
		}
		e.memoizedProps = e.pendingProps, t === null ? ef(e) : q = t;
	}
	function $d(e, t, n, r) {
		va = _a = null, os(t), oo = null, so = 0;
		var i = t.return;
		try {
			if (Nc(e, i, t, n, J)) {
				od = 1, Oc(e, Wi(n, e.current)), q = null;
				return;
			}
		} catch (t) {
			if (i !== null) throw q = i, t;
			od = 1, Oc(e, Wi(n, e.current)), q = null;
			return;
		}
		t.flags & 32768 ? (z || r === 1 ? e = !0 : rd || J & 536870912 ? e = !1 : (nd = e = !0, (r === 2 || r === 9 || r === 3 || r === 6) && (r = Mo.current, r !== null && r.tag === 13 && (r.flags |= 16384))), tf(t, e)) : ef(t);
	}
	function ef(e) {
		var t = e;
		do {
			if (t.flags & 32768) {
				tf(t, nd);
				return;
			}
			e = t.return;
			var n = bl(t.alternate, t, ad);
			if (n !== null) {
				q = n;
				return;
			}
			if (t = t.sibling, t !== null) {
				q = t;
				return;
			}
			q = t = e;
		} while (t !== null);
		od === 0 && (od = 5);
	}
	function tf(e, t) {
		do {
			var n = xl(e.alternate, e);
			if (n !== null) {
				n.flags &= 32767, q = n;
				return;
			}
			if (n = e.return, n !== null && (n.flags |= 32768, n.subtreeFlags = 0, n.deletions = null), !t && (e = e.sibling, e !== null)) {
				q = e;
				return;
			}
			q = e = n;
		} while (e !== null);
		od = 6, q = null;
	}
	function nf(e, t, n, r, i, a, o, c, l, u, d, f) {
		e.cancelPendingCommit = null;
		do
			df();
		while (X !== 0);
		if (G & 6) throw Error(s(327));
		if (t !== null) {
			if (t === e.current) throw Error(s(177));
			e === K && (q = K = null, J = 0), xd = t, bd = e, Sd = n, wd = i, Td = r, rf(e, t, n, o, c, l, f);
		}
	}
	function rf(e, t, n, r, i, a, o) {
		var s = t.lanes | t.childLanes;
		if (Cd = s, s |= Ti, ht(e, n, s, r, i, a), Dd = null, (n & 335544064) === n ? (Od = La(e), r = 10262) : (Od = null, r = 10256), (t.subtreeFlags & r) !== 0 || (t.flags & r) !== 0 ? (e.callbackNode = null, e.callbackPriority = 0, yf(Ke, function() {
			return ff(), null;
		})) : (e.callbackNode = null, e.callbackPriority = 0), Vl = !1, r = !!(t.flags & 13878), t.subtreeFlags & 13878 || r) {
			r = P.T, P.T = null, i = F.p, F.p = 2, a = G, G |= 4;
			try {
				hu(e, t, n);
			} finally {
				G = a, F.p = i, P.T = r;
			}
		}
		X = 1, Vl ? Ed = Mp(o, e.containerInfo, Od, sf, cf, of, lf, ff, af, null, null) : (sf(), cf(), lf());
	}
	function af(e) {
		if (X !== 0) {
			var t = bd.onRecoverableError;
			t(e, { componentStack: null });
		}
	}
	function of() {
		X === 3 && (X = 0, Fu(xd, bd), X = 4);
	}
	function sf() {
		if (X === 1) {
			X = 0;
			var e = bd, t = xd, n = Sd, r = !!(t.flags & 13878);
			if (t.subtreeFlags & 13878 || r) {
				r = P.T, P.T = null;
				var i = F.p;
				F.p = 2;
				var a = G;
				G |= 4;
				try {
					fu = pu = !1, ju(t, e, n), n = cp;
					var o = Yr(e.containerInfo), s = n.focusedElem, c = n.selectionRange;
					if (o !== s && s && s.ownerDocument && Jr(s.ownerDocument.documentElement, s)) {
						if (c !== null && Xr(s)) {
							var l = c.start, u = c.end;
							if (u === void 0 && (u = l), "selectionStart" in s) s.selectionStart = l, s.selectionEnd = Math.min(u, s.value.length);
							else {
								var d = s.ownerDocument || document, f = d && d.defaultView || window;
								if (f.getSelection) {
									var p = f.getSelection(), m = s.textContent.length, h = Math.min(c.start, m), g = c.end === void 0 ? h : Math.min(c.end, m);
									!p.extend && h > g && (o = g, g = h, h = o);
									var _ = qr(s, h), v = qr(s, g);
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
					gh = !!sp, cp = sp = null;
				} finally {
					G = a, F.p = i, P.T = r;
				}
			}
			e.current = t, X = 2;
		}
	}
	function cf() {
		if (X === 2) {
			X = 0;
			var e = bd, t = xd, n = !!(t.flags & 8772);
			if (t.subtreeFlags & 8772 || n) {
				n = P.T, P.T = null;
				var r = F.p;
				F.p = 2;
				var i = G;
				G |= 4;
				try {
					_u(e, t.alternate, t);
				} finally {
					G = i, F.p = r, P.T = n;
				}
			}
			X = 3;
		}
	}
	function lf() {
		if (X === 4 || X === 3) {
			X = 0;
			var e = Ed;
			Ed = null, Ve();
			var t = bd, n = xd, r = Sd, i = Td, a = (r & 335544064) === r ? 10262 : 10256;
			if ((n.subtreeFlags & a) !== 0 || (n.flags & a) !== 0 ? X = 5 : (X = 0, xd = bd = null, uf(t, t.pendingLanes)), a = t.pendingLanes, a === 0 && (yd = null), bt(r), n = n.stateNode, Qe && typeof Qe.onCommitFiberRoot == "function") try {
				Qe.onCommitFiberRoot(Ze, n, void 0, (n.current.flags & 128) == 128);
			} catch {}
			if (i !== null) {
				n = P.T, a = F.p, F.p = 2, P.T = null;
				try {
					for (var o = t.onRecoverableError, s = 0; s < i.length; s++) {
						var c = i[s];
						o(c.value, { componentStack: c.stack });
					}
				} finally {
					P.T = n, F.p = a;
				}
			}
			if (i = Dd, o = Od, Od = null, i !== null && (Dd = null, o === null && (o = []), e !== null)) for (c = 0; c < i.length; c++) n = (0, i[c])(o), n !== void 0 && e.finished.finally(n);
			Sd & 3 && df(), Ef(t), a = t.pendingLanes, r & 261930 && a & 42 ? t === Ad ? kd++ : (kd = 0, Ad = t) : (kd = 0, Ad = null), Df(0, !1);
		}
	}
	function uf(e, t) {
		(e.pooledCacheLanes &= t) === 0 && (t = e.pooledCache, t != null && (e.pooledCache = null, Pa(t)));
	}
	function df() {
		return Ed !== null && (Ed.skipTransition(), Ed = null), sf(), cf(), lf(), ff();
	}
	function ff() {
		if (X !== 5) return !1;
		var e = bd, t = Cd;
		Cd = 0;
		var n = bt(Sd), r = P.T, i = F.p;
		try {
			F.p = 32 > n ? 32 : n, P.T = null, n = wd, wd = null;
			var a = bd, o = Sd;
			if (X = 0, xd = bd = null, Sd = 0, G & 6) throw Error(s(331));
			var c = G;
			if (G |= 4, Xu(a.current), Hu(a, a.current, o, n), G = c, Df(0, !1), Qe && typeof Qe.onPostCommitFiberRoot == "function") try {
				Qe.onPostCommitFiberRoot(Ze, a);
			} catch {}
			return !0;
		} finally {
			F.p = i, P.T = r, uf(e, t);
		}
	}
	function pf(e, t, n) {
		t = Wi(n, t), t = Ac(e.stateNode, t, 2), e = yo(e, t, 2), e !== null && (mt(e, 2), Ef(e));
	}
	function Z(e, t, n) {
		if (e.tag === 3) pf(e, e, n);
		else for (; t !== null;) {
			if (t.tag === 3) {
				pf(t, e, n);
				break;
			}
			if (t.tag === 1) {
				var r = t.stateNode;
				if (typeof t.type.getDerivedStateFromError == "function" || typeof r.componentDidCatch == "function" && (yd === null || !yd.has(r))) {
					e = Wi(n, e), n = jc(2), r = yo(t, n, 2), r !== null && (Mc(n, r, t, e), mt(r, 2), Ef(r));
					break;
				}
			}
			t = t.return;
		}
	}
	function mf(e, t, n) {
		var r = e.pingCache;
		if (r === null) {
			r = e.pingCache = new ed();
			var i = /* @__PURE__ */ new Set();
			r.set(t, i);
		} else i = r.get(t), i === void 0 && (i = /* @__PURE__ */ new Set(), r.set(t, i));
		i.has(n) || (id = !0, i.add(n), e = hf.bind(null, e, t, n), t.then(e, e));
	}
	function hf(e, t, n) {
		var r = e.pingCache;
		r !== null && r.delete(t), e.pingedLanes |= e.suspendedLanes & n, e.warmLanes &= ~n, K === e && (J & n) === n && (od === 4 || od === 3 && (J & 62914560) === J && 300 > He() - hd ? G & 2 ? ld |= n : Vd(e, 0) : ld |= n, dd === J && (dd = 0)), Ef(e);
	}
	function gf(e, t) {
		t === 0 && (t = ft()), e = ki(e, t), e !== null && (mt(e, t), Ef(e));
	}
	function _f(e) {
		var t = e.memoizedState, n = 0;
		t !== null && (n = t.retryLane), gf(e, n);
	}
	function vf(e, t) {
		var n = 0;
		switch (e.tag) {
			case 31:
			case 13:
				var r = e.stateNode, i = e.memoizedState;
				i !== null && (n = i.retryLane);
				break;
			case 19:
				r = e.stateNode;
				break;
			case 22:
				r = e.stateNode._retryCache;
				break;
			default: throw Error(s(314));
		}
		r !== null && r.delete(t), gf(e, n);
	}
	function yf(e, t) {
		return Re(e, t);
	}
	var bf = null, xf = null, Sf = !1, Cf = !1, wf = !1, Tf = 0;
	function Ef(e) {
		e !== xf && e.next === null && (xf === null ? bf = xf = e : xf = xf.next = e), Cf = !0, Sf || (Sf = !0, Nf());
	}
	function Df(e, t) {
		if (!wf && Cf) {
			wf = !0;
			do
				for (var n = !1, r = bf; r !== null;) {
					if (!t) {
						if (e !== 0) {
							var i = r.pendingLanes;
							if (i === 0) var a = 0;
							else {
								var o = r.suspendedLanes, s = r.pingedLanes;
								a = (1 << 31 - et(42 | e) + 1) - 1, a &= i & ~(o & ~s), a = a & 201326741 ? a & 201326741 | 1 : a ? a | 2 : 0;
							}
							a !== 0 && (n = !0, Mf(r, a));
						} else a = J, a = ct(r, r === K ? a : 0, r.cancelPendingCommit !== null || r.timeoutHandle !== -1), !(a & 3) || lt(r, a) || (n = !0, Mf(r, a));
					}
					r = r.next;
				}
			while (n);
			wf = !1;
		}
	}
	function Of() {
		kf();
	}
	function kf() {
		Cf = Sf = !1;
		var e = 0;
		Tf !== 0 && hp() && (e = Tf);
		for (var t = He(), n = null, r = bf; r !== null;) {
			var i = r.next, a = Af(r, t);
			a === 0 ? (r.next = null, n === null ? bf = i : n.next = i, i === null && (xf = n)) : (n = r, (e !== 0 || a & 3) && (Cf = !0)), r = i;
		}
		X !== 0 && X !== 5 || Df(e, !1), Tf !== 0 && (Tf = 0);
	}
	function Af(e, t) {
		for (var n = e.suspendedLanes, r = e.pingedLanes, i = e.expirationTimes, a = e.pendingLanes & -62914561; 0 < a;) {
			var o = 31 - et(a), s = 1 << o, c = i[o];
			c === -1 ? ((s & n) === 0 || (s & r) !== 0) && (i[o] = dt(s, t)) : c <= t && (e.expiredLanes |= s), a &= ~s;
		}
		if (t = K, n = J, n = ct(e, e === t ? n : 0, e.cancelPendingCommit !== null || e.timeoutHandle !== -1), r = e.callbackNode, n === 0 || e === t && (Y === 2 || Y === 9) || e.cancelPendingCommit !== null) return r !== null && r !== null && ze(r), e.callbackNode = null, e.callbackPriority = 0;
		if (!(n & 3) || lt(e, n)) {
			if (t = n & -n, t === e.callbackPriority) return t;
			switch (r !== null && ze(r), bt(n)) {
				case 2:
				case 8:
					n = Ge;
					break;
				case 32:
					n = Ke;
					break;
				case 268435456:
					n = Je;
					break;
				default: n = Ke;
			}
			return r = jf.bind(null, e), n = Re(n, r), e.callbackPriority = t, e.callbackNode = n, t;
		}
		return r !== null && r !== null && ze(r), e.callbackPriority = 2, e.callbackNode = null, 2;
	}
	function jf(e, t) {
		if (X !== 0 && X !== 5) return e.callbackNode = null, e.callbackPriority = 0, null;
		var n = e.callbackNode;
		if (df() && e.callbackNode !== n) return null;
		var r = J;
		return r = ct(e, e === K ? r : 0, e.cancelPendingCommit !== null || e.timeoutHandle !== -1), r === 0 ? null : (Fd(e, r, t), Af(e, He()), e.callbackNode != null && e.callbackNode === n ? jf.bind(null, e) : null);
	}
	function Mf(e, t) {
		if (df()) return null;
		Fd(e, t, !0);
	}
	function Nf() {
		bp(function() {
			G & 6 ? Re(We, Of) : kf();
		});
	}
	function Pf() {
		if (Tf === 0) {
			var e = Ba;
			e === 0 && (e = it, it <<= 1, !(it & 261888) && (it = 256)), Tf = e;
		}
		return Tf;
	}
	function Ff(e) {
		return e == null || typeof e == "symbol" || typeof e == "boolean" ? null : typeof e == "function" ? e : yn(e);
	}
	function If(e, t, n, r, i) {
		if (t === "submit" && n && n.stateNode === i) {
			var a = Ff((i[Tt] || null).action), o = r.submitter;
			o && (t = (t = o[Tt] || null) ? Ff(t.formAction) : o.getAttribute("formAction"), t !== null && (a = t, o = null));
			var s = new Vn("action", "action", null, r, i);
			e.push({
				event: s,
				listeners: [{
					instance: null,
					listener: function() {
						if (r.defaultPrevented) {
							if (Tf !== 0) {
								var e = new FormData(i, o);
								nc(n, {
									pending: !0,
									data: e,
									method: i.method,
									action: a
								}, null, e);
							}
						} else typeof a == "function" && (s.preventDefault(), e = new FormData(i, o), nc(n, {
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
	for (var Lf = 0; Lf < gi.length; Lf++) {
		var Rf = gi[Lf];
		_i(Rf.toLowerCase(), "on" + (Rf[0].toUpperCase() + Rf.slice(1)));
	}
	_i(ci, "onAnimationEnd"), _i(li, "onAnimationIteration"), _i(ui, "onAnimationStart"), _i("dblclick", "onDoubleClick"), _i("focusin", "onFocus"), _i("focusout", "onBlur"), _i(di, "onTransitionRun"), _i(fi, "onTransitionStart"), _i(pi, "onTransitionCancel"), _i(mi, "onTransitionEnd"), Ut("onMouseEnter", ["mouseout", "mouseover"]), Ut("onMouseLeave", ["mouseout", "mouseover"]), Ut("onPointerEnter", ["pointerout", "pointerover"]), Ut("onPointerLeave", ["pointerout", "pointerover"]), Ht("onChange", "change click focusin focusout input keydown keyup selectionchange".split(" ")), Ht("onSelect", "focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" ")), Ht("onBeforeInput", [
		"compositionend",
		"keypress",
		"textInput",
		"paste"
	]), Ht("onCompositionEnd", "compositionend focusout keydown keypress keyup mousedown".split(" ")), Ht("onCompositionStart", "compositionstart focusout keydown keypress keyup mousedown".split(" ")), Ht("onCompositionUpdate", "compositionupdate focusout keydown keypress keyup mousedown".split(" "));
	var zf = "abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(" "), Bf = new Set("beforetoggle cancel close invalid load scroll scrollend toggle".split(" ").concat(zf));
	function Vf(e, t) {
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
						Si(e);
					}
					i.currentTarget = null, a = c;
				}
				else for (o = 0; o < r.length; o++) {
					if (s = r[o], c = s.instance, l = s.currentTarget, s = s.listener, c !== a && i.isPropagationStopped()) break a;
					a = s, i.currentTarget = l;
					try {
						a(i);
					} catch (e) {
						Si(e);
					}
					i.currentTarget = null, a = c;
				}
			}
		}
	}
	function Q(e, t) {
		var n = t[Dt];
		n === void 0 && (n = t[Dt] = /* @__PURE__ */ new Set());
		var r = e + "__bubble";
		n.has(r) || (Gf(t, e, 2, !1), n.add(r));
	}
	function Hf(e, t, n) {
		var r = 0;
		t && (r |= 4), Gf(n, e, r, t);
	}
	var Uf = "_reactListening" + Math.random().toString(36).slice(2);
	function Wf(e) {
		if (!e[Uf]) {
			e[Uf] = !0, Bt.forEach(function(t) {
				t !== "selectionchange" && (Bf.has(t) || Hf(t, !1, e), Hf(t, !0, e));
			});
			var t = e.nodeType === 9 ? e : e.ownerDocument;
			t === null || t[Uf] || (t[Uf] = !0, Hf("selectionchange", !1, t));
		}
	}
	function Gf(e, t, n, r) {
		switch (Ch(t)) {
			case 2:
				var i = _h;
				break;
			case 8:
				i = vh;
				break;
			default: i = yh;
		}
		n = i.bind(null, t, n, e), i = void 0, !An || t !== "touchstart" && t !== "touchmove" && t !== "wheel" || (i = !0), r ? i === void 0 ? e.addEventListener(t, n, !0) : e.addEventListener(t, n, {
			capture: !0,
			passive: i
		}) : i === void 0 ? e.addEventListener(t, n, !1) : e.addEventListener(t, n, { passive: i });
	}
	function Kf(e, t, n, r, i) {
		var a = r;
		if (!(t & 1) && !(t & 2) && r !== null) a: for (;;) {
			if (r === null) return;
			var o = r.tag;
			if (o === 3 || o === 4) {
				var s = r.stateNode.containerInfo;
				if (s === i) break;
				if (o === 4) for (o = r.return; o !== null;) {
					var c = o.tag;
					if ((c === 3 || c === 4) && o.stateNode.containerInfo === i) return;
					o = o.return;
				}
				for (; s !== null;) {
					if (o = Pt(s), o === null) return;
					if (c = o.tag, c === 5 || c === 6 || c === 26 || c === 27) {
						r = a = o;
						continue a;
					}
					s = s.parentNode;
				}
			}
			r = r.return;
		}
		Dn(function() {
			var r = a, i = Sn(n), o = [];
			a: {
				var s = hi.get(e);
				if (s !== void 0) {
					var c = Vn, u = e;
					switch (e) {
						case "keypress": if (In(n) === 0) break a;
						case "keydown":
						case "keyup":
							c = ar;
							break;
						case "focusin":
							u = "focus", c = Xn;
							break;
						case "focusout":
							u = "blur", c = Xn;
							break;
						case "beforeblur":
						case "afterblur":
							c = Xn;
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
							c = Jn;
							break;
						case "drag":
						case "dragend":
						case "dragenter":
						case "dragexit":
						case "dragleave":
						case "dragover":
						case "dragstart":
						case "drop":
							c = Yn;
							break;
						case "touchcancel":
						case "touchend":
						case "touchmove":
						case "touchstart":
							c = cr;
							break;
						case ci:
						case li:
						case ui:
							c = Zn;
							break;
						case mi:
							c = lr;
							break;
						case "scroll":
						case "scrollend":
							c = Un;
							break;
						case "wheel":
							c = ur;
							break;
						case "copy":
						case "cut":
						case "paste":
							c = Qn;
							break;
						case "gotpointercapture":
						case "lostpointercapture":
						case "pointercancel":
						case "pointerdown":
						case "pointermove":
						case "pointerout":
						case "pointerover":
						case "pointerup":
							c = or;
							break;
						case "submit":
							c = sr;
							break;
						case "toggle":
						case "beforetoggle": c = dr;
					}
					var d = !!(t & 4), f = !d && (e === "scroll" || e === "scrollend"), p = d ? s === null ? null : s + "Capture" : s;
					d = [];
					for (var m = r, h; m !== null;) {
						var g = m;
						if (h = g.stateNode, g = g.tag, g !== 5 && g !== 26 && g !== 27 || h === null || p === null || (g = On(m, p), g != null && d.push(qf(m, g, h))), f) break;
						m = m.return;
					}
					0 < d.length && (s = new c(s, u, null, n, i), o.push({
						event: s,
						listeners: d
					}));
				}
			}
			if (!(t & 7)) {
				a: {
					if (c = e === "mouseover" || e === "pointerover", s = e === "mouseout" || e === "pointerout", c && n !== xn && (u = n.relatedTarget || n.fromElement) && (Pt(u) || u[Et])) break a;
					(s || c) && (u = i.window === i ? i : (c = i.ownerDocument) ? c.defaultView || c.parentWindow : window, s ? (c = n.relatedTarget || n.toElement, s = r, c = c ? Pt(c) : null, c !== null && (f = l(c), d = c.tag, c !== f || d !== 5 && d !== 27 && d !== 6) && (c = null)) : (s = null, c = r), s !== c && (d = Jn, g = "onMouseLeave", p = "onMouseEnter", m = "mouse", (e === "pointerout" || e === "pointerover") && (d = or, g = "onPointerLeave", p = "onPointerEnter", m = "pointer"), f = s == null ? u : It(s), h = c == null ? u : It(c), u = new d(g, m + "leave", s, n, i), u.target = f, u.relatedTarget = h, g = null, Pt(i) === r && (d = new d(p, m + "enter", c, n, i), d.target = h, d.relatedTarget = f, g = d), f = g, d = s && c ? ee(s, c, Yf) : null, s !== null && Xf(o, u, s, d, !1), c !== null && f !== null && Xf(o, f, c, d, !0)));
				}
				a: {
					if (s = r ? It(r) : window, c = s.nodeName && s.nodeName.toLowerCase(), c === "select" || c === "input" && s.type === "file") var _ = jr;
					else if (Tr(s)) {
						if (Mr) _ = Vr;
						else {
							_ = zr;
							var v = Rr;
						}
					} else c = s.nodeName, !c || c.toLowerCase() !== "input" || s.type !== "checkbox" && s.type !== "radio" ? r && gn(r.elementType) && (_ = jr) : _ = Br;
					if (_ &&= _(e, r)) {
						Er(o, _, n, i);
						break a;
					}
					v && v(e, s, r);
				}
				switch (v = r ? It(r) : window, e) {
					case "focusin":
						(Tr(v) || v.contentEditable === "true") && (Qr = v, $r = r, ei = null);
						break;
					case "focusout":
						ei = $r = Qr = null;
						break;
					case "mousedown":
						ti = !0;
						break;
					case "contextmenu":
					case "mouseup":
					case "dragend":
						ti = !1, ni(o, n, i);
						break;
					case "selectionchange": if (Zr) break;
					case "keydown":
					case "keyup": ni(o, n, i);
				}
				var y;
				if (pr) b: {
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
				else xr ? yr(e, n) && (b = "onCompositionEnd") : e === "keydown" && n.keyCode === 229 && (b = "onCompositionStart");
				b && (gr && n.locale !== "ko" && (xr || b !== "onCompositionStart" ? b === "onCompositionEnd" && xr && (y = Fn()) : (Mn = i, Nn = "value" in Mn ? Mn.value : Mn.textContent, xr = !0)), v = Jf(r, b), 0 < v.length && (b = new $n(b, e, null, n, i), o.push({
					event: b,
					listeners: v
				}), y ? b.data = y : (y = br(n), y !== null && (b.data = y)))), (y = hr ? Sr(e, n) : Cr(e, n)) && (b = Jf(r, "onBeforeInput"), 0 < b.length && (v = new $n("onBeforeInput", "beforeinput", null, n, i), o.push({
					event: v,
					listeners: b
				}), v.data = y)), If(o, e, r, n, i);
			}
			Vf(o, t);
		});
	}
	function qf(e, t, n) {
		return {
			instance: e,
			listener: t,
			currentTarget: n
		};
	}
	function Jf(e, t) {
		for (var n = t + "Capture", r = []; e !== null;) {
			var i = e, a = i.stateNode;
			if (i = i.tag, i !== 5 && i !== 26 && i !== 27 || a === null || (i = On(e, n), i != null && r.unshift(qf(e, i, a)), i = On(e, t), i != null && r.push(qf(e, i, a))), e.tag === 3) return r;
			e = e.return;
		}
		return [];
	}
	function Yf(e) {
		if (e === null) return null;
		do
			e = e.return;
		while (e && e.tag !== 5 && e.tag !== 27);
		return e || null;
	}
	function Xf(e, t, n, r, i) {
		for (var a = t._reactName, o = []; n !== null && n !== r;) {
			var s = n, c = s.alternate, l = s.stateNode;
			if (s = s.tag, c !== null && c === r) break;
			s !== 5 && s !== 26 && s !== 27 || l === null || (c = l, i ? (l = On(n, a), l != null && o.unshift(qf(n, l, c))) : i || (l = On(n, a), l != null && o.push(qf(n, l, c)))), n = n.return;
		}
		o.length !== 0 && e.push({
			event: t,
			listeners: o
		});
	}
	var Zf = /\r\n?/g, Qf = /\u0000|\uFFFD/g;
	function $f(e) {
		return (typeof e == "string" ? e : "" + e).replace(Zf, "\n").replace(Qf, "");
	}
	function ep(e, t) {
		return t = $f(t), $f(e) === t;
	}
	function $(e, t, n, r, i, a) {
		switch (n) {
			case "children":
				if (typeof r == "string") t === "body" || t === "textarea" && r === "" || fn(e, r);
				else if (typeof r == "number" || typeof r == "bigint") t !== "body" && fn(e, "" + r);
				else return;
				break;
			case "className":
				Xt(e, "class", r);
				break;
			case "tabIndex":
				Xt(e, "tabindex", r);
				break;
			case "dir":
			case "role":
			case "viewBox":
			case "width":
			case "height":
				Xt(e, n, r);
				break;
			case "style":
				hn(e, r, a);
				return;
			case "data": if (t !== "object") {
				Xt(e, "data", r);
				break;
			}
			case "src":
			case "href":
				if (r === "" && (t !== "a" || n !== "href") || r == null || typeof r == "function" || typeof r == "symbol" || typeof r == "boolean") {
					e.removeAttribute(n);
					break;
				}
				r = yn(r), e.setAttribute(n, r);
				break;
			case "action":
			case "formAction":
				if (typeof r == "function") {
					e.setAttribute(n, "javascript:throw new Error('A React form was unexpectedly submitted. If you called form.submit() manually, consider using form.requestSubmit() instead. If you\\'re trying to use event.stopPropagation() in a submit event handler, consider also calling event.preventDefault().')");
					break;
				}
				if (typeof a == "function" && (n === "formAction" ? (t !== "input" && $(e, t, "name", i.name, i, null), $(e, t, "formEncType", i.formEncType, i, null), $(e, t, "formMethod", i.formMethod, i, null), $(e, t, "formTarget", i.formTarget, i, null)) : ($(e, t, "encType", i.encType, i, null), $(e, t, "method", i.method, i, null), $(e, t, "target", i.target, i, null))), r == null || typeof r == "symbol" || typeof r == "boolean") {
					e.removeAttribute(n);
					break;
				}
				r = yn(r), e.setAttribute(n, r);
				break;
			case "onClick":
				r != null && (e.onclick = bn);
				return;
			case "onScroll":
				r != null && Q("scroll", e);
				return;
			case "onScrollEnd":
				r != null && Q("scrollend", e);
				return;
			case "dangerouslySetInnerHTML":
				if (r != null) {
					if (typeof r != "object" || !("__html" in r)) throw Error(s(61));
					if (n = r.__html, n != null) {
						if (i.children != null) throw Error(s(60));
						a?.__html !== n && (e.innerHTML = n);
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
				n = yn(r), e.setAttributeNS("http://www.w3.org/1999/xlink", "xlink:href", n);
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
				Q("beforetoggle", e), Q("toggle", e), Yt(e, "popover", r);
				break;
			case "xlinkActuate":
				Zt(e, "http://www.w3.org/1999/xlink", "xlink:actuate", r);
				break;
			case "xlinkArcrole":
				Zt(e, "http://www.w3.org/1999/xlink", "xlink:arcrole", r);
				break;
			case "xlinkRole":
				Zt(e, "http://www.w3.org/1999/xlink", "xlink:role", r);
				break;
			case "xlinkShow":
				Zt(e, "http://www.w3.org/1999/xlink", "xlink:show", r);
				break;
			case "xlinkTitle":
				Zt(e, "http://www.w3.org/1999/xlink", "xlink:title", r);
				break;
			case "xlinkType":
				Zt(e, "http://www.w3.org/1999/xlink", "xlink:type", r);
				break;
			case "xmlBase":
				Zt(e, "http://www.w3.org/XML/1998/namespace", "xml:base", r);
				break;
			case "xmlLang":
				Zt(e, "http://www.w3.org/XML/1998/namespace", "xml:lang", r);
				break;
			case "xmlSpace":
				Zt(e, "http://www.w3.org/XML/1998/namespace", "xml:space", r);
				break;
			case "is":
				Yt(e, "is", r);
				break;
			case "innerText":
			case "textContent": return;
			default: if (!(2 < n.length) || n[0] !== "o" && n[0] !== "O" || n[1] !== "n" && n[1] !== "N") n = _n.get(n) || n, Yt(e, n, r);
			else return;
		}
		L = !0;
	}
	function tp(e, t, n, r, i, a) {
		switch (n) {
			case "style":
				hn(e, r, a);
				return;
			case "dangerouslySetInnerHTML":
				if (r != null) {
					if (typeof r != "object" || !("__html" in r)) throw Error(s(61));
					if (n = r.__html, n != null) {
						if (i.children != null) throw Error(s(60));
						a?.__html !== n && (e.innerHTML = n);
					}
				}
				break;
			case "children":
				if (typeof r == "string") fn(e, r);
				else if (typeof r == "number" || typeof r == "bigint") fn(e, "" + r);
				else return;
				break;
			case "onScroll":
				r != null && Q("scroll", e);
				return;
			case "onScrollEnd":
				r != null && Q("scrollend", e);
				return;
			case "onClick":
				r != null && (e.onclick = bn);
				return;
			case "suppressContentEditableWarning":
			case "suppressHydrationWarning":
			case "innerHTML":
			case "ref": return;
			case "innerText":
			case "textContent": return;
			default:
				if (!Vt.hasOwnProperty(n)) a: {
					if (n[0] === "o" && n[1] === "n" && (i = n.endsWith("Capture"), a = n.slice(2, i ? n.length - 7 : void 0), t = e[Tt] || null, t = t == null ? null : t[n], typeof t == "function" && e.removeEventListener(a, t, i), typeof r == "function")) {
						typeof t != "function" && t !== null && (n in e ? e[n] = null : e.hasAttribute(n) && e.removeAttribute(n)), e.addEventListener(a, r, i);
						break a;
					}
					L = !0, n in e ? e[n] = r : !0 === r ? e.setAttribute(n, "") : Yt(e, n, r);
				}
				return;
		}
		L = !0;
	}
	function np(e, t, n) {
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
				Q("error", e), Q("load", e);
				var r = !1, i = !1, a;
				for (a in n) if (n.hasOwnProperty(a)) {
					var o = n[a];
					if (o != null) switch (a) {
						case "src":
							r = !0;
							break;
						case "srcSet":
							i = !0;
							break;
						case "children":
						case "dangerouslySetInnerHTML": throw Error(s(137, t));
						default: $(e, t, a, o, n, null);
					}
				}
				i && $(e, t, "srcSet", n.srcSet, n, null), r && $(e, t, "src", n.src, n, null);
				return;
			case "input":
				Q("invalid", e);
				var c = a = o = i = null, l = null, u = null;
				for (r in n) if (n.hasOwnProperty(r)) {
					var d = n[r];
					if (d != null) switch (r) {
						case "name":
							i = d;
							break;
						case "type":
							o = d;
							break;
						case "checked":
							l = d;
							break;
						case "defaultChecked":
							u = d;
							break;
						case "value":
							a = d;
							break;
						case "defaultValue":
							c = d;
							break;
						case "children":
						case "dangerouslySetInnerHTML":
							if (d != null) throw Error(s(137, t));
							break;
						default: $(e, t, r, d, n, null);
					}
				}
				sn(e, a, c, l, u, o, i, !1);
				return;
			case "select":
				for (i in Q("invalid", e), r = o = a = null, n) if (n.hasOwnProperty(i) && (c = n[i], c != null)) switch (i) {
					case "value":
						a = c;
						break;
					case "defaultValue":
						o = c;
						break;
					case "multiple": r = c;
					default: $(e, t, i, c, n, null);
				}
				t = a, n = o, e.multiple = !!r, t == null ? n != null && ln(e, !!r, n, !0) : ln(e, !!r, t, !1);
				return;
			case "textarea":
				for (o in Q("invalid", e), a = i = r = null, n) if (n.hasOwnProperty(o) && (c = n[o], c != null)) switch (o) {
					case "value":
						r = c;
						break;
					case "defaultValue":
						i = c;
						break;
					case "children":
						a = c;
						break;
					case "dangerouslySetInnerHTML":
						if (c != null) throw Error(s(91));
						break;
					default: $(e, t, o, c, n, null);
				}
				dn(e, r, i, a);
				return;
			case "option":
				for (l in n) if (n.hasOwnProperty(l) && (r = n[l], r != null)) switch (l) {
					case "selected":
						e.selected = r && typeof r != "function" && typeof r != "symbol";
						break;
					default: $(e, t, l, r, n, null);
				}
				return;
			case "dialog":
				Q("beforetoggle", e), Q("toggle", e), Q("cancel", e), Q("close", e);
				break;
			case "iframe":
			case "object":
				Q("load", e);
				break;
			case "video":
			case "audio":
				for (r = 0; r < zf.length; r++) Q(zf[r], e);
				break;
			case "image":
				Q("error", e), Q("load", e);
				break;
			case "details":
				Q("toggle", e);
				break;
			case "embed":
			case "source":
			case "link": Q("error", e), Q("load", e);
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
					case "dangerouslySetInnerHTML": throw Error(s(137, t));
					default: $(e, t, u, r, n, null);
				}
				return;
			default: if (gn(t)) {
				for (d in n) n.hasOwnProperty(d) && (r = n[d], r !== void 0 && tp(e, t, d, r, n, void 0));
				return;
			}
		}
		for (c in n) n.hasOwnProperty(c) && (r = n[c], r != null && $(e, t, c, r, n, null));
	}
	var rp = {};
	function ip(e, t, n, r) {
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
				var i = null, a = null, o = null, c = null, l = null, u = null, d = null;
				for (m in n) {
					var f = n[m];
					if (n.hasOwnProperty(m) && f != null) switch (m) {
						case "checked": break;
						case "value": break;
						case "defaultValue": l = f;
						default: r.hasOwnProperty(m) || $(e, t, m, null, r, f);
					}
				}
				for (var p in r) {
					var m = r[p];
					if (f = n[p], r.hasOwnProperty(p) && (m != null || f != null)) switch (p) {
						case "type":
							m !== f && (L = !0), a = m;
							break;
						case "name":
							m !== f && (L = !0), i = m;
							break;
						case "checked":
							m !== f && (L = !0), u = m;
							break;
						case "defaultChecked":
							m !== f && (L = !0), d = m;
							break;
						case "value":
							m !== f && (L = !0), o = m;
							break;
						case "defaultValue":
							m !== f && (L = !0), c = m;
							break;
						case "children":
						case "dangerouslySetInnerHTML":
							if (m != null) throw Error(s(137, t));
							break;
						default: m !== f && $(e, t, p, m, r, f);
					}
				}
				on(e, o, c, l, u, d, a, i);
				return;
			case "select":
				for (a in m = o = c = p = null, n) if (l = n[a], n.hasOwnProperty(a) && l != null) switch (a) {
					case "value": break;
					case "multiple": m = l;
					default: r.hasOwnProperty(a) || $(e, t, a, null, r, l);
				}
				for (i in r) if (a = r[i], l = n[i], r.hasOwnProperty(i) && (a != null || l != null)) switch (i) {
					case "value":
						a !== l && (L = !0), p = a;
						break;
					case "defaultValue":
						a !== l && (L = !0), c = a;
						break;
					case "multiple": a !== l && (L = !0), o = a;
					default: a !== l && $(e, t, i, a, r, l);
				}
				t = c, n = o, r = m, p == null ? !!r != !!n && (t == null ? ln(e, !!n, n ? [] : "", !1) : ln(e, !!n, t, !0)) : ln(e, !!n, p, !1);
				return;
			case "textarea":
				for (c in m = p = null, n) if (i = n[c], n.hasOwnProperty(c) && i != null && !r.hasOwnProperty(c)) switch (c) {
					case "value": break;
					case "children": break;
					default: $(e, t, c, null, r, i);
				}
				for (o in r) if (i = r[o], a = n[o], r.hasOwnProperty(o) && (i != null || a != null)) switch (o) {
					case "value":
						i !== a && (L = !0), p = i;
						break;
					case "defaultValue":
						i !== a && (L = !0), m = i;
						break;
					case "children": break;
					case "dangerouslySetInnerHTML":
						if (i != null) throw Error(s(91));
						break;
					default: i !== a && $(e, t, o, i, r, a);
				}
				un(e, p, m);
				return;
			case "option":
				for (var h in n) if (p = n[h], n.hasOwnProperty(h) && p != null && !r.hasOwnProperty(h)) switch (h) {
					case "selected":
						e.selected = !1;
						break;
					default: $(e, t, h, null, r, p);
				}
				for (l in r) if (p = r[l], m = n[l], r.hasOwnProperty(l) && p !== m && (p != null || m != null)) switch (l) {
					case "selected":
						p !== m && (L = !0), e.selected = p && typeof p != "function" && typeof p != "symbol";
						break;
					default: $(e, t, l, p, r, m);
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
				for (var g in n) p = n[g], n.hasOwnProperty(g) && p != null && !r.hasOwnProperty(g) && $(e, t, g, null, r, p);
				for (u in r) if (p = r[u], m = n[u], r.hasOwnProperty(u) && p !== m && (p != null || m != null)) switch (u) {
					case "children":
					case "dangerouslySetInnerHTML":
						if (p != null) throw Error(s(137, t));
						break;
					default: $(e, t, u, p, r, m);
				}
				return;
			default: if (gn(t)) {
				for (var _ in n) p = n[_], n.hasOwnProperty(_) && p !== void 0 && !r.hasOwnProperty(_) && tp(e, t, _, void 0, r, p);
				for (d in r) p = r[d], m = n[d], !r.hasOwnProperty(d) || p === m || p === void 0 && m === void 0 || tp(e, t, d, p, r, m);
				return;
			}
		}
		for (var v in n) p = n[v], n.hasOwnProperty(v) && p != null && !r.hasOwnProperty(v) && $(e, t, v, null, r, p);
		for (f in r) p = r[f], m = n[f], !r.hasOwnProperty(f) || p === m || p == null && m == null || $(e, t, f, p, r, m);
	}
	function ap(e) {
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
	function op() {
		if (typeof performance.getEntriesByType == "function") {
			for (var e = 0, t = 0, n = performance.getEntriesByType("resource"), r = 0; r < n.length; r++) {
				var i = n[r], a = i.transferSize, o = i.initiatorType, s = i.duration;
				if (a && s && ap(o)) {
					for (o = 0, s = i.responseEnd, r += 1; r < n.length; r++) {
						var c = n[r], l = c.startTime;
						if (l > s) break;
						var u = c.transferSize, d = c.initiatorType;
						u && ap(d) && (c = c.responseEnd, o += u * (c < s ? 1 : (s - l) / (c - l)));
					}
					if (--r, t += 8 * (a + o) / (i.duration / 1e3), e++, 10 < e) break;
				}
			}
			if (0 < e) return t / e / 1e6;
		}
		return navigator.connection && (e = navigator.connection.downlink, typeof e == "number") ? e : 5;
	}
	var sp = null, cp = null;
	function lp(e) {
		return e.nodeType === 9 ? e : e.ownerDocument;
	}
	function up(e) {
		switch (e) {
			case "http://www.w3.org/2000/svg": return 1;
			case "http://www.w3.org/1998/Math/MathML": return 2;
			default: return 0;
		}
	}
	function dp(e, t) {
		if (e === 0) switch (t) {
			case "svg": return 1;
			case "math": return 2;
			default: return 0;
		}
		return e === 1 && t === "foreignObject" ? 0 : e;
	}
	function fp(e, t, n, r) {
		return n = lp(n).createElement(e), n[wt] = r, n[Tt] = t, np(n, e, t), Rt(n), n;
	}
	function pp(e, t) {
		return e === "textarea" || e === "noscript" || typeof t.children == "string" || typeof t.children == "number" || typeof t.children == "bigint" || typeof t.dangerouslySetInnerHTML == "object" && t.dangerouslySetInnerHTML !== null && t.dangerouslySetInnerHTML.__html != null;
	}
	var mp = null;
	function hp() {
		var e = window.event;
		return e && e.type === "popstate" ? e !== mp && (mp = e, !0) : (mp = null, !1);
	}
	var gp = typeof setTimeout == "function" ? setTimeout : void 0, _p = typeof clearTimeout == "function" ? clearTimeout : void 0, vp = typeof Promise == "function" ? Promise : void 0, yp = typeof requestAnimationFrame == "function" ? requestAnimationFrame : gp, bp = typeof queueMicrotask == "function" ? queueMicrotask : vp === void 0 ? gp : function(e) {
		return vp.resolve(null).then(e).catch(xp);
	};
	function xp(e) {
		setTimeout(function() {
			throw e;
		});
	}
	function Sp(e) {
		return e === "head";
	}
	function Cp(e, t) {
		var n = t, r = 0;
		do {
			var i = n.nextSibling;
			if (e.removeChild(n), i && i.nodeType === 8) {
				if (n = i.data, n === "/$" || n === "/&") {
					if (r === 0) {
						e.removeChild(i), Hh(t);
						return;
					}
					r--;
				} else if (n === "$" || n === "$?" || n === "$~" || n === "$!" || n === "&") r++;
				else if (n === "html") _m(e.ownerDocument.documentElement);
				else if (n === "head") {
					n = e.ownerDocument.head, _m(n);
					for (var a = n.firstChild; a;) {
						var o = a.nextSibling, s = a.nodeName;
						a[jt] || s === "SCRIPT" || s === "STYLE" || s === "LINK" && a.rel.toLowerCase() === "stylesheet" || n.removeChild(a), a = o;
					}
				} else n === "body" && _m(e.ownerDocument.body);
			}
			n = i;
		} while (n);
		Hh(t);
	}
	function wp(e, t) {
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
	function Tp(e, t, n) {
		if (t = CSS.escape(t) === t ? t : "r-" + btoa(t).replace(/=/g, ""), e.style.viewTransitionName = t, n != null && (e.style.viewTransitionClass = n), n = getComputedStyle(e), n.display === "inline") {
			if (t = e.getClientRects(), t.length === 1) var r = 1;
			else for (var i = r = 0; i < t.length; i++) {
				var a = t[i];
				0 < a.width && 0 < a.height && r++;
			}
			r === 1 && (e = e.style, e.display = t.length === 1 ? "inline-block" : "block", e.marginTop = "-" + n.paddingTop, e.marginBottom = "-" + n.paddingBottom);
		}
	}
	function Ep(e, t) {
		e = e.style, t = t.style;
		var n = t == null ? null : t.hasOwnProperty("viewTransitionName") ? t.viewTransitionName : t.hasOwnProperty("view-transition-name") ? t["view-transition-name"] : null;
		e.viewTransitionName = n == null || typeof n == "boolean" ? "" : ("" + n).trim(), n = t == null ? null : t.hasOwnProperty("viewTransitionClass") ? t.viewTransitionClass : t.hasOwnProperty("view-transition-class") ? t["view-transition-class"] : null, e.viewTransitionClass = n == null || typeof n == "boolean" ? "" : ("" + n).trim(), e.display === "inline-block" && (t == null ? e.display = e.margin = "" : (n = t.display, e.display = n == null || typeof n == "boolean" ? "" : n, n = t.margin, n == null ? (n = t.hasOwnProperty("marginTop") ? t.marginTop : t["margin-top"], e.marginTop = n == null || typeof n == "boolean" ? "" : n, t = t.hasOwnProperty("marginBottom") ? t.marginBottom : t["margin-bottom"], e.marginBottom = t == null || typeof t == "boolean" ? "" : t) : e.margin = n));
	}
	function Dp(e, t, n) {
		return n = n.ownerDocument.defaultView, {
			rect: e,
			abs: t.position === "absolute" || t.position === "fixed",
			clip: t.clipPath !== "none" || t.overflow !== "visible" || t.filter !== "none" || t.mask !== "none" || t.mask !== "none" || t.borderRadius !== "0px",
			view: 0 <= e.bottom && 0 <= e.right && e.top <= n.innerHeight && e.left <= n.innerWidth
		};
	}
	function Op(e) {
		return Dp(e.getBoundingClientRect(), getComputedStyle(e), e);
	}
	function kp(e) {
		var t = e.getBoundingClientRect();
		t = new DOMRect(t.x + 2e4, t.y + 2e4, t.width, t.height);
		var n = getComputedStyle(e);
		return Dp(t, n, e);
	}
	function Ap(e) {
		return e.documentElement.clientHeight;
	}
	function jp(e) {
		this.addEventListener("load", e), this.addEventListener("error", e);
	}
	function Mp(e, t, n, r, i, a, o, s, c) {
		var l = t.nodeType === 9 ? t : t.ownerDocument;
		try {
			var u = l.startViewTransition({
				update: function() {
					var t = l.defaultView, n = t.navigation && t.navigation.transition, o = l.fonts.status;
					r();
					var s = [];
					if (o === "loaded" && (Ap(l), l.fonts.status === "loading" && s.push(l.fonts.ready)), o = s.length, e !== null) for (var c = e.suspenseyImages, u = 0, d = 0; d < c.length; d++) {
						var f = c[d];
						if (!f.complete) {
							var p = f.getBoundingClientRect();
							if (0 < p.bottom && 0 < p.right && p.top < t.innerHeight && p.left < t.innerWidth) {
								if (u += Xm(f), u > $m) {
									s.length = o;
									break;
								}
								f = new Promise(jp.bind(f)), s.push(f);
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
	function Np(e, t) {
		this._scope = document.documentElement, this._selector = "::view-transition-" + e + "(" + t + ")";
	}
	Np.prototype.animate = function(e, t) {
		return t = typeof t == "number" ? { duration: t } : E({}, t), t.pseudoElement = this._selector, this._scope.animate(e, t);
	}, Np.prototype.getAnimations = function() {
		for (var e = this._scope, t = this._selector, n = e.getAnimations({ subtree: !0 }), r = [], i = 0; i < n.length; i++) {
			var a = n[i].effect;
			a !== null && a.target === e && a.pseudoElement === t && r.push(n[i]);
		}
		return r;
	}, Np.prototype.getComputedStyle = function() {
		return getComputedStyle(this._scope, this._selector);
	};
	function Pp(e) {
		return {
			name: e,
			group: new Np("group", e),
			imagePair: new Np("image-pair", e),
			old: new Np("old", e),
			new: new Np("new", e)
		};
	}
	function Fp(e) {
		this._fragmentFiber = e, this._observers = this._eventListeners = null;
	}
	Fp.prototype.addEventListener = function(e, t, n) {
		var r = null, i = null;
		if (!(n != null && typeof n != "boolean" && (r = n.signal || null, r !== null && r.aborted))) {
			this._eventListeners === null && (this._eventListeners = []);
			var a = this._eventListeners;
			if (Bp(a, e, t, n) === -1) {
				var o = this, s = t;
				n != null && typeof n != "boolean" && !0 === n.once && (s = function(r) {
					o.removeEventListener(e, t, n), typeof t == "function" ? t.call(this, r) : t.handleEvent(r);
				}), r !== null && (i = o.removeEventListener.bind(o, e, t, n), r.addEventListener("abort", i, { once: !0 }), i = r.removeEventListener.bind(r, "abort", i)), r = Rp(n), a.push({
					type: e,
					listener: t,
					optionsOrUseCapture: n,
					attachedListener: s,
					cleanup: i
				}), h(this._fragmentFiber.child, !1, Ip, e, s, r);
			}
			this._eventListeners = a;
		}
	};
	function Ip(e, t, n, r) {
		return b(e).addEventListener(t, n, r), !1;
	}
	Fp.prototype.removeEventListener = function(e, t, n) {
		var r = this._eventListeners;
		if (r !== null && (t = Bp(r, e, t, n), t !== -1)) {
			var i = r[t];
			n = i.attachedListener;
			var a = i.cleanup;
			i = Rp(i.optionsOrUseCapture), h(this._fragmentFiber.child, !1, Lp, e, n, i), r.splice(t, 1), a !== null && a();
		}
	};
	function Lp(e, t, n, r) {
		return b(e).removeEventListener(t, n, r), !1;
	}
	function Rp(e) {
		return e != null && typeof e != "boolean" && (!0 === e.once || e.signal instanceof AbortSignal) ? {
			capture: e.capture,
			passive: e.passive
		} : e;
	}
	function zp(e) {
		return e == null ? "c=0" : typeof e == "boolean" ? "c=" + (e ? "1" : "0") : "c=" + (e.capture ? "1" : "0");
	}
	function Bp(e, t, n, r) {
		if (e.length === 0) return -1;
		r = zp(r);
		for (var i = 0; i < e.length; i++) {
			var a = e[i];
			if (a.type === t && a.listener === n && zp(a.optionsOrUseCapture) === r) return i;
		}
		return -1;
	}
	Fp.prototype.dispatchEvent = function(e) {
		var t = g(this._fragmentFiber);
		if (t === null) return !0;
		t = b(t);
		var n = this._eventListeners;
		if (n !== null && 0 < n.length || !e.bubbles) {
			var r = t.nodeType === 9 ? t.createComment("") : document.createTextNode("");
			if (n) for (var i = 0; i < n.length; i++) {
				var a = n[i];
				r.addEventListener(a.type, a.attachedListener, Rp(a.optionsOrUseCapture));
			}
			if (t.appendChild(r), e = r.dispatchEvent(e), n) for (i = 0; i < n.length; i++) a = n[i], r.removeEventListener(a.type, a.attachedListener, Rp(a.optionsOrUseCapture));
			return t.removeChild(r), e;
		}
		return t.dispatchEvent(e);
	}, Fp.prototype.focus = function(e) {
		h(this._fragmentFiber.child, !0, Vp, e, void 0, void 0);
	};
	function Vp(e, t) {
		return e.tag !== 6 && (e = b(e), pm(e, t));
	}
	Fp.prototype.focusLast = function(e) {
		var t = [];
		h(this._fragmentFiber.child, !0, Hp, t, void 0, void 0);
		for (var n = t.length - 1; 0 <= n && !Vp(t[n], e); n--);
	};
	function Hp(e, t) {
		return t.push(e), !1;
	}
	Fp.prototype.blur = function() {
		var e = g(this._fragmentFiber);
		e !== null && (e = b(e), e = lp(e).activeElement, e !== null && h(this._fragmentFiber.child, !1, Up, e, void 0, void 0));
	};
	function Up(e, t) {
		return e.tag !== 6 && (e = b(e), e === t || e.contains(t) ? (t.blur(), !0) : !1);
	}
	Fp.prototype.observeUsing = function(e) {
		this._observers === null && (this._observers = /* @__PURE__ */ new Set()), this._observers.add(e), h(this._fragmentFiber.child, !1, Wp, e, void 0, void 0);
	};
	function Wp(e, t) {
		return e.tag === 6 || (e = b(e), t.observe(e)), !1;
	}
	Fp.prototype.unobserveUsing = function(e) {
		var t = this._observers;
		if (t !== null && t.has(e)) {
			t.delete(e), h(this._fragmentFiber.child, !1, Gp, e, void 0, void 0);
			for (var n = t = 0; n < Kp.length; n++) {
				var r = Kp[n];
				r.fragmentInstance === this && r.observer === e ? e.unobserve(r.instance) : Kp[t++] = r;
			}
			Kp.length = t;
		}
	};
	function Gp(e, t) {
		return e.tag === 6 || (e = b(e), t.unobserve(e)), !1;
	}
	var Kp = [], qp = !1;
	function Jp(e, t, n) {
		Kp.push({
			fragmentInstance: e,
			observer: t,
			instance: n
		}), qp || (qp = !0, mm(function() {
			qp = !1;
			var e = Kp;
			Kp = [];
			for (var t = 0; t < e.length; t++) {
				var n = e[t];
				n.observer.unobserve(n.instance);
			}
		}));
	}
	Fp.prototype.getClientRects = function() {
		var e = [];
		return h(this._fragmentFiber.child, !1, Yp, e, void 0, void 0), e;
	};
	function Yp(e, t) {
		if (e.tag === 6) {
			e = e.stateNode;
			var n = e.ownerDocument.createRange();
			n.selectNodeContents(e), t.push.apply(t, n.getClientRects());
		} else e = b(e), t.push.apply(t, e.getClientRects());
		return !1;
	}
	Fp.prototype.getRootNode = function(e) {
		var t = g(this._fragmentFiber);
		return t === null ? this : b(t).getRootNode(e);
	}, Fp.prototype.compareDocumentPosition = function(e) {
		var t = g(this._fragmentFiber);
		if (t === null) return Node.DOCUMENT_POSITION_DISCONNECTED;
		var n = [];
		h(this._fragmentFiber.child, !1, Hp, n, void 0, void 0);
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
		return s = r && a && o & Node.DOCUMENT_POSITION_FOLLOWING && s & Node.DOCUMENT_POSITION_PRECEDING, t = r && t === e || a && i === e || c || s ? Node.DOCUMENT_POSITION_CONTAINED_BY : !r && t === e || !a && i === e ? Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC : o, t & Node.DOCUMENT_POSITION_DISCONNECTED || t & Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC || Xp(t, this._fragmentFiber, n[0], n[n.length - 1], e) ? t : Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC;
	};
	function Xp(e, t, n, r, i) {
		var a = Pt(i);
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
				for (a = t, t = g(t); a !== null;) {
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
		return e & Node.DOCUMENT_POSITION_PRECEDING ? ((t = !!a) && !(t = a === n) && (t = ee(n, a, T), t === null ? t = !1 : (h(t, !0, C, a, n), a = x, x = null, t = a !== null)), t) : e & Node.DOCUMENT_POSITION_FOLLOWING ? ((t = !!a) && !(t = a === r) && (t = ee(r, a, T), t === null ? t = !1 : (h(t, !0, w, a, r), a = x, S = x = null, t = a !== null)), t) : !1;
	}
	function Zp(e, t) {
		var n = e.ownerDocument.createRange();
		n.selectNodeContents(e), e = n.getBoundingClientRect(), window.scrollTo(window.scrollX + e.left, t ? window.scrollY + e.top : window.scrollY + e.bottom - window.innerHeight);
	}
	Fp.prototype.scrollIntoView = function(e) {
		if (typeof e == "object") throw Error(s(566));
		var t = [];
		h(this._fragmentFiber.child, !1, Hp, t, void 0, void 0);
		var n = !1 !== e;
		if (t.length === 0) {
			var r = v(this._fragmentFiber);
			if (r = n ? r[1] || r[0] || g(this._fragmentFiber) : r[0] || r[1], r === null) return;
			if (r.tag === 6) {
				e = b(r), Zp(e, n);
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
			var i = t[r];
			i.tag === 6 ? (i = b(i), Zp(i, n)) : b(i).scrollIntoView(e), r += n ? -1 : 1;
		}
	};
	function Qp(e, t) {
		return e = b(e), $p(e, t), !1;
	}
	function $p(e, t) {
		e.reactFragments ??= /* @__PURE__ */ new Set(), e.reactFragments.add(t);
	}
	function em(e, t) {
		var n = t._eventListeners;
		if (n !== null) for (var r = 0; r < n.length; r++) {
			var i = n[r];
			e.addEventListener(i.type, i.attachedListener, Rp(i.optionsOrUseCapture));
		}
		e.nodeType !== 3 && (n = t._observers, n !== null && n.forEach(function(n) {
			for (var r = 0, i = 0; i < Kp.length; i++) {
				var a = Kp[i];
				(a.fragmentInstance !== t || a.observer !== n || a.instance !== e) && (Kp[r++] = a);
			}
			Kp.length = r, n.observe(e);
		}), $p(e, t));
	}
	function tm(e, t) {
		var n = t._eventListeners;
		if (n !== null) for (var r = 0; r < n.length; r++) {
			var i = n[r];
			e.removeEventListener(i.type, i.attachedListener, Rp(i.optionsOrUseCapture));
		}
		e.nodeType !== 3 && (n = t._observers, n !== null && n.forEach(function(n) {
			typeof n.rootMargin == "string" ? Jp(t, n, e) : n.unobserve(e);
		}), e.reactFragments != null && e.reactFragments.delete(t));
	}
	function nm(e) {
		var t = e.firstChild;
		for (t && t.nodeType === 10 && (t = t.nextSibling); t;) {
			var n = t;
			switch (t = t.nextSibling, n.nodeName) {
				case "HTML":
				case "HEAD":
				case "BODY":
					nm(n), Nt(n);
					continue;
				case "SCRIPT":
				case "STYLE": continue;
				case "LINK": if (n.rel.toLowerCase() === "stylesheet") continue;
			}
			e.removeChild(n);
		}
	}
	function rm(e, t, n, r) {
		for (; e.nodeType === 1;) {
			var i = n;
			if (e.nodeName.toLowerCase() !== t.toLowerCase()) {
				if (!r && (e.nodeName !== "INPUT" || e.type !== "hidden")) break;
			} else if (!r) {
				if (t === "input" && e.type === "hidden") {
					var a = i.name == null ? null : "" + i.name;
					if (i.type === "hidden" && e.getAttribute("name") === a) return e;
				} else return e;
			} else if (!e[jt]) switch (t) {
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
			if (e = lm(e.nextSibling), e === null) break;
		}
		return null;
	}
	function im(e, t, n) {
		if (t === "") return null;
		for (; e.nodeType !== 3;) if ((e.nodeType !== 1 || e.nodeName !== "INPUT" || e.type !== "hidden") && !n || (e = lm(e.nextSibling), e === null)) return null;
		return e;
	}
	function am(e, t) {
		for (; e.nodeType !== 8;) if ((e.nodeType !== 1 || e.nodeName !== "INPUT" || e.type !== "hidden") && !t || (e = lm(e.nextSibling), e === null)) return null;
		return e;
	}
	function om(e) {
		return e.data === "$?" || e.data === "$~";
	}
	function sm(e) {
		return e.data === "$!" || e.data === "$?" && e.ownerDocument.readyState !== "loading";
	}
	function cm(e, t) {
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
	function lm(e) {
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
	var um = null;
	function dm(e) {
		e = e.nextSibling;
		for (var t = 0; e;) {
			if (e.nodeType === 8) {
				var n = e.data;
				if (n === "/$" || n === "/&") {
					if (t === 0) return lm(e.nextSibling);
					t--;
				} else n !== "$" && n !== "$!" && n !== "$?" && n !== "$~" && n !== "&" || t++;
			}
			e = e.nextSibling;
		}
		return null;
	}
	function fm(e) {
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
	function pm(e, t) {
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
	function mm(e) {
		yp(function() {
			yp(function(t) {
				return e(t);
			});
		});
	}
	function hm(e, t, n) {
		switch (t = lp(n), e) {
			case "html":
				if (e = t.documentElement, !e) throw Error(s(452));
				return e;
			case "head":
				if (e = t.head, !e) throw Error(s(453));
				return e;
			case "body":
				if (e = t.body, !e) throw Error(s(454));
				return e;
			default: throw Error(s(451));
		}
	}
	function gm(e, t, n) {
		for (var r in n) {
			var i = n[r];
			n.hasOwnProperty(r) && i != null && $(e, t, r, null, rp, i);
		}
		n.dangerouslySetInnerHTML != null && (e.textContent = ""), e.onclick === bn && (e.onclick = null), Nt(e);
	}
	function _m(e) {
		for (var t = e.attributes; t.length;) e.removeAttributeNode(t[0]);
		Nt(e);
	}
	var vm = /* @__PURE__ */ new Map(), ym = /* @__PURE__ */ new Set();
	function bm(e) {
		if (typeof e.getRootNode == "function") {
			var t = e.getRootNode();
			if (t.nodeType === 9 || t.nodeType === 11) return t;
		}
		return e.nodeType === 9 ? e : e.ownerDocument;
	}
	var xm = F.d;
	F.d = {
		f: Sm,
		r: Cm,
		D: Em,
		C: Dm,
		L: Om,
		m: km,
		X: jm,
		S: Am,
		M: Mm
	};
	function Sm() {
		var e = xm.f(), t = zd();
		return e || t;
	}
	function Cm(e) {
		var t = Ft(e);
		t !== null && t.tag === 5 && t.type === "form" ? ic(t) : xm.r(e);
	}
	var wm = typeof document > "u" ? null : document;
	function Tm(e, t, n) {
		var r = wm;
		if (r && typeof t == "string" && t) {
			var i = an(t);
			i = "link[rel=\"" + e + "\"][href=\"" + i + "\"]", typeof n == "string" && (i += "[crossorigin=\"" + n + "\"]"), ym.has(i) || (ym.add(i), e = {
				rel: e,
				crossOrigin: n,
				href: t
			}, r.querySelector(i) === null && (t = r.createElement("link"), np(t, "link", e), Rt(t), r.head.appendChild(t)));
		}
	}
	function Em(e) {
		xm.D(e), Tm("dns-prefetch", e, null);
	}
	function Dm(e, t) {
		xm.C(e, t), Tm("preconnect", e, t);
	}
	function Om(e, t, n) {
		xm.L(e, t, n);
		var r = wm;
		if (r && e && t) {
			var i = "link[rel=\"preload\"][as=\"" + an(t) + "\"]";
			t === "image" && n && n.imageSrcSet ? (i += "[imagesrcset=\"" + an(n.imageSrcSet) + "\"]", typeof n.imageSizes == "string" && (i += "[imagesizes=\"" + an(n.imageSizes) + "\"]")) : i += "[href=\"" + an(e) + "\"]";
			var a = i;
			switch (t) {
				case "style":
					a = Pm(e);
					break;
				case "script": a = Rm(e);
			}
			if (!(vm.has(a) || (e = E({
				rel: "preload",
				href: t === "image" && n && n.imageSrcSet ? void 0 : e,
				as: t
			}, n), vm.set(a, e), r.querySelector(i) !== null || t === "style" && r.querySelector(Fm(a)) || t === "script" && r.querySelector(zm(a))))) {
				var o = r.createElement("link");
				np(o, "link", e), t === "style" && (o[Mt] = !0, o.onload = o.onerror = function() {
					zt(o);
				}), Rt(o), r.head.appendChild(o);
			}
		}
	}
	function km(e, t) {
		xm.m(e, t);
		var n = wm;
		if (n && e) {
			var r = t && typeof t.as == "string" ? t.as : "script", i = "link[rel=\"modulepreload\"][as=\"" + an(r) + "\"][href=\"" + an(e) + "\"]", a = i;
			switch (r) {
				case "audioworklet":
				case "paintworklet":
				case "serviceworker":
				case "sharedworker":
				case "worker":
				case "script": a = Rm(e);
			}
			if (!vm.has(a) && (e = E({
				rel: "modulepreload",
				href: e
			}, t), vm.set(a, e), n.querySelector(i) === null)) {
				switch (r) {
					case "audioworklet":
					case "paintworklet":
					case "serviceworker":
					case "sharedworker":
					case "worker":
					case "script": if (n.querySelector(zm(a))) return;
				}
				r = n.createElement("link"), np(r, "link", e), Rt(r), n.head.appendChild(r);
			}
		}
	}
	function Am(e, t, n) {
		xm.S(e, t, n);
		var r = wm;
		if (r && e) {
			var i = Lt(r).hoistableStyles, a = Pm(e);
			t ||= "default";
			var o = i.get(a);
			if (!o) {
				var s = {
					loading: 0,
					preload: null
				};
				if (o = r.querySelector(Fm(a))) s.loading = 5;
				else {
					e = E({
						rel: "stylesheet",
						href: e,
						"data-precedence": t
					}, n), (n = vm.get(a)) && Hm(e, n);
					var c = o = r.createElement("link");
					Rt(c), np(c, "link", e), c._p = new Promise(function(e, t) {
						c.onload = e, c.onerror = t;
					}), c.addEventListener("load", function() {
						s.loading |= 1;
					}), c.addEventListener("error", function() {
						s.loading |= 2;
					}), s.loading |= 4, Vm(o, t, r);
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
	function jm(e, t) {
		xm.X(e, t);
		var n = wm;
		if (n && e) {
			var r = Lt(n).hoistableScripts, i = Rm(e), a = r.get(i);
			a || (a = n.querySelector(zm(i)), a || (e = E({
				src: e,
				async: !0
			}, t), (t = vm.get(i)) && Um(e, t), a = n.createElement("script"), Rt(a), np(a, "link", e), n.head.appendChild(a)), a = {
				type: "script",
				instance: a,
				count: 1,
				state: null
			}, r.set(i, a));
		}
	}
	function Mm(e, t) {
		xm.M(e, t);
		var n = wm;
		if (n && e) {
			var r = Lt(n).hoistableScripts, i = Rm(e), a = r.get(i);
			a || (a = n.querySelector(zm(i)), a || (e = E({
				src: e,
				async: !0,
				type: "module"
			}, t), (t = vm.get(i)) && Um(e, t), a = n.createElement("script"), Rt(a), np(a, "link", e), n.head.appendChild(a)), a = {
				type: "script",
				instance: a,
				count: 1,
				state: null
			}, r.set(i, a));
		}
	}
	function Nm(e, t, n, r) {
		var i = (i = we.current) ? bm(i) : null;
		if (!i) throw Error(s(446));
		switch (e) {
			case "meta":
			case "title": return null;
			case "style": return typeof n.precedence == "string" && typeof n.href == "string" ? (n = Pm(n.href), t = Lt(i).hoistableStyles, r = t.get(n), r || (r = {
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
					e = Pm(n.href);
					var a = Lt(i).hoistableStyles, o = a.get(e);
					if (o || (i = i.ownerDocument || i, o = {
						type: "stylesheet",
						instance: null,
						count: 0,
						state: {
							loading: 0,
							preload: null
						}
					}, a.set(e, o), (a = i.querySelector(Fm(e))) ? a._p || (o.instance = a, o.state.loading = 5) : (a = vm.get(e), a || (a = {
						rel: "preload",
						as: "style",
						href: n.href,
						crossOrigin: n.crossOrigin,
						integrity: n.integrity,
						media: n.media,
						hrefLang: n.hrefLang,
						referrerPolicy: n.referrerPolicy
					}, vm.set(e, a)), Lm(i, e, a, o.state))), t && r === null) throw Error(s(528, ""));
					return o;
				}
				if (t && r !== null) throw Error(s(529, ""));
				return null;
			case "script": return t = n.async, n = n.src, typeof n == "string" && t && typeof t != "function" && typeof t != "symbol" ? (n = Rm(n), t = Lt(i).hoistableScripts, r = t.get(n), r || (r = {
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
			default: throw Error(s(444, e));
		}
	}
	function Pm(e) {
		return "href=\"" + an(e) + "\"";
	}
	function Fm(e) {
		return "link[rel=\"stylesheet\"][" + e + "]";
	}
	function Im(e) {
		return E({}, e, {
			"data-precedence": e.precedence,
			precedence: null
		});
	}
	function Lm(e, t, n, r) {
		if (t = e.querySelector("link[rel=\"preload\"][as=\"style\"][" + t + "]")) {
			if (!0 !== t[Mt]) {
				r.loading = 1;
				return;
			}
		} else t = e.createElement("link"), t[Mt] = !0, t.onload = t.onerror = zt.bind(null, t), np(t, "link", n), Rt(t), e.head.appendChild(t);
		r.preload = t, t.addEventListener("load", function() {
			return r.loading |= 1;
		}), t.addEventListener("error", function() {
			return r.loading |= 2;
		});
	}
	function Rm(e) {
		return "[src=\"" + an(e) + "\"]";
	}
	function zm(e) {
		return "script[async]" + e;
	}
	function Bm(e, t, n) {
		if (t.count++, t.instance === null) switch (t.type) {
			case "style":
				var r = e.querySelector("style[data-href~=\"" + an(n.href) + "\"]");
				if (r) return t.instance = r, Rt(r), r;
				var i = E({}, n, {
					"data-href": n.href,
					"data-precedence": n.precedence,
					href: null,
					precedence: null
				});
				return r = (e.ownerDocument || e).createElement("style"), Rt(r), np(r, "style", i), Vm(r, n.precedence, e), t.instance = r;
			case "stylesheet":
				i = Pm(n.href);
				var a = e.querySelector(Fm(i));
				if (a) return t.state.loading |= 4, t.instance = a, Rt(a), a;
				r = Im(n), (i = vm.get(i)) && Hm(r, i), a = (e.ownerDocument || e).createElement("link"), Rt(a);
				var o = a;
				return o._p = new Promise(function(e, t) {
					o.onload = e, o.onerror = t;
				}), np(a, "link", r), t.state.loading |= 4, Vm(a, n.precedence, e), t.instance = a;
			case "script": return a = Rm(n.src), (i = e.querySelector(zm(a))) ? (t.instance = i, Rt(i), i) : (r = n, (i = vm.get(a)) && (r = E({}, n), Um(r, i)), e = e.ownerDocument || e, i = e.createElement("script"), Rt(i), np(i, "link", r), e.head.appendChild(i), t.instance = i);
			case "void": return null;
			default: throw Error(s(443, t.type));
		}
		else t.type === "stylesheet" && !(t.state.loading & 4) && (r = t.instance, t.state.loading |= 4, Vm(r, n.precedence, e));
		return t.instance;
	}
	function Vm(e, t, n) {
		for (var r = n.querySelectorAll("link[rel=\"stylesheet\"][data-precedence],style[data-precedence]"), i = r.length ? r[r.length - 1] : null, a = i, o = 0; o < r.length; o++) {
			var s = r[o];
			if (s.dataset.precedence === t) a = s;
			else if (a !== i) break;
		}
		a ? a.parentNode.insertBefore(e, a.nextSibling) : (t = n.nodeType === 9 ? n.head : n, t.insertBefore(e, t.firstChild));
	}
	function Hm(e, t) {
		e.crossOrigin ??= t.crossOrigin, e.referrerPolicy ??= t.referrerPolicy, e.title ??= t.title;
	}
	function Um(e, t) {
		e.crossOrigin ??= t.crossOrigin, e.referrerPolicy ??= t.referrerPolicy, e.integrity ??= t.integrity;
	}
	var Wm = null;
	function Gm(e, t, n) {
		if (Wm === null) {
			var r = /* @__PURE__ */ new Map(), i = Wm = /* @__PURE__ */ new Map();
			i.set(n, r);
		} else i = Wm, r = i.get(n), r || (r = /* @__PURE__ */ new Map(), i.set(n, r));
		if (r.has(e)) return r;
		for (r.set(e, null), n = n.getElementsByTagName(e), i = 0; i < n.length; i++) {
			var a = n[i];
			if (!(a[jt] || a[wt] || e === "link" && a.getAttribute("rel") === "stylesheet") && a.namespaceURI !== "http://www.w3.org/2000/svg") {
				var o = a.getAttribute(t) || "";
				o = e + o;
				var s = r.get(o);
				s ? s.push(a) : r.set(o, [a]);
			}
		}
		return r;
	}
	function Km(e, t, n) {
		e = e.ownerDocument || e, e.head.insertBefore(n, t === "title" ? e.querySelector("head > title") : null);
	}
	function qm(e, t, n) {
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
	function Jm(e, t) {
		return e === "img" && t.src != null && t.src !== "" && t.onLoad == null && t.loading !== "lazy";
	}
	function Ym(e) {
		return !(e.type === "stylesheet" && !(e.state.loading & 3));
	}
	function Xm(e) {
		return (e.width || 100) * (e.height || 100) * (typeof devicePixelRatio == "number" ? devicePixelRatio : 1) * .25;
	}
	function Zm(e, t) {
		typeof t.decode == "function" && (e.imgCount++, t.complete || (e.imgBytes += Xm(t), e.suspenseyImages.push(t)), e = rh.bind(e), t.decode().then(e, e));
	}
	function Qm(e, t, n, r) {
		if (n.type === "stylesheet" && (typeof r.media != "string" || !1 !== matchMedia(r.media).matches) && !(n.state.loading & 4)) {
			if (n.instance === null) {
				var i = Pm(r.href), a = t.querySelector(Fm(i));
				if (a) {
					t = a._p, typeof t == "object" && t && typeof t.then == "function" && (e.count++, e = nh.bind(e), t.then(e, e)), n.state.loading |= 4, n.instance = a, Rt(a);
					return;
				}
				a = t.ownerDocument || t, r = Im(r), (i = vm.get(i)) && Hm(r, i), a = a.createElement("link"), Rt(a);
				var o = a;
				o._p = new Promise(function(e, t) {
					o.onload = e, o.onerror = t;
				}), np(a, "link", r), n.instance = a;
			}
			e.stylesheets === null && (e.stylesheets = /* @__PURE__ */ new Map()), e.stylesheets.set(n, t), (t = n.state.preload) && !(n.state.loading & 3) && (e.count++, n = nh.bind(e), t.addEventListener("load", n), t.addEventListener("error", n));
		}
	}
	var $m = 0;
	function eh(e, t) {
		return e.stylesheets && e.count === 0 && ah(e, e.stylesheets), 0 < e.count || 0 < e.imgCount ? function(n) {
			var r = setTimeout(function() {
				if (e.stylesheets && ah(e, e.stylesheets), e.unsuspend) {
					var t = e.unsuspend;
					e.unsuspend = null, t();
				}
			}, 6e4 + t);
			0 < e.imgBytes && $m === 0 && ($m = 62500 * op());
			var i = setTimeout(function() {
				if (e.waitingForImages = !1, e.count === 0 && (e.stylesheets && ah(e, e.stylesheets), e.unsuspend)) {
					var t = e.unsuspend;
					e.unsuspend = null, t();
				}
			}, (e.imgBytes > $m ? 50 : 800) + t);
			return e.unsuspend = n, function() {
				e.unsuspend = null, clearTimeout(r), clearTimeout(i);
			};
		} : null;
	}
	function th(e) {
		if (e.count === 0 && (e.imgCount === 0 || !e.waitingForImages)) {
			if (e.stylesheets) ah(e, e.stylesheets);
			else if (e.unsuspend) {
				var t = e.unsuspend;
				e.unsuspend = null, t();
			}
		}
	}
	function nh() {
		this.count--, th(this);
	}
	function rh() {
		this.imgCount--, th(this);
	}
	var ih = null;
	function ah(e, t) {
		e.stylesheets = null, e.unsuspend !== null && (e.count++, ih = /* @__PURE__ */ new Map(), t.forEach(oh, e), ih = null, nh.call(e));
	}
	function oh(e, t) {
		if (!(t.state.loading & 4)) {
			var n = ih.get(e);
			if (n) var r = n.get(null);
			else {
				n = /* @__PURE__ */ new Map(), ih.set(e, n);
				for (var i = e.querySelectorAll("link[data-precedence],style[data-precedence]"), a = 0; a < i.length; a++) {
					var o = i[a];
					(o.nodeName === "LINK" || o.getAttribute("media") !== "not all") && (n.set(o.dataset.precedence, o), r = o);
				}
				r && n.set(null, r);
			}
			i = t.instance, o = i.getAttribute("data-precedence"), a = n.get(o) || r, a === r && n.set(null, i), n.set(o, i), this.count++, r = nh.bind(this), i.addEventListener("load", r), i.addEventListener("error", r), a ? a.parentNode.insertBefore(i, a.nextSibling) : (e = e.nodeType === 9 ? e.head : e, e.insertBefore(i, e.firstChild)), t.state.loading |= 4;
		}
	}
	var sh = {
		$$typeof: N,
		Provider: null,
		Consumer: null,
		_currentValue: _e,
		_currentValue2: _e,
		_threadCount: 0
	};
	function ch(e, t, n, r, i, a, o, s, c) {
		this.tag = 1, this.containerInfo = e, this.pingCache = this.current = this.pendingChildren = null, this.timeoutHandle = -1, this.callbackNode = this.next = this.pendingContext = this.context = this.cancelPendingCommit = null, this.callbackPriority = 0, this.expirationTimes = pt(-1), this.entangledLanes = this.shellSuspendCounter = this.errorRecoveryDisabledLanes = this.expiredLanes = this.warmLanes = this.pingedLanes = this.suspendedLanes = this.pendingLanes = 0, this.entanglements = pt(0), this.hiddenUpdates = pt(null), this.identifierPrefix = r, this.onUncaughtError = i, this.onCaughtError = a, this.onRecoverableError = o, this.pooledCache = null, this.pooledCacheLanes = 0, this.formState = c, this.transitionTypes = null, this.incompleteTransitions = /* @__PURE__ */ new Map();
	}
	function lh(e, t, n, r, i, a, o, s, c, l, u, d) {
		return e = new ch(e, t, n, o, c, l, u, d, s), t = 1, !0 === a && (t |= 24), a = Pi(3, null, null, t), e.current = a, a.stateNode = e, t = Na(), t.refCount++, e.pooledCache = t, t.refCount++, a.memoizedState = {
			element: r,
			isDehydrated: n,
			cache: t
		}, go(a), e;
	}
	function uh(e) {
		return e ? (e = Mi, e) : Mi;
	}
	function dh(e, t, n, r, i, a) {
		i = uh(i), r.context === null ? r.context = i : r.pendingContext = i, r = vo(t), r.payload = { element: n }, a = a === void 0 ? null : a, a !== null && (r.callback = a), n = yo(e, r, t), n !== null && (Pd(n, e, t), bo(n, e, t));
	}
	function fh(e, t) {
		if (e = e.memoizedState, e !== null && e.dehydrated !== null) {
			var n = e.retryLane;
			e.retryLane = n !== 0 && n < t ? n : t;
		}
	}
	function ph(e, t) {
		fh(e, t), (e = e.alternate) && fh(e, t);
	}
	function mh(e) {
		if (e.tag === 13 || e.tag === 31) {
			var t = ki(e, 67108864);
			t !== null && Pd(t, e, 67108864), ph(e, 67108864);
		}
	}
	function hh(e) {
		if (e.tag === 13 || e.tag === 31) {
			var t = jd();
			t = yt(t);
			var n = ki(e, t);
			n !== null && Pd(n, e, t), ph(e, t);
		}
	}
	var gh = !0;
	function _h(e, t, n, r) {
		var i = P.T;
		P.T = null;
		var a = F.p;
		try {
			F.p = 2, yh(e, t, n, r);
		} finally {
			F.p = a, P.T = i;
		}
	}
	function vh(e, t, n, r) {
		var i = P.T;
		P.T = null;
		var a = F.p;
		try {
			F.p = 8, yh(e, t, n, r);
		} finally {
			F.p = a, P.T = i;
		}
	}
	function yh(e, t, n, r) {
		if (gh) {
			var i = bh(r);
			if (i === null) Kf(e, t, r, xh, n), Mh(e, r);
			else if (Ph(i, e, t, n, r)) r.stopPropagation();
			else if (Mh(e, r), t & 4 && -1 < jh.indexOf(e)) {
				for (; i !== null;) {
					var a = Ft(i);
					if (a !== null) switch (a.tag) {
						case 3:
							if (a = a.stateNode, a.current.memoizedState.isDehydrated) {
								var o = st(a.pendingLanes);
								if (o !== 0) {
									var s = a;
									for (s.pendingLanes |= 2, s.entangledLanes |= 2; o;) {
										var c = 1 << 31 - et(o);
										s.entanglements[1] |= c, o &= ~c;
									}
									Ef(a), !(G & 6) && (_d = He() + 500, Df(0, !1));
								}
							}
							break;
						case 31:
						case 13: s = ki(a, 2), s !== null && Pd(s, a, 2), zd(), ph(a, 2);
					}
					if (a = bh(r), a === null && Kf(e, t, r, xh, n), a === i) break;
					i = a;
				}
				i !== null && r.stopPropagation();
			} else Kf(e, t, r, null, n);
		}
	}
	function bh(e) {
		return e = Sn(e), Sh(e);
	}
	var xh = null;
	function Sh(e) {
		if (xh = null, e = Pt(e), e !== null) {
			var t = l(e);
			if (t === null) e = null;
			else {
				var n = t.tag;
				if (n === 13) {
					if (e = u(t), e !== null) return e;
					e = null;
				} else if (n === 31) {
					if (e = d(t), e !== null) return e;
					e = null;
				} else if (n === 3) {
					if (t.stateNode.current.memoizedState.isDehydrated) return t.tag === 3 ? t.stateNode.containerInfo : null;
					e = null;
				} else t !== e && (e = null);
			}
		}
		return xh = e, null;
	}
	function Ch(e) {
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
			case "message": switch (Ue()) {
				case We: return 2;
				case Ge: return 8;
				case Ke:
				case qe: return 32;
				case Je: return 268435456;
				default: return 32;
			}
			default: return 32;
		}
	}
	var wh = !1, Th = null, Eh = null, Dh = null, Oh = /* @__PURE__ */ new Map(), kh = /* @__PURE__ */ new Map(), Ah = [], jh = "mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset".split(" ");
	function Mh(e, t) {
		switch (e) {
			case "focusin":
			case "focusout":
				Th = null;
				break;
			case "dragenter":
			case "dragleave":
				Eh = null;
				break;
			case "mouseover":
			case "mouseout":
				Dh = null;
				break;
			case "pointerover":
			case "pointerout":
				Oh.delete(t.pointerId);
				break;
			case "gotpointercapture":
			case "lostpointercapture": kh.delete(t.pointerId);
		}
	}
	function Nh(e, t, n, r, i, a) {
		return e === null || e.nativeEvent !== a ? (e = {
			blockedOn: t,
			domEventName: n,
			eventSystemFlags: r,
			nativeEvent: a,
			targetContainers: [i]
		}, t !== null && (t = Ft(t), t !== null && mh(t)), e) : (e.eventSystemFlags |= r, t = e.targetContainers, i !== null && t.indexOf(i) === -1 && t.push(i), e);
	}
	function Ph(e, t, n, r, i) {
		switch (t) {
			case "focusin": return Th = Nh(Th, e, t, n, r, i), !0;
			case "dragenter": return Eh = Nh(Eh, e, t, n, r, i), !0;
			case "mouseover": return Dh = Nh(Dh, e, t, n, r, i), !0;
			case "pointerover":
				var a = i.pointerId;
				return Oh.set(a, Nh(Oh.get(a) || null, e, t, n, r, i)), !0;
			case "gotpointercapture": return a = i.pointerId, kh.set(a, Nh(kh.get(a) || null, e, t, n, r, i)), !0;
		}
		return !1;
	}
	function Fh(e) {
		var t = Pt(e.target);
		if (t !== null) {
			var n = l(t);
			if (n !== null) {
				if (t = n.tag, t === 13) {
					if (t = u(n), t !== null) {
						e.blockedOn = t, St(e.priority, function() {
							hh(n);
						});
						return;
					}
				} else if (t === 31) {
					if (t = d(n), t !== null) {
						e.blockedOn = t, St(e.priority, function() {
							hh(n);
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
	function Ih(e) {
		if (e.blockedOn !== null) return !1;
		for (var t = e.targetContainers; 0 < t.length;) {
			var n = bh(e.nativeEvent);
			if (n === null) {
				n = e.nativeEvent;
				var r = new n.constructor(n.type, n);
				xn = r, n.target.dispatchEvent(r), xn = null;
			} else return t = Ft(n), t !== null && mh(t), e.blockedOn = n, !1;
			t.shift();
		}
		return !0;
	}
	function Lh(e, t, n) {
		Ih(e) && n.delete(t);
	}
	function Rh() {
		wh = !1, Th !== null && Ih(Th) && (Th = null), Eh !== null && Ih(Eh) && (Eh = null), Dh !== null && Ih(Dh) && (Dh = null), Oh.forEach(Lh), kh.forEach(Lh);
	}
	function zh(e, n) {
		e.blockedOn === n && (e.blockedOn = null, wh || (wh = !0, t.unstable_scheduleCallback(t.unstable_NormalPriority, Rh)));
	}
	var Bh = null;
	function Vh(e) {
		Bh !== e && (Bh = e, t.unstable_scheduleCallback(t.unstable_NormalPriority, function() {
			Bh === e && (Bh = null);
			for (var t = 0; t < e.length; t += 3) {
				var n = e[t], r = e[t + 1], i = e[t + 2];
				if (typeof r != "function") {
					if (Sh(r || n) === null) continue;
					break;
				}
				var a = Ft(n);
				a !== null && (e.splice(t, 3), t -= 3, nc(a, {
					pending: !0,
					data: i,
					method: n.method,
					action: r
				}, r, i));
			}
		}));
	}
	function Hh(e) {
		function t(t) {
			return zh(t, e);
		}
		Th !== null && zh(Th, e), Eh !== null && zh(Eh, e), Dh !== null && zh(Dh, e), Oh.forEach(t), kh.forEach(t);
		for (var n = 0; n < Ah.length; n++) {
			var r = Ah[n];
			r.blockedOn === e && (r.blockedOn = null);
		}
		for (; 0 < Ah.length && (n = Ah[0], n.blockedOn === null);) Fh(n), n.blockedOn === null && Ah.shift();
		if (n = (e.ownerDocument || e).$$reactFormReplay, n != null) for (r = 0; r < n.length; r += 3) {
			var i = n[r], a = n[r + 1], o = i[Tt] || null;
			if (typeof a == "function") o || Vh(n);
			else if (o) {
				var s = null;
				if (a && a.hasAttribute("formAction")) {
					if (i = a, o = a[Tt] || null) s = o.formAction;
					else if (Sh(i) !== null) continue;
				} else s = o.action;
				typeof s == "function" ? n[r + 1] = s : (n.splice(r, 3), r -= 3), Vh(n);
			}
		}
	}
	function Uh() {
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
	function Wh(e) {
		this._internalRoot = e;
	}
	Gh.prototype.render = Wh.prototype.render = function(e) {
		var t = this._internalRoot;
		if (t === null) throw Error(s(409));
		var n = t.current;
		dh(n, jd(), e, t, null, null);
	}, Gh.prototype.unmount = Wh.prototype.unmount = function() {
		var e = this._internalRoot;
		if (e !== null) {
			this._internalRoot = null;
			var t = e.containerInfo;
			dh(e.current, 2, null, e, null, null), zd(), t[Et] = null;
		}
	};
	function Gh(e) {
		this._internalRoot = e;
	}
	Gh.prototype.unstable_scheduleHydration = function(e) {
		if (e) {
			var t = xt();
			e = {
				blockedOn: null,
				target: e,
				priority: t
			};
			for (var n = 0; n < Ah.length && t !== 0 && t < Ah[n].priority; n++);
			Ah.splice(n, 0, e), n === 0 && Fh(e);
		}
	};
	var Kh = r.version;
	if (Kh !== "19.3.1") throw Error(s(527, Kh, "19.3.1"));
	F.findDOMNode = function(e) {
		var t = e._reactInternals;
		if (t === void 0) throw typeof e.render == "function" ? Error(s(188)) : (e = Object.keys(e).join(","), Error(s(268, e)));
		return e = p(t), e = e === null ? null : m(e), e = e === null ? null : e.stateNode, e;
	};
	var qh = {
		bundleType: 0,
		version: "19.3.1",
		rendererPackageName: "react-dom",
		currentDispatcherRef: P,
		reconcilerVersion: "19.3.1"
	};
	if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < "u") {
		var Jh = __REACT_DEVTOOLS_GLOBAL_HOOK__;
		if (!Jh.isDisabled && Jh.supportsFiber) try {
			Ze = Jh.inject(qh), Qe = Jh;
		} catch {}
	}
	e.createRoot = function(e, t) {
		if (!c(e)) throw Error(s(299));
		var n = !1, r = "", i = Tc, a = Ec, o = Dc;
		return t != null && (!0 === t.unstable_strictMode && (n = !0), t.identifierPrefix !== void 0 && (r = t.identifierPrefix), t.onUncaughtError !== void 0 && (i = t.onUncaughtError), t.onCaughtError !== void 0 && (a = t.onCaughtError), t.onRecoverableError !== void 0 && (o = t.onRecoverableError)), t = lh(e, 1, !1, null, null, n, r, null, i, a, o, Uh), e[Et] = t.current, Wf(e), new Wh(t);
	};
})), c = (/* @__PURE__ */ e(((e, t) => {
	function n() {
		if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < "u" && typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE == "function") try {
			__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(n);
		} catch (e) {
			console.error(e);
		}
	}
	n(), t.exports = s();
})))(), l = i(), u = {
	$comment: "Page text for Palimpsest. The current showcase reads screens and showcase; other entries are retained for the other page layout.",
	screens: {
		usage: {
			title: "Usage",
			description: "Tokens, cost and activity across indexed sources. Captured data keeps its recorded range. Some panels show examples."
		},
		quotas: {
			title: "Quotas",
			description: "Provider-reported quota windows, as each provider reports them (used or remaining), and the forensics behind the Anthropic weekly cap."
		},
		archive: {
			title: "Archive",
			description: "Browse, search and read every indexed conversation in one place. Type to search; clear the box to browse by most recent."
		},
		pipeline: {
			title: "Pipeline",
			description: "The indexer, its source adapters and the integrity of what it wrote. Click an adapter or an audit result for its detail and repair."
		},
		system: {
			title: "System",
			description: "Open alerts first, then the services that keep Palimpsest running and the database they write to."
		}
	},
	cards: {
		status_strip: { title: "System status" },
		usage_store: { title: "Usage store" },
		cost: {
			title: "Est. generation cost",
			note: "needs a price table"
		},
		cache: {
			title: "Cache savings",
			note: "needs a price table"
		},
		ledger: { title: "Daily ledger" },
		blocks: { title: "Block composition" },
		agents: { title: "Usage by agent" },
		tools: { title: "Agent activity, last hour" },
		providers: { title: "Provider quota buckets" },
		live: { title: "Claude live limits" },
		codexLive: { title: "Codex live limits" },
		capTrend: { title: "Claude weekly gauge by day" },
		capacity: { title: "Implied week capacity" },
		windows: { title: "Capture gaps" },
		count_conversations: { title: "Corpus coverage" },
		convs: { title: "Cortex sessions" },
		adapterTile: { title: "Source adapters" },
		collectors: { title: "Collectors" },
		audit: { title: "Sweeps" },
		commands: { title: "Engine commands" },
		failures: { title: "Ingest failures" },
		health: { title: "Health" },
		sys_services: { title: "Components" },
		alerts: { title: "Claude alerts" },
		tokenAlerts: { title: "Token-check alerts" },
		sys_node: { title: "Engine runs" }
	},
	fields: {
		engine_state: "engine",
		last_tick_at: "last tick",
		adapters_failing: "adapters failing",
		collectors_failing: "collectors failing",
		commands_pending: "commands pending",
		degraded: "degraded",
		store_state: "state",
		refreshed_age_seconds: "refreshed",
		usage_rows: "rows",
		token_days: "days",
		local_date: "date",
		source: "source",
		provider: "provider",
		exact_model: "model",
		project: "project",
		events: "events",
		tracked_tokens: "tracked",
		total_tokens: "total",
		blocks: "blocks",
		agent_label: "agent",
		sessions: "sessions",
		output_share_percent: "output %",
		window_minutes: "window",
		tool_calls: "tool calls",
		usage_events: "events",
		tokens_per_minute: "tokens/min",
		last_activity_local: "last",
		resets_at_local: "resets",
		captured_age_seconds: "captured",
		five_hour_used_percentage: "5-hour",
		five_hour_resets_at_local: "resets",
		seven_day_used_percentage: "7-day",
		seven_day_resets_at_local: "resets",
		sampled_age_seconds: "sampled",
		rate_limit_plan_type: "plan",
		rate_limit_primary_used_percent: "primary",
		rate_limit_primary_resets_at_local: "resets",
		rate_limit_secondary_used_percent: "secondary",
		rate_limit_secondary_resets_at_local: "resets",
		anthropic_week_percent_end: "gauge at day end",
		anthropic_week_percent_gain: "gain that day",
		implied_week_capacity_tokens: "implied_week_capacity_tokens",
		gap_started_local: "from",
		gap_ended_local: "to",
		gap_seconds: "length",
		files: "files",
		records: "records",
		first_local_date: "first",
		last_local_date: "last",
		last_model: "model",
		messages: "messages",
		compactions: "compactions",
		source_cost_usd: "cost (as the stream reported it)",
		last_failure_at: "last failure",
		since_capture_seconds: "captured",
		consecutive_failures: "failures",
		trigger: "trigger",
		sweep_state: "state",
		files_done: "files",
		rows_inserted: "rows",
		files_failed: "failed",
		duration_seconds: "took",
		command: "command",
		command_state: "state",
		requested_at: "requested",
		failed_at: "when",
		reason: "reason",
		engine_heartbeat_age_seconds: "heartbeat",
		adapters_processing: "adapters processing",
		commands_orphaned: "commands orphaned",
		migrations_applied: "migrations",
		latest_migration: "latest",
		last_activity_at: "last",
		alert_kind: "kind",
		severity: "severity",
		observed_at: "when",
		text_only_median_shift_tokens: "shift",
		observed_on: "on",
		run_id: "run",
		started_at: "started",
		engine_version: "version",
		sweeps: "sweeps"
	},
	card_fields: {
		count_conversations: { source: "lane" },
		convs: {
			first_local_date: "date",
			total_tokens: "tokens"
		},
		sys_node: { engine_state: "state" }
	},
	state: {
		loading: "loading",
		no_rows: "no rows",
		loading_title: "Loading",
		config_error_title: "Could not load the page config",
		empty_cell: "—"
	},
	count: "{returned} of {available}",
	count_title: "returned of available, as the route sent them",
	more: "First {shown} of {returned} shown · open for all",
	actions: {
		help_aria: "What this card shows and where it comes from",
		open: "open",
		close: "close"
	},
	mode: {
		mock: {
			label: "sample data",
			why: "Reading the v7 sample files in mockup/samples/. Set \"mode\": \"live\" in config/api.json to read the API."
		},
		live: {
			label: "live data",
			why: "Reading the v7 API."
		}
	},
	other_layout_screens: {
		usage: {
			title: "Usage",
			description: "Tokens and activity across every indexed source, as v7 serves them."
		},
		quotas: {
			title: "Quotas",
			description: "Provider quota buckets, live limits and Claude cap forensics."
		},
		archive: {
			title: "Archive",
			description: "What each corpus lane holds, and the indexed Cortex sessions."
		},
		pipeline: {
			title: "Pipeline",
			description: "Every source Palimpsest reads, its sweeps, commands and failures."
		},
		system: {
			title: "System",
			description: "Health, components, alerts and engine runs."
		}
	},
	showcase: {
		headings: {
			cost: "est. generation cost",
			tokens: "tracked tokens",
			events: "usage events",
			cache: "cache savings"
		},
		head_help: {
			cost: "Opens cost by model.",
			tokens: "Opens token usage.",
			events: "Opens block composition.",
			cache: "Opens cache savings."
		},
		deck: {
			usage: {
				title: "Panels",
				note: "each panel opens with its help, full chart and drill-downs"
			},
			quotas: {
				title: "Cap forensics",
				note: "Anthropic weekly cap evidence · CLI native report"
			},
			system: {
				title: "Database",
				note: "81.16 GB · 33,314 conversations"
			}
		},
		hero_meta: "tracked tokens, stacked by source",
		panels: {
			trend: "Token usage · {days} days",
			daily: "Daily breakdown",
			cost: "Cost by provider",
			models: "Top models by cost",
			flow: "Token flow",
			calendar: "Usage calendar",
			streams: "Model streams",
			blocks: "Block composition",
			tools: "Tool outcomes",
			hooks: "Hook activity",
			agents: "Agent dispatch",
			projects: "Projects",
			ledger: "Daily ledger",
			cache: "Cache savings",
			capTrend: "Cap trend",
			weeks: "Same-weekday comparison",
			capacity: "Implied capacity",
			windows: "Capture windows",
			cliUsage: "Claude /usage report",
			dbTables: "Table rows"
		},
		sections: {
			adapters: "Source adapters",
			audit: "Audit",
			alerts: "Alerts",
			services: "Services"
		},
		flow_records: "source-to-model records",
		stream_records: "model-day records",
		daily_records: "daily lane records",
		cost_unavailable: "daily costs not reported"
	},
	page_title: "Palimpsest | Divergent Cortex"
}, d = "not reported", f = "ui-monospace, 'SFMono-Regular', Menlo, Consolas, monospace", p = "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif", m = {
	s1: "#5EE7FF",
	s2: "#9B6BFF",
	s3: "#7FD9A8",
	s4: "#A8A5C4",
	steelBright: "#ADA9C4",
	steel: "#8A8AA8",
	slate: "#2A2A3A",
	edge: "#6E6B85",
	elevated: "#1F1F2B",
	bloom: "#C4A8FF",
	luminous: "#9B6BFF",
	glowRest: "rgba(155,107,255,0.25)",
	text: "#D6D6E6",
	ok: "#3DFFB0",
	warn: "#FFC93D",
	crit: "#FF4D6A",
	critBright: "#FF8FA3"
}, h = [
	m.s1,
	m.s2,
	m.s3,
	m.s4
];
function g(e) {
	return e == null || Number.isNaN(e) ? d : e >= 1e9 ? (e / 1e9).toFixed(2) + "B" : e >= 1e6 ? (e / 1e6).toFixed(1) + "M" : e >= 1e3 ? (e / 1e3).toFixed(1) + "k" : String(e);
}
function _(e) {
	return e == null || Number.isNaN(e) ? d : e.toLocaleString("en-US");
}
function v(e) {
	return e == null || Number.isNaN(e) ? d : "$" + e.toLocaleString("en-US", {
		minimumFractionDigits: 2,
		maximumFractionDigits: 2
	});
}
function y(e) {
	return e == null || Number.isNaN(e) ? d : e < 60 ? e + "s ago" : e < 3600 ? Math.floor(e / 60) + "m ago" : Math.floor(e / 3600) + "h ago";
}
function b(e) {
	return e == null || Number.isNaN(e) ? d : Number(e).toFixed(1) + "%";
}
function x(e) {
	let t = () => {
		let t = document.createElement("textarea");
		t.value = e, t.style.cssText = "position:fixed;opacity:0;", document.body.appendChild(t), t.select();
		try {
			document.execCommand("copy");
		} catch {}
		t.remove();
	};
	try {
		navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(e).catch(t) : t();
	} catch {
		t();
	}
}
// node_modules/react/cjs/react-jsx-runtime.production.js
var S = /* @__PURE__ */ e(((e) => {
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
})), C = (/* @__PURE__ */ e(((e, t) => {
	t.exports = S();
})))();
function w({ title: e, description: t }) {
	return /* @__PURE__ */ (0, C.jsxs)("header", {
		style: {
			display: "flex",
			flexDirection: "column",
			gap: "4px"
		},
		children: [/* @__PURE__ */ (0, C.jsx)("h1", {
			style: {
				margin: 0,
				fontFamily: "var(--cortex-font-display)",
				fontWeight: 400,
				fontSize: "2.25rem",
				lineHeight: 1.15,
				color: "var(--cortex-panel-ink)"
			},
			children: e
		}), /* @__PURE__ */ (0, C.jsx)("p", {
			style: {
				margin: 0,
				color: "var(--cortex-steel)",
				maxWidth: "70ch"
			},
			children: t
		})]
	});
}
// src/areas/ArchiveArea.tsx
var T = {
	anthropic: m.s1,
	claude: m.s1,
	openai: m.bloom,
	codex: m.bloom,
	"google-gemini-cli": m.s3,
	gemini: m.s3,
	grok: m.s4,
	antigravity: "#FFC93D"
};
function ee({ apiData: e, onOpenSource: t, onOpenModal: n }) {
	let [r, i] = (0, l.useState)(""), [a, o] = (0, l.useState)("all"), [s, c] = (0, l.useState)("all"), [f, h] = (0, l.useState)(null), [y, b] = (0, l.useState)("default"), [S, ee] = (0, l.useState)(""), E = (0, l.useRef)(null);
	(0, l.useEffect)(() => () => {
		E.current !== null && window.clearTimeout(E.current);
	}, []);
	let D = e["corpus-cortex-sessions"], O = (0, l.useMemo)(() => D && Array.isArray(D.rows) ? D.rows : [], [D]), k = r.trim().toLowerCase(), A = (0, l.useMemo)(() => O.filter((e) => {
		let t = (e.last_provider ?? "").toLowerCase(), n = a === "all" || t.includes(a), r = `${e.session_id ?? ""} ${e.cwd ?? ""} ${e.last_model ?? ""} ${e.last_provider ?? ""}`.toLowerCase(), i = !k || r.includes(k);
		return n && i;
	}), [
		O,
		a,
		k
	]), j = (0, l.useMemo)(() => {
		if (f) {
			let e = O.find((e) => e.session_id === f);
			if (e) return e;
		}
		return A[0] ?? O[0] ?? null;
	}, [
		O,
		A,
		f
	]), te = D?.returned == null ? d : `${_(D.returned)} of ${_(D.available ?? D.returned)}`, M = (e) => {
		ee(e), E.current !== null && window.clearTimeout(E.current), E.current = window.setTimeout(() => ee(""), 1600);
	}, N = [
		[
			"default",
			"default",
			j?.messages == null ? d : _(j.messages)
		],
		[
			"all",
			"all",
			j?.events == null ? d : _(j.events)
		],
		[
			"user",
			"user",
			j?.user_messages == null ? d : _(j.user_messages)
		],
		[
			"assistant",
			"assistant",
			j?.assistant_messages == null ? d : _(j.assistant_messages)
		],
		[
			"thinking",
			"thinking",
			d
		],
		[
			"tool use",
			"tool use",
			d
		],
		[
			"tool result",
			"tool result",
			j?.tool_results == null ? d : _(j.tool_results)
		],
		[
			"hook fire",
			"hook fire",
			d
		],
		[
			"hook context",
			"hook context",
			d
		],
		[
			"metadata",
			"metadata",
			d
		]
	], ne = () => {
		j && n({
			kind: "fields",
			sig: `prov:${j.session_id ?? "none"}`,
			title: "Provenance",
			units: "",
			range: j.session_id ?? "not reported",
			help: "Where this conversation came from and how Palimpsest indexed it.",
			harness: "row-detail-drill · detail",
			fields: [
				{
					label: "session_id",
					value: j.session_id ?? "not reported",
					color: m.text
				},
				{
					label: "last_provider",
					value: j.last_provider ?? "not reported",
					color: m.text
				},
				{
					label: "last_model",
					value: j.last_model ?? "not reported",
					color: m.text
				},
				{
					label: "cwd",
					value: j.cwd ?? "not reported",
					color: m.text
				},
				{
					label: "messages",
					value: _(j.messages),
					color: m.text
				},
				{
					label: "events",
					value: _(j.events),
					color: m.text
				},
				{
					label: "total_tokens",
					value: g(j.total_tokens),
					color: m.text
				},
				{
					label: "source_cost_usd",
					value: v(j.source_cost_usd),
					color: m.text
				},
				{
					label: "first_ts",
					value: j.first_ts ?? "not reported",
					color: m.text
				},
				{
					label: "last_ts",
					value: j.last_ts ?? "not reported",
					color: m.text
				},
				{
					label: "file_path",
					value: j.file_path ?? "not reported",
					color: m.steelBright
				}
			]
		});
	}, re = () => {
		j && (x([
			`# ${j.session_id ?? "not reported"}`,
			`${j.last_provider ?? "not reported"} · ${j.last_model ?? "not reported"} · ${j.cwd ?? "not reported"}`,
			`messages: ${_(j.messages)} · events: ${_(j.events)} · total_tokens: ${g(j.total_tokens)}`
		].join("\n")), M("all"));
	}, ie = j ? `${j.last_provider ?? "not reported"} · ${j.last_model ?? "not reported"} · ${j.messages == null ? d : _(j.messages) + " messages"} · ${j.first_local_date ?? "not reported"}` : d;
	return /* @__PURE__ */ (0, C.jsxs)("main", {
		style: {
			padding: "24px 28px 48px",
			display: "flex",
			flexDirection: "column",
			gap: "16px",
			maxWidth: "1560px",
			width: "100%"
		},
		children: [/* @__PURE__ */ (0, C.jsx)(w, {
			title: u.screens.archive.title,
			description: u.screens.archive.description
		}), /* @__PURE__ */ (0, C.jsxs)("div", {
			style: {
				display: "flex",
				gap: "16px",
				flexWrap: "wrap",
				alignItems: "flex-start"
			},
			children: [/* @__PURE__ */ (0, C.jsxs)("section", {
				"aria-label": "Conversations",
				style: {
					flex: "1 1 360px",
					maxWidth: "460px",
					minWidth: 0,
					display: "flex",
					flexDirection: "column",
					gap: "10px",
					padding: "14px",
					borderRadius: "3px",
					background: "linear-gradient(160deg, rgba(22,22,31,0.85), rgba(9,9,14,0.9))",
					boxShadow: "0 8px 20px rgba(6,6,12,0.5), inset 1px 1px 0 rgba(214,214,230,0.06)"
				},
				children: [
					/* @__PURE__ */ (0, C.jsxs)("div", {
						style: {
							display: "flex",
							alignItems: "center",
							gap: "8px",
							padding: "0 10px",
							borderRadius: "3px",
							background: "linear-gradient(155deg, #06060C, #0E0E16)",
							boxShadow: "inset 0 2px 8px rgba(6,6,12,0.9), 0 1px 0 rgba(214,214,230,0.1)"
						},
						children: [
							/* @__PURE__ */ (0, C.jsx)("span", {
								"aria-hidden": "true",
								style: { color: "#8A8AA8" },
								children: "⌕"
							}),
							/* @__PURE__ */ (0, C.jsx)("input", {
								value: r,
								onChange: (e) => i(e.target.value),
								placeholder: "Search every block",
								"aria-label": "Search",
								style: {
									flex: 1,
									minWidth: 0,
									padding: "9px 0",
									border: 0,
									background: "transparent",
									color: "#D6D6E6",
									fontFamily: "var(--cortex-font-mono)",
									fontSize: "0.875rem",
									outline: "none"
								}
							}),
							r.length > 0 && /* @__PURE__ */ (0, C.jsx)("button", {
								type: "button",
								className: "cortex-button",
								"data-slot": "button",
								"data-variant": "quiet",
								"data-size": "small",
								onClick: () => i(""),
								"aria-label": "Clear search",
								"data-icon-only": "",
								children: /* @__PURE__ */ (0, C.jsx)("span", {
									className: "cortex-button__face",
									children: "✕"
								})
							})
						]
					}),
					/* @__PURE__ */ (0, C.jsxs)("div", {
						style: {
							display: "flex",
							alignItems: "center",
							gap: "var(--cortex-space-xs)"
						},
						children: [/* @__PURE__ */ (0, C.jsx)("span", {
							className: "cortex-row__title",
							style: {
								flex: 1,
								fontSize: "0.8125rem"
							},
							children: "Conversations"
						}), /* @__PURE__ */ (0, C.jsx)("button", {
							type: "button",
							className: "cortex-button",
							"data-slot": "button",
							"data-variant": "quiet",
							"data-size": "small",
							onClick: () => t("convs"),
							"aria-label": "Where the conversation list comes from",
							children: /* @__PURE__ */ (0, C.jsx)("span", {
								className: "cortex-button__face",
								children: "?"
							})
						})]
					}),
					/* @__PURE__ */ (0, C.jsx)("div", {
						style: {
							display: "flex",
							gap: "4px",
							flexWrap: "wrap"
						},
						children: [
							"all",
							"claude",
							"codex",
							"gemini",
							"grok",
							"antigravity"
						].map((e) => /* @__PURE__ */ (0, C.jsx)("button", {
							type: "button",
							className: "cortex-button",
							"data-slot": "button",
							"data-variant": "quiet",
							"data-size": "small",
							"aria-pressed": a === e,
							onClick: () => o(e),
							children: /* @__PURE__ */ (0, C.jsx)("span", {
								className: "cortex-button__face",
								children: e
							})
						}, e))
					}),
					/* @__PURE__ */ (0, C.jsxs)("div", {
						style: {
							display: "flex",
							alignItems: "center",
							gap: "8px",
							flexWrap: "wrap",
							fontFamily: "var(--cortex-font-mono)",
							fontSize: "0.75rem",
							color: "#8A8AA8"
						},
						children: [
							/* @__PURE__ */ (0, C.jsx)("span", { children: "scope" }),
							/* @__PURE__ */ (0, C.jsx)("div", {
								role: "radiogroup",
								"aria-label": "Scope",
								"data-segmented": "true",
								className: "cortex-radio-group",
								children: [["all", "main + subagents"], ["top", "top-level only"]].map(([e, t]) => /* @__PURE__ */ (0, C.jsxs)("label", {
									className: "cortex-choice",
									children: [/* @__PURE__ */ (0, C.jsx)("button", {
										type: "button",
										role: "radio",
										className: "cortex-radio",
										"data-state": s === e ? "checked" : "unchecked",
										"aria-checked": s === e,
										onClick: () => c(e),
										children: /* @__PURE__ */ (0, C.jsx)("span", { className: "cortex-radio__indicator" })
									}), /* @__PURE__ */ (0, C.jsx)("span", { children: t })]
								}, e))
							}),
							/* @__PURE__ */ (0, C.jsx)("span", { style: { flex: 1 } }),
							/* @__PURE__ */ (0, C.jsx)("span", {
								style: { color: "#ADA9C4" },
								children: te
							})
						]
					}),
					/* @__PURE__ */ (0, C.jsxs)("div", {
						style: {
							display: "flex",
							flexDirection: "column",
							gap: "4px",
							maxHeight: "620px",
							overflowY: "auto"
						},
						children: [A.slice(0, 50).map((e, t) => {
							let n = e.session_id ?? `session-${t}`, r = j?.session_id === e.session_id, i = T[e.last_provider ?? ""] ?? m.steelBright;
							return /* @__PURE__ */ (0, C.jsxs)("button", {
								type: "button",
								className: "palimpsest-conv-row",
								onClick: () => {
									h(e.session_id ?? null), b("default");
								},
								"aria-current": r ? "true" : void 0,
								style: {
									display: "flex",
									flexDirection: "column",
									gap: "3px",
									padding: "9px 10px",
									border: 0,
									borderRadius: "2px",
									textAlign: "left",
									cursor: "pointer",
									color: "inherit",
									background: r ? "linear-gradient(160deg, #2A2A3A, #16161F)" : "transparent",
									boxShadow: r ? "inset 2px 0 0 #9B6BFF" : "none"
								},
								children: [/* @__PURE__ */ (0, C.jsx)("span", {
									style: {
										fontSize: "0.875rem",
										lineHeight: 1.4,
										color: "#D6D6E6",
										display: "-webkit-box",
										WebkitBoxOrient: "vertical",
										WebkitLineClamp: 2,
										overflow: "hidden"
									},
									children: e.session_id ?? "not reported"
								}), /* @__PURE__ */ (0, C.jsxs)("span", {
									style: {
										display: "flex",
										alignItems: "center",
										gap: "6px",
										flexWrap: "wrap",
										fontFamily: "var(--cortex-font-mono)",
										fontSize: "0.6875rem",
										color: "#8A8AA8"
									},
									children: [
										/* @__PURE__ */ (0, C.jsx)("span", {
											style: {
												padding: "0 7px",
												borderRadius: "999px",
												background: "#1B0F2E",
												color: i
											},
											children: e.last_provider ?? "not reported"
										}),
										/* @__PURE__ */ (0, C.jsx)("span", {
											style: {
												overflow: "hidden",
												textOverflow: "ellipsis",
												whiteSpace: "nowrap",
												maxWidth: "200px"
											},
											children: e.cwd ?? "not reported"
										}),
										/* @__PURE__ */ (0, C.jsx)("span", { style: { flex: 1 } }),
										/* @__PURE__ */ (0, C.jsx)("span", {
											style: { whiteSpace: "nowrap" },
											children: e.first_local_date ?? "not reported"
										})
									]
								})]
							}, n);
						}), A.length === 0 && /* @__PURE__ */ (0, C.jsx)("span", {
							style: {
								padding: "12px 10px",
								fontSize: "0.875rem",
								color: "#8A8AA8"
							},
							children: "No conversation matches. Clear a filter or the search."
						})]
					})
				]
			}), /* @__PURE__ */ (0, C.jsxs)("section", {
				"aria-label": "Reader",
				style: {
					flex: "3 1 520px",
					minWidth: 0,
					display: "flex",
					flexDirection: "column",
					gap: "12px",
					padding: "16px 18px",
					borderRadius: "3px",
					background: "linear-gradient(160deg, rgba(22,22,31,0.85), rgba(9,9,14,0.9))",
					boxShadow: "0 8px 20px rgba(6,6,12,0.5), inset 1px 1px 0 rgba(214,214,230,0.06)"
				},
				children: [
					/* @__PURE__ */ (0, C.jsxs)("div", {
						style: {
							display: "flex",
							alignItems: "flex-start",
							gap: "12px",
							flexWrap: "wrap"
						},
						children: [/* @__PURE__ */ (0, C.jsxs)("div", {
							style: {
								flex: "1 1 320px",
								minWidth: 0,
								display: "flex",
								flexDirection: "column",
								gap: "4px"
							},
							children: [/* @__PURE__ */ (0, C.jsx)("h2", {
								style: {
									margin: 0,
									fontSize: "1.125rem",
									fontWeight: 500,
									lineHeight: 1.4,
									color: "#ECE6FF"
								},
								children: j?.session_id ?? "not reported"
							}), /* @__PURE__ */ (0, C.jsx)("span", {
								style: {
									fontFamily: "var(--cortex-font-mono)",
									fontSize: "0.75rem",
									color: "#8A8AA8"
								},
								children: ie
							})]
						}), /* @__PURE__ */ (0, C.jsxs)("div", {
							style: {
								display: "flex",
								gap: "6px"
							},
							children: [
								/* @__PURE__ */ (0, C.jsx)("button", {
									type: "button",
									className: "cortex-button",
									"data-slot": "button",
									"data-variant": "quiet",
									"data-size": "small",
									onClick: re,
									children: /* @__PURE__ */ (0, C.jsx)("span", {
										className: "cortex-button__face",
										children: S === "all" ? "copied ✓" : "copy summary"
									})
								}),
								/* @__PURE__ */ (0, C.jsx)("button", {
									type: "button",
									className: "cortex-button",
									"data-slot": "button",
									"data-variant": "quiet",
									"data-size": "small",
									onClick: ne,
									children: /* @__PURE__ */ (0, C.jsx)("span", {
										className: "cortex-button__face",
										children: "provenance"
									})
								}),
								/* @__PURE__ */ (0, C.jsx)("button", {
									type: "button",
									className: "cortex-button",
									"data-slot": "button",
									"data-variant": "quiet",
									"data-size": "small",
									onClick: () => t("reader"),
									"aria-label": "Where the reader text comes from",
									children: /* @__PURE__ */ (0, C.jsx)("span", {
										className: "cortex-button__face",
										children: "?"
									})
								})
							]
						})]
					}),
					/* @__PURE__ */ (0, C.jsx)("div", {
						style: {
							display: "flex",
							gap: "4px",
							flexWrap: "wrap"
						},
						children: N.map(([e, t, n]) => /* @__PURE__ */ (0, C.jsxs)("button", {
							type: "button",
							className: "cortex-chip-bar__chip",
							"aria-pressed": y === e,
							onClick: () => b(e),
							children: [t, /* @__PURE__ */ (0, C.jsx)("span", {
								className: "cortex-chip-bar__counter",
								children: n
							})]
						}, e))
					}),
					/* @__PURE__ */ (0, C.jsxs)("div", {
						style: {
							display: "flex",
							flexDirection: "column",
							gap: "8px"
						},
						children: [/* @__PURE__ */ (0, C.jsxs)("article", {
							style: {
								display: "flex",
								flexDirection: "column",
								gap: "6px",
								padding: "10px 14px",
								borderRadius: "2px",
								background: "rgba(31,31,43,0.35)",
								boxShadow: `inset 2px 0 0 ${m.steel}`
							},
							children: [/* @__PURE__ */ (0, C.jsxs)("div", {
								style: {
									display: "flex",
									alignItems: "center",
									gap: "8px",
									flexWrap: "wrap",
									fontFamily: "var(--cortex-font-mono)",
									fontSize: "0.75rem"
								},
								children: [
									/* @__PURE__ */ (0, C.jsx)("span", {
										style: {
											textTransform: "uppercase",
											letterSpacing: "0.06em",
											color: m.steel
										},
										children: "blocks"
									}),
									/* @__PURE__ */ (0, C.jsx)("span", {
										style: {
											padding: "0 7px",
											borderRadius: "2px",
											background: "#1F1F2B",
											color: "#ADA9C4"
										},
										children: d
									}),
									/* @__PURE__ */ (0, C.jsx)("span", { style: { flex: 1 } }),
									/* @__PURE__ */ (0, C.jsx)("span", {
										style: { color: "#5C5C78" },
										children: j?.last_ts ?? "not reported"
									}),
									/* @__PURE__ */ (0, C.jsx)("button", {
										type: "button",
										className: "cortex-button",
										"data-slot": "button",
										"data-variant": "quiet",
										"data-size": "small",
										onClick: () => {
											x(d), M("b0");
										},
										children: /* @__PURE__ */ (0, C.jsx)("span", {
											className: "cortex-button__face",
											children: S === "b0" ? "copied ✓" : "copy"
										})
									})
								]
							}), /* @__PURE__ */ (0, C.jsxs)("div", {
								style: {
									fontFamily: p,
									fontSize: "0.9375rem",
									lineHeight: 1.6,
									color: "#ADA9C4",
									whiteSpace: "pre-wrap",
									overflowWrap: "anywhere"
								},
								children: [
									"Message block bodies: ",
									d,
									" (captured corpus-cortex-sessions carries session metadata and counts only)."
								]
							})]
						}), j && /* @__PURE__ */ (0, C.jsxs)("article", {
							style: {
								display: "flex",
								flexDirection: "column",
								gap: "6px",
								padding: "10px 14px",
								borderRadius: "2px",
								background: "rgba(94,231,255,0.05)",
								boxShadow: `inset 2px 0 0 ${m.s1}`
							},
							children: [/* @__PURE__ */ (0, C.jsxs)("div", {
								style: {
									display: "flex",
									alignItems: "center",
									gap: "8px",
									flexWrap: "wrap",
									fontFamily: "var(--cortex-font-mono)",
									fontSize: "0.75rem"
								},
								children: [
									/* @__PURE__ */ (0, C.jsx)("span", {
										style: {
											textTransform: "uppercase",
											letterSpacing: "0.06em",
											color: m.s1
										},
										children: "session metadata"
									}),
									/* @__PURE__ */ (0, C.jsx)("span", {
										style: {
											padding: "0 7px",
											borderRadius: "2px",
											background: "#1F1F2B",
											color: "#ADA9C4"
										},
										children: j.last_model ?? "not reported"
									}),
									/* @__PURE__ */ (0, C.jsx)("span", { style: { flex: 1 } }),
									/* @__PURE__ */ (0, C.jsx)("span", {
										style: { color: "#5C5C78" },
										children: j.first_ts ?? "not reported"
									})
								]
							}), /* @__PURE__ */ (0, C.jsx)("div", {
								style: {
									fontFamily: "ui-monospace, 'SFMono-Regular', Menlo, Consolas, monospace",
									fontSize: "0.8125rem",
									lineHeight: 1.6,
									color: "#D6D6E6",
									whiteSpace: "pre-wrap",
									overflowWrap: "anywhere"
								},
								children: `cwd: ${j.cwd ?? "not reported"}\nmessages: ${_(j.messages)} (user ${_(j.user_messages)}, assistant ${_(j.assistant_messages)}, tool_results ${_(j.tool_results)})\ntokens: ${g(j.total_tokens)} (input ${g(j.input_tokens)}, output ${g(j.output_tokens)}, cache_read ${g(j.cache_read_tokens)})\nsource_cost_usd: ${v(j.source_cost_usd)}`
							})]
						})]
					})
				]
			})]
		})]
	});
}
// src/areas/PipelineArea.tsx
var E = [
	{
		id: "attr",
		title: "Project attribution",
		color: m.ok,
		action: "Recompute all attribution"
	},
	{
		id: "titles",
		title: "Title quality",
		color: m.warn,
		action: "Recompute command titles"
	},
	{
		id: "subagent",
		title: "Subagent metadata",
		color: m.warn,
		action: "Backfill subagent names"
	},
	{
		id: "fresh",
		title: "Index freshness",
		color: m.steelBright,
		action: "Reindex older sessions"
	}
];
function D({ apiData: e, showHarness: t, onOpenSource: n, onOpenModal: r }) {
	let [i, a] = (0, l.useState)(!1), [o, s] = (0, l.useState)(""), c = e.health, f = e["usage-daily-state"]?.rows?.[0] ?? null, p = e["adapter-status"], m = (0, l.useMemo)(() => p && Array.isArray(p.rows) ? p.rows : [], [p]), h = e.sweeps, g = m[0], v = [
		{
			id: "count_conversations",
			label: "open generations",
			value: c?.open_generations == null ? d : _(c.open_generations),
			note: c?.database ?? "not reported"
		},
		{
			id: "count_message_blocks",
			label: "usage rows",
			value: f?.usage_rows == null ? d : _(f.usage_rows),
			note: f?.store_state ?? "not reported"
		},
		{
			id: "count_usage_events",
			label: "adapters",
			value: p?.available == null ? d : _(p.available),
			note: g?.engine_state ? `engine ${g.engine_state}` : d
		},
		{
			id: "count_usage_snapshots",
			label: "sweeps",
			value: h?.available == null ? d : _(h.available),
			note: "recorded sweeps"
		}
	], y = p && !p.error ? `${p.returned ?? "not reported"} adapters · engine ${g?.engine_state ?? "not reported"} · run ${g?.engine_run_id ?? "not reported"}` : "adapter data not reported", b = (0, l.useMemo)(() => [[
		"tail",
		"Tails",
		"files read as they grow"
	], [
		"documents",
		"Documents",
		"whole files, captured by content hash"
	]].map(([e, t, n]) => ({
		kind: e,
		label: t,
		note: n,
		items: m.filter((t) => t.kind === e)
	})), [m]), x = (e) => {
		r({
			kind: "fields",
			sig: `ad:${e.source}`,
			title: e.source,
			units: e.kind,
			range: e.roots && e.roots.length > 0 ? e.roots.join(" · ") : "read from captured documents",
			harness: "row-detail-drill",
			help: "From GET /api/adapter/status. A last error with no failures since the last success is history, not a current fault.",
			fields: [
				{
					label: "state",
					value: e.adapter_state ?? "not reported",
					color: "var(--cortex-text-primary)"
				},
				{
					label: "freshness",
					value: e.freshness ?? "not reported",
					color: "var(--cortex-text-primary)"
				},
				{
					label: "done",
					value: e.percent_done == null ? d : `${e.percent_done}%`,
					color: "var(--cortex-text-primary)"
				},
				{
					label: "files",
					value: `${e.files_done ?? "not reported"} of ${e.files_discovered ?? "not reported"}`,
					color: "var(--cortex-text-primary)"
				},
				{
					label: "indexed lines",
					value: e.indexed_lines == null ? d : _(e.indexed_lines),
					color: "var(--cortex-text-primary)"
				},
				{
					label: "changes, 24h",
					value: e.changes_24h == null ? d : String(e.changes_24h),
					color: "var(--cortex-text-primary)"
				},
				{
					label: "new keys",
					value: e.new_keys == null ? d : String(e.new_keys),
					color: "var(--cortex-text-primary)"
				},
				{
					label: "missing keys",
					value: e.missing_keys == null ? d : String(e.missing_keys),
					color: "var(--cortex-text-primary)"
				},
				{
					label: "failures since success",
					value: e.failures_since_success == null ? d : String(e.failures_since_success),
					color: "var(--cortex-text-primary)"
				},
				{
					label: "last error",
					value: e.last_error || "none",
					color: "var(--cortex-text-primary)"
				},
				{
					label: "last failure",
					value: e.last_failure_at || "none",
					color: "var(--cortex-text-primary)"
				},
				{
					label: "reading now",
					value: e.current_file_path || "nothing",
					color: "var(--cortex-text-primary)"
				}
			]
		});
	};
	return /* @__PURE__ */ (0, C.jsxs)("main", {
		style: {
			padding: "24px 28px 48px",
			display: "flex",
			flexDirection: "column",
			gap: "20px",
			maxWidth: "1560px",
			width: "100%"
		},
		children: [
			/* @__PURE__ */ (0, C.jsx)(w, {
				title: u.screens.pipeline.title,
				description: u.screens.pipeline.description
			}),
			/* @__PURE__ */ (0, C.jsxs)("section", {
				"aria-label": "Indexer daemon",
				style: {
					display: "flex",
					alignItems: "center",
					gap: "12px 20px",
					flexWrap: "wrap",
					padding: "14px 18px",
					borderRadius: "3px",
					background: "linear-gradient(160deg, rgba(22,22,31,0.85), rgba(9,9,14,0.9))",
					boxShadow: "0 8px 20px rgba(6,6,12,0.5), inset 1px 1px 0 rgba(214,214,230,0.06)"
				},
				children: [/* @__PURE__ */ (0, C.jsxs)("div", {
					style: {
						flex: "1 1 320px",
						display: "flex",
						flexDirection: "column",
						gap: "4px"
					},
					children: [
						/* @__PURE__ */ (0, C.jsxs)("span", {
							style: {
								display: "flex",
								alignItems: "baseline",
								gap: "10px"
							},
							children: [/* @__PURE__ */ (0, C.jsx)("span", {
								style: {
									fontFamily: "var(--cortex-font-display)",
									fontSize: "1.375rem",
									color: "#ECE6FF"
								},
								children: "Indexer daemon"
							}), /* @__PURE__ */ (0, C.jsxs)("span", {
								style: {
									fontFamily: "var(--cortex-font-mono)",
									fontSize: "0.8125rem",
									color: "#ADA9C4"
								},
								children: ["● ", c?.engine_state ?? "not reported"]
							})]
						}),
						/* @__PURE__ */ (0, C.jsxs)("span", {
							style: {
								fontFamily: "var(--cortex-font-mono)",
								fontSize: "0.75rem",
								color: "#8A8AA8"
							},
							children: [
								"run ",
								c?.engine_run_id ?? "not reported",
								" · updated ",
								c?.last_tick_at ?? "not reported",
								" · mode ",
								c?.engine_mode ?? "not reported",
								" · processing ",
								c?.adapters_processing ?? "not reported"
							]
						}),
						/* @__PURE__ */ (0, C.jsx)("span", { style: {
							height: "4px",
							marginTop: "4px",
							borderRadius: "999px",
							background: "#06060C",
							boxShadow: "inset 0 1px 2px rgba(6,6,12,0.9)"
						} })
					]
				}), /* @__PURE__ */ (0, C.jsxs)("div", {
					style: {
						display: "flex",
						alignItems: "center",
						gap: "8px",
						flexWrap: "wrap"
					},
					children: [
						i && /* @__PURE__ */ (0, C.jsx)("span", {
							style: {
								fontFamily: "var(--cortex-font-mono)",
								fontSize: "0.75rem",
								color: "#FF8FA3"
							},
							children: "Rebuilds every table from source. Click again to start."
						}),
						o && /* @__PURE__ */ (0, C.jsx)("span", {
							style: {
								fontFamily: "var(--cortex-font-mono)",
								fontSize: "0.75rem",
								color: "#3DFFB0"
							},
							children: o
						}),
						/* @__PURE__ */ (0, C.jsx)("button", {
							type: "button",
							className: "cortex-button",
							"data-slot": "button",
							"data-variant": "primary",
							"data-size": "small",
							onClick: () => {
								s("Index pass queued."), a(!1);
							},
							children: /* @__PURE__ */ (0, C.jsx)("span", {
								className: "cortex-button__face",
								children: "Trigger index pass"
							})
						}),
						/* @__PURE__ */ (0, C.jsx)("button", {
							type: "button",
							className: "cortex-button",
							"data-slot": "button",
							"data-variant": "consequential",
							"data-size": "small",
							onClick: () => {
								i ? (a(!1), s("Full rebuild queued.")) : (a(!0), s(""));
							},
							children: /* @__PURE__ */ (0, C.jsx)("span", {
								className: "cortex-button__face",
								children: i ? "Confirm full rebuild" : "Full rebuild"
							})
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, C.jsx)("div", {
				style: {
					display: "grid",
					gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
					gap: "12px"
				},
				children: v.map((e) => /* @__PURE__ */ (0, C.jsxs)("div", {
					style: {
						display: "flex",
						flexDirection: "column",
						gap: "2px",
						padding: "12px 16px",
						borderRadius: "3px",
						background: "linear-gradient(155deg, #06060C, #0E0E16)",
						boxShadow: "inset 0 2px 8px rgba(6,6,12,0.9), 0 1px 0 rgba(214,214,230,0.1)"
					},
					children: [
						/* @__PURE__ */ (0, C.jsxs)("span", {
							style: {
								display: "flex",
								alignItems: "center",
								gap: "var(--cortex-space-xs)"
							},
							children: [/* @__PURE__ */ (0, C.jsx)("span", {
								style: {
									flex: 1,
									fontFamily: "var(--cortex-font-mono)",
									fontSize: "0.75rem",
									color: "var(--cortex-steel-bright)"
								},
								children: e.label
							}), /* @__PURE__ */ (0, C.jsx)("button", {
								type: "button",
								className: "cortex-button",
								"data-slot": "button",
								"data-variant": "quiet",
								"data-size": "small",
								onClick: () => n(e.id),
								"aria-label": "Where this count comes from",
								children: /* @__PURE__ */ (0, C.jsx)("span", {
									className: "cortex-button__face",
									children: "?"
								})
							})]
						}),
						/* @__PURE__ */ (0, C.jsx)("span", {
							style: {
								fontFamily: "var(--cortex-font-mono)",
								fontSize: "1.5rem",
								lineHeight: 1.25,
								fontVariantNumeric: "tabular-nums",
								color: "var(--cortex-data-frost)"
							},
							children: e.value
						}),
						/* @__PURE__ */ (0, C.jsx)("span", {
							className: "cortex-badge cortex-tone--quiet",
							style: { alignSelf: "flex-start" },
							children: e.note
						})
					]
				}, e.id))
			}),
			/* @__PURE__ */ (0, C.jsxs)("div", {
				style: {
					display: "flex",
					alignItems: "baseline",
					gap: "10px",
					flexWrap: "wrap"
				},
				children: [
					/* @__PURE__ */ (0, C.jsx)("h2", {
						style: {
							margin: "4px 0 0",
							fontFamily: "var(--cortex-font-display)",
							fontWeight: 400,
							fontSize: "1.5rem",
							color: "var(--cortex-panel-ink)"
						},
						children: u.showcase.sections.adapters
					}),
					/* @__PURE__ */ (0, C.jsx)("span", {
						className: "cortex-row-bar__line",
						children: y
					}),
					/* @__PURE__ */ (0, C.jsx)("span", { style: { flex: 1 } }),
					/* @__PURE__ */ (0, C.jsx)("button", {
						type: "button",
						className: "cortex-button",
						"data-slot": "button",
						"data-variant": "quiet",
						"data-size": "small",
						onClick: () => n("adapters"),
						"aria-label": "What this section shows and where it comes from",
						children: /* @__PURE__ */ (0, C.jsx)("span", {
							className: "cortex-button__face",
							children: "?"
						})
					})
				]
			}),
			b.map((e) => /* @__PURE__ */ (0, C.jsxs)("section", {
				className: "cortex-row-list",
				"aria-label": e.label,
				children: [/* @__PURE__ */ (0, C.jsxs)("div", {
					style: {
						display: "flex",
						alignItems: "center",
						gap: "8px",
						flexWrap: "wrap"
					},
					children: [/* @__PURE__ */ (0, C.jsx)("span", {
						className: "cortex-row__title",
						children: e.label
					}), /* @__PURE__ */ (0, C.jsx)("span", {
						className: "cortex-row-bar__line",
						children: e.note
					})]
				}), /* @__PURE__ */ (0, C.jsx)("div", {
					className: "cortex-health-grid",
					children: e.items.map((e) => {
						let t = (e.failures_since_success ?? 0) > 0 ? "critical" : e.freshness === "current" ? "ok" : "warning", r = e.percent_done == null ? d : `${e.percent_done}%`, i = e.files_done != null && e.files_discovered != null ? `${_(e.files_done)} / ${_(e.files_discovered)} files` : d;
						return /* @__PURE__ */ (0, C.jsxs)("div", {
							className: "cortex-health",
							"data-tone": t,
							children: [
								/* @__PURE__ */ (0, C.jsxs)("span", {
									className: "cortex-health__top",
									children: [
										/* @__PURE__ */ (0, C.jsx)("span", {
											className: "cortex-health__light",
											"aria-hidden": "true"
										}),
										/* @__PURE__ */ (0, C.jsx)("span", {
											className: "cortex-health__label",
											children: e.source
										}),
										/* @__PURE__ */ (0, C.jsx)("span", { style: { flex: 1 } }),
										/* @__PURE__ */ (0, C.jsx)("button", {
											type: "button",
											className: "cortex-button",
											"data-slot": "button",
											"data-variant": "quiet",
											"data-size": "small",
											onClick: () => n("adapterTile", {
												field: "source",
												value: e.source
											}),
											"aria-label": "What this adapter tile shows",
											children: /* @__PURE__ */ (0, C.jsx)("span", {
												className: "cortex-button__face",
												children: "?"
											})
										})
									]
								}),
								/* @__PURE__ */ (0, C.jsx)("span", {
									className: "cortex-health__value",
									style: { fontSize: "1.125rem" },
									children: r
								}),
								/* @__PURE__ */ (0, C.jsx)("span", {
									className: "cortex-meter",
									role: "meter",
									"aria-label": `${e.source} sweep progress`,
									children: /* @__PURE__ */ (0, C.jsx)("span", {
										className: "cortex-meter__fill",
										style: { inlineSize: e.percent_done == null ? "0%" : `${e.percent_done}%` }
									})
								}),
								/* @__PURE__ */ (0, C.jsx)("span", {
									className: "cortex-health__note",
									children: i
								}),
								/* @__PURE__ */ (0, C.jsxs)("span", {
									style: {
										display: "flex",
										flexWrap: "wrap",
										gap: "4px"
									},
									children: [
										/* @__PURE__ */ (0, C.jsx)("span", {
											className: "cortex-tag",
											"data-tone": e.adapter_state === "processing" ? "violet" : "quiet",
											children: e.adapter_state ?? "not reported"
										}),
										/* @__PURE__ */ (0, C.jsx)("span", {
											className: "cortex-tag",
											"data-tone": "ok",
											children: e.freshness ?? "not reported"
										}),
										e.last_error && /* @__PURE__ */ (0, C.jsxs)("span", {
											className: "cortex-tag",
											"data-tone": "sodium",
											children: ["last error ", (e.last_failure_at ?? "").slice(5, 10) || "not reported"]
										}),
										/* @__PURE__ */ (0, C.jsx)("span", { style: { flex: 1 } }),
										/* @__PURE__ */ (0, C.jsx)("button", {
											type: "button",
											className: "cortex-button",
											"data-slot": "button",
											"data-variant": "quiet",
											"data-size": "small",
											onClick: () => x(e),
											title: `${e.source}: open details`,
											children: /* @__PURE__ */ (0, C.jsx)("span", {
												className: "cortex-button__face",
												children: "open"
											})
										})
									]
								})
							]
						}, e.source);
					})
				})]
			}, e.kind)),
			/* @__PURE__ */ (0, C.jsxs)("div", {
				style: {
					display: "flex",
					alignItems: "center",
					gap: "10px"
				},
				children: [
					/* @__PURE__ */ (0, C.jsx)("h2", {
						style: {
							margin: "4px 0 0",
							fontFamily: "var(--cortex-font-display)",
							fontWeight: 400,
							fontSize: "1.5rem",
							color: "#ECE6FF"
						},
						children: u.showcase.sections.audit
					}),
					/* @__PURE__ */ (0, C.jsx)("span", { style: { flex: 1 } }),
					/* @__PURE__ */ (0, C.jsx)("button", {
						type: "button",
						className: "cortex-button",
						"data-slot": "button",
						"data-variant": "quiet",
						"data-size": "small",
						onClick: () => n("audit"),
						"aria-label": "What this section shows and where it comes from",
						children: /* @__PURE__ */ (0, C.jsx)("span", {
							className: "cortex-button__face",
							children: "?"
						})
					})
				]
			}),
			/* @__PURE__ */ (0, C.jsx)("div", {
				style: {
					display: "grid",
					gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
					gap: "12px"
				},
				children: E.map((e) => /* @__PURE__ */ (0, C.jsxs)("div", {
					style: {
						display: "flex",
						flexDirection: "column",
						gap: "8px",
						padding: "12px 14px 14px 16px",
						borderRadius: "3px",
						background: "linear-gradient(160deg, rgba(22,22,31,0.85), rgba(9,9,14,0.9))",
						boxShadow: "0 8px 20px rgba(6,6,12,0.5), inset 1px 1px 0 rgba(214,214,230,0.06)"
					},
					children: [
						/* @__PURE__ */ (0, C.jsxs)("span", {
							style: {
								display: "flex",
								alignItems: "center",
								gap: "var(--cortex-space-xs)"
							},
							children: [
								/* @__PURE__ */ (0, C.jsx)("span", {
									style: {
										flex: 1,
										fontFamily: "var(--cortex-font-mono)",
										fontSize: "0.75rem",
										letterSpacing: "0.06em",
										textTransform: "uppercase",
										color: "#ADA9C4"
									},
									children: e.title
								}),
								/* @__PURE__ */ (0, C.jsx)("span", {
									className: "cortex-tag",
									"data-tone": "warning",
									children: "example"
								}),
								/* @__PURE__ */ (0, C.jsx)("button", {
									type: "button",
									className: "cortex-button",
									"data-slot": "button",
									"data-variant": "quiet",
									"data-size": "small",
									onClick: () => n(`audit_${e.id}`),
									"aria-label": "What this audit shows and how it is counted",
									children: /* @__PURE__ */ (0, C.jsx)("span", {
										className: "cortex-button__face",
										children: "?"
									})
								}),
								/* @__PURE__ */ (0, C.jsx)("button", {
									type: "button",
									className: "cortex-button",
									"data-slot": "button",
									"data-variant": "quiet",
									"data-size": "small",
									onClick: () => r({
										kind: "fields",
										sig: `au:${e.id}`,
										title: `${e.title} · issue queue`,
										units: "conversations",
										range: d,
										help: "No audit route exists in the captured post_api set.",
										harness: "+ ledger-table",
										fields: [{
											label: e.title,
											value: d,
											color: e.color
										}],
										action: {
											label: e.action,
											confirm: "Rewrites stored metadata for every row in this queue. Click again to run.",
											done: `${e.action} queued.`
										}
									}),
									children: /* @__PURE__ */ (0, C.jsx)("span", {
										className: "cortex-button__face",
										children: "open"
									})
								})
							]
						}),
						/* @__PURE__ */ (0, C.jsxs)("span", {
							style: {
								display: "flex",
								alignItems: "baseline",
								gap: "10px",
								flexWrap: "wrap"
							},
							children: [/* @__PURE__ */ (0, C.jsx)("span", {
								style: {
									fontFamily: "var(--cortex-font-mono)",
									fontSize: "1.75rem",
									lineHeight: 1.1,
									fontVariantNumeric: "tabular-nums",
									color: e.color
								},
								children: d
							}), /* @__PURE__ */ (0, C.jsx)("span", {
								style: {
									fontSize: "0.875rem",
									color: "#D6D6E6"
								},
								children: "audit view not captured"
							})]
						}),
						/* @__PURE__ */ (0, C.jsx)("span", { style: {
							display: "flex",
							height: "6px",
							borderRadius: "999px",
							overflow: "hidden",
							background: "#06060C"
						} }),
						/* @__PURE__ */ (0, C.jsx)("span", {
							style: {
								fontSize: "0.8125rem",
								lineHeight: 1.5,
								color: "#8A8AA8"
							},
							children: "No post_api audit route provides this breakdown yet."
						}),
						t && /* @__PURE__ */ (0, C.jsx)("span", {
							style: {
								fontFamily: "var(--cortex-font-mono)",
								fontSize: "0.6875rem",
								color: "#C4A8FF"
							},
							children: "+ share-bar"
						})
					]
				}, e.id))
			})
		]
	});
}
var O = {
	$comment: "One entry per data card on the Palimpsest page. The card and this dialog read the same returned row. Formulas, views and files were carried over from the Nov 18 sources.json and must be checked against the palimpsest-v7 view before checked_against is set. Fields: docs/CARD_INFO.md.",
	status_strip: {
		kind: "state",
		plain: "The engine is {engine_state}. Degraded: {degraded}. {commands_pending:count} commands are waiting.",
		source_line: "Read from the health record the engine writes on every tick.",
		request: {
			route: "health",
			params: {}
		},
		freshness: {
			field: "engine_heartbeat_age_seconds",
			format: "age"
		},
		state: {
			field: "engine_state",
			label: "engine"
		},
		measured: [{
			field: "engine_heartbeat_age_seconds",
			label: "heartbeat"
		}],
		fields: [
			{
				field: "last_tick_at",
				label: "last tick",
				format: "text"
			},
			{
				field: "adapters_failing",
				label: "adapters failing",
				format: "count"
			},
			{
				field: "collectors_failing",
				label: "collectors failing",
				format: "count"
			},
			{
				field: "commands_pending",
				label: "commands pending",
				format: "count"
			},
			{
				field: "degraded",
				label: "degraded"
			}
		],
		view: null,
		view_file: null,
		checked_against: null,
		caveats: ["The row does not send the threshold used to set engine_state. Palimpsest needs to add it."]
	},
	usage_store: {
		kind: "state",
		plain: "The usage store is {store_state}. It holds {usage_rows:count} usage rows across {token_days:count} days.",
		source_line: "Read from the usage store's own record of its last rebuild.",
		request: {
			route: "usage-daily-state",
			params: {}
		},
		freshness: {
			field: "refreshed_age_seconds",
			format: "age"
		},
		state: {
			field: "store_state",
			label: "state"
		},
		measured: [{
			field: "refreshed_age_seconds",
			label: "refreshed",
			format: "age"
		}],
		fields: [{
			field: "usage_rows",
			label: "rows",
			format: "count"
		}, {
			field: "token_days",
			label: "days",
			format: "count"
		}],
		view: "api.usage_daily_state",
		view_file: "views/usage/75_daily_stores.sql",
		checked_against: null,
		caveats: ["The row does not send the threshold used to set store_state. Palimpsest needs to add it."]
	},
	cost: {
		kind: "value",
		plain: "Not reported yet. No provider view prices usage.",
		source_line: "Needs a price table and a cost view in Palimpsest.",
		request: null,
		freshness: null,
		view: null,
		view_file: null,
		checked_against: null,
		needs: "cost_usd (estimated USD for priced rows); priced_models (models with a price in the range); unpriced_models (models left out because they have no price)",
		caveats: [
			"What v7 serves today: /api/claude/sessions and /api/claude/context-sessions (cost_total_usd per Claude Code session); /api/corpus/cortex-sessions (source_cost_usd per Cortex session). Open decision for the operator: Show per-session cost as served, or wait for v7's planned cost views (views/index.md).",
			"Per-session cost that v7 already serves: cost_total_usd in /api/claude/sessions and /api/claude/context-sessions (Claude Code's own figure), source_cost_usd in /api/corpus/cortex-sessions. A range total needs v7's planned cost views.",
			"v7 plans cost views next (model_pricing join, following v6 COST_CALCULATION.md; palimpsest-v7 views/index.md). Until then the mockup shows made-up prices from config/example-prices.json."
		]
	},
	cache: {
		kind: "value",
		plain: "Not reported yet. No provider view reports cache savings.",
		source_line: "Needs a price table and a savings view in Palimpsest.",
		request: null,
		freshness: null,
		view: null,
		view_file: null,
		checked_against: null,
		needs: "cache_savings_usd (USD saved by cache reads); cache_read_tokens (tokens served from cache)",
		caveats: [
			"What v7 serves today: /api/claude/sessions and /api/claude/context-sessions (cost_total_usd per Claude Code session); /api/corpus/cortex-sessions (source_cost_usd per Cortex session). Open decision for the operator: No savings figure is served.",
			"Per-session cost that v7 already serves: cost_total_usd in /api/claude/sessions and /api/claude/context-sessions (Claude Code's own figure), source_cost_usd in /api/corpus/cortex-sessions. A range total needs v7's planned cost views.",
			"v7 plans cost views next (model_pricing join, following v6 COST_CALCULATION.md; palimpsest-v7 views/index.md). Until then the mockup shows made-up prices from config/example-prices.json."
		]
	},
	ledger: {
		kind: "series",
		plain: "On {local_date}, {source} using {exact_model} recorded {tracked_tokens:count} tracked tokens in {events:count} events.",
		source_line: "One row per day, source, provider, model and project from the usage store.",
		request: {
			route: "usage-daily",
			params: {}
		},
		freshness: null,
		columns: [
			{
				field: "local_date",
				label: "date"
			},
			{
				field: "source",
				label: "source"
			},
			{
				field: "provider",
				label: "provider"
			},
			{
				field: "exact_model",
				label: "model"
			},
			{
				field: "project",
				label: "project"
			},
			{
				field: "events",
				label: "events",
				format: "count"
			},
			{
				field: "tracked_tokens",
				label: "tracked",
				format: "tokens"
			},
			{
				field: "total_tokens",
				label: "total",
				format: "tokens"
			}
		],
		view: "api.usage_daily",
		view_file: "views/usage/30_usage_events.sql",
		checked_against: null,
		needs: "local_date (day); tracked_tokens; events; cost_usd (null until a price table exists)",
		caveats: ["api.usage_daily (views/usage/30_usage_events.sql) is the cross-provider union of the Claude, Codex, Grok, Gemini (Antigravity is served as source gemini, provider google), Cowork and Cortex lanes. The sample captured at palimpsest-v7@2411365 holds rows only for claude_code and codex in Nov 5–18 (deepseek-flash rows are source claude_code, provider deepseek). Why the other lanes have no rows in that range is for v7 to establish.", "v7 plans cost views next (model_pricing join, following v6 COST_CALCULATION.md; palimpsest-v7 views/index.md). Until then the mockup shows made-up prices from config/example-prices.json."]
	},
	blocks: {
		kind: "series",
		plain: "{block_type}: {blocks:count} blocks, {block_share_percent:percent} of all blocks from {first_local_date} to {last_local_date}.",
		source_line: "Counted from every Claude message block in the range.",
		request: {
			route: "block-composition",
			params: {}
		},
		freshness: null,
		columns: [
			{ field: "block_type" },
			{
				field: "blocks",
				label: "blocks",
				format: "count"
			},
			{ field: "block_share_percent" },
			{
				field: "first_local_date",
				label: "first"
			},
			{
				field: "last_local_date",
				label: "last"
			}
		],
		formula: "One row per block type for the range: blocks, subagent_blocks, block_share_percent of every block in the range, text_characters, input_characters, unmeasured_blocks (no stored length: unknown, not zero), first_local_date, last_local_date. Counts and characters, never tokens. A line copied into another file is counted once by event_uuid. A reader that shows a period reads this and never adds daily rows together.",
		view: "api.claude_block_composition(from, to)",
		view_file: "views/usage/66_claude_block_composition.sql",
		checked_against: null,
		caveats: [
			"Claude Code only; Codex blocks are not split by type.",
			"Route is slow (17 s first call in the capture).",
			"Mockup card not yet wired to the sample."
		]
	},
	agents: {
		kind: "series",
		plain: "{agent_label} used {total_tokens:tokens} tokens on {local_date} across {sessions:count} sessions.",
		source_line: "One row per agent, source and day, from the session records.",
		request: {
			route: "agent-usage-daily",
			params: {}
		},
		freshness: null,
		columns: [
			{
				field: "local_date",
				label: "date"
			},
			{
				field: "agent_label",
				label: "agent"
			},
			{
				field: "source",
				label: "source"
			},
			{
				field: "sessions",
				label: "sessions",
				format: "count"
			},
			{
				field: "total_tokens",
				label: "total",
				format: "tokens"
			},
			{
				field: "output_share_percent",
				label: "output %",
				format: "percent"
			}
		],
		formula: "One row per agent, source (claude_code, codex) and local day, from the session rows of api.claude_session_daily and api.codex_session_daily. Each *_share_percent is that token kind's share of the row's own share_basis_tokens (input + output + cache read + cache write). The cache write share is NULL for codex; the reasoning share is part of the output share. Formulas in the file header.",
		view: "api.agent_usage_daily",
		view_file: "views/usage/65_agent_usage_daily.sql",
		checked_against: null,
		caveats: ["469 rows for 14 days; the route pages (limit/offset).", "Mockup card not yet wired to the sample."]
	},
	tools: {
		kind: "series",
		plain: "{agent_label} made {tool_calls:count} tool calls in the last {window_minutes} minutes.",
		source_line: "Counted from the transcripts over windows of 5, 30 and 60 minutes back from now.",
		request: {
			route: "agent-activity-windows",
			params: {}
		},
		freshness: null,
		columns: [
			{
				field: "agent_label",
				label: "agent"
			},
			{
				field: "window_minutes",
				label: "window",
				format: "minutes"
			},
			{
				field: "tool_calls",
				label: "tool calls",
				format: "count"
			},
			{
				field: "usage_events",
				label: "events",
				format: "count"
			},
			{
				field: "tokens_per_minute",
				label: "tokens/min",
				format: "tokens"
			},
			{
				field: "last_activity_local",
				label: "last"
			}
		],
		formula: "Per agent and window of 5, 30 and 60 minutes back from now: tool calls counted exactly from the transcripts, distinct tool names, tokens per minute of the window. Formulas in the file header.",
		view: "api.agent_activity_windows",
		view_file: "views/usage/67_agent_activity_windows.sql",
		checked_against: null
	},
	providers: {
		kind: "series",
		plain: "{provider}'s {bucket_name} is {used_percent:percent} used. It resets {resets_at_local}.",
		source_line: "Read from each provider's latest quota capture.",
		request: {
			route: "provider-usage-latest",
			params: {}
		},
		freshness: {
			field: "captured_age_seconds",
			format: "age"
		},
		columns: [
			{
				field: "provider",
				label: "provider"
			},
			{ field: "bucket_name" },
			{
				field: "used_percent",
				format: "percent"
			},
			{
				field: "resets_at_local",
				label: "resets"
			},
			{
				field: "captured_age_seconds",
				label: "captured",
				format: "age"
			}
		],
		formula: "used_percent and is_capped are derived in SQL (usage.quota_latest).",
		view: "api.provider_usage_latest_buckets, api.claude_usage_latest, api.provider_quota_limits",
		view_file: "views/usage/40_provider_usage_latest.sql",
		checked_against: null,
		caveats: ["Codex plan type disagrees between sources (API.md).", "Claude session row not reported since Oct 31."]
	},
	live: {
		kind: "value",
		plain: "Claude's seven-day limit is {seven_day_used_percentage:percent} used. It resets {seven_day_resets_at_local}.",
		source_line: "Reported by Claude Code in its newest live rate-limit sample.",
		request: {
			route: "claude-rate-limits-live",
			params: {}
		},
		freshness: {
			field: "sampled_age_seconds",
			format: "age"
		},
		result: {
			field: "seven_day_used_percentage",
			label: "7-day",
			format: "percent"
		},
		fields: [
			{
				field: "five_hour_used_percentage",
				label: "5-hour",
				format: "percent"
			},
			{
				field: "five_hour_resets_at_local",
				label: "resets"
			},
			{
				field: "seven_day_resets_at_local",
				label: "resets"
			},
			{
				field: "sampled_age_seconds",
				label: "sampled",
				format: "age"
			}
		],
		formula: "No calculation. The newest live rate-limit sample.",
		view: "api.claude_rate_limits_live",
		view_file: "views/telemetry/10_claude_context.sql",
		checked_against: null,
		caveats: ["Replaces the old \"current Anthropic window\" strip, whose dates and 92% were hard-coded.", "The \"Configure reset window\" button is removed (API.md: resets come from the provider)."]
	},
	codexLive: {
		kind: "value",
		plain: "Codex's main limit is {rate_limit_primary_used_percent:percent} used. It resets {rate_limit_primary_resets_at_local}.",
		source_line: "Reported by Codex in its newest live rate-limit sample.",
		request: {
			route: "codex-rate-limits-live",
			params: {}
		},
		freshness: {
			field: "sampled_age_seconds",
			format: "age"
		},
		result: {
			field: "rate_limit_primary_used_percent",
			label: "primary",
			format: "percent"
		},
		fields: [
			{
				field: "rate_limit_plan_type",
				label: "plan"
			},
			{
				field: "rate_limit_primary_resets_at_local",
				label: "resets"
			},
			{
				field: "rate_limit_secondary_used_percent",
				label: "secondary",
				format: "percent"
			},
			{
				field: "rate_limit_secondary_resets_at_local",
				label: "resets"
			},
			{
				field: "sampled_age_seconds",
				label: "sampled",
				format: "age"
			}
		],
		view: "api.codex_rate_limits_live",
		view_file: "views/telemetry/20_codex_context.sql",
		checked_against: null
	},
	capTrend: {
		kind: "series",
		plain: "On {local_date}, Claude's weekly gauge rose {anthropic_week_percent_gain} points to {anthropic_week_percent_end:percent}.",
		source_line: "One row per day from the quota captures and the usage store.",
		request: {
			route: "cap-forensics-daily",
			params: {}
		},
		freshness: null,
		columns: [
			{
				field: "local_date",
				label: "date"
			},
			{
				field: "anthropic_week_percent_end",
				label: "gauge at day end"
			},
			{
				field: "anthropic_week_percent_gain",
				label: "gain that day"
			}
		],
		formula: "Same-weekday comparison: observed gauge movement, tokens per cap point, modeled gauge, coverage_state, comparison_direction. Contract in docs/CAP_FORENSICS.md.",
		view: "api.claude_cap_forensics_daily(from, to)",
		view_file: "views/usage/70_cap_forensics.sql",
		checked_against: null,
		caveats: [
			"Overlapping weeks and the daily reset flag are wrong in v7 (API.md: CLI prints the same reset as 11:59pm and 12am).",
			"Gauge missing Oct 24–26; mid-week gauge drops not explained.",
			"Mockup card not yet wired."
		]
	},
	capacity: {
		kind: "series",
		plain: "In the week of {week_start_local_date}, about {implied_week_capacity_tokens:tokens} tokens would fill the weekly cap.",
		source_line: "Worked out per week from the tokens used and how far the weekly gauge moved.",
		request: {
			route: "cap-forensics-weekly",
			params: {}
		},
		freshness: null,
		columns: [{ field: "week_start_local_date" }, {
			field: "implied_week_capacity_tokens",
			label: "implied_week_capacity_tokens",
			format: "tokens"
		}],
		formula: "implied_week_capacity_tokens and outage days per week, as defined in the file and docs/CAP_FORENSICS.md (it divides by the week's peak gauge, 70_cap_forensics.sql:301).",
		view: "api.claude_cap_forensics_weekly(from, to)",
		view_file: "views/usage/70_cap_forensics.sql",
		checked_against: null,
		caveats: ["A week with collector outage days is marked in week_state; do not compare it."]
	},
	windows: {
		kind: "series",
		plain: "{provider} had no quota reading for {gap_seconds:duration}, from {gap_started_local} to {gap_ended_local}.",
		source_line: "Every stretch with no stored quota reading, from the capture times.",
		request: {
			route: "provider-quota-capture-gaps",
			params: {}
		},
		freshness: null,
		columns: [
			{
				field: "provider",
				label: "provider"
			},
			{
				field: "gap_started_local",
				label: "from"
			},
			{
				field: "gap_ended_local",
				label: "to"
			},
			{
				field: "gap_seconds",
				label: "length",
				format: "duration"
			}
		],
		formula: "Every stretch longer than 150 s with no stored quota reading, by the time each reading was taken.",
		view: "api.provider_quota_capture_gaps",
		view_file: "views/usage/40_provider_usage_latest.sql",
		checked_against: null,
		caveats: ["Gaps line up with engine restarts (API.md)."]
	},
	count_conversations: {
		kind: "series",
		plain: "{source} holds {records:count} records in {files:count} files, from {first_local_date} to {last_local_date}.",
		source_line: "One row per archive source, from the indexed files.",
		request: {
			route: "corpus-coverage",
			params: {}
		},
		freshness: null,
		columns: [
			{
				field: "source",
				label: "lane"
			},
			{
				field: "files",
				label: "files",
				format: "count"
			},
			{
				field: "records",
				label: "records",
				format: "count"
			},
			{
				field: "first_local_date",
				label: "first"
			},
			{
				field: "last_local_date",
				label: "last"
			}
		],
		formula: "Per corpus lane: files, records, date span and the inventory's own file count. No calculation.",
		view: "api.corpus_coverage",
		view_file: "views/corpus/10_corpus.sql",
		checked_against: null,
		caveats: ["Show per lane. There is no all-lane total; don't add the lanes. /api/claude/sessions available (6,776) is the Claude session count."]
	},
	convs: {
		kind: "series",
		plain: "This conversation started {first_local_date}, has {messages:count} messages and used {total_tokens:tokens} tokens.",
		source_line: "One row per Cortex conversation in the archive.",
		request: {
			route: "corpus-cortex-sessions",
			params: {}
		},
		freshness: null,
		columns: [
			{
				field: "first_local_date",
				label: "date"
			},
			{
				field: "last_model",
				label: "model"
			},
			{
				field: "messages",
				label: "messages",
				format: "count"
			},
			{
				field: "compactions",
				label: "compactions",
				format: "count"
			},
			{
				field: "total_tokens",
				label: "tokens",
				format: "tokens"
			},
			{
				field: "source_cost_usd",
				label: "cost (as the stream reported it)",
				format: "usd"
			}
		],
		formula: "No calculation. Other lanes: /api/corpus/claude-desktop-conversations, /api/corpus/chatgpt-conversations, /api/corpus/perplexity-conversations; Claude Code sessions: /api/claude/sessions.",
		view: "api.corpus_cortex_sessions",
		view_file: "views/corpus/10_corpus.sql",
		checked_against: null,
		caveats: ["corpus-cortex-sessions covers Cortex sessions only; claude-sessions is 6.5 MB with no paging and needs limit/offset.", "The eight corpus message routes are left out of the samples on purpose (chat text)."]
	},
	adapterTile: {
		kind: "series",
		plain: "The {source} adapter is {adapter_state} and {percent_done:percent} through its files. Its data is {freshness}.",
		source_line: "One row per adapter, from the engine's sweep records.",
		request: {
			route: "adapter-status",
			params: {}
		},
		freshness: null,
		columns: [
			{
				field: "source",
				label: "source"
			},
			{
				field: "percent_done",
				format: "percent"
			},
			{ field: "adapter_state" },
			{ field: "freshness" },
			{
				field: "last_failure_at",
				label: "last failure"
			}
		],
		formula: "One row per adapter. Formulas and thresholds in the file header.",
		view: "api.adapter_status",
		view_file: "views/ops/20_operations.sql",
		checked_against: null,
		caveats: ["The tile colour is still decided in the mockup page (failures_since_success > 0 → red, freshness ≠ current → amber). That rule belongs in the view as a tone or severity column; the page must only map it to a colour.", "claude_code reads 11.4% because it was mid-sweep (processing) when the sample was captured; that is real, not an error."]
	},
	collectors: {
		kind: "series",
		plain: "The {collector} collector is {collector_state}. Its last capture was {since_capture_seconds:age}.",
		source_line: "One row per collector, from its run records.",
		request: {
			route: "collector-status",
			params: {}
		},
		freshness: null,
		columns: [
			{ field: "collector" },
			{ field: "collector_state" },
			{ field: "freshness" },
			{
				field: "since_capture_seconds",
				label: "captured",
				format: "age"
			},
			{
				field: "consecutive_failures",
				label: "failures",
				format: "count"
			}
		],
		view: "api.collector_status",
		view_file: "views/ops/20_operations.sql",
		checked_against: null
	},
	audit: {
		kind: "series",
		plain: "A {trigger} sweep of {source} is {sweep_state}: {files_done:count} files read, {rows_inserted:count} rows added.",
		source_line: "One row per sweep, newest first.",
		request: {
			route: "sweeps",
			params: {}
		},
		freshness: null,
		columns: [
			{
				field: "source",
				label: "source"
			},
			{
				field: "trigger",
				label: "trigger"
			},
			{
				field: "sweep_state",
				label: "state"
			},
			{
				field: "files_done",
				label: "files",
				format: "count"
			},
			{
				field: "rows_inserted",
				label: "rows",
				format: "count"
			},
			{
				field: "files_failed",
				label: "failed",
				format: "count"
			},
			{
				field: "duration_seconds",
				label: "took",
				format: "duration"
			}
		],
		formula: "Also api.engine_commands, api.ingest_failures, api.source_file_changes and api.source_keys from the same file.",
		view: "api.sweeps",
		view_file: "views/ops/20_operations.sql",
		checked_against: null,
		caveats: ["Also reads engine-commands, ingest-failures, source-file-changes and source-keys; each tile's dialog will name its own route once wired.", "Mockup tiles still show placeholder counts."]
	},
	commands: {
		kind: "series",
		plain: "{command} for {source} is {command_state}. It was requested {requested_at}.",
		source_line: "One row per engine command, newest first.",
		request: {
			route: "engine-commands",
			params: {}
		},
		freshness: null,
		columns: [
			{
				field: "command",
				label: "command"
			},
			{
				field: "source",
				label: "source"
			},
			{
				field: "command_state",
				label: "state"
			},
			{
				field: "requested_at",
				label: "requested"
			},
			{
				field: "rows_inserted",
				label: "rows",
				format: "count"
			}
		],
		view: "api.engine_commands",
		view_file: "views/ops/20_operations.sql",
		checked_against: null
	},
	failures: {
		kind: "series",
		plain: "{source} failed at {failed_at}: {reason}",
		source_line: "One row per file the engine could not read, newest first.",
		request: {
			route: "ingest-failures",
			params: {}
		},
		freshness: null,
		columns: [
			{
				field: "source",
				label: "source"
			},
			{
				field: "failed_at",
				label: "when"
			},
			{
				field: "reason",
				label: "reason"
			}
		],
		view: "api.ingest_failures",
		view_file: "views/ops/20_operations.sql",
		checked_against: null
	},
	health: {
		kind: "state",
		plain: "The engine is {engine_state}. {adapters_failing:count} adapters and {collectors_failing:count} collectors are failing.",
		source_line: "Read from the health record the engine writes on every tick.",
		request: {
			route: "health",
			params: {}
		},
		freshness: {
			field: "engine_heartbeat_age_seconds",
			format: "age"
		},
		state: {
			field: "engine_state",
			label: "engine"
		},
		measured: [
			{
				field: "engine_heartbeat_age_seconds",
				label: "heartbeat",
				format: "age"
			},
			{
				field: "adapters_failing",
				label: "adapters failing",
				format: "count"
			},
			{
				field: "collectors_failing",
				label: "collectors failing",
				format: "count"
			}
		],
		fields: [
			{
				field: "degraded",
				label: "degraded"
			},
			{
				field: "adapters_processing",
				label: "adapters processing",
				format: "count"
			},
			{
				field: "commands_orphaned",
				label: "commands orphaned",
				format: "count"
			},
			{
				field: "migrations_applied",
				label: "migrations",
				format: "count"
			},
			{
				field: "latest_migration",
				label: "latest"
			}
		],
		formula: "Every operational state derived in SQL from ops.engine_runs, ops.sweeps, ops.collector_runs and ops.ingest_failures; thresholds in the file header.",
		view: "api.health",
		view_file: "views/ops/20_operations.sql",
		checked_against: null,
		caveats: ["The row does not send the threshold used to set engine_state. Palimpsest needs to add it."]
	},
	sys_services: {
		kind: "series",
		plain: "{component} is {state}. Its last activity was {last_activity_at}.",
		source_line: "One row per component: the API, the engine, each adapter and each collector.",
		request: {
			route: "component-health",
			params: {}
		},
		freshness: null,
		columns: [
			{ field: "component" },
			{ field: "state" },
			{ field: "kind" },
			{
				field: "last_activity_at",
				label: "last"
			}
		],
		formula: "No calculation. One row per component (api, engine, every adapter, every collector), each with its own state.",
		view: "api.component_health",
		view_file: "views/ops/20_operations.sql",
		checked_against: null,
		caveats: [
			"Show each component's state as a row or light. There is no \"N of M healthy\" count; don't compute one.",
			"The number on the card is a placeholder from the old screens until this card is wired.",
			"component-health sends rows only; the two counts must be added to the view."
		]
	},
	alerts: {
		kind: "series",
		plain: "{severity} alert: {alert_kind} in {project}, seen {observed_at}.",
		source_line: "Raised by Palimpsest from the Claude Code session records.",
		request: {
			route: "claude-alerts",
			params: {}
		},
		freshness: null,
		columns: [
			{
				field: "alert_kind",
				label: "kind"
			},
			{
				field: "severity",
				label: "severity"
			},
			{
				field: "project",
				label: "project"
			},
			{
				field: "observed_at",
				label: "when"
			}
		],
		formula: "Thresholds in the file header (context high 75 % and critical 90 %, compaction storm 3 in an hour, burn above the session's own p95). Token-check alerts come from api.claude_token_check_alerts (views/usage/80_token_checks.sql).",
		view: "api.claude_alerts",
		view_file: "views/usage/60_claude_monitoring.sql",
		checked_against: null,
		caveats: ["claude-alerts times out (EXPLAIN plan in scripts/palimpsest-explain/), so only token-check alerts have a sample.", "Field list for claude-alerts is from INDEX.md, not a sample."]
	},
	tokenAlerts: {
		kind: "series",
		plain: "{exact_model}: {alert_kind}, a shift of {text_only_median_shift_tokens:count} tokens, seen {observed_on}.",
		source_line: "Raised by Palimpsest when a model's token counts change.",
		request: {
			route: "claude-token-check-alerts",
			params: {}
		},
		freshness: null,
		columns: [
			{
				field: "exact_model",
				label: "model"
			},
			{
				field: "alert_kind",
				label: "kind"
			},
			{
				field: "text_only_median_shift_tokens",
				label: "shift",
				format: "tokens"
			},
			{
				field: "observed_on",
				label: "on"
			}
		],
		view: "api.claude_token_check_alerts",
		view_file: "views/usage/80_token_checks.sql",
		checked_against: null
	},
	sys_node: {
		kind: "series",
		plain: "Engine run {run_id} started {started_at}. It is {engine_state} after {sweeps:count} sweeps.",
		source_line: "One row per engine run, newest first.",
		request: {
			route: "engine-runs",
			params: {}
		},
		freshness: null,
		columns: [
			{
				field: "run_id",
				label: "run"
			},
			{
				field: "engine_state",
				label: "state"
			},
			{
				field: "started_at",
				label: "started"
			},
			{
				field: "engine_version",
				label: "version"
			},
			{
				field: "sweeps",
				label: "sweeps",
				format: "count"
			}
		],
		formula: "engine_state (running, stale, completed, failed, stopped) is set in the view. Thresholds in the file header.",
		view: "api.engine_runs",
		view_file: "views/ops/20_operations.sql",
		checked_against: null
	},
	$panel_descriptions: {
		trend: "Total tokens per day for each selected source, stacked. Days with no indexed activity are gaps, never drawn as zero. Click a day to see which models used those tokens.",
		daily: "Captured daily tracked tokens by provider and source. The sample covers the range shown; changing the filters does not refetch it.",
		cost: "Captured estimated daily cost by provider. Prices are not reported in this capture.",
		models: "Captured provider-reported cost by model. This capture does not report model prices, so costs are not reported.",
		flow: "Captured tracked tokens by source and model. The sample covers the range shown; changing the filters does not refetch it.",
		calendar: "Captured daily tokens for 13 weeks. The provider supplies each day's shade; days without a total are not reported.",
		streams: "Captured daily tracked tokens for the provider-ranked models. The sample covers the range shown; changing the filters does not refetch it.",
		blocks: "What conversations in range are made of: message-level block types, by count. Click a type to see which sources produced it.",
		tools: "Share of tool calls in range that succeeded, returned an error, or were blocked by a hook. Click an outcome for the tools behind it.",
		hooks: "Hook activity in range: total fires, context injections, blocks and hook errors, then fires by hook event.",
		agents: "Sub-agent dispatches in range, most frequent first. Click an agent for its success rate and runtime, with sample counts.",
		projects: "Tokens per project over the range. Click a project for its daily tokens.",
		ledger: "One row per day: tokens, turns, estimated cost and the day’s share of the range total. This replaces the old Anthropic token week table and covers every source.",
		cache: "Tokens served from prompt cache per day, and the cost they would have had at uncached prices.",
		capTrend: "Anthropic-reported usage for the 4-hour session and the 7-day week, as captured every 15 minutes. Gaps are missed captures.",
		weeks: "Each week from Sunday: Anthropic’s reported closing gauge against Palimpsest’s estimate from its own token evidence, with tokens per day underneath. Days that have not happened are empty, not zero.",
		capacity: "Implied weekly capacity in tokens (tokens used divided by reported week %) against the reported week %. Steps are where the implied capacity changed.",
		windows: "Each 15-minute capture window: the cap reading at start and end, CLI request counts and the corpus evidence inside it. Flagged windows had a cost spike or a cap jump.",
		cliUsage: "What Claude’s own /usage report says drove the last 7 days: share of requests by MCP server, skill, subagent and plugin.",
		dbTables: "Row counts per table in the Palimpsest database."
	},
	$showcase_cards: /* @__PURE__ */ JSON.parse("{\"range\":{\"title\":\"Date range\",\"status\":\"proposed\",\"route\":\"usage-summary\",\"sql_view\":null,\"shows\":\"The recorded range for the captured usage data.\",\"read\":\"The range controls change the example panels. The captured usage sample is not refetched for the selected range.\",\"fields\":[{\"name\":\"from\",\"meaning\":\"\"},{\"name\":\"to\",\"meaning\":\"\"}],\"formula\":\"The captured summary reports its recorded from and to dates. No range calculation is shown here.\",\"filters\":\"The selected range does not currently filter the captured usage requests.\",\"freshness\":\"refreshed_at and store_state from usage-daily-state (the usage store rebuilds every few minutes; store_state = current when the last rebuild finished).\",\"caveats\":[\"The displayed dates come from the example usage summary. Changing the range does not refetch captured data.\"],\"sql_file\":null,\"wired\":false},\"cost\":{\"title\":\"Est. generation cost\",\"status\":\"proposed\",\"route\":\"usage-summary\",\"sql_view\":null,\"fields\":[],\"formula\":\"No view exists for this card. v7 names the view, its columns and its formula (database-standards: documentation first; palimpsest-v7 views/index.md). This mockup does not specify them.\",\"freshness\":\"refreshed_at and store_state from usage-daily-state (the usage store rebuilds every few minutes; store_state = current when the last rebuild finished).\",\"shows\":\"What the selected usage would cost at list API prices, for models that have a price.\",\"read\":\"Sodium (amber) = money. \\\"not reported\\\" means the server has no price table, not that the cost is zero.\",\"filters\":\"Range, source and project from the filter bar, sent as from, to, source, project.\",\"caveats\":[\"What v7 serves today: /api/claude/sessions and /api/claude/context-sessions (cost_total_usd per Claude Code session); /api/corpus/cortex-sessions (source_cost_usd per Cortex session). Open decision for the operator: Show per-session cost as served, or wait for v7's planned cost views (views/index.md).\",\"Per-session cost that v7 already serves: cost_total_usd in /api/claude/sessions and /api/claude/context-sessions (Claude Code's own figure), source_cost_usd in /api/corpus/cortex-sessions. A range total needs v7's planned cost views.\",\"v7 plans cost views next (model_pricing join, following v6 COST_CALCULATION.md; palimpsest-v7 views/index.md). Until then the mockup shows made-up prices from config/example-prices.json.\"],\"sql_file\":null,\"reads_today\":\"api.usage_daily\",\"needs\":\"cost_usd (estimated USD for priced rows); priced_models (models with a price in the range); unpriced_models (models left out because they have no price)\"},\"tokens\":{\"title\":\"Tracked tokens\",\"status\":\"proposed\",\"route\":\"usage-summary\",\"sql_view\":null,\"fields\":[],\"formula\":\"No view exists for this card. v7 names the view, its columns and its formula (database-standards: documentation first; palimpsest-v7 views/index.md). This mockup does not specify them.\",\"freshness\":\"refreshed_at and store_state from usage-daily-state (the usage store rebuilds every few minutes; store_state = current when the last rebuild finished).\",\"open\":\"Comes from the proposed usage-summary route. The sample shown is built from usage-daily rows to show the shape.\",\"shows\":\"Input plus output tokens recorded by every indexed source in the range.\",\"read\":\"Frost = tokens. Cache reads and writes are excluded here because they dwarf real work (one Claude row: 176,510 tracked vs 134,377,250 total).\",\"filters\":\"Range, source and project from the filter bar, sent as from, to, source, project.\",\"caveats\":[\"What v7 serves today: api.usage_daily (/api/usage/daily): one row per date, source, provider, model and project with events, tracked_tokens and every token kind. Open decision for the operator: Show the rows as served (ledger), or drop the range total.\",\"api.usage_daily (views/usage/30_usage_events.sql) is the cross-provider union of the Claude, Codex, Grok, Gemini (Antigravity is served as source gemini, provider google), Cowork and Cortex lanes. The sample captured at palimpsest-v7@2411365 holds rows only for claude_code and codex in Nov 5–18 (deepseek-flash rows are source claude_code, provider deepseek). Why the other lanes have no rows in that range is for v7 to establish.\"],\"sql_file\":null,\"reads_today\":\"api.usage_daily\",\"needs\":\"tracked_tokens (input_tokens + output_tokens, summed); sources (distinct sources with rows in range); projects (distinct projects with rows in range)\"},\"events\":{\"title\":\"Usage events\",\"status\":\"proposed\",\"route\":\"usage-summary\",\"sql_view\":null,\"fields\":[],\"formula\":\"No view exists for this card. v7 names the view, its columns and its formula (database-standards: documentation first; palimpsest-v7 views/index.md). This mockup does not specify them.\",\"freshness\":\"refreshed_at and store_state from usage-daily-state (the usage store rebuilds every few minutes; store_state = current when the last rebuild finished).\",\"open\":\"Comes from the proposed usage-summary route. The sample shown is built from usage-daily rows to show the shape.\",\"shows\":\"How many token-usage entries the transcripts recorded in the range.\",\"read\":\"Violet = counts. One event is one assistant turn that reported a usage block.\",\"filters\":\"Range, source and project from the filter bar, sent as from, to, source, project.\",\"caveats\":[\"What v7 serves today: api.usage_daily (/api/usage/daily): one row per date, source, provider, model and project with events, tracked_tokens and every token kind. Open decision for the operator: Show the rows as served, or drop the range total.\",\"api.usage_daily (views/usage/30_usage_events.sql) is the cross-provider union of the Claude, Codex, Grok, Gemini (Antigravity is served as source gemini, provider google), Cowork and Cortex lanes. The sample captured at palimpsest-v7@2411365 holds rows only for claude_code and codex in Nov 5–18 (deepseek-flash rows are source claude_code, provider deepseek). Why the other lanes have no rows in that range is for v7 to establish.\"],\"sql_file\":null,\"reads_today\":\"api.usage_daily\",\"needs\":\"events (count of usage entries); events_without_total (entries whose usage block had no total (counted, tokens unknown))\"},\"cache\":{\"title\":\"Cache savings\",\"status\":\"proposed\",\"route\":\"usage-summary\",\"sql_view\":null,\"fields\":[],\"formula\":\"No view exists for this card. v7 names the view, its columns and its formula (database-standards: documentation first; palimpsest-v7 views/index.md). This mockup does not specify them.\",\"freshness\":\"refreshed_at and store_state from usage-daily-state (the usage store rebuilds every few minutes; store_state = current when the last rebuild finished).\",\"open\":\"Same price table as cost. Shows \\\"not reported\\\" until it exists.\",\"shows\":\"What cached reads saved compared with paying the normal input price for the same tokens.\",\"read\":\"Green = savings. \\\"not reported\\\" means no price table, not zero savings.\",\"filters\":\"Range, source and project from the filter bar, sent as from, to, source, project.\",\"caveats\":[\"What v7 serves today: /api/claude/sessions and /api/claude/context-sessions (cost_total_usd per Claude Code session); /api/corpus/cortex-sessions (source_cost_usd per Cortex session). Open decision for the operator: No savings figure is served.\",\"Per-session cost that v7 already serves: cost_total_usd in /api/claude/sessions and /api/claude/context-sessions (Claude Code's own figure), source_cost_usd in /api/corpus/cortex-sessions. A range total needs v7's planned cost views.\",\"v7 plans cost views next (model_pricing join, following v6 COST_CALCULATION.md; palimpsest-v7 views/index.md). Until then the mockup shows made-up prices from config/example-prices.json.\"],\"sql_file\":null,\"reads_today\":\"api.usage_daily\",\"needs\":\"cache_savings_usd (USD saved by cache reads); cache_read_tokens (tokens served from cache)\"},\"trend\":{\"title\":\"Token usage\",\"status\":\"proposed\",\"route\":\"usage-daily-by-source\",\"sql_view\":null,\"fields\":[],\"formula\":\"No view exists for this card. v7 names the view, its columns and its formula (database-standards: documentation first; palimpsest-v7 views/index.md). This mockup does not specify them.\",\"freshness\":\"refreshed_at and store_state from usage-daily-state (the usage store rebuilds every few minutes; store_state = current when the last rebuild finished).\",\"open\":\"Proposed route usage-daily?group_by=source. The sample shown is built from usage-daily rows to show the shape; grouping belongs in the view.\",\"shows\":\"Tracked tokens per day, one coloured band per source, stacked.\",\"read\":\"The top edge of the stack is the day's total. Turn a source off with its chip; the chart hides that row, it does not recalculate.\",\"filters\":\"Range, source and project from the filter bar, sent as from, to, source, project.\",\"caveats\":[\"What v7 serves today: api.usage_daily (/api/usage/daily): one row per date, source, provider, model and project with events, tracked_tokens and every token kind. Open decision for the operator: Chart the rows as served, or use /api/agent/usage-daily (per agent, source and day, with total_tokens and shares).\",\"api.usage_daily (views/usage/30_usage_events.sql) is the cross-provider union of the Claude, Codex, Grok, Gemini (Antigravity is served as source gemini, provider google), Cowork and Cortex lanes. The sample captured at palimpsest-v7@2411365 holds rows only for claude_code and codex in Nov 5–18 (deepseek-flash rows are source claude_code, provider deepseek). Why the other lanes have no rows in that range is for v7 to establish.\"],\"sql_file\":null,\"reads_today\":\"api.usage_daily\",\"needs\":\"usage_lane (provider · source, so DeepSeek inside Claude Code is its own band); local_date[] (shared date axis); tracked_tokens[] (tokens per day, null = no rows that day)\"},\"daily\":{\"title\":\"Daily breakdown\",\"status\":\"live\",\"wired\":true,\"route\":\"usage-daily-by-lane\",\"sql_view\":\"api.usage_daily_by_lane\",\"shows\":\"Captured daily tracked tokens by provider and source.\",\"read\":\"Each bar shows the returned token counts for the captured day and lanes.\",\"fields\":[{\"name\":\"local_date\",\"meaning\":\"Day for this example row.\"},{\"name\":\"usage_lane\",\"meaning\":\"Provider and source for this row.\"},{\"name\":\"tracked_tokens\",\"meaning\":\"Tracked tokens on that day.\"},{\"name\":\"lane_tracked_tokens\",\"meaning\":\"Tracked tokens for this lane over the range.\"},{\"name\":\"calendar_days\",\"meaning\":\"Calendar days in the range.\"},{\"name\":\"tracked_tokens_avg_per_day\",\"meaning\":\"Provider-reported average per day for this lane.\"}],\"formula\":\"The provider returns each day's tracked tokens and the lane average. The page does not calculate them.\",\"filters\":\"The captured response has a fixed range; the demo controls do not refetch it.\",\"freshness\":\"The sample is a captured response.\",\"caveats\":[\"Technical fields show one example row, not a total for the whole chart.\"],\"sql_file\":\"views/usage/85_usage_range.sql\"},\"models\":{\"title\":\"Top models by cost\",\"status\":\"live\",\"wired\":true,\"route\":\"usage-models\",\"sql_view\":\"api.usage_models\",\"shows\":\"Captured estimated costs by provider and model.\",\"read\":\"The provider supplies each model cost and its rank. A model with no price has no reported cost.\",\"fields\":[{\"name\":\"provider\",\"meaning\":\"Provider for this example row.\"},{\"name\":\"exact_model\",\"meaning\":\"Model for this example row.\"},{\"name\":\"tracked_tokens\",\"meaning\":\"Tracked tokens for the model.\"},{\"name\":\"cost_usd\",\"meaning\":\"Provider-reported estimated cost.\"},{\"name\":\"is_priced\",\"meaning\":\"Whether a price was available.\"},{\"name\":\"cost_rank\",\"meaning\":\"Provider-reported cost rank.\"}],\"formula\":\"The provider sums the daily priced costs for a model and rounds the result to four decimal places.\",\"filters\":\"The captured response has a fixed range; the demo controls do not refetch it.\",\"freshness\":\"The sample is a captured response.\",\"caveats\":[\"The captured model-price list is empty; the captured model costs are not reported. Technical fields show one example row.\"],\"sql_file\":\"views/usage/85_usage_range.sql\"},\"flow\":{\"title\":\"Token flow\",\"status\":\"live\",\"wired\":true,\"route\":\"usage-flow\",\"sql_view\":\"api.usage_flow\",\"shows\":\"Tracked tokens by source and model for the captured range.\",\"read\":\"Each link shows the provider-reported token count for one source and model. A missing model is not reported.\",\"fields\":[{\"name\":\"source\",\"meaning\":\"Source for this example row.\"},{\"name\":\"provider\",\"meaning\":\"Provider for this example row.\"},{\"name\":\"exact_model\",\"meaning\":\"Model for this example row.\"},{\"name\":\"tracked_tokens\",\"meaning\":\"Tracked tokens for this source and model.\"}],\"formula\":\"The provider returns tracked token totals for each source and model. The page does not sum them.\",\"filters\":\"The captured response has a fixed range; the demo controls do not refetch it.\",\"freshness\":\"The sample is a captured response.\",\"caveats\":[\"Technical fields show one example row, not a total for the whole chart.\"],\"sql_file\":\"views/usage/85_usage_range.sql\"},\"calendar\":{\"title\":\"Usage calendar\",\"status\":\"live\",\"wired\":true,\"route\":\"usage-calendar\",\"sql_view\":\"api.usage_calendar\",\"shows\":\"The 91-day captured usage calendar and its busiest day.\",\"read\":\"Each square is one day. Its shade is the intensity band returned by the provider.\",\"fields\":[{\"name\":\"local_date\",\"meaning\":\"Date of the busiest day.\"},{\"name\":\"tracked_tokens\",\"meaning\":\"Tracked tokens for that day.\"},{\"name\":\"intensity_band\",\"meaning\":\"Provider-reported display band.\"},{\"name\":\"busiest_day_tracked_tokens\",\"meaning\":\"Tracked tokens on the busiest day.\"}],\"formula\":\"The provider divides tracked tokens into five bands relative to the busiest day; missing days have band 0.\",\"filters\":\"This captured sample has a fixed range; the demo controls do not refetch it.\",\"freshness\":\"The sample is a captured response.\",\"caveats\":[\"Days without usage are not reported as token totals. The shade is the provider-reported band.\"],\"sql_file\":\"views/usage/85_usage_range.sql\"},\"streams\":{\"title\":\"Model streams\",\"status\":\"live\",\"wired\":true,\"route\":\"usage-model-streams\",\"sql_view\":\"api.usage_model_streams\",\"shows\":\"Captured daily tracked tokens for the provider-ranked models.\",\"read\":\"Each stream shows the tracked token count returned for a model on each day.\",\"fields\":[{\"name\":\"provider\",\"meaning\":\"Provider for this example row.\"},{\"name\":\"exact_model\",\"meaning\":\"Model for this example row.\"},{\"name\":\"local_date\",\"meaning\":\"Day for this example row.\"},{\"name\":\"tracked_tokens\",\"meaning\":\"Tracked tokens for that model and day.\"},{\"name\":\"model_rank\",\"meaning\":\"Provider-reported rank.\"}],\"formula\":\"The provider reports tracked token totals for each model and day. The page does not calculate these totals.\",\"filters\":\"The captured response has a fixed range; the demo controls do not refetch it.\",\"freshness\":\"The sample is a captured response.\",\"caveats\":[\"Technical fields show one example row, not a total for the whole chart.\"],\"sql_file\":\"views/usage/85_usage_range.sql\"},\"blocks\":{\"title\":\"Block composition\",\"status\":\"live\",\"wired\":false,\"route\":\"block-composition\",\"sql_view\":\"api.claude_block_composition(from, to)\",\"shows\":\"What Claude Code transcripts are made of: text, thinking, tool calls, tool results and so on.\",\"read\":\"Each petal is one block type; its share is block_share_percent from the server.\",\"fields\":[{\"name\":\"block_type\",\"meaning\":\"kind of content block\"},{\"name\":\"blocks\",\"meaning\":\"count in range\"}],\"formula\":\"One row per block type for the range: blocks, subagent_blocks, block_share_percent of every block in the range, text_characters, input_characters, unmeasured_blocks (no stored length: unknown, not zero), first_local_date, last_local_date. Counts and characters, never tokens. A line copied into another file is counted once by event_uuid. A reader that shows a period reads this and never adds daily rows together.\",\"filters\":\"Range only (Claude Code only).\",\"freshness\":\"first_local_date and last_local_date on each row.\",\"caveats\":[\"Claude Code only; Codex blocks are not split by type.\",\"Route is slow (17 s first call in the capture).\",\"Mockup card not yet wired to the sample.\"],\"sql_file\":\"views/usage/66_claude_block_composition.sql\"},\"tools\":{\"title\":\"Agent activity, last hour\",\"status\":\"live\",\"wired\":false,\"route\":\"agent-activity-windows\",\"sql_view\":\"api.agent_activity_windows\",\"shows\":\"Share of tool calls that succeeded, failed or were never answered.\",\"read\":\"Green ring = succeeded; red = failed; grey = unanswered.\",\"fields\":[{\"name\":\"agent_label\",\"meaning\":\"\"},{\"name\":\"window_minutes\",\"meaning\":\"\"},{\"name\":\"tool_calls\",\"meaning\":\"\"},{\"name\":\"usage_events\",\"meaning\":\"\"},{\"name\":\"tokens_per_minute\",\"meaning\":\"\"},{\"name\":\"last_activity_local\",\"meaning\":\"\"}],\"formula\":\"Per agent and window of 5, 30 and 60 minutes back from now: tool calls counted exactly from the transcripts, distinct tool names, tokens per minute of the window. Formulas in the file header.\",\"filters\":\"As requested in config/api.json for agent-activity-windows.\",\"freshness\":\"refreshed_at and store_state from usage-daily-state (the usage store rebuilds every few minutes; store_state = current when the last rebuild finished).\",\"caveats\":[],\"sql_file\":\"views/usage/67_agent_activity_windows.sql\"},\"hooks\":{\"title\":\"Hook activity\",\"status\":\"proposed\",\"wired\":false,\"route\":\"hook-activity\",\"sql_view\":null,\"shows\":\"How often hooks ran, added context, blocked an action or errored.\",\"read\":\"Amber edge = blocked (a hook stopped something); red edge = errors.\",\"fields\":[],\"formula\":\"No view exists for this card. v7 names the view, its columns and its formula (database-standards: documentation first; palimpsest-v7 views/index.md). This mockup does not specify them.\",\"filters\":\"Range, source and project from the filter bar, sent as from, to, source, project.\",\"freshness\":\"refreshed_at and store_state from usage-daily-state (the usage store rebuilds every few minutes; store_state = current when the last rebuild finished).\",\"caveats\":[\"What v7 serves today: nothing in v7 serves hook activity. Open decision for the operator: Drop the card, or ask the v7 owner.\"],\"sql_file\":null,\"reads_today\":null,\"needs\":\"fires (hook runs); context (runs that added context); blocked (runs that blocked the tool call); errors (runs that failed)\"},\"agents\":{\"title\":\"Usage by agent\",\"status\":\"live\",\"wired\":false,\"route\":\"agent-usage-daily\",\"sql_view\":\"api.agent_usage_daily\",\"shows\":\"Which agents used the most tokens in the range.\",\"read\":\"Longest bar = heaviest agent. Shares come from the server.\",\"fields\":[{\"name\":\"local_date\",\"meaning\":\"\"},{\"name\":\"agent_label\",\"meaning\":\"agent name\"},{\"name\":\"source\",\"meaning\":\"\"},{\"name\":\"sessions\",\"meaning\":\"sessions\"},{\"name\":\"total_tokens\",\"meaning\":\"all tokens incl. cache\"},{\"name\":\"output_share_percent\",\"meaning\":\"share of output tokens\"}],\"formula\":\"One row per agent, source (claude_code, codex) and local day, from the session rows of api.claude_session_daily and api.codex_session_daily. Each *_share_percent is that token kind's share of the row's own share_basis_tokens (input + output + cache read + cache write). The cache write share is NULL for codex; the reasoning share is part of the output share. Formulas in the file header.\",\"filters\":\"As requested in config/api.json for agent-usage-daily.\",\"freshness\":\"refreshed_at and store_state from usage-daily-state (the usage store rebuilds every few minutes; store_state = current when the last rebuild finished).\",\"caveats\":[\"469 rows for 14 days; the route pages (limit/offset).\",\"Mockup card not yet wired to the sample.\"],\"sql_file\":\"views/usage/65_agent_usage_daily.sql\"},\"projects\":{\"title\":\"Projects\",\"status\":\"proposed\",\"wired\":false,\"route\":\"usage-by-project\",\"sql_view\":null,\"shows\":\"Tracked tokens per project in the range, ranked.\",\"read\":\"Longest bar = busiest project.\",\"fields\":[],\"formula\":\"No view exists for this card. v7 names the view, its columns and its formula (database-standards: documentation first; palimpsest-v7 views/index.md). This mockup does not specify them.\",\"filters\":\"Range, source and project from the filter bar, sent as from, to, source, project.\",\"freshness\":\"refreshed_at and store_state from usage-daily-state (the usage store rebuilds every few minutes; store_state = current when the last rebuild finished).\",\"caveats\":[\"What v7 serves today: api.usage_daily (/api/usage/daily): one row per date, source, provider, model and project with events, tracked_tokens and every token kind; /api/claude/session-daily and /api/codex/session-daily (per session per day with project). Open decision for the operator: Show sessions per project as served, or drop the ranking.\",\"api.usage_daily (views/usage/30_usage_events.sql) is the cross-provider union of the Claude, Codex, Grok, Gemini (Antigravity is served as source gemini, provider google), Cowork and Cortex lanes. The sample captured at palimpsest-v7@2411365 holds rows only for claude_code and codex in Nov 5–18 (deepseek-flash rows are source claude_code, provider deepseek). Why the other lanes have no rows in that range is for v7 to establish.\"],\"sql_file\":null,\"reads_today\":\"api.usage_daily\",\"needs\":\"project (project path); tracked_tokens (tokens); project_rank (rank)\"},\"ledger\":{\"title\":\"Daily ledger\",\"status\":\"live\",\"wired\":false,\"route\":\"usage-daily\",\"sql_view\":\"api.usage_daily\",\"shows\":\"One line per day: tracked tokens, events and cost.\",\"read\":\"Newest day first (the view's ORDER BY local_date DESC).\",\"fields\":[{\"name\":\"local_date\",\"meaning\":\"\"},{\"name\":\"source\",\"meaning\":\"\"},{\"name\":\"provider\",\"meaning\":\"\"},{\"name\":\"exact_model\",\"meaning\":\"\"},{\"name\":\"project\",\"meaning\":\"\"},{\"name\":\"events\",\"meaning\":\"\"},{\"name\":\"tracked_tokens\",\"meaning\":\"\"},{\"name\":\"total_tokens\",\"meaning\":\"\"}],\"formula\":\"No calculation in the page. Any computed column is defined in views/usage/30_usage_events.sql (see its header).\",\"filters\":\"As requested in config/api.json for usage-daily.\",\"freshness\":\"refreshed_at and store_state from usage-daily-state (the usage store rebuilds every few minutes; store_state = current when the last rebuild finished).\",\"caveats\":[\"api.usage_daily (views/usage/30_usage_events.sql) is the cross-provider union of the Claude, Codex, Grok, Gemini (Antigravity is served as source gemini, provider google), Cowork and Cortex lanes. The sample captured at palimpsest-v7@2411365 holds rows only for claude_code and codex in Nov 5–18 (deepseek-flash rows are source claude_code, provider deepseek). Why the other lanes have no rows in that range is for v7 to establish.\",\"v7 plans cost views next (model_pricing join, following v6 COST_CALCULATION.md; palimpsest-v7 views/index.md). Until then the mockup shows made-up prices from config/example-prices.json.\"],\"sql_file\":\"views/usage/30_usage_events.sql\",\"reads_today\":\"api.usage_daily\",\"needs\":\"local_date (day); tracked_tokens; events; cost_usd (null until a price table exists)\"},\"capTrend\":{\"title\":\"Claude weekly gauge by day\",\"status\":\"live\",\"wired\":false,\"route\":\"cap-forensics-daily\",\"sql_view\":\"api.claude_cap_forensics_daily(from, to)\",\"shows\":\"Claude's weekly cap meter at the end of each day, against Palimpsest's own token count for that day.\",\"read\":\"Line = Anthropic's week percent; a gap = a day with no capture.\",\"fields\":[{\"name\":\"local_date\",\"meaning\":\"day\"},{\"name\":\"anthropic_week_percent_end\",\"meaning\":\"cap meter at last capture\"},{\"name\":\"anthropic_week_percent_gain\",\"meaning\":\"end − start that day\"}],\"formula\":\"Same-weekday comparison: observed gauge movement, tokens per cap point, modeled gauge, coverage_state, comparison_direction. Contract in docs/CAP_FORENSICS.md.\",\"filters\":\"30 days, Claude only.\",\"freshness\":\"last_captured_at on each row.\",\"caveats\":[\"Overlapping weeks and the daily reset flag are wrong in v7 (API.md: CLI prints the same reset as 11:59pm and 12am).\",\"Gauge missing Oct 24–26; mid-week gauge drops not explained.\",\"Mockup card not yet wired.\"],\"sql_file\":\"views/usage/70_cap_forensics.sql\"},\"weeks\":{\"title\":\"Same-weekday comparison\",\"status\":\"live\",\"wired\":false,\"route\":\"cap-forensics-daily\",\"sql_view\":\"api.claude_cap_forensics_daily\",\"shows\":\"Each weekday compared with the same weekday last week: cap gained and tokens used.\",\"read\":\"Up arrow = more cap per token than last week.\",\"fields\":[{\"name\":\"prior_same_weekday_date\",\"meaning\":\"\"},{\"name\":\"prior_anthropic_week_percent_gain\",\"meaning\":\"\"},{\"name\":\"prior_palimpsest_total_tokens\",\"meaning\":\"\"},{\"name\":\"comparison_direction\",\"meaning\":\"up / down / flat, set in the view\"},{\"name\":\"week_comparison_ready_day_count\",\"meaning\":\"\"}],\"formula\":\"Same-weekday comparison and comparison_direction are set in the view. Contract in docs/CAP_FORENSICS.md.\",\"filters\":\"4 weeks.\",\"freshness\":\"last_captured_at.\",\"caveats\":[\"Inherits the overlapping-week bug above.\"],\"sql_file\":\"views/usage/70_cap_forensics.sql\"},\"capacity\":{\"title\":\"Implied week capacity\",\"status\":\"live\",\"wired\":false,\"route\":\"cap-forensics-weekly\",\"sql_view\":\"api.claude_cap_forensics_weekly(from, to)\",\"shows\":\"How many tokens a full Claude week would allow, judged from how fast the meter moved.\",\"read\":\"Bars = implied capacity per week; state shows whether the week has enough data.\",\"fields\":[{\"name\":\"week_start_local_date\",\"meaning\":\"\"},{\"name\":\"implied_week_capacity_tokens\",\"meaning\":\"tokens_per_cap_point × 100\"}],\"formula\":\"implied_week_capacity_tokens and outage days per week, as defined in the file and docs/CAP_FORENSICS.md (it divides by the week's peak gauge, 70_cap_forensics.sql:301).\",\"filters\":\"Weeks from Aug 1.\",\"freshness\":\"week_end_local_date.\",\"caveats\":[\"A week with collector outage days is marked in week_state; do not compare it.\"],\"sql_file\":\"views/usage/70_cap_forensics.sql\"},\"windows\":{\"title\":\"Capture gaps\",\"status\":\"live\",\"wired\":false,\"route\":\"provider-quota-capture-gaps\",\"sql_view\":\"api.provider_quota_capture_gaps\",\"shows\":\"Times the quota collector missed its 15-minute capture.\",\"read\":\"Each row is one gap: when it started, ended and how long.\",\"fields\":[{\"name\":\"provider\",\"meaning\":\"\"},{\"name\":\"gap_started_local\",\"meaning\":\"\"},{\"name\":\"gap_ended_local\",\"meaning\":\"\"},{\"name\":\"gap_seconds\",\"meaning\":\"length of the gap\"}],\"formula\":\"Every stretch longer than 150 s with no stored quota reading, by the time each reading was taken.\",\"filters\":\"14 days.\",\"freshness\":\"gap_ended_local of the newest row.\",\"caveats\":[\"Gaps line up with engine restarts (API.md).\"],\"sql_file\":\"views/usage/40_provider_usage_latest.sql\"},\"cliUsage\":{\"title\":\"Claude /usage report\",\"status\":\"live\",\"wired\":false,\"route\":\"claude-usage-latest\",\"sql_view\":\"api.claude_usage_latest\",\"shows\":\"The last /usage report Claude Code printed: quota windows and what used them.\",\"read\":\"Bars = share of requests per item, as the CLI printed it.\",\"fields\":[{\"name\":\"latest\",\"meaning\":\"capture time and status\"},{\"name\":\"quota\",\"meaning\":\"quota block\"},{\"name\":\"windows\",\"meaning\":\"quota windows\"},{\"name\":\"behaviors\",\"meaning\":\"behaviour lines\"},{\"name\":\"items\",\"meaning\":\"per-item shares\"}],\"formula\":\"The latest reading with reading_since and the week start and end; quota, windows, window behaviors and window items come from api.claude_usage_latest_quota, _windows, _window_behaviors and _window_items.\",\"filters\":\"Latest capture.\",\"freshness\":\"latest.captured_at.\",\"caveats\":[\"Response is nested objects, not rows; it carries no returned/available/complete fields.\"],\"sql_file\":\"views/usage/40_provider_usage_latest.sql\"},\"dbTables\":{\"title\":\"Table rows\",\"status\":\"proposed\",\"wired\":false,\"route\":\"db-tables\",\"sql_view\":null,\"shows\":\"Rows and size of each Palimpsest database table.\",\"read\":\"Longest bar = biggest table.\",\"fields\":[],\"formula\":\"No view exists for this card. v7 names the view, its columns and its formula (database-standards: documentation first; palimpsest-v7 views/index.md). This mockup does not specify them.\",\"filters\":\"None.\",\"freshness\":\"Read on request.\",\"caveats\":[\"What v7 serves today: nothing in v7 serves table sizes. Open decision for the operator: Drop the card, or ask the v7 owner.\"],\"sql_file\":null,\"reads_today\":null,\"needs\":\"table_name; rows_estimate (pg_class.reltuples); total_bytes (pg_total_relation_size)\"},\"providers\":{\"title\":\"Provider quota buckets\",\"status\":\"live\",\"route\":\"provider-usage-latest\",\"sql_view\":\"api.provider_usage_latest_buckets, api.claude_usage_latest, api.provider_quota_limits\",\"shows\":\"The latest quota reading for each provider bucket: how much is used and when it resets.\",\"read\":\"Fill = used_percent. Red = is_capped. A stale seal = captured_age_seconds above the cadence.\",\"fields\":[{\"name\":\"provider\",\"meaning\":\"\"},{\"name\":\"bucket_name\",\"meaning\":\"quota bucket\"},{\"name\":\"used_percent\",\"meaning\":\"percent used\"},{\"name\":\"resets_at_local\",\"meaning\":\"when it resets\"},{\"name\":\"captured_age_seconds\",\"meaning\":\"age of the reading\"}],\"formula\":\"used_percent and is_capped are derived in SQL (usage.quota_latest).\",\"filters\":\"None.\",\"freshness\":\"captured_age_seconds on each row.\",\"caveats\":[\"Codex plan type disagrees between sources (API.md).\",\"Claude session row not reported since Oct 31.\"],\"sql_file\":\"views/usage/40_provider_usage_latest.sql\",\"wired\":true},\"adapters\":{\"title\":\"Source adapters\",\"status\":\"live\",\"route\":\"adapter-status\",\"sql_view\":\"api.adapter_status\",\"shows\":\"Every source Palimpsest reads, whether it is current and how far its last sweep got.\",\"read\":\"Green = current; amber = lagging; red = failing. Click a tile for its last error and files.\",\"fields\":[{\"name\":\"source\",\"meaning\":\"\"},{\"name\":\"adapter_state\",\"meaning\":\"idle / processing / failing\"},{\"name\":\"freshness\",\"meaning\":\"current / lagging / stale\"},{\"name\":\"percent_done\",\"meaning\":\"sweep progress\"},{\"name\":\"files_tracked\",\"meaning\":\"\"},{\"name\":\"last_success_at\",\"meaning\":\"\"},{\"name\":\"last_error\",\"meaning\":\"\"},{\"name\":\"failures_since_success\",\"meaning\":\"\"},{\"name\":\"ingestion_lag_seconds\",\"meaning\":\"newest source change → ingested\"}],\"formula\":\"Adds changes_24h, last_change_at and last_change_kind. Formulas and thresholds in the file header.\",\"filters\":\"None.\",\"freshness\":\"since_success_seconds.\",\"caveats\":[],\"sql_file\":\"views/ops/20_operations.sql\"},\"health\":{\"title\":\"Health\",\"status\":\"live\",\"route\":\"health\",\"sql_view\":\"api.health\",\"shows\":\"Whether the engine, adapters, collectors and command queue are healthy.\",\"read\":\"Each light is one count from the server; degraded = true turns the header amber.\",\"fields\":[{\"name\":\"engine_state\",\"meaning\":\"\"},{\"name\":\"engine_heartbeat_age_seconds\",\"meaning\":\"\"},{\"name\":\"degraded\",\"meaning\":\"\"},{\"name\":\"adapters_processing\",\"meaning\":\"\"},{\"name\":\"adapters_failing\",\"meaning\":\"\"},{\"name\":\"collectors_failing\",\"meaning\":\"\"},{\"name\":\"commands_orphaned\",\"meaning\":\"\"},{\"name\":\"migrations_applied\",\"meaning\":\"\"},{\"name\":\"latest_migration\",\"meaning\":\"\"}],\"formula\":\"Every operational state derived in SQL from ops.engine_runs, ops.sweeps, ops.collector_runs and ops.ingest_failures; thresholds in the file header.\",\"filters\":\"None.\",\"freshness\":\"now, last_tick_at.\",\"caveats\":[],\"sql_file\":\"views/ops/20_operations.sql\",\"wired\":true},\"components\":{\"title\":\"Components\",\"status\":\"live\",\"route\":\"component-health\",\"sql_view\":\"api.component_health\",\"shows\":\"Each engine component and its last activity.\",\"read\":\"state as the server sends it.\",\"fields\":[{\"name\":\"component\",\"meaning\":\"\"},{\"name\":\"kind\",\"meaning\":\"\"},{\"name\":\"state\",\"meaning\":\"\"},{\"name\":\"detail\",\"meaning\":\"\"},{\"name\":\"last_activity_at\",\"meaning\":\"\"}],\"formula\":\"No calculation. state values seen in the samples: idle, processing, ok, running.\",\"filters\":\"None.\",\"freshness\":\"last_activity_at.\",\"caveats\":[],\"sql_file\":\"views/ops/20_operations.sql\"},\"costProv\":{\"title\":\"Cost by provider\",\"status\":\"live\",\"wired\":true,\"route\":\"usage-cost-by-provider\",\"sql_view\":\"api.usage_cost_by_provider\",\"shows\":\"Captured estimated daily cost by provider.\",\"read\":\"Each series shows provider-reported daily costs. Missing prices are not reported.\",\"fields\":[{\"name\":\"local_date\",\"meaning\":\"Day for this example row.\"},{\"name\":\"provider\",\"meaning\":\"Provider for this example row.\"},{\"name\":\"cost_usd\",\"meaning\":\"Provider-reported daily cost.\"},{\"name\":\"unpriced_tracked_tokens\",\"meaning\":\"Tracked tokens without a price.\"}],\"formula\":\"The provider sums the daily priced costs per provider. The page does not calculate the costs.\",\"filters\":\"The captured response has a fixed range; the demo controls do not refetch it.\",\"freshness\":\"The sample is a captured response.\",\"caveats\":[\"The captured model-price list is empty, so this capture does not report daily costs.\",\"Technical fields show one example row.\"],\"sql_file\":\"views/usage/85_usage_range.sql\"},\"audit\":{\"title\":\"Sweeps\",\"status\":\"live\",\"wired\":true,\"route\":\"sweeps\",\"sql_view\":\"api.sweeps\",\"shows\":\"Recent sweeps, engine commands, ingest failures and source file changes: the evidence that ingestion ran and what it did.\",\"read\":\"Each tile opens its list. A failed sweep or orphaned command turns its tile amber or red (the state comes from the server).\",\"fields\":[{\"name\":\"source\",\"meaning\":\"\"},{\"name\":\"trigger\",\"meaning\":\"what started it\"},{\"name\":\"sweep_state\",\"meaning\":\"\"},{\"name\":\"files_done\",\"meaning\":\"\"},{\"name\":\"rows_inserted\",\"meaning\":\"\"},{\"name\":\"files_failed\",\"meaning\":\"\"},{\"name\":\"duration_seconds\",\"meaning\":\"\"}],\"formula\":\"Also api.engine_commands, api.ingest_failures, api.source_file_changes and api.source_keys from the same file.\",\"filters\":\"Newest first; limit/offset paging.\",\"freshness\":\"progress_at / finished_at of the newest sweep.\",\"caveats\":[\"Also reads engine-commands, ingest-failures, source-file-changes and source-keys; each tile's dialog will name its own route once wired.\",\"Mockup tiles still show placeholder counts.\"],\"sql_file\":\"views/ops/20_operations.sql\"},\"alerts\":{\"title\":\"Claude alerts\",\"status\":\"live\",\"wired\":true,\"route\":\"claude-alerts\",\"sql_view\":\"api.claude_alerts\",\"shows\":\"Open problems Palimpsest found: token checks that disagree with the provider, stale collectors, failing adapters.\",\"read\":\"Open / resolved tabs are a filter sent to the server. Each row's tone is the severity the server sends.\",\"fields\":[{\"name\":\"alert_kind\",\"meaning\":\"\"},{\"name\":\"severity\",\"meaning\":\"\"},{\"name\":\"project\",\"meaning\":\"\"},{\"name\":\"observed_at\",\"meaning\":\"\"}],\"formula\":\"Thresholds in the file header (context high 75 % and critical 90 %, compaction storm 3 in an hour, burn above the session's own p95). Token-check alerts come from api.claude_token_check_alerts (views/usage/80_token_checks.sql).\",\"filters\":\"status = open | resolved.\",\"freshness\":\"last_seen_at.\",\"caveats\":[\"claude-alerts times out (EXPLAIN plan in scripts/palimpsest-explain/), so only token-check alerts have a sample.\",\"Field list for claude-alerts is from INDEX.md, not a sample.\"],\"sql_file\":\"views/usage/60_claude_monitoring.sql\"},\"services\":{\"title\":\"Services\",\"status\":\"live\",\"route\":\"component-health\",\"sql_view\":\"api.component_health\",\"shows\":\"The engine's running components and services, their state and last activity, with Log, Restart and Stop.\",\"read\":\"Green = running, amber = degraded, red = down; the state is the server's. Restart and Stop ask twice.\",\"fields\":[{\"name\":\"component\",\"meaning\":\"\"},{\"name\":\"kind\",\"meaning\":\"\"},{\"name\":\"state\",\"meaning\":\"\"},{\"name\":\"detail\",\"meaning\":\"\"},{\"name\":\"last_activity_at\",\"meaning\":\"\"}],\"formula\":\"No calculation. state values seen in the samples: idle, processing, ok, running.\",\"filters\":\"None.\",\"freshness\":\"last_activity_at.\",\"caveats\":[\"Restart and Stop need command routes (engine-commands shows the queue; no POST route captured).\"],\"sql_file\":\"views/ops/20_operations.sql\"},\"adapterTile\":{\"title\":\"Source adapters\",\"status\":\"live\",\"route\":\"adapter-status\",\"sql_view\":\"api.adapter_status\",\"shows\":\"One source Palimpsest reads: how far its last sweep got, whether it is running, whether its data is current, and its last error.\",\"read\":\"Percent and bar = last sweep progress (files done of files found). First tag = adapter_state (processing = sweeping now). Second tag = freshness. A sodium tag = the last error date; open the tile to read it. Tails are files read as they grow; documents are whole files captured by content hash.\",\"fields\":[{\"name\":\"source\",\"meaning\":\"adapter name\"},{\"name\":\"percent_done\",\"meaning\":\"files_done ÷ files_discovered × 100, from the view\"},{\"name\":\"adapter_state\",\"meaning\":\"idle / processing / failing\"},{\"name\":\"freshness\",\"meaning\":\"current / lagging / stale\"},{\"name\":\"last_failure_at\",\"meaning\":\"\"}],\"formula\":\"One row per adapter. Formulas and thresholds in the file header.\",\"filters\":\"None.\",\"freshness\":\"since_success_seconds and last_sweep_finished_at.\",\"caveats\":[\"The tile colour is still decided in the mockup page (failures_since_success > 0 → red, freshness ≠ current → amber). That rule belongs in the view as a tone or severity column; the page must only map it to a colour.\",\"claude_code reads 11.4% because it was mid-sweep (processing) when the sample was captured; that is real, not an error.\"],\"sql_file\":\"views/ops/20_operations.sql\",\"wired\":true},\"live\":{\"title\":\"Claude live limits\",\"status\":\"live\",\"route\":\"claude-rate-limits-live\",\"sql_view\":\"api.claude_rate_limits_live\",\"shows\":\"Claude's 5-hour and 7-day usage meters from the newest live sample, and when each resets.\",\"read\":\"Frost = the 5-hour window, amber = the 7-day window. \\\"sampled\\\" is how old the reading is.\",\"fields\":[{\"name\":\"five_hour_used_percentage\",\"meaning\":\"\"},{\"name\":\"five_hour_resets_at_local\",\"meaning\":\"\"},{\"name\":\"seven_day_used_percentage\",\"meaning\":\"\"},{\"name\":\"seven_day_resets_at_local\",\"meaning\":\"\"},{\"name\":\"sampled_age_seconds\",\"meaning\":\"\"}],\"formula\":\"No calculation. The newest live rate-limit sample.\",\"filters\":\"None.\",\"freshness\":\"sampled_age_seconds.\",\"caveats\":[\"Replaces the old \\\"current Anthropic window\\\" strip, whose dates and 92% were hard-coded.\",\"The \\\"Configure reset window\\\" button is removed (API.md: resets come from the provider).\"],\"sql_file\":\"views/telemetry/10_claude_context.sql\",\"wired\":true},\"audit_attr\":{\"title\":\"Project attribution\",\"status\":\"live\",\"wired\":false,\"route\":\"agent-sessions\",\"sql_view\":\"api.agent_sessions\",\"shows\":\"How many conversations are filed under the wrong project, and how each conversation's project was decided.\",\"read\":\"The big number is the problem count (green when 0). The bar splits conversations by how their project was found: agreed with the folder they ran in, ran from a git worktree, or fell back to the session's working directory.\",\"fields\":[{\"name\":\"provider_session_id\",\"meaning\":\"\"},{\"name\":\"agent_id\",\"meaning\":\"\"},{\"name\":\"provider\",\"meaning\":\"\"},{\"name\":\"project_path\",\"meaning\":\"\"},{\"name\":\"project_slug\",\"meaning\":\"\"},{\"name\":\"role\",\"meaning\":\"\"},{\"name\":\"attribution_source\",\"meaning\":\"\"},{\"name\":\"attribution_state\",\"meaning\":\"\"},{\"name\":\"attribution_basis\",\"meaning\":\"\"},{\"name\":\"attribution_confidence\",\"meaning\":\"\"},{\"name\":\"attribution_method\",\"meaning\":\"\"}],\"formula\":\"One row per provider session: Synapse's record first (bound), then the transcript backfill (reconstructed, provider_only) with confidence and method.\",\"filters\":\"None. Whole corpus.\",\"freshness\":\"Newest observed_at / sampled_at in the route.\",\"caveats\":[\"Rows are served (available 31,125). A count by attribution_state is not served; that still needs a view. Don't page through the rows to count.\"],\"sql_file\":\"views/agents/10_agent_sessions.sql\"},\"audit_titles\":{\"title\":\"Title quality\",\"status\":\"proposed\",\"wired\":false,\"route\":\"audit-session-titles\",\"sql_view\":null,\"shows\":\"How many sessions have a weak title the Archive would show badly.\",\"read\":\"Amber number = weak fallback titles. The bar splits sessions by where their title came from: a strong title, the first command, or a fallback.\",\"fields\":[],\"formula\":\"No view exists for this card. v7 names the view, its columns and its formula (database-standards: documentation first; palimpsest-v7 views/index.md). This mockup does not specify them.\",\"filters\":\"None. Whole corpus.\",\"freshness\":\"Newest observed_at / sampled_at in the route.\",\"caveats\":[\"What v7 serves today: nothing in v7 serves title quality. Open decision for the operator: Drop the card, or ask the v7 owner.\"],\"sql_file\":null,\"reads_today\":null,\"needs\":\"title_source (strong / command / fallback); sessions (count per title_source)\"},\"audit_subagent\":{\"title\":\"Subagent metadata\",\"status\":\"live\",\"wired\":false,\"route\":\"claude-context-sessions\",\"sql_view\":\"api.claude_context_sessions\",\"shows\":\"How many subagent transcripts have no agent name recorded.\",\"read\":\"Amber number = subagents with no agent name. The bar splits subagents into named and unnamed.\",\"fields\":[{\"name\":\"session_id\",\"meaning\":\"\"},{\"name\":\"agent_name\",\"meaning\":\"\"},{\"name\":\"agent_role\",\"meaning\":\"\"},{\"name\":\"attribution_state\",\"meaning\":\"\"},{\"name\":\"agent_id\",\"meaning\":\"\"}],\"formula\":\"One row per Claude Code session with the agent from api.agent_sessions.\",\"filters\":\"None. Whole corpus.\",\"freshness\":\"Newest observed_at / sampled_at in the route.\",\"caveats\":[\"Rows are served. A count of subagents with no agent name is not served; that still needs a view.\"],\"sql_file\":\"views/telemetry/10_claude_context.sql\"},\"audit_fresh\":{\"title\":\"Index freshness\",\"status\":\"live\",\"wired\":false,\"route\":\"ingest-file-state\",\"sql_view\":\"api.ingest_file_state\",\"shows\":\"How many sessions were indexed with an older parser schema and may need re-indexing.\",\"read\":\"The big number = sessions on an older schema. The bar splits current schema from older schemas.\",\"fields\":[{\"name\":\"source\",\"meaning\":\"\"},{\"name\":\"file_path\",\"meaning\":\"\"},{\"name\":\"parse_version\",\"meaning\":\"\"},{\"name\":\"generation_no\",\"meaning\":\"\"},{\"name\":\"last_ingest_at\",\"meaning\":\"\"},{\"name\":\"last_decision\",\"meaning\":\"\"}],\"formula\":\"One row per indexed file with its parse_version. No calculation.\",\"filters\":\"None. Whole corpus.\",\"freshness\":\"Newest observed_at / sampled_at in the route.\",\"caveats\":[\"Rows are served but the route returns every file (up to 27 MB, no paging). A count by parse_version is not served; that still needs a view.\"],\"sql_file\":\"views/ops/10_ingest_health.sql\"},\"count_conversations\":{\"status\":\"live\",\"wired\":true,\"filters\":\"None. Whole corpus.\",\"title\":\"Corpus coverage\",\"route\":\"corpus-coverage\",\"sql_view\":\"api.corpus_coverage\",\"shows\":\"How many conversations Palimpsest has indexed across every adapter.\",\"read\":\"One conversation = one session or exported chat, whatever the source calls it.\",\"fields\":[{\"name\":\"source\",\"meaning\":\"\"},{\"name\":\"files\",\"meaning\":\"\"},{\"name\":\"records\",\"meaning\":\"\"},{\"name\":\"first_local_date\",\"meaning\":\"\"},{\"name\":\"last_local_date\",\"meaning\":\"\"}],\"formula\":\"Per corpus lane: files, records, date span and the inventory's own file count. No calculation.\",\"freshness\":\"last_tick_at (health).\",\"caveats\":[\"Show per lane. There is no all-lane total; don't add the lanes. /api/claude/sessions available (6,776) is the Claude session count.\"],\"sql_file\":\"views/corpus/10_corpus.sql\"},\"count_message_blocks\":{\"status\":\"live\",\"wired\":false,\"filters\":\"None. Whole corpus.\",\"title\":\"Message blocks\",\"route\":\"block-composition\",\"sql_view\":\"api.claude_block_composition(from, to)\",\"shows\":\"How many content blocks (text, thinking, tool calls, tool results) are indexed.\",\"read\":\"A message can hold several blocks.\",\"fields\":[{\"name\":\"block_type\",\"meaning\":\"\"},{\"name\":\"blocks\",\"meaning\":\"\"},{\"name\":\"subagent_blocks\",\"meaning\":\"\"},{\"name\":\"block_share_percent\",\"meaning\":\"\"}],\"formula\":\"Per block type over the range; counted once by event_uuid. Formulas in the file header.\",\"freshness\":\"last_tick_at (health).\",\"caveats\":[\"Claude Code only. Per type, not a single total.\"],\"sql_file\":\"views/usage/66_claude_block_composition.sql\"},\"count_usage_events\":{\"status\":\"live\",\"wired\":false,\"filters\":\"None. Whole corpus.\",\"title\":\"Usage events\",\"route\":\"usage-daily-state\",\"sql_view\":\"api.usage_daily_state\",\"shows\":\"How many token-usage entries are indexed, all time.\",\"read\":\"Same unit as the Usage page's usage events, without a date range.\",\"fields\":[{\"name\":\"refreshed_at\",\"meaning\":\"\"},{\"name\":\"refreshed_age_seconds\",\"meaning\":\"\"},{\"name\":\"usage_rows\",\"meaning\":\"\"},{\"name\":\"token_days\",\"meaning\":\"\"},{\"name\":\"usage_rows_changed\",\"meaning\":\"\"},{\"name\":\"store_state\",\"meaning\":\"\"}],\"formula\":\"store_state (computed, current, stale) is set in the view.\",\"freshness\":\"refreshed_at (usage-daily-state).\",\"caveats\":[\"Re-scoped to the usage store: v7 serves its rows and days and when it last refreshed, not an all-time event count.\"],\"sql_file\":\"views/usage/75_daily_stores.sql\"},\"count_usage_snapshots\":{\"status\":\"live\",\"wired\":false,\"filters\":\"None. Whole corpus.\",\"title\":\"Usage snapshots\",\"route\":\"health\",\"sql_view\":\"api.health\",\"shows\":\"How many 15-minute quota captures the collectors have stored.\",\"read\":\"One snapshot = one provider reading at one time.\",\"fields\":[{\"name\":\"last_quota_capture_at\",\"meaning\":\"\"},{\"name\":\"last_anthropic_capture_at\",\"meaning\":\"\"},{\"name\":\"collectors_failing\",\"meaning\":\"\"}],\"formula\":\"No calculation. From api.health.\",\"freshness\":\"last_quota_capture_at (health).\",\"caveats\":[\"Re-scoped to capture freshness. Gaps are in /api/provider/quota-capture-gaps.\"],\"sql_file\":\"views/ops/20_operations.sql\"},\"sys_services\":{\"status\":\"live\",\"wired\":true,\"filters\":\"None. Whole corpus.\",\"title\":\"Components\",\"route\":\"component-health\",\"sql_view\":\"api.component_health\",\"shows\":\"How many engine services are healthy, and the state of each.\",\"read\":\"Green when every service is healthy; the note lists each service's state.\",\"fields\":[{\"name\":\"component\",\"meaning\":\"\"},{\"name\":\"state\",\"meaning\":\"\"},{\"name\":\"kind\",\"meaning\":\"\"},{\"name\":\"last_activity_at\",\"meaning\":\"\"}],\"formula\":\"No calculation. One row per component (api, engine, every adapter, every collector), each with its own state.\",\"freshness\":\"last_activity_at.\",\"caveats\":[\"Show each component's state as a row or light. There is no \\\"N of M healthy\\\" count; don't compute one.\",\"The number on the card is a placeholder from the old screens until this card is wired.\",\"component-health sends rows only; the two counts must be added to the view.\"],\"sql_file\":\"views/ops/20_operations.sql\"},\"sys_open_alerts\":{\"status\":\"live\",\"wired\":false,\"filters\":\"None. Whole corpus.\",\"title\":\"Open alerts\",\"route\":\"claude-alerts\",\"sql_view\":\"api.claude_alerts\",\"shows\":\"How many alerts are open, by severity.\",\"read\":\"The light takes the worst open severity.\",\"fields\":[{\"name\":\"alert_kind\",\"meaning\":\"\"}],\"formula\":\"The count is the response's own available field (api.page_metadata). Kinds: context_critical, context_high, burn_excessive, compaction_storm, newest first; thresholds in the file header.\",\"freshness\":\"last_seen_at.\",\"caveats\":[\"Token-check alerts are a second list (/api/claude/token-check-alerts) with its own available. Show the two side by side; don't add them.\"],\"sql_file\":\"views/usage/60_claude_monitoring.sql\"},\"sys_database\":{\"status\":\"live\",\"wired\":false,\"filters\":\"None. Whole corpus.\",\"title\":\"Database\",\"route\":\"health\",\"sql_view\":\"api.health\",\"shows\":\"Total database size and how many conversations it holds.\",\"read\":\"Green while size is under the threshold the view sets.\",\"fields\":[{\"name\":\"database\",\"meaning\":\"\"},{\"name\":\"migrations_applied\",\"meaning\":\"\"},{\"name\":\"latest_migration\",\"meaning\":\"\"},{\"name\":\"open_generations\",\"meaning\":\"\"},{\"name\":\"degraded\",\"meaning\":\"\"}],\"formula\":\"No calculation. From api.health.\",\"freshness\":\"Read on request.\",\"caveats\":[\"Re-scoped: v7 serves the database name, migrations and open generations, not size.\"],\"sql_file\":\"views/ops/20_operations.sql\"},\"sys_node\":{\"status\":\"live\",\"wired\":true,\"filters\":\"None. Whole corpus.\",\"title\":\"Engine runs\",\"route\":\"engine-runs\",\"sql_view\":\"api.engine_runs\",\"shows\":\"CPU and memory of the engine process.\",\"read\":\"Green while load is under the threshold the view sets.\",\"fields\":[{\"name\":\"run_id\",\"meaning\":\"\"},{\"name\":\"engine_state\",\"meaning\":\"\"},{\"name\":\"started_at\",\"meaning\":\"\"},{\"name\":\"engine_version\",\"meaning\":\"\"},{\"name\":\"sweeps\",\"meaning\":\"\"}],\"formula\":\"engine_state (running, stale, completed, failed, stopped) is set in the view. Thresholds in the file header.\",\"freshness\":\"heartbeat_age_seconds (engine-runs).\",\"caveats\":[],\"sql_file\":\"views/ops/20_operations.sql\"},\"convs\":{\"title\":\"Cortex sessions\",\"status\":\"live\",\"wired\":true,\"route\":\"corpus-cortex-sessions\",\"sql_view\":\"api.corpus_cortex_sessions\",\"shows\":\"Every indexed conversation, newest first, filtered by source and scope; search matches every block.\",\"read\":\"Each row: title, source, date, size. Click to open it in the reader.\",\"fields\":[{\"name\":\"first_local_date\",\"meaning\":\"\"},{\"name\":\"last_model\",\"meaning\":\"\"},{\"name\":\"messages\",\"meaning\":\"\"},{\"name\":\"compactions\",\"meaning\":\"\"},{\"name\":\"total_tokens\",\"meaning\":\"\"},{\"name\":\"source_cost_usd\",\"meaning\":\"\"}],\"formula\":\"No calculation. Other lanes: /api/corpus/claude-desktop-conversations, /api/corpus/chatgpt-conversations, /api/corpus/perplexity-conversations; Claude Code sessions: /api/claude/sessions.\",\"filters\":\"source, scope and query are sent to the route; limit/offset paging.\",\"freshness\":\"last_ts of the newest row.\",\"caveats\":[\"corpus-cortex-sessions covers Cortex sessions only; claude-sessions is 6.5 MB with no paging and needs limit/offset.\",\"The eight corpus message routes are left out of the samples on purpose (chat text).\"],\"sql_file\":\"views/corpus/10_corpus.sql\"},\"reader\":{\"title\":\"Reader\",\"status\":\"live\",\"wired\":false,\"route\":\"corpus-cortex-sessions\",\"sql_view\":\"api.corpus_cortex_sessions\",\"shows\":\"The selected conversation, block by block, with filters for block type.\",\"read\":\"Each block shows its type, time and text. Block chips filter by type; their counts come from the server.\",\"fields\":[{\"name\":\"session_id\",\"meaning\":\"\"},{\"name\":\"messages\",\"meaning\":\"\"},{\"name\":\"last_model\",\"meaning\":\"\"}],\"formula\":\"Messages per lane: /api/corpus/claude-desktop-messages, /api/corpus/chatgpt-messages, /api/corpus/perplexity-entries. No calculation.\",\"filters\":\"conversation id, block type.\",\"freshness\":\"last_ts.\",\"caveats\":[\"Cortex sessions have no messages route in v7. Message samples are withheld (conversation text).\"],\"sql_file\":null},\"lanes\":{\"title\":\"Usage lanes\",\"status\":\"live\",\"route\":\"adapter-status\",\"sql_view\":\"api.adapter_status\",\"shows\":\"Every lane the operator expects to see, and whether its tokens reach the usage view.\",\"read\":\"Amber = indexed but not counted in usage.\",\"fields\":[{\"name\":\"source\",\"meaning\":\"\"},{\"name\":\"kind\",\"meaning\":\"\"},{\"name\":\"adapter_state\",\"meaning\":\"\"},{\"name\":\"freshness\",\"meaning\":\"\"},{\"name\":\"last_ingest_at\",\"meaning\":\"\"}],\"formula\":\"One row per source Palimpsest reads. No calculation.\",\"filters\":\"Range.\",\"freshness\":\"refreshed_at (usage-daily-state).\",\"caveats\":[\"Lists every lane and its freshness. Whether a lane has rows in api.usage_daily for the range is not served; don't join the two in the page.\",\"api.usage_daily (views/usage/30_usage_events.sql) is the cross-provider union of the Claude, Codex, Grok, Gemini (Antigravity is served as source gemini, provider google), Cowork and Cortex lanes. The sample captured at palimpsest-v7@2411365 holds rows only for claude_code and codex in Nov 5–18 (deepseek-flash rows are source claude_code, provider deepseek). Why the other lanes have no rows in that range is for v7 to establish.\"],\"sql_file\":\"views/ops/20_operations.sql\",\"wired\":false},\"usage_store\":{\"title\":\"Usage store\",\"status\":\"live\",\"wired\":true,\"route\":\"usage-daily-state\",\"sql_view\":\"api.usage_daily_state\",\"sql_file\":\"views/usage/75_daily_stores.sql\",\"fields\":[{\"name\":\"store_state\",\"meaning\":\"\"},{\"name\":\"refreshed_age_seconds\",\"meaning\":\"\"},{\"name\":\"usage_rows\",\"meaning\":\"\"},{\"name\":\"token_days\",\"meaning\":\"\"}],\"shows\":\"Usage store, as usage-daily-state serves it.\",\"read\":\"Values and states are as the route sends them. Colours map the state the server sends; the page decides none.\",\"formula\":\"No calculation in the page. Any computed column is defined in views/usage/75_daily_stores.sql (see its header).\",\"filters\":\"As requested in config/api.json for usage-daily-state.\",\"freshness\":\"See the route's own timestamp fields.\",\"caveats\":[]},\"codexLive\":{\"title\":\"Codex live limits\",\"status\":\"live\",\"wired\":true,\"route\":\"codex-rate-limits-live\",\"sql_view\":\"api.codex_rate_limits_live\",\"sql_file\":\"views/telemetry/20_codex_context.sql\",\"fields\":[{\"name\":\"rate_limit_plan_type\",\"meaning\":\"\"},{\"name\":\"rate_limit_primary_used_percent\",\"meaning\":\"\"},{\"name\":\"rate_limit_primary_resets_at_local\",\"meaning\":\"\"},{\"name\":\"rate_limit_secondary_used_percent\",\"meaning\":\"\"},{\"name\":\"rate_limit_secondary_resets_at_local\",\"meaning\":\"\"},{\"name\":\"sampled_age_seconds\",\"meaning\":\"\"}],\"shows\":\"Codex live limits, as codex-rate-limits-live serves it.\",\"read\":\"Values and states are as the route sends them. Colours map the state the server sends; the page decides none.\",\"formula\":\"No calculation in the page. Any computed column is defined in views/telemetry/20_codex_context.sql (see its header).\",\"filters\":\"As requested in config/api.json for codex-rate-limits-live.\",\"freshness\":\"See the route's own timestamp fields.\",\"caveats\":[]},\"collectors\":{\"title\":\"Collectors\",\"status\":\"live\",\"wired\":true,\"route\":\"collector-status\",\"sql_view\":\"api.collector_status\",\"sql_file\":\"views/ops/20_operations.sql\",\"fields\":[{\"name\":\"collector\",\"meaning\":\"\"},{\"name\":\"collector_state\",\"meaning\":\"\"},{\"name\":\"freshness\",\"meaning\":\"\"},{\"name\":\"since_capture_seconds\",\"meaning\":\"\"},{\"name\":\"consecutive_failures\",\"meaning\":\"\"}],\"shows\":\"Collectors, as collector-status serves it.\",\"read\":\"Values and states are as the route sends them. Colours map the state the server sends; the page decides none.\",\"formula\":\"No calculation in the page. Any computed column is defined in views/ops/20_operations.sql (see its header).\",\"filters\":\"As requested in config/api.json for collector-status.\",\"freshness\":\"See the route's own timestamp fields.\",\"caveats\":[]},\"commands\":{\"title\":\"Engine commands\",\"status\":\"live\",\"wired\":true,\"route\":\"engine-commands\",\"sql_view\":\"api.engine_commands\",\"sql_file\":\"views/ops/20_operations.sql\",\"fields\":[{\"name\":\"command\",\"meaning\":\"\"},{\"name\":\"source\",\"meaning\":\"\"},{\"name\":\"command_state\",\"meaning\":\"\"},{\"name\":\"requested_at\",\"meaning\":\"\"},{\"name\":\"rows_inserted\",\"meaning\":\"\"}],\"shows\":\"Engine commands, as engine-commands serves it.\",\"read\":\"Values and states are as the route sends them. Colours map the state the server sends; the page decides none.\",\"formula\":\"No calculation in the page. Any computed column is defined in views/ops/20_operations.sql (see its header).\",\"filters\":\"As requested in config/api.json for engine-commands.\",\"freshness\":\"See the route's own timestamp fields.\",\"caveats\":[]},\"failures\":{\"title\":\"Ingest failures\",\"status\":\"live\",\"wired\":true,\"route\":\"ingest-failures\",\"sql_view\":\"api.ingest_failures\",\"sql_file\":\"views/ops/20_operations.sql\",\"fields\":[{\"name\":\"source\",\"meaning\":\"\"},{\"name\":\"failed_at\",\"meaning\":\"\"},{\"name\":\"reason\",\"meaning\":\"\"}],\"shows\":\"Ingest failures, as ingest-failures serves it.\",\"read\":\"Values and states are as the route sends them. Colours map the state the server sends; the page decides none.\",\"formula\":\"No calculation in the page. Any computed column is defined in views/ops/20_operations.sql (see its header).\",\"filters\":\"As requested in config/api.json for ingest-failures.\",\"freshness\":\"See the route's own timestamp fields.\",\"caveats\":[]},\"tokenAlerts\":{\"title\":\"Token-check alerts\",\"status\":\"live\",\"wired\":true,\"route\":\"claude-token-check-alerts\",\"sql_view\":\"api.claude_token_check_alerts\",\"sql_file\":\"views/usage/80_token_checks.sql\",\"fields\":[{\"name\":\"exact_model\",\"meaning\":\"\"},{\"name\":\"alert_kind\",\"meaning\":\"\"},{\"name\":\"text_only_median_shift_tokens\",\"meaning\":\"\"},{\"name\":\"observed_on\",\"meaning\":\"\"}],\"shows\":\"Token-check alerts, as claude-token-check-alerts serves it.\",\"read\":\"Values and states are as the route sends them. Colours map the state the server sends; the page decides none.\",\"formula\":\"No calculation in the page. Any computed column is defined in views/usage/80_token_checks.sql (see its header).\",\"filters\":\"As requested in config/api.json for claude-token-check-alerts.\",\"freshness\":\"See the route's own timestamp fields.\",\"caveats\":[]}}"),
	$dialog: {
		details: "Technical details",
		example_footer: "This card contains example data. Verify its source before using it.",
		reported_footer: "Source details are shown above; missing fields are not reported.",
		route_available: "configured route",
		route_unwired: "configured route · example value",
		route_proposed: "proposed route · example value"
	}
}, k = {
	color: m.steelBright,
	fontFamily: f,
	fontSize: 12
}, A = {
	axisLine: { lineStyle: { color: m.slate } },
	axisTick: { show: !1 },
	axisLabel: k,
	nameTextStyle: k,
	splitLine: { lineStyle: { color: m.slate } }
}, j = {
	itemStyle: {
		borderColor: m.bloom,
		borderWidth: 2
	},
	lineStyle: {
		width: 2,
		shadowBlur: 20,
		shadowColor: m.glowRest
	},
	label: { color: m.text }
}, te = {
	itemStyle: {
		opacity: .25,
		shadowBlur: 0
	},
	lineStyle: {
		opacity: .25,
		shadowBlur: 0
	}
}, M = {
	color: [...h],
	backgroundColor: "transparent",
	textStyle: k,
	categoryAxis: A,
	valueAxis: {
		...A,
		splitNumber: 3,
		nameGap: 8,
		axisLine: { show: !1 }
	},
	timeAxis: A,
	legend: {
		textStyle: k,
		inactiveColor: "#5C5C78"
	},
	tooltip: {
		textStyle: {
			...k,
			color: m.text
		},
		backgroundColor: m.elevated,
		borderColor: m.edge,
		borderWidth: 1,
		extraCssText: "border-radius:3px;box-shadow:none;"
	},
	bar: {
		barMaxWidth: 16,
		label: {
			...k,
			textBorderWidth: 0
		},
		itemStyle: {
			borderWidth: 1,
			shadowColor: m.glowRest,
			shadowBlur: 10
		},
		emphasis: j,
		select: j,
		blur: te
	},
	line: {
		lineStyle: {
			width: 2,
			shadowBlur: 20,
			shadowColor: m.glowRest
		},
		itemStyle: {
			borderColor: m.bloom,
			borderWidth: 1
		},
		emphasis: j,
		select: j,
		blur: te
	}
}, N = /* @__PURE__ */ new Set([
	"area",
	"hstack",
	"hbars",
	"sankey",
	"calendar",
	"river",
	"rose",
	"gauges",
	"weeks",
	"dual"
]);
function ne(e, t) {
	let n = parseInt(e.slice(1), 16);
	return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${t})`;
}
function re(e) {
	return {
		type: "linear",
		x: 0,
		y: 0,
		x2: 0,
		y2: 1,
		colorStops: [{
			offset: 0,
			color: e
		}, {
			offset: 1,
			color: "transparent"
		}]
	};
}
function ie(e, t) {
	let n = e.fmt ?? g, r = t ? { show: !1 } : {
		type: "scroll",
		bottom: 0,
		left: 0
	}, i = t ? {
		left: 0,
		right: 0,
		top: 4,
		bottom: 0
	} : {
		containLabel: !0,
		left: "1%",
		right: "3%",
		top: 34,
		bottom: 40
	}, a = {
		trigger: "axis",
		confine: !0,
		valueFormatter: (e) => n(e)
	}, o = {
		...a,
		axisPointer: {
			type: "shadow",
			shadowStyle: { color: "rgba(155,107,255,0.08)" }
		}
	};
	if (e.kind === "area") {
		let o = e.cats ?? [];
		return {
			grid: i,
			legend: r,
			tooltip: a,
			xAxis: {
				type: "category",
				boundaryGap: !1,
				data: o,
				show: !t
			},
			yAxis: {
				type: "value",
				show: !t,
				name: e.units,
				max: e.max,
				axisLabel: { formatter: n }
			},
			series: (e.series ?? []).map((n) => ({
				type: "line",
				name: n.name,
				stack: e.stack ? "a" : void 0,
				smooth: .35,
				showSymbol: !t && o.length <= 31,
				symbolSize: 5,
				triggerLineEvent: !0,
				connectNulls: !1,
				data: n.data,
				itemStyle: { color: n.color },
				lineStyle: {
					color: n.color,
					width: t ? 1.5 : 2,
					type: n.dashed ? "dashed" : "solid"
				},
				areaStyle: n.noFill ? void 0 : { color: re(ne(n.color, e.stack ? .32 : .16)) },
				emphasis: { focus: "series" }
			}))
		};
	}
	if (e.kind === "hstack") return {
		grid: i,
		legend: r,
		tooltip: o,
		yAxis: {
			type: "category",
			inverse: !0,
			data: e.cats ?? [],
			show: !t,
			axisLine: { show: !1 }
		},
		xAxis: {
			type: "value",
			show: !t,
			axisLabel: { formatter: n }
		},
		series: (e.series ?? []).map((e) => ({
			type: "bar",
			name: e.name,
			stack: "a",
			data: e.data,
			barMaxWidth: t ? 10 : 18,
			itemStyle: {
				color: ne(e.color, .55),
				borderColor: e.color
			},
			emphasis: { focus: "series" }
		}))
	};
	if (e.kind === "hbars") {
		let r = e.cats ?? [], i = e.values ?? [], a = t ? 4 : r.length, s = e.color ?? m.luminous;
		return {
			grid: t ? {
				left: 0,
				right: 4,
				top: 0,
				bottom: 0,
				containLabel: !0
			} : {
				containLabel: !0,
				left: "1%",
				right: "12%",
				top: 8,
				bottom: 8
			},
			tooltip: o,
			xAxis: {
				type: "value",
				show: !1
			},
			yAxis: {
				type: "category",
				inverse: !0,
				data: r.slice(0, a),
				axisLine: { show: !1 },
				axisLabel: {
					...k,
					fontSize: t ? 11 : 12,
					width: t ? 150 : 260,
					overflow: "truncate"
				}
			},
			series: [{
				type: "bar",
				data: i.slice(0, a),
				barMaxWidth: t ? 9 : 16,
				itemStyle: {
					color: ne(s, .4),
					borderColor: s
				},
				label: {
					show: !t,
					position: "right",
					formatter: (e) => n(e.value)
				},
				emphasis: { focus: "series" }
			}]
		};
	}
	return e.kind === "sankey" ? {
		tooltip: {
			trigger: "item",
			confine: !0,
			valueFormatter: (e) => n(e)
		},
		series: [{
			type: "sankey",
			data: e.nodes ?? [],
			links: e.links ?? [],
			left: t ? 0 : "2%",
			right: t ? 0 : "20%",
			top: t ? 2 : "3%",
			bottom: t ? 2 : "3%",
			nodeWidth: t ? 5 : 12,
			nodeGap: t ? 3 : 10,
			layoutIterations: 0,
			draggable: !1,
			label: {
				show: !t,
				...k,
				color: m.text
			},
			lineStyle: {
				color: "source",
				opacity: .3
			},
			itemStyle: {
				borderColor: m.bloom,
				borderWidth: +!t
			},
			emphasis: { focus: "adjacency" }
		}]
	} : e.kind === "calendar" ? {
		tooltip: {
			trigger: "item",
			confine: !0,
			formatter: (e) => e.value[0] + " · " + (e.value[2] == null ? d : g(e.value[2]) + " tokens")
		},
		visualMap: {
			show: !t,
			min: 0,
			max: e.max ?? 4,
			orient: "horizontal",
			left: "center",
			bottom: 0,
			calculable: !1,
			text: ["more", "fewer"],
			inRange: { color: [
				"#140A24",
				"#2A1650",
				"#4A2590",
				"#7B3FE0",
				"#9B6BFF",
				"#C4A8FF"
			] },
			textStyle: k
		},
		calendar: {
			range: e.calRange ?? [],
			top: t ? 14 : 34,
			left: t ? 2 : 44,
			right: t ? 2 : 16,
			bottom: t ? 0 : 54,
			cellSize: ["auto", "auto"],
			yearLabel: { show: !1 },
			dayLabel: {
				...k,
				fontSize: 10,
				show: !t,
				firstDay: 0
			},
			monthLabel: {
				...k,
				fontSize: 10
			},
			itemStyle: {
				color: "#0E0E16",
				borderColor: "#09090E",
				borderWidth: 2
			},
			splitLine: { show: !1 }
		},
		series: [{
			type: "heatmap",
			coordinateSystem: "calendar",
			data: e.points ?? []
		}]
	} : e.kind === "river" ? {
		color: [
			...h,
			"#C4A8FF",
			"#3B8FA0"
		],
		legend: r,
		tooltip: {
			trigger: "axis",
			confine: !0,
			axisPointer: {
				type: "line",
				lineStyle: { color: m.edge }
			}
		},
		singleAxis: {
			type: "time",
			top: t ? 2 : 16,
			bottom: t ? 2 : 60,
			left: t ? 0 : 30,
			right: t ? 0 : 30,
			axisLabel: {
				...k,
				show: !t
			},
			axisLine: {
				show: !t,
				lineStyle: { color: m.slate }
			},
			axisTick: { show: !1 },
			splitLine: { show: !1 }
		},
		series: [{
			type: "themeRiver",
			data: e.points ?? [],
			label: { show: !1 },
			itemStyle: { opacity: .55 },
			emphasis: {
				focus: "self",
				itemStyle: { opacity: 1 }
			}
		}]
	} : e.kind === "rose" ? {
		tooltip: {
			trigger: "item",
			confine: !0,
			valueFormatter: (t) => n(t) + " " + e.units
		},
		legend: t ? { show: !1 } : {
			type: "scroll",
			orient: "vertical",
			right: 0,
			top: "middle"
		},
		series: [{
			type: "pie",
			roseType: "area",
			radius: t ? ["10%", "96%"] : ["12%", "80%"],
			center: t ? ["50%", "50%"] : ["40%", "52%"],
			label: {
				show: !t,
				...k,
				color: m.text
			},
			data: (e.items ?? []).map((e, t) => ({
				...e,
				itemStyle: {
					color: ne(h[t % h.length], t < 4 ? .5 : .22),
					borderColor: h[t % h.length],
					borderWidth: 1
				}
			}))
		}]
	} : {};
}
// src/ChartCanvas.tsx
function ae({ spec: e, mini: t = !1, style: n, onPointClick: r }) {
	let i = (0, l.useRef)(null), a = (0, l.useRef)(null), o = (0, l.useRef)(r);
	return o.current = r, (0, l.useEffect)(() => {
		let n = i.current;
		if (!n || !e || !N.has(e.kind) || e.kind === "calendar" && !(e.points && e.points.length > 0) || e.kind === "river" && !(e.points && e.points.length > 0) || e.kind === "sankey" && !(e.links && e.links.length > 0) || (e.kind === "area" || e.kind === "hstack") && !(e.series && e.series.length > 0) || e.kind === "hbars" && !(e.cats && e.cats.length > 0) || e.kind === "rose" && !(e.items && e.items.length > 0)) return;
		let r = !1, s = null, c = null, l = () => {
			if (r) return;
			let i = window.echarts;
			if (!i) {
				s = window.setTimeout(l, 80);
				return;
			}
			window.__palTheme || (i.registerTheme("cortex", M), window.__palTheme = !0);
			let u = a.current;
			(!u || u.isDisposed()) && (u = i.init(n, "cortex"), a.current = u), u.setOption(ie(e, t), !0), u.off("click"), u.on("click", (e) => {
				o.current?.({
					name: e.name,
					series: e.seriesName,
					data: e.data
				});
			}), typeof ResizeObserver < "u" && (c = new ResizeObserver(() => {
				u && !u.isDisposed() && u.resize();
			}), c.observe(n));
		};
		l();
		let u = () => {
			a.current && !a.current.isDisposed() && a.current.resize();
		};
		return window.addEventListener("resize", u), () => {
			r = !0, s !== null && window.clearTimeout(s), window.removeEventListener("resize", u), c && c.disconnect(), a.current && !a.current.isDisposed() && a.current.dispose(), a.current = null;
		};
	}, [e, t]), /* @__PURE__ */ (0, C.jsx)("div", {
		ref: i,
		style: n
	});
}
// src/DeckSection.tsx
function oe({ title: e, note: t, tiles: n, showHarness: r }) {
	return n.length === 0 ? null : /* @__PURE__ */ (0, C.jsxs)("section", {
		"aria-label": e,
		style: {
			padding: "20px 28px 72px",
			display: "flex",
			flexDirection: "column",
			gap: "12px",
			maxWidth: "1560px",
			width: "100%"
		},
		children: [/* @__PURE__ */ (0, C.jsxs)("div", {
			style: {
				display: "flex",
				alignItems: "baseline",
				gap: "12px",
				flexWrap: "wrap"
			},
			children: [/* @__PURE__ */ (0, C.jsx)("h2", {
				style: {
					margin: 0,
					fontFamily: "var(--cortex-font-display)",
					fontWeight: 400,
					fontSize: "1.5rem",
					color: "#ECE6FF"
				},
				children: e
			}), /* @__PURE__ */ (0, C.jsx)("span", {
				style: {
					fontFamily: "var(--cortex-font-mono)",
					fontSize: "0.75rem",
					color: "#8A8AA8"
				},
				children: t
			})]
		}), /* @__PURE__ */ (0, C.jsx)("div", {
			style: {
				display: "grid",
				gridTemplateColumns: "repeat(auto-fill, minmax(290px, 1fr))",
				gap: "12px"
			},
			children: n.map((e) => /* @__PURE__ */ (0, C.jsxs)("div", {
				style: {
					display: "flex",
					flexDirection: "column",
					gap: "6px",
					padding: "12px 14px 12px 16px",
					minWidth: 0,
					borderRadius: "3px",
					background: "linear-gradient(160deg, rgba(22,22,31,0.85), rgba(9,9,14,0.9))",
					boxShadow: "0 8px 20px rgba(6,6,12,0.5), inset 1px 1px 0 rgba(214,214,230,0.06)"
				},
				children: [
					/* @__PURE__ */ (0, C.jsxs)("div", {
						style: {
							display: "flex",
							alignItems: "center",
							gap: "var(--cortex-space-xs)",
							minWidth: 0
						},
						children: [
							/* @__PURE__ */ (0, C.jsx)("h3", {
								style: {
									margin: 0,
									flex: 1,
									minWidth: 0,
									fontFamily: "var(--cortex-font-mono)",
									fontSize: "0.75rem",
									fontWeight: 500,
									letterSpacing: "0.06em",
									textTransform: "uppercase",
									color: "#ADA9C4",
									whiteSpace: "nowrap",
									overflow: "hidden",
									textOverflow: "ellipsis"
								},
								children: e.title
							}),
							e.example && /* @__PURE__ */ (0, C.jsx)("span", {
								className: "cortex-tag",
								"data-tone": "warning",
								title: e.exampleWhy,
								children: "example"
							}),
							/* @__PURE__ */ (0, C.jsx)("button", {
								type: "button",
								className: "cortex-button",
								"data-slot": "button",
								"data-variant": "quiet",
								"data-size": "small",
								onClick: e.onInfo,
								"aria-label": "What this card shows and how it is calculated",
								children: /* @__PURE__ */ (0, C.jsx)("span", {
									className: "cortex-button__face",
									children: "?"
								})
							}),
							/* @__PURE__ */ (0, C.jsx)("button", {
								type: "button",
								className: "cortex-button",
								"data-slot": "button",
								"data-variant": "quiet",
								"data-size": "small",
								onClick: e.onOpen,
								title: e.help,
								children: /* @__PURE__ */ (0, C.jsx)("span", {
									className: "cortex-button__face",
									children: "open"
								})
							})
						]
					}),
					/* @__PURE__ */ (0, C.jsx)("span", {
						className: "cortex-badge cortex-tone--quiet",
						style: { alignSelf: "flex-start" },
						children: e.range
					}),
					/* @__PURE__ */ (0, C.jsxs)("div", {
						style: {
							display: "flex",
							alignItems: "baseline",
							gap: "8px",
							minWidth: 0
						},
						children: [/* @__PURE__ */ (0, C.jsx)("span", {
							style: {
								flex: "none",
								fontFamily: "var(--cortex-font-mono)",
								fontSize: "1.375rem",
								lineHeight: 1.25,
								fontVariantNumeric: "tabular-nums",
								color: e.valueColor
							},
							children: e.value
						}), /* @__PURE__ */ (0, C.jsx)("span", {
							style: {
								minWidth: 0,
								fontSize: "0.8125rem",
								color: "#8A8AA8",
								whiteSpace: "nowrap",
								overflow: "hidden",
								textOverflow: "ellipsis"
							},
							children: e.note
						})]
					}),
					e.hasMini && /* @__PURE__ */ (0, C.jsx)(ae, {
						spec: e.spec,
						mini: !0,
						style: {
							height: "108px",
							minWidth: 0,
							pointerEvents: "none"
						}
					}),
					e.hasNums && /* @__PURE__ */ (0, C.jsx)("div", {
						style: {
							height: "108px",
							display: "grid",
							gridTemplateColumns: "1fr 1fr",
							gap: "6px"
						},
						children: e.nums.map((e) => /* @__PURE__ */ (0, C.jsxs)("span", {
							style: {
								display: "flex",
								flexDirection: "column",
								justifyContent: "center",
								padding: "4px 10px",
								borderRadius: "2px",
								background: "linear-gradient(155deg, #06060C, #0E0E16)",
								boxShadow: `inset 0 2px 6px rgba(6,6,12,0.9), inset 2px 0 0 ${e.stripe}`,
								fontFamily: "var(--cortex-font-mono)"
							},
							children: [/* @__PURE__ */ (0, C.jsx)("span", {
								style: {
									fontSize: "0.6875rem",
									color: "#8A8AA8"
								},
								children: e.label
							}), /* @__PURE__ */ (0, C.jsx)("span", {
								style: {
									fontSize: "1rem",
									fontVariantNumeric: "tabular-nums",
									color: e.color
								},
								children: e.value
							})]
						}, e.label))
					}),
					/* @__PURE__ */ (0, C.jsx)("div", {
						style: {
							display: "flex",
							alignItems: "center",
							gap: "8px",
							fontFamily: "var(--cortex-font-mono)",
							fontSize: "0.6875rem"
						},
						children: r && /* @__PURE__ */ (0, C.jsx)("span", {
							style: { color: e.harnessColor },
							children: e.harness
						})
					})
				]
			}, e.id))
		})]
	});
}
// src/areas/QuotasArea.tsx
var se = O.$panel_descriptions ?? {};
function ce(e) {
	return e == null ? {
		c: m.steelBright,
		f: "#7B3FE0"
	} : e >= 100 ? {
		c: m.critBright,
		f: m.crit
	} : e >= 90 ? {
		c: m.warn,
		f: m.warn
	} : {
		c: m.text,
		f: "#7B3FE0"
	};
}
function le({ apiData: e, showHarness: t, onOpenSource: n, onOpenModal: r }) {
	let i = e["provider-usage-latest"], a = (0, l.useMemo)(() => i && Array.isArray(i.rows) ? i.rows : [], [i]), o = e["claude-rate-limits-live"], s = o && !o.error && o.rows ? o.rows[0] : null, c = {
		five: s?.five_hour_used_percentage == null ? d : `${s.five_hour_used_percentage}%`,
		fiveReset: s?.five_hour_resets_at_local ?? "not reported",
		seven: s?.seven_day_used_percentage == null ? d : `${s.seven_day_used_percentage}%`,
		sevenReset: s?.seven_day_resets_at_local ?? "not reported",
		age: s?.sampled_age_seconds == null ? d : y(s.sampled_age_seconds)
	}, f = (e) => {
		let t = e.provider ?? "not reported", n = a.filter((t) => t.provider === e.provider);
		r({
			kind: "table",
			sig: `pv:${t}:${e.bucket_key ?? ""}`,
			title: `${t} quota windows`,
			units: "as reported",
			range: "latest capture",
			help: `Every window this provider reports, with its used percentage, reset and capture age. Source: ${e.source ?? "not reported"}.`,
			harness: "ledger-table",
			returned: n.length,
			grid: "minmax(160px,1.4fr) 110px 80px minmax(130px,1fr) minmax(120px,1fr)",
			cols: [
				{
					label: "window",
					align: "left"
				},
				{
					label: "source",
					align: "left"
				},
				{
					label: "used",
					align: "right"
				},
				{
					label: "reset",
					align: "left"
				},
				{
					label: "captured",
					align: "left"
				}
			],
			rows: n.map((e) => {
				let t = ce(e.used_percent), n = e.parse_status === "ok";
				return {
					bg: "rgba(31,31,43,0.35)",
					stripe: `inset 2px 0 0 ${n ? t.f : m.warn}`,
					cells: [
						{
							t: e.bucket_name ?? e.bucket_key ?? "not reported",
							color: m.text,
							align: "left",
							bg: "transparent",
							pad: "0"
						},
						{
							t: e.source ?? "not reported",
							color: m.steel,
							align: "left",
							bg: "transparent",
							pad: "0"
						},
						{
							t: b(e.used_percent),
							color: t.c,
							align: "right",
							bg: "transparent",
							pad: "0"
						},
						{
							t: e.resets_at_local ?? "not reported",
							color: m.steelBright,
							align: "left",
							bg: "transparent",
							pad: "0"
						},
						{
							t: e.captured_age_seconds == null ? d : y(e.captured_age_seconds),
							color: n ? m.ok : m.warn,
							align: "left",
							bg: "transparent",
							pad: "0"
						}
					]
				};
			})
		});
	}, p = (0, l.useMemo)(() => [
		{
			id: "capTrend",
			range: "30 days",
			harness: "area-trend-drill"
		},
		{
			id: "weeks",
			range: "4 weeks",
			harness: "+ week-compare"
		},
		{
			id: "capacity",
			range: "14 days · hourly",
			harness: "+ dual-axis-timeline"
		},
		{
			id: "windows",
			range: "14 days",
			harness: "+ ledger-table"
		},
		{
			id: "cliUsage",
			range: "7 days",
			harness: "ranked-bar-drill"
		}
	].map((e) => {
		let t = u.showcase.panels[e.id] ?? e.id, i = e.harness.startsWith("+"), a = {
			kind: "fields",
			sig: `quota:${e.id}`,
			title: t,
			units: "captured",
			range: e.range,
			help: se[e.id] ?? "",
			harness: e.harness,
			fields: [{
				label: t,
				value: d,
				color: m.steelBright
			}]
		};
		return {
			id: e.id,
			title: t,
			range: e.range,
			value: d,
			note: "capture view not bound",
			valueColor: "#ECE6FF",
			help: se[e.id] ?? "",
			example: !0,
			exampleWhy: "No matching capture series for this panel yet.",
			hasMini: !1,
			hasNums: !1,
			nums: [],
			harness: i ? `${e.harness} (new harness)` : `● ${e.harness}`,
			harnessColor: i ? "#C4A8FF" : "#8A8AA8",
			spec: a,
			onInfo: () => n(e.id),
			onOpen: () => r(a)
		};
	}), [n, r]);
	return /* @__PURE__ */ (0, C.jsxs)(C.Fragment, { children: [/* @__PURE__ */ (0, C.jsxs)("main", {
		style: {
			padding: "24px 28px 0",
			display: "flex",
			flexDirection: "column",
			gap: "18px",
			maxWidth: "1560px",
			width: "100%"
		},
		children: [
			/* @__PURE__ */ (0, C.jsxs)("header", {
				style: {
					display: "flex",
					alignItems: "flex-end",
					gap: "12px 20px",
					flexWrap: "wrap"
				},
				children: [/* @__PURE__ */ (0, C.jsx)("div", {
					style: {
						flex: "1 1 420px",
						display: "flex",
						flexDirection: "column",
						gap: "4px"
					},
					children: /* @__PURE__ */ (0, C.jsx)(w, {
						title: u.screens.quotas.title,
						description: u.screens.quotas.description
					})
				}), /* @__PURE__ */ (0, C.jsx)("button", {
					type: "button",
					className: "cortex-button",
					"data-slot": "button",
					"data-variant": "secondary",
					"data-size": "small",
					children: /* @__PURE__ */ (0, C.jsx)("span", {
						className: "cortex-button__face",
						children: "Sync now"
					})
				})]
			}),
			/* @__PURE__ */ (0, C.jsxs)("div", {
				style: {
					display: "flex",
					alignItems: "center",
					gap: "10px"
				},
				children: [
					/* @__PURE__ */ (0, C.jsx)("span", {
						className: "cortex-badge cortex-tone--frost",
						children: "provider quota buckets · latest reading"
					}),
					/* @__PURE__ */ (0, C.jsx)("span", { style: { flex: 1 } }),
					/* @__PURE__ */ (0, C.jsx)("button", {
						type: "button",
						className: "cortex-button",
						"data-slot": "button",
						"data-variant": "quiet",
						"data-size": "small",
						onClick: () => n("providers"),
						"aria-label": "What this section shows and where it comes from",
						children: /* @__PURE__ */ (0, C.jsx)("span", {
							className: "cortex-button__face",
							children: "?"
						})
					})
				]
			}),
			/* @__PURE__ */ (0, C.jsx)("div", {
				style: {
					display: "grid",
					gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
					gap: "12px"
				},
				children: a.length === 0 ? /* @__PURE__ */ (0, C.jsx)("div", {
					style: {
						display: "flex",
						flexDirection: "column",
						gap: "8px",
						padding: "12px 14px 14px 16px",
						borderRadius: "3px",
						background: "linear-gradient(160deg, rgba(22,22,31,0.85), rgba(9,9,14,0.9))",
						boxShadow: "0 8px 20px rgba(6,6,12,0.5), inset 1px 1px 0 rgba(214,214,230,0.06)"
					},
					children: /* @__PURE__ */ (0, C.jsx)("span", {
						style: {
							fontFamily: "var(--cortex-font-mono)",
							fontSize: "0.75rem",
							color: "#8A8AA8"
						},
						children: d
					})
				}) : a.map((e, t) => {
					let r = ce(e.used_percent), i = r.f === "#7B3FE0" ? "rgba(155,107,255,0.25)" : r.f, a = e.parse_status === "ok", o = e.is_capped ? "▲ capped" : a ? "● open" : `▲ ${e.parse_status ?? "not reported"}`, s = e.is_capped || !a ? "#31250B" : "#0A2E20", c = e.is_capped || !a ? m.warn : m.ok, l = e.used_percent == null ? "0%" : `${Math.min(100, Math.max(0, e.used_percent))}%`;
					return /* @__PURE__ */ (0, C.jsxs)("div", {
						className: "palimpsest-provider-card",
						style: {
							display: "flex",
							flexDirection: "column",
							gap: "8px",
							padding: "12px 14px 14px 16px",
							borderRadius: "3px",
							color: "inherit",
							background: "linear-gradient(160deg, rgba(22,22,31,0.85), rgba(9,9,14,0.9))",
							boxShadow: `0 8px 20px rgba(6,6,12,0.5), inset 1px 1px 0 rgba(214,214,230,0.06), inset 0 2px 0 ${i}`
						},
						children: [
							/* @__PURE__ */ (0, C.jsxs)("span", {
								style: {
									display: "flex",
									alignItems: "baseline",
									gap: "8px"
								},
								children: [
									/* @__PURE__ */ (0, C.jsx)("span", {
										style: {
											fontFamily: "var(--cortex-font-display)",
											fontSize: "1.25rem",
											lineHeight: 1.2,
											color: "#ECE6FF"
										},
										children: e.provider ?? "not reported"
									}),
									/* @__PURE__ */ (0, C.jsx)("span", { style: { flex: 1 } }),
									/* @__PURE__ */ (0, C.jsx)("span", {
										style: {
											padding: "0 8px",
											borderRadius: "999px",
											fontFamily: "var(--cortex-font-mono)",
											fontSize: "0.6875rem",
											background: s,
											color: c
										},
										children: o
									}),
									/* @__PURE__ */ (0, C.jsx)("button", {
										type: "button",
										className: "cortex-button",
										"data-slot": "button",
										"data-variant": "quiet",
										"data-size": "small",
										onClick: () => n("providers", {
											field: "provider",
											value: e.provider ?? ""
										}),
										"aria-label": "What this provider card shows",
										children: /* @__PURE__ */ (0, C.jsx)("span", {
											className: "cortex-button__face",
											children: "?"
										})
									}),
									/* @__PURE__ */ (0, C.jsx)("button", {
										type: "button",
										className: "cortex-button",
										"data-slot": "button",
										"data-variant": "quiet",
										"data-size": "small",
										onClick: () => f(e),
										children: /* @__PURE__ */ (0, C.jsx)("span", {
											className: "cortex-button__face",
											children: "open"
										})
									})
								]
							}),
							/* @__PURE__ */ (0, C.jsxs)("span", {
								style: {
									fontFamily: "var(--cortex-font-mono)",
									fontSize: "0.6875rem",
									color: "#8A8AA8"
								},
								children: [e.source ?? "not reported", e.plan_type ? ` · ${e.plan_type}` : ""]
							}),
							/* @__PURE__ */ (0, C.jsxs)("span", {
								style: {
									display: "flex",
									flexDirection: "column",
									gap: "4px"
								},
								children: [
									/* @__PURE__ */ (0, C.jsxs)("span", {
										style: {
											display: "flex",
											alignItems: "baseline",
											gap: "8px",
											fontFamily: "var(--cortex-font-mono)",
											fontSize: "0.75rem"
										},
										children: [
											/* @__PURE__ */ (0, C.jsx)("span", {
												style: { color: "#ADA9C4" },
												children: e.bucket_name ?? e.bucket_key ?? "not reported"
											}),
											/* @__PURE__ */ (0, C.jsx)("span", { style: { flex: 1 } }),
											/* @__PURE__ */ (0, C.jsx)("span", {
												style: {
													fontSize: "1rem",
													fontVariantNumeric: "tabular-nums",
													color: r.c
												},
												children: b(e.used_percent)
											}),
											/* @__PURE__ */ (0, C.jsx)("span", {
												style: { color: "#5C5C78" },
												children: "used"
											})
										]
									}),
									/* @__PURE__ */ (0, C.jsx)("span", {
										style: {
											height: "4px",
											borderRadius: "999px",
											background: "#06060C",
											boxShadow: "inset 0 1px 2px rgba(6,6,12,0.9)"
										},
										children: /* @__PURE__ */ (0, C.jsx)("span", { style: {
											display: "block",
											height: "4px",
											borderRadius: "999px",
											width: l,
											background: a ? r.f : m.warn
										} })
									}),
									/* @__PURE__ */ (0, C.jsxs)("span", {
										style: {
											fontFamily: "var(--cortex-font-mono)",
											fontSize: "0.6875rem",
											color: "#5C5C78"
										},
										children: [
											e.resets_at_local ?? "not reported",
											" · ",
											e.captured_age_seconds == null ? d : y(e.captured_age_seconds)
										]
									})
								]
							}),
							/* @__PURE__ */ (0, C.jsx)("span", {
								style: {
									fontFamily: "var(--cortex-font-mono)",
									fontSize: "0.6875rem",
									color: "#C4A8FF"
								},
								children: "detail ›"
							})
						]
					}, `${e.provider ?? "p"}-${e.source ?? "s"}-${e.bucket_key ?? t}`);
				})
			}),
			/* @__PURE__ */ (0, C.jsxs)("div", {
				style: {
					display: "flex",
					alignItems: "center",
					gap: "8px 16px",
					flexWrap: "wrap",
					padding: "10px 14px",
					borderRadius: "3px",
					background: "linear-gradient(155deg, #06060C, #0E0E16)",
					boxShadow: "inset 0 2px 8px rgba(6,6,12,0.9), 0 1px 0 rgba(214,214,230,0.1)",
					fontFamily: "var(--cortex-font-mono)",
					fontSize: "0.75rem",
					color: "#8A8AA8"
				},
				children: [
					/* @__PURE__ */ (0, C.jsx)("span", {
						className: "cortex-row__title",
						style: { fontSize: "0.8125rem" },
						children: "Claude live limits"
					}),
					/* @__PURE__ */ (0, C.jsxs)("span", {
						className: "cortex-badge cortex-tone--frost",
						children: ["5-hour ", c.five]
					}),
					/* @__PURE__ */ (0, C.jsxs)("span", {
						className: "cortex-badge cortex-tone--frost",
						children: ["resets ", c.fiveReset]
					}),
					/* @__PURE__ */ (0, C.jsxs)("span", {
						className: "cortex-badge cortex-tone--warning",
						children: ["7-day ", c.seven]
					}),
					/* @__PURE__ */ (0, C.jsxs)("span", {
						className: "cortex-badge cortex-tone--quiet",
						children: ["resets ", c.sevenReset]
					}),
					/* @__PURE__ */ (0, C.jsxs)("span", {
						className: "cortex-badge cortex-tone--quiet",
						children: ["sampled ", c.age]
					}),
					/* @__PURE__ */ (0, C.jsx)("span", { style: { flex: 1 } }),
					/* @__PURE__ */ (0, C.jsx)("button", {
						type: "button",
						className: "cortex-button",
						"data-slot": "button",
						"data-variant": "quiet",
						"data-size": "small",
						onClick: () => n("live"),
						"aria-label": "What these limits are and where they come from",
						children: /* @__PURE__ */ (0, C.jsx)("span", {
							className: "cortex-button__face",
							children: "?"
						})
					})
				]
			})
		]
	}), /* @__PURE__ */ (0, C.jsx)(oe, {
		title: u.showcase.deck.quotas.title,
		note: u.showcase.deck.quotas.note,
		tiles: p,
		showHarness: t
	})] });
}
// src/areas/SystemArea.tsx
var ue = O.$panel_descriptions ?? {};
function de(e) {
	return e ? e === "ok" || e === "running" ? "ok" : e === "processing" ? "violet" : e === "failing" || e === "unavailable" ? "critical" : e === "stalled" || e === "degraded" ? "warning" : "quiet" : "quiet";
}
function fe({ apiData: e, showHarness: t, onOpenSource: n, onOpenModal: r }) {
	let [i, a] = (0, l.useState)("open"), [o, s] = (0, l.useState)({}), [c, f] = (0, l.useState)({}), [p, h] = (0, l.useState)(null), g = e.health, v = e["claude-token-check-alerts"], b = (0, l.useMemo)(() => v && Array.isArray(v.rows) ? v.rows : [], [v]), x = e["component-health"], S = (0, l.useMemo)(() => x && Array.isArray(x.rows) ? x.rows : [], [x]), T = [
		{
			id: "sys_services",
			label: "engine",
			value: g?.engine_state ?? "not reported",
			tone: de(g?.engine_state),
			note: g ? `mode ${g.engine_mode ?? "not reported"} · heartbeat ${y(g.engine_heartbeat_age_seconds)}` : d
		},
		{
			id: "sys_open_alerts",
			label: "open alerts",
			value: v?.available == null ? d : `${v.available} alert`,
			tone: v?.available ? "warning" : "ok",
			note: "claude-token-check-alerts"
		},
		{
			id: "sys_database",
			label: "database",
			value: g?.database ?? "not reported",
			tone: g?.ok ? "ok" : "warning",
			note: g ? `migrations ${g.migrations_applied ?? "not reported"} · open generations ${_(g.open_generations)}` : d
		},
		{
			id: "sys_node",
			label: "adapters",
			value: g?.adapters_failing == null ? d : `${g.adapters_failing} failing`,
			tone: g?.adapters_failing === 0 ? "ok" : "critical",
			note: g ? `processing ${g.adapters_processing ?? "not reported"} · unavailable ${g.adapters_unavailable ?? "not reported"}` : d
		}
	], ee = b.filter((e, t) => {
		let n = `${e.exact_model ?? "m"}-${e.alert_kind ?? "a"}-${e.observed_on ?? t}`, r = o[n];
		return i === "open" ? r !== "resolved" : r === "resolved";
	}), E = (0, l.useMemo)(() => {
		let e = {
			kind: "fields",
			sig: "sys:dbTables",
			title: u.showcase.panels.dbTables,
			units: "rows",
			range: g?.database ?? "not reported",
			help: ue.dbTables ?? "",
			harness: "ranked-bar-drill",
			fields: [
				{
					label: "database",
					value: g?.database ?? "not reported",
					color: m.text
				},
				{
					label: "migrations_applied",
					value: g?.migrations_applied == null ? d : String(g.migrations_applied),
					color: m.text
				},
				{
					label: "latest_migration",
					value: g?.latest_migration ?? "not reported",
					color: m.steelBright
				},
				{
					label: "table row counts",
					value: d,
					color: m.steelBright
				}
			]
		};
		return [{
			id: "dbTables",
			title: u.showcase.panels.dbTables,
			range: g?.database ?? "not reported",
			value: d,
			note: "db-tables view not in capture",
			valueColor: "#ECE6FF",
			help: ue.dbTables ?? "",
			example: !0,
			exampleWhy: "No db-tables capture route exists yet.",
			hasMini: !1,
			hasNums: !1,
			nums: [],
			harness: "● ranked-bar-drill",
			harnessColor: "#8A8AA8",
			spec: e,
			onInfo: () => n("dbTables"),
			onOpen: () => r(e)
		}];
	}, [
		g,
		n,
		r
	]);
	return /* @__PURE__ */ (0, C.jsxs)(C.Fragment, { children: [/* @__PURE__ */ (0, C.jsxs)("main", {
		style: {
			padding: "24px 28px 0",
			display: "flex",
			flexDirection: "column",
			gap: "20px",
			maxWidth: "1560px",
			width: "100%"
		},
		children: [
			/* @__PURE__ */ (0, C.jsx)(w, {
				title: u.screens.system.title,
				description: u.screens.system.description
			}),
			/* @__PURE__ */ (0, C.jsx)("div", {
				className: "cortex-health-grid",
				children: T.map((e) => /* @__PURE__ */ (0, C.jsxs)("div", {
					className: "cortex-health",
					"data-tone": e.tone,
					children: [
						/* @__PURE__ */ (0, C.jsxs)("div", {
							className: "cortex-health__top",
							children: [
								/* @__PURE__ */ (0, C.jsx)("span", {
									className: "cortex-health__light",
									"aria-hidden": "true"
								}),
								/* @__PURE__ */ (0, C.jsx)("span", {
									className: "cortex-health__label",
									children: e.label
								}),
								/* @__PURE__ */ (0, C.jsx)("span", { style: { flex: 1 } }),
								/* @__PURE__ */ (0, C.jsx)("button", {
									type: "button",
									className: "cortex-button",
									"data-slot": "button",
									"data-variant": "quiet",
									"data-size": "small",
									onClick: () => n(e.id),
									"aria-label": "What this health light measures",
									children: /* @__PURE__ */ (0, C.jsx)("span", {
										className: "cortex-button__face",
										children: "?"
									})
								})
							]
						}),
						/* @__PURE__ */ (0, C.jsx)("span", {
							className: "cortex-health__value",
							children: e.value
						}),
						/* @__PURE__ */ (0, C.jsx)("span", {
							className: "cortex-health__note",
							children: e.note
						})
					]
				}, e.id))
			}),
			/* @__PURE__ */ (0, C.jsxs)("section", {
				"aria-label": "Alerts",
				className: "cortex-row-list",
				children: [
					/* @__PURE__ */ (0, C.jsxs)("div", {
						style: {
							display: "flex",
							alignItems: "center",
							gap: "10px 14px",
							flexWrap: "wrap"
						},
						children: [
							/* @__PURE__ */ (0, C.jsx)("h2", {
								style: {
									margin: 0,
									fontFamily: "var(--cortex-font-display)",
									fontWeight: 400,
									fontSize: "1.5rem",
									color: "var(--cortex-panel-ink)"
								},
								children: u.showcase.sections.alerts
							}),
							/* @__PURE__ */ (0, C.jsx)("button", {
								type: "button",
								className: "cortex-button",
								"data-slot": "button",
								"data-variant": "quiet",
								"data-size": "small",
								onClick: () => n("alerts"),
								"aria-label": "What this section shows and where it comes from",
								children: /* @__PURE__ */ (0, C.jsx)("span", {
									className: "cortex-button__face",
									children: "?"
								})
							}),
							/* @__PURE__ */ (0, C.jsx)("div", {
								role: "radiogroup",
								"aria-label": "Alert status",
								"data-segmented": "true",
								className: "cortex-radio-group",
								children: ["open", "resolved"].map((e) => /* @__PURE__ */ (0, C.jsxs)("label", {
									className: "cortex-choice",
									children: [/* @__PURE__ */ (0, C.jsx)("button", {
										type: "button",
										role: "radio",
										className: "cortex-radio",
										"data-state": i === e ? "checked" : "unchecked",
										"aria-checked": i === e,
										onClick: () => a(e),
										children: /* @__PURE__ */ (0, C.jsx)("span", { className: "cortex-radio__indicator" })
									}), /* @__PURE__ */ (0, C.jsx)("span", { children: e })]
								}, e))
							}),
							/* @__PURE__ */ (0, C.jsx)("span", { style: { flex: 1 } }),
							/* @__PURE__ */ (0, C.jsxs)("span", {
								className: "cortex-tag",
								"data-tone": "warning",
								children: [v?.available == null ? d : v.available, " token-check alerts"]
							})
						]
					}),
					ee.length === 0 && /* @__PURE__ */ (0, C.jsx)("article", {
						className: "cortex-row",
						"data-plain": "",
						"data-tone": "ok",
						children: /* @__PURE__ */ (0, C.jsx)("div", {
							className: "cortex-row__main",
							children: /* @__PURE__ */ (0, C.jsx)("span", {
								className: "cortex-row__title",
								children: "Nothing here."
							})
						})
					}),
					ee.map((e, t) => {
						let n = `${e.exact_model ?? "m"}-${e.alert_kind ?? "a"}-${e.observed_on ?? t}`, r = o[n], i = !!c[n], a = r === "ack" ? "acknowledged" : r === "resolved" ? "resolved" : "new", l = r === "ack" ? "violet" : r === "resolved" ? "ok" : "sodium", u = () => f((e) => ({
							...e,
							[n]: !e[n]
						}));
						return /* @__PURE__ */ (0, C.jsx)("article", {
							className: "cortex-row",
							"data-plain": "",
							"data-tone": "warning",
							"data-open": i ? "true" : "false",
							children: /* @__PURE__ */ (0, C.jsxs)("div", {
								className: "cortex-row__main",
								children: [
									/* @__PURE__ */ (0, C.jsxs)("div", {
										className: "cortex-row__hit",
										role: "button",
										tabIndex: 0,
										onClick: u,
										onKeyDown: (e) => {
											(e.key === "Enter" || e.key === " ") && (e.preventDefault(), u());
										},
										"aria-expanded": i,
										title: i ? "Hide details" : "Show details",
										children: [
											/* @__PURE__ */ (0, C.jsxs)("div", {
												className: "cortex-row__head",
												children: [/* @__PURE__ */ (0, C.jsxs)("div", {
													className: "cortex-row__chips",
													children: [
														/* @__PURE__ */ (0, C.jsx)("span", {
															className: "cortex-tag",
															"data-tone": "warning",
															children: "▲ warning"
														}),
														/* @__PURE__ */ (0, C.jsxs)("span", {
															className: "cortex-row__title",
															style: {
																fontFamily: "var(--cortex-font-sans)",
																fontSize: "0.9375rem",
																whiteSpace: "normal"
															},
															children: [
																e.exact_model ?? "not reported",
																" · ",
																e.alert_kind ?? "not reported"
															]
														}),
														/* @__PURE__ */ (0, C.jsx)("span", {
															className: "cortex-tag",
															"data-tone": l,
															children: a
														})
													]
												}), /* @__PURE__ */ (0, C.jsxs)("span", {
													className: "cortex-row__end",
													children: [/* @__PURE__ */ (0, C.jsxs)("span", { children: ["observed ", e.observed_on ?? "not reported"] }), /* @__PURE__ */ (0, C.jsx)("span", {
														className: "cortex-row__chev",
														"aria-hidden": "true",
														children: i ? "▴" : "▾"
													})]
												})]
											}),
											/* @__PURE__ */ (0, C.jsxs)("div", {
												style: {
													display: "flex",
													flexWrap: "wrap",
													gap: "6px"
												},
												children: [
													/* @__PURE__ */ (0, C.jsx)("span", {
														className: "cortex-tag",
														"data-tone": "frost",
														children: e.alert_kind ?? "not reported"
													}),
													/* @__PURE__ */ (0, C.jsxs)("span", {
														className: "cortex-tag",
														children: ["tokenizer ", e.tokenizer_version ?? "not reported"]
													}),
													/* @__PURE__ */ (0, C.jsxs)("span", {
														className: "cortex-tag",
														children: ["text shift ", e.text_only_median_shift_tokens ?? "not reported"]
													}),
													/* @__PURE__ */ (0, C.jsxs)("span", {
														className: "cortex-tag",
														children: ["tool shift ", e.tool_call_overhead_shift_tokens ?? "not reported"]
													})
												]
											}),
											/* @__PURE__ */ (0, C.jsx)("p", {
												className: "cortex-row__body",
												children: `text_only_messages: ${_(e.text_only_messages)} (7d: ${_(e.text_only_messages_7d)}) · tool_call_median_overhead_tokens: ${_(e.tool_call_median_overhead_tokens)}`
											})
										]
									}),
									i && /* @__PURE__ */ (0, C.jsx)("div", {
										style: {
											padding: "10px 12px",
											borderRadius: "3px",
											background: "linear-gradient(155deg, var(--cortex-void), var(--cortex-background))",
											boxShadow: "var(--cortex-panel-well)",
											fontFamily: "var(--cortex-font-mono)",
											fontSize: "0.75rem",
											lineHeight: 1.6,
											color: "var(--cortex-steel-bright)",
											whiteSpace: "pre-wrap",
											overflowWrap: "anywhere"
										},
										children: JSON.stringify(e, null, 2)
									}),
									/* @__PURE__ */ (0, C.jsxs)("div", {
										className: "cortex-row__actions",
										children: [
											/* @__PURE__ */ (0, C.jsx)("button", {
												type: "button",
												className: "cortex-button",
												"data-slot": "button",
												"data-variant": "quiet",
												"data-size": "small",
												onClick: u,
												title: "Show the alert record details",
												children: /* @__PURE__ */ (0, C.jsx)("span", {
													className: "cortex-button__face",
													children: i ? "Hide journal" : "Show journal"
												})
											}),
											/* @__PURE__ */ (0, C.jsx)("span", { style: { flex: 1 } }),
											r !== "resolved" && /* @__PURE__ */ (0, C.jsxs)(C.Fragment, { children: [/* @__PURE__ */ (0, C.jsx)("button", {
												type: "button",
												className: "cortex-button",
												"data-slot": "button",
												"data-variant": "secondary",
												"data-size": "small",
												onClick: () => s((e) => ({
													...e,
													[n]: "ack"
												})),
												title: "Mark as seen; it stays open",
												children: /* @__PURE__ */ (0, C.jsx)("span", {
													className: "cortex-button__face",
													children: "Acknowledge"
												})
											}), /* @__PURE__ */ (0, C.jsx)("button", {
												type: "button",
												className: "cortex-button",
												"data-slot": "button",
												"data-variant": "primary",
												"data-size": "small",
												onClick: () => s((e) => ({
													...e,
													[n]: "resolved"
												})),
												title: "Close this alert",
												children: /* @__PURE__ */ (0, C.jsx)("span", {
													className: "cortex-button__face",
													children: "Resolve"
												})
											})] })
										]
									})
								]
							})
						}, n);
					})
				]
			}),
			/* @__PURE__ */ (0, C.jsxs)("section", {
				"aria-label": "Services",
				className: "cortex-row-list",
				children: [/* @__PURE__ */ (0, C.jsxs)("div", {
					style: {
						display: "flex",
						alignItems: "center",
						gap: "10px"
					},
					children: [
						/* @__PURE__ */ (0, C.jsx)("h2", {
							style: {
								margin: "4px 0 0",
								fontFamily: "var(--cortex-font-display)",
								fontWeight: 400,
								fontSize: "1.5rem",
								color: "var(--cortex-panel-ink)"
							},
							children: u.showcase.sections.services
						}),
						/* @__PURE__ */ (0, C.jsx)("span", { style: { flex: 1 } }),
						/* @__PURE__ */ (0, C.jsx)("button", {
							type: "button",
							className: "cortex-button",
							"data-slot": "button",
							"data-variant": "quiet",
							"data-size": "small",
							onClick: () => n("services"),
							"aria-label": "What this section shows and where it comes from",
							children: /* @__PURE__ */ (0, C.jsx)("span", {
								className: "cortex-button__face",
								children: "?"
							})
						})
					]
				}), S.map((e, t) => {
					let n = de(e.state), i = `${e.component}-${t}`, a = p?.name === i && p.act === "restart", o = p?.name === i && p.act === "stop", s = [
						["kind", e.kind ?? "not reported"],
						["last_activity_at", e.last_activity_at ?? "not reported"],
						...e.detail ? [["detail", e.detail]] : []
					];
					return /* @__PURE__ */ (0, C.jsx)("article", {
						className: "cortex-row",
						"data-plain": "",
						"data-tone": n,
						children: /* @__PURE__ */ (0, C.jsxs)("div", {
							className: "cortex-row__main",
							children: [/* @__PURE__ */ (0, C.jsx)("div", {
								className: "cortex-row__head",
								style: { alignItems: "center" },
								children: /* @__PURE__ */ (0, C.jsxs)("div", {
									className: "cortex-row__chips",
									children: [/* @__PURE__ */ (0, C.jsxs)("span", {
										className: "cortex-tag",
										"data-tone": n,
										children: ["● ", e.state ?? "not reported"]
									}), /* @__PURE__ */ (0, C.jsx)("span", {
										className: "cortex-row__title",
										style: {
											fontFamily: "var(--cortex-font-sans)",
											fontSize: "0.9375rem"
										},
										children: e.component
									})]
								})
							}), /* @__PURE__ */ (0, C.jsxs)("div", {
								style: {
									display: "flex",
									flexWrap: "wrap",
									alignItems: "center",
									gap: "6px"
								},
								children: [
									s.map(([e, t]) => /* @__PURE__ */ (0, C.jsxs)("span", {
										className: "cortex-tag",
										children: [
											/* @__PURE__ */ (0, C.jsx)("span", {
												style: { color: "var(--cortex-steel)" },
												children: e
											}),
											" ",
											t
										]
									}, e)),
									/* @__PURE__ */ (0, C.jsx)("span", { style: { flex: 1 } }),
									/* @__PURE__ */ (0, C.jsx)("button", {
										type: "button",
										className: "cortex-button",
										"data-slot": "button",
										"data-variant": "quiet",
										"data-size": "small",
										onClick: () => r({
											kind: "fields",
											sig: `lg:${i}`,
											title: `${e.component} log`,
											units: "service events",
											range: e.last_activity_at ?? "not reported",
											help: "Service log streaming is not included in the static post_api capture.",
											harness: "+ log-stream (component)",
											fields: [
												{
													label: "component",
													value: e.component,
													color: m.text
												},
												{
													label: "state",
													value: e.state ?? "not reported",
													color: m.text
												},
												{
													label: "detail",
													value: e.detail ?? "not reported",
													color: m.steelBright
												},
												{
													label: "log stream",
													value: d,
													color: m.steelBright
												}
											]
										}),
										title: "Open the last 100 events from this service",
										children: /* @__PURE__ */ (0, C.jsx)("span", {
											className: "cortex-button__face",
											children: "Log"
										})
									}),
									/* @__PURE__ */ (0, C.jsx)("button", {
										type: "button",
										className: "cortex-button",
										"data-slot": "button",
										"data-variant": "consequential",
										"data-size": "small",
										onClick: () => h(a ? null : {
											name: i,
											act: "restart"
										}),
										title: "Restart. Click again to confirm.",
										children: /* @__PURE__ */ (0, C.jsx)("span", {
											className: "cortex-button__face",
											children: a ? "Confirm restart" : "Restart"
										})
									}),
									/* @__PURE__ */ (0, C.jsx)("button", {
										type: "button",
										className: "cortex-button",
										"data-slot": "button",
										"data-variant": "destructive",
										"data-size": "small",
										onClick: () => h(o ? null : {
											name: i,
											act: "stop"
										}),
										title: "Stop. Click again to confirm.",
										children: /* @__PURE__ */ (0, C.jsx)("span", {
											className: "cortex-button__face",
											children: o ? "Confirm stop" : "Stop"
										})
									})
								]
							})]
						})
					}, i);
				})]
			})
		]
	}), /* @__PURE__ */ (0, C.jsx)(oe, {
		title: u.showcase.deck.system.title,
		note: g?.database ? `${g.database} · ${g.migrations_applied ?? "not reported"} migrations` : d,
		tiles: E,
		showHarness: t
	})] });
}
var pe = {
	$comment: "What the Palimpsest page shows. The page draws every card from this file and the route's response; it holds no data and does no maths. Each card names a route in config/api.json, the fields it shows, and how each field is formatted (FORMAT keys) and coloured (tones below). Add, move or remove a card here. What its ? dialog says is in config/sources.json under the card id.",
	status_strip: {
		route: "health",
		items: [
			{
				field: "engine_state",
				label: "engine",
				tone_by: "engine_state"
			},
			{
				field: "last_tick_at",
				label: "last tick",
				format: "text"
			},
			{
				field: "adapters_failing",
				label: "adapters failing",
				format: "count",
				tone_by: "count_alarm"
			},
			{
				field: "collectors_failing",
				label: "collectors failing",
				format: "count",
				tone_by: "count_alarm"
			},
			{
				field: "commands_pending",
				label: "commands pending",
				format: "count"
			},
			{
				field: "degraded",
				label: "degraded",
				tone_by: "degraded"
			}
		]
	},
	tones: {
		engine_state: {
			running: "ok",
			stale: "warning",
			completed: "quiet",
			failed: "critical",
			stopped: "quiet"
		},
		adapter_state: {
			idle: "quiet",
			processing: "violet",
			stalled: "warning",
			failing: "critical",
			unavailable: "critical"
		},
		freshness: {
			current: "ok",
			delayed: "warning",
			unavailable: "critical"
		},
		state: {
			ok: "ok",
			running: "ok",
			idle: "quiet",
			processing: "violet",
			stalled: "warning",
			failing: "critical",
			unavailable: "critical",
			degraded: "warning"
		},
		collector_state: {
			ok: "ok",
			degraded: "warning",
			no_reading: "warning",
			failing: "critical",
			stalled: "warning"
		},
		sweep_state: {
			active: "violet",
			stalled: "warning",
			completed: "ok",
			completed_with_failures: "warning",
			failed: "critical"
		},
		command_state: {
			pending: "warning",
			accepted: "violet",
			completed: "ok",
			failed: "critical",
			orphaned: "critical"
		},
		store_state: {
			current: "ok",
			stale: "warning",
			computed: "quiet"
		},
		is_capped: {
			true: "critical",
			false: "ok"
		},
		degraded: {
			true: "warning",
			false: "ok"
		},
		count_alarm: { 0: "ok" },
		severity: {
			critical: "critical",
			warning: "warning",
			info: "frost"
		},
		window_state: {
			active: "violet",
			quiet: "quiet",
			capture_gap: "warning",
			week_reset: "frost"
		},
		coverage_state: {
			complete: "ok",
			partial: "warning"
		}
	},
	screens: [
		{
			id: "usage",
			title: "Usage",
			description: "Tokens and activity across every indexed source, as v7 serves them.",
			cards: [
				{
					id: "usage_store",
					kind: "facts",
					route: "usage-daily-state",
					title: "Usage store",
					items: [
						{
							field: "store_state",
							label: "state",
							tone_by: "store_state"
						},
						{
							field: "refreshed_age_seconds",
							label: "refreshed",
							format: "age"
						},
						{
							field: "usage_rows",
							label: "rows",
							format: "count",
							tone: "violet"
						},
						{
							field: "token_days",
							label: "days",
							format: "count",
							tone: "violet"
						}
					]
				},
				{
					id: "cost",
					kind: "not_reported",
					title: "Est. generation cost",
					tone: "sodium",
					note: "needs a price table"
				},
				{
					id: "cache",
					kind: "not_reported",
					title: "Cache savings",
					tone: "ok",
					note: "needs a price table"
				},
				{
					id: "ledger",
					kind: "table",
					width: "full",
					route: "usage-daily",
					title: "Daily ledger",
					columns: [
						{
							field: "local_date",
							label: "date"
						},
						{
							field: "source",
							label: "source",
							chip: !0
						},
						{
							field: "provider",
							label: "provider",
							chip: !0
						},
						{
							field: "exact_model",
							label: "model"
						},
						{
							field: "project",
							label: "project"
						},
						{
							field: "events",
							label: "events",
							format: "count",
							tone: "violet"
						},
						{
							field: "tracked_tokens",
							label: "tracked",
							format: "tokens",
							tone: "frost"
						},
						{
							field: "total_tokens",
							label: "total",
							format: "tokens",
							tone: "frost"
						}
					]
				},
				{
					id: "blocks",
					kind: "bar",
					route: "block-composition",
					title: "Block composition",
					x_field: "block_type",
					y_field: "blocks",
					y_format: "count",
					tone: "violet"
				},
				{
					id: "agents",
					kind: "table",
					route: "agent-usage-daily",
					title: "Usage by agent",
					columns: [
						{
							field: "local_date",
							label: "date"
						},
						{
							field: "agent_label",
							label: "agent"
						},
						{
							field: "source",
							label: "source",
							chip: !0
						},
						{
							field: "sessions",
							label: "sessions",
							format: "count",
							tone: "violet"
						},
						{
							field: "total_tokens",
							label: "total",
							format: "tokens",
							tone: "frost"
						},
						{
							field: "output_share_percent",
							label: "output %",
							format: "percent"
						}
					]
				},
				{
					id: "tools",
					kind: "table",
					route: "agent-activity-windows",
					title: "Agent activity, last hour",
					columns: [
						{
							field: "agent_label",
							label: "agent"
						},
						{
							field: "window_minutes",
							label: "window",
							format: "minutes"
						},
						{
							field: "tool_calls",
							label: "tool calls",
							format: "count",
							tone: "violet"
						},
						{
							field: "usage_events",
							label: "events",
							format: "count",
							tone: "violet"
						},
						{
							field: "tokens_per_minute",
							label: "tokens/min",
							format: "tokens",
							tone: "frost"
						},
						{
							field: "last_activity_local",
							label: "last"
						}
					]
				}
			]
		},
		{
			id: "quotas",
			title: "Quotas",
			description: "Provider quota buckets, live limits and Claude cap forensics.",
			cards: [
				{
					id: "providers",
					kind: "tiles",
					width: "full",
					route: "provider-usage-latest",
					title: "Provider quota buckets",
					title_fields: ["provider", "bucket_name"],
					value_field: "used_percent",
					value_format: "percent",
					meter_field: "used_percent",
					tone_by: ["is_capped", "is_capped"],
					tags: [{
						field: "resets_at_local",
						label: "resets"
					}, {
						field: "captured_age_seconds",
						label: "captured",
						format: "age"
					}]
				},
				{
					id: "live",
					kind: "facts",
					route: "claude-rate-limits-live",
					title: "Claude live limits",
					items: [
						{
							field: "five_hour_used_percentage",
							label: "5-hour",
							format: "percent",
							tone: "frost"
						},
						{
							field: "five_hour_resets_at_local",
							label: "resets"
						},
						{
							field: "seven_day_used_percentage",
							label: "7-day",
							format: "percent",
							tone: "warning"
						},
						{
							field: "seven_day_resets_at_local",
							label: "resets"
						},
						{
							field: "sampled_age_seconds",
							label: "sampled",
							format: "age"
						}
					]
				},
				{
					id: "codexLive",
					kind: "facts",
					route: "codex-rate-limits-live",
					title: "Codex live limits",
					items: [
						{
							field: "rate_limit_plan_type",
							label: "plan"
						},
						{
							field: "rate_limit_primary_used_percent",
							label: "primary",
							format: "percent",
							tone: "frost"
						},
						{
							field: "rate_limit_primary_resets_at_local",
							label: "resets"
						},
						{
							field: "rate_limit_secondary_used_percent",
							label: "secondary",
							format: "percent",
							tone: "warning"
						},
						{
							field: "rate_limit_secondary_resets_at_local",
							label: "resets"
						},
						{
							field: "sampled_age_seconds",
							label: "sampled",
							format: "age"
						}
					]
				},
				{
					id: "capTrend",
					kind: "line",
					width: "full",
					route: "cap-forensics-daily",
					title: "Claude weekly gauge by day",
					x_field: "local_date",
					y_fields: [{
						field: "anthropic_week_percent_end",
						label: "gauge at day end",
						tone: "warning"
					}, {
						field: "anthropic_week_percent_gain",
						label: "gain that day",
						tone: "frost"
					}],
					y_format: "percent"
				},
				{
					id: "capacity",
					kind: "bar",
					route: "cap-forensics-weekly",
					title: "Implied week capacity",
					x_field: "week_start_local_date",
					y_field: "implied_week_capacity_tokens",
					y_format: "tokens",
					tone: "frost"
				},
				{
					id: "windows",
					kind: "table",
					route: "provider-quota-capture-gaps",
					title: "Capture gaps",
					columns: [
						{
							field: "provider",
							label: "provider",
							chip: !0
						},
						{
							field: "gap_started_local",
							label: "from"
						},
						{
							field: "gap_ended_local",
							label: "to"
						},
						{
							field: "gap_seconds",
							label: "length",
							format: "duration",
							tone: "warning"
						}
					]
				}
			]
		},
		{
			id: "archive",
			title: "Archive",
			description: "What each corpus lane holds, and the indexed Cortex sessions.",
			cards: [{
				id: "count_conversations",
				kind: "table",
				route: "corpus-coverage",
				title: "Corpus coverage",
				columns: [
					{
						field: "source",
						label: "lane",
						chip: !0
					},
					{
						field: "files",
						label: "files",
						format: "count",
						tone: "violet"
					},
					{
						field: "records",
						label: "records",
						format: "count",
						tone: "violet"
					},
					{
						field: "first_local_date",
						label: "first"
					},
					{
						field: "last_local_date",
						label: "last"
					}
				]
			}, {
				id: "convs",
				kind: "table",
				width: "full",
				route: "corpus-cortex-sessions",
				title: "Cortex sessions",
				columns: [
					{
						field: "first_local_date",
						label: "date"
					},
					{
						field: "last_model",
						label: "model"
					},
					{
						field: "messages",
						label: "messages",
						format: "count",
						tone: "violet"
					},
					{
						field: "compactions",
						label: "compactions",
						format: "count"
					},
					{
						field: "total_tokens",
						label: "tokens",
						format: "tokens",
						tone: "frost"
					},
					{
						field: "source_cost_usd",
						label: "cost (as the stream reported it)",
						format: "usd",
						tone: "sodium"
					}
				]
			}]
		},
		{
			id: "pipeline",
			title: "Pipeline",
			description: "Every source Palimpsest reads, its sweeps, commands and failures.",
			cards: [
				{
					id: "adapterTile",
					kind: "tiles",
					width: "full",
					route: "adapter-status",
					title: "Source adapters",
					title_fields: ["source"],
					value_field: "percent_done",
					value_format: "percent",
					meter_field: "percent_done",
					tone_by: ["freshness", "freshness"],
					tags: [
						{
							field: "adapter_state",
							tone_by: "adapter_state"
						},
						{
							field: "freshness",
							tone_by: "freshness"
						},
						{
							field: "last_failure_at",
							label: "last failure"
						}
					]
				},
				{
					id: "collectors",
					kind: "tiles",
					width: "full",
					route: "collector-status",
					title: "Collectors",
					title_fields: ["collector"],
					value_field: "collector_state",
					tone_by: ["collector_state", "collector_state"],
					tags: [
						{
							field: "freshness",
							tone_by: "freshness"
						},
						{
							field: "since_capture_seconds",
							label: "captured",
							format: "age"
						},
						{
							field: "consecutive_failures",
							label: "failures",
							format: "count"
						}
					]
				},
				{
					id: "audit",
					kind: "table",
					width: "full",
					route: "sweeps",
					title: "Sweeps",
					columns: [
						{
							field: "source",
							label: "source",
							chip: !0
						},
						{
							field: "trigger",
							label: "trigger"
						},
						{
							field: "sweep_state",
							label: "state",
							tone_by: "sweep_state"
						},
						{
							field: "files_done",
							label: "files",
							format: "count",
							tone: "violet"
						},
						{
							field: "rows_inserted",
							label: "rows",
							format: "count",
							tone: "violet"
						},
						{
							field: "files_failed",
							label: "failed",
							format: "count"
						},
						{
							field: "duration_seconds",
							label: "took",
							format: "duration"
						}
					]
				},
				{
					id: "commands",
					kind: "table",
					route: "engine-commands",
					title: "Engine commands",
					columns: [
						{
							field: "command",
							label: "command"
						},
						{
							field: "source",
							label: "source",
							chip: !0
						},
						{
							field: "command_state",
							label: "state",
							tone_by: "command_state"
						},
						{
							field: "requested_at",
							label: "requested"
						},
						{
							field: "rows_inserted",
							label: "rows",
							format: "count"
						}
					]
				},
				{
					id: "failures",
					kind: "table",
					route: "ingest-failures",
					title: "Ingest failures",
					columns: [
						{
							field: "source",
							label: "source",
							chip: !0
						},
						{
							field: "failed_at",
							label: "when"
						},
						{
							field: "reason",
							label: "reason"
						}
					]
				}
			]
		},
		{
			id: "system",
			title: "System",
			description: "Health, components, alerts and engine runs.",
			cards: [
				{
					id: "health",
					kind: "facts",
					width: "full",
					route: "health",
					title: "Health",
					items: [
						{
							field: "engine_state",
							label: "engine",
							tone_by: "engine_state"
						},
						{
							field: "engine_heartbeat_age_seconds",
							label: "heartbeat",
							format: "age"
						},
						{
							field: "degraded",
							label: "degraded",
							tone_by: "degraded"
						},
						{
							field: "adapters_processing",
							label: "adapters processing",
							format: "count",
							tone: "violet"
						},
						{
							field: "adapters_failing",
							label: "adapters failing",
							format: "count",
							tone_by: "count_alarm"
						},
						{
							field: "collectors_failing",
							label: "collectors failing",
							format: "count",
							tone_by: "count_alarm"
						},
						{
							field: "commands_orphaned",
							label: "commands orphaned",
							format: "count",
							tone_by: "count_alarm"
						},
						{
							field: "migrations_applied",
							label: "migrations",
							format: "count"
						},
						{
							field: "latest_migration",
							label: "latest"
						}
					]
				},
				{
					id: "sys_services",
					kind: "tiles",
					width: "full",
					route: "component-health",
					title: "Components",
					title_fields: ["component"],
					value_field: "state",
					tone_by: ["state", "state"],
					tags: [{ field: "kind" }, {
						field: "last_activity_at",
						label: "last"
					}]
				},
				{
					id: "alerts",
					kind: "table",
					route: "claude-alerts",
					title: "Claude alerts",
					count_from: "available",
					columns: [
						{
							field: "alert_kind",
							label: "kind",
							chip: !0
						},
						{
							field: "severity",
							label: "severity",
							tone_by: "severity"
						},
						{
							field: "project",
							label: "project"
						},
						{
							field: "observed_at",
							label: "when"
						}
					]
				},
				{
					id: "tokenAlerts",
					kind: "table",
					route: "claude-token-check-alerts",
					title: "Token-check alerts",
					count_from: "available",
					columns: [
						{
							field: "exact_model",
							label: "model"
						},
						{
							field: "alert_kind",
							label: "kind",
							chip: !0
						},
						{
							field: "text_only_median_shift_tokens",
							label: "shift",
							format: "tokens",
							tone: "warning"
						},
						{
							field: "observed_on",
							label: "on"
						}
					]
				},
				{
					id: "sys_node",
					kind: "table",
					route: "engine-runs",
					title: "Engine runs",
					columns: [
						{
							field: "run_id",
							label: "run"
						},
						{
							field: "engine_state",
							label: "state",
							tone_by: "engine_state"
						},
						{
							field: "started_at",
							label: "started"
						},
						{
							field: "engine_version",
							label: "version"
						},
						{
							field: "sweeps",
							label: "sweeps",
							format: "count",
							tone: "violet"
						}
					]
				}
			]
		}
	],
	showcase: {
		routes: [
			"usage-summary",
			"usage-daily-by-source",
			"usage-lanes",
			"usage-daily-state",
			"projects",
			"adapter-status",
			"engine-runs",
			"provider-usage-latest",
			"claude-rate-limits-live",
			"health",
			"component-health",
			"sweeps",
			"agent-sessions",
			"claude-context-sessions",
			"claude-token-check-alerts",
			"usage-calendar",
			"usage-flow",
			"usage-model-streams",
			"usage-models",
			"usage-model-prices",
			"usage-daily-by-lane",
			"usage-cost-by-provider"
		],
		capture_ranges: {
			"usage-flow": {
				from: "2026-10-20",
				to: "2026-11-19"
			},
			"usage-model-streams": {
				from: "2026-10-20",
				to: "2026-11-19"
			},
			"usage-models": {
				from: "2026-10-20",
				to: "2026-11-19"
			},
			"usage-daily-by-lane": {
				from: "2026-10-20",
				to: "2026-11-19"
			},
			"usage-cost-by-provider": {
				from: "2026-10-20",
				to: "2026-11-19"
			}
		}
	}
}, me = {
	$comment: "Chart presentation of captured rows. Dates and values are copied, not calculated.",
	"usage-daily-by-lane": {
		returned: 155,
		available: 155,
		complete: !0,
		range: {
			from: "2026-10-20",
			to: "2026-11-19"
		},
		series: [
			{
				name: "anthropic / claude_code",
				dates: /* @__PURE__ */ "2026-10-20.2026-10-21.2026-10-22.2026-10-23.2026-10-24.2026-10-25.2026-10-26.2026-10-27.2026-10-28.2026-10-29.2026-10-30.2026-10-31.2026-11-01.2026-11-02.2026-11-03.2026-11-04.2026-11-05.2026-11-06.2026-11-07.2026-11-08.2026-11-09.2026-11-10.2026-11-11.2026-11-12.2026-11-13.2026-11-14.2026-11-15.2026-11-16.2026-11-17.2026-11-18.2026-11-19".split("."),
				values: [
					7292833,
					7961566,
					1308675,
					0,
					0,
					3117848,
					2032709,
					12500223,
					2259061,
					7159535,
					828204,
					2746834,
					14782022,
					3426826,
					2516655,
					1269194,
					1119002,
					35725,
					0,
					4299419,
					4175222,
					7414267,
					7022094,
					3883932,
					2879564,
					3944485,
					6653095,
					10303335,
					2747854,
					1987860,
					1018346
				]
			},
			{
				name: "deepseek / claude_code",
				dates: /* @__PURE__ */ "2026-10-20.2026-10-21.2026-10-22.2026-10-23.2026-10-24.2026-10-25.2026-10-26.2026-10-27.2026-10-28.2026-10-29.2026-10-30.2026-10-31.2026-11-01.2026-11-02.2026-11-03.2026-11-04.2026-11-05.2026-11-06.2026-11-07.2026-11-08.2026-11-09.2026-11-10.2026-11-11.2026-11-12.2026-11-13.2026-11-14.2026-11-15.2026-11-16.2026-11-17.2026-11-18.2026-11-19".split("."),
				values: [
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					1184326,
					15060078,
					9148838,
					9347239,
					7591613,
					null,
					null,
					null,
					4583676,
					null,
					null,
					null,
					null,
					null
				]
			},
			{
				name: "google / gemini",
				dates: /* @__PURE__ */ "2026-10-20.2026-10-21.2026-10-22.2026-10-23.2026-10-24.2026-10-25.2026-10-26.2026-10-27.2026-10-28.2026-10-29.2026-10-30.2026-10-31.2026-11-01.2026-11-02.2026-11-03.2026-11-04.2026-11-05.2026-11-06.2026-11-07.2026-11-08.2026-11-09.2026-11-10.2026-11-11.2026-11-12.2026-11-13.2026-11-14.2026-11-15.2026-11-16.2026-11-17.2026-11-18.2026-11-19".split("."),
				values: [
					null,
					20556271,
					12407730,
					123007,
					4464391,
					null,
					null,
					null,
					null,
					null,
					2186048,
					22305764,
					5684147,
					null,
					null,
					2736824,
					2597481,
					243570,
					860944,
					15860403,
					18265036,
					null,
					null,
					null,
					null,
					null,
					null,
					4885642,
					16654586,
					23249094,
					null
				]
			},
			{
				name: "openai / codex",
				dates: /* @__PURE__ */ "2026-10-20.2026-10-21.2026-10-22.2026-10-23.2026-10-24.2026-10-25.2026-10-26.2026-10-27.2026-10-28.2026-10-29.2026-10-30.2026-10-31.2026-11-01.2026-11-02.2026-11-03.2026-11-04.2026-11-05.2026-11-06.2026-11-07.2026-11-08.2026-11-09.2026-11-10.2026-11-11.2026-11-12.2026-11-13.2026-11-14.2026-11-15.2026-11-16.2026-11-17.2026-11-18.2026-11-19".split("."),
				values: [
					23184414,
					15446759,
					10737814,
					33090274,
					13561084,
					26080717,
					32664099,
					9749623,
					10264124,
					22133590,
					4725146,
					8843102,
					4135348,
					17104102,
					28474828,
					15552440,
					19589077,
					22250529,
					20473979,
					14932478,
					27498367,
					3971012,
					2772158,
					1243706,
					null,
					null,
					null,
					null,
					null,
					11664328,
					4949373
				]
			},
			{
				name: "xai / grok",
				dates: /* @__PURE__ */ "2026-10-20.2026-10-21.2026-10-22.2026-10-23.2026-10-24.2026-10-25.2026-10-26.2026-10-27.2026-10-28.2026-10-29.2026-10-30.2026-10-31.2026-11-01.2026-11-02.2026-11-03.2026-11-04.2026-11-05.2026-11-06.2026-11-07.2026-11-08.2026-11-09.2026-11-10.2026-11-11.2026-11-12.2026-11-13.2026-11-14.2026-11-15.2026-11-16.2026-11-17.2026-11-18.2026-11-19".split("."),
				values: [
					null,
					null,
					null,
					159228,
					null,
					null,
					null,
					167484,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null
				]
			}
		]
	},
	"usage-cost-by-provider": {
		returned: 155,
		available: 155,
		complete: !0,
		range: {
			from: "2026-10-20",
			to: "2026-11-19"
		},
		series: [
			{
				name: "anthropic",
				dates: /* @__PURE__ */ "2026-10-20.2026-10-21.2026-10-22.2026-10-23.2026-10-24.2026-10-25.2026-10-26.2026-10-27.2026-10-28.2026-10-29.2026-10-30.2026-10-31.2026-11-01.2026-11-02.2026-11-03.2026-11-04.2026-11-05.2026-11-06.2026-11-07.2026-11-08.2026-11-09.2026-11-10.2026-11-11.2026-11-12.2026-11-13.2026-11-14.2026-11-15.2026-11-16.2026-11-17.2026-11-18.2026-11-19".split("."),
				values: [
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null
				]
			},
			{
				name: "deepseek",
				dates: /* @__PURE__ */ "2026-10-20.2026-10-21.2026-10-22.2026-10-23.2026-10-24.2026-10-25.2026-10-26.2026-10-27.2026-10-28.2026-10-29.2026-10-30.2026-10-31.2026-11-01.2026-11-02.2026-11-03.2026-11-04.2026-11-05.2026-11-06.2026-11-07.2026-11-08.2026-11-09.2026-11-10.2026-11-11.2026-11-12.2026-11-13.2026-11-14.2026-11-15.2026-11-16.2026-11-17.2026-11-18.2026-11-19".split("."),
				values: [
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null
				]
			},
			{
				name: "google",
				dates: /* @__PURE__ */ "2026-10-20.2026-10-21.2026-10-22.2026-10-23.2026-10-24.2026-10-25.2026-10-26.2026-10-27.2026-10-28.2026-10-29.2026-10-30.2026-10-31.2026-11-01.2026-11-02.2026-11-03.2026-11-04.2026-11-05.2026-11-06.2026-11-07.2026-11-08.2026-11-09.2026-11-10.2026-11-11.2026-11-12.2026-11-13.2026-11-14.2026-11-15.2026-11-16.2026-11-17.2026-11-18.2026-11-19".split("."),
				values: [
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null
				]
			},
			{
				name: "openai",
				dates: /* @__PURE__ */ "2026-10-20.2026-10-21.2026-10-22.2026-10-23.2026-10-24.2026-10-25.2026-10-26.2026-10-27.2026-10-28.2026-10-29.2026-10-30.2026-10-31.2026-11-01.2026-11-02.2026-11-03.2026-11-04.2026-11-05.2026-11-06.2026-11-07.2026-11-08.2026-11-09.2026-11-10.2026-11-11.2026-11-12.2026-11-13.2026-11-14.2026-11-15.2026-11-16.2026-11-17.2026-11-18.2026-11-19".split("."),
				values: [
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null
				]
			},
			{
				name: "xai",
				dates: /* @__PURE__ */ "2026-10-20.2026-10-21.2026-10-22.2026-10-23.2026-10-24.2026-10-25.2026-10-26.2026-10-27.2026-10-28.2026-10-29.2026-10-30.2026-10-31.2026-11-01.2026-11-02.2026-11-03.2026-11-04.2026-11-05.2026-11-06.2026-11-07.2026-11-08.2026-11-09.2026-11-10.2026-11-11.2026-11-12.2026-11-13.2026-11-14.2026-11-15.2026-11-16.2026-11-17.2026-11-18.2026-11-19".split("."),
				values: [
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null,
					null
				]
			}
		]
	}
}, he = O.$showcase_cards ?? {}, ge = O.$panel_descriptions ?? {}, P = pe.showcase.capture_ranges, F = me;
function _e(e) {
	let t = he[e];
	return !(!t || t.status !== "proposed" && t.wired !== !1);
}
function ve(e) {
	let t = he[e];
	return t ? t.status === "proposed" ? "No route sends this yet. Example data." : "Route exists; this card still shows placeholder values." : "";
}
function ye(e) {
	return e?.range ? `${e.range.from} → ${e.range.to}` : "captured range not reported";
}
function be(e, t = {}) {
	return {
		t: e,
		color: t.color ?? "#D6D6E6",
		align: t.align ?? "left",
		bg: t.bg ?? "transparent",
		pad: t.bg ? "0 8px" : "0"
	};
}
function xe({ apiData: e, range: t, onRange: n, srcOff: r, onToggleSource: i, project: a, onProject: o, showHarness: s, onOpenSource: c, onOpenModal: f }) {
	let p = e["usage-summary"], y = p && !p.error && p.rows ? p.rows[0] : null, b = e.projects, x = (0, l.useMemo)(() => b && Array.isArray(b.rows) ? b.rows : [], [b]), S = e["usage-calendar"], T = (0, l.useMemo)(() => S && Array.isArray(S.rows) ? S.rows : [], [S]), ee = e["usage-flow"], E = (0, l.useMemo)(() => ee && Array.isArray(ee.rows) ? ee.rows : [], [ee]), D = e["usage-model-streams"], O = (0, l.useMemo)(() => D && Array.isArray(D.rows) ? D.rows : [], [D]), k = e["usage-models"], A = (0, l.useMemo)(() => k && Array.isArray(k.rows) ? k.rows : [], [k]), j = e["usage-daily"], te = (0, l.useMemo)(() => j && Array.isArray(j.rows) ? j.rows : [], [j]), M = F["usage-daily-by-lane"], N = F["usage-cost-by-provider"], ne = M?.series ?? [], re = (0, l.useMemo)(() => ["all projects", ...x.map((e) => e.project).filter((e) => typeof e == "string" && e.length > 0)], [x]), ie = y?.from_date && y?.to_date ? `${y.from_date} → ${y.to_date}` : d, se = u.showcase.panels.trend.replace("{days}", String(y?.calendar_days ?? t)), ce = (0, l.useMemo)(() => {
		let e = ne.map((e, t) => ({
			entry: e,
			color: h[t % h.length]
		})).filter(({ entry: e }) => !r[e.name]).map(({ entry: e, color: t }) => ({
			name: e.name,
			color: t,
			data: e.values
		})), t = Object.keys(r).filter((e) => r[e]).join(",");
		return {
			kind: "area",
			stack: !0,
			sig: `hero:${ne.length}:${t}`,
			title: se,
			units: "tokens",
			help: ge.trend ?? "",
			harness: "area-trend-drill",
			range: ye(M),
			cats: ne[0]?.dates ?? [],
			series: e,
			returned: M?.returned ?? null
		};
	}, [
		ne,
		r,
		se,
		M
	]), le = (0, l.useMemo)(() => {
		let e = (M?.series ?? []).map((e, t) => ({
			name: e.name,
			color: h[t % h.length],
			data: e.values
		})), t = (N?.series ?? []).map((e, t) => ({
			name: e.name,
			color: h[t % h.length],
			data: e.values
		})), n = [...new Set(E.map((e) => e.source ?? "not reported"))], r = [...new Set(E.map((e) => e.exact_model ?? "not reported"))], i = P["usage-flow"] ? `${P["usage-flow"].from} → ${P["usage-flow"].to}` : "captured range not reported", a = P["usage-model-streams"] ? `${P["usage-model-streams"].from} → ${P["usage-model-streams"].to}` : "captured range not reported", o = P["usage-models"] ? `${P["usage-models"].from} → ${P["usage-models"].to}` : "captured range not reported", s = T.map((e) => [
			e.local_date,
			e.intensity_band,
			e.tracked_tokens
		]), c = T.length > 0 ? [T[0].local_date, T[T.length - 1].local_date] : [];
		return {
			daily: {
				kind: "hstack",
				sig: "daily:series",
				title: u.showcase.panels.daily,
				units: "tokens",
				help: ge.daily ?? "",
				harness: "stacked-bar-drill",
				range: ye(M),
				cats: M?.series?.[0]?.dates ?? [],
				series: e,
				returned: M?.returned ?? null
			},
			cost: {
				kind: "area",
				sig: "cost:series",
				title: u.showcase.panels.cost,
				units: "USD",
				fmt: v,
				help: ge.cost ?? "",
				harness: "area-trend-drill",
				range: ye(N),
				cats: N?.series?.[0]?.dates ?? [],
				series: t,
				returned: N?.returned ?? null
			},
			models: {
				kind: "hbars",
				sig: `models:${A.length}`,
				title: u.showcase.panels.models,
				units: "USD",
				fmt: v,
				help: ge.models ?? "",
				harness: "ranked-bar-drill",
				range: o,
				cats: A.map((e) => e.exact_model ?? "not reported"),
				values: A.map((e) => e.cost_usd),
				returned: k?.returned ?? null
			},
			flow: {
				kind: "sankey",
				sig: `flow:${E.length}`,
				title: u.showcase.panels.flow,
				units: "tokens",
				help: ge.flow ?? "",
				harness: "sankey",
				range: i,
				nodes: [...n.map((e, t) => ({
					name: e,
					itemStyle: { color: h[t % h.length] }
				})), ...r.map((e) => ({ name: e }))],
				links: E.map((e) => ({
					source: e.source ?? "not reported",
					target: e.exact_model ?? "not reported",
					value: e.tracked_tokens
				})),
				returned: ee?.returned ?? null
			},
			calendar: {
				kind: "calendar",
				sig: `calendar:${T.length}`,
				title: u.showcase.panels.calendar,
				units: "tokens",
				help: ge.calendar ?? "",
				harness: "calendar-heatmap",
				range: "13 weeks",
				height: "300px",
				points: s,
				max: 4,
				calRange: c,
				returned: S?.returned ?? null
			},
			streams: {
				kind: "river",
				sig: `streams:${O.length}`,
				title: u.showcase.panels.streams,
				units: "tokens",
				help: ge.streams ?? "",
				harness: "streamgraph",
				range: a,
				points: O.map((e) => [
					e.local_date,
					e.tracked_tokens,
					e.exact_model ?? "not reported"
				]),
				returned: D?.returned ?? null
			},
			blocks: {
				kind: "fields",
				sig: "blocks:nr",
				title: u.showcase.panels.blocks,
				units: "blocks",
				help: ge.blocks ?? "",
				harness: "rose-drill",
				range: ie,
				fields: [{
					label: "block composition",
					value: d,
					color: m.steelBright
				}]
			},
			tools: {
				kind: "fields",
				sig: "tools:nr",
				title: u.showcase.panels.tools,
				units: "%",
				help: ge.tools ?? "",
				harness: "ring-gauge-drill",
				range: ie,
				fields: [{
					label: "tool outcomes",
					value: d,
					color: m.steelBright
				}]
			},
			hooks: {
				kind: "fields",
				sig: "hooks:nr",
				title: u.showcase.panels.hooks,
				units: "fires",
				help: ge.hooks ?? "",
				harness: "metric-drill",
				range: ie,
				fields: [{
					label: "hook activity",
					value: d,
					color: m.steelBright
				}]
			},
			agents: {
				kind: "fields",
				sig: "agents:nr",
				title: u.showcase.panels.agents,
				units: "dispatches",
				help: ge.agents ?? "",
				harness: "row-detail-drill",
				range: ie,
				fields: [{
					label: "agent dispatch",
					value: d,
					color: m.steelBright
				}]
			},
			projects: {
				kind: "hbars",
				sig: `projects:${x.length}`,
				title: u.showcase.panels.projects,
				units: "tokens",
				help: ge.projects ?? "",
				harness: "ranked-bar-drill",
				range: ie,
				cats: x.map((e) => e.project ?? "not reported"),
				values: x.map((e) => e.tracked_tokens ?? null),
				returned: b?.returned ?? null
			},
			ledger: {
				kind: "table",
				sig: `ledger:${te.length}`,
				title: u.showcase.panels.ledger,
				units: "tokens · events · USD",
				help: ge.ledger ?? "",
				harness: "+ ledger-table",
				range: ie,
				returned: j?.returned ?? null,
				grid: "minmax(90px,1fr) minmax(90px,1fr) minmax(70px,0.7fr) minmax(80px,0.8fr) minmax(90px,1fr)",
				cols: [
					{
						label: "day",
						align: "left"
					},
					{
						label: "tokens",
						align: "right"
					},
					{
						label: "events",
						align: "right"
					},
					{
						label: "est. cost",
						align: "right"
					},
					{
						label: "source",
						align: "right"
					}
				],
				rows: te.slice(0, 60).map((e, t) => ({
					bg: t % 2 ? "transparent" : "rgba(31,31,43,0.35)",
					stripe: "none",
					cells: [
						be(e.local_date ?? "not reported"),
						be(g(e.tracked_tokens), { align: "right" }),
						be(_(e.events), {
							align: "right",
							color: m.steelBright
						}),
						be(v(e.cost_usd), { align: "right" }),
						be(e.source ?? "not reported", {
							align: "right",
							color: m.steelBright
						})
					]
				}))
			},
			cache: {
				kind: "fields",
				sig: "cache:nr",
				title: u.showcase.panels.cache,
				units: "USD",
				help: ge.cache ?? "",
				harness: "area-trend-drill",
				range: ie,
				fields: [{
					label: "cache_savings_usd",
					value: v(y?.cache_savings_usd),
					color: m.text
				}, {
					label: "cache_read_tokens",
					value: g(y?.cache_read_tokens),
					color: m.steelBright
				}]
			}
		};
	}, [
		M,
		N,
		E,
		ee,
		O,
		D,
		A,
		k,
		T,
		S,
		x,
		b,
		te,
		j,
		ie,
		y
	]), ue = (0, l.useMemo)(() => {
		let e = T.find((e) => e.is_busiest_day), t = A.find((e) => e.cost_usd != null && e.cost_rank === 1), n = x[0], r = te[0], i = {
			daily: [M?.returned == null ? d : _(M.returned), u.showcase.daily_records],
			cost: [d, u.showcase.cost_unavailable],
			models: [t ? v(t.cost_usd) : d, t ? t.exact_model ?? "not reported" : "model prices not reported"],
			flow: [ee?.returned == null ? d : _(ee.returned), u.showcase.flow_records],
			calendar: [e?.busiest_day_tracked_tokens == null ? d : g(e.busiest_day_tracked_tokens), e ? `busiest day · ${e.local_date}` : "captured calendar unavailable"],
			streams: [D?.returned == null ? d : _(D.returned), u.showcase.stream_records],
			blocks: [d, "blocks not in capture"],
			tools: [d, "tool outcomes not in capture"],
			hooks: ["", ""],
			agents: [d, "agent dispatches not in capture"],
			projects: [n?.project ?? "not reported", n?.tracked_tokens == null ? d : `${g(n.tracked_tokens)} tokens`],
			ledger: [r?.tracked_tokens == null ? d : g(r.tracked_tokens), r?.local_date ? `latest · ${r.local_date}` : d]
		}, a = [
			{
				label: "fires",
				value: d,
				color: m.text,
				stripe: "#2A2A3A"
			},
			{
				label: "context",
				value: d,
				color: m.text,
				stripe: "#2A2A3A"
			},
			{
				label: "▲ blocked",
				value: d,
				color: m.warn,
				stripe: m.warn
			},
			{
				label: "◆ errors",
				value: d,
				color: m.critBright,
				stripe: m.crit
			}
		];
		return [
			"daily",
			"cost",
			"models",
			"flow",
			"calendar",
			"streams",
			"blocks",
			"tools",
			"hooks",
			"agents",
			"projects",
			"ledger"
		].map((e) => {
			let t = le[e], n = i[e] ?? ["not reported", ""], r = t.harness.startsWith("+"), o = e === "cost" ? "costProv" : e, s = !["fields", "table"].includes(t.kind), l = t.kind === "table" ? (t.rows ?? []).slice(0, 4).map((e) => ({
				label: e.cells[0]?.t ?? "not reported",
				value: e.cells[1]?.t ?? "not reported",
				color: m.text,
				stripe: "#2A2A3A"
			})) : [];
			return {
				id: e,
				title: t.title.replace(/ · \d+ days$/, ""),
				range: e === "calendar" ? "13 weeks" : t.range ?? "not reported",
				value: e === "hooks" ? "" : n[0],
				note: e === "hooks" ? "" : n[1],
				valueColor: n[2] ?? "#ECE6FF",
				help: t.help,
				example: _e(o),
				exampleWhy: ve(o),
				hasMini: e !== "hooks" && s,
				hasNums: e === "hooks" || t.kind === "table",
				nums: e === "hooks" ? a : l,
				harness: r ? `${t.harness} (new harness)` : `● ${t.harness}`,
				harnessColor: r ? "#C4A8FF" : "#8A8AA8",
				spec: t,
				onInfo: () => c(o),
				onOpen: () => f(t)
			};
		});
	}, [
		le,
		T,
		A,
		x,
		te,
		M,
		ee,
		D,
		c,
		f
	]), de = [
		{
			id: "cost",
			tone: y?.cost_usd == null ? "quiet" : "sodium",
			example: _e("cost"),
			label: u.showcase.headings.cost,
			value: y?.cost_usd == null ? d : v(y.cost_usd),
			note: y ? y.cost_usd == null ? "needs a price table" : `${y.priced_models ?? 0} models priced` : d,
			help: u.showcase.head_help.cost,
			onInfo: () => c("cost"),
			onOpen: () => f(le.models)
		},
		{
			id: "tokens",
			tone: "frost",
			example: _e("tokens"),
			label: u.showcase.headings.tokens,
			value: y?.tracked_tokens == null ? d : g(y.tracked_tokens),
			note: y ? `${y.sources ?? "not reported"} sources · ${y.projects ?? "not reported"} projects` : d,
			help: u.showcase.head_help.tokens,
			onInfo: () => c("tokens"),
			onOpen: () => f(ce)
		},
		{
			id: "events",
			tone: "violet",
			example: _e("events"),
			label: u.showcase.headings.events,
			value: y?.events == null ? d : _(y.events),
			note: "token-usage entries",
			help: u.showcase.head_help.events,
			onInfo: () => c("events"),
			onOpen: () => f(le.blocks)
		},
		{
			id: "cache",
			tone: y?.cache_savings_usd == null ? "quiet" : "ok",
			example: _e("cache"),
			label: u.showcase.headings.cache,
			value: y?.cache_savings_usd == null ? d : v(y.cache_savings_usd),
			note: y ? y.cache_savings_usd == null ? "needs a price table" : "vs uncached input price" : d,
			help: u.showcase.head_help.cache,
			onInfo: () => c("cache"),
			onOpen: () => f(le.cache)
		}
	];
	return /* @__PURE__ */ (0, C.jsxs)(C.Fragment, { children: [/* @__PURE__ */ (0, C.jsxs)("main", {
		style: {
			padding: "24px 28px 0",
			display: "flex",
			flexDirection: "column",
			gap: "18px",
			maxWidth: "1560px",
			width: "100%"
		},
		children: [
			/* @__PURE__ */ (0, C.jsx)(w, {
				title: u.screens.usage.title,
				description: u.screens.usage.description
			}),
			/* @__PURE__ */ (0, C.jsxs)("div", {
				style: {
					position: "sticky",
					top: 0,
					zIndex: 5,
					display: "flex",
					alignItems: "center",
					gap: "10px 18px",
					flexWrap: "wrap",
					padding: "10px 14px",
					borderRadius: "3px",
					background: "linear-gradient(160deg, rgba(22,22,31,0.96), rgba(9,9,14,0.97))",
					boxShadow: "0 8px 20px rgba(6,6,12,0.5), inset 1px 1px 0 rgba(214,214,230,0.06)",
					fontFamily: "var(--cortex-font-mono)",
					fontSize: "0.75rem",
					color: "#8A8AA8"
				},
				children: [
					/* @__PURE__ */ (0, C.jsx)("span", { children: "range" }),
					/* @__PURE__ */ (0, C.jsx)("div", {
						role: "radiogroup",
						"aria-label": "Range",
						"data-segmented": "true",
						className: "cortex-radio-group",
						children: [
							7,
							14,
							30,
							90
						].map((e) => /* @__PURE__ */ (0, C.jsxs)("label", {
							className: "cortex-choice",
							children: [/* @__PURE__ */ (0, C.jsx)("button", {
								type: "button",
								role: "radio",
								className: "cortex-radio",
								"data-state": e === t ? "checked" : "unchecked",
								"aria-checked": e === t,
								onClick: () => n(e),
								children: /* @__PURE__ */ (0, C.jsx)("span", { className: "cortex-radio__indicator" })
							}), /* @__PURE__ */ (0, C.jsxs)("span", { children: [e, "D"] })]
						}, e))
					}),
					/* @__PURE__ */ (0, C.jsx)("span", { children: "sources" }),
					/* @__PURE__ */ (0, C.jsx)("div", {
						style: {
							display: "flex",
							gap: "4px",
							flexWrap: "wrap"
						},
						children: ne.map((e, t) => {
							let n = !r[e.name], a = n ? h[t % h.length] : "var(--cortex-slate)";
							return /* @__PURE__ */ (0, C.jsxs)("button", {
								type: "button",
								className: "cortex-chip-bar__chip",
								"aria-pressed": n,
								onClick: () => i(e.name),
								style: { "--chip-swatch": a },
								children: [/* @__PURE__ */ (0, C.jsx)("span", { className: "cortex-chip-bar__swatch" }), e.name]
							}, e.name);
						})
					}),
					/* @__PURE__ */ (0, C.jsx)("span", { children: "project" }),
					/* @__PURE__ */ (0, C.jsx)("select", {
						className: "cortex-select",
						"data-compact": "true",
						value: a,
						onChange: (e) => o(e.target.value),
						"aria-label": "Project",
						children: re.map((e) => /* @__PURE__ */ (0, C.jsx)("option", {
							value: e,
							children: e
						}, e))
					}),
					/* @__PURE__ */ (0, C.jsx)("span", { style: { flex: 1 } }),
					/* @__PURE__ */ (0, C.jsxs)("div", {
						style: {
							display: "flex",
							alignItems: "center",
							gap: "var(--cortex-space-xs)"
						},
						children: [/* @__PURE__ */ (0, C.jsxs)("span", {
							className: "cortex-badge cortex-tone--frost",
							title: "Range sent to the server with every request on this page",
							style: { whiteSpace: "nowrap" },
							children: [/* @__PURE__ */ (0, C.jsx)("span", {
								"aria-hidden": "true",
								style: {
									width: "6px",
									height: "6px",
									borderRadius: "var(--cortex-radius-pill)",
									background: "var(--tone)"
								}
							}), ie]
						}), /* @__PURE__ */ (0, C.jsx)("button", {
							type: "button",
							className: "cortex-button",
							"data-slot": "button",
							"data-variant": "quiet",
							"data-size": "small",
							onClick: () => c("range"),
							"aria-label": "Where the range comes from",
							children: /* @__PURE__ */ (0, C.jsx)("span", {
								className: "cortex-button__face",
								children: "?"
							})
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, C.jsx)("div", {
				style: {
					display: "grid",
					gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
					gap: "12px"
				},
				children: de.map((e) => /* @__PURE__ */ (0, C.jsxs)("div", {
					className: `cortex-tone--${e.tone}`,
					style: {
						display: "flex",
						flexDirection: "column",
						gap: "var(--cortex-space-xs)",
						padding: "var(--cortex-space-sm) var(--cortex-space-sm) var(--cortex-space-sm) var(--cortex-space-md)",
						minWidth: 0,
						borderRadius: "var(--cortex-radius-sm)",
						background: "var(--cortex-void)",
						boxShadow: "inset 3px 0 0 var(--tone)"
					},
					children: [
						/* @__PURE__ */ (0, C.jsxs)("div", {
							style: {
								display: "flex",
								alignItems: "center",
								gap: "var(--cortex-space-xs)",
								minWidth: 0
							},
							children: [
								/* @__PURE__ */ (0, C.jsx)("span", {
									style: {
										fontFamily: "var(--cortex-font-mono)",
										fontSize: "0.75rem",
										color: "var(--cortex-steel-bright)"
									},
									children: e.label
								}),
								/* @__PURE__ */ (0, C.jsx)("span", { style: { flex: 1 } }),
								e.example && /* @__PURE__ */ (0, C.jsx)("span", {
									className: "cortex-tag",
									"data-tone": "warning",
									title: "No route sends this yet. Value is example data.",
									children: "example"
								}),
								/* @__PURE__ */ (0, C.jsx)("button", {
									type: "button",
									className: "cortex-button",
									"data-slot": "button",
									"data-variant": "quiet",
									"data-size": "small",
									onClick: e.onInfo,
									"aria-label": "How this number is calculated",
									children: /* @__PURE__ */ (0, C.jsx)("span", {
										className: "cortex-button__face",
										children: "?"
									})
								}),
								/* @__PURE__ */ (0, C.jsx)("button", {
									type: "button",
									className: "cortex-button",
									"data-slot": "button",
									"data-variant": "quiet",
									"data-size": "small",
									onClick: e.onOpen,
									title: e.help,
									children: /* @__PURE__ */ (0, C.jsx)("span", {
										className: "cortex-button__face",
										children: "open"
									})
								})
							]
						}),
						/* @__PURE__ */ (0, C.jsx)("span", {
							style: {
								fontFamily: "var(--cortex-font-mono)",
								fontSize: "1.625rem",
								lineHeight: 1.25,
								fontVariantNumeric: "tabular-nums",
								color: "var(--tone)"
							},
							children: e.value
						}),
						/* @__PURE__ */ (0, C.jsx)("span", {
							className: "cortex-badge cortex-tone--quiet",
							style: { alignSelf: "flex-start" },
							children: e.note
						})
					]
				}, e.id))
			}),
			/* @__PURE__ */ (0, C.jsxs)("section", {
				"aria-label": "Token usage",
				style: {
					display: "flex",
					flexDirection: "column",
					gap: "8px",
					padding: "16px 18px 12px",
					borderRadius: "3px",
					background: "linear-gradient(160deg, rgba(22,22,31,0.85), rgba(9,9,14,0.9))",
					boxShadow: "0 8px 20px rgba(6,6,12,0.5), inset 1px 1px 0 rgba(214,214,230,0.06)"
				},
				children: [
					/* @__PURE__ */ (0, C.jsxs)("div", {
						style: {
							display: "flex",
							alignItems: "baseline",
							gap: "10px",
							flexWrap: "wrap"
						},
						children: [
							/* @__PURE__ */ (0, C.jsx)("h2", {
								style: {
									margin: 0,
									fontFamily: "var(--cortex-font-mono)",
									fontSize: "0.875rem",
									fontWeight: 500,
									letterSpacing: "0.06em",
									textTransform: "uppercase",
									color: "#D6D6E6"
								},
								children: se
							}),
							/* @__PURE__ */ (0, C.jsx)("span", {
								style: {
									fontFamily: "var(--cortex-font-mono)",
									fontSize: "0.75rem",
									color: "#8A8AA8"
								},
								children: u.showcase.hero_meta
							}),
							/* @__PURE__ */ (0, C.jsx)("span", { style: { flex: 1 } }),
							_e("trend") && /* @__PURE__ */ (0, C.jsx)("span", {
								className: "cortex-tag",
								"data-tone": "warning",
								title: "No route sends this series yet. Chart shows example data.",
								children: "example"
							}),
							/* @__PURE__ */ (0, C.jsx)("button", {
								type: "button",
								className: "cortex-button",
								"data-slot": "button",
								"data-variant": "quiet",
								"data-size": "small",
								onClick: () => c("trend"),
								"aria-label": "How this chart is calculated",
								children: /* @__PURE__ */ (0, C.jsx)("span", {
									className: "cortex-button__face",
									children: "?"
								})
							}),
							/* @__PURE__ */ (0, C.jsx)("button", {
								type: "button",
								className: "cortex-button",
								"data-slot": "button",
								"data-variant": "quiet",
								"data-size": "small",
								onClick: () => f(ce),
								children: /* @__PURE__ */ (0, C.jsx)("span", {
									className: "cortex-button__face",
									children: "open"
								})
							})
						]
					}),
					/* @__PURE__ */ (0, C.jsx)(ae, {
						spec: ce,
						style: {
							height: "300px",
							minWidth: 0
						}
					}),
					/* @__PURE__ */ (0, C.jsxs)("div", {
						style: {
							display: "flex",
							gap: "8px",
							fontFamily: "var(--cortex-font-mono)",
							fontSize: "0.6875rem",
							color: "#5C5C78"
						},
						children: [s && /* @__PURE__ */ (0, C.jsx)("span", {
							style: { color: "#8A8AA8" },
							children: "● area-trend-drill"
						}), /* @__PURE__ */ (0, C.jsx)("span", { children: "click a day to see its models" })]
					})
				]
			})
		]
	}), /* @__PURE__ */ (0, C.jsx)(oe, {
		title: u.showcase.deck.usage.title,
		note: u.showcase.deck.usage.note,
		tiles: ue,
		showHarness: s
	})] });
}
var I = {
	$comment: "Palimpsest mockup data wiring. The seven added usage captures come from the November 19 capture at 4a62fa9; other sample provenance varies. mode=mock reads local samples; mode=live calls base_url. Route status records availability, not live demo data.",
	mode: "mock",
	captures: {
		"usage-summary": {
			file: "data/post_api/usage.json",
			keys: ["summary"]
		},
		"usage-daily-state": {
			file: "data/post_api/usage.json",
			keys: ["daily-state"]
		},
		projects: {
			file: "data/post_api/usage.json",
			keys: ["projects"]
		},
		"usage-calendar": {
			file: "data/post_api/usage.json",
			keys: ["calendar"]
		},
		"usage-flow": {
			file: "data/post_api/usage.json",
			keys: ["flow"]
		},
		"usage-model-streams": {
			file: "data/post_api/usage.json",
			keys: ["model-streams"]
		},
		"usage-models": {
			file: "data/post_api/usage.json",
			keys: ["models"]
		},
		"usage-model-prices": {
			file: "data/post_api/usage.json",
			keys: ["model-prices"]
		},
		"usage-daily-by-lane": {
			file: "data/post_api/usage.json",
			keys: ["daily-by-lane"]
		},
		"usage-cost-by-provider": {
			file: "data/post_api/usage.json",
			keys: ["cost-by-provider"]
		},
		"adapter-status": {
			file: "data/post_api/operations.json",
			keys: ["adapter-status"]
		},
		"component-health": {
			file: "data/post_api/operations.json",
			keys: ["component-health"]
		},
		sweeps: {
			file: "data/post_api/operations.json",
			keys: ["sweeps"]
		},
		"agent-sessions": {
			file: "data/post_api/agent.json",
			keys: ["sessions"]
		},
		"provider-usage-latest": {
			file: "data/post_api/provider-usage.json",
			keys: ["latest"]
		},
		"claude-rate-limits-live": {
			file: "data/post_api/cli.json",
			keys: ["rate-limits-live", "claude"]
		},
		"claude-context-sessions": {
			file: "data/post_api/cli.json",
			keys: ["context-sessions", "claude"]
		},
		"claude-token-check-alerts": {
			file: "data/post_api/forensics.json",
			keys: ["token-check-alerts"]
		},
		health: {
			file: "data/post_api/health.json",
			keys: ["health"]
		},
		"codex-rate-limits-live": {
			file: "data/post_api/cli.json",
			keys: ["rate-limits-live", "codex"]
		},
		"claude-session-windows": {
			file: "data/post_api/cli.json",
			keys: ["session-windows", "claude"]
		},
		"collector-status": {
			file: "data/post_api/operations.json",
			keys: ["collector-status"]
		},
		"engine-runs": {
			file: "data/post_api/operations.json",
			keys: ["engine-runs"]
		},
		"ingest-failures": {
			file: "data/post_api/operations.json",
			keys: ["ingest-failures"]
		},
		"ingest-file-state": {
			file: "data/post_api/operations.json",
			keys: ["ingest-file-state"]
		},
		"corpus-cortex-sessions": {
			file: "data/post_api/corpus.json",
			keys: ["cortex-sessions"]
		},
		"corpus-coverage": {
			file: "data/post_api/corpus.json",
			keys: ["coverage"]
		},
		"usage-daily": {
			file: "data/post_api/usage.json",
			keys: ["daily"]
		},
		"usage-burn": {
			file: "data/post_api/usage.json",
			keys: ["burn"]
		}
	},
	base_url: "http://127.0.0.1:7771",
	samples_dir: "../mockup/samples/",
	default_range_days: 14,
	poll_seconds: {
		health: 15,
		"adapter-status": 15,
		"claude-rate-limits-live": 30,
		"codex-rate-limits-live": 30,
		"provider-usage-latest": 60
	},
	routes: /* @__PURE__ */ JSON.parse("{\"adapter-status\":{\"group\":\"adapter\",\"method\":\"GET\",\"path\":\"/api/adapter/status\",\"params\":{},\"sample\":\"samples/adapter-status.json\",\"view\":\"api.adapter_status\",\"status\":\"live\"},\"agent-activity-windows\":{\"group\":\"agent\",\"method\":\"GET\",\"path\":\"/api/agent/activity-windows\",\"params\":{},\"sample\":\"samples/agent-activity-windows.json\",\"view\":\"api.agent_activity_windows\",\"status\":\"live\"},\"agent-context-latest\":{\"group\":\"agent\",\"method\":\"GET\",\"path\":\"/api/agent/context-latest\",\"params\":{},\"sample\":\"samples/agent-context-latest.json\",\"view\":\"api.agent_context_latest\",\"status\":\"live\"},\"agent-sessions\":{\"group\":\"agent\",\"method\":\"GET\",\"path\":\"/api/agent/sessions\",\"params\":{\"limit\":\"5\"},\"sample\":\"samples/agent-sessions.json\",\"view\":\"api.agent_sessions\",\"status\":\"live\"},\"agent-usage-daily\":{\"group\":\"agent\",\"method\":\"GET\",\"path\":\"/api/agent/usage-daily\",\"params\":{\"from\":\"{from}\",\"to\":\"{to}\",\"limit\":\"5\"},\"sample\":\"samples/agent-usage-daily.json\",\"view\":\"api.agent_usage_daily\",\"status\":\"live\"},\"block-composition\":{\"group\":\"claude\",\"method\":\"GET\",\"path\":\"/api/claude/block-composition\",\"params\":{\"from\":\"{from}\",\"to\":\"{to}\"},\"sample\":\"samples/block-composition.json\",\"view\":\"api.claude_block_composition(from, to)\",\"status\":\"live\"},\"cap-forensics-daily\":{\"group\":\"claude\",\"method\":\"GET\",\"path\":\"/api/claude/cap-forensics-daily\",\"params\":{\"from\":\"{from}\",\"to\":\"{to}\",\"limit\":\"200\"},\"sample\":\"samples/cap-forensics-daily.json\",\"view\":\"api.claude_cap_forensics_daily(from, to)\",\"status\":\"live\"},\"cap-forensics-intervals\":{\"group\":\"claude\",\"method\":\"GET\",\"path\":\"/api/claude/cap-forensics-intervals\",\"params\":{\"from\":\"{from}\",\"to\":\"{to}\",\"limit\":\"500\"},\"sample\":\"samples/cap-forensics-intervals.json\",\"view\":\"api.claude_cap_forensics_intervals(from, to)\",\"status\":\"live\"},\"cap-forensics-weekly\":{\"group\":\"claude\",\"method\":\"GET\",\"path\":\"/api/claude/cap-forensics-weekly\",\"params\":{\"from\":\"{from}\",\"limit\":\"52\"},\"sample\":\"samples/cap-forensics-weekly.json\",\"view\":\"api.claude_cap_forensics_weekly(from, to)\",\"status\":\"live\"},\"claude-block-composition-daily\":{\"group\":\"claude\",\"method\":\"GET\",\"path\":\"/api/claude/block-composition-daily\",\"params\":{\"from\":\"{from}\",\"to\":\"{to}\"},\"sample\":\"samples/claude-block-composition-daily.json\",\"view\":\"api.claude_block_composition_daily\",\"status\":\"live\"},\"claude-burn-by-agent\":{\"group\":\"claude\",\"method\":\"GET\",\"path\":\"/api/claude/burn-by-agent\",\"params\":{},\"sample\":\"samples/claude-burn-by-agent.json\",\"view\":\"api.claude_burn_by_agent\",\"status\":\"live\"},\"claude-compactions\":{\"group\":\"claude\",\"method\":\"GET\",\"path\":\"/api/claude/compactions\",\"params\":{},\"sample\":\"samples/claude-compactions.json\",\"view\":\"api.claude_compactions\",\"status\":\"live\"},\"claude-context-samples\":{\"group\":\"claude\",\"method\":\"GET\",\"path\":\"/api/claude/context-samples\",\"params\":{\"limit\":\"5\"},\"sample\":\"samples/claude-context-samples.json\",\"view\":\"api.claude_context_samples\",\"status\":\"live\"},\"claude-context-sessions\":{\"group\":\"claude\",\"method\":\"GET\",\"path\":\"/api/claude/context-sessions\",\"params\":{},\"sample\":\"samples/claude-context-sessions.json\",\"view\":\"api.claude_context_sessions\",\"status\":\"live\"},\"claude-rate-limits-live\":{\"group\":\"claude\",\"method\":\"GET\",\"path\":\"/api/claude/rate-limits-live\",\"params\":{},\"sample\":\"samples/claude-rate-limits-live.json\",\"view\":\"api.claude_rate_limits_live\",\"status\":\"live\"},\"claude-session-daily\":{\"group\":\"claude\",\"method\":\"GET\",\"path\":\"/api/claude/session-daily\",\"params\":{\"from\":\"{from}\",\"to\":\"{to}\",\"limit\":\"5\"},\"sample\":\"samples/claude-session-daily.json\",\"view\":\"api.claude_session_daily\",\"status\":\"live\"},\"claude-session-interval\":{\"group\":\"claude\",\"method\":\"GET\",\"path\":\"/api/claude/session-interval\",\"params\":{\"session_id\":\"{session_id}\",\"since_epoch\":\"{since_epoch}\"},\"sample\":\"samples/claude-session-interval.json\",\"view\":\"api.claude_session_interval\",\"status\":\"live\"},\"claude-session-windows\":{\"group\":\"claude\",\"method\":\"GET\",\"path\":\"/api/claude/session-windows\",\"params\":{},\"sample\":\"samples/claude-session-windows.json\",\"view\":\"api.claude_session_windows\",\"status\":\"live\"},\"claude-sessions\":{\"group\":\"claude\",\"method\":\"GET\",\"path\":\"/api/claude/sessions\",\"params\":{},\"sample\":null,\"view\":\"api.claude_sessions\",\"status\":\"live\",\"sample_note\":\"No sample file: response is 4.9–27 MB or withheld (see API_SAMPLES_INDEX.md).\"},\"claude-token-check-alerts\":{\"group\":\"claude\",\"method\":\"GET\",\"path\":\"/api/claude/token-check-alerts\",\"params\":{},\"sample\":\"samples/claude-token-check-alerts.json\",\"view\":\"api.claude_token_check_alerts\",\"status\":\"live\"},\"claude-token-check-daily\":{\"group\":\"claude\",\"method\":\"GET\",\"path\":\"/api/claude/token-check-daily\",\"params\":{\"from\":\"{from}\",\"to\":\"{to}\"},\"sample\":\"samples/claude-token-check-daily.json\",\"view\":\"api.claude_token_check_daily\",\"status\":\"live\"},\"claude-token-check-models\":{\"group\":\"claude\",\"method\":\"GET\",\"path\":\"/api/claude/token-check-models\",\"params\":{},\"sample\":\"samples/claude-token-check-models.json\",\"view\":\"api.claude_token_check_models\",\"status\":\"live\"},\"claude-usage-latest\":{\"group\":\"claude\",\"method\":\"GET\",\"path\":\"/api/claude/usage-latest\",\"params\":{},\"sample\":\"samples/claude-usage-latest.json\",\"view\":\"api.claude_usage_latest (+ _quota, _windows, _window_behaviors, _window_items)\",\"status\":\"live\"},\"codex-context-samples\":{\"group\":\"codex\",\"method\":\"GET\",\"path\":\"/api/codex/context-samples\",\"params\":{\"limit\":\"5\"},\"sample\":\"samples/codex-context-samples.json\",\"view\":\"api.codex_context_samples\",\"status\":\"live\"},\"codex-context-sessions\":{\"group\":\"codex\",\"method\":\"GET\",\"path\":\"/api/codex/context-sessions\",\"params\":{},\"sample\":null,\"view\":\"api.codex_context_sessions\",\"status\":\"live\",\"sample_note\":\"No sample file: response is 4.9–27 MB or withheld (see API_SAMPLES_INDEX.md).\"},\"codex-rate-limits-live\":{\"group\":\"codex\",\"method\":\"GET\",\"path\":\"/api/codex/rate-limits-live\",\"params\":{},\"sample\":\"samples/codex-rate-limits-live.json\",\"view\":\"api.codex_rate_limits_live\",\"status\":\"live\"},\"codex-session-daily\":{\"group\":\"codex\",\"method\":\"GET\",\"path\":\"/api/codex/session-daily\",\"params\":{\"from\":\"{from}\",\"to\":\"{to}\",\"limit\":\"5\"},\"sample\":\"samples/codex-session-daily.json\",\"view\":\"api.codex_session_daily\",\"status\":\"live\"},\"codex-session-interval\":{\"group\":\"codex\",\"method\":\"GET\",\"path\":\"/api/codex/session-interval\",\"params\":{\"session_id\":\"{session_id}\",\"since_epoch\":\"{since_epoch}\"},\"sample\":\"samples/codex-session-interval.json\",\"view\":\"api.codex_session_interval\",\"status\":\"live\"},\"collector-runs\":{\"group\":\"collector\",\"method\":\"GET\",\"path\":\"/api/collector/runs\",\"params\":{\"limit\":\"5\"},\"sample\":\"samples/collector-runs.json\",\"view\":\"api.collector_runs\",\"status\":\"live\"},\"collector-status\":{\"group\":\"collector\",\"method\":\"GET\",\"path\":\"/api/collector/status\",\"params\":{},\"sample\":\"samples/collector-status.json\",\"view\":\"api.collector_status\",\"status\":\"live\"},\"component-health\":{\"group\":\"component\",\"method\":\"GET\",\"path\":\"/api/component/health\",\"params\":{},\"sample\":\"samples/component-health.json\",\"view\":\"api.component_health\",\"status\":\"live\"},\"corpus-cortex-sessions\":{\"group\":\"corpus\",\"method\":\"GET\",\"path\":\"/api/corpus/cortex-sessions\",\"params\":{\"limit\":\"5\"},\"sample\":\"samples/corpus-cortex-sessions.json\",\"view\":\"api.corpus_cortex_sessions\",\"status\":\"live\"},\"corpus-coverage\":{\"group\":\"corpus\",\"method\":\"GET\",\"path\":\"/api/corpus/coverage\",\"params\":{},\"sample\":\"samples/corpus-coverage.json\",\"view\":\"api.corpus_coverage\",\"status\":\"live\"},\"engine-commands\":{\"group\":\"engine\",\"method\":\"GET\",\"path\":\"/api/engine/commands\",\"params\":{\"limit\":\"5\"},\"sample\":\"samples/engine-commands.json\",\"view\":\"api.engine_commands\",\"status\":\"live\"},\"engine-runs\":{\"group\":\"engine\",\"method\":\"GET\",\"path\":\"/api/engine/runs\",\"params\":{\"limit\":\"5\"},\"sample\":\"samples/engine-runs.json\",\"view\":\"api.engine_runs\",\"status\":\"live\"},\"sweeps\":{\"group\":\"engine\",\"method\":\"GET\",\"path\":\"/api/sweeps\",\"params\":{\"limit\":\"5\"},\"sample\":\"samples/sweeps.json\",\"view\":\"api.sweeps\",\"status\":\"live\"},\"ingest-failures\":{\"group\":\"ingest\",\"method\":\"GET\",\"path\":\"/api/ingest/failures\",\"params\":{\"limit\":\"5\"},\"sample\":\"samples/ingest-failures.json\",\"view\":\"api.ingest_failures\",\"status\":\"live\"},\"ingest-file-state\":{\"group\":\"ingest\",\"method\":\"GET\",\"path\":\"/api/ingest/file-state\",\"params\":{},\"sample\":null,\"view\":\"api.ingest_file_state\",\"status\":\"live\",\"sample_note\":\"No sample file: response is 4.9–27 MB or withheld (see API_SAMPLES_INDEX.md).\"},\"provider-quota-capture-gaps\":{\"group\":\"provider\",\"method\":\"GET\",\"path\":\"/api/provider/quota-capture-gaps\",\"params\":{\"limit\":\"5\"},\"sample\":\"samples/provider-quota-capture-gaps.json\",\"view\":\"api.provider_quota_capture_gaps\",\"status\":\"live\"},\"provider-usage-latest\":{\"group\":\"provider\",\"method\":\"GET\",\"path\":\"/api/provider-usage/latest\",\"params\":{},\"sample\":\"samples/provider-usage-latest.json\",\"view\":\"api.provider_usage_latest_buckets, api.claude_usage_latest, api.provider_quota_limits\",\"status\":\"live\"},\"source-file-changes\":{\"group\":\"source\",\"method\":\"GET\",\"path\":\"/api/source/file-changes\",\"params\":{\"limit\":\"5\"},\"sample\":\"samples/source-file-changes.json\",\"view\":\"api.source_file_changes\",\"status\":\"live\"},\"source-keys\":{\"group\":\"source\",\"method\":\"GET\",\"path\":\"/api/source/keys\",\"params\":{\"limit\":\"5\"},\"sample\":\"samples/source-keys.json\",\"view\":\"api.source_keys\",\"status\":\"live\"},\"synapse-conversation-bounds\":{\"group\":\"synapse\",\"method\":\"GET\",\"path\":\"/api/synapse/conversation-bounds\",\"params\":{\"source\":\"claude\",\"conversation_id\":\"{conversation_id}\"},\"sample\":\"samples/synapse-conversation-bounds.json\",\"view\":\"api.synapse_conversation_bounds\",\"status\":\"live\"},\"synapse-tool-calls\":{\"group\":\"synapse\",\"method\":\"GET\",\"path\":\"/api/synapse/tool-calls\",\"params\":{\"source\":\"claude\",\"limit\":\"5\"},\"sample\":\"samples/synapse-tool-calls.json\",\"view\":\"api.synapse_tool_calls\",\"status\":\"live\"},\"health\":{\"group\":\"system\",\"method\":\"GET\",\"path\":\"/api/health\",\"params\":{},\"sample\":\"samples/health.json\",\"view\":\"api.health\",\"status\":\"live\"},\"routes\":{\"group\":\"system\",\"method\":\"GET\",\"path\":\"/api/routes\",\"params\":{},\"sample\":\"samples/routes.json\",\"view\":null,\"status\":\"live\"},\"usage-burn\":{\"group\":\"usage\",\"method\":\"GET\",\"path\":\"/api/usage/burn\",\"params\":{\"project_path\":\"{project_path}\"},\"sample\":\"samples/usage-burn.json\",\"view\":\"api.usage_burn\",\"status\":\"live\"},\"usage-daily\":{\"group\":\"usage\",\"method\":\"GET\",\"path\":\"/api/usage/daily\",\"params\":{\"from\":\"{from}\",\"to\":\"{to}\"},\"sample\":\"samples/usage-daily.json\",\"view\":\"api.usage_daily\",\"status\":\"live\"},\"usage-daily-state\":{\"group\":\"usage\",\"method\":\"GET\",\"path\":\"/api/usage/daily-state\",\"params\":{},\"sample\":\"samples/usage-daily-state.json\",\"view\":\"api.usage_daily_state\",\"status\":\"live\"},\"v6-migrated-files\":{\"group\":\"v6\",\"method\":\"GET\",\"path\":\"/api/v6/migrated-files\",\"params\":{\"limit\":\"5\"},\"sample\":\"samples/v6-migrated-files.json\",\"view\":\"api.v6_migrated_files\",\"status\":\"live\"},\"v6-migration-runs\":{\"group\":\"v6\",\"method\":\"GET\",\"path\":\"/api/v6/migration-runs\",\"params\":{\"limit\":\"5\"},\"sample\":\"samples/v6-migration-runs.json\",\"view\":\"api.v6_migration_runs\",\"status\":\"live\"},\"usage-summary\":{\"group\":\"usage\",\"method\":\"GET\",\"path\":null,\"params\":{},\"sample\":\"samples/usage-summary.json\",\"status\":\"needed\",\"view\":null,\"note\":\"No v7 route or view. v7 names it: view api.<scope>_<subject>, served at /api/<scope>/<subject> (palimpsest-v7 api/README.md). This id is a mockup-only key.\"},\"usage-daily-by-source\":{\"group\":\"usage\",\"method\":\"GET\",\"path\":null,\"params\":{},\"sample\":\"samples/usage-daily-by-source.json\",\"status\":\"needed\",\"view\":null,\"note\":\"No v7 route or view. v7 names it: view api.<scope>_<subject>, served at /api/<scope>/<subject> (palimpsest-v7 api/README.md). This id is a mockup-only key.\"},\"projects\":{\"group\":\"usage\",\"method\":\"GET\",\"path\":null,\"params\":{},\"sample\":\"samples/projects.json\",\"status\":\"needed\",\"view\":null,\"note\":\"No v7 route or view. v7 names it: view api.<scope>_<subject>, served at /api/<scope>/<subject> (palimpsest-v7 api/README.md). This id is a mockup-only key.\"},\"usage-cost-by-model\":{\"group\":\"proposed\",\"method\":\"GET\",\"path\":null,\"params\":{},\"sample\":null,\"status\":\"needed\",\"view\":null,\"note\":\"No v7 route or view. v7 names it: view api.<scope>_<subject>, served at /api/<scope>/<subject> (palimpsest-v7 api/README.md). This id is a mockup-only key.\"},\"usage-flow\":{\"group\":\"usage\",\"method\":\"GET\",\"path\":\"/api/usage/flow\",\"params\":{\"from\":\"{from}\",\"to\":\"{to}\"},\"sample\":\"samples/usage-flow.json\",\"view\":\"api.usage_flow\",\"status\":\"live\"},\"usage-calendar\":{\"group\":\"usage\",\"method\":\"GET\",\"path\":\"/api/usage/calendar\",\"params\":{\"to\":\"{to}\"},\"sample\":\"samples/usage-calendar.json\",\"view\":\"api.usage_calendar\",\"status\":\"live\"},\"usage-daily-by-model\":{\"group\":\"proposed\",\"method\":\"GET\",\"path\":null,\"params\":{},\"sample\":null,\"status\":\"needed\",\"view\":null,\"note\":\"No v7 route or view. v7 names it: view api.<scope>_<subject>, served at /api/<scope>/<subject> (palimpsest-v7 api/README.md). This id is a mockup-only key.\"},\"tool-outcomes\":{\"group\":\"proposed\",\"method\":\"GET\",\"path\":null,\"params\":{},\"sample\":null,\"status\":\"needed\",\"view\":null,\"note\":\"No v7 route or view. v7 names it: view api.<scope>_<subject>, served at /api/<scope>/<subject> (palimpsest-v7 api/README.md). This id is a mockup-only key.\"},\"hook-activity\":{\"group\":\"proposed\",\"method\":\"GET\",\"path\":null,\"params\":{},\"sample\":null,\"status\":\"needed\",\"view\":null,\"note\":\"No v7 route or view. v7 names it: view api.<scope>_<subject>, served at /api/<scope>/<subject> (palimpsest-v7 api/README.md). This id is a mockup-only key.\"},\"usage-by-project\":{\"group\":\"proposed\",\"method\":\"GET\",\"path\":null,\"params\":{},\"sample\":null,\"status\":\"needed\",\"view\":null,\"note\":\"No v7 route or view. v7 names it: view api.<scope>_<subject>, served at /api/<scope>/<subject> (palimpsest-v7 api/README.md). This id is a mockup-only key.\"},\"usage-daily-by-date\":{\"group\":\"proposed\",\"method\":\"GET\",\"path\":null,\"params\":{},\"sample\":null,\"status\":\"needed\",\"view\":null,\"note\":\"No v7 route or view. v7 names it: view api.<scope>_<subject>, served at /api/<scope>/<subject> (palimpsest-v7 api/README.md). This id is a mockup-only key.\"},\"db-tables\":{\"group\":\"proposed\",\"method\":\"GET\",\"path\":null,\"params\":{},\"sample\":null,\"status\":\"needed\",\"view\":null,\"note\":\"No v7 route or view. v7 names it: view api.<scope>_<subject>, served at /api/<scope>/<subject> (palimpsest-v7 api/README.md). This id is a mockup-only key.\"},\"usage-cost-daily-by-provider\":{\"group\":\"proposed\",\"method\":\"GET\",\"path\":null,\"params\":{},\"sample\":null,\"status\":\"needed\",\"view\":null,\"note\":\"No v7 route or view. v7 names it: view api.<scope>_<subject>, served at /api/<scope>/<subject> (palimpsest-v7 api/README.md). This id is a mockup-only key.\"},\"audit-project-attribution\":{\"group\":\"proposed\",\"method\":\"GET\",\"path\":null,\"params\":{},\"sample\":null,\"status\":\"needed\",\"view\":null,\"note\":\"No v7 route or view. v7 names it: view api.<scope>_<subject>, served at /api/<scope>/<subject> (palimpsest-v7 api/README.md). This id is a mockup-only key.\"},\"audit-session-titles\":{\"group\":\"proposed\",\"method\":\"GET\",\"path\":null,\"params\":{},\"sample\":null,\"status\":\"needed\",\"view\":null,\"note\":\"No v7 route or view. v7 names it: view api.<scope>_<subject>, served at /api/<scope>/<subject> (palimpsest-v7 api/README.md). This id is a mockup-only key.\"},\"audit-subagent-metadata\":{\"group\":\"proposed\",\"method\":\"GET\",\"path\":null,\"params\":{},\"sample\":null,\"status\":\"needed\",\"view\":null,\"note\":\"No v7 route or view. v7 names it: view api.<scope>_<subject>, served at /api/<scope>/<subject> (palimpsest-v7 api/README.md). This id is a mockup-only key.\"},\"audit-index-freshness\":{\"group\":\"proposed\",\"method\":\"GET\",\"path\":null,\"params\":{},\"sample\":null,\"status\":\"needed\",\"view\":null,\"note\":\"No v7 route or view. v7 names it: view api.<scope>_<subject>, served at /api/<scope>/<subject> (palimpsest-v7 api/README.md). This id is a mockup-only key.\"},\"corpus-totals\":{\"group\":\"proposed\",\"method\":\"GET\",\"path\":null,\"params\":{},\"sample\":null,\"status\":\"needed\",\"view\":null,\"note\":\"No v7 route or view. v7 names it: view api.<scope>_<subject>, served at /api/<scope>/<subject> (palimpsest-v7 api/README.md). This id is a mockup-only key.\"},\"alert-counts\":{\"group\":\"proposed\",\"method\":\"GET\",\"path\":null,\"params\":{},\"sample\":null,\"status\":\"needed\",\"view\":null,\"note\":\"No v7 route or view. v7 names it: view api.<scope>_<subject>, served at /api/<scope>/<subject> (palimpsest-v7 api/README.md). This id is a mockup-only key.\"},\"db-size\":{\"group\":\"proposed\",\"method\":\"GET\",\"path\":null,\"params\":{},\"sample\":null,\"status\":\"needed\",\"view\":null,\"note\":\"No v7 route or view. v7 names it: view api.<scope>_<subject>, served at /api/<scope>/<subject> (palimpsest-v7 api/README.md). This id is a mockup-only key.\"},\"engine-host\":{\"group\":\"proposed\",\"method\":\"GET\",\"path\":null,\"params\":{},\"sample\":null,\"status\":\"needed\",\"view\":null,\"note\":\"No v7 route or view. v7 names it: view api.<scope>_<subject>, served at /api/<scope>/<subject> (palimpsest-v7 api/README.md). This id is a mockup-only key.\"},\"usage-lanes\":{\"group\":\"usage\",\"method\":\"GET\",\"path\":null,\"params\":{},\"sample\":\"samples/usage-lanes.json\",\"status\":\"needed\",\"view\":null,\"note\":\"No v7 route or view. v7 names it: view api.<scope>_<subject>, served at /api/<scope>/<subject> (palimpsest-v7 api/README.md). This id is a mockup-only key.\"},\"claude-alerts\":{\"group\":\"claude\",\"method\":\"GET\",\"path\":\"/api/claude/alerts\",\"params\":{},\"sample\":\"samples/claude-alerts.json\",\"status\":\"live\",\"view\":\"api.claude_alerts\"},\"usage-cost-by-provider\":{\"group\":\"usage\",\"method\":\"GET\",\"path\":\"/api/usage/cost-by-provider\",\"params\":{\"from\":\"{from}\",\"to\":\"{to}\"},\"sample\":\"samples/usage-cost-by-provider.json\",\"view\":\"api.usage_cost_by_provider\",\"status\":\"live\"},\"usage-daily-by-lane\":{\"group\":\"usage\",\"method\":\"GET\",\"path\":\"/api/usage/daily-by-lane\",\"params\":{\"from\":\"{from}\",\"to\":\"{to}\"},\"sample\":\"samples/usage-daily-by-lane.json\",\"view\":\"api.usage_daily_by_lane\",\"status\":\"live\"},\"usage-model-streams\":{\"group\":\"usage\",\"method\":\"GET\",\"path\":\"/api/usage/model-streams\",\"params\":{\"from\":\"{from}\",\"to\":\"{to}\"},\"sample\":\"samples/usage-model-streams.json\",\"view\":\"api.usage_model_streams\",\"status\":\"live\"},\"usage-models\":{\"group\":\"usage\",\"method\":\"GET\",\"path\":\"/api/usage/models\",\"params\":{\"from\":\"{from}\",\"to\":\"{to}\"},\"sample\":\"samples/usage-models.json\",\"view\":\"api.usage_models\",\"status\":\"live\"},\"usage-model-prices\":{\"group\":\"usage\",\"method\":\"GET\",\"path\":\"/api/usage/model-prices\",\"params\":{},\"sample\":\"samples/usage-model-prices.json\",\"view\":\"api.usage_model_prices\",\"status\":\"live\"}}"),
	naming: "view api.<scope>_<subject> is served at /api/<scope>/<subject>, underscores in the subject written as hyphens (palimpsest-v7 api/README.md)",
	envelope: {
		list: [
			"rows",
			"returned",
			"available",
			"offset",
			"complete",
			"next_offset"
		],
		error: "{ok:false, error:{code, message}}",
		error_codes: {
			400: "invalid_input",
			404: "not_found",
			500: "internal_error",
			503: "database_unavailable",
			504: "query_timeout"
		},
		source: "palimpsest-v7 api/README.md"
	}
};
// src/capture.ts
function Se(e, t) {
	let n = e;
	for (let e of t) {
		if (typeof n != "object" || !n || !(e in n)) throw Error(`Captured response is missing ${e}`);
		n = n[e];
	}
	return n;
}
// src/captureLoader.ts
var Ce = I.captures, we = I.routes, Te = /* @__PURE__ */ new Map(), Ee = {
	usage: [
		"health",
		"usage-summary",
		"usage-daily-state",
		"projects",
		"usage-calendar",
		"usage-flow",
		"usage-model-streams",
		"usage-models",
		"usage-daily",
		"agent-sessions",
		"claude-token-check-alerts"
	],
	quotas: [
		"health",
		"provider-usage-latest",
		"claude-rate-limits-live",
		"claude-session-windows",
		"claude-token-check-alerts"
	],
	archive: [
		"health",
		"corpus-cortex-sessions",
		"corpus-coverage",
		"claude-token-check-alerts"
	],
	pipeline: [
		"health",
		"usage-daily-state",
		"adapter-status",
		"sweeps",
		"engine-runs",
		"claude-token-check-alerts"
	],
	system: [
		"health",
		"component-health",
		"claude-token-check-alerts",
		"engine-runs"
	]
};
function De(e) {
	let t = Te.get(e);
	if (t) return t;
	let n = new URL("./config/" + e, window.location.href).href, r = fetch(n).then((t) => {
		if (!t.ok) throw Error(`Capture ${e} returned HTTP ${t.status}`);
		return t.json();
	});
	return r.catch(() => {
		Te.delete(e);
	}), Te.set(e, r), r;
}
async function Oe(e) {
	let t = Ce[e];
	return t ? Se(await De(t.file), t.keys) : { error: {
		code: "not_configured",
		message: `Route ${e} has no post_api capture`
	} };
}
function ke(e, t) {
	let n = we[e];
	if (!n) return `route ${e} is not in config/api.json`;
	if (!n.path) return `no v7 route yet (${e} is a mockup-only key)`;
	let r = new URLSearchParams(), i = {
		...n.params ?? {},
		...t === "all projects" ? {} : { project: t }
	};
	for (let [e, t] of Object.entries(i)) t != null && r.set(e, t);
	let a = decodeURIComponent(r.toString());
	return `${n.method ?? "GET"} ${n.path}${a ? "?" + a : ""}`;
}
// src/DetailModal.tsx
function Ae({ chain: e, showHarness: t, onClose: n, onBack: r, onDrill: i }) {
	let [a, o] = (0, l.useState)(!1), [s, c] = (0, l.useState)(""), u = e.length > 0 ? e[e.length - 1] : null;
	if ((0, l.useEffect)(() => {
		o(!1), c("");
	}, [u]), (0, l.useEffect)(() => {
		if (!u) return;
		let t = (t) => {
			t.key === "Escape" && (e.length > 1 ? r() : n());
		};
		return window.addEventListener("keydown", t), () => window.removeEventListener("keydown", t);
	}, [
		u,
		e.length,
		r,
		n
	]), !u) return null;
	let d = e.length > 1, f = d ? e[e.length - 2].title : "", p = u.harness.startsWith("+"), m = `${p ? "" : "● "}${u.harness}${p ? " (new harness)" : ""}`, h = p ? "#C4A8FF" : "#8A8AA8", g = u.returned == null ? null : `returned ${_(u.returned)}`, v = [
		u.units,
		u.range,
		g,
		"complete"
	].filter(Boolean).join(" · "), y = u.next ? "click a mark to go deeper · Esc goes back" : d ? "last level · Esc goes back" : "Esc closes", b = N.has(u.kind), x = u.kind === "table", S = u.kind === "fields", w = u.action, T = w ? a && w.confirm ? `Confirm · ${w.label}` : w.label : "", ee = w && w.confirm ? "consequential" : "primary", E = !!(s || a && w?.confirm), D = s || (w?.confirm ?? ""), O = s ? "#3DFFB0" : "#FF8FA3";
	return /* @__PURE__ */ (0, C.jsx)("div", {
		onClick: n,
		style: {
			position: "fixed",
			inset: 0,
			zIndex: 50,
			display: "grid",
			placeItems: "center",
			padding: "20px",
			background: "rgba(6,6,12,0.76)",
			backdropFilter: "blur(4px)"
		},
		children: /* @__PURE__ */ (0, C.jsxs)("div", {
			role: "dialog",
			"aria-modal": "true",
			"aria-label": u.title,
			onClick: (e) => e.stopPropagation(),
			style: {
				width: "100%",
				maxWidth: "1120px",
				maxHeight: "calc(100vh - 40px)",
				display: "flex",
				flexDirection: "column",
				borderRadius: "3px",
				background: "linear-gradient(160deg, #16161F, #09090E)",
				boxShadow: "0 24px 60px rgba(6,6,12,0.8), inset 0 2px 0 #9B6BFF, inset 0 1px 0 rgba(214,214,230,0.05)"
			},
			children: [/* @__PURE__ */ (0, C.jsxs)("div", {
				style: {
					flex: 1,
					minHeight: 0,
					overflowY: "auto",
					display: "flex",
					flexDirection: "column",
					gap: "14px",
					padding: "18px 20px 16px"
				},
				children: [
					/* @__PURE__ */ (0, C.jsxs)("div", {
						style: {
							display: "flex",
							alignItems: "flex-start",
							gap: "12px"
						},
						children: [/* @__PURE__ */ (0, C.jsxs)("div", {
							style: {
								flex: 1,
								minWidth: 0,
								display: "flex",
								flexDirection: "column",
								gap: "4px"
							},
							children: [
								d && /* @__PURE__ */ (0, C.jsx)("button", {
									type: "button",
									className: "cortex-button",
									"data-slot": "button",
									"data-variant": "quiet",
									"data-size": "small",
									onClick: r,
									children: /* @__PURE__ */ (0, C.jsxs)("span", {
										className: "cortex-button__face",
										children: ["‹ ", f]
									})
								}),
								/* @__PURE__ */ (0, C.jsx)("h2", {
									style: {
										margin: 0,
										fontFamily: "var(--cortex-font-display)",
										fontWeight: 400,
										fontSize: "1.5rem",
										lineHeight: 1.25,
										color: "#ECE6FF",
										overflowWrap: "anywhere"
									},
									children: u.title
								}),
								/* @__PURE__ */ (0, C.jsx)("span", {
									style: {
										fontFamily: "var(--cortex-font-mono)",
										fontSize: "0.75rem",
										color: "#8A8AA8"
									},
									children: v
								})
							]
						}), /* @__PURE__ */ (0, C.jsx)("button", {
							type: "button",
							className: "cortex-button",
							"data-slot": "button",
							"data-variant": "quiet",
							"data-size": "small",
							onClick: n,
							"aria-label": "Close",
							title: "Close (Esc)",
							children: /* @__PURE__ */ (0, C.jsx)("span", {
								className: "cortex-button__face",
								children: "Close"
							})
						})]
					}),
					/* @__PURE__ */ (0, C.jsx)("p", {
						style: {
							flex: "none",
							margin: 0,
							padding: "10px 12px",
							borderRadius: "3px",
							background: "linear-gradient(155deg, #06060C, #0E0E16)",
							boxShadow: "inset 0 2px 8px rgba(6,6,12,0.9)",
							fontSize: "0.875rem",
							lineHeight: 1.55,
							color: "#ADA9C4",
							maxWidth: "90ch"
						},
						children: u.help
					}),
					b && /* @__PURE__ */ (0, C.jsx)(ae, {
						spec: u,
						mini: !1,
						style: {
							flex: "none",
							height: u.height ?? "440px",
							minWidth: 0
						},
						onPointClick: u.next ? (e) => {
							let t = u.next?.(e);
							t && i(t);
						} : void 0
					}),
					x && /* @__PURE__ */ (0, C.jsxs)("div", {
						role: "table",
						style: {
							flex: "none",
							display: "flex",
							flexDirection: "column",
							gap: "2px",
							fontFamily: "var(--cortex-font-mono)",
							fontSize: "0.8125rem"
						},
						children: [/* @__PURE__ */ (0, C.jsx)("div", {
							role: "row",
							style: {
								display: "grid",
								gridTemplateColumns: u.grid ?? "1fr",
								gap: "12px",
								padding: "4px 10px",
								fontSize: "0.75rem",
								color: "#8A8AA8"
							},
							children: (u.cols ?? []).map((e) => /* @__PURE__ */ (0, C.jsx)("span", {
								role: "columnheader",
								style: { textAlign: e.align },
								children: e.label
							}, e.label || "action"))
						}), (u.rows ?? []).map((e, t) => /* @__PURE__ */ (0, C.jsx)("div", {
							role: "row",
							style: {
								display: "grid",
								gridTemplateColumns: u.grid ?? "1fr",
								gap: "12px",
								alignItems: "start",
								padding: "8px 10px",
								borderRadius: "2px",
								background: e.bg,
								boxShadow: e.stripe
							},
							children: e.cells.map((e, n) => /* @__PURE__ */ (0, C.jsx)("span", {
								role: "cell",
								style: {
									minWidth: 0,
									textAlign: e.align,
									color: e.color,
									overflowWrap: "anywhere"
								},
								children: /* @__PURE__ */ (0, C.jsx)("span", {
									style: {
										padding: e.pad,
										borderRadius: "999px",
										background: e.bg
									},
									children: e.t
								})
							}, `${u.sig}-cell-${t}-${n}`))
						}, `${u.sig}-row-${t}`))]
					}),
					S && /* @__PURE__ */ (0, C.jsx)("div", {
						style: {
							flex: "none",
							display: "grid",
							gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
							gap: "8px"
						},
						children: (u.fields ?? []).map((e) => /* @__PURE__ */ (0, C.jsxs)("div", {
							style: {
								display: "flex",
								flexDirection: "column",
								gap: "2px",
								padding: "10px 12px",
								borderRadius: "3px",
								background: "linear-gradient(155deg, #06060C, #0E0E16)",
								boxShadow: "inset 0 2px 8px rgba(6,6,12,0.9), 0 1px 0 rgba(214,214,230,0.1)",
								fontFamily: "var(--cortex-font-mono)"
							},
							children: [/* @__PURE__ */ (0, C.jsx)("span", {
								style: {
									fontSize: "0.75rem",
									color: "#8A8AA8"
								},
								children: e.label
							}), /* @__PURE__ */ (0, C.jsx)("span", {
								style: {
									fontSize: "1rem",
									fontVariantNumeric: "tabular-nums",
									color: e.color,
									overflowWrap: "anywhere"
								},
								children: e.value
							})]
						}, e.label))
					})
				]
			}), /* @__PURE__ */ (0, C.jsxs)("div", {
				style: {
					flex: "none",
					display: "flex",
					alignItems: "center",
					gap: "8px 14px",
					flexWrap: "wrap",
					padding: "12px 20px 14px",
					boxShadow: "inset 0 1px 0 rgba(214,214,230,0.08)",
					background: "rgba(6,6,12,0.35)",
					fontFamily: "var(--cortex-font-mono)",
					fontSize: "0.75rem"
				},
				children: [
					t && /* @__PURE__ */ (0, C.jsx)("span", {
						style: { color: h },
						children: m
					}),
					/* @__PURE__ */ (0, C.jsx)("span", {
						style: { color: "#5C5C78" },
						children: y
					}),
					/* @__PURE__ */ (0, C.jsx)("span", { style: { flex: 1 } }),
					E && /* @__PURE__ */ (0, C.jsx)("span", {
						style: { color: O },
						children: D
					}),
					w && /* @__PURE__ */ (0, C.jsx)("button", {
						type: "button",
						className: "cortex-button",
						"data-slot": "button",
						"data-variant": ee,
						"data-size": "small",
						onClick: () => {
							w && (w.confirm && !a ? o(!0) : (o(!1), c(w.done)));
						},
						children: /* @__PURE__ */ (0, C.jsx)("span", {
							className: "cortex-button__face",
							children: T
						})
					})
				]
			})]
		})
	});
}
// ../../../foundation/frontend/src/core/components/brand-mark.png
var je = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAG4AAADACAYAAADlTVZlAAAoUUlEQVR42u19eZxkVXn28557b+1VvU73LAwzzQwjIMsnmOBGxAQl8KmYROP3U6OCJmgiASQxfOaLUWPUuAUxiUjQKAHUIIjLKBMxCig7DMvAMMMMzNJLrV1V3V3bvfec9/vjVnVXVdfeXT3dWM/8aqrr3lu37jnPfd/zbudcQg9dBTPj9pvuRTqdQiY7h3Q6hVR6GuHIJG669d+w6/bd3oOHnuufnUmvz+dzY6ZlnmRL+2Svx7t9ZHj9P+TN3E8+/NH3LjovHeuGvVjw/Zt/BU3TkUpPI5GII51OIjWTwvj4Ydz6w6/TD759n+fo+OG+2dmZ0Xwhd7xpmmO2bZ1o2dYJUsrjpLRHlFR9ipVHCEGTU+MYHhy55k1vestVf/iOc1X17/WIaxN33v4okslpzM3NIj2TQjqdwnQyjn3P7cXP7r6dvvefd3vHxw8PzM3NjeYLuS2maW6zbWu7ZVtj0rY3SynXSSVDSikXM4OZK86v6wai0Sm177m9YmzLtqe2btl2/te+9U9T1dfRI64G7rrjSUQTEXjcHkTjUaRT00imppFIxLB33x7c++BPxU3X3+mPRKf65+ZmN+QLuS2WZW03LXObbdsnSNs+Tko5VCRIXyCoRFLtbhdCwLZtvv/Be0gIgZHh0fzQ4Lp3XPTmt3//T//yLRXH/sYTd8ctv0YqnUIuO4fEdAKpdBKJRBT3PXAPnn3+Me0//u3H/mg0PJjJzG4sSZBlWyfaljVmS7lRSntYKRlQijVmBUeAyqWotS4mAgzdxU889RgmJo9QX18/QsE+uN3uGz7xsc994A0XnSnR9llfBPjZD59CLDqFWCyCVDqFZGoa4fAkbvvBdzATTek33nxbIB6PDWcycxsKhfxYwSxst2xrm21bW23b3iilHFRSBhQrUUvFLRVulxtHJ47ws/ueJsUKwWAIQX8QpmU+99rXnPf6r/7HZw6XH/+iIu7he47g4IH9yOfzSKWSSEzHMJ1MYCo8gdt3fhN7HkwYv7h7V3A6mRjOZDKbCoXcCaZpbrMsc5tl21ultDdIaQ9IqfxKKapUb92DrhvI5bL8+BOPkGmZUKwQDAQRDPRxKj0tTz7p1PecfdY5t3z8c5fNf2fNEveD79yPWDSC6WQC08k4kslpjE8cwc67vo377zroeujh+0LxRGxdLp89Lp/Pj5lmYbtlWdst2zpe2vZ6W8oBpaRPKTUvPcwMopXtEiKCoRv85J7HKD2TBsCQyiEuFOzjaCxMmzZuvvnDl//fi//PxW+w5r93rAlohB999yHMzKRQKOQQiYSRTE0jnojiwMH9uOfBndh1+273k0/t7kulp0cz2cymQiG/zTQLJ1qWNWbZ1hbbtkallH1KKe8CQYySlnM4OrZd4PX6+NChA5iYPEoMgFlBKoVAIIi+YB+HI5MUCvUdfvUrzz3v6zd96UDpxloVxDEz/utbv0AsGkEqnUQ8EUMsHsGBg/vw4O6f4/b/vNe7b/8z/emZ1Eg2m9mSL6o40zK32Za12ZZyREq7T0rpLo0/1WPQCgtSC20GPB4PZmbS/Nxze0mxgmJeIM4fQF+wnyOxKdI0Tb5kxymXrus//uvf/uG1TntW8mK/d+PdsG0bqdQ0piKTSCTiiMUj2LPnCex57gG65Yb/9j5/6OBAKpVcn8tlji8U8tsKhcJ2y7ZOsC3rONu210lp90mlDKUUyqUHWH3k1AMzoOs6NKHx3mefokIhDwYvIi4U7OdobIoUK2xYv+n2v7j0ine8/7K3FgBA78aF/eS2xxAJTyJVVG2J6TjC4Ulc+qF3IZ4+Ir75rz/ygXnQMIz1/X0DW15+1iu2v+OPPrjdMq2tlm0dZ9vWOillQClpKFUuPYzSvbZWSKoGszOuuVwufv7556hgFpzGNLBSmRkzM6lX/PKen29n5qeJqHPi7t31HA4fOghN1zE5NYF4PIJINIyp8AQu+qNzYXJau+5Lt/oBGjQM18bh4ZGtF7zhzdveftGfbbcsc8yyrI22tIeltANSqiX5QGsLjEAgyNFIGOl0CkTU1LUgANlcZsPRicOvI6KnW+6Z2268F/FEBMlUEtFoGIlEDBNT47jr3tuRi7J+/Tdu8U9NTQzPzKQ25XLZLflC4cSCmd9mWdZW27I22rY1JKX0SyW74gOtJXg8XoCZn3/+OZJKQrEqjsmLx7hQqJ+j0SlSSkIqidHRDT9533s/+LYrr744O0/cD799P3z+ACbGj2Ji8gii8Qii0QgOHT6I+x7dhReeyhm33n5LMBKZGp7LzG7KZjMn5Av5bZZpbjdNc4tlWxts2x6UUvqUkqTUyvhAawmapiMUCPLzhw5QPpcrjmutEWdLGz6/P3b2y199/hc/e91uuvG6n+Lue+7Ck0/txsNP/Q9+dedzrnvv+59QNBpZNzM7c1w+nzuhUMhvLxQK20zL3GJb5qgt7QEppU9KBWYncO34QMCLU70tDwb6BzkaDSOZTBDD0TwtE6dsEBFO3H7SR+576Gef14WmDfj9gd/etu3EbZs3b9nxmc9/7ATLsjZbtrXetq1+KaWn5AMtMrGrSFo8RvUAAAxGKBjiTGYO6XSSWhnXqkEg2LaFxHTs/E9+9Nqv6c/sferl8UTspomJo8MFs9DWCblHUktwuz3QhIZoZGrJ6mh2Nv2yRx9/8Ex9cmrcFYlFPKG+fsTjUTj+UQ/LBSE0BP1Bnpw8SlLKJZ6NkMvnBienxt+iCyEok82QaZkYHhpR0WhYSKV6I9Uyob+/n1OpBHK5bEumf0MQIKWN6WTizTozCADNzM6AQDQwOMzxeIQULzi7PXQAZgSDIbYtC8lkZ+NandPCNAvH6QwIwKEoNZOigf4BHhpcx7F4lICe2uwIDLjcbvi8Xp4YPyo6N9jqfo91gKk8oZ5MTtPQ4DAPDAxyIhFfq5GlYwoSAgP9A5yIx4Rt23B6thPy6ve+7uxdII8BxBMxGh5ax/19/ZxMTVNPZbYDxnD/EOfmMshmM83CkB1DB0NU3wzMQCweo9GR9SoU7EM6naI1G9VdQTAzgoEgdKEjnopQ55I2f8a6e3QGE4oiVX4Ys0IkGhaj60bZsm3Mzc325K4BGIDLcKE/1K9i0bBYlnhsg1PoYFCFI132p5QSkViE1o+sZyUlZTJzazef0mUQEYaH1vFMOiUsywSBlh6gaNDVOsAErj5k4Qdt20IkGqaRdeuVbdsin8/9ZpLHJRq4rDySoAkBTdcxNDDMyraQyczB6fHuWuQ6l3idD+ZX3yWEgmkiGguL4aF1HI9FqWAWinHKF1/Iy+mCBZKICEII6IYBl+GGx+WFzxtgrzsAnycEnysIrzvAypijhx+9m1aqV8oSqZU/t6Cinah/vpBHYjpB69aNqnB4UliWtSYFr4KYYiPnydF1hxyPj32eAPzeEPyeEHzuEDyuAFyaFzq5QNAJisAKYMVwuQ2awQtSsdKW/2Jro+gOVB7J1d9kJzqdzWaQIBLD60Y4Ep5yYm+rkbyi5pgvu4Oj3R1yDLhdbnjcPvZ7Qwj4QvB7+zjg7SOvKwi37oMhPBCkE1gDlMPvojJyrfhiwOt3cSJlr2gTnbr2smG0XmaGAYCA2bkZCCIaGXEkzwlKHwv2eD6NxFxS+Atjjtvlgdfjh98b4KC/H0H/AALePvg9/fAYPrg0LzThImIBMFElOWWd0FSGCB6vwTKuVkxNAlXFQlXKcv6tsgqEkEqnIISgdetGORye6lporHQTMXhBd5MTcdc1HW63B16PjwO+PgT9/QgFBhDyD86rN7fugy5cJEgDWMxLToWhsUQITcDt0sBqZcd7R1VWOHANunG+kJSQmE7Q0NAwhofXcTQWobICrNZRNo5yiaDiaUpqzeVyw+8LIOALcSgwiP7gEIL+AQ75B+FzB8lj+GBoHhKkA3DCgg45pfN1sUMZMDw6BBHxCicn9eKdXNsdYCw2gcuQSMQxMjKK4VJQusGlV1YRM0AEQY5B4HF74fX6EPL3cyjokDMQGi6qt3543QEYmoc0YYDgqDaUCl/Lr3eFwQz4Q242s9bST9YmargDZRdW94JL3cWIRsM0OrKe+/r6MZ1MzLeoJIAkBIyiQeD3Bzno70NfaAiDfSPoDw6hPziMoK8fXncQbsNLujBApAFM8+dZqckXjVArEEIE9A/4Ec/PdCkiWR813IHSBIjq7bU+AYoZkWiY1o9uYMNwgSVTX2iAB/rWYSA0jKGBUfQHhxHyD8Dv7YNb90LX3M64g9VDzuL2UtESJQiNoBsCukvAcGlweTTb5dYyHp+e13V9MDE1Y6z09erM3MAdqGxLue9TAgGQSiESDdN5r32TfMWpr6eBwHqhCQMalZIPjnQeM3Jqa3oQASQImkbQdIJmCBguAcMlLMOj5QyXSLs82rTh0iKGW5syXGLCcGvjuiEmDReFdQPeyAuFmwDatNJN0oH6RC1uce1Od8iTiIRj9Ky+j37rZUMc9PXTsaj6qpiJQ0Wp0YrkGATdIOguYRkukTXcYkZ3UcJwiajuEpOGS0xohhg3XGJSMyhsuJBwe5AiL7IA8rt3TfOGrUEIQbAtQNNpCzOvrANXhF4ipMp7WdwhdTZWGKSKaXx8koR8mM866yzesHETCRJdq1wukSOEQ44oSo5ukKUZIqsblNYNMa0ZFNUNmtQNMa4ZNKHrNKk5EhN3eZDWfMgAKOy9Z5YHRj3QdQFpMaQN5BdqhjF26iBMAxgedbZlYixWjqpK6GDMB5krBaQ6fsItCQ8RYTadpWcePwiw4LEdG8kwjDaG7rJ8PBXVWVGllQjSdLKERhlNpxlNp2lNp4im06Sm0YTQaVzTaVLTKawZSBhupI2AQ8y+X2V5YNQNJQiwGNImFHIAks4vDp8UxMjoagwFLYZem40azncbQkNEsE2Fieemye0xeOtJI/D5PIvdBZoPeIBowRggAVNolCWBGaFRQgiKCg0TQqMJodG4EJgUOkU0DQndhbQ7gAw0FF54tMCBfh1CI0ibISXBzANIOz83eoIPA5vWBjHN0KI7UN3jXPFi8KKqZgBgJswlLEpG59gzpnGwz0tEBBBMImSIMEOCEkSIksAkEY2TwIQQNEkCESEQ13SkXT5kNS8KE3ss9vg1MBGUBJQELBPIFTMpJ7zcc6z7c8VQY5oVV7zVErXawldfJJVFxFLA49fuIIGdRDRJhAgICU1DWnMh6+mHGdkv2XALMDFYAkoRbBso5J3z+AYNDL5IJGap0Cv9tzoyVp4g52qLpJWfcdImRLQTzDc4sUdHc7IELAvIZQG3XwMTXjTqrJsoFcRWgOu4A23zVXlWACwGjj9mhtiLCgIojVIOGroDv8ETElcbBJhbdwd6WDUQqJmMqTZQUNOwbJtK6rG/XBDFusqa7gDQorS1SEdP0y4fBBiipmi17HwvMN6seKhnKy4fBAM1g8GtO9/l6FGzUhDg8kBpDee7yh1YorbrKctlgiiGvCpEpX7ZCdfTqq2hJ5DLhqLElflxS3C+e7ysHMrGuKU7302P6C3T0BYarZ25MMZVDGCtZb4X/9KxbupvDoTzWlx3UvGpReebivUlPSwXGkgcM4uGxUEtMdFiurUXOWkLjfxix6qcF6sa3lujyuby0vAeVhQC4Mp4JbfqfPe0YrfQiqkgeFHIq4Rld76xPKf4zQE1GuMAFuUzizpyvue398zK5UKtGR3lKEpcNS/V0lZfeZajSZC558W1jeZ+XN0jWilGbo2P3jo3baORxAE10jqN3IElSQ31ZK4NNLrPBZePcfUzqU029fhYfjTuU4H5Ki+u8bY8me8eOkWjyEmx0qscLTvf7TsJPapbRZOemk/rlA5ubD82db6b2ZU9tAFqYpzQ4qhVLee7lV7vFZ2sFOZVJXfgfHeAnsy1hcZ+HNVzB4qfav5d63MjieoJ2/JCwIme1ERLme+y3T1ylhfN/LjKJGqbubg2dV9PVS4TipEToKVcXJ1xcGGOdxOZ69HWHppZlbXr7Frt5TbqUXq6dNkgaoci65mYZU73Kljt58WMZj27ULrQcPZNg9mq7V1Lj+m20DiRupiW5c9899A2GqdSG+binO+3Wnbeo3clURVg7izz7YBasT167C4TBFendVD2qVk3d2SF9tASGA0fXSoqRrGOM9890lYai8a4dpLhHdDVY3iZUGPCB9C0f+sduxYfRLBGIapN/ybFlYte1ZN8elhONPbjqLmv1iDz3SOrK2iWuBaLbMlOMt+tk9ejeZlQZpzUskbanvPdG+SWGfU6VFQ4bB07350c2kNDNMmU1Qx5dex8Nw+e9IhdJggujWvLkfnu0bLcqNujFRLXbuZ7EXoj3IqhuF5lG9m2CnbbSvpwb2p/O2h57kDx4AaZb64iq10Weqy1jqYZ8MqlMmp9nRvv7uGYoLiW1+LahXbClz13YeXhTPqoXXPXUjf3mOgSms3W4fIHRsx/p/GCGW3/Sg/LDgGujFe273z30B00ti8qStDrZb5bT6A2deR6lLeI5lYlo2K9yo5s/B4dKw7HHWiVtZrOd+us9QIr7aHRRKn5BWpqO99c9t7c+aa6exadsIdmaDoHHDWWPaz4ZuuZ7x4ry466XapzecFQ2dGdrGbYVBV2qCuf/fqHQADcpo6tH7ymmx21atC0dKF6KnHNWah1Mt9tc9vhal4vueQreOy5Kfxy//O478vv73qnrR40dAeqp1o1yRPUVJHdrfM6+J2/EgNB77m6Lra/6vIbcMNlF+C+f7642722GtBg0kfZAyNacr47R8dryW48ZQzPj8cvOTSZ2PmZd53zd4aub3/Vlf+BGy+/EA9e+yKVwBZCXqKdRE21cDZalaECLZic9eA99XxEp2eFtOWOVDr7yYNHIj/55/f+zt8burbj7L+8ATdfcQHuv/bSrvflyoIbDi2Vj2jpKPO9cES3jBOIEJRSsEwLIb+LzXzhxOnk3McPj0d3/tv7XvsJl0t/ySv/8mv43lUX4oFrXhwqtChMdXusaFW24Ehz2ekaON/d0bQMQYS8aWHA74LyGrAtG6Zpbk+n7Y+Z+fw7v3Hpud/RdO3msy//xrM/mAjz1q3H44y/+NrK9HLX0MA4AReNk5Yy341O18oMus4bUJqWYBYK1B/wsEsTMASggWFb1rbZmbm/jUZiO2/5i9/9tG7op5z+59fRzr+5AA988T3d799jgKp1ThY6qv3MaQtLZXS8uK9TXyEIkFLCgELQ52JdEHQNMARBA0Na1lh2dvbq6Wh85+2X/+5nNV0/9ewPf1l894o34P4vvbgIdFYWqugirjT/WunqVszRJQUqHYkjci7YMk3q87ng1gUMQdAFFggkQFrW1tmZuY9EwrGdN3/won9yGfrpr7jyUvGND/wefv7ZPzkmHd1+kxvf5RXLHjbq/7rOd0UldH12lhpgJhRrCQkAK5CyEPS7WSNAFw5phgA0AhQDpqUwly0cP52c/aujE7Eff+2Sj3zB63Gd8bt/837xlUvOxc8+865ud/2S0EwW5pfLqHYHOtNp3HjPEh7RUpI4IoIggm1aNDQQ4LHNAyrgc0EjgJlhSUbBVijYCqbNyFsSs9nC5mhi5sqDRyI7v/DOq7/ocRsvO++S12ufecc52PXZd5etjLTaUP+6dKCBO9D6eUrd27UmEIqkwSFQMcPrNfj0HUMikzU5HMtjfGoGiWSG8paCrRhSMSwJ2Moh1C7kN8nZ/BWxZOaPP/7n/3rb0EDwW8JlPDFx4wfsrl14l6CjzuT9VjLf1UmfRoucL41SriCttMCmcHspsOMsyz8Xdw1tTGFsewHhWJYPHprGkfFpyszlYUmGZDjElQjMFzYmZguXRZLZtxLR9aedd8ZnABSOHQ3tQy9FTjqvbi1Tr9y90oUSaaUXM0CGIdwbtn2PsH23nEu81TWX+F+hDWn32Ik5xBMZ3n8whr37pzAVSVPelLAZkAqwigQO9BkbBlx8fjgc+xLWGnGLFxqt1d21HO/2st9LG0UqrUoCgaEAECDlITkT+4Kx9Yxv6tnU76jc7B8bufTrNo/MjGzathlnvSKLgwcjvPuJw3j2QJiSMzlYijEyEODjBz0Eq8CmXK1jXH3oqLEQWyNyGqvP5hOSOwNXWJVEjuSUDB7jhDPAmZk4lLxd23jSTm0mepoys3/AZuaiwYHsSUPHbdTO+O1TMD6e4IcfPsB79hwivw5IswB4vceo65cGfXE8rAkVHfZ+cdXDJVuVgmheVTonI0mBVy5cXmRXgZkfyT595yOBM9/2Vbbz58EuvN3jL7xqi8sTHBY5hMwUP7Q3KoJeZ0KfWnsCBx0V5XnL8Nwi7mBPC3BIW1j2UjGDnZmUquK40fOdH4vsAktzHEp+k7yDt8LKXKUKk5+QySkSdo6dSIzT9LVI3LyarIghl9As893d/GkFHMIcaSMAqkQXkax5/Oj5EKPng5QA7HyGgHESpSmz5NwERRUg1yBzznMHAHSS+e4AnccqaUHqgAWJQ5XEVYOOuxA0+oZSW51t5efiJidYpRDzpK3qm86pISxJCQDI0iXXkbhGKAWsCYACr+LISX041nULVUCNMt/dh+OAlyxLhiNxqDHGtdxwctQl81od4+p2VSNUuQsr0PDyWCUzQ3HxyfSdSFyZoaN4CcUw3UeD0gU0CXfUzHy3cur2LqQZyv04LnY2kQCAjlQllfwT5tVMXF00dL6bZb65zvZuoCRtRXsCih31CVBnqhIOgZKdcW6toWq5jFYnfdTZ2bX2L2TAS5kBxQAJAlEHEldunarVbpjVhliQmnZq7aoPa7W4bxnycXB8OMUomZhtS1y1870GeSv5cfWvvrnzvRLg+YhJKWoyryo7ME6AcrdibY5xerWKW51t4CrnGwtWZScSVzxXyRVYnW1ujObPHQCWs2VLsiqpLGpSJI7blTjGggPO4GIEZu1RJ2rpwob++KL9dQKay32hxQy4Y1E6ZjwRcadWJcGROKm6f+1d6Q+0VVXQJJHaxcGiVHPCzAvGiTP4daAqnaiJo3LXorwtWtq3ClyfpJrlDl1TulxRsrCgKoFOJK7iJljdkZO6EIt9gHLnu2xPs8aVPOP6WFo+DmXqjYv+F4jRgR9XbDgkr82UTun6F6V1OkJXrbMFiVNFg6JoDTKoA4krnUutZYljOOXOS7j47o8SC36cUiUHvKSsO1SVKB/j1h5ztY2TFjPfHTjjnZfnUaXzPR856UDiSpCKF/J6awy1l/YtxyppFZWFqEqSUtTyHcUqnXPxWo5VNq9ibQQul76udYAxf3dVSVxn7kDxXaq1HDkpX9q3bed70RH14QwsHfaRmC/sUbwwxnVsnBSvWzKv3VhlexLXyAHvbusdV4CLlmDZGIcOgsylm2DtS1y9IpPaJNVXiw26oL2K9UVfprKgsORSeV7nqtLxB4uxyjXInA6AuIqk1uZ81+uShruWFGRmLHT2/BjXoTvARedbdXdw7hoEly+XUQ9N29XtIgbHYy4RVlJvRAKdSByKWXTJqz4fV3+5jEU7mzViKcmAju3X4vycYqhLKUcnCEHc0RgHLJwLaFovtRoxb5w0K61cppuyw9OQM76pBT+O5/NxnY1xJYlTzGuyWEgHo7mqrIcVa69eNEzUggkPQIjOqrxKFqVUDLmSzVjOHmnoDrRYQtlywzvsodjEYbi9bvJ63ey2iLUck5P4Jgtub378m2+HZA2W1CChg2EAEJAgCM2Nky++ZtF1zBs5q778vjaKEsctOd/Ve7k9G7/jkWTPg3uwJ6HzWWOjeNUwyfSczZkC24MqFgv/6OuvUdA2MGiSgDSApNCM/Inv/Zf8f//1S9nbtxl3/8MbAU0UitNYBQMkFUMqQC7P5LIVR+WqC3XRJPM9f0xLJ2obr/vDt+If/vHfcc/Tij504aj+yhNdBGaX4uQOztI1OsiSjDmleI5txC07mXj8mj+YGFy/I2wrGlcK4Wd23Wn29bmvZ0u8DJqxSdM0n65rbgW9UKyIXlPQudZaCdyEpOqqsFbp6Nh4ExACODiVxadunaBLfm+U33SmjwzNKS1kxS7bVoO2zYPS5uMti2EV1zmxbMCy2U49vSdr2ZxmiIKmu/ZuHdu40zeQf3q2oBJ+r57lA18Fbf/gseSiLTiqsswBX5T5rvpCbY5WRtkIQUjMmPjKzkmanB7md7+2DwG3I262zbBKL6kW/rYVLIt10+aQZauQaTMsaW5XpJ/u87h+MjTg+dbxQwH9i5/+kX3HJ96N4T4PXnPF9ceAijb7orVJH0vYv5Sja12wIBQsiW/fG6XP3hHH4TizKq1fUiTLtis/W7JEImBJgiWBXEGOJmfzF49HZ+/4xWNHbuwLeS7sD7j8P77/KG756Lvw5PUf6nrnL6kfuHyqVbvVzE03dgelQp9fPDlNn7otjCePSJYKZQQtJs+WDEuh+CJYCjAlkDVlf2Km8LYjkbnv3vPE5HdGBjx/GPBqfZ/+r3244a/fiZkfXb1yDWsDotaqMnU5WEXGFxVXX3j6yBx97odh3LvPYlsS7Go1WSJPoviiine7+J4tyEA8bb7xhXDmprufin/v5OOC7/S5taHf/9jD+Ncr/wQPfvfDx7rJFVh4DFk1ukDScp+SiKAJQng6T9f9d5h+/HiO85ZgKatUZZmk2WUSV/nu/J0tsDeaNs87MJX5xv88Of39c1468H6PS4y++2/24NrL34t7v7ySBkz9UcxZoKaDLu3wgRJdkVkhCHN5G7feH6Nwqp/PP9XHOmzHaKkjaZaksn1lxyjn3ZTsmi3Y58zk8q9MzKo/e8s5Q/9p6PT9c64aH7/2ivfjtI35bjRlUYfVbXNJVbZfdt7Ip1t5CHLU5C/2JOmm+9OIZgQrVVstLiKrfF9R8hQLEAnYivRURv3WkZh1ze7n8zuvfsfgRwyNTnjdR/rg8XV3wQYq+78aOrfkXbVCVMu5n+41tGi0PHVolpJzNl9weh+v8xNZqlxd1lOVxXcJKEUgEiChQZAGIg2ShZjJ4fSsJU9PZa1Lrn6PvOVXO29/8PixC7qYWqh/6kVL+9ZecK2s52tMyVodMldsatFoGY/n6NaHErQ3qlhBK5O2aumrfJeKgCJZgkSRQDH/t2KB2Ty9ZDJJn7jr7se/lcnOjXavMfV3lVmVzZ3v+mi5FnpFOCYiCEFIZSz8dHeCdh8tsCKN7UaSpgBbEVBGFs0T6LyXJFCQBoZAtoBRy7LdXW1Lne2ioapcRuf7WKQqBTnO+q+fnaYHDs7BhsZSVUsaYMty0qrJKhJZ/iqSauiCDY26djNSqYS7VtvmIycdZr5Xk5qs2XgiKMXYczhN9+1LwmRihoApUeEKKKYqYkqvSmmjspeuaQVN18xuXn29Pc7Svlw1jpWhVWJWM4Elo+VwLENzeZtPHxtkoRlkWQq2hEOa0OqqRmd7JamAgMelpQ3dcAHoqrqshYZzB+qizv6WHhlxjFBaPT0xW6CH9sVoNptnQ9cgi2a/qClt5cZJJbGCNLgMLaZpRtccOmpQQCxacQcaS+HayiALImQLNh4/GKfkzCyHvBqLptK2eLwTQsDtMsZJ66aqbPT8uGZF5Ys+VL1aJG01cUtFZ/3Zo0kajyYQ9BDrmrZY0mqMd6JEqtDgcbsmCKKjKrPmHTY/qaUmKlVljfKE1RYhWS7Mj3uRGdp3eBJuzWS3S3d8uCppK5FVPtZpQkifzz3e5Y5pJHEltFCewDX/rLOhJjpvJEM4C6YtvJbcK0WjLZLK0hMHjpKy0uxziwWCqsY7UYymEGnQNFEI+H2TrUWelh+Vj9ks76cWK7wW9jbOgi+tdRoPBN3PDgbdB/0efc7QBURRYpZKZslomc2aeGz/UUqnw8rvZi4RVCltCy9NiGwo5I/V97SWDmpwZmfuQCdnbSR9yw4//ujVx3/+2aPpb04msmPJjHXKbNY6PZO3T8mZ9ljBUussW3mkWkweUWv9SkQwLYknD06K7XmTt2waY1MFyJniVZK2BenTNUwPDg3Flzq/sFPojYJVy1zdvBR+2ZIqx4wjc3n7yCP743cfmtyL7/39uwMP74+vj6Zy21Jz1kvnctbpmYJ9ct6UxxcsOWRJNlQbZJac9f1HY5TJFfjkbTsY2hBJXixxuqamB4YG57o776A0W30x9HJRX62Z7+qOfurfP4RM4Vw8eyQ9x8wH0hnrwC+enNqVTO0S/37VR0N7j85sjKfzO2ay1qlzOeu0TN7ekbfkZtNS/bZUWmllolq/UTJaxuMzlC3swRk7diiPf7OwlVYheYbGk+vWb8pEp46RxLVcrtzq/m5+u4jT/vRfFm2TP/sU7vjkp1TBUimlOBVN5Z/Z9dD+O/jZv9WvufbXAy+E546LzxReks6Yp2Xy9qnZgjyxYMmNpiVDtmJSVeudCCJMz+bx4J5nxBknFtTwuh3CUq558nQhw96+oIUpazma1HZH6Us9YcuFeVT81yVor/9/i7bd+8+XYudte2xmxCxbxcbjmd33PP7Idw7fcqXrpp8/P3Q0ltmSnCucPJOxTsvk7ZfmTLm9YMlR01Z+KR1VlM3bePiZ/eKUsSyPbTkDNvqIAOiaOkp+TQLdIa4ZFk2zaivz3YaCl5JzSqncSjbunCsXP5X46a9fhl8/HTUBTOVNOXVgYvaBR/c9jrs+937vPXsiI1PT2bHkXOGU2ax9ejZvn5I17a0FU63be2jck8nlcPL2l0F3j0AXPIFjOIg4EseoMwYu3QF3VgOSsZn03Md8A/zksWpoCS9931cqW/jLj+Knj56NydhsDsDhTN4+/Mj+xC9fmHiGbv3YuwOPHUyMhqdz29IZ89R0NndaOPzUyaeeeOrogM83ruwG1sMyod7JF1RlB5nv8i11aSU+bKv8VbtfeOj7F45dsOoeqkHnfrrm9vuu/QCnMuasUphNzZkH7to9tWt27ofi85de3Tc6kFi/edicKMxySErVvaqhBreFXmtXZ7JV9S0CNBc/Q2778slvnXrXjqsYm3b4u9bG5carL69Us49d90H86B+/oLxuT5KhJRULFMx8NpXI3AnwjpW+vtrGSbuWZTVnRHD7xP3+YXFZ+Gn56Muu2ovXvvGUlW7bsuLMD3x10bbUn3zJnpst/MCW8mKAAsv9m40iI8Ugc5NlLtC68y0EwRd0/XRwo/fi2KHMo2f+sR/nrnHS6qF/vQeaSzxq2vnHqdUQTXuoH2RmZsFFh3T+hcV/o2obKo4HwICmaRwa8N+8afvgnyZjmX1v/7sz8doLTz7W/dtVvOYPNs5YKruTlvCo7Hqo59ozmPRQMPQCs9LhrCauSotHcJEV5z8ubimtiMIKzuJnzjuz9Hi9cmTDwK9fsm3sn9LxzPR7rvjf2HLCwLHu165j6qBkd0DsIl1dwcD6UgixVr1cfROuhRA+O36loRvwenyz+tkvf9Xr82aehUaKIBQJYudxlsREBBJi/rMQxUAriIlIaUJjTdOUbhjs9/nVGy96ffbm6++UH/vye0Da2luCohNs3K7jgV1Hnn3ywL13BQLB35NSCimlLpU0pLR1xUpjZmJWQipFSkohlSSUwm7KufuZi6t6zxerlp5uIuBxe/Iul2vc6/M9Hgr1/Xr9yMZH6MoPfAoFMw9NdwpAhShVOxFIUDE2R/P7hNDm43zOExQJQhNwuz0YGV6P91325mPdlyuO6z5+N6atZzZFwlNDBdMUplnwWLYVsG07ALBHSqkpJQ3Ltn22bfXZ0g4ppbxKSU0xu6W0g7Zt91m2FZBSuooa0L35uC08M5N+JBgM3bVx4+aH//zPPnz4jFeNmr9/3tvw/wF3HB8lavioTwAAAABJRU5ErkJggg==", Me = {
	site: {
		name: "Divergent Cortex",
		context: "Foundation"
	},
	foundation: { dir: "../foundation" },
	home: "../portal/",
	portal: {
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
			}
		]
	},
	pages: [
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
			title: "Watch board",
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
		}
	]
}, Ne = "cortex-shell.sidebar";
function Pe(e) {
	return e === "palimpsest" ? "./" : `../${e}/`;
}
function Fe(e, t) {
	return e === "palimpsest" ? `./?area=${encodeURIComponent(t)}` : e === "synapse" ? t === "watch" ? "../synapse/" : `../synapse/?open=${encodeURIComponent(t)}` : `../${e}/`;
}
function Ie() {
	try {
		return window.localStorage.getItem(Ne) !== "hidden";
	} catch {
		return !0;
	}
}
function Le({ currentPage: e, onSelectPage: t, children: n }) {
	let [r, i] = (0, l.useState)(Ie), a = Me.portal.doors, o = a.find((e) => e.id === "palimpsest"), s = Me.pages.filter((e) => e.door === "palimpsest"), c = a.filter((e) => e.id !== "palimpsest");
	return /* @__PURE__ */ (0, C.jsxs)("div", {
		className: "app-shell",
		"data-light": o ? o.light : "",
		children: [
			/* @__PURE__ */ (0, C.jsx)("a", {
				className: "app-shell__skip",
				href: "#workspace",
				children: "Skip to workspace"
			}),
			/* @__PURE__ */ (0, C.jsxs)("header", {
				className: "app-shell__header",
				children: [
					/* @__PURE__ */ (0, C.jsxs)("button", {
						type: "button",
						className: "app-shell__brand",
						"aria-expanded": r,
						"aria-controls": "site-nav",
						"data-site-toggle": "",
						title: "Show or hide the site navigation",
						onClick: () => {
							i((e) => {
								let t = !e;
								try {
									window.localStorage.setItem(Ne, t ? "shown" : "hidden");
								} catch {}
								return t;
							});
						},
						children: [
							/* @__PURE__ */ (0, C.jsx)("span", {
								className: "app-shell__mark",
								children: /* @__PURE__ */ (0, C.jsx)("img", {
									className: "cortex-brand-mark",
									src: je,
									alt: "",
									"aria-hidden": "true",
									draggable: !1
								})
							}),
							Me.site.name,
							/* @__PURE__ */ (0, C.jsx)("span", {
								className: "app-shell__brand-caret",
								"aria-hidden": "true"
							})
						]
					}),
					/* @__PURE__ */ (0, C.jsx)("nav", {
						className: "app-shell__doors",
						"aria-label": "Projects",
						children: a.map((e) => /* @__PURE__ */ (0, C.jsx)("a", {
							className: "app-shell__door",
							"data-light": e.light,
							href: Pe(e.id),
							"aria-current": e.id === "palimpsest" ? "location" : void 0,
							onClick: e.id === "palimpsest" ? (e) => {
								e.preventDefault(), t("usage");
							} : void 0,
							children: /* @__PURE__ */ (0, C.jsx)("span", {
								className: "app-shell__door-name",
								children: e.display_name
							})
						}, e.id))
					}),
					/* @__PURE__ */ (0, C.jsx)("div", { className: "app-shell__tray" })
				]
			}),
			/* @__PURE__ */ (0, C.jsxs)("div", {
				className: "app-shell__body",
				children: [/* @__PURE__ */ (0, C.jsxs)("nav", {
					className: "app-shell__sidebar",
					id: "site-nav",
					"aria-label": "Site navigation",
					hidden: !r,
					children: [/* @__PURE__ */ (0, C.jsxs)("div", {
						className: "app-shell__group",
						"data-light": o ? o.light : "",
						children: [o && /* @__PURE__ */ (0, C.jsx)("span", {
							className: "app-shell__group-heading",
							children: o.display_name
						}), s.map((n) => /* @__PURE__ */ (0, C.jsx)("a", {
							className: "app-shell__link",
							href: Fe("palimpsest", n.id),
							"aria-current": n.id === e ? "page" : void 0,
							onClick: (e) => {
								e.preventDefault(), t(n.id);
							},
							children: n.title
						}, n.id))]
					}), /* @__PURE__ */ (0, C.jsxs)("div", {
						className: "app-shell__site",
						children: [/* @__PURE__ */ (0, C.jsx)("a", {
							className: "app-shell__link",
							href: "../../../index.html",
							children: "Portal"
						}), c.map((e) => {
							let t = Me.pages.filter((t) => t.door === e.id);
							return /* @__PURE__ */ (0, C.jsxs)("div", {
								className: "app-shell__group",
								"data-light": e.light,
								children: [/* @__PURE__ */ (0, C.jsx)("span", {
									className: "app-shell__group-heading",
									children: e.display_name
								}), t.map((t) => /* @__PURE__ */ (0, C.jsx)("a", {
									className: "app-shell__link",
									href: Fe(e.id, t.id),
									children: t.title
								}, `${e.id}-${t.id}`))]
							}, e.id);
						})]
					})]
				}), /* @__PURE__ */ (0, C.jsx)("main", {
					id: "workspace",
					tabIndex: -1,
					className: "app-shell__main",
					children: n
				})]
			})
		]
	});
}
// src/SourceDialog.tsx
var Re = O.$showcase_cards ?? {}, ze = O.$dialog ?? {};
function Be(e) {
	return e == null ? d : typeof e == "object" ? JSON.stringify(e).slice(0, 80) : String(e);
}
function Ve({ sourceId: e, match: t, project: n, apiData: r, onClose: i }) {
	if ((0, l.useEffect)(() => {
		if (!e) return;
		let t = (e) => {
			e.key === "Escape" && i();
		};
		return window.addEventListener("keydown", t), () => window.removeEventListener("keydown", t);
	}, [e, i]), !e) return null;
	let a = Re[e];
	if (!a) return /* @__PURE__ */ (0, C.jsxs)(C.Fragment, { children: [/* @__PURE__ */ (0, C.jsx)("div", {
		className: "cortex-dialog-overlay",
		onClick: i
	}), /* @__PURE__ */ (0, C.jsxs)("div", {
		className: "cortex-dialog",
		role: "dialog",
		"aria-modal": "true",
		"aria-label": "Where this number comes from",
		style: {
			inset: "auto",
			top: "50%",
			left: "50%",
			transform: "translate(-50%, -50%)",
			width: "min(760px, calc(100vw - 32px))",
			maxHeight: "calc(100dvh - 48px)"
		},
		children: [/* @__PURE__ */ (0, C.jsxs)("div", {
			className: "cortex-dialog-heading",
			children: [/* @__PURE__ */ (0, C.jsxs)("div", {
				style: {
					display: "flex",
					alignItems: "center",
					gap: "var(--cortex-space-sm)",
					flexWrap: "wrap",
					minWidth: 0
				},
				children: [/* @__PURE__ */ (0, C.jsx)("h2", {
					style: {
						margin: 0,
						fontFamily: "var(--cortex-font-display)",
						fontWeight: 400
					},
					children: e
				}), /* @__PURE__ */ (0, C.jsx)("span", {
					className: "cortex-tag",
					"data-tone": "critical",
					children: "no source entry"
				})]
			}), /* @__PURE__ */ (0, C.jsx)("button", {
				type: "button",
				className: "cortex-button",
				"data-slot": "button",
				"data-variant": "quiet",
				"data-size": "small",
				onClick: i,
				"aria-label": "Close",
				children: /* @__PURE__ */ (0, C.jsx)("span", {
					className: "cortex-button__face",
					children: "close"
				})
			})]
		}), /* @__PURE__ */ (0, C.jsx)("p", {
			style: {
				margin: 0,
				color: "var(--cortex-text-primary)"
			},
			children: "Help is not configured for this card."
		})]
	})] });
	let o = a.route ?? "", s = r[o] ?? void 0, c = Array.isArray(s?.rows) ? s.rows : [], u = [
		"cost",
		"cache",
		"tokens",
		"events",
		"range"
	].includes(e) && o === "usage-summary", f = null;
	e === "calendar" && o === "usage-calendar" ? f = c.find((e) => !!e.is_busiest_day) ?? null : [
		"flow",
		"streams",
		"models",
		"daily",
		"costProv"
	].includes(e) && [
		"usage-flow",
		"usage-model-streams",
		"usage-models",
		"usage-daily-by-lane",
		"usage-cost-by-provider"
	].includes(o) || u ? f = c[0] ?? null : t ? f = c.find((e) => String(e[t.field] ?? "") === t.value) ?? c[0] ?? null : c.length > 0 ? f = c[0] : s && !s.rows && typeof s == "object" && (f = s);
	let p = (a.fields ?? []).map((e) => typeof e == "string" ? {
		name: e,
		meaning: ""
	} : {
		name: e.name,
		meaning: e.meaning ?? ""
	}).map((e) => ({
		name: e.name,
		meaning: e.meaning,
		value: f && e.name in f ? "= " + Be(f[e.name]) : "= " + d
	})), m = [...a.caveats ?? [], ...a.open ? [a.open] : []], h = a.status === "live", g = ze[h ? a.wired === !1 ? "route_unwired" : "route_available" : "route_proposed"] ?? "", _ = h && a.wired !== !1 ? "ok" : "warning", v = ze[h && a.wired !== !1 ? "reported_footer" : "example_footer"] ?? "", y = (a.title ?? e) + (t ? " · " + t.value : ""), b = o ? ke(o, n) : d;
	return /* @__PURE__ */ (0, C.jsxs)(C.Fragment, { children: [/* @__PURE__ */ (0, C.jsx)("div", {
		className: "cortex-dialog-overlay",
		onClick: i
	}), /* @__PURE__ */ (0, C.jsxs)("div", {
		className: "cortex-dialog",
		role: "dialog",
		"aria-modal": "true",
		"aria-label": "Where this number comes from",
		style: {
			inset: "auto",
			top: "50%",
			left: "50%",
			transform: "translate(-50%, -50%)",
			width: "min(760px, calc(100vw - 32px))",
			maxHeight: "calc(100dvh - 48px)"
		},
		children: [
			/* @__PURE__ */ (0, C.jsxs)("div", {
				className: "cortex-dialog-heading",
				children: [/* @__PURE__ */ (0, C.jsxs)("div", {
					style: {
						display: "flex",
						alignItems: "center",
						gap: "var(--cortex-space-sm)",
						flexWrap: "wrap",
						minWidth: 0
					},
					children: [/* @__PURE__ */ (0, C.jsx)("h2", {
						style: {
							margin: 0,
							fontFamily: "var(--cortex-font-display)",
							fontWeight: 400
						},
						children: y
					}), /* @__PURE__ */ (0, C.jsx)("span", {
						className: "cortex-tag",
						"data-tone": _,
						children: g
					})]
				}), /* @__PURE__ */ (0, C.jsx)("button", {
					type: "button",
					className: "cortex-button",
					"data-slot": "button",
					"data-variant": "quiet",
					"data-size": "small",
					onClick: i,
					"aria-label": "Close",
					children: /* @__PURE__ */ (0, C.jsx)("span", {
						className: "cortex-button__face",
						children: "close"
					})
				})]
			}),
			/* @__PURE__ */ (0, C.jsxs)("div", {
				style: {
					display: "grid",
					gridTemplateColumns: "minmax(110px, auto) minmax(0, 1fr)",
					gap: "var(--cortex-space-sm) var(--cortex-space-md)",
					alignItems: "start",
					fontSize: "0.875rem"
				},
				children: [
					/* @__PURE__ */ (0, C.jsx)("span", {
						style: {
							fontFamily: "var(--cortex-font-mono)",
							fontSize: "0.75rem",
							color: "var(--cortex-steel-bright)"
						},
						children: "what it shows"
					}),
					/* @__PURE__ */ (0, C.jsx)("p", {
						style: {
							margin: 0,
							color: "var(--cortex-text-primary)",
							textWrap: "pretty"
						},
						children: a.shows ?? ""
					}),
					/* @__PURE__ */ (0, C.jsx)("span", {
						style: {
							fontFamily: "var(--cortex-font-mono)",
							fontSize: "0.75rem",
							color: "var(--cortex-steel-bright)"
						},
						children: "how to read it"
					}),
					/* @__PURE__ */ (0, C.jsx)("p", {
						style: {
							margin: 0,
							color: "var(--cortex-text-primary)",
							textWrap: "pretty"
						},
						children: a.read ?? ""
					}),
					/* @__PURE__ */ (0, C.jsx)("span", {
						style: {
							fontFamily: "var(--cortex-font-mono)",
							fontSize: "0.75rem",
							color: "var(--cortex-steel-bright)"
						},
						children: "request"
					}),
					/* @__PURE__ */ (0, C.jsx)("code", {
						style: {
							fontFamily: "var(--cortex-font-mono)",
							color: "var(--cortex-data-frost)",
							overflowWrap: "anywhere"
						},
						children: b
					}),
					/* @__PURE__ */ (0, C.jsx)("span", {
						style: {
							fontFamily: "var(--cortex-font-mono)",
							fontSize: "0.75rem",
							color: "var(--cortex-steel-bright)"
						},
						children: "sql view"
					}),
					/* @__PURE__ */ (0, C.jsx)("code", {
						style: {
							fontFamily: "var(--cortex-font-mono)",
							color: "var(--cortex-threshold-bloom)"
						},
						children: a.sql_view ?? "not reported"
					}),
					/* @__PURE__ */ (0, C.jsx)("span", {
						style: {
							fontFamily: "var(--cortex-font-mono)",
							fontSize: "0.75rem",
							color: "var(--cortex-steel-bright)"
						},
						children: "fields"
					}),
					/* @__PURE__ */ (0, C.jsx)("div", {
						style: {
							display: "flex",
							flexDirection: "column",
							gap: "var(--cortex-space-xs)"
						},
						children: p.map((e) => /* @__PURE__ */ (0, C.jsxs)("div", {
							style: {
								display: "flex",
								gap: "var(--cortex-space-sm)",
								alignItems: "baseline",
								flexWrap: "wrap"
							},
							children: [
								/* @__PURE__ */ (0, C.jsx)("span", {
									className: "cortex-badge cortex-tone--violet",
									children: e.name
								}),
								/* @__PURE__ */ (0, C.jsx)("span", {
									style: {
										color: "var(--cortex-steel-bright)",
										fontSize: "0.8125rem"
									},
									children: e.meaning
								}),
								/* @__PURE__ */ (0, C.jsx)("code", {
									style: {
										fontFamily: "var(--cortex-font-mono)",
										color: "var(--cortex-data-frost)",
										fontVariantNumeric: "tabular-nums"
									},
									children: e.value
								})
							]
						}, e.name))
					}),
					/* @__PURE__ */ (0, C.jsx)("span", {
						style: {
							fontFamily: "var(--cortex-font-mono)",
							fontSize: "0.75rem",
							color: "var(--cortex-steel-bright)"
						},
						children: "filters"
					}),
					/* @__PURE__ */ (0, C.jsx)("p", {
						style: {
							margin: 0,
							color: "var(--cortex-text-primary)",
							textWrap: "pretty"
						},
						children: a.filters ?? "None."
					}),
					/* @__PURE__ */ (0, C.jsx)("span", {
						style: {
							fontFamily: "var(--cortex-font-mono)",
							fontSize: "0.75rem",
							color: "var(--cortex-steel-bright)"
						},
						children: "calculation"
					}),
					/* @__PURE__ */ (0, C.jsx)("p", {
						style: {
							margin: 0,
							padding: "var(--cortex-space-sm) var(--cortex-space-md)",
							borderRadius: "var(--cortex-radius-sm)",
							background: "var(--cortex-void)",
							fontFamily: "var(--cortex-font-mono)",
							fontSize: "0.8125rem",
							lineHeight: 1.6,
							color: "var(--cortex-text-primary)",
							textWrap: "pretty"
						},
						children: a.formula ?? ""
					}),
					/* @__PURE__ */ (0, C.jsx)("span", {
						style: {
							fontFamily: "var(--cortex-font-mono)",
							fontSize: "0.75rem",
							color: "var(--cortex-steel-bright)"
						},
						children: "freshness"
					}),
					/* @__PURE__ */ (0, C.jsx)("code", {
						style: {
							fontFamily: "var(--cortex-font-mono)",
							color: "var(--cortex-text-primary)"
						},
						children: a.freshness ?? ""
					}),
					m.length > 0 && /* @__PURE__ */ (0, C.jsxs)(C.Fragment, { children: [/* @__PURE__ */ (0, C.jsx)("span", {
						style: {
							fontFamily: "var(--cortex-font-mono)",
							fontSize: "0.75rem",
							color: "var(--cortex-status-warning)"
						},
						children: "known issues"
					}), /* @__PURE__ */ (0, C.jsx)("div", {
						style: {
							display: "flex",
							flexDirection: "column",
							gap: "var(--cortex-space-xs)"
						},
						children: m.map((t, n) => /* @__PURE__ */ (0, C.jsx)("span", {
							className: "cortex-tag",
							"data-tone": "warning",
							style: {
								whiteSpace: "normal",
								alignSelf: "flex-start"
							},
							children: t
						}, `${e}-caveat-${n}`))
					})] })
				]
			}),
			/* @__PURE__ */ (0, C.jsx)("p", {
				style: {
					margin: 0,
					fontFamily: "var(--cortex-font-mono)",
					fontSize: "0.75rem",
					color: "var(--cortex-steel-bright)"
				},
				children: v
			})
		]
	})] });
}
// src/PalimpsestWorkspace.tsx
var He = [
	"usage",
	"quotas",
	"archive",
	"pipeline",
	"system"
];
function Ue() {
	let e = new URLSearchParams(window.location.search).get("area");
	return e && He.includes(e) ? e : "usage";
}
function We() {
	let [e, t] = (0, l.useState)(Ue), [n, r] = (0, l.useState)(14), [i, a] = (0, l.useState)({}), [o, s] = (0, l.useState)("all projects"), [c, f] = (0, l.useState)({}), [p, m] = (0, l.useState)(""), [h, g] = (0, l.useState)(null), [v, y] = (0, l.useState)([]);
	(0, l.useEffect)(() => {
		document.title = u.page_title || "Palimpsest";
	}, []), (0, l.useEffect)(() => {
		let e = () => t(Ue());
		return window.addEventListener("popstate", e), () => window.removeEventListener("popstate", e);
	}, []), (0, l.useEffect)(() => {
		let t = !1, n = Ee[e];
		return Promise.all(n.map((e) => Oe(e).then((t) => [e, t], (t) => [e, { error: {
			code: "fetch_failed",
			message: t instanceof Error ? t.message : String(t)
		} }]))).then((e) => {
			t || f((t) => {
				let n = { ...t };
				for (let [t, r] of e) n[t] = r;
				return n;
			});
		}).catch((e) => {
			t || m(e instanceof Error ? e.message : String(e));
		}), () => {
			t = !0;
		};
	}, [e]);
	let b = (0, l.useCallback)((e) => {
		t(e), y([]);
		let n = new URL(window.location.href);
		n.searchParams.set("area", e), window.history.replaceState(null, "", n.toString());
	}, []), x = (0, l.useCallback)((e) => {
		a((t) => ({
			...t,
			[e]: !t[e]
		}));
	}, []), S = (0, l.useCallback)((e, t) => {
		g({
			id: e,
			match: t ?? null
		});
	}, []), w = (0, l.useCallback)(() => {
		g(null);
	}, []), T = (0, l.useCallback)((e) => {
		y([e]);
	}, []), E = (0, l.useCallback)(() => {
		y([]);
	}, []), O = (0, l.useCallback)(() => {
		y((e) => e.slice(0, -1));
	}, []), k = (0, l.useCallback)((e) => {
		y((t) => [...t, e]);
	}, []), A = c.health, j = c["usage-daily-state"]?.rows?.[0] ?? null, te = c["claude-token-check-alerts"], M = A?.engine_state ? `● engine ${A.engine_state}` : d, N = A?.last_tick_at ? `last tick ${A.last_tick_at}` : d, ne = A?.open_generations == null ? d : `${_(A.open_generations)} open generations`, re = j?.usage_rows == null ? d : `${_(j.usage_rows)} usage rows`, ie = A ? A.degraded ? "degraded" : "captured" : d, ae = te?.available == null ? d : String(te.available);
	return /* @__PURE__ */ (0, C.jsx)(Le, {
		currentPage: e,
		onSelectPage: b,
		children: /* @__PURE__ */ (0, C.jsxs)("div", {
			style: {
				display: "flex",
				minHeight: "100vh",
				backgroundColor: "#06060C",
				backgroundImage: "radial-gradient(ellipse at 82% 78%, rgba(155,107,255,0.13), transparent 52%), radial-gradient(ellipse at 22% 24%, rgba(155,107,255,0.10), transparent 46%)",
				color: "#D6D6E6",
				fontFamily: "var(--cortex-font-sans)",
				fontSize: "0.9375rem",
				lineHeight: 1.6
			},
			children: [/* @__PURE__ */ (0, C.jsxs)("div", {
				style: {
					flex: 1,
					minWidth: 0,
					display: "flex",
					flexDirection: "column"
				},
				children: [
					p && /* @__PURE__ */ (0, C.jsx)("div", {
						className: "cortex-tag",
						"data-tone": "critical",
						role: "alert",
						children: p
					}),
					/* @__PURE__ */ (0, C.jsxs)("div", {
						style: {
							display: "flex",
							alignItems: "center",
							gap: "6px 22px",
							flexWrap: "wrap",
							padding: "10px 28px",
							background: "rgba(9,9,14,0.7)",
							boxShadow: "0 6px 16px rgba(6,6,12,0.4)",
							fontFamily: "var(--cortex-font-mono)",
							fontSize: "0.75rem",
							color: "#8A8AA8"
						},
						children: [
							/* @__PURE__ */ (0, C.jsx)("span", {
								className: "cortex-tag",
								"data-tone": "ok",
								children: M
							}),
							/* @__PURE__ */ (0, C.jsx)("span", {
								className: "cortex-tag",
								children: N
							}),
							/* @__PURE__ */ (0, C.jsx)("span", {
								className: "cortex-tag",
								"data-tone": "frost",
								children: ne
							}),
							/* @__PURE__ */ (0, C.jsx)("span", {
								className: "cortex-tag",
								"data-tone": "frost",
								children: re
							}),
							/* @__PURE__ */ (0, C.jsx)("span", {
								className: "cortex-tag",
								"data-tone": "warning",
								children: ie
							}),
							/* @__PURE__ */ (0, C.jsx)("span", { style: { flex: 1 } }),
							/* @__PURE__ */ (0, C.jsx)("button", {
								type: "button",
								className: "cortex-button",
								"data-slot": "button",
								"data-variant": "consequential",
								"data-size": "small",
								onClick: () => b("system"),
								children: /* @__PURE__ */ (0, C.jsxs)("span", {
									className: "cortex-button__face",
									children: [
										"▲ ",
										ae,
										" open alerts"
									]
								})
							})
						]
					}),
					e === "usage" && /* @__PURE__ */ (0, C.jsx)(xe, {
						apiData: c,
						range: n,
						onRange: r,
						srcOff: i,
						onToggleSource: x,
						project: o,
						onProject: s,
						showHarness: !0,
						onOpenSource: S,
						onOpenModal: T
					}),
					e === "quotas" && /* @__PURE__ */ (0, C.jsx)(le, {
						apiData: c,
						showHarness: !0,
						onOpenSource: S,
						onOpenModal: T
					}),
					e === "archive" && /* @__PURE__ */ (0, C.jsx)(ee, {
						apiData: c,
						onOpenSource: S,
						onOpenModal: T
					}),
					e === "pipeline" && /* @__PURE__ */ (0, C.jsx)(D, {
						apiData: c,
						showHarness: !0,
						onOpenSource: S,
						onOpenModal: T
					}),
					e === "system" && /* @__PURE__ */ (0, C.jsx)(fe, {
						apiData: c,
						showHarness: !0,
						onOpenSource: S,
						onOpenModal: T
					}),
					/* @__PURE__ */ (0, C.jsx)(Ve, {
						sourceId: h?.id ?? null,
						match: h?.match ?? null,
						project: o,
						apiData: c,
						onClose: w
					})
				]
			}), /* @__PURE__ */ (0, C.jsx)(Ae, {
				chain: v,
				showHarness: !0,
				onClose: E,
				onBack: O,
				onDrill: k
			})]
		})
	});
}
// src/main.tsx
var Ge = document.getElementById("root");
if (!Ge) throw Error("Palimpsest root element is missing");
(0, c.createRoot)(Ge).render(/* @__PURE__ */ (0, C.jsx)(We, {}));

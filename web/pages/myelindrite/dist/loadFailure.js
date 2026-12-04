import { i as e, r as t, t as n } from "./client-log-COd3pOKC.js";
// src/loadFailure.ts
function r(r, i) {
	e({
		endpoint: n.endpoint,
		context: n.context
	});
	let a = i instanceof Error ? i.message : String(i);
	t(/* @__PURE__ */ Error("MyelinDrite page load failed for " + r + ": " + a), {
		source: "myelindrite.page.load",
		data: { asset: r }
	});
}
export { r as reportLoadFailure };

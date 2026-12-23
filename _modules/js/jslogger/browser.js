"use strict";
// Browser-compatible CMTrace record transport for jslogger.
// The browser has no file system, so this entry sends one bounded record per
// call to a configured endpoint. It is the canonical browser sibling of
// logger.js and is consumed directly by browser pages.
(function (root) {
  const LEVELS = new Set(["info", "success", "warning", "error", "verbose", "debug"]);
  let endpoint = "/api/log";
  let context = "browser";

  function initBrowserLog(options) {
    if (options && typeof options.endpoint === "string" && options.endpoint) endpoint = options.endpoint;
    if (options && typeof options.context === "string" && options.context) context = options.context;
  }

  function buildRecord(message, level) {
    return {
      level: LEVELS.has(level) ? level : "error",
      context: context,
      message: String(message === undefined || message === null ? "" : message).slice(0, 1000)
    };
  }

  function log(message, level) {
    const record = buildRecord(message, level);
    try {
      if (root.navigator && typeof root.navigator.sendBeacon === "function" &&
          typeof root.Blob === "function") {
        root.navigator.sendBeacon(endpoint,
          new root.Blob([JSON.stringify(record)], {type: "application/json"}));
        return true;
      }
    } catch (_) {
      // No transport available. The caller keeps its visible fallback.
    }
    return false;
  }

  root.JsLogger = {initBrowserLog: initBrowserLog, log: log, buildRecord: buildRecord};
})(typeof globalThis !== "undefined" ? globalThis : window);

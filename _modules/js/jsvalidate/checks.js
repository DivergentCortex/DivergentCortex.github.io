"use strict";

const { log } = require("../jslogger");

function requirePositiveInteger(value, name = "Value") {
  if (!Number.isSafeInteger(value) || value <= 0) {
    log("Positive integer validation rejected (reason=not_safe_positive_integer)", "warning");
    const label = typeof name === "string" && name.trim() ? name.trim() : "Value";
    throw new TypeError(`${label} must be a positive safe integer.`);
  }
  log("Positive integer validation completed (result=accepted)", "verbose");
  return value;
}

module.exports = { requirePositiveInteger };

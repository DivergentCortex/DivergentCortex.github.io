"use strict";

const { log } = require("../jslogger");

function readEnv(name, defaultValue) {
  const key = name === null || name === undefined ? "" : String(name).trim();
  if (!key) {
    log("Environment read rejected (reason=empty_name)", "warning");
    throw new TypeError("Environment variable name cannot be empty.");
  }
  const raw = process.env[key];
  const missing = raw === undefined || raw.trim() === "";
  log(`Environment read completed (source=${missing ? "default" : "environment"})`, "verbose");
  return missing ? defaultValue : raw.trim();
}

function requireEnv(name) {
  const value = readEnv(name);
  if (value === undefined) {
    log("Required environment read rejected (reason=missing_value)", "warning");
    throw new TypeError("Required environment variable is missing or blank.");
  }
  log("Required environment read completed (result=present)", "verbose");
  return value;
}

function coerceInteger(value, defaultValue) {
  const missing = value === undefined || value === null || value === "";
  const coerced = missing ? defaultValue
    : typeof value === "number" ? value : Number(String(value).trim());
  if (coerced !== undefined && (!Number.isFinite(coerced) || !Number.isInteger(coerced))) {
    log("Integer coercion rejected (reason=non_finite_or_non_integer)", "warning");
    throw new TypeError("Cannot coerce a finite integer.");
  }
  log(`Integer coercion completed (source=${missing ? "default" : "input"})`, "verbose");
  return coerced;
}

function getEnvInteger(name, defaultValue) {
  const value = coerceInteger(readEnv(name), defaultValue);
  log("Environment integer read completed (result=resolved)", "verbose");
  return value;
}

module.exports = { readEnv, requireEnv, getEnvInteger, coerceInteger };

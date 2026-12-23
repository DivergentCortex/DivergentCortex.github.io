"use strict";

const Module = require("node:module");
const path = require("node:path");
const { resolvePath, directoryExists } = require("./paths");
const { log } = require("../jslogger");

const ALIAS_PREFIX = "@modules/";
const REGISTRATION = Symbol.for("cortex.modules.commonjs.alias.v1");

// One process-wide registration is intentional: native require uses this shared
// resolver. The immutable registry also makes separately loaded copies agree.
function registerModuleAlias(projectRoot) {
  const rootDetail = typeof projectRoot === "string" ? JSON.stringify(projectRoot) : typeof projectRoot;
  let modulesRoot;
  log(`CommonJS module alias registration requested (root=${rootDetail})`, "info");
  try {
    if (typeof projectRoot !== "string" || !path.isAbsolute(projectRoot)) {
      throw new TypeError("Module alias registration requires an absolute project root.");
    }
    modulesRoot = resolvePath(projectRoot, "_modules", "js");
    const existing = Module[REGISTRATION];
    if (existing) {
      if (existing.modulesRoot !== modulesRoot || Module._resolveFilename !== existing.resolver) {
        const error = new Error("The CommonJS alias root conflicts or its installed resolver was replaced.");
        error.code = "ERR_MODULE_ALIAS_CONFLICT";
        throw error;
      }
      log(`CommonJS module alias registration completed (reused=true, root=${rootDetail}, bridge=${JSON.stringify(modulesRoot)})`, "success");
      return modulesRoot;
    }
    if (!directoryExists(modulesRoot)) {
      const error = new Error("The project _modules/js bridge is missing.");
      error.code = "MODULE_NOT_FOUND";
      throw error;
    }
    if (typeof Module._resolveFilename !== "function") {
      throw new TypeError("This runtime does not expose the supported CommonJS resolver.");
    }
    const nativeResolver = Module._resolveFilename;
    function resolveModuleAlias(request, ...args) {
      if (typeof request !== "string" || !request.startsWith(ALIAS_PREFIX)) {
        return Reflect.apply(nativeResolver, this, [request, ...args]);
      }
      try {
        const segments = request.slice(ALIAS_PREFIX.length).split("/");
        if (segments.some((segment) => segment === "." || segment === ".."
          || !/^[A-Za-z0-9_.-]+$/.test(segment))) {
          const error = new Error("Invalid canonical module alias.");
          error.code = "MODULE_NOT_FOUND";
          throw error;
        }
        const filename = resolvePath(modulesRoot, ...segments);
        const resolved = Reflect.apply(nativeResolver, this, [filename, ...args]);
        log(`Canonical CommonJS module resolution completed (request=${JSON.stringify(request)}, bridge=${JSON.stringify(modulesRoot)}, filename=${JSON.stringify(resolved)})`, "verbose");
        return resolved;
      } catch (error) {
        log(`Canonical CommonJS module resolution failed (request=${JSON.stringify(request)}, bridge=${JSON.stringify(modulesRoot)}, error_type=${JSON.stringify(error.name)}, error_code=${JSON.stringify(error.code)}, error=${JSON.stringify(error.message)})`, "error");
        throw error;
      }
    }
    const registration = Object.freeze({ modulesRoot, resolver: resolveModuleAlias });
    Module._resolveFilename = resolveModuleAlias;
    try {
      Object.defineProperty(Module, REGISTRATION, { value: registration });
    } catch (error) {
      Module._resolveFilename = nativeResolver;
      throw error;
    }
    log(`CommonJS module alias registration completed (reused=false, root=${rootDetail}, bridge=${JSON.stringify(modulesRoot)})`, "success");
    return modulesRoot;
  } catch (error) {
    log(`CommonJS module alias registration failed (root=${rootDetail}, bridge=${JSON.stringify(modulesRoot)}, active_bridge=${JSON.stringify(Module[REGISTRATION]?.modulesRoot)}, error_type=${JSON.stringify(error.name)}, error_code=${JSON.stringify(error.code)}, error=${JSON.stringify(error.message)})`, "error");
    throw error;
  }
}

module.exports = { registerModuleAlias };

/**
 * Loads a project's path script. It has its own entry, outside index.ts, because importing a
 * file chosen at run time cannot be scanned ahead of execution: a script that does not load
 * path scripts must not carry that import in its import graph.
 */
import * as fs from "node:fs";
import { createRequire } from "node:module";
import * as path from "node:path";
import { pathToFileURL } from "node:url";
import { getProjectRoot } from "./project-root.js";
import { followLinks } from "./real-path.js";
export const PROJECT_PATHS_FILE = "project_paths.ts";
/** The resolved project root has no path script. */
export class ProjectPathsNotFound extends Error {
    name = "ProjectPathsNotFound";
}
const loadedPaths = new Map();
const requireScript = createRequire(import.meta.url);
/** The path script of the project that contains start, which must exist. */
function projectPathsScript(start, options) {
    const root = getProjectRoot(start, options);
    const script = path.join(root, PROJECT_PATHS_FILE);
    if (!fs.existsSync(script) || fs.statSync(script).isDirectory()) {
        throw new ProjectPathsNotFound(`Project root '${root}' has no ${PROJECT_PATHS_FILE}. Each project defines its paths in that one file at its root.`);
    }
    return script;
}
/**
 * loadProjectPaths for a caller that cannot wait: the path script is required, which needs a
 * Node that loads TypeScript and ES modules through require. Returns the same module instance
 * as loadProjectPaths and throws the same errors.
 */
export function loadProjectPathsSync(start, options = {}) {
    return requireScript(projectPathsScript(start, options));
}
/**
 * The path script (<root>/project_paths.ts) of the project that contains start, loaded once
 * per project. It is imported from its file, which is why this is asynchronous. Rejects with
 * ProjectRootNotFound when no root is found and ProjectPathsNotFound when the root has no
 * path script.
 */
export async function loadProjectPaths(start, options = {}) {
    const script = projectPathsScript(start, options);
    const key = followLinks(script);
    let loading = loadedPaths.get(key);
    if (loading === undefined) {
        loading = import(pathToFileURL(script).href);
        loadedPaths.set(key, loading);
        loading.catch(() => loadedPaths.delete(key));
    }
    return loading;
}

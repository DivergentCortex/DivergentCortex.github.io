/**
 * Project root resolution from filesystem indicators, or a registry the caller supplies.
 * Mirrors py/pypaths/project_root.py, which carries the rules and their reasons.
 */
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { followLinks } from "./real-path.js";
import { normpath } from "./text.js";
const MODULES_LINK = "_modules";
const LINKED_DOCUMENTS = ["README.md", "CHANGELOG.md"];
const DOCS_FOLDER = "docs";
// The link must outweigh the other three indicators combined.
const MODULES_WEIGHT = LINKED_DOCUMENTS.length + 2;
const MINIMUM_EVIDENCE = 2;
/** No registered project contains the start path and no folder above it looks like a root. */
export class ProjectRootNotFound extends Error {
    name = "ProjectRootNotFound";
}
function expandHome(text) {
    if (text === "~")
        return os.homedir();
    return text.startsWith(`~${path.sep}`) || text.startsWith("~/") ? `${os.homedir()}${text.slice(1)}` : text;
}
function lstat(target) {
    try {
        return fs.lstatSync(target);
    }
    catch {
        return undefined;
    }
}
function isDirectory(target) {
    try {
        return fs.statSync(target).isDirectory();
    }
    catch {
        return false;
    }
}
function startDirectory(start) {
    let candidate;
    if (start === undefined || start === null) {
        const script = process.argv[1];
        candidate = script && fs.existsSync(script) ? script : process.cwd();
    }
    else {
        const text = String(start);
        if (!text.trim())
            throw new TypeError("Path cannot be empty.");
        candidate = expandHome(text);
    }
    const absolute = normpath(path.resolve(candidate));
    return isDirectory(absolute) ? absolute : path.dirname(absolute);
}
function indicatorsOf(folder) {
    const found = [];
    const modules = path.join(folder, MODULES_LINK);
    // A link whose target is absent on this machine still marks the root.
    if (lstat(modules)?.isSymbolicLink() || fs.existsSync(modules))
        found.push(MODULES_LINK);
    found.push(...LINKED_DOCUMENTS.filter((name) => lstat(path.join(folder, name))?.isSymbolicLink()));
    if (isDirectory(path.join(folder, DOCS_FOLDER)))
        found.push(DOCS_FOLDER);
    return found;
}
function evidence(indicators) {
    return indicators.reduce((total, name) => total + (name === MODULES_LINK ? MODULES_WEIGHT : 1), 0);
}
/** Slug and registered path. An unreadable or malformed registry lists nothing. */
function registeredPaths(file) {
    let document;
    try {
        document = JSON.parse(fs.readFileSync(file, "utf8"));
    }
    catch {
        return [];
    }
    if (typeof document !== "object" || document === null || Array.isArray(document))
        return [];
    const paths = [];
    for (const [slug, entry] of Object.entries(document)) {
        const registered = entry?.path;
        if (typeof registered === "string" && registered.trim()) {
            paths.push([slug, normpath(expandHome(registered.trim()))]);
        }
    }
    return paths;
}
function fromRegistry(start, file) {
    // Real paths on both sides, so a project reached through a link still matches its entry.
    const realStart = followLinks(start);
    let best;
    for (const [slug, registered] of registeredPaths(file)) {
        const real = followLinks(registered);
        if (realStart !== real && !realStart.startsWith(path.join(real, path.sep)))
            continue;
        const depth = real.split(path.sep).filter(Boolean).length;
        if (best === undefined || depth > best.depth)
            best = { depth, slug, registered };
    }
    if (best === undefined)
        return undefined;
    return { path: best.registered, source: "registry", slug: best.slug, indicators: indicatorsOf(best.registered) };
}
function fromIndicators(start) {
    let best;
    let folder = start;
    for (;;) {
        const found = indicatorsOf(folder);
        const score = evidence(found);
        // Strictly greater keeps the nearest folder on a tie.
        if (score >= MINIMUM_EVIDENCE && (best === undefined || score > best.score)) {
            best = { score, folder, found };
        }
        const parent = path.dirname(folder);
        if (parent === folder)
            break;
        folder = parent;
    }
    if (best === undefined)
        return undefined;
    return { path: normpath(best.folder), source: "indicators", slug: null, indicators: best.found };
}
/**
 * Resolve the root of the project that contains start and report how it was found. start is
 * a file or folder inside the project; without it the running script is used, then the
 * working directory. Throws ProjectRootNotFound when neither the registry nor the
 * indicators name a root, and TypeError for a blank start.
 */
export function resolveProjectRoot(start, options = {}) {
    const directory = startDirectory(start);
    const registered = options.registry === undefined
        ? undefined
        : fromRegistry(directory, expandHome(options.registry));
    const resolved = registered ?? fromIndicators(directory);
    if (resolved === undefined) {
        throw new ProjectRootNotFound(`No project root found from '${directory}': no registered project contains it and no folder above it `
            + `has a ${MODULES_LINK} link or at least ${MINIMUM_EVIDENCE} of README.md link, CHANGELOG.md link and `
            + `${DOCS_FOLDER}/.`);
    }
    return resolved;
}
/** The root of the project that contains start. See resolveProjectRoot. */
export function getProjectRoot(start, options = {}) {
    return resolveProjectRoot(start, options).path;
}

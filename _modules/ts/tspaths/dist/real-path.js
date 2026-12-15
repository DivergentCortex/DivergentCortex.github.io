/** Symlink-resolving path operations, matching pypaths. */
import { lstatSync, readlinkSync, realpathSync } from "node:fs";
import * as path from "node:path";
import { normalizeInput, normpath } from "./text.js";
// The kernel's own limit; past it a link loop is left unresolved, as os.path.realpath does.
const LINK_LIMIT = 40;
function linkTarget(candidate) {
    try {
        return lstatSync(candidate).isSymbolicLink() ? readlinkSync(candidate) : undefined;
    }
    catch {
        return undefined;
    }
}
/**
 * os.path.realpath (non-strict): follow every link that exists and keep the rest as written.
 * ".." is applied after the link before it is followed, so it is the target's parent.
 */
export function followLinks(target) {
    const absolute = path.isAbsolute(target) ? target : `${process.cwd()}${path.sep}${target}`;
    let resolved = path.parse(absolute).root;
    const pending = absolute.slice(resolved.length).split(path.sep);
    let hops = 0;
    while (pending.length) {
        const part = pending.shift();
        if (part === "" || part === ".")
            continue;
        if (part === "..") {
            resolved = path.dirname(resolved);
            continue;
        }
        const next = path.join(resolved, part);
        let link = linkTarget(next);
        if (link === undefined || hops >= LINK_LIMIT) {
            resolved = next;
            continue;
        }
        hops += 1;
        if (path.isAbsolute(link)) {
            resolved = path.parse(link).root;
            link = link.slice(resolved.length);
        }
        pending.unshift(...link.split(path.sep));
    }
    return resolved;
}
/** os.path.join: a later absolute part restarts the path, and nothing is normalized. */
export function osJoin(parts) {
    return parts.reduce((joined, part) => {
        if (path.isAbsolute(part))
            return part;
        return joined.endsWith(path.sep) ? `${joined}${part}` : `${joined}${path.sep}${part}`;
    });
}
/**
 * Join the parts and resolve every symlink, returning the absolute normalized path. For
 * callers that must know where a path really leads. A path that does not exist resolves as
 * far as it exists. Mirrors pypaths.real_path.
 */
export function realPath(...parts) {
    if (!parts.length) {
        throw new TypeError("realPath requires at least one path part.");
    }
    return normpath(followLinks(osJoin(parts.map((part) => normalizeInput(part)))));
}
/**
 * Real path of relative under root, or null unless it stays inside root: null for an absolute
 * relative path, a ".." segment, any symbolic link among the segments below root, or a result
 * outside the real root. root itself may be reached through links. Advisory against races:
 * open the result with O_NOFOLLOW. Mirrors pypaths.contained_real_path.
 */
export function containedRealPath(root, relative) {
    const realRoot = realPath(root);
    const text = normalizeInput(relative);
    if (path.isAbsolute(text))
        return null;
    let current = realRoot;
    for (const part of text.split(path.sep)) {
        if (part === "" || part === ".")
            continue;
        if (part === "..")
            return null;
        current = path.join(current, part);
        if (linkTarget(current) !== undefined)
            return null;
    }
    const resolved = normpath(followLinks(current));
    return resolved === realRoot || resolved.startsWith(path.join(realRoot, path.sep)) ? resolved : null;
}
/**
 * Resolve the symlinks of an existing target; an absent one keeps its lexical absolute path,
 * even below a linked folder. Other errors propagate. Not a containment or authorization
 * check. Mirrors pypaths.real_path_if_present.
 */
export function realPathIfPresent(value) {
    if (typeof value !== "string" || value.length === 0) {
        throw new TypeError("Path must be a non-empty string.");
    }
    const absolute = path.resolve(value);
    try {
        return realpathSync(absolute);
    }
    catch (error) {
        if (error instanceof Error && "code" in error
            && (error.code === "ENOENT" || error.code === "ENOTDIR")) {
            return absolute;
        }
        throw error;
    }
}

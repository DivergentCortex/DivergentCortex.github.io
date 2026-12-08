import { isAbsolute } from "node:path";
/** Return an absolute native path unchanged, without checking the filesystem. */
export function requireAbsolutePath(value, name = "path") {
    if (typeof value !== "string" || value.length === 0 || !isAbsolute(value)) {
        throw new TypeError(`${name} must be a non-empty absolute path.`);
    }
    return value;
}
/** Return the original non-empty array after checking every native path. */
export function requireAbsolutePaths(values, name = "paths") {
    if (!Array.isArray(values) || values.length === 0) {
        throw new TypeError(`${name} must be a non-empty array of absolute paths.`);
    }
    for (const [index, value] of values.entries()) {
        requireAbsolutePath(value, `${name}[${index}]`);
    }
    return values;
}

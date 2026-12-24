/** Return an absolute native path unchanged, without checking the filesystem. */
export declare function requireAbsolutePath(value: unknown, name?: string): string;
/** Return the original non-empty array after checking every native path. */
export declare function requireAbsolutePaths(values: unknown, name?: string): readonly string[];

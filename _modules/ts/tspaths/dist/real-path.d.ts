import { type PathInput } from "./text.js";
/**
 * os.path.realpath (non-strict): follow every link that exists and keep the rest as written.
 * ".." is applied after the link before it is followed, so it is the target's parent.
 */
export declare function followLinks(target: string): string;
/** os.path.join: a later absolute part restarts the path, and nothing is normalized. */
export declare function osJoin(parts: readonly string[]): string;
/**
 * Join the parts and resolve every symlink, returning the absolute normalized path. For
 * callers that must know where a path really leads. A path that does not exist resolves as
 * far as it exists. Mirrors pypaths.real_path.
 */
export declare function realPath(...parts: PathInput[]): string;
/**
 * Real path of relative under root, or null unless it stays inside root: null for an absolute
 * relative path, a ".." segment, any symbolic link among the segments below root, or a result
 * outside the real root. root itself may be reached through links. Advisory against races:
 * open the result with O_NOFOLLOW. Mirrors pypaths.contained_real_path.
 */
export declare function containedRealPath(root: PathInput, relative: PathInput): string | null;
/**
 * Resolve the symlinks of an existing target; an absent one keeps its lexical absolute path,
 * even below a linked folder. Other errors propagate. Not a containment or authorization
 * check. Mirrors pypaths.real_path_if_present.
 */
export declare function realPathIfPresent(value: unknown): string;

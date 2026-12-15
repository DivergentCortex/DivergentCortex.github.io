import { type ProjectRootOptions } from "./project-root.js";
import type { PathInput } from "./text.js";
export declare const PROJECT_PATHS_FILE = "project_paths.ts";
/** The resolved project root has no path script. */
export declare class ProjectPathsNotFound extends Error {
    name: string;
}
/**
 * loadProjectPaths for a caller that cannot wait: the path script is required, which needs a
 * Node that loads TypeScript and ES modules through require. Returns the same module instance
 * as loadProjectPaths and throws the same errors.
 */
export declare function loadProjectPathsSync<T = Record<string, unknown>>(start?: PathInput, options?: ProjectRootOptions): T;
/**
 * The path script (<root>/project_paths.ts) of the project that contains start, loaded once
 * per project. It is imported from its file, which is why this is asynchronous. Rejects with
 * ProjectRootNotFound when no root is found and ProjectPathsNotFound when the root has no
 * path script.
 */
export declare function loadProjectPaths<T = Record<string, unknown>>(start?: PathInput, options?: ProjectRootOptions): Promise<T>;

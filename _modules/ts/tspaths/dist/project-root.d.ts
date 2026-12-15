import { type PathInput } from "./text.js";
/** No registered project contains the start path and no folder above it looks like a root. */
export declare class ProjectRootNotFound extends Error {
    name: string;
}
/** A resolved root and how it was found. slug is the registry key, null for a discovered root. */
export interface ProjectRoot {
    readonly path: string;
    readonly source: "registry" | "indicators";
    readonly slug: string | null;
    readonly indicators: readonly string[];
}
export interface ProjectRootOptions {
    /** Path of a projects.json the caller chooses to honor; none is read otherwise. */
    readonly registry?: string;
}
/**
 * Resolve the root of the project that contains start and report how it was found. start is
 * a file or folder inside the project; without it the running script is used, then the
 * working directory. Throws ProjectRootNotFound when neither the registry nor the
 * indicators name a root, and TypeError for a blank start.
 */
export declare function resolveProjectRoot(start?: PathInput, options?: ProjectRootOptions): ProjectRoot;
/** The root of the project that contains start. See resolveProjectRoot. */
export declare function getProjectRoot(start?: PathInput, options?: ProjectRootOptions): string;

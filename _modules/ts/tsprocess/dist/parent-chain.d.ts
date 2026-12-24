import type { ProcessIdentity } from "./identity.js";
/**
 * Derive this process's actual ancestors within its own OS account, never from input. The nearest
 * parent comes first. The walk ends at the first ancestor owned by a different account or at pid 1's
 * parent. A bound exceeded, a cycle, a parent that moved while being read, an unreadable owner and
 * an ancestor on another boot or pid namespace each refuse with a ProcessInspectionError, so an
 * ancestry that cannot be proven is never returned short.
 *
 * Port of pyprocess inspect_parent_chain.
 */
export declare function inspectParentChain(options?: {
    readonly maxDepth?: number;
}): readonly ProcessIdentity[];

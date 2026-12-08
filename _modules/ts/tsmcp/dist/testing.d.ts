import type { Registry } from "./registry.js";
export declare function assertConsistent(reg: Registry, expectedNames: Iterable<string>): void;
export declare function assertNoCrossFamilyImports(familiesRoot: string): void;
export declare function assertEquivalent(reg: Registry, callLegacy: (name: string, args: Record<string, unknown>) => Promise<unknown>, callFamily: (name: string, args: Record<string, unknown>) => Promise<unknown>, cases: Iterable<readonly [string, Record<string, unknown>]>, ignoreKeys?: Iterable<string>): Promise<void>;

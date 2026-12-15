/** Classification without importing a logger, framework or credential backend. */
import { ErrorDefinition } from "./codes.js";
/**
 * A domain family marks its own error class with its registry code under this symbol, so it is
 * recognized by identity without this family importing it. A subclass mark overrides its parent's.
 * A class that merely shares a name is not recognized.
 */
export declare const DOMAIN_CODE: unique symbol;
/** Return fixed public metadata; never format the supplied error. */
export declare function classifyError(error: unknown): ErrorDefinition;

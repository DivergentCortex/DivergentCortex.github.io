import type { HostConnection, Row } from "./types.js";
/** A reservation cannot enroll without changing its generation. */
export declare class ActivationRefused extends Error {
    constructor(message: string);
}
/**
 * Canonical project_path: real path with no trailing slash.
 *
 * Empty stays empty and the literal "desktop" is returned unchanged; a bare "/" canonicalizes to "".
 */
export declare function canonicalProjectPath(projectPath: string): string;
/**
 * Lock and return the exact reservation generation, or refuse.
 *
 * The row is locked FOR UPDATE on the caller's connection. A missing row or a different project
 * refuses generation_mismatch; a closed or abandoned row refuses inactive_generation; an expired
 * pending lease refuses expired_generation.
 */
export declare function lockGeneration(conn: HostConnection, agentId: string, leaseToken: string, projectPath: string): Promise<Row>;

/** D-Bus session-bus environment discovery for child processes. */
import { getEnv } from "../../tsconfig/dist/index.js";
export const SESSION_BUS_VARIABLE = "DBUS_SESSION_BUS_ADDRESS";
/**
 * Return the DBUS_SESSION_BUS_ADDRESS entry a child process should receive.
 *
 * Mirrors pyprocess.session_bus_environment. The existing DBUS_SESSION_BUS_ADDRESS
 * wins when set to non-blank text. Otherwise the address is
 * unix:path=<runtime dir>/bus, where the runtime dir is XDG_RUNTIME_DIR when set to
 * non-blank text and /run/user/<uid> when not. Reads go through tsconfig getEnv, so
 * values are trimmed and blank counts as unset. The result is a one-entry record to
 * merge into a child environment; this process's environment is not written.
 * Throws when a uid is needed and the platform has no process.getuid.
 */
export function sessionBusEnvironment() {
    let address = getEnv(SESSION_BUS_VARIABLE);
    if (address === undefined) {
        let runtimeDir = getEnv("XDG_RUNTIME_DIR");
        if (runtimeDir === undefined) {
            if (typeof process.getuid !== "function") {
                throw new Error("sessionBusEnvironment needs process.getuid when XDG_RUNTIME_DIR is unset.");
            }
            runtimeDir = `/run/user/${process.getuid()}`;
        }
        address = `unix:path=${runtimeDir}/bus`;
    }
    return { [SESSION_BUS_VARIABLE]: address };
}

import type { Variant } from "dbus-next";
export type DbusValue = string | boolean | Buffer | Variant | readonly DbusValue[] | {
    readonly [key: string]: DbusValue;
};
/** The class name of a caught value, the only thing about a failure this module reports. */
export declare function failureClass(error: unknown): string;
export declare class DbusConnection {
    #private;
    private constructor();
    /** Connect to the session bus and wait for the bus handshake, bounded by timeoutMs. */
    static open(timeoutMs: number): Promise<DbusConnection>;
    /** Call one method and return the reply body. A D-Bus error reply rejects with a DBusError. */
    call(destination: string, path: string, iface: string, member: string, signature?: string, body?: readonly DbusValue[]): Promise<unknown[]>;
    close(): void;
}

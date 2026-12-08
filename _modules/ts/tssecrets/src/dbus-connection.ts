/**
 * dbus-connection.ts - one bounded D-Bus session-bus connection for one operation.
 *
 * Wraps dbus-next at its message level only: no introspection and no proxy objects. The session
 * bus address comes from tsprocess sessionBusEnvironment, which rebuilds it from XDG_RUNTIME_DIR
 * or /run/user/<uid> for clients that strip the user-session variables; process.env is never
 * written. dbus-next leaves a pending call unsettled when its socket fails, so every call here is
 * raced against the connection's failure and one deadline for the whole operation.
 */
import { DBusError, Message, sessionBus } from "dbus-next";
import type { MessageBus, Variant } from "dbus-next";
import { SESSION_BUS_VARIABLE, sessionBusEnvironment } from "../../tsprocess/dist/index.js";
import { BackendUnavailable } from "./errors.js";

export type DbusValue = string | boolean | Buffer | Variant | readonly DbusValue[] | { readonly [key: string]: DbusValue };

/** The class name of a caught value, the only thing about a failure this module reports. */
export function failureClass(error: unknown): string {
  if (error instanceof DBusError) return error.type;
  return error instanceof Error ? error.constructor.name : typeof error;
}

function unavailable(cause: string): BackendUnavailable {
  return new BackendUnavailable(
    `Attempted to reach the Secret Service over the D-Bus session bus. Blocked by: ${cause}. `
    + "Confirm the user session bus is reachable and a Secret Service provider (gnome-keyring) is running.",
  );
}

export class DbusConnection {
  readonly #bus: MessageBus;
  readonly #deadline: number;
  readonly #timeoutMs: number;
  readonly #dead: Promise<never>;
  #closed = false;

  private constructor(bus: MessageBus, timeoutMs: number) {
    this.#bus = bus;
    this.#timeoutMs = timeoutMs;
    this.#deadline = Date.now() + timeoutMs;
    this.#dead = new Promise<never>((_resolve, reject) => {
      bus.on("error", (error: unknown) => reject(unavailable(failureClass(error))));
    });
    // The failure promise is only awaited inside a race; a failure with no race pending is not unhandled.
    this.#dead.catch(() => undefined);
  }

  /** Connect to the session bus and wait for the bus handshake, bounded by timeoutMs. */
  static async open(timeoutMs: number): Promise<DbusConnection> {
    let address: string | undefined;
    try {
      address = sessionBusEnvironment()[SESSION_BUS_VARIABLE];
    } catch (error: unknown) {
      throw unavailable(failureClass(error));
    }
    let bus: MessageBus;
    try {
      bus = sessionBus({ busAddress: address });
    } catch (error: unknown) {
      throw unavailable(failureClass(error));
    }
    const connection = new DbusConnection(bus, timeoutMs);
    try {
      await connection.#race(new Promise<void>((resolve) => { bus.once("connect", resolve); }));
    } catch (error: unknown) {
      connection.close();
      throw error;
    }
    return connection;
  }

  /** Call one method and return the reply body. A D-Bus error reply rejects with a DBusError. */
  async call(
    destination: string, path: string, iface: string, member: string,
    signature?: string, body?: readonly DbusValue[],
  ): Promise<unknown[]> {
    const message = new Message({
      destination, path, interface: iface, member,
      ...(signature !== undefined ? { signature, body: [...(body ?? [])] } : {}),
    });
    const reply = await this.#race(this.#bus.call(message));
    return reply?.body ?? [];
  }

  close(): void {
    if (this.#closed) return;
    this.#closed = true;
    try {
      this.#bus.disconnect();
    } catch {
      // A connection that never completed its handshake has no stream to end.
    }
  }

  #race<T>(work: Promise<T>): Promise<T> {
    const remaining = this.#deadline - Date.now();
    let timer: ReturnType<typeof setTimeout> | undefined;
    const expired = new Promise<never>((_resolve, reject) => {
      timer = setTimeout(
        () => reject(unavailable(`no reply within ${this.#timeoutMs} ms`)),
        Math.max(remaining, 1),
      );
    });
    return Promise.race([work, this.#dead, expired]).finally(() => clearTimeout(timer));
  }
}

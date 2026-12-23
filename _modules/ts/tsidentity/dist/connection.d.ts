import { ListenerTask, Signal } from "./signal.js";
import type { AtomicWrite, ConnectFn, HostConnection, ListenerConnection, Row } from "./types.js";
/**
 * Casefold and normalize separators. No roster involved.
 */
export declare function canonicalize(agentId: string): string;
/**
 * Safe refusal reason: fixed refusal code or exception class only.
 *
 * Driver errors (node-postgres, credential storage) can carry a DSN or token,
 * so raw exception messages are never logged.
 */
export declare function refusalDetail(exc: Error): string;
/**
 * Connection-scoped process binding state. The constructor takes field overrides the way the
 * Python dataclass takes keyword arguments.
 */
export declare class ConnectionBindingState {
    seatId: string | null;
    bindingId: number | null;
    reservationId: number | null;
    launchToken: string | null;
    projectPath: string | null;
    boundOsPid: number | null;
    revoked: boolean;
    listenerThread: ListenerTask | null;
    listenerReady: Signal;
    listenerStop: Signal;
    lastRefusal: unknown;
    listenerConn: ListenerConnection | null;
    generation: number;
    constructor(init?: Partial<ConnectionBindingState>);
}
export interface StopListenerOptions {
    readonly bindingId?: number | null;
    readonly logTarget?: string;
}
/**
 * Stop active revocation listener and release its connection.
 *
 * A cleanup failure never replaces the refusal that caused the stop, so nothing is re-thrown;
 * the failure and the verified outcome are recorded instead, by exception class only.
 */
export declare function stopListener(s: ConnectionBindingState, options?: StopListenerOptions): Promise<void>;
/** Return the global default connection binding state. */
export declare function getBindingState(): ConnectionBindingState;
/** Reset connection binding state for clean test teardown or reconnect. */
export declare function resetBindingState(state?: ConnectionBindingState | null): Promise<void>;
export interface VerifyProcessBindingOptions {
    readonly serviceName?: string;
    readonly logTarget?: string;
}
/**
 * Reject a revoked, listener-dead, pid-mismatched, or never-established seat.
 *
 * O(1), no resolver call.
 */
export declare function verifyProcessBinding(state?: ConnectionBindingState | null, options?: VerifyProcessBindingOptions): void;
export interface ListenForBindingRevocationOptions {
    readonly connectFn?: ConnectFn | null;
    readonly serviceName?: string;
    readonly logTarget?: string;
    readonly onRevoked?: (() => void) | null;
    readonly generation?: number | null;
    /** Names the agent in the log lines. */
    readonly agentId?: string | null;
}
/**
 * LISTEN connection for this connection's binding_id, event-driven, not polled.
 *
 * generation is the admission attempt that started this listener. Once a later attempt or a reset
 * advances state.generation, this listener is stale: it stops, and it never writes the shared state.
 */
export declare function listenForBindingRevocation(bindingId: number, state: ConnectionBindingState, options?: ListenForBindingRevocationOptions): Promise<void>;
export interface AutoRegisterOptions {
    readonly seat?: string | null;
    /** Accepted and unused, as in pyidentity. */
    readonly projectPath?: string | null;
    /** A log label, never identity evidence. */
    readonly clientName?: string | null;
    readonly serviceName?: string;
    readonly state?: ConnectionBindingState | null;
    readonly parentTransport?: boolean;
    readonly conn?: HostConnection | null;
    readonly atomicWrite?: AtomicWrite | null;
    readonly connectFn?: ConnectFn | null;
    /** A binding row already resolved and attached for this process, skipping the resolver. */
    readonly resolvedVerified?: Row | null;
    readonly logTarget?: string;
    /** Seconds, as in pyidentity. */
    readonly readyTimeout?: number;
    readonly onBound?: ((seatId: string) => void) | null;
}
/**
 * Adopt the process binding established by Synapse; never mint identity.
 */
export declare function autoRegister(options?: AutoRegisterOptions): Promise<string | null>;
export interface GetProcessSeatIdOptions {
    readonly serviceName?: string;
    readonly conn?: HostConnection | null;
    readonly atomicWrite?: AtomicWrite | null;
    readonly connectFn?: ConnectFn | null;
}
/**
 * Return the authenticated or auto-registered process seat identity.
 */
export declare function getProcessSeatId(state?: ConnectionBindingState | null, options?: GetProcessSeatIdOptions): Promise<string | null>;

/**
 * Event primitives the identity port needs from the runtime.
 *
 * Python uses threading.Event and Thread.join(timeout). Node has neither; a listener is an async
 * task on one thread, so the same set/clear/is_set/wait contract is a Promise-based Signal and the
 * join is a bounded wait on the task's Promise.
 */
/** Port of threading.Event: set, clear, isSet and a bounded wait. */
export declare class Signal {
    private flag;
    private readonly waiters;
    isSet(): boolean;
    set(): void;
    clear(): void;
    /** Resolve true once the signal is set, or false when timeoutMs elapses first. */
    wait(timeoutMs: number): Promise<boolean>;
}
/**
 * Port of the daemon Thread that runs the revocation listener: Python reads Thread.is_alive() and
 * joins it; a Promise has no liveness query, so the task records its own.
 */
export declare class ListenerTask {
    readonly done: Promise<void>;
    private alive;
    /** `run` must not reject: the listener handles its own failures. */
    constructor(run: Promise<void>);
    isAlive(): boolean;
}
/**
 * Port of Thread.join(timeout): wait for the task, but never longer than timeoutMs. Resolves true
 * when the task settled first and false on timeout, where Python reads Thread.is_alive() afterwards.
 * A rejection of the task is rethrown to the caller.
 */
export declare function joinWithTimeout(task: Promise<unknown>, timeoutMs: number): Promise<boolean>;

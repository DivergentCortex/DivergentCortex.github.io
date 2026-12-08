/**
 * Event primitives the identity port needs from the runtime.
 *
 * Python uses threading.Event and Thread.join(timeout). Node has neither; a listener is an async
 * task on one thread, so the same set/clear/is_set/wait contract is a Promise-based Signal and the
 * join is a bounded wait on the task's Promise.
 */

/** Port of threading.Event: set, clear, isSet and a bounded wait. */
export class Signal {
  private flag = false;
  private readonly waiters = new Set<() => void>();

  isSet(): boolean {
    return this.flag;
  }

  set(): void {
    this.flag = true;
    for (const wake of [...this.waiters]) wake();
  }

  clear(): void {
    this.flag = false;
  }

  /** Resolve true once the signal is set, or false when timeoutMs elapses first. */
  wait(timeoutMs: number): Promise<boolean> {
    if (this.flag) return Promise.resolve(true);
    return new Promise<boolean>((resolve) => {
      const wake = (): void => {
        clearTimeout(timer);
        this.waiters.delete(wake);
        resolve(true);
      };
      const timer = setTimeout(() => {
        this.waiters.delete(wake);
        resolve(false);
      }, timeoutMs);
      this.waiters.add(wake);
    });
  }
}

/**
 * Port of the daemon Thread that runs the revocation listener: Python reads Thread.is_alive() and
 * joins it; a Promise has no liveness query, so the task records its own.
 */
export class ListenerTask {
  readonly done: Promise<void>;
  private alive = true;

  /** `run` must not reject: the listener handles its own failures. */
  constructor(run: Promise<void>) {
    this.done = run.finally(() => {
      this.alive = false;
    });
  }

  isAlive(): boolean {
    return this.alive;
  }
}

/**
 * Port of Thread.join(timeout): wait for the task, but never longer than timeoutMs. Resolves true
 * when the task settled first and false on timeout, where Python reads Thread.is_alive() afterwards.
 * A rejection of the task is rethrown to the caller.
 */
export async function joinWithTimeout(task: Promise<unknown>, timeoutMs: number): Promise<boolean> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const expired = new Promise<false>((resolve) => {
    timer = setTimeout(() => resolve(false), timeoutMs);
  });
  try {
    return await Promise.race([task.then(() => true), expired]);
  } finally {
    clearTimeout(timer);
  }
}

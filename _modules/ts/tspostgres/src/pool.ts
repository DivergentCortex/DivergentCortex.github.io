/**
 * pool.ts - a bounded connection pool over node-postgres clients.
 *
 * psycopg_pool, which py/pypostgres uses, has no Node twin: node-postgres' own Pool builds its
 * clients from a static config, but a connection here must resolve its credential by name at the
 * moment it is created (the pool retains a name, never a DSN). This pool is therefore a small
 * composition over a create function, with the same contract as psycopg_pool's:
 *
 *   - connections are created on demand, up to poolMax exist at once, and poolMin is the floor the idle reaper keeps;
 *   - a lease waits at most poolTimeoutSeconds, then fails (PoolTimeout);
 *   - an idle connection above poolMin is closed after poolMaxIdleSeconds;
 *   - a connection that errors or ends is discarded, never handed out again;
 *   - close() ends every connection within a bound and rejects every waiter.
 *
 * Failures here are internal signals (PoolTimeout, PoolClosed); the hosts translate them to the
 * public DatabaseError classes. The pool never logs: the hosts log with the secret name.
 */
import type { Client } from "pg";

export class PoolTimeout extends Error {
  constructor() {
    super("No connection became free in time.");
    this.name = "PoolTimeout";
  }
}

export class PoolClosed extends Error {
  constructor() {
    super("The connection pool is closed.");
    this.name = "PoolClosed";
  }
}

export interface PoolOptions {
  readonly min: number;
  readonly max: number;
  readonly timeoutMs: number;
  readonly maxIdleMs: number;
  /** Open one connected client; throws a public DatabaseError on failure. */
  readonly create: () => Promise<Client>;
}

interface Entry {
  readonly client: Client;
  broken: boolean;
  idleSince: number;
}

export interface Lease {
  readonly client: Client;
  /** Return the connection. discard=true closes it instead (after a failed transaction). */
  release(discard?: boolean): void;
}

interface Waiter {
  readonly resolve: (lease: Lease) => void;
  readonly reject: (error: Error) => void;
  readonly timer: ReturnType<typeof setTimeout>;
}

export class ClientPool {
  readonly #options: PoolOptions;
  readonly #idle: Entry[] = [];
  readonly #busy = new Set<Entry>();
  readonly #waiters: Waiter[] = [];
  readonly #drainWaiters: Array<() => void> = [];
  #pending = 0;
  #closed = false;
  #reaper: ReturnType<typeof setInterval> | undefined;

  /** Opens nothing: connections are created on lease, and poolMin is the floor the idle reaper keeps. */
  constructor(options: PoolOptions) {
    this.#options = options;
    const interval = Math.max(Math.min(options.maxIdleMs / 2, 5_000), 250);
    this.#reaper = setInterval(() => this.#reapIdle(), interval);
    this.#reaper.unref();
  }

  get size(): number {
    return this.#idle.length + this.#busy.size + this.#pending;
  }

  /** A connection, waiting at most timeoutMs for one to free up. */
  lease(): Promise<Lease> {
    if (this.#closed) return Promise.reject(new PoolClosed());
    for (;;) {
      const entry = this.#idle.pop();
      if (entry === undefined) break;
      if (entry.broken) {
        this.#discard(entry);
        continue;
      }
      return Promise.resolve(this.#checkout(entry));
    }
    return new Promise<Lease>((resolve, reject) => {
      const timer = setTimeout(() => {
        const index = this.#waiters.findIndex((waiter) => waiter.timer === timer);
        if (index >= 0) this.#waiters.splice(index, 1);
        reject(new PoolTimeout());
      }, this.#options.timeoutMs);
      this.#waiters.push({ resolve, reject, timer });
      this.#grow();
    });
  }

  /** Close every connection within timeoutMs. Waiters are rejected; leased connections are given the bound to return. */
  async close(timeoutMs: number): Promise<void> {
    if (this.#closed) return;
    this.#closed = true;
    if (this.#reaper !== undefined) clearInterval(this.#reaper);
    for (const waiter of this.#waiters.splice(0)) {
      clearTimeout(waiter.timer);
      waiter.reject(new PoolClosed());
    }
    await Promise.allSettled(this.#idle.splice(0).map((entry) => this.#end(entry)));
    if (this.#busy.size > 0) {
      await new Promise<void>((resolve) => {
        const timer = setTimeout(resolve, timeoutMs);
        this.#drainWaiters.push(() => {
          clearTimeout(timer);
          resolve();
        });
      });
      await Promise.allSettled([...this.#busy].map((entry) => this.#end(entry)));
      this.#busy.clear();
    }
  }

  #checkout(entry: Entry): Lease {
    this.#busy.add(entry);
    let released = false;
    return {
      client: entry.client,
      release: (discard = false): void => {
        if (released) return;
        released = true;
        this.#busy.delete(entry);
        this.#return(entry, discard);
      },
    };
  }

  #return(entry: Entry, discard: boolean): void {
    if (this.#closed || discard || entry.broken) {
      this.#discard(entry);
      if (this.#closed && this.#busy.size === 0) for (const done of this.#drainWaiters.splice(0)) done();
      else if (!this.#closed) this.#grow();
      return;
    }
    const waiter = this.#waiters.shift();
    if (waiter !== undefined) {
      clearTimeout(waiter.timer);
      waiter.resolve(this.#checkout(entry));
      return;
    }
    entry.idleSince = Date.now();
    this.#idle.push(entry);
  }

  /** Open one more connection for the oldest waiter when capacity allows. */
  #grow(): void {
    while (this.#waiters.length > this.#pending && this.size < this.#options.max) {
      void this.#add().then(
        (entry) => {
          const waiter = this.#waiters.shift();
          if (waiter === undefined || this.#closed) {
            this.#return(entry, false);
            return;
          }
          clearTimeout(waiter.timer);
          waiter.resolve(this.#checkout(entry));
        },
        (error: Error) => {
          const waiter = this.#waiters.shift();
          if (waiter !== undefined) {
            clearTimeout(waiter.timer);
            waiter.reject(error);
          }
        },
      );
    }
  }

  async #add(): Promise<Entry> {
    this.#pending += 1;
    try {
      const client = await this.#options.create();
      const entry: Entry = { client, broken: false, idleSince: Date.now() };
      const markBroken = (): void => {
        entry.broken = true;
        const index = this.#idle.indexOf(entry);
        if (index >= 0) {
          this.#idle.splice(index, 1);
          this.#discard(entry);
        }
      };
      // A pooled connection that the server or network drops emits 'error' and 'end'. Without a
      // listener an 'error' event ends the process, so the pool owns both and discards the entry.
      client.on("error", markBroken);
      client.on("end", markBroken);
      if (this.#closed) {
        await this.#end(entry);
        throw new PoolClosed();
      }
      return entry;
    } finally {
      this.#pending -= 1;
    }
  }

  #discard(entry: Entry): void {
    entry.broken = true;
    void this.#end(entry);
  }

  async #end(entry: Entry): Promise<void> {
    try {
      await entry.client.end();
    } catch {
      // A connection that is already gone has nothing left to release.
    }
  }

  #reapIdle(): void {
    const cutoff = Date.now() - this.#options.maxIdleMs;
    while (this.#idle.length > this.#options.min) {
      const oldest = this.#idle[0];
      if (oldest === undefined || oldest.idleSince > cutoff) break;
      this.#idle.shift();
      this.#discard(oldest);
    }
  }
}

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
export class ClientPool {
    #options;
    #idle = [];
    #busy = new Set();
    #waiters = [];
    #drainWaiters = [];
    #pending = 0;
    #closed = false;
    #reaper;
    /** Opens nothing: connections are created on lease, and poolMin is the floor the idle reaper keeps. */
    constructor(options) {
        this.#options = options;
        const interval = Math.max(Math.min(options.maxIdleMs / 2, 5_000), 250);
        this.#reaper = setInterval(() => this.#reapIdle(), interval);
        this.#reaper.unref();
    }
    get size() {
        return this.#idle.length + this.#busy.size + this.#pending;
    }
    /** A connection, waiting at most timeoutMs for one to free up. */
    lease() {
        if (this.#closed)
            return Promise.reject(new PoolClosed());
        for (;;) {
            const entry = this.#idle.pop();
            if (entry === undefined)
                break;
            if (entry.broken) {
                this.#discard(entry);
                continue;
            }
            return Promise.resolve(this.#checkout(entry));
        }
        return new Promise((resolve, reject) => {
            const timer = setTimeout(() => {
                const index = this.#waiters.findIndex((waiter) => waiter.timer === timer);
                if (index >= 0)
                    this.#waiters.splice(index, 1);
                reject(new PoolTimeout());
            }, this.#options.timeoutMs);
            this.#waiters.push({ resolve, reject, timer });
            this.#grow();
        });
    }
    /** Close every connection within timeoutMs. Waiters are rejected; leased connections are given the bound to return. */
    async close(timeoutMs) {
        if (this.#closed)
            return;
        this.#closed = true;
        if (this.#reaper !== undefined)
            clearInterval(this.#reaper);
        for (const waiter of this.#waiters.splice(0)) {
            clearTimeout(waiter.timer);
            waiter.reject(new PoolClosed());
        }
        await Promise.allSettled(this.#idle.splice(0).map((entry) => this.#end(entry)));
        if (this.#busy.size > 0) {
            await new Promise((resolve) => {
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
    #checkout(entry) {
        this.#busy.add(entry);
        let released = false;
        return {
            client: entry.client,
            release: (discard = false) => {
                if (released)
                    return;
                released = true;
                this.#busy.delete(entry);
                this.#return(entry, discard);
            },
        };
    }
    #return(entry, discard) {
        if (this.#closed || discard || entry.broken) {
            this.#discard(entry);
            if (this.#closed && this.#busy.size === 0)
                for (const done of this.#drainWaiters.splice(0))
                    done();
            else if (!this.#closed)
                this.#grow();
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
    #grow() {
        while (this.#waiters.length > this.#pending && this.size < this.#options.max) {
            void this.#add().then((entry) => {
                const waiter = this.#waiters.shift();
                if (waiter === undefined || this.#closed) {
                    this.#return(entry, false);
                    return;
                }
                clearTimeout(waiter.timer);
                waiter.resolve(this.#checkout(entry));
            }, (error) => {
                const waiter = this.#waiters.shift();
                if (waiter !== undefined) {
                    clearTimeout(waiter.timer);
                    waiter.reject(error);
                }
            });
        }
    }
    async #add() {
        this.#pending += 1;
        try {
            const client = await this.#options.create();
            const entry = { client, broken: false, idleSince: Date.now() };
            const markBroken = () => {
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
        }
        finally {
            this.#pending -= 1;
        }
    }
    #discard(entry) {
        entry.broken = true;
        void this.#end(entry);
    }
    async #end(entry) {
        try {
            await entry.client.end();
        }
        catch {
            // A connection that is already gone has nothing left to release.
        }
    }
    #reapIdle() {
        const cutoff = Date.now() - this.#options.maxIdleMs;
        while (this.#idle.length > this.#options.min) {
            const oldest = this.#idle[0];
            if (oldest === undefined || oldest.idleSince > cutoff)
                break;
            this.#idle.shift();
            this.#discard(oldest);
        }
    }
}

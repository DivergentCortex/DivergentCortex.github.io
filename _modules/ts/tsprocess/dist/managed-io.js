import { StringDecoder } from "node:string_decoder";
import { log } from "../../tslogger/dist/index.js";
import { nativeFailureCode } from "./terminate.js";
export class ManagedIO {
    child;
    policy;
    fail;
    stdout = [];
    stderr = [];
    total = 0;
    stopped = false;
    closing = false;
    closed;
    constructor(child, policy, fail) {
        this.child = child;
        this.policy = policy;
        this.fail = fail;
        const streams = [child.stdin, child.stdout, child.stderr];
        this.closed = Promise.all(streams.map(stream => new Promise(resolve => {
            stream.once("close", resolve);
        }))).then(() => undefined);
        this.read(child.stdout, policy.onStdout, this.stdout);
        this.read(child.stderr, policy.onStderr, this.stderr);
        child.stdin.on("error", (error) => {
            if (nativeFailureCode(error) === "EPIPE" || this.closing)
                return;
            log(`Managed input pipe failed (pid=${child.pid ?? "unavailable"}).`, "error");
            this.fail("stdin-error");
        });
    }
    start() {
        log(`Writing managed input (pid=${this.child.pid}, bytes=${this.policy.stdin?.length ?? 0}).`, "verbose");
        try {
            this.child.stdin.end(this.policy.stdin ?? undefined, () => {
                log(`Managed input delivery finished (pid=${this.child.pid}).`, "verbose");
            });
        }
        catch {
            log(`Managed input delivery failed (pid=${this.child.pid}).`, "error");
            this.fail("stdin-error");
        }
    }
    deliver(text, listener, capture) {
        if (this.stopped || !text)
            return;
        if (this.policy.captureOutput)
            capture.push(text);
        if (listener === undefined)
            return;
        try {
            const returned = listener(text);
            // A void callback can still be an async function in TypeScript.
            if (returned !== null && (typeof returned === "object" || typeof returned === "function")
                && "then" in returned && typeof returned.then === "function") {
                this.stopped = true;
                log(`Managed output listener was asynchronous (pid=${this.child.pid}).`, "error");
                this.fail("listener-error");
                void Promise.resolve(returned).catch(() => this.fail("listener-error"));
            }
        }
        catch {
            this.stopped = true;
            log(`Managed output listener failed (pid=${this.child.pid}).`, "error");
            this.fail("listener-error");
        }
    }
    read(stream, listener, capture) {
        const decoder = new StringDecoder("utf8");
        stream.on("data", (chunk) => {
            if (this.stopped)
                return;
            const limit = this.policy.maxOutputBytes;
            if (limit !== null && chunk.length > limit - this.total) {
                this.stopped = true;
                log(`Managed output byte limit exceeded (pid=${this.child.pid}, limit=${limit}).`, "error");
                this.fail("output-limit");
                return;
            }
            this.total += chunk.length;
            this.deliver(decoder.write(chunk), listener, capture);
        });
        stream.once("end", () => this.deliver(decoder.end(), listener, capture));
        stream.on("error", () => {
            if (this.closing)
                return;
            this.stopped = true;
            log(`Managed output pipe failed (pid=${this.child.pid}).`, "error");
            this.fail("io-error");
        });
    }
    async finish(timeoutMs) {
        let timer;
        const complete = await Promise.race([
            this.closed.then(() => true),
            new Promise(resolve => { timer = setTimeout(() => resolve(false), timeoutMs); })
        ]);
        clearTimeout(timer);
        if (!complete) {
            log(`Managed pipe drain did not complete (pid=${this.child.pid}).`, "error");
            this.destroy();
        }
        log(`Managed pipes finished (pid=${this.child.pid}, complete=${complete}, bytes=${this.total}).`, "verbose");
        return complete;
    }
    destroy() {
        this.closing = true;
        this.stopped = true;
        this.child.stdin.destroy();
        this.child.stdout.destroy();
        this.child.stderr.destroy();
    }
    captured() {
        return { stdout: this.stdout.join(""), stderr: this.stderr.join("") };
    }
}

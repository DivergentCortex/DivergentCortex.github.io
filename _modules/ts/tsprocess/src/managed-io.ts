import type { ChildProcessWithoutNullStreams } from "node:child_process";
import { StringDecoder } from "node:string_decoder";
import { log } from "../../tslogger/dist/index.js";
import { nativeFailureCode } from "./terminate.js";
import type { ManagedPolicy, ManagedReason } from "./managed-types.js";

export class ManagedIO {
  private readonly stdout: string[] = [];
  private readonly stderr: string[] = [];
  private total = 0;
  private stopped = false;
  private closing = false;
  private readonly closed: Promise<void>;

  constructor(
    private readonly child: ChildProcessWithoutNullStreams,
    private readonly policy: ManagedPolicy,
    private readonly fail: (reason: ManagedReason) => void
  ) {
    const streams = [child.stdin, child.stdout, child.stderr];
    this.closed = Promise.all(streams.map(stream => new Promise<void>(resolve => {
      stream.once("close", resolve);
    }))).then(() => undefined);
    this.read(child.stdout, policy.onStdout, this.stdout);
    this.read(child.stderr, policy.onStderr, this.stderr);
    child.stdin.on("error", (error: Error) => {
      if (nativeFailureCode(error) === "EPIPE" || this.closing) return;
      log(`Managed input pipe failed (pid=${child.pid ?? "unavailable"}).`, "error");
      this.fail("stdin-error");
    });
  }

  start(): void {
    log(`Writing managed input (pid=${this.child.pid}, bytes=${this.policy.stdin?.length ?? 0}).`, "verbose");
    try {
      this.child.stdin.end(this.policy.stdin ?? undefined, () => {
        log(`Managed input delivery finished (pid=${this.child.pid}).`, "verbose");
      });
    } catch {
      log(`Managed input delivery failed (pid=${this.child.pid}).`, "error");
      this.fail("stdin-error");
    }
  }

  private deliver(text: string, listener: ((chunk: string) => void) | undefined, capture: string[]): void {
    if (this.stopped || !text) return;
    if (this.policy.captureOutput) capture.push(text);
    if (listener === undefined) return;
    try {
      const returned: unknown = listener(text);
      // A void callback can still be an async function in TypeScript.
      if (returned !== null && (typeof returned === "object" || typeof returned === "function")
          && "then" in returned && typeof returned.then === "function") {
        this.stopped = true;
        log(`Managed output listener was asynchronous (pid=${this.child.pid}).`, "error");
        this.fail("listener-error");
        void Promise.resolve(returned).catch(() => this.fail("listener-error"));
      }
    } catch {
      this.stopped = true;
      log(`Managed output listener failed (pid=${this.child.pid}).`, "error");
      this.fail("listener-error");
    }
  }

  private read(
    stream: ChildProcessWithoutNullStreams["stdout"],
    listener: ((chunk: string) => void) | undefined, capture: string[]
  ): void {
    const decoder = new StringDecoder("utf8");
    stream.on("data", (chunk: Buffer) => {
      if (this.stopped) return;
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
      if (this.closing) return;
      this.stopped = true;
      log(`Managed output pipe failed (pid=${this.child.pid}).`, "error");
      this.fail("io-error");
    });
  }

  async finish(timeoutMs: number): Promise<boolean> {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const complete = await Promise.race([
      this.closed.then(() => true),
      new Promise<false>(resolve => { timer = setTimeout(() => resolve(false), timeoutMs); })
    ]);
    clearTimeout(timer);
    if (!complete) {
      log(`Managed pipe drain did not complete (pid=${this.child.pid}).`, "error");
      this.destroy();
    }
    log(`Managed pipes finished (pid=${this.child.pid}, complete=${complete}, bytes=${this.total}).`, "verbose");
    return complete;
  }

  destroy(): void {
    this.closing = true;
    this.stopped = true;
    this.child.stdin.destroy();
    this.child.stdout.destroy();
    this.child.stderr.destroy();
  }

  captured(): { stdout: string; stderr: string } {
    return { stdout: this.stdout.join(""), stderr: this.stderr.join("") };
  }
}

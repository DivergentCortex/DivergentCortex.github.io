import { log } from "../../tslogger/dist/index.js";
export class Result {
    text;
    isError;
    meta;
    constructor(text, isError = false, meta = null) {
        this.text = text;
        this.isError = isError;
        this.meta = meta;
        Object.freeze(this);
    }
}
export function ok(value) {
    const text = typeof value === "string" ? value : JSON.stringify(value);
    if (text === undefined)
        throw new TypeError("Result must be JSON serializable.");
    return new Result(text);
}
export function error(message, subsystem = "server") {
    log(`${subsystem}: ${message}`, "error");
    process.stderr.write(`${subsystem}: ${message}\n`);
    return new Result(message, true);
}
export async function run(op, args) {
    try {
        if (args === null || typeof args !== "object" || Array.isArray(args)) {
            throw new TypeError(`${op.name}: args must be an object; use declared parameters.`);
        }
        const declared = op.params.map(p => p.name);
        const unknown = Object.keys(args).filter(name => !declared.includes(name));
        const missing = op.params.filter(p => p.required && !Object.hasOwn(args, p.name)).map(p => p.name);
        if (unknown.length) {
            throw new Error(`${op.name}: undeclared arguments ${JSON.stringify(unknown.sort())}; use ${JSON.stringify(declared.sort())}.`);
        }
        if (missing.length) {
            throw new Error(`${op.name}: missing required arguments ${JSON.stringify(missing.sort())}; supply them in args.`);
        }
        const parsed = op.schema.safeParse(args);
        if (!parsed.success)
            throw new Error(`${op.name}: invalid args; correct the declared schema violations: ${parsed.error.message}`);
        const value = await op.invoke(parsed.data);
        return value instanceof Result ? value : ok(value);
    }
    catch (cause) {
        return error(`${op.name} failed: ${cause instanceof Error ? cause.message : String(cause)}`, String(op.meta?.subsystem ?? "server"));
    }
}

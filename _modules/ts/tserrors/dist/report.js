/** Client-safe serialization and diagnostic frames without error values. */
import { classifyError } from "./classification.js";
/** Discard all runtime detail rather than guessing which text is secret. */
export function publicError(error) {
    const definition = classifyError(error);
    return { error: { code: definition.code, message: definition.message } };
}
const FRAME = /^ {4}at (?:async )?(?:(.+?) \()?(.+?):(\d+):\d+\)?$/;
/**
 * The stack text after its header. The header repeats the message, which may hold anything,
 * including text shaped like frames; when the header cannot be delimited, no frame is returned.
 */
function frameLines(error) {
    try {
        const stack = error.stack;
        const message = String(error.message);
        if (typeof stack !== "string")
            return [];
        if (message !== "") {
            const at = stack.indexOf(message);
            return at < 0 ? [] : stack.slice(at + message.length).split("\n").slice(1);
        }
        const lines = stack.split("\n").slice(1);
        return lines.every((line) => line.startsWith("    at ")) ? lines : [];
    }
    catch {
        return [];
    }
}
function fileName(location) {
    if (!location.startsWith("file://"))
        return location;
    const plain = location.slice("file://".length);
    try {
        return decodeURIComponent(plain);
    }
    catch {
        return plain;
    }
}
function functionName(raw) {
    if (!raw)
        return "<anonymous>";
    const bare = raw.replace(/ \[as [^\]]+\]$/, "");
    return bare.slice(bare.lastIndexOf(".") + 1) || "<anonymous>";
}
/** Snapshot the stack, outermost frame first, without reading source text or error values. */
export function toReport(error) {
    const definition = classifyError(error);
    const failure = error;
    const frames = [];
    for (const text of frameLines(failure)) {
        const match = FRAME.exec(text);
        if (match) {
            frames.push(Object.freeze({
                filename: fileName(match[2]), function: functionName(match[1]), line: Number(match[3]),
            }));
        }
    }
    return Object.freeze({
        definition,
        exceptionType: failure.constructor?.name || "Error",
        frames: Object.freeze(frames.reverse()),
    });
}

import { Result, error, ok } from "./result.js";
export class Call {
    name;
    args;
    viaFamily;
    constructor(name, args, viaFamily) {
        this.name = name;
        this.args = args;
        this.viaFamily = viaFamily;
        Object.freeze(this);
    }
}
export function translate(reg, toolName, arguments_, visible, describeFamily = null) {
    if (reg.get(toolName) || !reg.families().includes(toolName))
        return new Call(toolName, arguments_, null);
    const ops = reg.ops(toolName).filter(visible);
    const allowed = ops.map(op => op.operation);
    if (ops.length && toolName === describeFamily)
        allowed.push("describe");
    if (arguments_ === null || typeof arguments_ !== "object" || Array.isArray(arguments_)) {
        return error(`${toolName}: family arguments must be an object with operation and optional args.`);
    }
    const envelope = arguments_;
    if (Object.keys(envelope).some(key => key !== "operation" && key !== "args")) {
        return error(`${toolName}: only operation and args are allowed; put handler parameters in args.`);
    }
    const operation = Object.hasOwn(envelope, "operation") ? envelope.operation : undefined;
    if (typeof operation !== "string" || !allowed.includes(operation)) {
        return error(`${toolName}: unknown operation; choose one of ${JSON.stringify(allowed)}.`);
    }
    const args = Object.hasOwn(envelope, "args") ? envelope.args : {};
    if (args === null || typeof args !== "object" || Array.isArray(args)) {
        return error(`${toolName}: args must be an object; omit it for no arguments.`);
    }
    if (operation === "describe") {
        const targetArgs = args;
        if (Object.keys(args).length !== 1 || !Object.hasOwn(args, "operation") || typeof targetArgs.operation !== "string") {
            return error("describe: supply args with only a string operation name.");
        }
        const targets = reg.families().flatMap(family => reg.ops(family)).filter(visible);
        const target = targets.find(op => op.operation === targetArgs.operation);
        if (!target)
            return error(`describe: unknown operation; choose one of ${JSON.stringify(targets.map(op => op.operation))}.`);
        return ok({
            name: target.name, family: target.family, operation: target.operation,
            doc: target.doc, params: structuredClone(target.params),
        });
    }
    const op = ops.find(candidate => candidate.operation === operation);
    const declared = op.params.map(p => p.name);
    const unknown = Object.keys(args).filter(name => !declared.includes(name));
    if (unknown.length) {
        return error(`${toolName} operation=${operation}: undeclared arguments ${JSON.stringify(unknown.sort())}; use ${JSON.stringify(declared.sort())}.`);
    }
    return new Call(op.name, args, toolName);
}

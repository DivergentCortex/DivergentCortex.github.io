import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { joinPath } from "../../tspaths/dist/index.js";
export function assertConsistent(reg, expectedNames) {
    const expected = [...expectedNames];
    const actual = reg.families().flatMap(family => reg.ops(family).map(op => op.name));
    assert.equal(new Set(expected).size, expected.length, "Expected names contain duplicates");
    assert.deepEqual(new Set(actual), new Set(expected), "Registry names differ");
    assert.deepEqual(reg.problems(), []);
}
// Tokenize static import declarations without loading the TypeScript compiler at runtime.
function importSpecifiers(source) {
    const tokens = source.match(/\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|[\w$]+|[^\s]/g) ?? [];
    const code = tokens.filter(token => !token.startsWith("//") && !token.startsWith("/*"));
    const specifiers = [];
    for (let i = 0; i < code.length; i++) {
        if (!["import", "export"].includes(code[i]) || code[i - 1] === ".")
            continue;
        if (code[i + 1] === "(" || code[i + 1] === ".")
            continue;
        let value = code[i + 1];
        if (!/^["']/.test(value ?? "")) {
            for (let j = i + 1; j < code.length && code[j] !== ";"; j++) {
                if (code[j] === "from" && /^["']/.test(code[j + 1] ?? "")) {
                    value = code[j + 1];
                    break;
                }
                if (["import", "export"].includes(code[j]))
                    break;
            }
        }
        if (/^["']/.test(value ?? ""))
            specifiers.push(value.slice(1, -1));
    }
    return specifiers;
}
export function assertNoCrossFamilyImports(familiesRoot) {
    const families = readdirSync(familiesRoot, { withFileTypes: true })
        .filter(entry => entry.isDirectory() && !entry.name.startsWith(".")).map(entry => entry.name);
    const violations = [];
    function scan(directory, packageParts) {
        for (const entry of readdirSync(directory, { withFileTypes: true })) {
            const sourcePath = joinPath(directory, entry.name);
            if (entry.isDirectory())
                scan(sourcePath, [...packageParts, entry.name]);
            else if (/\.[cm]?[jt]s$/.test(entry.name)) {
                for (const specifier of importSpecifiers(readFileSync(sourcePath, "utf8"))) {
                    const parts = specifier.startsWith(".") ? [...packageParts] : [];
                    for (const segment of specifier.split("/")) {
                        if (segment === "..")
                            parts.pop();
                        else if (segment && segment !== ".")
                            parts.push(segment);
                    }
                    if (families.includes(parts[0]) && parts[0] !== packageParts[0]) {
                        violations.push(`${sourcePath}: ${packageParts[0]} imports ${parts[0]}`);
                    }
                }
            }
        }
    }
    for (const family of families)
        scan(joinPath(familiesRoot, family), [family]);
    assert.equal(violations.length, 0, violations.join("\n"));
}
function withoutKeys(value, ignored) {
    if (Array.isArray(value))
        return value.map(item => withoutKeys(item, ignored));
    if (value !== null && typeof value === "object") {
        return Object.fromEntries(Object.entries(value).filter(([key]) => !ignored.has(key))
            .map(([key, item]) => [key, withoutKeys(item, ignored)]));
    }
    return value;
}
export async function assertEquivalent(reg, callLegacy, callFamily, cases, ignoreKeys = []) {
    const ignored = new Set(ignoreKeys);
    for (const [name, args] of cases) {
        const op = reg.get(name);
        assert.ok(op, `Unknown equivalence case: ${name}`);
        const legacy = await callLegacy(name, structuredClone(args));
        const family = await callFamily(op.family, { operation: op.operation, args: structuredClone(args) });
        assert.deepEqual(withoutKeys(legacy, ignored), withoutKeys(family, ignored), name);
    }
}

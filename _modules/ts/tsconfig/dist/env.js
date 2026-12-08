function envName(name) {
    if (typeof name !== "string" || !name.trim())
        throw new TypeError("Environment variable name cannot be empty.");
    return name.trim().toUpperCase();
}
export function getRawEnv(name) {
    return process.env[envName(name)];
}
/** Copy exact inherited transport values without filtering or logging. Mirrors pyconfig.get_raw_environment. */
export function getRawEnvironment() {
    const snapshot = {};
    for (const [key, value] of Object.entries(process.env)) {
        if (value !== undefined)
            snapshot[key] = value;
    }
    return snapshot;
}
export function getEnv(name, defaultValue) {
    const raw = process.env[envName(name)];
    return raw?.trim() || (typeof defaultValue === "string" ? defaultValue.trim() : defaultValue);
}
export function requireEnv(name) {
    const value = getEnv(name);
    if (value === undefined)
        throw new Error(`Missing required environment variable: ${envName(name)}`);
    return value;
}
function typedValue(name, defaultValue, options) {
    const value = getEnv(name, defaultValue);
    if (value === undefined || value === null) {
        if (options.required)
            throw new Error(`Missing required environment variable: ${envName(name)}`);
        return undefined;
    }
    return value;
}
export function getEnvBool(name, defaultValue, options = {}) {
    const value = typedValue(name, defaultValue, options);
    if (value === undefined)
        return undefined;
    if (typeof value === "boolean")
        return value;
    if (value === 0 || value === 1)
        return Boolean(value);
    if (typeof value === "string") {
        const text = value.trim().toLowerCase();
        if (["1", "true", "yes", "y", "on"].includes(text))
            return true;
        if (["0", "false", "no", "n", "off"].includes(text))
            return false;
    }
    throw new TypeError(`Invalid boolean environment variable: ${envName(name)}`);
}
export function getEnvNumber(name, defaultValue, options = {}) {
    const value = typedValue(name, defaultValue, options);
    if (value === undefined)
        return undefined;
    if (typeof value === "number" && Number.isFinite(value))
        return value;
    if (typeof value === "string" && /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(value.trim())) {
        const parsed = Number(value);
        if (Number.isFinite(parsed))
            return parsed;
    }
    throw new TypeError(`Invalid numeric environment variable: ${envName(name)}`);
}
export function getEnvJson(name, defaultValue, options = {}) {
    const value = typedValue(name, defaultValue, options);
    if (typeof value !== "string")
        return value;
    try {
        return JSON.parse(value);
    }
    catch {
        throw new TypeError(`Invalid JSON environment variable: ${envName(name)}`);
    }
}

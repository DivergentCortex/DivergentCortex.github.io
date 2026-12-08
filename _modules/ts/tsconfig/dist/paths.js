import { homedir } from "node:os";
import { joinPath, resolvePath } from "../../tspaths/dist/index.js";
export function resolveConfigPath(value) {
    if (typeof value !== "string" || !value.trim())
        throw new TypeError("Config path cannot be empty.");
    const text = value.trim();
    if (text === "~")
        return resolvePath(homedir());
    if (text.startsWith("~/") || text.startsWith("~\\"))
        return resolvePath(joinPath(homedir(), text.slice(2)));
    return resolvePath(text);
}

import { homedir } from "node:os";
import { joinPath, resolvePath } from "../../tspaths/dist/index.js";
export function resolveConfigPath(value) {
    if (typeof value !== "string" || !value.trim())
        throw new TypeError("Config path cannot be empty.");
    const text = value.trim();
    if (text === "~")
        return resolvePath(homedir());
    if (text.startsWith("~/") || text.startsWith("~\\")) {
        // Leading separators are dropped so the rest stays under home, as Path.expanduser does.
        const rest = text.slice(2).replace(/^[\\/]+/, "");
        return resolvePath(rest ? joinPath(homedir(), rest) : homedir());
    }
    return resolvePath(text);
}

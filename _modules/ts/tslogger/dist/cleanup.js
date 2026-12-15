/**
 * cleanup.ts - age-based log archival, sibling to logger.ts.
 *   import { cleanupLogs } from "./cleanup";
 *   cleanupLogs("/var/log/myapp");           // *.log older than 7 days go to the ZIP archive
 *   cleanupLogs("/var/log/myapp", 14);
 *   cleanupLogs("/var/log/myapp", 7, "run"); // only run*.log
 * Port of pylogger cleanup_logs. Nothing is deleted without first being archived.
 */
import * as fs from "fs";
import * as path from "path";
import { archiveLogs } from "./archive.js";
import { log } from "./logger.js";
export function cleanupLogs(logDir, maxAgeDays = 7, namePrefix) {
    log(`Starting log cleanup (directory=${logDir}, keep_days=${maxAgeDays})`, "debug");
    if (!fs.existsSync(logDir) || !fs.statSync(logDir).isDirectory()) {
        log(`No log files found (directory=${logDir})`, "verbose");
        return 0;
    }
    const cutoff = Date.now() - maxAgeDays * 86400 * 1000;
    const expired = [];
    for (const name of fs.readdirSync(logDir)) {
        if (name.startsWith(".") || !name.endsWith(".log") || (namePrefix && !name.startsWith(namePrefix)))
            continue;
        const file = path.join(logDir, name);
        try {
            if (fs.statSync(file).mtimeMs < cutoff)
                expired.push(file);
        }
        catch (error) {
            log(`Log inspection failed (file=${file}, ${describe(error)})`, "warning");
        }
    }
    if (expired.length === 0) {
        log(`No expired logs (directory=${logDir}, keep_days=${maxAgeDays})`, "verbose");
        return 0;
    }
    log(`Archiving expired logs (directory=${logDir}, files=${expired.length}, keep_days=${maxAgeDays})`, "info");
    let archived = 0;
    for (const file of expired) {
        try {
            archived += archiveLogs([file], logDir);
        }
        catch (error) {
            log(`Log archival failed (file=${file}, ${describe(error)})`, "warning");
        }
    }
    log(`Log cleanup completed (directory=${logDir}, archived=${archived}, candidates=${expired.length})`, "success");
    return archived;
}
function describe(error) {
    return error instanceof Error
        ? `error_type=${error.constructor.name}, error=${error.message}`
        : `error_type=unknown, error=${String(error)}`;
}
export const cleanup_logs = cleanupLogs;

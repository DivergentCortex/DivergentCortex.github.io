/**
 * cleanup.ts - age-based log cleanup, sibling to logger.ts.
 *   import { cleanupLogs } from "./cleanup";
 *   cleanupLogs("/var/log/myapp");           // *.log older than 7 days
 *   cleanupLogs("/var/log/myapp", 14);
 *   cleanupLogs("/var/log/myapp", 7, "run"); // only run*.log
 * Modeled on Cleanup-LogFiles in Write-Log.ps1. Routes diagnostics through ts_logger.log.
 */
import * as fs from "fs";
import * as path from "path";
import { log } from "./logger.js";
export function cleanupLogs(logDir, maxAgeDays = 7, namePrefix) {
    log(`Starting log cleanup in: ${logDir} (keep last ${maxAgeDays} days)`, "info");
    let files;
    try {
        if (!fs.existsSync(logDir) || !fs.statSync(logDir).isDirectory()) {
            log(`No log files found in ${logDir}`, "verbose");
            return 0;
        }
        files = fs.readdirSync(logDir).filter((f) => f.endsWith(".log"));
        log(`Log discovery completed: path=${logDir}, count=${files.length}`, "debug");
    }
    catch (error) {
        const code = error instanceof Error && "code" in error ? String(error.code) : "UNKNOWN";
        log(`Log discovery failed: path=${logDir}, code=${code}`, "warning");
        throw error;
    }
    if (namePrefix) {
        files = files.filter((f) => f.startsWith(namePrefix));
        if (files.length === 0) {
            log(`No log files matched filter: ${namePrefix}`, "verbose");
            return 0;
        }
    }
    if (files.length === 0) {
        log(`No log files found in ${logDir}`, "verbose");
        return 0;
    }
    const cutoff = Date.now() - maxAgeDays * 86400 * 1000;
    const expired = [];
    for (const f of files) {
        try {
            if (fs.statSync(path.join(logDir, f)).mtimeMs < cutoff)
                expired.push(f);
        }
        catch (error) {
            const code = error instanceof Error && "code" in error ? String(error.code) : "UNKNOWN";
            log(`Log metadata read failed: file=${f}, code=${code}`, "warning");
            continue;
        }
    }
    if (expired.length === 0) {
        log(`No logs older than ${maxAgeDays} days - nothing to delete`, "verbose");
        return 0;
    }
    log(`Deleting ${expired.length} log(s) older than ${maxAgeDays} days`, "info");
    let deleted = 0;
    for (const name of expired) {
        try {
            fs.unlinkSync(path.join(logDir, name));
            log(`Deleted expired log: file=${name}`, "info");
            deleted++;
        }
        catch (error) {
            const code = error instanceof Error && "code" in error ? String(error.code) : "UNKNOWN";
            log(`Log deletion failed: file=${name}, code=${code}`, "warning");
        }
    }
    log(`Log cleanup completed: path=${logDir}, deleted=${deleted}, expired=${expired.length}`, "success");
    return deleted;
}
export const cleanup_logs = cleanupLogs;

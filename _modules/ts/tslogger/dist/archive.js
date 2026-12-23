/**
 * The log archive: size-rotation numbering, the closed-log sweep and daily ZIP publication.
 *
 * Every closed log goes into <logs>/.archive/.log_archive_YYYY-MM-DD.zip, one ZIP per log day,
 * shared by every target in the folder. A source is removed only after the published ZIP reads
 * back with the same bytes. Port of pylogger archive.py.
 */
import { createHash } from "node:crypto";
import * as fs from "node:fs";
import { createRequire } from "node:module";
import * as path from "node:path";
import { formatLocalDate } from "../../tsdates/dist/index.js";
const DAY_SUFFIX = /_([0-9]{8})(?:_r?[0-9]+)*\.log$/;
// A size-rotated file: <name>_YYYYMMDD_NNN.log. It is closed the moment it carries its number.
const NUMBERED = /_[0-9]{8}_[0-9]{3,}(?:_[0-9]+)?\.log$/;
const ARCHIVE_DIR = ".archive";
// Loose day folders written before the ZIP archive; the sweep moves their logs into it.
const LOOSE_DIR = ".archives";
const MANIFEST_NAME = ".cleanup_manifest.jsonl";
const LOCK_WAIT_MS = 5_000;
// A publication takes seconds, so a lock this old was left by a process that died holding it.
const LOCK_STALE_MS = 600_000;
// Loaded at first use: a host whose install lacks the ZIP library still logs, and the archive
// boundary reports the failure and keeps every file.
const require = createRequire(import.meta.url);
const zipClass = () => require("adm-zip");
const hasCode = (error, code) => error instanceof Error && "code" in error && error.code === code;
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** The archive of one log day, day written YYYY-MM-DD. */
function zipPath(logDir, day) {
    return path.join(logDir, ARCHIVE_DIR, `.log_archive_${day}.zip`);
}
function listFiles(directory) {
    try {
        return fs.readdirSync(directory);
    }
    catch (error) {
        if (hasCode(error, "ENOENT"))
            return [];
        throw error;
    }
}
/**
 * The path the active file of template takes when it is size-rotated on stamp (YYYYMMDD).
 * The number follows the highest one already used by a loose file in the logs folder or by a
 * member of that day's ZIP.
 */
export function nextRotationPath(template, stamp) {
    const logDir = path.dirname(path.resolve(template));
    const ext = path.extname(template) || ".log";
    const base = path.basename(template, path.extname(template));
    const pattern = new RegExp(`^${escapeRegex(base)}_${stamp}_([0-9]{3,})(?:_[0-9a-f]+)?${escapeRegex(ext)}$`);
    const names = listFiles(logDir);
    const day = `${stamp.slice(0, 4)}-${stamp.slice(4, 6)}-${stamp.slice(6)}`;
    try {
        const Zip = zipClass();
        for (const entry of new Zip(fs.readFileSync(zipPath(logDir, day))).getEntries())
            names.push(entry.entryName);
    }
    catch {
        // no archive yet, or a broken one that the next publication reports
    }
    let highest = 0;
    for (const name of names) {
        const found = pattern.exec(name);
        if (found)
            highest = Math.max(highest, Number(found[1]));
    }
    return path.join(logDir, `${base}_${stamp}_${String(highest + 1).padStart(3, "0")}${ext}`);
}
const sameState = (before, after) => before.ino === after.ino && before.size === after.size && before.mtimeNs === after.mtimeNs;
/** Bytes and state of one source, or null when another writer already moved it. */
function readSource(source) {
    let descriptor;
    try {
        descriptor = fs.openSync(source, "r");
    }
    catch (error) {
        if (hasCode(error, "ENOENT"))
            return null;
        throw error;
    }
    try {
        const state = fs.fstatSync(descriptor, { bigint: true });
        const data = fs.readFileSync(descriptor);
        const after = fs.fstatSync(descriptor, { bigint: true });
        if (!sameState(state, after) || state.ctimeNs !== after.ctimeNs || BigInt(data.length) !== state.size) {
            throw new Error(`Log changed during archive read: ${source}`);
        }
        return { source, name: path.basename(source), data, state };
    }
    finally {
        fs.closeSync(descriptor);
    }
}
function readArchive(Zip, file) {
    const archive = new Zip(fs.readFileSync(file));
    for (const entry of archive.getEntries())
        entry.getData(); // a damaged member throws here
    return archive;
}
function verifyMembers(archive, snapshots, destination) {
    for (const { name, data } of snapshots) {
        if (!archive.getEntry(name)?.getData().equals(data)) {
            throw new Error(`Archive verification failed: ${destination}, member=${name}`);
        }
    }
}
/** Publish and verify a complete ZIP before removing unchanged sources. */
function archiveDay(sources, destination) {
    const Zip = zipClass();
    const workspace = fs.mkdtempSync(path.join(path.dirname(destination), ".log_archive_"));
    const pending = path.join(workspace, "archive.tmp");
    try {
        const archive = fs.existsSync(destination) ? readArchive(Zip, destination) : new Zip();
        const snapshots = [];
        for (const source of sources) {
            const snapshot = readSource(source);
            if (!snapshot)
                continue;
            let entry = archive.getEntry(snapshot.name);
            if (entry && !entry.getData().equals(snapshot.data)) {
                const extension = path.extname(snapshot.name);
                const stem = snapshot.name.slice(0, snapshot.name.length - extension.length);
                const digest = createHash("sha256").update(snapshot.data).digest("hex");
                snapshot.name = `${stem}_${digest}${extension}`;
                entry = archive.getEntry(snapshot.name);
            }
            if (!entry)
                archive.addFile(snapshot.name, snapshot.data);
            else if (!entry.getData().equals(snapshot.data))
                throw new Error(`Archive member collision: ${snapshot.name}`);
            snapshots.push(snapshot);
        }
        if (snapshots.length === 0)
            return 0; // every source was already archived by another writer
        fs.writeFileSync(pending, archive.toBuffer(), { flag: "wx" });
        verifyMembers(readArchive(Zip, pending), snapshots, destination);
        fs.renameSync(pending, destination);
        const published = readArchive(Zip, destination);
        verifyMembers(published, snapshots, destination);
        let removed = 0;
        for (const { source, state } of snapshots) {
            try {
                if (!sameState(state, fs.statSync(source, { bigint: true }))) {
                    throw new Error(`Log changed during archival: ${source}`);
                }
                fs.unlinkSync(source);
                removed++;
            }
            catch (error) {
                if (!hasCode(error, "ENOENT"))
                    throw error;
            }
        }
        return removed;
    }
    finally {
        fs.rmSync(workspace, { recursive: true, force: true });
    }
}
/** Take a lock directory, the one lock every language's writer of a ZIP takes. */
export function acquireLock(lockDir) {
    const deadline = Date.now() + LOCK_WAIT_MS;
    for (;;) {
        try {
            fs.mkdirSync(lockDir);
            return;
        }
        catch (error) {
            if (!hasCode(error, "EEXIST"))
                throw error;
            try {
                if (Date.now() - fs.statSync(lockDir).mtimeMs > LOCK_STALE_MS) {
                    fs.rmdirSync(lockDir);
                    continue;
                }
            }
            catch (staleError) {
                if (hasCode(staleError, "ENOENT"))
                    continue;
                throw staleError;
            }
            if (Date.now() >= deadline)
                throw error;
            Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 50);
        }
    }
}
/** Archive by filename day, or local modification day for undated logs. Errors propagate. */
export function archiveLogs(sources, logDir) {
    const days = new Map();
    for (const source of sources) {
        const match = DAY_SUFFIX.exec(path.basename(source));
        let day;
        try {
            day = formatLocalDate(match ? match[1] : fs.statSync(source).mtime);
        }
        catch (error) {
            if (hasCode(error, "ENOENT"))
                continue;
            throw error;
        }
        const paths = days.get(day);
        if (paths)
            paths.push(source);
        else
            days.set(day, [source]);
    }
    if (days.size === 0)
        return 0;
    fs.mkdirSync(path.join(logDir, ARCHIVE_DIR), { recursive: true });
    let archived = 0;
    for (const [day, paths] of [...days].sort()) {
        const destination = zipPath(logDir, day);
        const lockDir = `${destination}.lock`;
        acquireLock(lockDir);
        try {
            archived += archiveDay(paths, destination);
        }
        finally {
            fs.rmdirSync(lockDir);
        }
    }
    return archived;
}
/** Every folder under root, root included, with the .log files each one holds. */
function walkLoose(root, folders, logs) {
    let entries;
    try {
        entries = fs.readdirSync(root, { withFileTypes: true });
    }
    catch (error) {
        if (hasCode(error, "ENOENT") || hasCode(error, "ENOTDIR"))
            return;
        throw error;
    }
    folders.push(root);
    for (const entry of entries) {
        const child = path.join(root, entry.name);
        if (entry.isDirectory())
            walkLoose(child, folders, logs);
        else if (entry.name.endsWith(".log"))
            logs.push(child);
    }
}
/** Remove the emptied .archives/ folders, carrying the cleanup manifest into .archive/. */
function retireLooseFolders(logDir, folders) {
    const manifest = path.join(logDir, LOOSE_DIR, MANIFEST_NAME);
    const kept = path.join(logDir, ARCHIVE_DIR, MANIFEST_NAME);
    if (fs.existsSync(manifest) && fs.statSync(manifest).isFile()) {
        fs.mkdirSync(path.dirname(kept), { recursive: true });
        const lockDir = `${kept}.lock`;
        acquireLock(lockDir);
        try {
            if (fs.existsSync(manifest) && fs.statSync(manifest).isFile()) {
                if (!fs.existsSync(kept)) {
                    fs.renameSync(manifest, kept);
                }
                else if (fs.statSync(kept).isFile()) {
                    const existingText = fs.readFileSync(kept, "utf8");
                    const seen = new Set(existingText.split(/\r?\n/).filter(Boolean));
                    const additions = fs.readFileSync(manifest, "utf8").split(/\r?\n/).filter((line) => line && !seen.has(line));
                    if (additions.length) {
                        const prefix = existingText.length > 0 && !existingText.endsWith("\n") ? "\n" : "";
                        fs.appendFileSync(kept, `${prefix}${additions.join("\n")}\n`, "utf8");
                    }
                    fs.unlinkSync(manifest);
                }
            }
        }
        catch (error) {
            if (!hasCode(error, "ENOENT"))
                throw error;
        }
        finally {
            try {
                fs.rmdirSync(lockDir);
            }
            catch (cleanupError) {
                if (!hasCode(cleanupError, "ENOENT"))
                    throw cleanupError;
            }
        }
    }
    for (const folder of [...folders].sort((a, b) => b.length - a.length)) {
        try {
            fs.rmdirSync(folder);
        }
        catch {
            // holds something that is not a log; kept
        }
    }
}
/**
 * Archive every closed log in logDir, whoever wrote it, and return how many moved.
 *
 * Closed means dated before todayStamp (YYYYMMDD), or size-rotated. Today's active files stay.
 * Logs still in loose day folders under .archives/ move into the same ZIPs. Errors propagate.
 */
export function sweepLogs(logDir, todayStamp) {
    const closed = [];
    for (const name of listFiles(logDir)) {
        const match = DAY_SUFFIX.exec(name);
        if (match && (match[1] < todayStamp || NUMBERED.test(name)))
            closed.push(path.join(logDir, name));
    }
    const looseFolders = [];
    walkLoose(path.join(logDir, LOOSE_DIR), looseFolders, closed);
    const archived = closed.length ? archiveLogs(closed, logDir) : 0;
    if (looseFolders.length)
        retireLooseFolders(logDir, looseFolders);
    return archived;
}

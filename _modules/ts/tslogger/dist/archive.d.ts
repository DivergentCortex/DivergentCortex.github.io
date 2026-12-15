/**
 * The path the active file of template takes when it is size-rotated on stamp (YYYYMMDD).
 * The number follows the highest one already used by a loose file in the logs folder or by a
 * member of that day's ZIP.
 */
export declare function nextRotationPath(template: string, stamp: string): string;
/** Take a lock directory, the one lock every language's writer of a ZIP takes. */
export declare function acquireLock(lockDir: string): void;
/** Archive by filename day, or local modification day for undated logs. Errors propagate. */
export declare function archiveLogs(sources: string[], logDir: string): number;
/**
 * Archive every closed log in logDir, whoever wrote it, and return how many moved.
 *
 * Closed means dated before todayStamp (YYYYMMDD), or size-rotated. Today's active files stay.
 * Logs still in loose day folders under .archives/ move into the same ZIPs. Errors propagate.
 */
export declare function sweepLogs(logDir: string, todayStamp: string): number;

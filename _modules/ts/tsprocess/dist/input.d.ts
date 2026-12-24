import type { ExecInputOptions, ExecInputResult } from "./types.js";
/**
 * Bounded direct execution with stdin, an explicit never-inherited environment and
 * cwd. Mirrors pyprocess run_command: no shell, argv literal, combined stdout/stderr
 * limit (default 1 MiB) with an explicit overflow failure that keeps the bounded
 * prefix, one deadline covering stdin delivery and exit, SIGKILL of the process group
 * on timeout or overflow, and stdin, argv, env values and output never logged.
 * Never rejects: failures resolve code 1 with `failure` naming the reason.
 */
export declare function execFileWithInput(cmd: string, args: readonly string[], options: ExecInputOptions): Promise<ExecInputResult>;

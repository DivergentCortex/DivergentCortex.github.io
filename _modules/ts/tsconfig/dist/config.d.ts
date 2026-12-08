export type Config = Record<string, unknown>;
export declare function isConfig(value: unknown): value is Config;
export declare function mergeConfig(...configs: readonly (Config | null | undefined)[]): Config;
export declare function loadConfig(filePath: string, defaults?: Config): Config;

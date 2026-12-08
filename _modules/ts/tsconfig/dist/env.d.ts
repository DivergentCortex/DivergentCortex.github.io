export interface EnvOptions {
    readonly required?: boolean;
}
export declare function getRawEnv(name: string): string | undefined;
/** Copy exact inherited transport values without filtering or logging. Mirrors pyconfig.get_raw_environment. */
export declare function getRawEnvironment(): Record<string, string>;
export declare function getEnv(name: string): string | undefined;
export declare function getEnv<T>(name: string, defaultValue: T): string | T;
export declare function requireEnv(name: string): string;
export declare function getEnvBool(name: string, defaultValue?: unknown, options?: EnvOptions): boolean | undefined;
export declare function getEnvNumber(name: string, defaultValue?: unknown, options?: EnvOptions): number | undefined;
export declare function getEnvJson(name: string, defaultValue?: unknown, options?: EnvOptions): unknown;

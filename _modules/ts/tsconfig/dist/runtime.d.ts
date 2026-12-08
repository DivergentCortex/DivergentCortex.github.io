export interface RuntimeContext {
    host: string;
    user: string;
    pid: number;
    platform: string;
    runtime_mode: string;
    temp_workspace: string;
}
export declare function detectRuntimeMode(defaultValue?: string): string;
export declare function getTempWorkspace(name?: string, create?: boolean): string;
export declare function getRuntimeContext(workspaceName?: string, createWorkspace?: boolean): RuntimeContext;

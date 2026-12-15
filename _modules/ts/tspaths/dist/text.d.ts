export type PathInput = unknown;
export declare function assertText(value: PathInput, label?: string): string;
export declare function normalizeInput(value: PathInput): string;
/** POSIX gives exactly two leading separators their own meaning, so they are kept. */
export declare function hasDoubleRoot(text: string): boolean;
/** os.path.normpath: path.normalize without the trailing separator it keeps. */
export declare function normpath(text: string): string;

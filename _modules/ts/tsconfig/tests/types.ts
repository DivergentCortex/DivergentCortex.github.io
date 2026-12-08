import { getEnv, requireEnv, getEnvBool, getEnvNumber, getEnvJson, getRuntimeContext, createConfigFileSet } from "../dist/index.js";

const fileSet = createConfigFileSet({ root: "/x", files: ["a.json"], assemble: files => ({ count: files.size }) });
const count: number = fileSet.load().value.count;
const maybe: number | undefined = fileSet.current()?.value.count;
// @ts-expect-error current() may be undefined before a good load.
const definite: number = fileSet.current().value.count;
void [count, maybe, definite];

const optional: string | undefined = getEnv("TS_CONFIG_ABSENT_2718");
const required: string = requireEnv("TS_CONFIG_PROBE");
const boolean: boolean | undefined = getEnvBool("TS_CONFIG_PROBE");
const number: number | undefined = getEnvNumber("TS_CONFIG_PROBE");
const json: unknown = getEnvJson("TS_CONFIG_PROBE");
const context = getRuntimeContext();
const mode: string = context.runtime_mode;
// @ts-expect-error JSON payloads require narrowing, never implicit any.
const unchecked: string = json;
// @ts-expect-error Variable names must be strings.
getEnv(123);
void [optional, required, boolean, number, mode, unchecked];

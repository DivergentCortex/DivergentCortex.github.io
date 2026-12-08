import { resolveSurface } from "../dist/index.js";
import type { Operation, Surface } from "../dist/index.js";

const surface: Surface = resolveSurface("TSMCP_SURFACE");
const explicit: Surface = resolveSurface("TSMCP_SURFACE", { TSMCP_SURFACE: undefined });
const implicit: Surface = resolveSurface("TSMCP_SURFACE", undefined);
const visible = (op: Operation): boolean => op.operation !== "hidden";
void [surface, explicit, implicit, visible];
// @ts-expect-error Surface is a closed union.
const invalid: Surface = "other";
// @ts-expect-error Environment values must be strings or undefined.
resolveSurface("TSMCP_SURFACE", { TSMCP_SURFACE: 1 });
// @ts-expect-error Null is not an environment map.
resolveSurface("TSMCP_SURFACE", null);
void invalid;

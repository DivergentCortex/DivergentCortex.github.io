/**
 * The tslogger target every tspostgres record is written to.
 *
 * tspostgres is a library: it declares its target and never opens a file. A host that wants these
 * records opens it with initLog(<path>, false, "tspostgres"); until it does, and in any process
 * that never does, the records are dropped instead of raising.
 */
import { declareTarget } from "../../tslogger/dist/index.js";

export const LOG_TARGET = "tspostgres";
declareTarget(LOG_TARGET);

"use strict";

// A stand-in for a project that consumes jsversion: with no path given, the version reported is this
// project's own, found from this file's directory.
const { getVersionString } = require("../../../../version");

module.exports = () => getVersionString();

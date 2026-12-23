"use strict";

// Canonical error handling, independent of logging configuration. Port of py/pyerrors.
module.exports = {
  ...require("./codes"),
  ...require("./exceptions"),
  ...require("./classification"),
  ...require("./report"),
};

"use strict";

module.exports = {
  ...require("./logger"),
  ...require("./redaction"),
  ...require("./client-log"),
  ...require("./error-recording"),
  REDACTED_VALUE: require("./sanitize").REDACTED_VALUE,
  scrub: require("./sanitize").scrub,
};

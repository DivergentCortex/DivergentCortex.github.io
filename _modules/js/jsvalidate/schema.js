"use strict";

const { log } = require("../jslogger");

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function matchesType(value, kind) {
  if (kind !== "string[]") return typeof value === kind;
  if (!Array.isArray(value)) return false;
  for (const item of value) {
    if (typeof item !== "string") return false;
  }
  return true;
}

function validateMessageSchema(message, schemas, enums = {}) {
  if (!isRecord(message) || !Object.hasOwn(message, "type") || typeof message.type !== "string") {
    log(`Message validation rejected (code=not_message, received_type=${typeof message})`, "warning");
    return { ok: false, code: "not_message" };
  }
  if (!isRecord(schemas) || !isRecord(enums)) {
    log(`Message validation rejected (code=invalid_schema, schemas_type=${typeof schemas}, enums_type=${typeof enums})`, "warning");
    return { ok: false, code: "invalid_schema" };
  }
  if (!Object.hasOwn(schemas, message.type)) {
    log(`Message validation rejected (code=unknown_type, type_length=${message.type.length})`, "warning");
    return { ok: false, code: "unknown_type" };
  }
  const schema = schemas[message.type];
  const enumSchema = Object.hasOwn(enums, message.type) ? enums[message.type] : {};
  if (!isRecord(schema) || !isRecord(enumSchema)) {
    log(`Message validation rejected (code=invalid_schema, schema_type=${typeof schema}, enum_schema_type=${typeof enumSchema})`, "warning");
    return { ok: false, code: "invalid_schema" };
  }
  const fields = Object.entries(schema);
  for (const [field, declared] of fields) {
    if (field === "type" || typeof declared !== "string"
        || !["string", "boolean", "string[]", "string?", "boolean?", "string[]?"].includes(declared)) {
      log(`Message validation rejected (code=invalid_schema, field=${JSON.stringify(field)}, reason=unsupported_declaration)`, "warning");
      return { ok: false, code: "invalid_schema", field };
    }
  }
  for (const [field, allowed] of Object.entries(enumSchema)) {
    if (!Object.hasOwn(schema, field) || !Array.isArray(allowed)) {
      log(`Message validation rejected (code=invalid_schema, field=${JSON.stringify(field)}, reason=invalid_enum_declaration)`, "warning");
      return { ok: false, code: "invalid_schema", field };
    }
  }
  const value = { type: message.type };
  for (const [field, declared] of fields) {
    const optional = declared.endsWith("?");
    const kind = optional ? declared.slice(0, -1) : declared;
    const present = Object.hasOwn(message, field);
    const input = present ? message[field] : undefined;
    if (optional && input === undefined) continue;
    if (!present || !matchesType(input, kind)) {
      log(`Message validation rejected (code=invalid_field, field=${JSON.stringify(field)}, declared=${JSON.stringify(declared)}, present=${present})`, "warning");
      return { ok: false, code: "invalid_field", field, declared };
    }
    if (Object.hasOwn(enumSchema, field) && !enumSchema[field].includes(input)) {
      log(`Message validation rejected (code=invalid_enum, field=${JSON.stringify(field)}, declared=${JSON.stringify(declared)})`, "warning");
      return { ok: false, code: "invalid_enum", field, declared };
    }
    Object.defineProperty(value, field, {
      value: input, enumerable: true, writable: true, configurable: true,
    });
  }
  log(`Message validation completed (result=accepted, declared_fields=${fields.length})`, "verbose");
  return { ok: true, value };
}

module.exports = { validateMessageSchema };

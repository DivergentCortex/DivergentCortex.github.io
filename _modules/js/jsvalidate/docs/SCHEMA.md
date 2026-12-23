# Declared message validation

`validateMessageSchema(message, schemas, enums = {})` is a synchronous CommonJS
export from jsvalidate/index.js. It accepts already-parsed ordinary JSON data and
trusted declarative records. It does not parse JSON, coerce values, recurse into
objects, invoke callbacks or implement JSON Schema.

## Declarations

schemas maps a message type to its own enumerable field declarations. Supported
declarations are string, boolean, string[], and those same names followed by ?.
The type field is reserved for the discriminator and cannot be redeclared.
enums optionally maps each type to field/allowed-array constraints. Constraint
fields must exist in that type's schema. Membership uses native includes without
coercion or deep comparison; an empty allowed array rejects every present value.

```javascript
const { validateMessageSchema } = require("@modules/jsvalidate");
const schemas = {
  choose: { name: "string", selected: "boolean", paths: "string[]?" }
};
const enums = { choose: { name: ["first", "next"] } };
const checked = validateMessageSchema(message, schemas, enums);
if (checked.ok) dispatch(checked.value);
```

The application owns schemas, enum constants, dispatch and human-facing reason
wording. Its entry initializes the canonical jslogger before validation.

## Result and behavior

Success is `{ ok: true, value }`. value is a fresh ordinary object containing
the own string discriminator type and only validated declared fields. Input,
declarations and constraints are not modified. Accepted arrays are retained by
identity, not copied or frozen. Empty strings and string arrays are allowed.

Optional missing fields or explicit undefined are omitted. Optional null fails.
Required missing, undefined or null fails for all supported types. No string or
boolean conversion occurs. Sparse arrays and non-string array entries fail.
Array messages are rejected, even if a native caller attached type properties.

Failure is `{ ok: false, code, field?, declared? }`:

| code | Meaning |
|---|---|
| not_message | Not a non-array object with its own string type. |
| unknown_type | No own matching type entry in schemas. |
| invalid_schema | Invalid selected declaration/constraint configuration; field identifies it when available. |
| invalid_field | Missing or mismatched field; field and declared identify the expected declaration. |
| invalid_enum | Value outside the declared enum; field and declared identify the constraint. |

Unknown message fields are dropped. Only own registry and message fields qualify,
so inherited type/required fields and prototype lookup names cannot bypass a
missing declaration. A deliberately declared __proto__ field becomes a safe own
data property, never a prototype setter invocation. The first field violation
follows declaration order. Malformed unused schemas are not inspected.

Ordinary malformed JSON inputs return failures rather than throwing. Accessors,
proxies and hostile custom iterators are outside the input contract. Infrastructure
errors such as a failing synchronous log sink still propagate; this API does not
swallow IO errors. Payload values never appear in diagnostics or log messages.
Trusted schema field names and declarations do appear, quoted, in diagnostics.

## Consumer boundary

Permissive optional fields, truncation, domain refusal messages and application
actions stay in the consumer. This primitive does not know refresh.root,
clientError.stack or Local Commit's batch constants. The fixtures in the tests
are acceptance examples, not production declarations.

Run js/jsvalidate/tests/schema.test.js via axon_run_script from the modules root.
The suite reads actual caller-attributed logs at the logger-owned dated version
of /tmp/cfg.modules.schema.log. Run checks.test.js as the integer regression.
Source correctness and standalone execution do not establish consumer activation.

import test from "node:test";
import assert from "node:assert/strict";
import { getDiffieHellman, hkdfSync } from "node:crypto";
import { InvalidCredentialName, NAME_PATTERN, validateName } from "../dist/index.js";
import { DhClientKeys, decryptValue, encryptValue } from "../dist/session-crypto.js";

test("valid service/purpose names pass unchanged", () => {
  for (const name of ["github/pat", "synapse/palimpsest-reader-dsn", "a1/b2-c3-d4", "deepseek/api-key"]) {
    assert.equal(validateName(name), name);
    assert.ok(NAME_PATTERN.test(name));
  }
});

test("names that encode an identity, a wrong shape or a bad length are refused", () => {
  const bad = [
    "", "github", "github/", "/pat", "GitHub/pat", "github/pat/extra", "github/pat-personal-main-account",
    "a-b-c-d/pat", "git hub/pat", "github/pat_x", `${"a".repeat(40)}/${"b".repeat(40)}`,
  ];
  for (const name of bad) assert.throws(() => validateName(name), InvalidCredentialName, JSON.stringify(name));
  assert.throws(() => validateName(undefined), InvalidCredentialName);
  assert.throws(() => validateName(42), InvalidCredentialName);
});

test("the session key agrees with a server-side Diffie-Hellman peer and the value round-trips", () => {
  const client = new DhClientKeys();
  assert.equal(client.publicKey.length, 128);
  const server = getDiffieHellman("modp2");
  server.generateKeys();
  const serverKey = Buffer.from(
    hkdfSync("sha256", server.computeSecret(client.publicKey), Buffer.alloc(0), Buffer.alloc(0), 16),
  );
  const clientKey = client.deriveKey(server.getPublicKey());
  assert.deepEqual(clientKey, serverKey);
  const sealed = encryptValue(clientKey, Buffer.from("probe-value", "utf8"));
  assert.equal(sealed.iv.length, 16);
  assert.equal(decryptValue(serverKey, sealed.iv, sealed.ciphertext).toString("utf8"), "probe-value");
});

test("a tampered ciphertext is refused without echoing anything", () => {
  const key = Buffer.alloc(16, 7);
  const sealed = encryptValue(key, Buffer.from("probe-value", "utf8"));
  sealed.ciphertext[0] ^= 0xff;
  assert.throws(() => decryptValue(key, sealed.iv, sealed.ciphertext), (error) => {
    assert.equal(error.name, "BackendUnavailable");
    assert.ok(!error.message.includes("probe-value"));
    return true;
  });
});

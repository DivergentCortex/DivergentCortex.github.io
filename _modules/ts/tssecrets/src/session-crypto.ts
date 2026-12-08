/**
 * session-crypto.ts - the Secret Service transfer-encryption session.
 *
 * Implements the "dh-ietf1024-sha256-aes128-cbc-pkcs7" algorithm of the freedesktop Secret
 * Service API, the one py/pysecrets' secretstorage backend negotiates: a 1024-bit Diffie-Hellman
 * exchange (Oakley group 2), an HKDF-SHA256 derived 128-bit key, AES-128-CBC with PKCS7 padding.
 * No "plain" session exists here: a credential value never crosses the bus unencrypted, and the
 * module has no weaker fallback.
 */
import { createCipheriv, createDecipheriv, getDiffieHellman, hkdfSync, randomBytes } from "node:crypto";
import type { DiffieHellmanGroup } from "node:crypto";
import { BackendUnavailable } from "./errors.js";

export const SESSION_ALGORITHM = "dh-ietf1024-sha256-aes128-cbc-pkcs7";

const GROUP = "modp2";
const PRIME_BYTES = 128;
const KEY_BYTES = 16;
const IV_BYTES = 16;

function padLeft(value: Buffer, length: number): Buffer {
  return value.length >= length ? value : Buffer.concat([Buffer.alloc(length - value.length), value]);
}

/** One client key pair; deriveKey turns the server's public key into the session AES key. */
export class DhClientKeys {
  readonly publicKey: Buffer;
  readonly #dh: DiffieHellmanGroup;

  constructor() {
    this.#dh = getDiffieHellman(GROUP);
    this.#dh.generateKeys();
    this.publicKey = padLeft(this.#dh.getPublicKey(), PRIME_BYTES);
  }

  deriveKey(serverPublic: Buffer): Buffer {
    try {
      const shared = padLeft(this.#dh.computeSecret(serverPublic), PRIME_BYTES);
      return Buffer.from(hkdfSync("sha256", shared, Buffer.alloc(0), Buffer.alloc(0), KEY_BYTES));
    } catch {
      throw new BackendUnavailable(
        "Attempted the Secret Service key agreement. Blocked by: the service returned an unusable "
        + "public key. Confirm the Secret Service provider is the expected keyring daemon.",
      );
    }
  }
}

/** Decrypt a Secret Service secret value with the session key and the IV the service sent. */
export function decryptValue(key: Buffer, iv: Buffer, ciphertext: Buffer): Buffer {
  try {
    const decipher = createDecipheriv("aes-128-cbc", key, iv);
    return Buffer.concat([decipher.update(ciphertext), decipher.final()]);
  } catch {
    throw new BackendUnavailable(
      "Attempted to decrypt a Secret Service value. Blocked by: the transfer session did not "
      + "decrypt it. Retry; a repeated failure means the keyring daemon is misbehaving.",
    );
  }
}

/** Encrypt a value for transfer to the Secret Service with a fresh random IV. */
export function encryptValue(key: Buffer, plaintext: Buffer): { readonly iv: Buffer; readonly ciphertext: Buffer } {
  const iv = randomBytes(IV_BYTES);
  const cipher = createCipheriv("aes-128-cbc", key, iv);
  return { iv, ciphertext: Buffer.concat([cipher.update(plaintext), cipher.final()]) };
}

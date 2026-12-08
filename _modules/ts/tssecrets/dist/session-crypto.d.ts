export declare const SESSION_ALGORITHM = "dh-ietf1024-sha256-aes128-cbc-pkcs7";
/** One client key pair; deriveKey turns the server's public key into the session AES key. */
export declare class DhClientKeys {
    #private;
    readonly publicKey: Buffer;
    constructor();
    deriveKey(serverPublic: Buffer): Buffer;
}
/** Decrypt a Secret Service secret value with the session key and the IV the service sent. */
export declare function decryptValue(key: Buffer, iv: Buffer, ciphertext: Buffer): Buffer;
/** Encrypt a value for transfer to the Secret Service with a fresh random IV. */
export declare function encryptValue(key: Buffer, plaintext: Buffer): {
    readonly iv: Buffer;
    readonly ciphertext: Buffer;
};

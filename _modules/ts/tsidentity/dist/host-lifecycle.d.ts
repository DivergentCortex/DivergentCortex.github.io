import type { HostOptions } from "./resolver.js";
/**
 * Release only a confirmed-dead host's exact generation; resolves true when released.
 *
 * A live host, a foreign owner or an already-closed binding resolves false. A dead host whose
 * binding no longer matches its reservation's generation is closed without touching that
 * reservation or presence, and resolves false. Inspection errors other than ProcessNotRunning
 * propagate: unknown evidence is not death.
 */
export declare function closeBindingIfHostDead(bindingId: number, options?: HostOptions): Promise<boolean>;

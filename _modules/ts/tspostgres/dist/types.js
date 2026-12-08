/**
 * types.ts - the connection shapes tspostgres hands to a caller.
 *
 * They are the shapes tsidentity's host contract names (HostConnection, AtomicWrite, ConnectFn,
 * ListenerConnection), declared here structurally so tspostgres imports nothing from tsidentity
 * and either module can be consumed alone. A value of these types is assignable to the tsidentity
 * type of the same shape.
 */
export {};

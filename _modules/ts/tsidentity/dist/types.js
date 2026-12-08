/**
 * The host contract. tsidentity opens no database or transport of its own: the host supplies a
 * Synapse connection (or an atomic-write wrapper) and a listener connect function, exactly as the
 * pyidentity host supplies conn / atomic_write / connect_fn.
 *
 * psycopg's conn.execute(sql, params).fetchone() has no Node counterpart; the Node PostgreSQL
 * client is node-postgres, so the host connection is its query() shape, and the listener is its
 * notification event stream instead of psycopg's conn.notifies() generator.
 */
export {};

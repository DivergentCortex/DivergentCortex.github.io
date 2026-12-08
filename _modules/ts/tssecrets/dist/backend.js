/**
 * backend.ts - the credential backend contract, a port of py/pysecrets/backends/base.py.
 *
 * Interface only, no implementation. list() and lookup() return metadata, never a value, so no
 * backend can leak a value through the listing path.
 */
export {};

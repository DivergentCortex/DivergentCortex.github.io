// A throwaway PostgreSQL server for tests: its own data directory, trust auth on loopback, a free
// TCP port. Nothing here touches a fleet database. start() returns null when no server binaries
// are installed, so a suite can skip with a stated reason.
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, rmSync } from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";

function binaryDirectory() {
  const root = "/usr/lib/postgresql";
  if (!existsSync(root)) return null;
  const versions = readdirSync(root).sort((a, b) => Number(b) - Number(a));
  for (const version of versions) {
    const dir = join(root, version, "bin");
    if (existsSync(join(dir, "initdb")) && existsSync(join(dir, "pg_ctl"))) return dir;
  }
  return null;
}

function freePort() {
  return new Promise((resolve, reject) => {
    const server = createServer();
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      server.close(() => resolve(port));
    });
  });
}

export async function startDisposablePostgres() {
  const bin = binaryDirectory();
  if (bin === null) return null;
  const root = mkdtempSync(join(tmpdir(), "tspostgres-disposable-"));
  const data = join(root, "data");
  const port = await freePort();
  execFileSync(join(bin, "initdb"), ["-D", data, "-A", "trust", "-U", "postgres", "--no-sync", "-E", "UTF8", "--locale=C"], { stdio: "ignore" });
  execFileSync(join(bin, "pg_ctl"), [
    "-D", data, "-w", "-t", "30", "-l", join(root, "server.log"),
    "-o", `-p ${port} -c listen_addresses=127.0.0.1 -c unix_socket_directories=${root} -c fsync=off`,
    "start",
  ], { stdio: "ignore" });
  return {
    dsn: `postgresql://postgres@127.0.0.1:${port}/postgres`,
    stop() {
      try {
        execFileSync(join(bin, "pg_ctl"), ["-D", data, "-m", "immediate", "-w", "stop"], { stdio: "ignore" });
      } finally {
        rmSync(root, { recursive: true, force: true });
      }
    },
  };
}

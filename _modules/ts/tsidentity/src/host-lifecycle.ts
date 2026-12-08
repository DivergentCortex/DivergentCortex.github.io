/**
 * Exact-generation release of bindings whose recorded host is dead.
 *
 * Counterpart of py/pyidentity/host_lifecycle.py close_binding_if_host_dead. The module releases
 * the exact reservation generation and records the agent's presence departure itself
 * (releaseAgentInstance, markAgentOffline), on the one connection the closure holds, so release,
 * presence and binding closure commit or roll back together. The closure needs no host effects.
 *
 * The log target is ident.binding, and every event line names the agent.
 */
import { inspectProcess, ProcessNotRunning } from "../../tsprocess/dist/index.js";
import { log } from "../../tslogger/dist/index.js";
import { failureDetail, shown } from "./errors.js";
import { markAgentOffline } from "./presence.js";
import { releaseAgentInstance } from "./reservations.js";
import { compareDigest, digest, notifyBindingClosed, numericRow, useConnOrTx } from "./resolver.js";
import type { HostOptions } from "./resolver.js";
import type { Row } from "./types.js";

const LOG_TARGET = "ident.binding";

function hostAlive(row: Row): boolean {
  let actual;
  try {
    actual = inspectProcess(row["pid"] as number);
  } catch (exc: unknown) {
    if (exc instanceof ProcessNotRunning) return false;
    throw exc;
  }
  return actual.bootId === row["boot_id"] && actual.pidNamespace === row["pid_namespace"]
    && actual.pid === row["pid"] && actual.startTicks === row["start_ticks"];
}

type Outcome = "skipped" | "stale_generation_closed" | "deferred" | "closed";

/**
 * Release only a confirmed-dead host's exact generation; resolves true when released.
 *
 * A live host, a foreign owner or an already-closed binding resolves false. A dead host whose
 * binding no longer matches its reservation's generation is closed without touching that
 * reservation or presence, and resolves false. Inspection errors other than ProcessNotRunning
 * propagate: unknown evidence is not death.
 */
export async function closeBindingIfHostDead(bindingId: number, options: HostOptions = {}): Promise<boolean> {
  log(`Binding closure evaluated binding_id=${bindingId}`, "debug", { target: LOG_TARGET });
  let agentId: unknown = null;
  let host: Row | null = null;
  let outcome: Outcome;
  try {
    outcome = await useConnOrTx(options.conn, options.atomicWrite, async (activeConn): Promise<Outcome> => {
      const selected = await activeConn.query(
        `SELECT b.*,r.agent_id,r.lease_token,r.state FROM agent_process_bindings b
                   JOIN agent_instance_reservations r USING (reservation_id)
                   WHERE binding_id=$1 AND b.closed_at IS NULL FOR UPDATE OF b,r`,
        [bindingId],
      );
      if (!selected.rows[0]) {
        log(`Binding closure skipped binding_id=${bindingId} reason=not_open`, "debug", { target: LOG_TARGET });
        return "skipped";
      }
      const row = numericRow(selected.rows[0]);
      host = row;
      agentId = row["agent_id"];
      if (row["effective_uid"] !== process.geteuid!()) {
        log(
          `Binding closure skipped agent_id=${shown(agentId)} binding_id=${bindingId} reason=foreign_owner`,
          "debug",
          { target: LOG_TARGET },
        );
        return "skipped";
      }
      if (hostAlive(row)) {
        log(
          `Binding closure skipped agent_id=${shown(agentId)} binding_id=${bindingId} reason=host_alive`,
          "debug",
          { target: LOG_TARGET },
        );
        return "skipped";
      }
      if (!compareDigest(digest(row["lease_token"] as string), row["generation_digest"] as string)) {
        // A retired association cannot hold the host slot indefinitely or alter the replacement
        // generation's lease or presence.
        await activeConn.query("UPDATE agent_process_bindings SET closed_at=clock_timestamp() WHERE binding_id=$1", [bindingId]);
        await notifyBindingClosed(activeConn, bindingId, agentId as string);
        // Recorded below, once this transaction has committed.
        return "stale_generation_closed";
      }
      log(
        `Agent process is gone, closing its binding (agent_id=${shown(agentId)}, `
        + `binding_id=${bindingId}, host_pid=${row["pid"]}, host_start_ticks=${row["start_ticks"]}, `
        + `reservation_state=${row["state"]}, reason=host_dead)`,
        "info",
        { target: LOG_TARGET },
      );
      if (
        (row["state"] === "pending" || row["state"] === "live")
        && await releaseAgentInstance(
          row["agent_id"] as string,
          row["lease_token"] as string,
          { defaultOutcome: "disconnected", conn: activeConn },
        ) === null
      ) {
        log(
          `Binding closure deferred (agent_id=${shown(agentId)}, binding_id=${bindingId}, `
          + "reason=reservation_release_refused)",
          "warning",
          { target: LOG_TARGET },
        );
        return "deferred";
      }
      await markAgentOffline(activeConn, row["agent_id"] as string);
      await activeConn.query(
        "UPDATE agent_mcp_processes SET detached_at=COALESCE(detached_at,clock_timestamp()) WHERE binding_id=$1",
        [bindingId],
      );
      await activeConn.query("UPDATE agent_process_bindings SET closed_at=clock_timestamp() WHERE binding_id=$1", [bindingId]);
      await notifyBindingClosed(activeConn, bindingId, agentId as string);
      return "closed";
    });
  } catch (exc: unknown) {
    log(
      `Binding closure failed (agent_id=${shown(agentId)}, binding_id=${bindingId}, ${failureDetail(exc)})`,
      "error",
      { target: LOG_TARGET },
    );
    throw exc;
  }
  if (outcome === "skipped" || outcome === "deferred") return false;
  if (outcome === "stale_generation_closed") {
    log(
      `Stale binding generation closed (agent_id=${shown(agentId)}, binding_id=${bindingId}, `
      + "reason=generation_digest_mismatch)",
      "warning",
      { target: LOG_TARGET },
    );
    return false;
  }
  const closedHost = host as unknown as Row;
  log(
    `Agent binding closed after its process died (agent_id=${shown(agentId)}, `
    + `binding_id=${bindingId}, host_pid=${closedHost["pid"]}, host_start_ticks=${closedHost["start_ticks"]})`,
    "success",
    { target: LOG_TARGET },
  );
  return true;
}

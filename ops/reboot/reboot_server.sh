#!/usr/bin/env bash
# The deployment's own static server, for a declaration with .static_server: python's http.server on the declared
# port, serving the folder that holds the declaration, the same command the operator runs by hand
# (python3 -m http.server PORT from the repository root). A static server needs no restart after a build: it serves
# the swapped output on the next request. So the reboot reuses a server that already serves this folder, starts one
# when the port is free, replaces a python http.server that serves another folder, and stops without touching
# anything else that holds the port.
# Needs shpaths, reboot_paths.sh and reboot_units.sh loaded, and init_log already called.

SERVER_PORT=""
SERVER_TITLE=""
SERVER_LOG_NAME=""
SERVER_ROOT="."
SERVER_ENTRY="$(join_path "$REBOOT_MODULE_DIR" site_server.sh)"
# SERVER_PLAN is reuse, start or replace after preflight_server; SERVER_RESULT says what ensure_server did.
SERVER_PLAN=""
SERVER_RESULT=""
SERVER_PID=""
SERVER_HOLDER=""
SERVER_HOLDER_DIR=""

# load_static_server - the declared port, or nothing when the declaration has no static server.
load_static_server() {
  SERVER_PORT="$(jq -r '.static_server.port // empty' <<<"$DECLARATION_JSON")"
  SERVER_TITLE="$(jq -r '.static_server.process_title // "site-server"' <<<"$DECLARATION_JSON")"
  SERVER_LOG_NAME="$(jq -r '.static_server.log_name // "site.server"' <<<"$DECLARATION_JSON")"
  SERVER_ROOT="$(jq -r '.static_server.root // "."' <<<"$DECLARATION_JSON")"
}

# server_root - the folder the server serves: static_server.root (config/paths.json serve_root) under the declaration's
# folder, resolved to its real path so it compares equal to what a running server reports.
server_root() {
  (cd -- "$(join_path "$REPO_ROOT" "$SERVER_ROOT")" && pwd -P)
}

# port_listener_pid PORT - the PID of this user's process listening on PORT (IPv4 or IPv6), found from the kernel's
# socket tables and each process's open descriptors. Prints nothing when no listener is visible.
port_listener_pid() {
  local port_hex inodes="" table line fd target pid
  port_hex="$(printf '%04X' "$1")"
  for table in /proc/net/tcp /proc/net/tcp6; do
    [[ -r "$table" ]] || continue
    # Column 2 is local address:port, column 4 the state (0A is LISTEN), column 10 the socket inode.
    while read -r _ local_addr _ state _ _ _ _ _ inode _; do
      [[ "$state" == 0A && "${local_addr##*:}" == "$port_hex" ]] && inodes+=" socket:[$inode]"
    done < <(tail -n +2 "$table")
  done
  [[ -n "$inodes" ]] || return 0
  for fd in /proc/[0-9]*/fd/*; do
    target="$(readlink "$fd" 2>/dev/null)" || continue
    if [[ " $inodes " == *" $target "* ]]; then
      pid="${fd#/proc/}"; pid="${pid%%/*}"
      printf '%s' "$pid"
      return 0
    fi
  done
  printf 'unknown'
}

# port_answers PORT - a TCP connection to 127.0.0.1:PORT opens.
port_answers() {
  (exec 3<>"/dev/tcp/127.0.0.1/$1") 2>/dev/null
}

# http_server_dir PID PORT - the folder PID serves when it is python's http.server on PORT; failure otherwise.
http_server_dir() {
  local pid="$1" port="$2" cwd dir="" i is_server=0 serves_port=0
  local -a argv=()
  mapfile -d '' -t argv <"/proc/$pid/cmdline" 2>/dev/null || return 1
  cwd="$(readlink "/proc/$pid/cwd" 2>/dev/null)" || return 1
  for (( i = 1; i < ${#argv[@]}; i++ )); do
    case "${argv[i]}" in
      -m) [[ "${argv[i+1]:-}" == http.server ]] && is_server=1 ;;
      -d|--directory) dir="${argv[i+1]:-}" ;;
      --directory=*) dir="${argv[i]#--directory=}" ;;
      "$port") serves_port=1 ;;
    esac
  done
  (( is_server == 1 && serves_port == 1 )) || return 1
  [[ -z "$dir" ]] && dir="$cwd"
  [[ "$dir" == /* ]] || dir="$cwd/$dir"
  (cd -- "$dir" 2>/dev/null && pwd -P)
}

# process_command PID - the process's command line, spaces between its arguments.
process_command() {
  tr '\0' ' ' <"/proc/$1/cmdline" 2>/dev/null | sed 's/ $//'
}

# preflight_server - decide what the port needs before anything is built. Anything on the port that is not a
# python http.server is left alone and stops the run.
preflight_server() {
  local root pid dir
  root="$(server_root)"
  pid="$(port_listener_pid "$SERVER_PORT")"
  if [[ -z "$pid" ]]; then
    SERVER_PLAN=start
    log "run=$RUN_ID Site server preflight: port $SERVER_PORT is free; the reboot will start python3 -m http.server $SERVER_PORT in $root" info
    return 0
  fi
  if [[ "$pid" == unknown ]]; then
    PREFLIGHT_REASON="port $SERVER_PORT is held by a process this user cannot see; free the port or run the server from $root yourself"
    log "run=$RUN_ID Site server preflight FAILED: port $SERVER_PORT is held by a process outside this user; nothing touched" error
    return 1
  fi
  SERVER_PID="$pid"
  SERVER_HOLDER="$(process_command "$pid")"
  if ! dir="$(http_server_dir "$pid" "$SERVER_PORT")"; then
    PREFLIGHT_REASON="port $SERVER_PORT is held by PID $pid ($SERVER_HOLDER), which is not python's http.server; it was left running"
    log "run=$RUN_ID Site server preflight FAILED: port $SERVER_PORT held by pid=$pid command=$SERVER_HOLDER, not an http.server; left running" error
    return 1
  fi
  SERVER_HOLDER_DIR="$dir"
  if [[ "$dir" == "$root" ]]; then
    SERVER_PLAN=reuse
    log "run=$RUN_ID Site server preflight: pid=$pid already serves $root on port $SERVER_PORT; it will be reused" info
  else
    SERVER_PLAN=replace
    log "run=$RUN_ID Site server preflight: pid=$pid serves $dir on port $SERVER_PORT, not $root; it will be replaced" warning
  fi
}

# start_server - start the server entry detached from this run, then wait for the port to answer with a server
# that serves this folder.
start_server() {
  local root start pid dir
  root="$(server_root)"
  log "run=$RUN_ID Starting site server port=$SERVER_PORT root=$root entry=$SERVER_ENTRY" info
  # The server runs in its own session without the reboot's lock descriptor, so it outlives the run and never
  # holds the lock. Its requests and errors go to its own log through the entry.
  # setsid --fork returns at once, so no shell of this run is left waiting on the server.
  (
    exec {REBOOT_LOCK_FD}>&-
    cd -- "$root" || exit 1
    exec setsid --fork nohup "$SERVER_ENTRY" "$SERVER_PORT" "$PROJECT_ROOT" "$SERVER_TITLE" "$SERVER_LOG_NAME" </dev/null >/dev/null 2>&1
  )
  start="$SECONDS"
  while (( SECONDS - start < UNIT_SETTLE_SECONDS )); do
    if port_answers "$SERVER_PORT"; then
      pid="$(port_listener_pid "$SERVER_PORT")"
      if [[ -n "$pid" && "$pid" != unknown ]] && dir="$(http_server_dir "$pid" "$SERVER_PORT")" && [[ "$dir" == "$root" ]]; then
        SERVER_PID="$pid"
        log "run=$RUN_ID Site server started pid=$pid port=$SERVER_PORT root=$root settle_s=$((SECONDS - start))" success
        return 0
      fi
    fi
    sleep 1
  done
  SERVER_RESULT="python3 -m http.server $SERVER_PORT did not answer for $root within ${UNIT_SETTLE_SECONDS}s; see logs/${SERVER_LOG_NAME}_*.log"
  log "run=$RUN_ID Site server did not answer port=$SERVER_PORT root=$root settle_bound_s=$UNIT_SETTLE_SECONDS" error
  return 1
}

# stop_server PID - stop a python http.server that serves another folder, and wait for the port to free.
stop_server() {
  local pid="$1" start
  log "run=$RUN_ID Stopping site server pid=$pid serving=$SERVER_HOLDER_DIR port=$SERVER_PORT" info
  kill -TERM "$pid" 2>/dev/null || true
  start="$SECONDS"
  while (( SECONDS - start < UNIT_SETTLE_SECONDS )); do
    if ! kill -0 "$pid" 2>/dev/null && [[ -z "$(port_listener_pid "$SERVER_PORT")" ]]; then
      log "run=$RUN_ID Site server stopped pid=$pid port=$SERVER_PORT" success
      return 0
    fi
    sleep 1
  done
  SERVER_RESULT="PID $pid, serving $SERVER_HOLDER_DIR on port $SERVER_PORT, did not stop within ${UNIT_SETTLE_SECONDS}s"
  log "run=$RUN_ID Site server did not stop pid=$pid port=$SERVER_PORT settle_bound_s=$UNIT_SETTLE_SECONDS" error
  return 1
}

# ensure_server - carry out the preflight plan. A reused server is checked again, since a build can take minutes.
ensure_server() {
  local root dir
  root="$(server_root)"
  case "$SERVER_PLAN" in
    reuse)
      if kill -0 "$SERVER_PID" 2>/dev/null && dir="$(http_server_dir "$SERVER_PID" "$SERVER_PORT")" && [[ "$dir" == "$root" ]]; then
        SERVER_RESULT="reused PID $SERVER_PID"
        log "run=$RUN_ID Site server reused pid=$SERVER_PID port=$SERVER_PORT root=$root" success
        return 0
      fi
      # The server went away or changed during the build: decide again from what holds the port now.
      log "run=$RUN_ID Site server pid=$SERVER_PID no longer serves $root on port $SERVER_PORT; checking the port again" warning
      preflight_server || { SERVER_RESULT="$PREFLIGHT_REASON"; return 1; }
      [[ "$SERVER_PLAN" == reuse ]] && { SERVER_RESULT="reused PID $SERVER_PID"; return 0; }
      ensure_server ;;
    replace)
      stop_server "$SERVER_PID" || return 1
      start_server || return 1
      SERVER_RESULT="replaced the server serving $SERVER_HOLDER_DIR with PID $SERVER_PID" ;;
    start)
      start_server || return 1
      SERVER_RESULT="started PID $SERVER_PID" ;;
  esac
}

# report_server_state - what holds the port now, on the log and on stderr.
report_server_state() {
  local pid
  [[ -n "$SERVER_PORT" ]] || return 0
  pid="$(port_listener_pid "$SERVER_PORT")"
  if [[ -z "$pid" ]]; then
    log "run=$RUN_ID Site server is NOT running port=$SERVER_PORT" error
    printf '  site server: NOT RUNNING on port %s. Start it with: ./reboot.sh, or from %s: python3 -m http.server %s\n' "$SERVER_PORT" "$(server_root)" "$SERVER_PORT" >&2
  else
    log "run=$RUN_ID Site server state port=$SERVER_PORT pid=$pid command=$(process_command "$pid")" info
    printf '  site server: PID %s on port %s (%s)\n' "$pid" "$SERVER_PORT" "$(process_command "$pid")" >&2
  fi
}

# Local showcase setup

The checkout includes React, TypeScript and Vite pages alongside earlier static implementations. GitHub Actions builds and publishes the website source on pushes to main. Local operational captures require sanitization and publication review. See [Architecture](ARCHITECTURE.md) for the Foundation snapshot and its relationship to Visage.

## Local showcase bundle

The portal and product routes load one showcase bundle built from this repository's `web/` source and its synchronized `foundation/` snapshot. Synapse reads its route files from `web/pages/synapse/config/`. The static server on port 8000 serves both.

Build the local bundle from the repository root:

```bash
./ops/build-showcase.sh
```

The Vite entry document is `foundation/frontend/index.html`. `web/vite.showcase.config.mts` builds the client and server environments, renders every showcase route into `.runtime/showcase/ssr/prerendered.json`, and `ops/install-showcase-entrypoints.mjs` (called with `--tools` by `./ops/build-showcase.sh`, `./ops/build-pages.sh` and `reboot.json` `post_swap`) installs the generated entry pages: each carries its prerendered markup, the route's stylesheet, font preload and module preload links, and the title, description and canonical URL from `web/config/showcase-metadata.json` and `web/pages/library/library.json`, plus the [Library](ARCHITECTURE.md#library) article pages, interactive tools, builder, downloads and `robots.txt`. The installer rejects unknown flags with exit status 2, and `installLibraryTools` fails when a publication's `/library/` embed or download file is missing from the destination. Both build scripts and their Node installers resolve repository directories from `project_paths.sh` and `project_paths.js`, and write `logs/divergentcortex.showcase.build_YYYYMMDD.log` through `shlogger` and `jslogger` (see [logs/README.md](../logs/README.md)). Local staging writes into the ignored repository-root `library/` directory without pruning prior files; remove `library/` before running `./ops/build-showcase.sh` if a tool asset is renamed or retired. The per-area HTML templates under `web/pages/` (`index.html` and `library/article.html`) are not read by the build. Edit the root `sitemap.xml` directly. Pages publishes that file unchanged. The bundle goes to the ignored `.runtime/showcase/site`. For the public build, run `npm --prefix foundation/frontend ci` followed by `./ops/build-pages.sh`. The generated `.runtime/pages-site/` is ignored by Git and can be served with `python3 -m http.server 8000 --directory .runtime/pages-site`. The same command is used by GitHub Actions.

## Local hostname

http://divergentcortex.demo/ is the local demonstration. The local service router (`divergentcortex-routing.service`, Apache on 127.0.0.2:80) forwards it to the demo server on localhost:8000. The route is versioned in `ops/routing/divergentcortex-demo.conf` and the server's unit in `ops/systemd/divergentcortex-site.service`.

Install both once on a machine, from the repository root. The first command needs no root and starts the demo server at every boot:

```bash
systemctl --user enable --now "$PWD/ops/systemd/divergentcortex-site.service"
```

The second needs root. It installs the route, tests the router configuration with the route included before replacing it, adds the hostname to `/etc/hosts` and reloads the router:

```bash
sudo sh -ec 'd=/etc/divergentcortex-routing; c=$d/divergentcortex-demo.conf; install -m 644 "$1" "$c"; cp -p $d/httpd.conf $d/httpd.conf.candidate; grep -qxF "Include $c" $d/httpd.conf.candidate || printf "\nInclude %s\n" "$c" >> $d/httpd.conf.candidate; apache2 -t -f $d/httpd.conf.candidate; cp -pn $d/httpd.conf $d/httpd.conf.before-demo; mv $d/httpd.conf.candidate $d/httpd.conf; grep -qE "[[:space:]]divergentcortex\.demo([[:space:]]|$)" /etc/hosts || printf "127.0.0.2 divergentcortex.demo\n" >> /etc/hosts; systemctl reload divergentcortex-routing.service' sh "$PWD/ops/routing/divergentcortex-demo.conf"
```

Run it again after a change to the route file. The router keeps its previous configuration in `/etc/divergentcortex-routing/httpd.conf.before-demo`.

## Legacy reboot workflow

From the repository root:

```bash
./reboot.sh --initiator operator
```

It checks each build declared in `reboot.json` (one, `showcase`) against the last successful one, rebuilds it when stale, makes sure the site server is up on port 8000, checks that the site and its data answer, and posts the outcome to Synapse.

A build is rebuilt when there is no record of it, a declared output is missing, the changelog slot moved, a file it compiled changed, or its build configuration, dependencies or the shared Foundation and logger inputs changed. The files a build compiled are the ones Vite bundled into it (page source, Foundation and module sources, imported data, CSS and assets): `web/vite.showcase.config.mts` includes `rebootBuildInputs()` from `ops/reboot/buildInputs.ts`, which writes that list when the reboot runs the build, and the build record keeps it. A data file a page serves but never imports, such as the route files listed under `served` in `config/paths.json`, is not build input, so refreshing it rebuilds nothing. A type-only import is erased before bundling, so it is not on the list either. Dependencies are reinstalled when `node_modules` is missing or `package.json` or `package-lock.json` changed. New output is built into `.runtime/showcase/site.next` and replaces `.runtime/showcase/site` only after the build succeeded; the output it replaced stays in `site.previous`. The declared `post_swap` step then installs the entry pages and stages the Library tools, Library routes included. A failed build leaves the running site exactly as it was.

When a check fails after the restart, the reboot puts back `site.previous` with its earlier build record entry, keeps the output that failed in `site.failed`, reinstalls the entry pages and Library tools, serves the earlier output and runs every check again. The run still exits 1; its message and Synapse post say which builds were rolled back and whether the site is healthy on them. A build with no earlier output stays on its new output. The reboot reads the changelog slot, the build folder's manifest version and the Git SHA; it never allocates a slot or writes a version.

| Exit | Meaning |
|---|---|
| 0 | Builds current or rebuilt, the site server running, every check passed, Synapse announcement delivered |
| 1 | A build, preflight, server start or check failed. The message names the step, what holds port 8000 and what is served |
| 2 | Unknown argument or unreadable `reboot.json` |
| 3 | The site is healthy but the Synapse announcement was not delivered completely |

Other runs:

```bash
./reboot.sh --build-only              # check and rebuild only: no restart, no check, no post
ops/reboot/tests/contract.sh          # stand-in Synapse, real server on 8000: the reboot cases, nothing reaches Synapse
```

The demo is served by `python3 -m http.server 8000` from the repository root, at http://127.0.0.1:8000/. The reboot runs that server itself, in the background, so `./reboot.sh` is all it takes to start the site. When port 8000 is already taken by a `python3 -m http.server` serving this repository (the one you start by hand in VS Code, say), the reboot keeps it. One serving another folder is replaced. Anything else on the port is named and left running, and the reboot stops before building. The port, the process title and the server's log name are in `reboot.json` under `static_server`; the folder it serves and every build folder, data file and check path come from `config/paths.json`.

Each run's log is `logs/divergentcortex.reboot_YYYYMMDD.log`, described in [logs/README.md](../logs/README.md). Each announcement attempt leaves a receipt in `.runtime/reboot/receipts/`. The announcement goes through MyelinDrite Synapse's `scripts/announce_launch.py`, found under `~/projects/cortex-plugins/myelindrite` or `$MYELINDRITE_ROOT`.

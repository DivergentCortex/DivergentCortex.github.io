// Prints the finalized manifest version of one package folder as one JSON line, read through the canonical
// jsversion manifest reader. It reads and never writes: a folder whose package.json carries no version prints
// found=false with jsversion's reason. Usage, from the reboot build module:
//   CMLOG_PATH=<log template> REBOOT_RUN_ID=<run id> node read_manifest_version.cjs <project root> <package folder>
// The log template is the reboot log's undated path, so jslogger dates it into the same file as the run. This
// script's own line carries the run id; jsversion's internal lines cannot, because the module takes no context.
'use strict'

const path = require('node:path')

const [projectRoot, packageDir] = process.argv.slice(2)
if (!projectRoot || !packageDir) {
  process.stderr.write('read_manifest_version: needs <project root> <package folder>\n')
  process.exit(2)
}

const { initLog, log } = require(path.join(projectRoot, '_modules', 'js', 'jslogger'))
const { readManifestVersion } = require(path.join(projectRoot, '_modules', 'js', 'jsversion'))

initLog(process.env.CMLOG_PATH)
const result = readManifestVersion(packageDir)
log(`run=${process.env.REBOOT_RUN_ID ?? 'unknown'} Manifest version read folder=${packageDir} found=${result.found} version=${result.version ?? 'none'} reason=${result.reason ?? 'none'}`, 'verbose')
process.stdout.write(JSON.stringify(result) + '\n')

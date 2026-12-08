# tspaths architecture

`src/paths.ts` is the implementation; `src/index.ts` is its export surface.
The package is ESM (`"type": "module"`, NodeNext): the build (`rootDir` `src`) emits
ESM JavaScript and declarations under `dist/` with the same file names, and
`getModuleRoot()` reads `import.meta.url`.
The package `exports` map names `dist/index.js` and `dist/paths.js`
only. `src/real-path.ts` is re-exported through paths.ts and compiled to
its own dist/real-path.js. It imports only Node fs/path.
`src/paths.ts` imports `../../tslogger/dist/index.js` for `ensureDirectory`'s mutation
records on the declared target `tspaths.directories`; `src/` and `dist/` sit at the same
depth under the family, so that one specifier is valid for both. tslogger reaches only
the tsconfig env leaf and tsdates, and neither imports tspaths, so the graph has no cycle.
`leafName` and `joinPathList` are pure string
operations over Node's native `path` module, kept in `paths.ts` so the shipped dist
surface gains no file. They mirror `py/pypaths` (`leaf.py`, `path_list.py`) and share
`tests/leaf_path_list_cases.json` with its tests. No module copy, per-family link or
alternate path resolver was introduced. A whole-repository bridge supplies sibling
consumers.

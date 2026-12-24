# Engineering Library

The public Library has three routes:

| Route | Content |
|---|---|
| [/library/](https://divergentcortex.github.io/library/) | Library home and a conceptual system overview |
| [/library/engineering/](https://divergentcortex.github.io/library/engineering/) | Engineering methodology |
| [/library/mindmap/](https://divergentcortex.github.io/library/mindmap/) | Mindmap technology overview |

Each route carries one button back to https://divergentcortex.com/ in a row with its breadcrumb (`LibraryPage.tsx`); it opens in the same tab. The shell's name link leads to the showcase front page, so this button is the Library's way to the main site.

`library.public.json` defines the public routes and authored material shared by React and the crawlable entrypoints. The Pages workflow in `.github/workflows/deploy-pages.yml` builds and checks those entrypoints.

Private documentation, workflow data and retired tools are not part of the public build. Do not add public routes, links or sitemap entries for them without an approved publication change.

# Contributing to Divergent Cortex Showcase

Thank you for your interest in contributing to the Divergent Cortex showcase.

## Prerequisites

- Node.js 22+ and npm (for `foundation/frontend`)
- Python 3.11+ (for public website verification and backend tooling)

## Getting Started

1. Fork and clone the repository.
2. Install frontend dependencies:
   ```bash
   npm --prefix foundation/frontend ci
   ```
3. Run checks before opening a pull request:
   ```bash
   npm --prefix foundation/frontend run lint
   bash ops/build-pages.sh
   ```

## Submitting Changes

- Open an issue first for substantial layout, architecture, or behavior changes.
- Keep pull requests focused on one clear change.
- Never commit secrets, personal filesystem paths, or private operational captures.
- Update documentation when changing structure, routes, or build behavior.
- Edit the website source, not generated output. Pushes to `main` build and publish automatically; never commit a generated public release tree.
- All pull requests are reviewed before merge.

## Code of Conduct

Participation in this project is governed by the [Code of Conduct](CODE_OF_CONDUCT.md).

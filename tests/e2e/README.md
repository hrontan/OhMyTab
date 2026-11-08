# OhMyTab real-browser checks

Scripts that load a built OhMyTab extension into real Chrome, Microsoft Edge
and Firefox, run its operations and check the resulting tabs, windows and
groups. These scripts live in `tests/e2e/` of the OhMyTab repository.

## How it works

`prepare.sh` copies a build (`dist_chrome` / `dist_firefox`) and adds a
`test-background.mjs` that loads three helpers before the unchanged
`background.mjs`:

- `shim.mjs` captures the toolbar, keyboard-command and context-menu handlers
  the extension registers, so scenarios can call them as a click would.
- `runner.mjs` holds the scenarios. Each one opens a fresh window of local
  pages, applies settings, invokes a handler and compares the result.
- `autorun.mjs` (Firefox only) polls the driver on `127.0.0.1:8766` for the
  next scenario, because Firefox does not let automation open extension pages.

`server.cjs` serves the pages on `127.0.0.1:8765`; `*.test` host names are
mapped to it (Chromium `--host-resolver-rules`, Firefox
`network.dns.localDomains`). Preview and undo flows click the real buttons:
through Playwright on Chromium, and from inside the extension page on Firefox.

Scenarios: duplicate cleanup, reloading discarded tabs, window glue, URL sort, extract domain to a new
window (order kept), close domain by shortcut, badge count, preview confirm,
undo restore, and on Chromium only: grouping (non-web tabs left alone),
grouping confirmed through the preview, closing an active new-tab page.
Reloading discarded tabs runs on Edge and Firefox; it is skipped on Chrome for
Testing, whose headless build crashes on `tabs.reload` of a discarded tab.

## Requirements

- Node.js 22+, `pnpm install` at the repository root (Playwright and puppeteer-core are devDependencies).
- Chrome: Playwright's Chromium, or `CHROME_BIN=<path>`.
  Branded Chrome 137+ ignores `--load-extension`; use Chromium or Chrome for Testing.
- Edge: `microsoft-edge-stable` (`EDGE_BIN`, default `/usr/bin/microsoft-edge`).

## Usage

Run from the repository root:

```sh
pnpm run build
FIREFOX_BIN=/path/to/firefox pnpm run test:e2e            # all three
pnpm run test:e2e chrome edge                              # a subset
```

`test:e2e` runs `sh tests/e2e/run.sh .`; to check another checkout, run
`sh tests/e2e/run.sh <OhMyTab checkout> [chrome|edge|firefox ...]`.

Each check prints `PASS`/`FAIL`; the exit status is non-zero on any failure.
Screenshots of the preview and undo pages go to `E2E_OUT` (default: a temp dir).

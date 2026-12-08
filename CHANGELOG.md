# Changelog

All notable changes to this project are documented here. The format loosely
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions
use [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.1.0] - 2026-12-08

### Fixed

- **“前往对话” / “Go to conversation” did nothing.** The panel action called
  `ctx.layout.selectPanel(...)` while the plugin only injected `slots` and
  `locale`, so `ctx.layout` was `undefined`, the call threw a `TypeError`, and
  the surrounding `try/catch` swallowed it. The plugin now declares `layout` as
  a hard dependency, resolves the service through `ctx.get('layout')` with
  `ctx.layout` and `ctx.root.get('layout')` fallbacks, and logs a single
  explicit message instead of failing silently.
- The same code path powers the composer hint’s “open the full panel” action, so
  that navigation is fixed too.
- Returning to the conversation now uses the documented `selectPanel(null)`
  (“null shows the Conversation”) and only falls back to
  `selectPanel('conversation')` if that throws.

### Added

- `dev/test-navigation.mjs` — stub-runtime regression test covering the three
  service-lookup shapes (only `ctx.get`, only `ctx.layout`, no service), the
  button wiring, and the composer hint’s panel switch.
- `dev/list-client-packages.mjs` — lists the `dsh-client-*` packages bundled in
  the installed `app.asar`, so `dsh.client.inject` can name real package ids.
- `@deepseek-ai/dsh-client-ui-layout` in `dsh.client.inject`.

### Publishing

- Source published at <https://github.com/whick315/mode-advisor>; install with
  `dsh plugin --profile <profile> add github:whick315/mode-advisor`.
- Curated-list entry submitted to `awesome-dsh-plugin/awesome-dsh-plugin`
  (pull request #21719) as `data/plugins/whick315__mode-advisor.yml`.

## [1.0.0] - 2026-12-08

### Added

- Sidebar entry `模式顾问` with a local, four-mode judgement panel: per-mode
  match scores, the recommendation with confidence, up to three reasons, and a
  switching hint.
- Composer dock hint that appears once the draft reaches four characters and
  opens the panel on click.
- Chinese and English copy through the client `locale` service.
- `dev/test-analyze.mjs` and `dev/test-plugin.mjs` for rule and slot checks.

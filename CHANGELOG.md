# Changelog

## 1.1.0

- **Fix:** the published 1.0.2 package did not contain `src/index.js`, so importing it failed. A test now checks the npm tarball before every publish.
- Litha Espresso colours (green `#165C2E`, orange `#EC971F`, cream `#FEF6EC`) and the "Litha / ESPRESSO" wordmark by default.
- Bean hopper with falling beans, a small display on the machine (progress, then "OK"), milk foam for the cappuccino, steam when ready.
- Funny messages (default) or classic ones, in French or English (`lang`, `tone`).
- Optional synthesised sound (pouring + "ding"), off by default (`sound`, `soundToggle`).
- `showDelay` (fast loads show nothing) and `minDuration` (no flash-close).
- `CoffeeLoader.wrap(promise)` and `CoffeeLoader.all(tasks)` (real progress over several tasks).
- React (`/react`: `useCoffeeLoader`, `CoffeeLoaderFallback` for Suspense) and Vue (`/vue`: `useCoffeeLoader`) entry points.
- TypeScript declarations; minified ESM and `<script>` builds in `dist/` (about 6 kB gzip).
- Fixes: a `setProgress()` arriving after `stop()` no longer reopens the modal; `destroy()` while closing resolves `stop()` and does not call `onDone`.
- Keyboard: Tab cycles through the modal's buttons; Escape only closes when `dismissible`.
- 23 automated tests (Node test runner + happy-dom).

## 1.0.2

- First version: modal, three drinks, unknown-duration and real progress modes.

# Changelog

## 1.0.0 — `hamroun-coffee-loader`

First release under the name `hamroun-coffee-loader`; it replaces `@menyargouhiz/coffee-loader` (1.0.2 and earlier, below).

- **Fix:** `@menyargouhiz/coffee-loader` 1.0.2 was published without `src/index.js`, so importing it failed. A test now checks the npm tarball before every publish.
- Litha Espresso colours (green `#165C2E`, orange `#EC971F`, cream `#FEF6EC`) and the "Litha / ESPRESSO" wordmark by default.
- From the "Theme Litha Espresso" and "Barre de progression verte" commits: 3D tilt toward the pointer (`tilt`), sheen, glass shading and floor shadow, `brandSub` subtitle, separate progress-bar colour (`colors.progress`, green `#2E7D4F`). `brand: "Litha"` (any case) shows the wordmark.
- Bean hopper with falling beans, a small display on the machine (progress, then "OK"), milk foam for the cappuccino, steam when ready.
- Funny messages (default) or classic ones, in French or English (`lang`, `tone`).
- Optional synthesised sound (pouring + "ding"), off by default (`sound`, `soundToggle`).
- `showDelay` (fast loads show nothing) and `minDuration` (no flash-close).
- `CoffeeLoader.wrap(promise)` and `CoffeeLoader.all(tasks)` (real progress over several tasks).
- React (`/react`: `useCoffeeLoader`, `CoffeeLoaderFallback` for Suspense) and Vue (`/vue`: `useCoffeeLoader`) entry points.
- TypeScript declarations; minified ESM and `<script>` builds in `dist/` (about 7 kB gzip).
- Fixes: a `setProgress()` arriving after `stop()` no longer reopens the modal; `destroy()` while closing resolves `stop()` and does not call `onDone`.
- Keyboard: Tab cycles through the modal's buttons; Escape only closes when `dismissible`.
- 26 automated tests (Node test runner + happy-dom).

## @menyargouhiz/coffee-loader 1.0.2

- First version: modal, three drinks, unknown-duration and real progress modes.

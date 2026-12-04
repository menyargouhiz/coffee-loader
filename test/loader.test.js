import test from "node:test";
import assert from "node:assert/strict";
import { overlay, press, sleep, window } from "./setup.js";
import { CoffeeLoader, LITHA_COLORS } from "../src/index.js";

const fast = { doneDelay: 0, messageInterval: 20 };

// Every loader a test starts is destroyed afterwards, so no timer outlives its test.
const live = new Set();
const start = CoffeeLoader.prototype.start;
CoffeeLoader.prototype.start = function () {
  live.add(this);
  return start.call(this);
};
test.afterEach(() => {
  live.forEach((l) => l.destroy());
  live.clear();
  document.body.innerHTML = "";
});
test.after(() => window.happyDOM.close());

test("opens an accessible modal and moves focus into it", () => {
  const before = document.createElement("button");
  document.body.appendChild(before);
  before.focus();
  const loader = new CoffeeLoader(fast).start();
  const dialog = overlay().querySelector("[role=dialog]");
  assert.equal(dialog.getAttribute("aria-modal"), "true");
  assert.equal(document.getElementById(dialog.getAttribute("aria-labelledby")).textContent, "Préparation en cours");
  assert.equal(document.activeElement, dialog);
  assert.equal(loader.state, "open");
  assert.ok(overlay().classList.contains("clm-indeterminate"));
  assert.equal(overlay().querySelector("[role=progressbar]").hasAttribute("aria-valuenow"), false);
  loader.destroy();
  assert.equal(document.activeElement, before, "focus goes back where it was");
});

test("uses Litha colours and wordmark by default", () => {
  const loader = new CoffeeLoader(fast).start();
  assert.equal(overlay().style.getPropertyValue("--clm-machine"), LITHA_COLORS.machine);
  assert.equal(overlay().querySelector(".clm-script").textContent, "Litha");
  loader.destroy();
  new CoffeeLoader({ ...fast, brand: "Musée", colors: { machine: "#123456" } }).start();
  assert.equal(overlay().querySelector(".clm-script"), null);
  assert.equal(overlay().querySelector(".clm-brand-text").textContent, "MUSÉE");
  assert.equal(overlay().style.getPropertyValue("--clm-machine"), "#123456");
});

test("custom brand text is escaped", () => {
  new CoffeeLoader({ brand: "<img src=x>" }).start();
  assert.equal(overlay().querySelector("img"), null);
});

test("real progress updates the bar, the display and is clamped", () => {
  const loader = new CoffeeLoader({ ...fast, autoStop: false }).setProgress(42.4);
  const bar = overlay().querySelector("[role=progressbar]");
  assert.equal(bar.getAttribute("aria-valuenow"), "42");
  assert.equal(bar.getAttribute("aria-valuetext"), "42 %");
  assert.equal(overlay().querySelector(".clm-display").textContent, "42%");
  assert.ok(!overlay().classList.contains("clm-indeterminate"));
  loader.setProgress(250);
  assert.equal(bar.getAttribute("aria-valuenow"), "100");
  loader.destroy();
});

test("stop serves the coffee, closes, calls onDone once", async () => {
  let done = 0;
  const loader = new CoffeeLoader({ ...fast, onDone: () => done++ }).start();
  const p = loader.stop();
  assert.equal(loader.stop(), p, "stop() is idempotent");
  await sleep(5);
  assert.ok(overlay()?.classList.contains("clm-done"));
  assert.equal(overlay().querySelector(".clm-status").textContent, "Votre café est prêt !");
  await p;
  assert.equal(overlay(), null);
  assert.equal(done, 1);
  assert.equal(loader.isOpen, false);
});

test("autoStop closes at 100 %", async () => {
  const loader = new CoffeeLoader(fast).setProgress(100);
  assert.equal(loader.state, "closing");
  await loader.stop();
  assert.equal(overlay(), null);
});

test("a late setProgress after stop() does not reopen the modal", async () => {
  const loader = new CoffeeLoader(fast).start();
  await loader.stop();
  loader.setProgress(50);
  assert.equal(overlay(), null);
  loader.start().setProgress(30); // an explicit start() works again
  assert.ok(overlay());
  loader.destroy();
});

test("destroy during closing resolves stop() without calling onDone", async () => {
  let done = 0;
  const loader = new CoffeeLoader({ doneDelay: 500, onDone: () => done++ }).start();
  const p = loader.stop();
  loader.destroy();
  await p;
  await sleep(20);
  assert.equal(done, 0);
  assert.equal(overlay(), null);
});

test("showDelay: a short load never shows the modal", async () => {
  let done = 0;
  const loader = new CoffeeLoader({ ...fast, showDelay: 40, onDone: () => done++ }).start();
  assert.equal(loader.state, "pending");
  assert.equal(overlay(), null);
  await loader.stop();
  await sleep(60);
  assert.equal(overlay(), null);
  assert.equal(done, 1);
});

test("showDelay: a long load shows it after the delay", async () => {
  const loader = new CoffeeLoader({ ...fast, showDelay: 20 }).start();
  await sleep(40);
  assert.ok(overlay());
  loader.destroy();
});

test("minDuration keeps the modal up long enough to be read", async () => {
  const loader = new CoffeeLoader({ ...fast, minDuration: 80 }).start();
  const t0 = Date.now();
  await loader.stop();
  assert.ok(Date.now() - t0 >= 70);
});

test("messages rotate, setMessage fixes one", async () => {
  const loader = new CoffeeLoader({ ...fast, messages: ["a", "b"] }).start();
  const status = () => overlay().querySelector("[role=status]").textContent;
  assert.equal(status(), "a");
  await sleep(30);
  assert.equal(status(), "b");
  loader.setMessage("fixed");
  await sleep(50);
  assert.equal(status(), "fixed");
  loader.destroy();
});

test("languages, tones and the cappuccino's milk step", () => {
  new CoffeeLoader({ lang: "en", tone: "classic", drink: "cappuccino" }).start();
  assert.equal(overlay().querySelector(".clm-title").textContent, "Brewing");
  assert.equal(overlay().querySelector("[role=status]").textContent, "Grinding the beans…");
  assert.equal(overlay().style.getPropertyValue("--clm-foam"), "#f4e6d2");
});

test("dismissible: Close button and Escape; Tab stays inside", async () => {
  const loader = new CoffeeLoader({ ...fast, dismissible: true }).start();
  const close = overlay().querySelector(".clm-btn");
  assert.equal(close.textContent, "Fermer");
  press("Tab");
  assert.equal(document.activeElement, close);
  press("Escape");
  await loader.stop();
  assert.equal(overlay(), null);
});

test("Escape does nothing when not dismissible", () => {
  const loader = new CoffeeLoader(fast).start();
  press("Escape");
  assert.equal(loader.state, "open");
  loader.destroy();
});

test("no sound, and no audio context, unless asked", () => {
  let created = 0;
  globalThis.AudioContext = class {
    constructor() {
      created++;
    }
  };
  const loader = new CoffeeLoader(fast).start();
  assert.equal(created, 0);
  assert.equal(overlay().querySelector(".clm-btn"), null);
  loader.destroy();
  new CoffeeLoader({ ...fast, soundToggle: true }).start();
  const b = overlay().querySelector(".clm-btn");
  assert.equal(b.getAttribute("aria-pressed"), "false");
  assert.equal(created, 0, "a visible toggle still makes no sound until pressed");
  delete globalThis.AudioContext;
});

test("respects prefers-reduced-motion", () => {
  new CoffeeLoader(fast).start();
  const css = document.getElementById("clm-styles").textContent;
  assert.match(css, /@media \(prefers-reduced-motion:reduce\)/);
});

test("wrap() resolves with the task value and closes", async () => {
  const value = await CoffeeLoader.wrap(sleep(10).then(() => 42), fast);
  assert.equal(value, 42);
  assert.equal(overlay(), null);
});

test("wrap() closes at once and rethrows on error", async () => {
  await assert.rejects(CoffeeLoader.wrap(() => Promise.reject(new Error("boom")), fast), /boom/);
  assert.equal(overlay(), null);
});

test("all() fills the glass as tasks settle", async () => {
  const seen = [];
  const tasks = [10, 20, 30].map((ms) => () => sleep(ms).then(() => seen.push(overlay()?.querySelector("[role=progressbar]").getAttribute("aria-valuenow"))));
  await CoffeeLoader.all(tasks, fast);
  assert.deepEqual(seen, ["0", "33", "67"]); // read before each task's own update
  assert.equal(overlay(), null);
});

test("brand: 'Litha' in any case shows the wordmark; brandSub sets its subtitle", () => {
  new CoffeeLoader({ brand: "Litha", brandSub: "Chartres" }).start();
  assert.equal(overlay().querySelector(".clm-script").textContent, "Litha");
  assert.equal(overlay().querySelector(".clm-small").textContent, "CHARTRES");
  document.body.innerHTML = "";
  new CoffeeLoader({ brand: "Musée", brandSub: "2046" }).start();
  assert.equal(overlay().querySelector(".clm-brand-text").textContent, "MUSÉE");
  assert.equal(overlay().querySelector(".clm-small").textContent, "2046");
});

test("progress bar has its own colour", () => {
  new CoffeeLoader({ colors: { progress: "#00ff00" } }).start();
  assert.equal(overlay().style.getPropertyValue("--clm-progress"), "#00ff00");
  assert.match(document.getElementById("clm-styles").textContent, /var\(--clm-progress,var\(--clm-machine\)\)/);
});

test("tilt follows the pointer, and is off when asked", () => {
  const box = () => ({ left: 0, top: 0, width: 200, height: 100 });
  new CoffeeLoader().start();
  overlay().getBoundingClientRect = box;
  overlay().dispatchEvent(new window.MouseEvent("pointermove", { clientX: 200, clientY: 0 }));
  assert.equal(overlay().style.getPropertyValue("--clm-ry"), "11.0deg");
  assert.equal(overlay().style.getPropertyValue("--clm-rx"), "8.0deg");
  overlay().dispatchEvent(new window.MouseEvent("pointerleave"));
  assert.equal(overlay().style.getPropertyValue("--clm-ry"), "0deg");
  document.body.innerHTML = "";
  new CoffeeLoader({ tilt: false }).start();
  overlay().getBoundingClientRect = box;
  overlay().dispatchEvent(new window.MouseEvent("pointermove", { clientX: 200, clientY: 0 }));
  assert.equal(overlay().style.getPropertyValue("--clm-ry"), "");
});

test("label and percentage under the bar (from main's loading-label)", () => {
  const loader = new CoffeeLoader({ autoStop: false }).start();
  const label = () => overlay().querySelector(".clm-loading-label").textContent;
  const pct = () => overlay().querySelector(".clm-loading-pct").textContent;
  assert.equal(label(), "Chargement…");
  assert.equal(pct(), "", "no percentage while the duration is unknown");
  assert.equal(overlay().querySelector(".clm-loading").getAttribute("aria-hidden"), "true");
  loader.setProgress(60.4);
  assert.equal(pct(), "60 %");
  loader.destroy();
  new CoffeeLoader({ lang: "en", showPercent: false, autoStop: false }).setProgress(30);
  assert.equal(label(), "Loading…");
  assert.equal(pct(), "");
  document.body.innerHTML = "";
  new CoffeeLoader({ loadingLabel: null, showPercent: false }).start();
  assert.equal(overlay().querySelector(".clm-loading").hidden, true);
});

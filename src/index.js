/**
 * CoffeeLoader — a Litha Espresso machine fills a glass while your app loads.
 * Accessible modal, vanilla JS, zero dependencies, framework-agnostic.
 *
 * Life cycle: idle → (pending, while `showDelay` runs) → open → closing → idle.
 * Once stop() or destroy() is called, late setProgress() calls are ignored until start() is called again.
 */
import { machineSVG } from "./machine.js";
import { DRINKS, TEXTS, messagesFor } from "./messages.js";
import { createSound } from "./sound.js";
import { CSS } from "./styles.js";

/** Litha Espresso colours (litha-espresso.fr). */
export const LITHA_COLORS = Object.freeze({
  machine: "#165C2E",
  accent: "#EC971F",
  ink: "#000A0A",
  progress: "#2E7D4F",
  background: "#FEF6EC",
  glass: "#FFFFFF",
  text: "#000A0A",
});

const DEFAULTS = {
  drink: "espresso", // "espresso" | "long" | "cappuccino"
  lang: "fr", // "fr" | "en"
  tone: "funny", // "funny" | "classic"
  title: null, // default: TEXTS[lang].title
  brand: "litha", // "litha" (wordmark), any short text, or false
  brandSub: null, // subtitle under the brand (Litha default: "ESPRESSO")
  messages: null, // default: messages for lang + tone + drink
  messageInterval: 3500,
  readyMessage: null, // default: TEXTS[lang].ready
  loadingLabel: undefined, // text under the bar; default: TEXTS[lang].loading ("Chargement…"); null hides it
  showPercent: true, // percentage under the bar in real-progress mode
  doneDelay: 1200, // how long "ready" stays before closing (ms)
  showDelay: 0, // wait before showing; a load that ends sooner shows nothing (ms)
  minDuration: 0, // once shown, stay at least this long (ms)
  autoStop: true, // close by itself at 100 %
  dismissible: false, // "Close" button + Escape
  beans: true, // beans falling from the hopper while brewing
  tilt: true, // the machine leans toward the pointer in 3D (never with prefers-reduced-motion)
  sound: false, // pouring sound + "ding" (Web Audio), off by default
  soundToggle: false, // show a button to turn the sound on / off
  colors: {},
  zIndex: 9999,
  container: null, // element to append to (default: document.body)
  onDone: null, // called after the modal has closed
};

const hasDOM = () => typeof document !== "undefined";
const now = () => (typeof performance !== "undefined" ? performance.now() : Date.now());
const FOCUSABLE = "button:not([disabled])";
let uid = 0;

function ensureStyles() {
  if (document.getElementById("clm-styles")) return;
  const style = document.createElement("style");
  style.id = "clm-styles";
  style.textContent = CSS;
  document.head.appendChild(style);
}

export class CoffeeLoader {
  constructor(options = {}) {
    const o = { ...DEFAULTS, ...options };
    o.colors = { ...LITHA_COLORS, ...(options.colors || {}) };
    if (!DRINKS[o.drink]) o.drink = "espresso";
    if (!TEXTS[o.lang]) o.lang = "fr";
    this.options = o;
    this._state = "idle";
    this._finished = false;
    this._progress = null; // null = unknown duration
    this._timers = new Set();
    this._el = null;
  }

  /** True while the modal is on screen (including its closing animation). */
  get isOpen() {
    return !!this._el;
  }

  /** "idle" | "pending" | "open" | "closing" */
  get state() {
    return this._state;
  }

  /** Opens the modal in unknown-duration mode (after `showDelay`, if any). */
  start() {
    if (this._state !== "idle" || !hasDOM()) return this;
    this._finished = false;
    this._progress = null;
    this._stopping = null;
    this._state = "pending";
    if (this.options.showDelay > 0) this._later(() => this._mount(), this.options.showDelay);
    else this._mount();
    return this;
  }

  /** Real progress, 0 to 100. Starts the loader if needed; at 100 it closes by itself (autoStop). */
  setProgress(value) {
    if (this._finished || this._state === "closing") return this;
    if (this._state === "idle") this.start();
    this._progress = Math.max(0, Math.min(100, Number(value) || 0));
    this._render();
    if (this._progress >= 100 && this.options.autoStop) this.stop();
    return this;
  }

  /** Shows a fixed message (stops the rotation). */
  setMessage(text) {
    this._fixedMessage = String(text);
    clearInterval(this._rotation);
    this._showMessage(this._fixedMessage);
    return this;
  }

  /**
   * Finishes the coffee, shows "ready", then closes. Resolves once the modal is gone.
   * A loader still waiting for its `showDelay` closes at once without ever showing.
   */
  stop({ immediate = false } = {}) {
    if (this._stopping) return this._stopping;
    this._finished = true;
    if (this._state === "idle") return Promise.resolve();
    if (this._state === "pending") {
      this._clearTimers();
      this._state = "idle";
      this._callDone();
      return Promise.resolve();
    }
    this._state = "closing";
    const o = this.options;
    const wait = immediate ? 0 : Math.max(0, o.minDuration - (now() - this._shownAt));
    this._stopping = new Promise((resolve) => {
      this._resolveStop = resolve;
      this._later(() => {
        this._serve();
        this._later(() => {
          this._el?.classList.remove("clm-open");
          this._later(() => {
            this._teardown();
            this._callDone();
            resolve();
          }, immediate ? 0 : 260);
        }, immediate ? 0 : o.doneDelay);
      }, wait);
    });
    return this._stopping;
  }

  /** Removes everything at once (component unmount). Pending stop() promises resolve; onDone is not called. */
  destroy() {
    const resolve = this._resolveStop; // _teardown() forgets it
    this._finished = true;
    this._clearTimers();
    this._teardown();
    resolve?.();
    this._stopping = null;
  }

  /**
   * Shows the loader while a promise (or async function) runs, then serves the coffee.
   * Resolves with the task's value; on error the loader closes at once and the error is rethrown.
   */
  static async wrap(task, options) {
    const loader = new CoffeeLoader(options).start();
    try {
      const value = await (typeof task === "function" ? task(loader) : task);
      await loader.stop();
      return value;
    } catch (err) {
      loader.destroy();
      throw err;
    }
  }

  /** Real progress over several tasks: the glass fills as each one settles. Resolves with all values. */
  static async all(tasks, options) {
    const loader = new CoffeeLoader({ ...options, autoStop: false });
    let settled = 0;
    loader.setProgress(0);
    try {
      const values = await Promise.all(
        tasks.map((task) =>
          Promise.resolve(typeof task === "function" ? task() : task).then((v) => {
            loader.setProgress((++settled / tasks.length) * 100);
            return v;
          }),
        ),
      );
      await loader.stop();
      return values;
    } catch (err) {
      loader.destroy();
      throw err;
    }
  }

  // ---------- internals ----------

  _later(fn, ms) {
    const id = setTimeout(() => {
      this._timers.delete(id);
      fn();
    }, ms);
    this._timers.add(id);
  }

  _clearTimers() {
    this._timers.forEach(clearTimeout);
    this._timers.clear();
    clearInterval(this._rotation);
  }

  _mount() {
    ensureStyles();
    const o = this.options;
    const t = TEXTS[o.lang];
    const drink = DRINKS[o.drink];
    const id = ++uid;
    this._messages = o.messages?.length ? o.messages : messagesFor(o.lang, o.tone, o.drink);
    this._msgIndex = 0;
    this._fixedMessage = null;

    const el = document.createElement("div");
    el.className = `clm-overlay clm-brewing${this._progress == null ? " clm-indeterminate" : ""}`;
    const vars = {
      "--clm-z": o.zIndex,
      "--clm-machine": o.colors.machine,
      "--clm-accent": o.colors.accent,
      "--clm-progress": o.colors.progress,
      "--clm-ink": o.colors.ink,
      "--clm-glass": o.colors.glass,
      "--clm-bg": o.colors.background,
      "--clm-text": o.colors.text,
      "--clm-coffee": drink.coffee,
      "--clm-fill": drink.fill,
    };
    if (drink.foam) vars["--clm-foam"] = drink.foam;
    for (const [k, v] of Object.entries(vars)) el.style.setProperty(k, String(v));

    el.innerHTML = `
      <div class="clm-dialog" role="dialog" aria-modal="true" aria-labelledby="clm-title-${id}" aria-describedby="clm-status-${id}" tabindex="-1">
        <h2 class="clm-title" id="clm-title-${id}"></h2>
        ${machineSVG(id, o.brand, drink.fill, o.brandSub)}
        <p class="clm-status" id="clm-status-${id}" role="status" aria-live="polite"></p>
        <div class="clm-bar" role="progressbar" aria-labelledby="clm-title-${id}" aria-valuemin="0" aria-valuemax="100"><div class="clm-bar-fill"></div></div>
        <div class="clm-loading" aria-hidden="true"><span class="clm-loading-label"></span><span class="clm-loading-pct"></span></div>
        <div class="clm-actions"></div>
      </div>`;
    el.querySelector(".clm-title").textContent = o.title ?? t.title;
    el.querySelector(".clm-loading-label").textContent = o.loadingLabel === undefined ? t.loading : (o.loadingLabel ?? "");
    if (!o.beans) el.querySelector(".clm-falling").remove();

    const actions = el.querySelector(".clm-actions");
    this._soundOn = !!o.sound;
    if (o.soundToggle && (globalThis.AudioContext || globalThis.webkitAudioContext)) {
      const b = this._button(actions, "");
      b.addEventListener("click", () => this._setSound(!this._soundOn));
      this._soundButton = b;
    }
    if (o.dismissible) this._button(actions, o.closeLabel ?? t.close).addEventListener("click", () => this.stop({ immediate: true }));

    this._onKey = (e) => {
      if (e.key === "Escape" && o.dismissible) {
        e.preventDefault();
        this.stop({ immediate: true });
      } else if (e.key === "Tab") {
        // keep focus inside the modal: cycle through its buttons, or stay on the dialog
        e.preventDefault();
        const items = [...el.querySelectorAll(FOCUSABLE)];
        if (!items.length) return el.querySelector(".clm-dialog").focus();
        const i = items.indexOf(document.activeElement);
        items[(i + (e.shiftKey ? -1 : 1) + items.length) % items.length].focus();
      }
    };
    document.addEventListener("keydown", this._onKey, true);

    // 3D tilt toward the pointer (mouse or finger); listeners go away with the element
    const reduced = typeof globalThis.matchMedia === "function" && globalThis.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (o.tilt && !reduced) {
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty("--clm-ry", `${(((e.clientX - r.left) / r.width - 0.5) * 22).toFixed(1)}deg`);
        el.style.setProperty("--clm-rx", `${((0.5 - (e.clientY - r.top) / r.height) * 16).toFixed(1)}deg`);
      });
      el.addEventListener("pointerleave", () => {
        el.style.setProperty("--clm-ry", "0deg");
        el.style.setProperty("--clm-rx", "0deg");
      });
    }

    this._prevFocus = document.activeElement;
    (o.container || document.body).appendChild(el);
    this._el = el;
    this._state = "open";
    this._shownAt = now();
    this._render();
    this._showMessage(this._messages[0] ?? "");
    if (this._messages.length > 1) this._rotation = setInterval(() => this._nextMessage(), o.messageInterval);
    this._setSound(this._soundOn);
    el.querySelector(".clm-dialog").focus();
    const raf = globalThis.requestAnimationFrame ?? ((fn) => setTimeout(fn, 16));
    raf(() => el.classList.add("clm-open"));
  }

  _button(parent, label) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "clm-btn";
    b.textContent = label;
    parent.appendChild(b);
    return b;
  }

  _setSound(on) {
    this._soundOn = on;
    const t = TEXTS[this.options.lang];
    if (this._soundButton) {
      this._soundButton.setAttribute("aria-pressed", String(on));
      this._soundButton.textContent = on ? `🔊 ${t.soundOn}` : `🔇 ${t.soundOff}`;
    }
    if (on) {
      this._sound ??= createSound();
      if (this._state === "open") this._sound?.pour();
    } else {
      this._sound?.stopPour();
    }
  }

  /** Fills the glass to the brim, shows "ready", steam rises. */
  _serve() {
    const el = this._el;
    if (!el) return;
    clearInterval(this._rotation);
    this._progress = 100;
    this._done = true;
    el.classList.remove("clm-indeterminate", "clm-brewing");
    el.classList.add("clm-done");
    this._render();
    this._showMessage(this.options.readyMessage ?? TEXTS[this.options.lang].ready);
    if (this._soundOn) {
      this._sound?.stopPour();
      this._sound?.ding();
    }
  }

  _render() {
    const el = this._el;
    if (!el) return;
    const p = this._progress;
    const t = TEXTS[this.options.lang];
    const bar = el.querySelector(".clm-bar");
    const display = el.querySelector(".clm-display");
    el.classList.toggle("clm-indeterminate", p == null);
    // visual label + percentage under the bar (screen readers get the bar's aria-valuetext instead)
    const pct = el.querySelector(".clm-loading-pct");
    pct.textContent = p != null && this.options.showPercent ? t.progress(Math.round(p)) : "";
    const line = el.querySelector(".clm-loading");
    line.hidden = !line.querySelector(".clm-loading-label").textContent && !pct.textContent;
    if (p == null) {
      bar.removeAttribute("aria-valuenow");
      bar.removeAttribute("aria-valuetext");
      display.textContent = "···";
      return;
    }
    const n = Math.round(p);
    el.style.setProperty("--clm-level", String(p / 100));
    el.querySelector(".clm-bar-fill").style.width = `${p}%`;
    bar.setAttribute("aria-valuenow", String(n));
    bar.setAttribute("aria-valuetext", t.progress(n));
    display.textContent = this._done ? "OK" : `${n}%`;
  }

  _showMessage(text) {
    const s = this._el?.querySelector(".clm-status");
    if (s) s.textContent = text;
  }

  _nextMessage() {
    this._msgIndex = (this._msgIndex + 1) % this._messages.length;
    this._showMessage(this._messages[this._msgIndex]);
  }

  _callDone() {
    const fn = this.options.onDone;
    if (typeof fn === "function") fn();
  }

  _teardown() {
    clearInterval(this._rotation);
    if (this._onKey) document.removeEventListener("keydown", this._onKey, true);
    this._onKey = null;
    this._sound?.close();
    this._sound = null;
    const had = this._el;
    this._el?.remove();
    this._el = null;
    this._soundButton = null;
    this._done = false;
    this._state = "idle";
    this._resolveStop = null;
    // give focus back, unless the page moved it elsewhere meanwhile
    const prev = this._prevFocus;
    this._prevFocus = null;
    if (had && prev?.isConnected && typeof prev.focus === "function" && (!document.activeElement || document.activeElement === document.body)) prev.focus();
  }
}

CoffeeLoader.drinks = Object.keys(DRINKS);
CoffeeLoader.colors = LITHA_COLORS;

export { DRINKS, TEXTS };
export default CoffeeLoader;

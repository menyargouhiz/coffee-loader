// A browser-like global environment for the tests (happy-dom), installed before importing the loader.
import { Window } from "happy-dom";

const window = new Window({ url: "http://localhost/" });
for (const key of ["window", "document", "HTMLElement", "Node", "KeyboardEvent", "requestAnimationFrame", "getComputedStyle", "matchMedia"]) {
  globalThis[key] = key === "window" ? window : window[key];
}

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export const overlay = () => document.querySelector(".clm-overlay");
export const press = (key, opts = {}) => document.dispatchEvent(new window.KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...opts }));
export { window };

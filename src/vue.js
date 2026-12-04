// Vue 3 bindings: `import { useCoffeeLoader } from "@menyargouhiz/coffee-loader/vue"`.
// `vue` is an optional peer dependency: only this entry imports it.
import { onBeforeUnmount, unref, watch } from "vue";
import { CoffeeLoader } from "./index.js";

/**
 * Shows the loader while `active` (a ref, getter or boolean) is true.
 * `progress` may also be a ref or getter (0–100) for real progress.
 */
export function useCoffeeLoader(active, { progress, ...options } = {}) {
  let loader = null;
  const read = (v) => (typeof v === "function" ? v() : unref(v));

  watch(
    () => read(active),
    (on) => {
      if (on && !loader) loader = new CoffeeLoader({ showDelay: 200, minDuration: 800, ...options }).start();
      else if (!on && loader) {
        loader.stop();
        loader = null;
      }
    },
    { immediate: true },
  );

  if (progress !== undefined)
    watch(
      () => read(progress),
      (p) => typeof p === "number" && loader?.setProgress(p),
      { immediate: true },
    );

  onBeforeUnmount(() => loader?.destroy());

  return {
    setMessage: (text) => loader?.setMessage(text),
    setProgress: (p) => loader?.setProgress(p),
    stop: () => loader?.stop(),
  };
}

export { CoffeeLoader };

// React bindings: `import { useCoffeeLoader, CoffeeLoaderFallback } from "@menyargouhiz/coffee-loader/react"`.
// `react` is an optional peer dependency: only this entry imports it.
import { useEffect, useRef } from "react";
import { CoffeeLoader } from "./index.js";

// In React, short loads are common (cached chunks, Strict Mode double effects): wait a moment before showing.
const REACT_DEFAULTS = { showDelay: 200, minDuration: 800 };

/**
 * Shows the loader while `active` is true. Pass `progress` (0–100) for real progress.
 * Returns a ref to the CoffeeLoader instance (setMessage, setProgress…).
 */
export function useCoffeeLoader({ active = true, progress, ...options } = {}) {
  const ref = useRef(null);
  const opts = useRef(options);
  opts.current = options;

  useEffect(() => {
    if (!active) return undefined;
    const loader = new CoffeeLoader({ ...REACT_DEFAULTS, ...opts.current }).start();
    ref.current = loader;
    return () => {
      loader.stop(); // serves the coffee, or cancels quietly if it never showed
      if (ref.current === loader) ref.current = null;
    };
  }, [active]);

  useEffect(() => {
    if (active && typeof progress === "number") ref.current?.setProgress(progress);
  }, [active, progress]);

  return ref;
}

/** Drop-in Suspense fallback: `<Suspense fallback={<CoffeeLoaderFallback drink="cappuccino" />}>`. */
export function CoffeeLoaderFallback(props) {
  useCoffeeLoader({ ...props, active: true });
  return null;
}

export { CoffeeLoader };

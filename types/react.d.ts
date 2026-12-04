import type { RefObject } from "react";
import type { CoffeeLoader, CoffeeLoaderOptions } from "./index";

export interface UseCoffeeLoaderOptions extends CoffeeLoaderOptions {
  /** Show the loader while true (default true) */
  active?: boolean;
  /** Real progress, 0–100 */
  progress?: number;
}

export declare function useCoffeeLoader(options?: UseCoffeeLoaderOptions): RefObject<CoffeeLoader | null>;
/** Suspense fallback that shows the loader while lazy content loads. */
export declare function CoffeeLoaderFallback(props?: CoffeeLoaderOptions): null;
export { CoffeeLoader };

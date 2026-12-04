import type { Ref } from "vue";
import type { CoffeeLoader, CoffeeLoaderOptions } from "./index";

type Source<T> = T | Ref<T> | (() => T);

export declare function useCoffeeLoader(
  active: Source<boolean>,
  options?: CoffeeLoaderOptions & { progress?: Source<number | undefined> },
): {
  setMessage(text: string): void;
  setProgress(value: number): void;
  stop(): Promise<void> | undefined;
};
export { CoffeeLoader };

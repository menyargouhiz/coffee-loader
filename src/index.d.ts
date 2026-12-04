export type CoffeeDrink = "espresso" | "long" | "cappuccino";

export interface CoffeeLoaderColors {
  machine?: string;
  accent?: string;
  progress?: string;
  glass?: string;
  background?: string;
  text?: string;
}

export interface CoffeeLoaderOptions {
  drink?: CoffeeDrink;
  title?: string;
  brand?: string | null;
  brandSub?: string | null;
  tilt?: boolean;
  readyMessage?: string;
  /** Text under the progress bar ("Chargement…"); null hides it. */
  loadingLabel?: string | null;
  /** Show the percentage in progress mode. */
  showPercent?: boolean;
  messages?: string[];
  messageInterval?: number;
  doneDelay?: number;
  autoStop?: boolean;
  dismissible?: boolean;
  closeLabel?: string;
  zIndex?: number;
  onDone?: (() => void) | null;
  colors?: CoffeeLoaderColors;
}

export declare class CoffeeLoader {
  constructor(options?: CoffeeLoaderOptions);
  static drinks: CoffeeDrink[];
  readonly options: Required<Omit<CoffeeLoaderOptions, "colors">> & {
    colors: Required<CoffeeLoaderColors>;
  };
  readonly isOpen: boolean;
  /** Opens the modal in indeterminate mode. */
  start(): this;
  /** Sets real progress (0–100). Opens the modal if needed. */
  setProgress(value: number): this;
  /** Shows a fixed message (stops message rotation). */
  setMessage(text: string): this;
  /** Finishes the animation then closes. Resolves once closed. */
  stop(options?: { immediate?: boolean }): Promise<void>;
  /** Removes everything immediately. */
  destroy(): void;
}

export default CoffeeLoader;

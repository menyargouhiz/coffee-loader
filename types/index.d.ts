export type Drink = "espresso" | "long" | "cappuccino";
export type Lang = "fr" | "en";
export type LoaderState = "idle" | "pending" | "open" | "closing";

export interface CoffeeLoaderColors {
  /** Machine body, progress bar (default Litha green #165C2E) */
  machine?: string;
  /** Buttons, display, stripes (default Litha orange #EC971F) */
  accent?: string;
  /** Outlines and small parts (default #000A0A) */
  ink?: string;
  /** Progress bar (default #2E7D4F) */
  progress?: string;
  /** Dialog background (default Litha cream #FEF6EC) */
  background?: string;
  glass?: string;
  text?: string;
}

export interface CoffeeLoaderOptions {
  drink?: Drink;
  lang?: Lang;
  /** "funny" (default) or "classic" loading messages */
  tone?: "funny" | "classic";
  title?: string;
  /** "litha" (wordmark, default), a short custom text, or false */
  brand?: "litha" | string | false;
  /** Subtitle under the brand (Litha default: "ESPRESSO") */
  brandSub?: string | null;
  messages?: string[];
  messageInterval?: number;
  readyMessage?: string;
  /** Text under the progress bar (default "Chargement…" / "Loading…"); null hides it */
  loadingLabel?: string | null;
  /** Show the percentage under the bar in real-progress mode (default true) */
  showPercent?: boolean;
  doneDelay?: number;
  /** Wait before showing; a load that finishes sooner shows nothing (ms, default 0) */
  showDelay?: number;
  /** Once shown, stay at least this long (ms, default 0) */
  minDuration?: number;
  autoStop?: boolean;
  dismissible?: boolean;
  closeLabel?: string;
  beans?: boolean;
  /** The machine leans toward the pointer in 3D (default true, never with prefers-reduced-motion) */
  tilt?: boolean;
  /** Pouring sound + "ding", off by default */
  sound?: boolean;
  /** Show a button to turn the sound on / off */
  soundToggle?: boolean;
  colors?: CoffeeLoaderColors;
  zIndex?: number;
  container?: HTMLElement | null;
  onDone?: (() => void) | null;
}

export declare const LITHA_COLORS: Readonly<Required<CoffeeLoaderColors>>;

export declare class CoffeeLoader {
  constructor(options?: CoffeeLoaderOptions);
  readonly options: Required<CoffeeLoaderOptions>;
  readonly isOpen: boolean;
  readonly state: LoaderState;
  start(): this;
  setProgress(value: number): this;
  setMessage(text: string): this;
  stop(options?: { immediate?: boolean }): Promise<void>;
  destroy(): void;
  static wrap<T>(task: Promise<T> | ((loader: CoffeeLoader) => Promise<T> | T), options?: CoffeeLoaderOptions): Promise<T>;
  static all<T>(tasks: Array<Promise<T> | (() => Promise<T> | T)>, options?: CoffeeLoaderOptions): Promise<T[]>;
  static readonly drinks: Drink[];
  static readonly colors: Readonly<Required<CoffeeLoaderColors>>;
}

export default CoffeeLoader;

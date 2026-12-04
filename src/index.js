/**
 * CoffeeLoader : une modale de chargement « machine à café ».
 * Vanilla JS, zéro dépendance, indépendant de tout framework.
 * Effet 3D léger : dégradés, reflets, ombre au sol et inclinaison en perspective.
 */

const DRINKS = {
  espresso: { label: "Espresso", coffee: "#4a2a17", foam: null },
  long: { label: "Café long", coffee: "#6b4023", foam: null },
  cappuccino: { label: "Cappuccino", coffee: "#7a4a2a", foam: "#f3e3cc" },
};

const DEFAULTS = {
  drink: "espresso",
  title: "Préparation en cours",
  brand: "Litha", // nom de marque affiché en grand sur la machine
  brandSub: null, // sous-titre ; par défaut : le nom de la boisson
  readyMessage: "Votre café est prêt !",
  loadingLabel: "Chargement…", // texte sous la barre (mode indéterminé) ; null pour masquer
  showPercent: true, // affiche le pourcentage en mode progression
  messages: [
    "Mouture des grains…",
    "Chauffe de l’eau à 92 °C…",
    "Extraction en cours…",
    "Le café arrive, patience…",
  ],
  messageInterval: 4000,
  doneDelay: 1200,
  autoStop: true, // se ferme tout seul à 100 %
  dismissible: false, // ajoute un bouton « Fermer » et la touche Échap
  tilt: true, // inclinaison 3D qui suit le pointeur (désactivée si reduced-motion)
  closeLabel: "Fermer",
  zIndex: 9999,
  onDone: null,
  colors: {
    machine: "#1d4a33", // vert profond des paquets Litha
    accent: "#a8741f", // or des capsules (focus, détails)
    progress: "#2e7d4f", // vert de la barre de progression
    glass: "#ffffff",
    background: "#f7f2e8", // crème
    text: "#16372a",
  },
};

const CSS = `
.clm-overlay{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(10,30,20,.66);z-index:var(--clm-z,9999);opacity:0;transition:opacity .25s ease}
.clm-overlay.clm-open{opacity:1}
.clm-dialog{position:relative;box-sizing:border-box;width:min(340px,100%);padding:24px 24px 20px;border-radius:20px;background:var(--clm-bg);color:var(--clm-text);text-align:center;font-family:system-ui,-apple-system,"Segoe UI",sans-serif;box-shadow:0 20px 60px rgba(0,0,0,.35);outline:none}
.clm-dialog:focus-visible{outline:3px solid var(--clm-accent);outline-offset:3px}
.clm-title{margin:0 0 8px;font:700 1.1rem/1.3 system-ui,-apple-system,"Segoe UI",sans-serif;color:var(--clm-text)}
.clm-svg{display:block;width:min(200px,60%);height:auto;margin:0 auto;overflow:visible;transform:perspective(600px) rotateX(var(--clm-rx,0deg)) rotateY(var(--clm-ry,0deg));transition:transform .15s ease-out}
.clm-machine{fill:var(--clm-machine)}
.clm-accent{fill:var(--clm-accent)}
.clm-glass-fill{fill:var(--clm-glass)}
.clm-glass-line{fill:none;stroke:var(--clm-machine);stroke-width:3;stroke-linejoin:round}
.clm-brand{fill:var(--clm-glass);font:italic 700 24px Georgia,"Times New Roman",serif}
.clm-sub{fill:var(--clm-glass);font:700 8px system-ui,sans-serif;letter-spacing:.22em}
.clm-stream{stroke:var(--clm-coffee);stroke-width:4;stroke-linecap:round;stroke-dasharray:7 5;animation:clm-flow .5s linear infinite}
.clm-coffee,.clm-foam{transform-box:fill-box;transform-origin:50% 100%}
.clm-coffee{fill:var(--clm-coffee);transform:scaleY(var(--clm-level,0));transition:transform .4s ease}
.clm-foam{fill:var(--clm-foam,transparent);transform:scaleY(var(--clm-foam-level,0));transition:transform .4s ease}
.clm-indeterminate .clm-coffee{animation:clm-fill 3.2s ease-in-out infinite;transition:none}
.clm-steam{fill:none;stroke:var(--clm-machine);stroke-width:3;stroke-linecap:round;opacity:0}
.clm-done .clm-steam{animation:clm-rise 1.6s ease-in-out infinite}
.clm-done .clm-stream{display:none}
.clm-status{min-height:3em;margin:10px 0 8px;font-size:.95rem;line-height:1.4;color:var(--clm-text)}
.clm-bar{height:8px;border-radius:99px;overflow:hidden;background:rgba(127,127,127,.25)}
.clm-bar-fill{height:100%;width:0;border-radius:99px;background:var(--clm-progress);transition:width .4s ease}
.clm-indeterminate .clm-bar-fill{width:40%;animation:clm-slide 1.4s ease-in-out infinite}
.clm-loading{display:flex;justify-content:space-between;margin-top:6px;font-size:.8rem;font-weight:600;color:var(--clm-text);opacity:.8;font-variant-numeric:tabular-nums}
.clm-loading:empty{display:none}
.clm-close{margin-top:14px;padding:8px 16px;border:2px solid var(--clm-machine);border-radius:10px;background:transparent;color:var(--clm-text);font:inherit;cursor:pointer}
.clm-close:focus-visible{outline:3px solid var(--clm-accent);outline-offset:2px}
@keyframes clm-fill{0%{transform:scaleY(0)}85%{transform:scaleY(1)}100%{transform:scaleY(1)}}
@keyframes clm-flow{to{stroke-dashoffset:-12}}
@keyframes clm-slide{0%{margin-left:-40%}100%{margin-left:100%}}
@keyframes clm-rise{0%{opacity:0;transform:translateY(6px)}50%{opacity:.8}100%{opacity:0;transform:translateY(-8px)}}
@media (prefers-reduced-motion:reduce){
.clm-overlay,.clm-coffee,.clm-foam,.clm-bar-fill{transition:none}
.clm-svg{transform:none;transition:none}
.clm-stream,.clm-steam,.clm-done .clm-steam{animation:none}
.clm-indeterminate .clm-coffee{animation:none;transform:scaleY(.5)}
.clm-indeterminate .clm-bar-fill{animation:none;width:50%}
.clm-done .clm-steam{opacity:.7}
}
`;

// {{ID}} est remplacé par un identifiant unique (plusieurs loaders possibles sur une page)
const SVG = `
<svg class="clm-svg" viewBox="0 0 200 220" aria-hidden="true" focusable="false">
  <defs>
    <clipPath id="clm-clip-{{ID}}"><path d="M70 142H130L121 185H79Z"/></clipPath>
    <linearGradient id="clm-shine-{{ID}}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#fff" stop-opacity=".32"/>
      <stop offset=".5" stop-color="#fff" stop-opacity="0"/>
      <stop offset="1" stop-color="#000" stop-opacity=".34"/>
    </linearGradient>
    <linearGradient id="clm-cyl-{{ID}}" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#000" stop-opacity=".38"/>
      <stop offset=".3" stop-color="#fff" stop-opacity=".14"/>
      <stop offset=".7" stop-color="#000" stop-opacity="0"/>
      <stop offset="1" stop-color="#000" stop-opacity=".38"/>
    </linearGradient>
  </defs>

  <ellipse cx="100" cy="204" rx="66" ry="7" fill="#000" opacity=".2"/>

  <rect class="clm-machine" x="30" y="14" width="140" height="96" rx="14"/>
  <rect x="30" y="14" width="140" height="96" rx="14" fill="url(#clm-shine-{{ID}})"/>
  <rect x="38" y="16" width="124" height="2.5" rx="1.25" fill="#fff" opacity=".25"/>
  <rect class="clm-accent" x="44" y="28" width="112" height="6" rx="3"/>
  <text class="clm-brand" x="100" y="56" text-anchor="middle"></text>
  <text class="clm-sub" x="100" y="71" text-anchor="middle"></text>
  <circle class="clm-accent" cx="58" cy="82" r="8"/>
  <circle cx="55.5" cy="79.5" r="2.5" fill="#fff" opacity=".55"/>
  <circle class="clm-accent" cx="142" cy="82" r="8"/>
  <circle cx="139.5" cy="79.5" r="2.5" fill="#fff" opacity=".55"/>

  <rect class="clm-machine" x="84" y="108" width="32" height="14" rx="4"/>
  <rect x="84" y="108" width="32" height="14" rx="4" fill="url(#clm-shine-{{ID}})"/>
  <line class="clm-stream" x1="100" y1="122" x2="100" y2="184"/>

  <path class="clm-glass-fill" d="M70 142H130L121 185H79Z"/>
  <g clip-path="url(#clm-clip-{{ID}})">
    <rect class="clm-coffee" x="60" y="142" width="80" height="43"/>
    <rect class="clm-foam" x="60" y="142" width="80" height="12"/>
    <rect x="60" y="142" width="80" height="43" fill="url(#clm-cyl-{{ID}})"/>
    <path d="M77 147L81 180" stroke="#fff" stroke-opacity=".5" stroke-width="3" stroke-linecap="round" fill="none"/>
  </g>
  <path class="clm-glass-line" d="M70 142H130L121 185H79Z"/>

  <rect class="clm-machine" x="40" y="185" width="120" height="12" rx="6"/>
  <rect x="40" y="185" width="120" height="12" rx="6" fill="url(#clm-shine-{{ID}})"/>

  <path class="clm-steam" d="M88 132c-5-6 5-10 0-16"/>
  <path class="clm-steam" d="M100 132c-5-6 5-10 0-16" style="animation-delay:.3s"/>
  <path class="clm-steam" d="M112 132c-5-6 5-10 0-16" style="animation-delay:.6s"/>
</svg>`;

let uid = 0;

function ensureStyles() {
  if (typeof document === "undefined" || document.getElementById("clm-styles")) return;
  const style = document.createElement("style");
  style.id = "clm-styles";
  style.textContent = CSS;
  document.head.appendChild(style);
}

export class CoffeeLoader {
  constructor(options = {}) {
    this.options = {
      ...DEFAULTS,
      ...options,
      colors: { ...DEFAULTS.colors, ...(options.colors || {}) },
    };
    this._el = null;
    this._level = 0;
    this._timer = null;
    this._msgIndex = 0;
    this._prevFocus = null;
    this._stopping = null;
  }

  get isOpen() {
    return !!this._el;
  }

  /** Ouvre la modale en mode indéterminé (durée inconnue). */
  start() {
    if (this._el || typeof document === "undefined") return this;
    ensureStyles();
    const o = this.options;
    const drink = DRINKS[o.drink] || DRINKS.espresso;
    const id = ++uid;

    const overlay = document.createElement("div");
    overlay.className = "clm-overlay clm-indeterminate";
    overlay.style.setProperty("--clm-z", o.zIndex);
    overlay.style.setProperty("--clm-machine", o.colors.machine);
    overlay.style.setProperty("--clm-accent", o.colors.accent);
    overlay.style.setProperty("--clm-progress", o.colors.progress);
    overlay.style.setProperty("--clm-glass", o.colors.glass);
    overlay.style.setProperty("--clm-bg", o.colors.background);
    overlay.style.setProperty("--clm-text", o.colors.text);
    overlay.style.setProperty("--clm-coffee", drink.coffee);
    if (drink.foam) overlay.style.setProperty("--clm-foam", drink.foam);

    overlay.innerHTML = `
      <div class="clm-dialog" role="dialog" aria-modal="true" aria-labelledby="clm-title-${id}" tabindex="-1">
        <h2 class="clm-title" id="clm-title-${id}"></h2>
        ${SVG.replace(/\{\{ID\}\}/g, id)}
        <p class="clm-status" role="status" aria-live="polite"></p>
        <div class="clm-bar" role="progressbar" aria-labelledby="clm-title-${id}" aria-valuemin="0" aria-valuemax="100">
          <div class="clm-bar-fill"></div>
        </div>
        <div class="clm-loading" aria-hidden="true"></div>
      </div>`;

    overlay.querySelector(".clm-title").textContent = o.title;
    overlay.querySelector(".clm-brand").textContent = String(o.brand ?? "");
    overlay.querySelector(".clm-sub").textContent = String(o.brandSub ?? drink.label).toUpperCase();
    overlay.querySelector(".clm-bar").removeAttribute("aria-valuenow");
    overlay.querySelector(".clm-loading").textContent = o.loadingLabel ?? "";

    if (o.dismissible) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "clm-close";
      btn.textContent = o.closeLabel;
      btn.addEventListener("click", () => this.stop({ immediate: true }));
      overlay.querySelector(".clm-dialog").appendChild(btn);
      this._onKey = (e) => e.key === "Escape" && this.stop({ immediate: true });
    } else {
      this._onKey = null;
    }

    // Focus piégé dans la modale (aucun élément focusable hors bouton Fermer)
    this._onTab = (e) => {
      if (e.key !== "Tab") return;
      const btn = overlay.querySelector(".clm-close");
      e.preventDefault();
      (btn || overlay.querySelector(".clm-dialog")).focus();
    };
    document.addEventListener("keydown", this._onTab);
    if (this._onKey) document.addEventListener("keydown", this._onKey);

    // Inclinaison 3D qui suit le pointeur (souris ou doigt), sauf si animations réduites
    const reduce =
      typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (o.tilt && !reduce) {
      overlay.addEventListener("pointermove", (e) => {
        const r = overlay.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        overlay.style.setProperty("--clm-ry", `${(x * 22).toFixed(1)}deg`);
        overlay.style.setProperty("--clm-rx", `${(-y * 16).toFixed(1)}deg`);
      });
      overlay.addEventListener("pointerleave", () => {
        overlay.style.setProperty("--clm-ry", "0deg");
        overlay.style.setProperty("--clm-rx", "0deg");
      });
    }

    this._prevFocus = document.activeElement;
    document.body.appendChild(overlay);
    this._el = overlay;
    this._stopping = null;
    this._level = 0;
    this._msgIndex = 0;
    this._showMessage(o.messages[0] || "");
    this._timer = setInterval(() => this._nextMessage(), o.messageInterval);
    overlay.querySelector(".clm-dialog").focus();
    requestAnimationFrame(() => overlay.classList.add("clm-open"));
    return this;
  }

  /** Progression réelle de 0 à 100. Ouvre la modale si besoin. */
  setProgress(value) {
    if (!this._el) this.start();
    const v = Math.max(0, Math.min(100, Number(value) || 0));
    const el = this._el;
    el.classList.remove("clm-indeterminate");
    this._level = v / 100;
    el.style.setProperty("--clm-level", this._level);
    el.style.setProperty("--clm-foam-level", v >= 100 ? 1 : 0);
    const bar = el.querySelector(".clm-bar");
    bar.setAttribute("aria-valuenow", Math.round(v));
    bar.setAttribute("aria-valuetext", `${Math.round(v)} %`);
    el.querySelector(".clm-bar-fill").style.width = `${v}%`;
    this._showLoading(v);
    if (v >= 100 && this.options.autoStop) this.stop();
    return this;
  }

  /** Change le message affiché (désactive la rotation automatique). */
  setMessage(text) {
    clearInterval(this._timer);
    this._showMessage(text);
    return this;
  }

  /** Remplit le verre, affiche « prêt » puis ferme. Retourne une Promise. */
  stop({ immediate = false } = {}) {
    if (!this._el) return Promise.resolve();
    if (this._stopping) return this._stopping;
    const el = this._el;
    const o = this.options;
    clearInterval(this._timer);

    el.classList.remove("clm-indeterminate");
    el.classList.add("clm-done");
    el.style.setProperty("--clm-level", 1);
    el.style.setProperty("--clm-foam-level", 1);
    el.querySelector(".clm-bar-fill").style.width = "100%";
    const bar = el.querySelector(".clm-bar");
    bar.setAttribute("aria-valuenow", 100);
    bar.setAttribute("aria-valuetext", "100 %");
    this._showLoading(100);
    this._showMessage(o.readyMessage);

    this._stopping = new Promise((resolve) => {
      setTimeout(() => {
        el.classList.remove("clm-open");
        setTimeout(() => {
          this._cleanup();
          if (typeof o.onDone === "function") o.onDone();
          resolve();
        }, immediate ? 0 : 260);
      }, immediate ? 0 : o.doneDelay);
    });
    return this._stopping;
  }

  /** Supprime tout immédiatement (à utiliser au démontage d'un composant). */
  destroy() {
    clearInterval(this._timer);
    this._cleanup();
  }

  _cleanup() {
    if (this._onTab) document.removeEventListener("keydown", this._onTab);
    if (this._onKey) document.removeEventListener("keydown", this._onKey);
    if (this._el) this._el.remove();
    this._el = null;
    this._stopping = null;
    if (this._prevFocus && this._prevFocus.focus) this._prevFocus.focus();
    this._prevFocus = null;
  }

  _showLoading(value) {
    if (!this._el) return;
    const o = this.options;
    const label = o.loadingLabel ?? "";
    const pct = o.showPercent ? `${Math.round(value)} %` : "";
    const el = this._el.querySelector(".clm-loading");
    el.textContent = "";
    if (!label && !pct) return;
    const a = document.createElement("span");
    a.textContent = label;
    const b = document.createElement("span");
    b.textContent = pct;
    el.append(a, b);
  }

  _showMessage(text) {
    if (this._el) this._el.querySelector(".clm-status").textContent = text;
  }

  _nextMessage() {
    const list = this.options.messages;
    if (!list.length) return;
    this._msgIndex = (this._msgIndex + 1) % list.length;
    this._showMessage(list[this._msgIndex]);
  }
}

CoffeeLoader.drinks = Object.keys(DRINKS);

export default CoffeeLoader;
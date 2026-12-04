// The coffee machine, as an SVG string (decorative: the dialog's progress bar and status carry the information).
// Coordinates are in a 220×260 box; colours come from CSS variables set on the overlay.

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

const GLASS = "M84 194H136L130 240H90Z";

/**
 * @param {number} id      unique id (clip-path ids must be unique in the page)
 * @param {"litha"|string|false} brand  Litha wordmark, a custom text, or nothing
 * @param {number} fill    how full the glass ends up for this drink (0–1)
 */
export function machineSVG(id, brand, fill) {
  const foamY = (240 - 46 * fill - 5).toFixed(1);
  const mark =
    brand === "litha"
      ? `<text class="clm-script" x="110" y="88" text-anchor="middle">Litha</text>
         <rect class="clm-box" x="82" y="94" width="56" height="13" rx="1.5"/>
         <text class="clm-small" x="110" y="104" text-anchor="middle">ESPRESSO</text>`
      : brand
        ? `<text class="clm-brand-text" x="110" y="96" text-anchor="middle">${esc(String(brand).slice(0, 16).toUpperCase())}</text>`
        : "";
  return `
<svg class="clm-svg" viewBox="0 0 220 260" aria-hidden="true" focusable="false">
  <defs><clipPath id="clm-clip-${id}"><path d="${GLASS}"/></clipPath></defs>
  <g class="clm-falling">
    <ellipse class="clm-bean" cx="110" cy="38" rx="4" ry="2.6"/>
    <ellipse class="clm-bean" cx="110" cy="38" rx="4" ry="2.6"/>
    <ellipse class="clm-bean" cx="110" cy="38" rx="4" ry="2.6"/>
  </g>
  <path class="clm-hopper" d="M88 6H132L126 38H94Z"/>
  <g class="clm-beans">
    <ellipse class="clm-bean" cx="103" cy="31" rx="4" ry="2.6" transform="rotate(-20 103 31)"/>
    <ellipse class="clm-bean" cx="113" cy="27" rx="4" ry="2.6" transform="rotate(25 113 27)"/>
    <ellipse class="clm-bean" cx="119" cy="33" rx="4" ry="2.6" transform="rotate(-35 119 33)"/>
    <ellipse class="clm-bean" cx="108" cy="21" rx="4" ry="2.6" transform="rotate(10 108 21)"/>
  </g>
  <rect class="clm-ink" x="100" y="36" width="20" height="8" rx="2"/>
  <rect class="clm-machine" x="36" y="42" width="148" height="118" rx="18"/>
  <rect class="clm-accent" x="50" y="56" width="120" height="4" rx="2"/>
  ${mark}
  <circle class="clm-accent" cx="60" cy="136" r="7"/>
  <circle class="clm-cream" cx="80" cy="136" r="7"/>
  <rect class="clm-ink" x="134" y="126" width="38" height="20" rx="4"/>
  <text class="clm-display" x="153" y="140" text-anchor="middle"></text>
  <rect class="clm-machine" x="36" y="150" width="24" height="100" rx="6"/>
  <rect class="clm-ink" x="94" y="160" width="32" height="10" rx="2"/>
  <rect class="clm-ink" x="126" y="162" width="36" height="6" rx="3"/>
  <line class="clm-stream" x1="110" y1="170" x2="110" y2="236"/>
  <path class="clm-glass-fill" d="${GLASS}"/>
  <g clip-path="url(#clm-clip-${id})">
    <rect class="clm-coffee" x="80" y="194" width="60" height="46"/>
    <rect class="clm-foam" x="80" y="${foamY}" width="60" height="12"/>
  </g>
  <line class="clm-shine" x1="91" y1="200" x2="94.5" y2="234"/>
  <path class="clm-glass-line" d="${GLASS}"/>
  <rect class="clm-machine" x="48" y="240" width="132" height="12" rx="6"/>
  <rect class="clm-accent" x="70" y="243" width="96" height="2" rx="1" opacity=".7"/>
  <path class="clm-steam" d="M98 190c-5-6 5-10 0-16"/>
  <path class="clm-steam" d="M110 190c-5-6 5-10 0-16"/>
  <path class="clm-steam" d="M122 190c-5-6 5-10 0-16"/>
</svg>`;
}

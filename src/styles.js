// Styles, injected once per page. Every class is prefixed "clm-" so nothing leaks into the host app.
export const CSS = `
.clm-overlay{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(0,10,10,.58);z-index:var(--clm-z,9999);opacity:0;transition:opacity .25s ease}
.clm-overlay.clm-open{opacity:1}
.clm-dialog{position:relative;box-sizing:border-box;width:min(360px,100%);max-height:calc(100vh - 32px);overflow:auto;padding:22px 24px 20px;border-radius:22px;background:var(--clm-bg);color:var(--clm-text);text-align:center;font:400 1rem/1.45 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;box-shadow:0 24px 70px rgba(0,0,0,.4);outline:none;transform:translateY(8px) scale(.97);transition:transform .3s cubic-bezier(.2,.8,.3,1)}
.clm-open .clm-dialog{transform:none}
.clm-dialog:focus-visible{outline:3px solid var(--clm-machine);outline-offset:3px}
.clm-title{margin:0 0 6px;font:700 1.25rem/1.25 Georgia,"Times New Roman",serif;color:var(--clm-text)}
.clm-svg{display:block;width:min(210px,64%);height:auto;margin:0 auto;overflow:visible;transform:perspective(600px) rotateX(var(--clm-rx,0deg)) rotateY(var(--clm-ry,0deg));transition:transform .15s ease-out}
.clm-floor{fill:#000;opacity:.18}
.clm-machine{fill:var(--clm-machine)}
.clm-accent{fill:var(--clm-accent)}
.clm-ink{fill:var(--clm-ink)}
.clm-cream{fill:var(--clm-bg)}
.clm-hopper{fill:var(--clm-glass);fill-opacity:.75;stroke:var(--clm-ink);stroke-width:2.5;stroke-linejoin:round}
.clm-bean{fill:#4a2814}
.clm-falling .clm-bean{opacity:0}
.clm-brewing .clm-falling .clm-bean{animation:clm-drop 1.2s ease-in infinite}
.clm-brewing .clm-falling .clm-bean:nth-child(2){animation-delay:.4s}
.clm-brewing .clm-falling .clm-bean:nth-child(3){animation-delay:.8s}
.clm-script{fill:var(--clm-bg);font:italic 700 26px Georgia,"Times New Roman",serif}
.clm-box{fill:none;stroke:var(--clm-bg);stroke-width:1.4}
.clm-small{fill:var(--clm-bg);font:700 8px system-ui,sans-serif;letter-spacing:1.6px}
.clm-brand-text{fill:var(--clm-bg);font:700 15px system-ui,sans-serif;letter-spacing:1.5px}
.clm-display{fill:var(--clm-accent);font:700 10px ui-monospace,Menlo,Consolas,monospace}
.clm-glass-fill{fill:var(--clm-glass);fill-opacity:.9}
.clm-glass-line{fill:none;stroke:var(--clm-ink);stroke-width:2.5;stroke-linejoin:round}
.clm-shine{stroke:#fff;stroke-width:2.5;stroke-linecap:round;opacity:.65}
.clm-stream{stroke:var(--clm-coffee);stroke-width:4;stroke-linecap:round;stroke-dasharray:7 5;animation:clm-flow .5s linear infinite}
.clm-coffee,.clm-foam{transform-box:fill-box;transform-origin:50% 100%}
.clm-coffee{fill:var(--clm-coffee);transform:scaleY(calc(var(--clm-level,0) * var(--clm-fill,1)));transition:transform .45s ease}
.clm-foam{fill:var(--clm-foam,transparent);transform:scaleY(0);transition:transform .45s ease .2s}
.clm-done .clm-foam{transform:scaleY(1)}
.clm-indeterminate .clm-coffee{animation:clm-fill 3.4s ease-in-out infinite;transition:none}
.clm-steam{fill:none;stroke:var(--clm-ink);stroke-width:2.5;stroke-linecap:round;opacity:0}
.clm-done .clm-steam{animation:clm-rise 1.6s ease-in-out infinite}
.clm-done .clm-steam:nth-of-type(2){animation-delay:.3s}
.clm-done .clm-steam:nth-of-type(3){animation-delay:.6s}
.clm-done .clm-stream{display:none}
.clm-status{min-height:2.9em;margin:10px 0 10px;font-size:.95rem;color:var(--clm-text)}
.clm-bar{height:8px;border-radius:99px;overflow:hidden;background:rgba(127,127,127,.22);background:color-mix(in srgb,var(--clm-machine) 16%,transparent)}
.clm-bar-fill{height:100%;width:0;border-radius:99px;background:var(--clm-progress,var(--clm-machine));transition:width .4s ease}
.clm-indeterminate .clm-bar-fill{width:40%;animation:clm-slide 1.4s ease-in-out infinite}
.clm-loading{display:flex;justify-content:space-between;gap:8px;margin-top:6px;font-size:.8rem;font-weight:600;color:var(--clm-text);opacity:.8;font-variant-numeric:tabular-nums}
.clm-loading[hidden]{display:none}
.clm-actions{display:flex;justify-content:center;gap:8px;margin-top:14px}
.clm-actions:empty{display:none}
.clm-btn{min-height:40px;padding:8px 16px;border:2px solid var(--clm-machine);border-radius:12px;background:transparent;color:var(--clm-text);font:600 .95rem/1 system-ui,sans-serif;cursor:pointer}
.clm-btn:hover{background:color-mix(in srgb,var(--clm-machine) 10%,transparent)}
.clm-btn:focus-visible{outline:3px solid var(--clm-accent);outline-offset:2px}
.clm-btn[aria-pressed="true"]{background:var(--clm-machine);color:var(--clm-bg)}
@keyframes clm-fill{0%{transform:scaleY(0)}85%,100%{transform:scaleY(var(--clm-fill,1))}}
@keyframes clm-flow{to{stroke-dashoffset:-12}}
@keyframes clm-slide{0%{margin-left:-40%}100%{margin-left:100%}}
@keyframes clm-rise{0%{opacity:0;transform:translateY(6px)}50%{opacity:.7}100%{opacity:0;transform:translateY(-8px)}}
@keyframes clm-drop{0%{opacity:0;transform:translateY(-4px)}30%{opacity:1}100%{opacity:1;transform:translateY(14px)}}
@media (prefers-reduced-motion:reduce){
.clm-overlay,.clm-dialog,.clm-coffee,.clm-foam,.clm-bar-fill{transition:none}
.clm-dialog{transform:none}
.clm-svg{transform:none;transition:none}
.clm-stream,.clm-steam,.clm-done .clm-steam,.clm-brewing .clm-falling .clm-bean{animation:none}
.clm-indeterminate .clm-coffee{animation:none;transform:scaleY(calc(.5 * var(--clm-fill,1)))}
.clm-indeterminate .clm-bar-fill{animation:none;width:50%}
.clm-done .clm-steam{opacity:.6}
}
`;

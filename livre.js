/* RJC MentorHub : lecteur « livre » de tous les documents (PDF, PowerPoint, Word, texte, image).
   Une page, deux pages ou défilement ; on feuillette en cliquant, en tirant la page, au doigt ou au clavier.
   Les pages viennent de livre-doc.js, les commentaires de livre-com.js. */
window.rjLivre = (() => {
const CSS = `
#lv{position:fixed;inset:0;z-index:110;display:flex;flex-direction:column;background:var(--paper);color:var(--ink);overscroll-behavior:contain}
#lv.prot{user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}#lv.prot :is(input,textarea){user-select:text;-webkit-user-select:text}
.lv-bar{display:flex;align-items:center;gap:8px 14px;padding:8px max(2vw,10px);background:var(--card);border-bottom:1px solid var(--line)}
.lv-bar b{flex:1 1 0;min-width:0;font-size:16px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.lv-grp{display:flex;align-items:center;gap:4px;flex:none}
.lv-b{display:inline-flex;align-items:center;justify-content:center;min-width:38px;min-height:38px;padding:4px 11px;border:0;border-radius:9px;background:transparent;color:inherit;font:600 14px Outfit,sans-serif;cursor:pointer;text-decoration:none;white-space:nowrap}
.lv-b:hover{background:var(--paper)}.lv-b[disabled]{opacity:.35;cursor:default}
.lv-b svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.lv-seg{background:var(--paper);border-radius:11px;padding:3px}.lv-seg .lv-b{min-height:34px;gap:6px}.lv-seg .lv-b[aria-pressed=true]{background:var(--ink);color:var(--card)}
#lv :focus-visible{outline:3px solid var(--acc);outline-offset:-1px}#lv .lv-stage:focus-visible{outline:0}
.lv-corps{flex:1;min-height:0;display:flex}.lv-mid{position:relative;flex:1;min-width:0;min-height:0}
.lv-stage{position:absolute;inset:0;overflow:hidden;display:flex}
.lv-stage.big{overflow:auto}
.lv-pad{margin:auto;padding:18px 64px;flex:none}
.lv-book{position:relative;perspective:3600px;transition:transform .6s cubic-bezier(.4,.1,.3,1);touch-action:pan-y pinch-zoom;cursor:pointer}
.big .lv-book{touch-action:auto}
.lv-slot,.lv-leaf{position:absolute;top:0;height:100%;background:#fff}
.lv-slot{box-shadow:0 14px 34px rgba(13,27,66,.24),0 2px 6px rgba(13,27,66,.14)}
.lv-slot.vide{visibility:hidden}
.lv-leaf{transform-style:preserve-3d;transform-origin:0 50%;z-index:3;background:none;will-change:transform}
.lv-f{position:absolute;inset:0;background:#fff;backface-visibility:hidden;-webkit-backface-visibility:hidden;overflow:hidden}
.lv-f.dos{transform:rotateY(180deg)}
.lv-s{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:#fff;color:#5b6684;font-size:14px;text-align:center}
.lv-i{position:relative;overflow:hidden}.lv-i>div:first-child{position:absolute;left:0;top:0;transform-origin:0 0}
.lv-s img,.lv-s canvas{position:absolute;inset:0;width:100%;height:100%;max-width:none;max-height:none;margin:0;border-radius:0;-webkit-user-drag:none}
.lv-g::after,.lv-d::after{content:"";position:absolute;inset:0;pointer-events:none;z-index:1}
.lv-d::after{background:linear-gradient(90deg,rgba(13,27,66,.26),rgba(13,27,66,.07) 4%,transparent 11%)}
.lv-g::after{background:linear-gradient(270deg,rgba(13,27,66,.26),rgba(13,27,66,.07) 4%,transparent 11%)}
.lv-o{position:absolute;inset:0;background:#0d1b42;opacity:0;pointer-events:none;z-index:2}
.lv-tr{position:absolute;top:3px;bottom:-3px;background:repeating-linear-gradient(90deg,#fff 0 1px,#c5cad6 1px 2px);box-shadow:0 14px 30px rgba(13,27,66,.2)}
.lv-ar{position:absolute;top:50%;z-index:5;width:46px;height:72px;margin-top:-36px;padding:0;border:1px solid var(--line);border-radius:12px;background:var(--card);color:var(--ink);display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 4px 14px rgba(13,27,66,.14)}
.lv-ar svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}
.lv-ar[disabled]{opacity:.3;cursor:default}.lv-ar.p{left:9px}.lv-ar.n{right:9px}
.lv-foot{display:flex;align-items:center;gap:14px;padding:6px max(2vw,12px);background:var(--card);border-top:1px solid var(--line)}
.lv-foot input[type=range]{flex:1;min-width:0;min-height:30px;height:30px;margin:0;padding:0;border:0;background:none;accent-color:var(--acc);cursor:pointer}
.lv-foot label{display:flex;align-items:center;gap:7px;margin:0;font:600 14px Outfit,sans-serif;white-space:nowrap}
.lv-foot input[type=text]{width:84px;min-height:34px;height:34px;padding:2px 6px;text-align:center;font:600 15px Outfit,sans-serif}
.lv-msg{font-size:14px;color:var(--mute)}.lv-msg:empty{display:none}
.lv-col{width:100%;height:100%;overflow:auto;position:relative;padding:18px 0}
.lv-col .lv-h{position:relative;margin:0 auto 18px;background:#fff;box-shadow:0 6px 20px rgba(13,27,66,.18)}
.scroll .lv-ar{display:none}
@media(max-width:760px){.lv-bar{flex-wrap:wrap;padding:6px 8px}.lv-bar b{flex:1 1 60%;font-size:15px}.lv-bar .lv-x{order:1}.lv-bar .lv-seg,.lv-bar .lv-z,.lv-bar .lv-act{order:2}.lv-seg .lv-b{padding:4px 8px}.lv-seg svg,.lv-fs,#lvZ{display:none}.lv-pad{padding:12px 12px}.lv-ar{display:none}.lv-foot{padding:6px 10px;gap:10px}.lv-msg{display:none}}
@media(prefers-reduced-motion:reduce){.lv-book{transition:none}}`;
const I = { p: '<path d="M15 5l-7 7 7 7"/>', n: '<path d="M9 5l7 7-7 7"/>', un: '<rect x="6" y="4" width="12" height="16" rx="1"/>', deux: '<path d="M12 6v14M12 6C9 4 6 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1z"/>', dfl: '<path d="M7 3h10v7H7zM7 14h10v7H7z"/>', fs: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>' };
const svg = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>`;
const mem = { get: k => { try { return localStorage.getItem(k) } catch { return null } }, set: (k, v) => { try { localStorage.setItem(k, v) } catch {} } };
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), calme = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
let R = null; // document ouvert

function open(o) { // {id, titre, n, ratio (hauteur/largeur), get(page, largeur en pixels) → image ou canvas, prot, dl, url, fin}
  if (R) shut();
  if (!document.getElementById('lvCss')) { const s = document.createElement('style'); s.id = 'lvCss'; s.textContent = CSS; document.head.append(s) }
  const el = document.createElement('div'); el.id = 'lv'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'lvT'); if (o.prot) el.className = 'prot';
  el.innerHTML = `<div class="lv-bar"><b id="lvT"></b>
<span class="lv-grp lv-seg" role="group" aria-label="Affichage"><button type="button" class="lv-b" data-lvm="un">${svg('un')}1 page</button><button type="button" class="lv-b" data-lvm="deux">${svg('deux')}2 pages</button><button type="button" class="lv-b" data-lvm="dfl">${svg('dfl')}Défiler</button></span>
<span class="lv-grp lv-z"><button type="button" class="lv-b" data-lvz="-1" aria-label="Réduire">−</button><span id="lvZ" class="small" aria-live="polite" style="min-width:46px;text-align:center"></span><button type="button" class="lv-b" data-lvz="1" aria-label="Agrandir">+</button></span>
<span class="lv-grp lv-act"><button type="button" class="lv-b lv-cb hide" aria-expanded="false"></button><button type="button" class="lv-b lv-fs" aria-label="Plein écran" title="Plein écran">${svg('fs')}</button><button type="button" class="lv-b lv-dl hide">Télécharger</button><a class="lv-b lv-url hide" target="_blank" rel="noopener">Ouvrir dans un onglet</a></span>
<button type="button" class="lv-b lv-x" aria-label="Fermer" title="Fermer">${svg('x')}</button></div>
<div class="lv-corps"><div class="lv-mid"><button type="button" class="lv-ar p" aria-label="Page précédente">${svg('p')}</button><div class="lv-stage" tabindex="0" role="region" aria-label="Pages du document"></div><button type="button" class="lv-ar n" aria-label="Page suivante">${svg('n')}</button></div></div>
<div class="lv-foot"><label>Page <input type="text" inputmode="numeric" autocomplete="off" aria-label="Aller à la page"> <span></span></label><input type="range" min="1" step="1" aria-label="Parcourir le document"><span class="lv-msg" role="status"></span></div>`;
  const q = s => el.querySelector(s);
  R = { ...o, el, q, S: q('.lv-stage'), sh: new Map(), p: 1, z: 1, s: 0, avant: document.activeElement };
  q('#lvT').textContent = o.titre || 'Document'; q('.lv-foot label span').textContent = '/ ' + o.n; q('[type=range]').max = o.n;
  if (o.url) { q('.lv-url').href = o.url; q('.lv-url').classList.remove('hide') }
  if (o.dl) { q('.lv-dl').classList.remove('hide'); q('.lv-dl').onclick = () => o.dl(say) }
  if (!el.requestFullscreen) q('.lv-fs').classList.add('hide');
  q('.lv-fs').onclick = () => document.fullscreenElement ? document.exitFullscreen() : el.requestFullscreen().catch(() => {});
  q('.lv-x').onclick = () => close(); q('.lv-ar.p').onclick = () => step(-1); q('.lv-ar.n').onclick = () => step(1);
  el.addEventListener('click', e => { const m = e.target.closest('[data-lvm]'), z = e.target.closest('[data-lvz]'); if (m) { mem.set(kMode(), m.dataset.lvm); setMode(m.dataset.lvm) } else if (z) zoom(R.z + .25 * z.dataset.lvz) });
  const rg = q('[type=range]'), tx = q('.lv-foot [type=text]');
  rg.oninput = () => { tx.value = rg.value }; rg.onchange = () => go(+rg.value);
  tx.onfocus = () => tx.select(); tx.onchange = () => { const v = parseInt(tx.value, 10); if (v) go(clamp(v, 1, R.n)); else etat() };
  tx.onkeydown = e => { if (e.key === 'Enter') { tx.blur(); R.S.focus() } };
  if (o.prot) el.addEventListener('contextmenu', e => { if (!e.target.closest('textarea,input')) e.preventDefault() });
  el.addEventListener('dragstart', e => e.preventDefault());
  gestes(R.S);
  for (const x of document.body.children) if (!x.inert) { x.inert = true; (R.inertes ??= []).push(x) }
  document.body.append(el); document.body.style.overflow = 'hidden';
  R.ro = new ResizeObserver(() => { if (R && (R.S.clientWidth !== R.sw || R.S.clientHeight !== R.shh)) layout() });
  const vu = clamp(+mem.get('rjLvP:' + o.id) || 1, 1, o.n); R.p = vu;
  if (o.com && window.rjCom) R.com = rjCom.monte(pont(R), o.com);
  setMode(mem.get(kMode()) || (large() && o.ratio >= 1 ? 'deux' : 'un')); R.ro.observe(R.S);
  if (vu > 1) { say('Reprise à la page ' + vu); setTimeout(() => say(''), 5000) }
  history.pushState({ rjl: 1 }, '', location.href); try { RJB.moved = true } catch {}
  R.S.focus();
}
// ce que les commentaires voient du lecteur
const pont = r => ({ el: r.el, S: r.S, corps: r.q('.lv-corps'), bouton: r.q('.lv-cb'), src: r.src, n: r.n, prot: r.prot, aller: go, page: () => r.p, feuilles: () => [...r.sh.values()].filter(s => s.i).map(s => [s.p, s.i]) });
const say = t => { if (R) R.q('.lv-msg').textContent = t };
const large = () => innerWidth >= 900 && innerWidth > innerHeight;
const kMode = () => 'rjLvM:' + (large() ? 'l' : 'e') + (R.ratio < 1 ? 'p' : ''); // présentations : réglage à part
function shut() { const r = R; if (!r) return; stopAnim(); R = null; r.ro.disconnect(); r.io?.disconnect(); clearTimeout(r.t); r.sh.forEach(vider); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); r.el.remove(); for (const x of r.inertes || []) x.inert = false; document.body.style.overflow = ''; r.com?.fin(); r.src?.fin?.(); r.avant?.focus?.() }
function close(retour) { if (!R) return; if (!retour && history.state?.rjl) history.back(); else shut() } // « Retour » du navigateur ferme aussi le livre

/* ---- pages ---- */
function vider(s) { const c = s.el.querySelector('canvas'); if (c) c.width = c.height = 0; s.mort = true }
function cadre(n) { // la page garde ses proportions dans la feuille ; les repères des commentaires se placent dans ce cadre
  const i = document.createElement('div'), h = n._h || n.naturalHeight || n.height, w = n._w || n.naturalWidth || n.width, k = h / w, f = k > R.ratio * 1.002 ? R.ratio / k : 1; i.className = 'lv-i'; i.style.cssText = `width:${f * 100}%;aspect-ratio:${w}/${h}`;
  if (n._w) n.style.transform = `scale(calc(var(--lvw)*${f / w}))`; i.append(n); return i }
function feuille(p) { let s = R.sh.get(p); if (!s) { const el = document.createElement('div'); el.className = 'lv-s'; el.textContent = 'Page ' + p; R.sh.set(p, s = { el, p, w: 0 }) } return s }
const ok = p => p >= 1 && p <= R.n;
async function charge(p) { // à la largeur affichée ; redessine si on a agrandi depuis
  if (!R || !ok(p)) return; const r = R, s = feuille(p), w = Math.min(2400, Math.ceil(r.pw * Math.min(3, devicePixelRatio || 1)));
  if (s.busy || s.w >= w * .85) return; s.busy = true;
  try { const n = await r.get(p, w); if (R !== r || s.mort) return; if (n.tagName === 'IMG') { n.alt = (r.titre || 'Document') + ', page ' + p; n.draggable = false; s.w = Infinity } else { n.setAttribute('role', 'img'); n.setAttribute('aria-label', 'Page ' + p); s.w = w } s.i = cadre(n); s.i._p = p; s.el.replaceChildren(s.i); r.com?.page(p, s.i) }
  catch (e) { console.warn('Lecteur', e); if (!s.w) s.el.textContent = 'Page ' + p + ' indisponible pour le moment.' } finally { s.busy = false }
}
const visibles = () => R.mode === 'deux' ? [2 * R.s, 2 * R.s + 1] : [R.p];
function pose() { // l'attente évite de charger les pages survolées quand on feuillette vite
  const r = R; clearTimeout(r.t); r.t = setTimeout(async () => { if (R !== r || r.mode === 'dfl') return; const v = visibles(); await Promise.all(v.map(charge)); if (R !== r) return;
    const a = v[0], z = v[v.length - 1]; for (const p of [z + 1, z + 2, a - 1, a - 2]) charge(p);
    menage() }, 90) }
function menage() { for (const [p, s] of R.sh) if (Math.abs(p - R.p) > 8) { vider(s); s.el.remove(); R.sh.delete(p); R.src?.libere?.(p) } }

/* ---- disposition ---- */
function setMode(m) { stopAnim(); R.mode = ['un', 'deux', 'dfl'].includes(m) ? m : 'un'; R.z = 1; for (const b of R.el.querySelectorAll('[data-lvm]')) b.setAttribute('aria-pressed', b.dataset.lvm === R.mode); R.el.classList.toggle('scroll', R.mode === 'dfl'); layout() }
function layout(garde) {
  stopAnim(); const r = R, S = r.S, W = S.clientWidth, H = S.clientHeight, px = W > 760 ? 128 : 24, py = W > 760 ? 36 : 24, k = r.ratio;
  r.sw = W; r.shh = H;
  const fx = garde ? (S.scrollLeft + W / 2) / Math.max(1, S.scrollWidth) : .5, fy = garde ? (S.scrollTop + H / 2) / Math.max(1, S.scrollHeight) : 0;
  r.io?.disconnect();
  if (r.mode === 'dfl') return colonne(W);
  // deux pages : le livre entier tient à l'écran ; une page : assez large pour lire sans zoomer
  const tient = (H - py) / k; r.pw = Math.floor((r.mode === 'deux' ? Math.min((W - px) / 2, tient) : Math.min(W - px, Math.max(tient, k < 1 ? 0 : 780))) * r.z); r.ph = Math.round(r.pw * k); r.el.style.setProperty('--lvw', r.pw);
  const w = r.pw * (r.mode === 'deux' ? 2 : 1);
  S.innerHTML = '<div class="lv-pad"><div class="lv-book"><i class="lv-tr g"></i><i class="lv-tr d"></i><div class="lv-slot lv-g"></div><div class="lv-slot lv-d"></div></div></div>';
  const B = r.B = S.querySelector('.lv-book'); B.style.width = w + 'px'; B.style.height = r.ph + 'px';
  r.G = B.querySelector('.lv-slot.lv-g'); r.D = B.querySelector('.lv-slot.lv-d'); r.x0 = r.mode === 'deux' ? r.pw : 0;
  r.G.style.cssText = `left:0;width:${r.pw}px`; r.D.style.cssText = `left:${r.x0}px;width:${r.pw}px`; if (r.mode !== 'deux') r.G.classList.add('vide');
  S.classList.toggle('big', w + px > W + 1 || r.ph + py > H + 1);
  r.s = rang(r.p); B.style.transition = 'none'; montre(r.s); B.offsetWidth; B.style.transition = '';
  if (garde) { S.scrollLeft = fx * S.scrollWidth - W / 2; S.scrollTop = fy * S.scrollHeight - H / 2 } else { S.scrollTop = 0; S.scrollLeft = (S.scrollWidth - W) / 2 }
}
function colonne(W) {
  const r = R, S = r.S; S.classList.remove('big'); r.pw = Math.floor(Math.min(W - 24, 900) * r.z); r.ph = Math.round(r.pw * r.ratio); r.el.style.setProperty('--lvw', r.pw);
  S.innerHTML = '<div class="lv-col"></div>'; const C = r.C = S.firstChild, but = r.p;
  for (let p = 1; p <= r.n; p++) { const h = document.createElement('div'); h.className = 'lv-h'; h._p = p; h.style.cssText = `width:${r.pw}px;height:${r.ph}px`; C.append(h) }
  r.io = new IntersectionObserver(E => E.forEach(e => { const h = e.target; clearTimeout(h._t); if (e.isIntersecting) h._t = setTimeout(() => { if (R !== r || r.mode !== 'dfl' || !h.isConnected) return; h.replaceChildren(feuille(h._p).el); charge(h._p) }, 120) }), { root: C, rootMargin: '80% 0px' });
  const aller = p => { C.scrollTop = (p - 1) * (r.ph + 18) }; r.aller = aller; aller(but); C.scrollLeft = (C.scrollWidth - C.clientWidth) / 2;
  for (const h of C.children) r.io.observe(h);
  C.onscroll = () => { const p = clamp(Math.floor((C.scrollTop + C.clientHeight * .4) / (r.ph + 18)) + 1, 1, r.n); if (p !== r.p) { r.p = p; etat(); menage() } };
  etat();
}
const rang = p => R.mode === 'deux' ? p >> 1 : p - 1;
const maxi = () => R.mode === 'deux' ? R.n >> 1 : R.n - 1;
const cote = s => R.mode === 'deux' ? [2 * s, 2 * s + 1] : [0, s + 1]; // [page de gauche, page de droite]
function met(box, p) { if (ok(p)) box.replaceChildren(feuille(p).el); else box.replaceChildren(); return ok(p) }
function decale(s) { // couverture et dos : le livre fermé reste au centre
  const [g, d] = cote(s); R.B.style.transform = R.mode !== 'deux' ? '' : !ok(g) ? `translateX(${-R.pw / 2}px)` : !ok(d) ? `translateX(${R.pw / 2}px)` : '';
  R.q('.lv-ar.p').disabled = s <= 0; R.q('.lv-ar.n').disabled = s >= maxi() }
function montre(s) {
  const r = R, [g, d] = cote(s); r.s = s; r.G.classList.toggle('vide', !met(r.G, g)); r.D.classList.toggle('vide', !met(r.D, d));
  if (r.mode === 'deux') { const v = visibles(); if (!v.includes(r.p)) r.p = ok(v[0]) ? v[0] : v[1] } else r.p = d;
  const m = Math.min(12, 2 + r.n / 16), eg = ok(g) ? m * s / Math.max(1, maxi()) : 0, ed = ok(d) ? m * (1 - s / Math.max(1, maxi())) : 0;
  r.B.querySelector('.lv-tr.g').style.cssText = `right:100%;width:${eg}px`; r.B.querySelector('.lv-tr.d').style.cssText = `left:100%;width:${ed}px`;
  decale(s); etat(); pose() }
function etat() {
  const r = R, v = r.mode === 'deux' ? visibles().filter(ok) : [r.p], t = v.join('–');
  r.q('.lv-foot [type=text]').value = t; const g = r.q('[type=range]'); g.value = r.p; g.setAttribute('aria-valuetext', 'page ' + t + ' sur ' + r.n);
  r.q('#lvZ').textContent = Math.round(r.z * 100) + ' %'; r.q('[data-lvz="-1"]').disabled = r.z <= .5; r.q('[data-lvz="1"]').disabled = r.z >= 3; mem.set('rjLvP:' + r.id, r.p) }
function zoom(z) { z = clamp(z, .5, 3); if (z === R.z) return; R.z = z; layout(true) }

/* ---- feuilleter ---- */
let A = null; // feuille en mouvement : {leaf, a (angle 0 à 180), but (rang visé), sens, raf}
function leve(but) { // prépare la feuille qui tourne ; les pages du dessous sont déjà celles d'arrivée
  const r = R, sens = but > r.s ? 1 : -1, [g0, d0] = cote(r.s), [g1, d1] = cote(but), leaf = document.createElement('div');
  leaf.className = 'lv-leaf'; leaf.style.cssText = `left:${r.x0}px;width:${r.pw}px`; leaf.innerHTML = '<div class="lv-f lv-d"></div><div class="lv-f dos lv-g"></div>';
  const [F, D] = leaf.children;
  met(F, sens > 0 ? d0 : d1); met(D, sens > 0 ? g1 : g0);
  r.G.classList.toggle('vide', !met(r.G, sens > 0 ? g0 : g1)); r.D.classList.toggle('vide', !met(r.D, sens > 0 ? d1 : d0));
  for (const x of [F, D, r.G, r.D]) { const o = document.createElement('i'); o.className = 'lv-o'; x.append(o) }
  r.B.append(leaf); A = { leaf, but, sens, de: r.s, ombres: [F, D, r.G, r.D].map(x => x.lastChild) }; angle(sens > 0 ? 0 : 180); for (const p of [g1, d1]) charge(p) }
function angle(a) {
  A.a = a; const t = a * Math.PI / 180, s = Math.sin(t); A.leaf.style.transform = `rotateY(${-a}deg)`;
  A.ombres[0].style.opacity = .22 * s; A.ombres[1].style.opacity = .16 * s; A.ombres[2].style.opacity = a > 90 ? .2 * s : 0; A.ombres[3].style.opacity = a < 90 ? .2 * s : 0;
  if (R.mode === 'un') A.leaf.style.opacity = a > 100 ? Math.max(0, 1 - (a - 100) / 55) : 1 }
function finit(aboutit) { // termine ou repose la feuille
  const m = A, de = m.a, vers = (m.sens > 0) === aboutit ? 180 : 0, d = calme() ? 0 : Math.max(160, 680 * Math.abs(vers - de) / 180), t0 = performance.now(); m.vers = aboutit;
  decale(aboutit ? m.but : m.de);
  const pas = t => { if (A !== m) return; const k = d ? clamp((t - t0) / d, 0, 1) : 1, e = k < .5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2; angle(de + (vers - de) * e); if (k < 1) m.raf = requestAnimationFrame(pas); else stopAnim() };
  m.raf = requestAnimationFrame(pas) }
function stopAnim() { const m = A; if (!m) return; cancelAnimationFrame(m.raf); A = null; m.leaf.remove(); m.ombres.forEach(o => o.remove()); if (m.vers) R.p = 0; montre(m.vers ? m.but : m.de) }
function va(s) { stopAnim(); s = clamp(s, 0, maxi()); if (s === R.s) return; if (R.mode === 'un') R.S.scrollTop = 0; leve(s); finit(true) }
function step(d) { if (R.mode === 'dfl') return go(clamp(R.p + d, 1, R.n)); stopAnim(); va(R.s + d) }
function go(p) { stopAnim(); if (R.mode === 'dfl') { R.aller(p); R.p = p; etat() } else if (rang(p) === R.s) { R.p = p; etat() } else va(rang(p)) }

function gestes(S) {
  let g = null, molette = 0;
  S.addEventListener('pointerdown', e => { if (!R || R.mode === 'dfl' || e.button || !e.isPrimary || !e.target.closest('.lv-book') || e.target.closest('.lv-mk')) return; g = { x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId, large: S.scrollWidth > S.clientWidth + 2 } });
  S.addEventListener('pointermove', e => { if (!g || e.pointerId !== g.id) return; const dx = e.clientX - g.x, dy = e.clientY - g.y;
    if (!g.on) { if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return; g.bouge = true; if (g.large || Math.abs(dy) > Math.abs(dx)) return; stopAnim(); const but = R.s + (dx < 0 ? 1 : -1); if (but < 0 || but > maxi()) { g = null; return } g.on = true; g.sens = dx < 0 ? 1 : -1; S.setPointerCapture(g.id); leve(but); decale(but) }
    const k = clamp(-dx * g.sens / (R.pw * (R.mode === 'deux' ? 1.7 : 1)), 0, 1); g.k = k; angle(g.sens > 0 ? k * 180 : 180 - k * 180) });
  const fin = (e, annule) => { if (!g || e.pointerId !== g.id) return; const h = g; g = null;
    if (h.on) { if (A) finit(!annule && (h.k > .3 || (h.k > .04 && performance.now() - h.t < 300))); return }
    if (annule || h.bouge) return; const b = R.B.getBoundingClientRect(), x = (e.clientX - b.left) / b.width; // simple appui : moitié droite = suivante, moitié gauche = précédente
    if (R.mode === 'deux') step(x >= .5 ? 1 : -1); else if (x > .66) step(1); else if (x < .34) step(-1) };
  S.addEventListener('pointerup', e => fin(e, false)); S.addEventListener('pointercancel', e => fin(e, true));
  S.addEventListener('wheel', e => { if (!R) return; if (e.ctrlKey) { e.preventDefault(); const t = performance.now(); if (t - molette > 120) { molette = t; zoom(R.z + (e.deltaY < 0 ? .25 : -.25)) } return }
    if (R.mode === 'dfl' || S.classList.contains('big')) return; e.preventDefault(); const t = performance.now(), d = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX; if (Math.abs(d) < 12 || t - molette < 750) return; molette = t; step(d > 0 ? 1 : -1) }, { passive: false });
}
document.addEventListener('keydown', e => {
  if (!R) return; const mod = e.ctrlKey || e.metaKey, k = e.key;
  if (mod && R.prot && /^[sp]$/i.test(k)) return e.preventDefault();
  if (k === 'Escape') { e.preventDefault(); e.stopPropagation(); if (!R.com?.echap()) close(); return }
  if (mod || e.altKey || /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
  const C = R.mode === 'dfl' ? R.C : R.S, H = C.clientHeight * .85, bas = C.scrollTop + C.clientHeight >= C.scrollHeight - 4, espace = k === ' ' && !e.target.closest('button,a');
  if (k === 'ArrowRight') step(1); else if (k === 'ArrowLeft') step(-1); else if (k === 'Home') go(1); else if (k === 'End') go(R.n);
  else if (k === 'PageDown' || (espace && !e.shiftKey)) { if (R.mode !== 'dfl' && bas) step(1); else C.scrollBy({ top: H, behavior: calme() ? 'auto' : 'smooth' }) }
  else if (k === 'PageUp' || espace) { if (R.mode !== 'dfl' && C.scrollTop < 4) step(-1); else C.scrollBy({ top: -H, behavior: calme() ? 'auto' : 'smooth' }) }
  else if (k === 'ArrowDown' || k === 'ArrowUp') C.scrollBy({ top: k === 'ArrowDown' ? 80 : -80 });
  else if (k === '+' || k === '=') zoom(R.z + .25); else if (k === '-') zoom(R.z - .25); else return;
  e.preventDefault() }, true);

/* ---- ce qu'on ouvre ---- */
// cours de Méthodologie : pages déjà en images (docpages)
async function cours(d, dl) {
  if (!(+d.pages > 0)) return false;
  const image = async p => { const im = new Image(); im.src = await vPage(d, p); await im.decode(); return im };
  let un; try { un = await image(1) } catch {}
  open({ id: d._id, titre: d.titre, n: +d.pages, ratio: un ? un.naturalHeight / un.naturalWidth : d.categorie === 'Présentation' ? .5625 : 1.414, prot: true, dl, get: image }); return true }
// tout le reste ; url : « Ouvrir dans un onglet », vide si le téléchargement n'est pas autorisé ; com : contexte des commentaires
function source(src, i, url, com) { open({ id: i.id || i.fileUrl || i.titre, titre: i.titre, n: src.n, ratio: src.ratio, prot: !url, url, src, com, get: src.get }); return true }
async function fichier(f, i, url, encore, com) { const src = await rjSource.de(f); if (!encore()) { src.fin?.(); return false } return source(src, { ...i, titre: i.titre || f.name }, url, com) }
const texte = async (i, com) => source(await rjSource.texte(i.texte), i, '', com);
return { open, close, cours, fichier, texte, on: () => !!R, maj: () => R?.com?.maj() };
})();

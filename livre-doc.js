/* RJC MentorHub : transforme chaque fichier en pages pour le lecteur « livre » (livre.js).
   Une source = {n, ratio, get(page, largeur) → image, canvas ou page HTML, mots(page), flux, fin, libere}.
   flux : document sans pages fixes (Word, texte) ; ses mots sont numérotés sur tout le document, car la mise en page change selon l'appareil. */
window.rjSource = (() => {
const PPTX = CDN + '@aiden0z/pptx-renderer@1.4.0/dist/aiden0z-pptx-renderer.browser.es.js';
const PROPRE = ':host{all:initial;display:block;color:#111}';
const typeDe = f => /\.docx$/i.test(f.name) ? 'docx' : /\.pptx$/i.test(f.name) ? 'pptx' : /\.txt$/i.test(f.name) ? 'txt' : /\.pdf$/i.test(f.name) || /pdf/i.test(f.type) ? 'pdf' : /^image\//.test(f.type) || /\.(png|jpe?g|webp|gif)$/i.test(f.name) ? 'img' : '';

/* page HTML isolée des styles du site ; w et h : sa taille naturelle, le lecteur la met à l'échelle */
function hote(w, h, noeuds) { const el = document.createElement('div'), s = el.attachShadow({ mode: 'open' }), st = document.createElement('style'); st.textContent = PROPRE; s.append(st, ...noeuds); el.style.cssText = `width:${w}px;height:${h}px;overflow:hidden;background:#fff`; el._w = w; el._h = h; return el }
function atelier() { const a = document.createElement('div'); a.setAttribute('aria-hidden', 'true'); a.style.cssText = 'position:fixed;left:-20000px;top:0;visibility:hidden;pointer-events:none'; document.body.append(a); return a }
/* rien d'actif ne doit rester : le fichier vient d'un étudiant et peut être ouvert par un admin */
function nettoie(h) { for (const x of h.querySelectorAll('*')) { if (/^(script|iframe|object|embed|link|meta|base|form)$/i.test(x.localName)) { x.remove(); continue } for (const a of [...x.attributes]) if (/^on/i.test(a.name) || (/href$/i.test(a.name) && !/^(https?:|mailto:|#|data:image\/|blob:)/i.test(a.value))) x.removeAttribute(a.name); if (x.localName === 'a') { x.target = '_blank'; x.rel = 'noopener noreferrer' } } }
/* mots d'une page HTML, avec leur place en fraction de la page */
function motsDom(racine, boite, sauf) { const B = boite.getBoundingClientRect(), o = [], w = document.createTreeWalker(racine, NodeFilter.SHOW_TEXT, { acceptNode: t => t.parentElement?.closest('style,script' + (sauf ? ',' + sauf : '')) ? 2 : 1 }), r = document.createRange();
  while (w.nextNode()) { const t = w.currentNode; for (const m of t.data.matchAll(/\S+/g)) { r.setStart(t, m.index); r.setEnd(t, m.index + m[0].length); const b = r.getBoundingClientRect(); o.push({ t: m[0], x: (b.left - B.left) / B.width, y: (b.top - B.top) / B.height, w: b.width / B.width, h: b.height / B.height }) } }
  return o }

/* ---- PDF ---- */
async function pdf(f) {
  const d = await openPdf(f), v = [], M = {}; try { for (let p = 1; p <= Math.min(2, d.numPages); p++) v.push((await d.getPage(p)).getViewport({ scale: 1 })) } catch (e) { d.loadingTask.destroy(); throw e }
  const r = v[1] && (v[1].height > v[1].width) !== (v[0].height > v[0].width) ? v[1] : v[0]; // une couverture peut être dans l'autre sens
  return { n: d.numPages, ratio: r.height / r.width, fin: () => d.loadingTask.destroy(),
    async get(p, w) { const g = await d.getPage(p), a = g.getViewport({ scale: 1 }), vp = g.getViewport({ scale: w / Math.max(a.width, a.height / (r.height / r.width)) }), c = document.createElement('canvas'); c.width = vp.width; c.height = vp.height; await g.render({ canvas: c, canvasContext: c.getContext('2d'), viewport: vp }).promise; g.cleanup(); return c },
    mots: p => M[p] ??= (async () => { const g = await d.getPage(p), v = g.getViewport({ scale: 1 }), o = [];
      for (const i of (await g.getTextContent()).items) { if (!i.str?.trim()) continue; const [a, b] = v.convertToViewportPoint(i.transform[4], i.transform[5]), h = i.height || Math.hypot(i.transform[2], i.transform[3]) || 10, L = i.str.length; for (const m of i.str.matchAll(/\S+/g)) o.push({ t: m[0], x: (a + i.width * m.index / L) / v.width, y: (b - h) / v.height, w: i.width * m[0].length / L / v.width, h: h * 1.25 / v.height }) }
      return o })() } }

/* ---- PowerPoint ---- */
async function pptx(f) {
  const m = await (libs.pptx ??= import(PPTX).catch(e => { delete libs.pptx; throw e })), P = m.buildPresentation(await m.parseZipLazyMedia(await f.arrayBuffer(), m.RECOMMENDED_ZIP_LIMITS), { lazySlides: true }), W = P.width, H = P.height, at = atelier(), S = {}, cache = new Map();
  if (!P.slides.length) throw { m: 'présentation vide' };
  const rendu = p => S[p] ??= (async () => { const h = m.renderSlide(P, P.slides[p - 1], { externalMedia: 'block', mediaUrlCache: cache, pdfjs: false, onNavigate() {} }), el = hote(W, H, [h.element]); at.append(el);
    await Promise.race([h.ready, new Promise(r => setTimeout(r, 8000))]).catch(() => {}); nettoie(el.shadowRoot); const mots = motsDom(el.shadowRoot, el); el.remove(); return { h, el, mots } })().catch(e => { delete S[p]; throw e });
  return { n: P.slides.length, ratio: H / W, get: async p => (await rendu(p)).el, mots: async p => (await rendu(p)).mots,
    libere(p) { S[p]?.then(x => x.h.dispose()).catch(() => {}); delete S[p] },
    fin() { for (const p in S) this.libere(p); for (const u of cache.values()) if (/^blob:/.test(u)) URL.revokeObjectURL(u); at.remove() } } }

/* ---- Word et texte : mise en pages ---- */
async function word(f) {
  await addJs('jszip@3.10.2/dist/jszip.min.js', 'f4ObLUaIuEXBBev10vmAMHX5HqD+cr2qwXbDoE3T0sE='); await addJs('docx-preview@0.4.1/dist/docx-preview.min.js', 'xKEzxloRJ5njWxQ8Vy3/+ekjo785tf07B6BqoPj1MMI=');
  const h = document.createElement('div'), css = document.createElement('div');
  await docx.renderAsync(f, h, css, { className: 'dx', inWrapper: false, breakPages: true, ignoreLastRenderedPageBreak: true, renderAltChunks: false, renderComments: false, useBase64URL: true });
  nettoie(h); const st = [...css.querySelectorAll('style')].map(s => s.textContent.replace(/:root\b/g, ':host')).join('\n');
  return pages(h, st) }
function texte(t) {
  const h = document.createElement('div'), s = document.createElement('section'), a = document.createElement('article'); s.className = 'dx'; s.append(a); h.append(s);
  for (const l of String(t).split(/\r?\n/)) { const p = document.createElement('p'); p.textContent = l || '\u00a0'; a.append(p) }
  return pages(h, 'section.dx{box-sizing:border-box;display:flex;flex-flow:column;width:794px;min-height:1123px;padding:90px;font:17px/1.6 Georgia,"Times New Roman",serif}p{margin:0 0 .5em;white-space:pre-wrap;overflow-wrap:anywhere}') }
const HF = 'header,footer', contenu = s => [...s.children].filter(x => !x.matches(HF));
async function pages(h, css) {
  const at = atelier(), s0 = at.attachShadow({ mode: 'open' }), st = document.createElement('style'), out = [];
  css += '\nsection.dx{margin:0!important;hyphens:manual!important}section.dx img{max-width:100%;object-fit:contain}section.dx table{max-width:100%}.lv-suite{text-indent:0!important}.lv-suite::before{content:none!important;counter-increment:none!important}';
  st.textContent = PROPRE + css; s0.append(st, h);
  try {
    await Promise.race([Promise.all([...h.querySelectorAll('img')].map(i => i.decode().catch(() => {}))), new Promise(r => setTimeout(r, 6000))]);
    const F = [...h.children].filter(x => x.localName === 'section'); let t0 = performance.now();
    for (const s of F) s.remove();
    for (let s of F) { h.append(s); const c = getComputedStyle(s), H = parseFloat(c.minHeight) || 1123, W = s.offsetWidth || 794, bas = parseFloat(c.paddingBottom) || 0, dispo = H - bas - (parseFloat(c.paddingTop) || 0); for (const i of s.querySelectorAll('img')) i.style.maxHeight = dispo + 'px';
      for (let garde = 0; s && garde < 3000; garde++) {
        const pied = s.querySelector(':scope>footer'), lim = s.getBoundingClientRect().top + H - bas - (pied ? Math.max(0, pied.offsetHeight + parseFloat(getComputedStyle(pied).marginBottom)) : 0) + 1;
        const suite = coupe(s, lim, dispo); s.style.height = H + 'px'; s.style.minHeight = '0'; out.push({ s, W, H });
        if (suite) { h.append(suite) } s = suite;
        if (performance.now() - t0 > 60) { await new Promise(r => setTimeout(r)); t0 = performance.now() } } }
    compteurs(h, st);
    let base = 0; for (const x of out) { x.mots = motsDom(x.s, x.s, HF); x.base = base; base += x.mots.length }
    const tete = PROPRE + css; for (const x of out) { const e = document.createElement('style'); e.textContent = tete; const init = x.s._cpt; x.el = hote(x.W, x.H, [e, x.s]); if (init) x.s.style.counterReset = init }
  } finally { at.remove() }
  if (!out.length) throw { m: 'document vide' };
  return { n: out.length, ratio: out[0].H / out[0].W, flux: true, base: p => out[p - 1].base, get: async p => out[p - 1].el, mots: async p => out[p - 1].mots, tous: () => out.map(x => x.mots) } }
/* coupe la section là où elle dépasse le bas de la page ; renvoie la suite, ou null */
function coupe(s, lim, dispo) {
  let pt = cherche(contenu(s), lim); if (!pt) return null;
  if (premier(s, pt)) { // un seul élément plus haut que la page (grande ligne de tableau…) : on le réduit
    const b = pt.el, z = Math.max(.3, dispo / b.getBoundingClientRect().height * .98), t = b.closest('table') || b; t.style.zoom = z; pt = cherche(contenu(s), lim); if (!pt) return null; if (premier(s, pt)) { pt = suivant(s, pt.el); if (!pt) return null } }
  if (!pt.txt) for (let k = 0; k < 3; k++) { // un titre ne reste pas seul en bas de page
    let x = pt.el; while (!x.previousElementSibling && x.parentElement && x.parentElement.localName !== 'article' && x.parentElement !== s) x = x.parentElement; const v = x.previousElementSibling; if (!v || !/heading|titre/i.test(v.className) || premier(s, { el: v })) break; pt = { el: v } }
  const r = document.createRange(); if (pt.txt) r.setStart(pt.txt, pt.i); else r.setStartBefore(pt.el);
  const C = contenu(s), n = s.cloneNode(false); r.setEndAfter(C[C.length - 1]); const reste = r.extractContents();
  if (pt.txt) { let x = reste.firstElementChild; while (x && x.localName !== 'p' && x.firstElementChild) x = x.firstElementChild; x?.closest('p')?.classList.add('lv-suite') }
  const e = s.querySelector(':scope>header'), p = s.querySelector(':scope>footer'); if (e) n.append(e.cloneNode(true)); n.append(reste); if (p) n.append(p.cloneNode(true)); n.style.height = ''; return n }
function cherche(L, lim) { for (const el of L) { const b = el.getBoundingClientRect(); if (b.bottom <= lim || !b.height) continue;
    if (/^(article|div|ol|ul|table|tbody|thead)$/.test(el.localName) && el.children.length) return cherche([...el.children], lim) || { el };
    if (el.localName === 'p' || /^h\d$/.test(el.localName)) return ligne(el, lim) || { el };
    if (el.localName === 'li') return { el }; return { el } } return null }
function ligne(el, lim) { // début de la première ligne qui dépasse
  const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), T = []; let n = 0; while (w.nextNode()) { const t = w.currentNode; if (t.length) { T.push([n, t]); n += t.length } } if (n < 2) return null;
  const r = document.createRange(), ou = k => { let j = T.length - 1; while (T[j][0] > k) j--; return [T[j][1], k - T[j][0]] }, depasse = k => { const [t, i] = ou(k); r.setStart(t, i); r.setEnd(t, i + 1); const b = r.getClientRects(); return b.length ? b[b.length - 1].bottom > lim : null };
  let a = 0, b = n - 1; const vrai = k => { let d; while ((d = depasse(k)) === null && k < n - 1) k++; return d === true }; if (!vrai(b)) return null; while (a < b) { const m = (a + b) >> 1; if (vrai(m)) b = m; else a = m + 1 }
  if (a < 3) return null; const [t, i] = ou(a); return { txt: t, i, el } }
function premier(s, pt) { if (pt.txt) return false; let x = pt.el; while (x && x !== s) { let v = x.previousElementSibling; while (v) { if (!v.matches(HF) && v.getBoundingClientRect().height) return false; v = v.previousElementSibling } x = x.parentElement } return true }
function suivant(s, el) { let x = el; while (x && x !== s) { if (x.nextElementSibling && !x.nextElementSibling.matches(HF)) return { el: x.nextElementSibling }; x = x.parentElement } return null }
/* numérotation des listes et des titres : chaque page reprend les compteurs là où la précédente s'arrête */
function compteurs(h, st) { const V = new Map(), lit = s => s && s !== 'none' ? [...s.matchAll(/([\w-]+)\s+(-?\d+)/g)].map(m => [m[1], +m[2]]) : [];
  for (const [k, v] of lit(st.textContent.match(/:host\s*{\s*counter-reset:\s*([^;}]+)/)?.[1])) V.set(k, v); if (!V.size) return;
  for (const s of h.children) { s._cpt = [...V].map(x => x.join(' ')).join(' '); for (const p of s.querySelectorAll('p')) { for (const [k, v] of lit(getComputedStyle(p).counterSet)) V.set(k, v); for (const [k, v] of lit(getComputedStyle(p, '::before').counterIncrement)) V.set(k, (V.get(k) || 0) + v) } } }

/* ---- image seule ---- */
async function image(f) { const u = URL.createObjectURL(f), im = new Image(); im.src = u; try { await im.decode() } catch (e) { URL.revokeObjectURL(u); throw e } return { n: 1, ratio: im.naturalHeight / im.naturalWidth, get: async () => im, mots: async () => [], fin: () => URL.revokeObjectURL(u) } }

const F = { pdf, pptx, docx: word, img: image, txt: async f => texte(await f.text()) };
return { typeDe, texte, de: async f => { const k = typeDe(f); if (!k) throw { m: 'type de fichier non pris en charge' }; return F[k](f) } };
})();

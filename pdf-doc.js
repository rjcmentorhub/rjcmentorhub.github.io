/* RJC MentorHub : vrais fichiers PDF, téléchargés directement (jamais la fenêtre d'impression).
   rjPdf(html, titre, { fichier, dit }) convertit un contenu HTML du site en PDF : A4, logo à droite en tête de chaque page, police de type Times, texte justifié, bleu et or, graphiques en image.
   rjPdf.attestation(nom, date) : l'attestation d'auto-formation, en paysage.
   La bibliothèque (pdfmake) et les polices ne se chargent qu'au premier PDF. Polices : Liberation Serif et DejaVu Sans, licences libres, réduites aux signes utiles, dans polices/. */
(() => {
const LIB = ['pdfmake@0.2.20/build/pdfmake.min.js', 'wv06XiTbCWyRObt9Jmdl3kM7C4ZtA7o1bC702a4aU7c='], F = { normal: 'serif-normal.ttf', bold: 'serif-gras.ttf', italics: 'serif-italique.ttf', bolditalics: 'serif-gras-italique.ttf' };
const BLEU = '#0d1b42', OR = '#D9962B', GRIS = '#5b6478', LARG = 481, HAUT = 660;
const SYM = /([\u{250}-\u{2af}\u{370}-\u{373}\u{376}-\u{377}\u{37f}\u{3cf}\u{2011}\u{2023}-\u{2025}\u{2027}-\u{2029}\u{2031}\u{2035}-\u{2038}\u{203b}\u{203d}\u{203f}-\u{2043}\u{2045}-\u{205d}\u{205f}-\u{2064}\u{2070}-\u{2071}\u{207a}-\u{207e}\u{208a}-\u{208e}\u{2095}-\u{209c}\u{20b8}-\u{20ba}\u{20bd}\u{20d0}-\u{20d1}\u{20d6}-\u{20d7}\u{20db}-\u{20dc}\u{20e1}\u{2100}-\u{2104}\u{2106}-\u{2109}\u{210b}-\u{2112}\u{2114}-\u{2115}\u{2118}-\u{2121}\u{2123}-\u{2125}\u{2127}-\u{212d}\u{212f}-\u{2149}\u{214b}\u{2150}-\u{2152}\u{2155}-\u{215a}\u{215f}-\u{2183}\u{2185}\u{2189}\u{2196}-\u{21a7}\u{21a9}-\u{21d3}\u{21d5}-\u{2201}\u{2203}-\u{2205}\u{2207}-\u{220e}\u{2210}\u{2213}-\u{2214}\u{2216}-\u{2218}\u{221b}-\u{221d}\u{2220}-\u{2228}\u{222a}\u{222c}-\u{2247}\u{2249}-\u{225f}\u{2263}\u{2266}-\u{2301}\u{2303}-\u{230f}\u{2311}\u{2318}-\u{2319}\u{231c}-\u{231f}\u{2324}-\u{2328}\u{232b}-\u{232c}\u{2373}-\u{2375}\u{237a}\u{237d}\u{2387}\u{2394}\u{239b}-\u{23ae}\u{23ce}-\u{23cf}\u{23e3}\u{23e5}\u{23e8}\u{2422}-\u{2423}\u{2460}-\u{2469}\u{2501}\u{2503}-\u{250b}\u{250d}-\u{250f}\u{2511}-\u{2513}\u{2515}-\u{2517}\u{2519}-\u{251b}\u{251d}-\u{2523}\u{2525}-\u{252b}\u{252d}-\u{2533}\u{2535}-\u{253b}\u{253d}-\u{254f}\u{256d}-\u{257f}\u{2581}-\u{2583}\u{2585}-\u{2587}\u{2589}-\u{258b}\u{258d}-\u{258f}\u{2594}-\u{259f}\u{25a2}-\u{25a9}\u{25ad}-\u{25b1}\u{25b3}-\u{25b9}\u{25bb}\u{25bd}-\u{25c3}\u{25c5}-\u{25c9}\u{25cd}-\u{25ce}\u{25da}-\u{25e5}\u{25e7}-\u{269c}\u{269e}-\u{26b8}\u{26c0}-\u{26c3}\u{26e2}\u{2701}-\u{2704}\u{2706}-\u{2709}\u{270c}-\u{2727}\u{2729}-\u{274b}\u{274d}\u{274f}-\u{2752}\u{2756}\u{2758}-\u{275e}\u{2761}-\u{2794}\u{2798}-\u{27af}\u{27b1}-\u{27be}\u{27c5}-\u{27c6}\u{27e0}\u{27e6}-\u{27eb}\u{27f0}-\u{28ff}\u{2906}-\u{2907}\u{290a}-\u{290b}\u{2940}-\u{2941}\u{2983}-\u{2984}\u{29ce}-\u{29d5}\u{29eb}\u{29fa}-\u{29fb}\u{2a00}-\u{2a02}\u{2a0c}-\u{2a1c}\u{2a2f}\u{2a6a}-\u{2a6b}\u{2a7d}-\u{2aa0}\u{2aae}-\u{2aba}\u{2af9}-\u{2afa}\u{2b00}-\u{2b1a}\u{2b1f}-\u{2b24}\u{2b53}-\u{2b54}\u{2c6e}-\u{2c70}\u{2c79}-\u{2c7f}\u{a708}-\u{a716}\u{a71b}-\u{a71f}\u{a722}-\u{a72b}\u{a730}-\u{a741}\u{a746}-\u{a74b}\u{a74e}-\u{a753}\u{a756}-\u{a757}\u{a764}-\u{a767}\u{a780}-\u{a783}\u{a789}-\u{a78e}\u{a790}-\u{a791}\u{a7a0}-\u{a7aa}\u{a7f8}-\u{a7ff}\u{1d538}-\u{1d539}\u{1d53b}-\u{1d53e}\u{1d540}-\u{1d544}\u{1d546}\u{1d54a}-\u{1d550}\u{1d552}-\u{1d56b}\u{1d5a0}-\u{1d5d3}\u{1d7d8}-\u{1d7eb}]+)/u, EMO = { '✅': '✓', '❌': '✗', '✔': '✓', '✖': '✗', '⚠': '⚠', 'ℹ': 'ℹ' };
let pret = null, logo = null;
const b64 = async u => { const r = await fetch(u); if (!r.ok) throw Error('police ' + r.status); const a = new Uint8Array(await r.arrayBuffer()); let s = ''; for (let i = 0; i < a.length; i += 32768) s += String.fromCharCode.apply(null, a.subarray(i, i + 32768)); return btoa(s) };
const charge = () => pret ||= (async () => {
  const [, sy, ...L] = await Promise.all([window.pdfMake?.createPdf || new Promise((ok, ko) => { const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/' + LIB[0]; s.integrity = 'sha256-' + LIB[1]; s.crossOrigin = 'anonymous'; s.onload = ok; s.onerror = () => { s.remove(); ko(Error('bibliothèque PDF')) }; document.head.append(s) }), b64('polices/symboles.ttf'), ...Object.values(F).map(f => b64('polices/' + f))]);
  const vfs = { 'symboles.ttf': sy }; Object.values(F).forEach((f, i) => { vfs[f] = L[i] });
  return { vfs, fonts: { Serif: F, Sym: { normal: 'symboles.ttf', bold: 'symboles.ttf', italics: 'symboles.ttf', bolditalics: 'symboles.ttf' } } };
})().catch(e => { pret = null; throw e });
const enPng = async (src, w, h, k = 2) => { const i = new Image(); i.src = src; await i.decode(); w ||= i.naturalWidth; h ||= i.naturalHeight; const q = Math.min(k, 3000 / Math.max(w, h)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * q)); c.height = Math.max(1, Math.round(h * q)); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(i, 0, 0, c.width, c.height); return { url: c.toDataURL('image/png'), w, h } };
const leLogo = async () => logo ||= await enPng(document.querySelector('img.logo').src, 0, 0, 2).catch(() => null);

/* ---- texte ---- */
const net = t => String(t).normalize('NFC').replace(/[\ufe0e\ufe0f\u200b-\u200d\u2060\ufeff\u00ad]/g, '').replace(/[\u202f\u2007\u2009]/g, '\u00a0').replace(/✅|❌|✔|✖/g, m => EMO[m]).replace(/(?![©®™↔-↪⌀-⏿■-◿☀-⛿✀-➿])\p{Extended_Pictographic}|[\u{1f1e6}-\u{1f1ff}\u{1f3fb}-\u{1f3ff}]/gu, '').replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g, '');
const morceaux = (t, f) => net(t).split(SYM).filter(Boolean).map((x, i) => SYM.test(x) ? { ...f, text: x, font: 'Sym', fontSize: (f.fontSize || 11.5) * .86 } : { ...f, text: x });
const coul = c => { const m = String(c).match(/[\d.]+/g); if (!m || m.length < 3) return null; const k = /^color\(/.test(c) ? 255 : 1, a = m[3] == null ? 1 : +m[3]; if (!a) return null; const v = m.slice(0, 3).map(x => Math.round(+x * k * a + 255 * (1 - a))); return { h: '#' + v.map(x => Math.min(255, x).toString(16).padStart(2, '0')).join(''), l: (v[0] * .3 + v[1] * .59 + v[2] * .11) } };
const SAUTE = /^(SCRIPT|STYLE|BUTTON|TEMPLATE|NOSCRIPT|SELECT|DATALIST|IFRAME|CANVAS|VIDEO|AUDIO|LINK|META)$/;
const styl = n => getComputedStyle(n), cache = n => { const s = styl(n); return s.display === 'none' || s.visibility === 'hidden' };
const LIGNE = /^(SPAN|I|B|EM|STRONG|A|LABEL|SMALL|CODE|MARK|SUB|SUP|BR|KBD|ABBR|TIME|Q|CITE)$/, contient = n => !!n.querySelector('svg:not(.ic),img,table,p,div,ul,ol,h1,h2,h3,h4,h5');
const bloc = n => n.nodeType === 1 && LIGNE.test(n.tagName) && !contient(n) && (/flex|grid/.test(styl(n.parentElement).display) || !/^(block|flex|grid)/.test(styl(n).display)) ? false : n.nodeType === 1 && !/^(BR|SUB|SUP|B|I|EM|STRONG|A)$/.test(n.tagName) && (/^(svg|IMG|TABLE)$/.test(n.tagName) || !/^(inline|contents|ruby)/.test(styl(n).display)) || n.nodeType === 1 && !!n.querySelector('svg,img,table,p,ul,ol,h1,h2,h3,h4,h5');
function ligne(n, f, out) { // le texte courant, avec gras, italique, indices, couleurs
  if (n.nodeType === 3) { const pre = f.pre, t = pre ? n.data : n.data.replace(/[ \t\r\n\f]+/g, ' '); if (t) { const { pre: _, ...g } = f; out.push(...morceaux(t, g)) } return }
  if (n.nodeType !== 1 || SAUTE.test(n.tagName) || cache(n)) return; const T = n.tagName; if (T === 'BR') return void out.push({ text: '\n' });
  if (T === 'INPUT' || T === 'TEXTAREA') { if (!/checkbox|radio|hidden|file|button|submit/.test(n.type)) out.push(...morceaux(n.value || '', f)); return }
  const g = { ...f }, s = styl(n); if (/^(B|STRONG|TH|SUMMARY)$/.test(T) || +s.fontWeight >= 600) g.bold = true; if (/^(I|EM|CITE)$/.test(T)) g.italics = true;
  if (T === 'SUP' || T === 'SUB') g[T.toLowerCase()] = true; if (n.classList.contains('ph')) g.background = '#fff3b0'; if (n.style.color) { const c = coul(s.color); if (c && c.l < 175) g.color = c.h }
  if (!n.childNodes.length) { const c = coul(s.backgroundColor); if (c && c.l < 235) out.push({ text: '■ ', color: c.h }); return } // pastille de légende
  const k = out.length; for (const c of n.childNodes) ligne(c, g, out);
  if (out.length > k && n.nextElementSibling && (T === 'SPAN' || T === 'LABEL' || T === 'DT') && (!n.nextSibling || n.nextSibling.nodeType === 1)) out.push({ text: '  ' }); // deux étiquettes collées dans la page par la mise en forme
}
const propre = R => { // enlève les blancs de bord et fusionne les blancs doubles
  const o = []; for (const r of R) { if (r.text === '\n') { if (o.length) o.push(r); continue } const d = o[o.length - 1]; if (r.text !== '  ' && !r.preserveLeadingSpaces && (!d || /[ \n]$/.test(d.text))) r.text = r.text.replace(/^ +/, ''); if (r.text) o.push(r) }
  while (o.length && !o[o.length - 1].text.trim()) o.pop(); return o };
const longueur = R => R.reduce((a, r) => a + r.text.length, 0);

/* ---- blocs ---- */
const BOITE = /(^|\s)(box|note|warn|eco-note|eco-crit|eco-tip|eco-warn|wz-verdict|callout|rlslide)(\s|$)/;
async function blocs(n, c) { // c : taille, largeur, dans un tableau ou non
  const out = [], P = (R, x = {}) => { R = propre(R); if (R.length) out.push({ text: R, fontSize: c.t, alignment: c.al || (longueur(R) > 60 ? 'justify' : 'left'), margin: c.cell ? [0, 0, 0, 1] : [0, 0, 0, 6], ...x }) };
  let buf = []; const vide = () => { P(buf); buf = [] }, flex = n.nodeType === 1 && /flex|grid/.test(styl(n).display);
  for (const e of [...n.childNodes]) {
    if (e.nodeType === 3 || e.nodeType === 1 && !bloc(e)) { ligne(e, c.f || {}, buf); if (flex && e.nodeType === 1 && buf.length) buf.push({ text: '  ' }); continue }
    if (e.nodeType !== 1 || SAUTE.test(e.tagName) || e.tagName !== 'svg' && cache(e)) continue; vide(); const T = e.tagName, k = e.classList;
    if (T === 'svg') { const g = await figure(e, c); if (g) out.push(g) }
    else if (T === 'IMG') { try { const g = await enPng(e.src, e.naturalWidth, e.naturalHeight, 1); out.push(place(g, c, .75)) } catch { } }
    else if (T === 'TABLE') out.push(...await tableau(e, c));
    else if (k.contains('wz-h')) { const R = []; for (const x of e.childNodes) { ligne(x, {}, R); if (x.classList?.contains('wz-n')) { if (R[R.length - 1]?.text === '  ') R.pop(); R.push({ text: '. ' }) } } const p = propre(R); if (p.length) { p.forEach(x => { delete x.color }); out.push({ text: p, style: 'h4', headlineLevel: 4 }) } }
    else if (/^H[1-6]$/.test(T)) { const R = []; for (const x of e.childNodes) ligne(x, {}, R); const p = propre(R), N = +T[1]; if (p.length) { p.forEach(x => { delete x.color }); if (c.cell) out.push({ text: p, bold: true, color: BLEU, fontSize: c.t + .5, margin: [0, 2, 0, 2] }); else { out.push({ text: p, style: 'h' + Math.min(4, N), headlineLevel: N }); if (N === 2) out.push({ canvas: [{ type: 'line', x1: 0, y1: 0, x2: c.l, y2: 0, lineWidth: 1.2, lineColor: OR }], margin: [0, 0, 0, 7], headlineLevel: 2 }) } } }
    else if (T === 'UL' || T === 'OL') { const L = []; for (const li of e.children) { if (cache(li)) continue; const b = await blocs(li, { ...c, l: c.l - 18, cell: true }); if (b.length) { b.forEach(x => { if (x.text && !c.cell && longueur(x.text) > 60) x.alignment = 'justify' }); L.push(b.length === 1 ? { ...b[0], margin: [0, 0, 0, 3] } : { stack: b, margin: [0, 0, 0, 3] }) } } if (L.length) out.push({ [T.toLowerCase()]: L, ...(T === 'OL' && e.start > 1 ? { start: e.start } : {}), fontSize: c.t, margin: [c.cell ? 0 : 6, 0, 0, c.cell ? 2 : 7], markerColor: BLEU }) }
    else if (T === 'HR') out.push({ canvas: [{ type: 'line', x1: 0, y1: 0, x2: c.l, y2: 0, lineWidth: .6, lineColor: '#c9ced8' }], margin: [0, 4, 0, 8] });
    else if (T === 'PRE') { const R = []; ligne(e, { pre: true, preserveLeadingSpaces: true }, R); if (R.length) out.push({ text: R, fontSize: c.t - 1.5, margin: [6, 2, 0, 8] }) }
    else if (BOITE.test(e.className) && !c.cell) { const b = await blocs(e, { ...c, l: c.l - 22 }); if (b.length) { const or = /warn|verdict/.test(e.className); b[b.length - 1].margin = [0, 0, 0, 0]; out.push({ table: { widths: ['*'], body: [[{ stack: b, fillColor: or ? '#fdf6e9' : '#f4f6fb', margin: [4, 4, 4, 4] }]] }, layout: { hLineWidth: () => .8, vLineWidth: i => i ? .8 : 3, hLineColor: () => or ? OR : '#c5cde0', vLineColor: i => i ? or ? OR : '#c5cde0' : or ? OR : BLEU }, margin: [0, 3, 0, 9] }) } }
    else if (T === 'P' || !e.querySelector('*') || ![...e.querySelectorAll('*')].some(x => !SAUTE.test(x.tagName) && bloc(x))) {
      if ([...e.childNodes].some(x => x.nodeType === 1 && bloc(x))) { out.push(...await blocs(e, c)); continue } const R = [], g = { ...c.f }; if (T !== 'P' && +styl(e).fontWeight >= 600 || T === 'SUMMARY') g.bold = true; if (T === 'BLOCKQUOTE') g.italics = true;
      const fl = /flex|grid/.test(styl(e).display); for (const x of e.childNodes) { ligne(x, g, R); if (fl && x.nodeType === 1 && R.length) R.push({ text: '  ' }) }
      const pet = k.contains('mute') || k.contains('small') || k.contains('meta'); P(R, { ...(pet && !c.cell ? { color: GRIS, fontSize: c.t - 1.5 } : {}), ...(k.contains('au') ? { alignment: 'center', color: GRIS } : k.contains('meta') ? { alignment: 'left', margin: [0, 0, 0, 12] } : {}), ...(T === 'BLOCKQUOTE' ? { margin: [22, 2, 12, 8] } : {}) }) }
    else { const g = T === 'SUMMARY' ? { ...c, f: { ...c.f, bold: true } } : c; out.push(...await blocs(e, g)) }
  }
  vide(); return out;
}
const place = (g, c, k) => { let w = Math.min(g.w * k, c.l), h = g.h * w / g.w; const m = c.cell ? 260 : HAUT * .8; if (h > m) { w *= m / h } return { image: g.url, width: w, alignment: 'center', margin: c.cell ? [0, 1, 0, 1] : [0, 5, 0, 9] } };
const SP = ['fill', 'fill-opacity', 'stroke', 'stroke-width', 'stroke-opacity', 'stroke-dasharray', 'stroke-linecap', 'opacity', 'font-size', 'font-weight', 'font-style', 'text-anchor', 'dominant-baseline', 'paint-order'];
async function figure(v, c) { // graphique figé avec ses couleurs, puis image nette
  if (v.classList.contains('ic') || v.querySelector('use')) return null; const vb = (v.getAttribute('viewBox') || `0 0 ${v.getAttribute('width') || 600} ${v.getAttribute('height') || 300}`).trim().split(/[\s,]+/).map(Number), d = v.cloneNode(true), A = [v, ...v.querySelectorAll('*')], B = [d, ...d.querySelectorAll('*')];
  A.forEach((n, i) => { if (/^(defs|title|desc)$/.test(n.tagName) || !B[i].style) return; const g = getComputedStyle(n); for (const p of SP) { const x = g.getPropertyValue(p); if (x) B[i].style.setProperty(p, x) } if (n.tagName === 'text' || n.tagName === 'tspan') B[i].style.fontFamily = "'Times New Roman','Liberation Serif',Times,serif" });
  d.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); d.setAttribute('viewBox', vb.join(' ')); d.setAttribute('width', vb[2]); d.setAttribute('height', vb[3]); d.style.cssText += ';width:auto;height:auto;max-width:none;margin:0;position:static';
  try { return place(await enPng('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(d)), vb[2], vb[3], 2.4), c, vb[2] < 420 ? .75 : 1) } catch (e) { console.warn('Figure du PDF', e); return null }
}
const toile = document.createElement('canvas').getContext('2d'), large = (s, g) => { toile.font = (g ? 'bold ' : '') + '100px "Times New Roman","Liberation Serif",Times,serif'; return toile.measureText(s).width / 100 * 1.03 };
async function tableau(t, c) { // largeurs calculées sur le contenu ; un tableau trop large est coupé en parties qui répètent la première colonne
  const L = [...t.rows].filter(r => !cache(r)), G = [], cap = t.caption; let n = 0;
  L.forEach((r, i) => { G[i] ||= []; let j = 0; for (const x of r.cells) { while (G[i][j]) j++; for (let a = 0; a < Math.max(1, x.rowSpan); a++) { if (i + a >= L.length) break; G[i + a] ||= []; for (let b = 0; b < x.colSpan; b++) G[i + a][j + b] = a || b ? { suite: true } : { x, cs: x.colSpan, rs: Math.min(x.rowSpan, L.length - i) } } j += x.colSpan } n = Math.max(n, G[i].length) });
  if (!n) return []; const tx = x => net(x.innerText || x.textContent).trim(), mot = Array(n).fill(1), tout = Array(n).fill(1);
  for (const r of G) for (let j = 0; j < n; j++) { const q = r[j]; if (!q?.x || q.cs > 1) continue; const s = tx(q.x), im = q.x.querySelector('svg:not(.ic),img'), g = q.x.tagName === 'TH' || !!q.x.querySelector('b,strong'); mot[j] = Math.max(mot[j], im ? 6 : 0, ...(/^[-−+<>= ]*[\d \u00a0,.%]+[*]*$/.test(s) ? [s] : s.split(/[\s/]+/)).map(w => Math.min(12, large(w, g)))); tout[j] = Math.max(tout[j], im ? 15 : 0, Math.min(44, ...[Math.max(...s.split('\n').map(w => large(w, g)))])) }
  let ts = c.cell ? c.t - 1 : Math.min(10, c.t - 1.5); const pas = 8.6, larg = (j, s) => mot[j] * s + pas, somme = (J, s) => J.reduce((a, j) => a + larg(j, s), 0), tous = Array.from({ length: n }, (_, j) => j);
  while (ts > 7 && somme(tous, ts) > c.l) ts -= .25; const parts = []; const fus = G.some(r => r.some(q => q?.cs > 1 && q.cs < n));
  if (somme(tous, ts) <= c.l || fus || n < 3) { if (fus) while (ts > 4.5 && somme(tous, ts) > c.l) ts -= .25; parts.push(tous) } else { let J = [0]; for (let j = 1; j < n; j++) { if (J.length > 1 && somme([...J, j], ts) > c.l) { parts.push(J); J = [0] } J.push(j) } parts.push(J) }
  let te = 0; while (te < L.length && (L[te].closest('thead') || [...L[te].cells].every(x => x.tagName === 'TH'))) te++; if (te === L.length) te = 0; const out = [];
  if (cap && tx(cap)) out.push({ text: morceaux(tx(cap), { bold: true }), fontSize: c.t - .5, margin: [0, 4, 0, 3], headlineLevel: 4 });
  for (const [p, J] of parts.entries()) {
    const min = J.map(j => larg(j, ts)), vou = J.map((j, i) => Math.max(min[i], tout[j] * ts + pas)), sm = min.reduce((a, b) => a + b, 0), sv = vou.reduce((a, b) => a + b, 0); let W;
    if (sm >= c.l) W = min.map(x => x * c.l / sm); else if (sv <= c.l) { const k = c.l / sv; W = vou.map(x => x * k) } else W = min.map((x, i) => x + (vou[i] - x) * (c.l - sm) / (sv - sm)); W = W.map(x => Math.max(6, x - pas));
    const body = []; for (const [i, r] of G.entries()) { const R = []; for (const j of J) { const q = r[j]; if (!q || q.suite) { R.push({ text: '' }); continue } const x = q.x, h = i < te, s = tx(x), bg = h ? null : coul(styl(x).backgroundColor) || coul(styl(L[i]).backgroundColor), fc = h ? BLEU : bg && bg.l < 250 ? bg.h : x.tagName === 'TH' ? '#eef1f8' : null, cl = !h && s.length > 24 || !h && j === 0 && !/^[-−+]?[\d ,.]+$/.test(s) || x.classList.contains('l'), l = q.cs > 1 ? J.slice(J.indexOf(j), J.indexOf(j) + q.cs).reduce((a, _, z) => a + W[J.indexOf(j) + z] + pas, -pas) : W[J.indexOf(j)];
      const b = await blocs(x, { t: ts, l, cell: true, al: cl ? 'left' : 'center', f: h || x.tagName === 'TH' ? { bold: true } : {} }); if (h) (function blanc(o) { if (Array.isArray(o)) o.forEach(blanc); else if (o && typeof o === 'object') { if (o.color) delete o.color; for (const z of ['text', 'stack', 'ul', 'ol']) if (typeof o[z] === 'object') blanc(o[z]) } })(b);
      const sombre = h || bg && bg.l < 110; R.push({ stack: b.length ? b : [{ text: ' ', fontSize: ts }], ...(fc ? { fillColor: fc } : {}), ...(sombre ? { color: '#ffffff' } : {}), ...(q.cs > 1 && J.length === n ? { colSpan: q.cs } : {}), ...(q.rs > 1 ? { rowSpan: q.rs } : {}) }) } body.push(R) }
    if (p) out.push({ text: 'Suite du tableau', italics: true, color: GRIS, fontSize: ts, margin: [0, 2, 0, 2], headlineLevel: 4 });
    const court = !c.cell && L.length <= 12 && !t.querySelector('svg,img'), tb = { table: { headerRows: te, keepWithHeaderRows: te ? 1 : 0, dontBreakRows: L.length > 1 && !t.querySelector('svg,img'), widths: W, body }, layout: { hLineWidth: () => .5, vLineWidth: () => .5, hLineColor: () => '#c3c9d6', vLineColor: () => '#c3c9d6', paddingLeft: () => 4, paddingRight: () => 4, paddingTop: () => 2.5, paddingBottom: () => 2 }, margin: [0, 3, 0, c.cell ? 2 : 10] }; out.push(court ? { stack: [tb], unbreakable: true } : tb);
  }
  return out;
}

/* ---- fichier ---- */
const nomF = s => (String(s).normalize('NFC').replace(/[\\/:*?"<>|\x00-\x1f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 100) || 'document').replace(/\.pdf$/i, '') + '.pdf';
const donne = (blob, nom) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nom; a.style.display = 'none'; document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove() }, 60000) };
const fabrique = async def => { const { vfs, fonts } = await charge(); return new Promise((ok, ko) => { try { window.pdfMake.createPdf(def, null, fonts, vfs).getBlob(ok) } catch (e) { ko(e) } setTimeout(() => ko(Error('trop long')), 120000) }) };
/* un titre ne reste jamais seul en bas de page : il est lié au bloc qui le suit quand ce bloc est court */
const poids = b => b.image ? 0 : b.table ? b.table.body.length > 12 ? 9e9 : 1 : b.text ? typeof b.text === 'string' ? b.text.length : longueur(b.text) : (b.ul || b.ol) ? (b.ul || b.ol).length > 7 ? 9e9 : 1 : b.stack ? b.stack.reduce((a, x) => a + poids(x), 0) : 1;
function lie(L) { const o = []; for (let i = 0; i < L.length; i++) { if (!L[i].headlineLevel) { o.push(L[i]); continue } let j = i; while (j < L.length && L[j].headlineLevel) j++; const s = L[j]; if (s && poids(s) < 1300) { const g = L.slice(i, j + 1); g.forEach(x => { delete x.headlineLevel; delete x.unbreakable }); if (g.length < 7) o.push({ stack: g, unbreakable: true }); else o.push(...g); i = j } else o.push(L[i]) } return o }
async function document_(html, titre) {
  const s = document.createElement('div'); s.style.cssText = 'position:fixed;left:-9999px;top:0;width:760px;color-scheme:light;background:#fff;color:#111'; const R = styl(document.documentElement); for (const k of ['--bg', '--ink', '--mute', '--paper', '--line', '--card', '--mark', '--acc', '--acc2']) s.style.setProperty(k, R.getPropertyValue(k));
  s.innerHTML = html; s.querySelectorAll('details').forEach(d => { d.open = true }); document.body.append(s); let content; const lg = await leLogo(), t = net(titre).trim();
  try { await Promise.all([...s.querySelectorAll('img')].map(i => i.decode().catch(() => { }))); content = await blocs(s, { t: 11.5, l: LARG }) } finally { s.remove() }
  if (!content.length) throw Error('document vide'); content = lie(content);
  const st = (fontSize, h, b, x) => ({ fontSize, bold: true, color: BLEU, margin: [0, h, 0, b], lineHeight: 1.1, ...x });
  return { pageSize: 'A4', pageMargins: [57, 84, 57, 60], info: { title: t, author: 'RJC MentorHub', creator: 'RJC MentorHub' }, content, defaultStyle: { font: 'Serif', fontSize: 11.5, lineHeight: 1.22, color: '#15181f' },
    styles: { h1: st(20, 0, 5), h2: st(14.5, 13, 3), h3: st(12.5, 8, 4), h4: st(11.5, 6, 3, { color: '#33415f' }) },
    header: { margin: [57, 22, 57, 0], stack: [{ columns: [{ text: morceaux(t.length > 80 ? t.slice(0, 78) + '…' : t, { fontSize: 9 }), color: GRIS, fontSize: 9, margin: [0, 22, 0, 0] }, lg ? { image: lg.url, fit: [90, 38], width: 90, alignment: 'right' } : { text: 'RJC MentorHub', alignment: 'right', bold: true }] }, { canvas: [{ type: 'line', x1: 0, y1: 4, x2: LARG, y2: 4, lineWidth: 1, lineColor: OR }] }] },
    footer: (p, n) => ({ margin: [57, 18, 57, 0], columns: [{ text: 'RJC MentorHub', color: GRIS, fontSize: 9 }, { text: `Page ${p} sur ${n}`, alignment: 'right', color: GRIS, fontSize: 9 }] }),
    pageBreakBefore: (o, page, apres) => !!o.headlineLevel && !!o.text && o.pageNumbers.length === 1 && apres.length > 0 && !page.some(x => !x.headlineLevel && (x.text || x.table || x.image || x.ul || x.ol || x.stack)) };
}
/* dit : où écrire l'avancement ; sans lui, un petit message s'affiche en bas de l'écran */
const bulle = () => { let b = document.getElementById('rjPdfDit'); if (!b) { b = document.createElement('div'); b.id = 'rjPdfDit'; b.setAttribute('role', 'status'); b.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:9999;max-width:90vw;padding:12px 20px;border-radius:14px;background:#0d1b42;color:#fff;font-weight:600;box-shadow:0 12px 30px -10px rgba(0,0,0,.5)'; document.body.append(b) } let t; return x => { b.textContent = x; b.style.display = 'block'; clearTimeout(t); t = setTimeout(() => { b.style.display = 'none' }, /^Prépa/.test(x) ? 120000 : 5000) } };
let encours = false;
async function lance(fait, nom, dit) {
  dit ||= bulle(); if (encours) return false; encours = true; dit('Préparation du PDF…');
  try { await new Promise(r => setTimeout(r, 30)); const b = await fabrique(await fait()); donne(b, nomF(nom)); dit('✓ Le PDF est téléchargé. Il est dans votre dossier Téléchargements.'); return true }
  catch (e) { console.warn('PDF', e); dit('Le PDF n\'a pas pu être préparé. Vérifiez votre connexion, puis réessayez.'); return false } finally { encours = false }
}
window.rjPdf = (html, titre, { fichier, dit } = {}) => lance(() => document_(html, titre), fichier || titre, dit);
window.rjPdf.attestation = (nom, dit) => lance(async () => {
  const lg = await leLogo(), W = 841.89, H = 595.28, d = new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
  return { pageSize: 'A4', pageOrientation: 'landscape', pageMargins: [90, 78, 90, 60], info: { title: 'Attestation d\'auto-formation', author: 'RJC MentorHub' }, defaultStyle: { font: 'Serif', alignment: 'center', color: '#15181f', lineHeight: 1.25 },
    background: { canvas: [{ type: 'rect', x: 22, y: 22, w: W - 44, h: H - 44, lineWidth: 5, lineColor: BLEU }, { type: 'rect', x: 33, y: 33, w: W - 66, h: H - 66, lineWidth: 1.6, lineColor: OR }] },
    content: [lg ? { image: lg.url, fit: [170, 78], margin: [0, 12, 0, 26] } : {}, { text: 'Attestation d\'auto-formation', fontSize: 34, bold: true, color: BLEU }, { canvas: [{ type: 'line', x1: 0, y1: 0, x2: 120, y2: 0, lineWidth: 2.5, lineColor: OR }], alignment: 'center', margin: [0, 8, 0, 24] }, { text: 'décernée à', fontSize: 16, italics: true, color: GRIS }, { text: net(nom), fontSize: 30, bold: true, margin: [0, 8, 0, 14] }, { text: 'pour avoir validé les 8 modules du parcours de méthodologie de la recherche.', fontSize: 16, margin: [40, 0, 40, 34] }, { text: `Délivrée en ligne le ${d}`, fontSize: 13, color: GRIS }, { text: 'RJC MentorHub', fontSize: 15, bold: true, color: BLEU, margin: [0, 4, 0, 0] }] } }, 'Attestation d\'auto-formation', dit);
})();

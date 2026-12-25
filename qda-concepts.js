/* RJC MentorHub, studio qualitatif : explorer un, deux ou trois concepts.
   Rassemble les mots de la même famille et de sens voisin, les classe du plus proche au plus éloigné,
   montre ce que les concepts ont en commun et prépare la recherche de travaux.
   Sources : Wiktionnaire (libre, sans IA) et assistant IA. */
const XNT = ['Même famille', 'Synonyme', 'Sens voisin', 'Plus précis', 'Plus large', 'Thème lié', 'Contraire'];
const XNL = [[80, 'Très proche'], [60, 'Proche'], [40, 'Voisin'], [0, 'Éloigné']], xnLv = s => XNL.findIndex(l => s >= l[0]);
const XNC = ['#3B66C4', '#1F9A94', '#D9962B'];
const xnD = () => QD.con ??= { c: ['', '', ''], W: [], g: 'nuage', t: '', n: '60' };
const xnC = () => xnD().c.map((c, i) => [c.trim(), i]).filter(x => x[0]);
const xnKeep = () => { const D = xnD(); return D.W.filter(w => w.k !== 0 && (!D.t || w.r === D.t)).sort((a, b) => b.s - a.s).slice(0, +D.n || 60) };
/* un mot déjà trouvé garde sa meilleure note et gagne le concept et la source */
function xnAdd(L) {
  const D = xnD(), own = new Set(D.c.map(c => norm(c.trim()))); let n = 0;
  L.forEach(x => {
    const w = String(x.w || '').replace(/\s+/g, ' ').trim(), k = norm(w), cs = (x.c || []).filter(i => D.c[i]?.trim()); if (w.length < 2 || w.length > 60 || own.has(k) || !cs.length) return; const s = Math.max(1, Math.min(100, Math.round(+x.s) || 40)), r = XNT.includes(x.r) ? x.r : 'Thème lié'; const o = D.W.find(y => norm(y.w) === k);
    if (o) { o.c = [...new Set([...o.c, ...cs])].sort(); if (s > o.s && x.o !== o.o) { o.s = s; o.r = r } o.en ||= String(x.en || '').slice(0, 60); if (!o.o.includes(x.o)) o.o += ', ' + x.o } else { D.W.push({ w, r, s, c: cs, en: String(x.en || '').slice(0, 60), o: x.o }); n++ }
  });
  return n;
}

/* ---------- Wiktionnaire ---------- */
const XNW = { synonymes: ['Synonyme', 92], 'variantes orthographiques': ['Synonyme', 95], variantes: ['Synonyme', 94], 'quasi-synonymes': ['Sens voisin', 80], 'dérivés': ['Même famille', 86], 'apparentés': ['Même famille', 82], hyponymes: ['Plus précis', 66], hyperonymes: ['Plus large', 60], vocabulaire: ['Thème lié', 48], antonymes: ['Contraire', 30] };
const XNA = { syn: 'synonymes', quasi: 'quasi-synonymes', 'q-syn': 'quasi-synonymes', drv: 'dérivés', 'dérivé': 'dérivés', app: 'apparentés', 'apparenté': 'apparentés', hypo: 'hyponymes', hyper: 'hyperonymes', voc: 'vocabulaire', 'vocabulaire apparenté': 'vocabulaire', ant: 'antonymes', synonyme: 'synonymes', antonyme: 'antonymes' };
/* « développement durable » contient le concept « développement » : c'est une notion plus précise */
const xnSub = (w, c) => { const f = x => ' ' + norm(x).replace(/[^a-z0-9]+/g, ' ').trim() + ' '; return f(w) !== f(c) && f(w).includes(f(c)) };
/* page « Thésaurus » : la première partie donne les noms équivalents, les suivantes s'éloignent peu à peu */
function xnThes(t, c) {
  const R = []; let k = -1, n = 0; t.split('\n').forEach(l => { if (/^==[^=]/.test(l)) { k++; n = 0; return } if (k < 0 || !/^[*:#]/.test(l) || R.length > 220) return; const m = l.match(/\[\[([^\]|#:]+)(?:#[^\]|]*)?(?:\|[^\]]*)?\]\]/); if (!m || norm(m[1]) === norm(c)) return; const w = m[1].trim(); R.push(xnSub(w, c) ? { w, r: 'Plus précis', s: 70 - Math.min(14, n * .5) } : k ? { w, r: 'Thème lié', s: Math.max(24, 62 - k * 3 - Math.min(10, n * .4)) } : { w, r: 'Synonyme', s: 90 - Math.min(16, n) }); n++ }); return R;
}
function xnParse(t, c) {
  const a = t.search(/^==\s*\{\{langue\|fr\}\}\s*==/m); if (a < 0) return []; let f = t.slice(a + 4); const z = f.search(/^==\s*\{\{langue\|/m); if (z > 0) f = f.slice(0, z); const R = []; let sec = '', n = 0;
  f.split('\n').forEach(l => {
    const h = l.match(/^=+\s*\{\{S\|([^|}]+)/); if (h) { const k = h[1].trim().toLowerCase(); sec = XNA[k] || k; n = 0; return }
    if (/^=+/.test(l)) { sec = ''; return }
    if (sec === 'traductions') { const m = l.match(/\{\{T\|en\}\}.*?\{\{trad[+-]*\|en\|([^|}]+)/); if (m && !R.en) R.en = m[1]; return }
    const q = XNW[sec]; if (!q || !/^[*:#]/.test(l) || R.length > 160) return;
    const clean = l.replace(/<!--.*?-->|<ref[^>]*>.*?<\/ref>|\{\{(source|réf|R)\|[^}]*\}\}/g, '');
    for (const m of clean.matchAll(/\[\[([^\]|#:]+)(?:#[^\]|]*)?(?:\|[^\]]*)?\]\]|\{\{(?:lien|l)\|([^|}]+)(?:\|(?:fr|lang=fr|conv|nom|adj|verbe)[^}]*)?\}\}/g)) { const w = (m[1] || m[2]).trim(); if (!w || w === w.toUpperCase() || /[=<>{}]/.test(w) || norm(w) === norm(c)) continue; R.push(xnSub(w, c) ? { w, r: 'Plus précis', s: 68 - Math.min(16, n * .4) } : { w, r: q[0], s: q[1] - Math.min(16, n * .6) }); n++ }
  });
  return R;
}
async function xnPages(T) { /* plusieurs pages en une seule demande */
  const r = await fetch('https://fr.wiktionary.org/w/api.php?' + new URLSearchParams({ action: 'query', prop: 'revisions', rvprop: 'content', rvslots: 'main', titles: T.join('|'), format: 'json', formatversion: '2', origin: '*' }), { signal: AbortSignal.timeout(9000), credentials: 'omit', referrerPolicy: 'no-referrer' }); if (!r.ok) throw 0;
  return Object.fromEntries(((await r.json()).query?.pages || []).map(p => [p.title, p.revisions?.[0]?.slots?.main?.content || '']));
}
async function xnWikt(c, i) {
  const w = c.toLowerCase(), th = 'Thésaurus:' + w + '/français', P = await xnPages([...new Set([w, c, th])]), L = xnParse(P[w] || P[c] || '', c), T = P[th] ? xnThes(P[th], c) : [], out = [...L, ...T];
  /* second degré : le contraire d'un contraire et le synonyme d'un synonyme sont des mots voisins */
  const A = out.filter(x => x.r === 'Contraire').slice(0, 4).map(x => x.w), Y = out.filter(x => x.r === 'Synonyme').sort((p, q) => q.s - p.s).slice(0, 5).map(x => x.w).filter(x => !A.includes(x));
  if (A.length + Y.length) try { const Q = await xnPages([...A, ...Y]), has = new Set([...out.map(x => norm(x.w)), norm(c)]), add = (x, r, s) => { const k = norm(x); if (has.has(k)) return; has.add(k); out.push({ w: x, r, s }) }; A.forEach((a, n) => xnParse(Q[a] || '', a).filter(x => x.r === 'Contraire').forEach((x, m) => add(x.w, 'Sens voisin', 78 - n * 2 - m))); Y.forEach((a, n) => xnParse(Q[a] || '', a).filter(x => x.r === 'Synonyme').slice(0, 8).forEach((x, m) => add(x.w, 'Sens voisin', 64 - n * 2 - m))) } catch { }
  return out.map(x => ({ ...x, c: [i], o: 'Wiktionnaire' }));
}

/* ---------- assistant IA ---------- */
async function xnAi() {
  const C = xnC(), q = QD.center || RL.P?.question || RL.P?.titre || '', many = C.length > 1; const j = await askJSON(`Tu aides un étudiant à explorer ${many ? 'des concepts' : 'un concept'} pour sa recherche documentaire. Concepts : ${C.map((c, i) => `${i + 1}. ${c[0]}`).join(' ; ')}.${q ? ` Sujet de la recherche : ${q}.` : ''}
Donne le plus possible de mots ou d'expressions réellement employés en français dans les travaux universitaires, du sens le plus proche au plus éloigné : mots de la même famille, synonymes, sens voisins, notions plus précises, notions plus larges, thèmes liés, et 2 ou 3 contraires. Exemple : pour « richesse », on trouve aussi des travaux sous « prospérité », « opulence », « patrimoine » ou « bien-être économique ».
${many ? `Environ 60 mots, dont au moins 18 qui relient deux concepts ou plus (indique alors tous leurs numéros).` : 'Environ 45 mots.'} N'invente ni auteur ni titre.
Réponds uniquement en JSON : {"mots":[{"mot":"...","relation":"une valeur parmi : ${XNT.join(' | ')}","proximite":nombre de 1 (éloigné) à 100 (presque le même sens),"concepts":[numéros],"anglais":"terme anglais utilisé dans les articles"}]}`);
  return (Array.isArray(j.mots) ? j.mots : []).map(m => ({ w: m.mot, r: XNT.find(t => norm(t) === norm(m.relation || '')) || 'Thème lié', s: m.proximite, en: m.anglais, c: (Array.isArray(m.concepts) ? m.concepts : [m.concepts ?? 1]).map(n => C[+n - 1]?.[1]).filter(i => i != null), o: 'IA' })).map(x => ({ ...x, c: x.c.length || C.length > 1 ? x.c : [C[0][1]] }));
}

/* ---------- graphiques ---------- */
const xnTx = (x, y, t, s, c, b) => `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" font-size="${s.toFixed(1)}" font-weight="${b ? 700 : 500}" fill="${c}">${esc(t)}</text>`;
const XNG = {
  nuage: ['☁️ Nuage : le plus proche au centre', () => { const C = xnC(); return xCloud([...C.map(c => [c[0], 220]), ...xnKeep().map(w => [w.w, w.s])], { n: 160, pal: xOv('npal', 'coul'), or: xOv('nor', 'm'), sh: xOv('nsh', 'ovale'), ff: xOv('nff', 'serif'), seed: xOv('nsd', '1'), pw: 1.6 }) }],
  cible: ['🎯 Cercles : du plus proche au plus éloigné', () => {
    const C = xnC(), W = 1000, H = 780, cx = W / 2, cy = H / 2, R = [125, 215, 300, 380], K = [9, 13, 16, 18], G = [[], [], [], []]; xnKeep().forEach(w => { const l = xnLv(w.s); if (G[l].length < K[l]) G[l].push(w) }); let b = ''; for (let i = 3; i >= 0; i--) b += `<ellipse cx="${cx}" cy="${cy}" rx="${R[i] * 1.28}" ry="${R[i]}" fill="${['#C9D7F5', '#DCE6FA', '#EBF1FC', '#F6F8FD'][i]}" stroke="#fff" stroke-width="2"/>`;
    const P = [{ x: cx, y: cy, w: 170, h: 26 * C.length + 14, f: 1 }]; G.forEach((g, l) => { const r = l ? (R[l] + R[l - 1]) / 2 : 92; g.forEach((w, i) => { const a = -Math.PI / 2 + (i + (l % 2) / 2) * 2 * Math.PI / g.length, s = [19, 17, 15.5, 14.5][l]; P.push({ x: cx + r * 1.28 * Math.cos(a), y: cy + r * Math.sin(a), w: w.w.length * s * .56 + 10, h: s + 7, s, o: w, l }) }) });
    for (let k = 0; k < 200; k++) { let mv = 0; for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) { const p = P[i], q = P[j], ox = (p.w + q.w) / 2 - Math.abs(p.x - q.x), oy = (p.h + q.h) / 2 - Math.abs(p.y - q.y); if (ox <= 0 || oy <= 0) continue; mv = 1; const v = ox < oy ? 'x' : 'y', d = Math.min(ox, oy) / (p.f || q.f ? 1 : 2) + .2, g = p[v] < q[v] || p[v] === q[v] && i % 2 ? 1 : -1; if (!p.f) p[v] -= g * d; if (!q.f) q[v] += g * d } P.forEach(p => { p.x = Math.max(p.w / 2 + 4, Math.min(W - p.w / 2 - 4, p.x)); p.y = Math.max(16, Math.min(H - 14, p.y)) }); if (!mv) break }
    b += `<rect x="${cx - 88}" y="${cy - 13 * C.length - 8}" width="176" height="${26 * C.length + 16}" rx="14" fill="#0D1B42"/>` + C.map((c, i) => xnTx(cx, cy + (i - (C.length - 1) / 2) * 26 + 6, c[0].slice(0, 22), 17, '#fff', 1)).join('');
    b += P.slice(1).map(p => xnTx(p.x, p.y + p.s * .34, p.o.w, p.s, '#0D1B42', p.l === 0)).join('') + XNL.map((l, i) => `<rect x="${14}" y="${14 + i * 21}" width="13" height="13" rx="3" fill="${['#C9D7F5', '#DCE6FA', '#EBF1FC', '#F6F8FD'][i]}" stroke="#A9B8D6"/><text x="34" y="${25 + i * 21}" font-size="12.5" fill="#0D1B42">${l[1]}</text>`).join(''); const m = xnKeep().length - (P.length - 1); return qSvg(W, H, b) + (m > 0 ? xNone(`${m} mot(s) de plus dans le tableau.`) : '');
  }],
  commun: ['🔗 Ce que les concepts ont en commun', () => {
    const C = xnC(), W = 960, L = xnKeep(); if (C.length < 2) return xNone('Écrivez au moins deux concepts pour voir ce qui les relie.');
    const Z = C.length === 2 ? [[330, 300, 270], [630, 300, 270]] : [[360, 270, 235], [600, 270, 235], [480, 480, 235]], H = C.length === 2 ? 600 : 740; const S = C.length === 2 ? { 1: [195, 300, 14, 24], 2: [765, 300, 14, 24], 3: [480, 300, 15, 22] } : { 1: [225, 225, 9, 22], 2: [735, 225, 9, 22], 4: [480, 610, 6, 26], 3: [480, 165, 5, 20], 5: [345, 415, 5, 20], 6: [615, 415, 5, 20], 7: [480, 345, 6, 20] };
    let b = Z.map((z, i) => `<circle cx="${z[0]}" cy="${z[1]}" r="${z[2]}" fill="${XNC[i]}" fill-opacity=".14" stroke="${XNC[i]}" stroke-width="2"/>`).join(''); const T = C.length === 2 ? [[200, 95], [760, 95]] : [[225, 95], [735, 95], [480, 708]]; const G = {}; L.forEach(w => { const m = C.reduce((s, c, i) => s + (w.c.includes(c[1]) ? 1 << i : 0), 0); if (m) (G[m] ??= []).push(w) }); let hid = 0;
    Object.entries(G).forEach(([m, g]) => { const [x, y, n, k] = S[m], t = g.slice(0, n); hid += g.length - t.length; t.forEach((w, i) => b += xnTx(x, y + (i - (t.length - 1) / 2) * 21 + 4, w.w.length > k ? w.w.slice(0, k - 1) + '…' : w.w, 12 + w.s / 100 * 3, '#0D1B42', !Number.isInteger(Math.log2(+m)))) }); b += C.map((c, i) => { const w = c[0].slice(0, 26).length * 9.6 + 24; return `<rect x="${T[i][0] - w / 2}" y="${T[i][1] - 18}" width="${w}" height="30" rx="15" fill="#0D1B42"/>` + xnTx(T[i][0], T[i][1] + 3, c[0].slice(0, 26), 16, '#fff', 1) }).join('');
    const co = L.filter(w => w.c.length > 1); return qSvg(W, H, b) + (co.length ? `<p><b>En commun (${co.length}) :</b> ${esc(co.map(w => w.w).join(', '))}.</p>` : '<p>Aucun mot commun trouvé pour l\'instant : lancez aussi la recherche avec l\'IA, ou ajoutez vos propres mots.</p>') + (hid ? xNone(`${hid} mot(s) de plus dans le tableau.`) : '');
  }],
  barres: ['📊 Barres de proximité', () => xC.hbar(xnKeep().slice(0, 30).map(w => [w.w, w.s]))]
};

/* ---------- écran ---------- */
function xnR() {
  const D = xnD(), B = X$('qd-con');
  B.innerHTML = `<div class="card"><h3 style="margin:0 0 4px">Explorer mes concepts</h3><p class="small mute" style="margin:0 0 10px">Écrivez 1 à 3 mots : vous recevez les mots de la même famille et de sens voisin, du plus proche au plus éloigné, pour trouver plus de travaux.</p><div class="grid">${[0, 1, 2].map(i => xIn('xnc' + i, 'Concept ' + (i + 1) + (i ? ' (facultatif)' : ''), D.c[i], ['richesse', 'développement', 'agriculture'][i])).join('')}</div>
<div class="row" style="gap:6px;margin-top:12px"><button type="button" class="btn sm" data-xn="go">Trouver les mots</button><button type="button" class="btn ghost sm" data-xn="dic">Dictionnaire seulement</button>${D.W.length ? '<button type="button" class="btn ghost sm" data-xn="raz">Tout effacer</button>' : ''}<span class="small mute" id="xnM" role="status"></span></div></div><div id="xnO"></div>`; xnDraw();
}
function xnDraw() {
  const D = xnD(), z = X$('xnO'); if (!z) return; if (!D.W.length) { z.innerHTML = ''; return } if (!XNG[D.g] || D.g === 'commun' && xnC().length < 2) D.g = 'nuage'; const L = D.W.slice().sort((a, b) => b.s - a.s), C = xnC();
  z.innerHTML = `<div class="card" style="margin-top:14px"><div class="grid">${xSel('xng', 'Graphique', Object.entries(XNG).filter(([k]) => k !== 'commun' || C.length > 1).map(([k, v]) => [k, v[0]]), D.g)}${xSel('xnt', 'Mots à montrer', [['', 'Tous les liens'], ...XNT.map(t => [t, t])], D.t)}${xSel('xnn', 'Nombre de mots', ['20', '40', '60', '100', '150'].map(x => [x, x]), String(D.n))}${D.g === 'nuage' ? xSel('xo_npal', 'Couleurs', Object.entries(xPalN).map(([k, v]) => [k, v[0]]), xOv('npal', 'coul')) + xSel('xo_nor', 'Sens des mots', [['m', 'Horizontal et vertical'], ['h', 'Horizontal'], ['v', 'Beaucoup de verticaux']], xOv('nor', 'm')) + xSel('xo_nsd', 'Disposition', ['1', '2', '3', '4', '5', '6'].map(x => [x, 'Modèle ' + x]), xOv('nsd', '1')) : ''}</div></div>
<div id="xnG" style="margin-top:14px"></div>
<div class="card" style="margin-top:14px"><h3 style="margin:0 0 4px">Chercher des travaux avec ces mots</h3><p class="small mute" style="margin:0 0 8px">Décochez les mots inutiles dans la liste, puis choisissez.</p><div class="row" style="gap:6px"><button type="button" class="btn sm" data-xn="eq">Équation en français →</button><button type="button" class="btn ghost sm" data-xn="eqen">Équation en anglais →</button><button type="button" class="btn ghost sm" data-xn="site">Sur la plateforme</button><button type="button" class="btn ghost sm" data-xn="meth">Vers l'analyse conceptuelle</button></div><div id="xnS"></div></div>
<details class="acc" style="margin-top:14px"><summary><span>📋 Liste des mots <span class="pill">${L.length}</span></span></summary><div class="acclist"><div class="row" style="gap:6px;margin-bottom:8px"><label for="xnw" class="sr">Ajouter un mot</label><input id="xnw" placeholder="Ajouter un mot" style="max-width:220px"><button type="button" class="btn ghost sm" data-xn="add">+ Mot</button></div>${xTab(['Garder', 'Mot', 'Lien', 'Proximité', ...(C.length > 1 ? ['Concepts'] : []), 'Anglais', 'Source', ''], L.map((w, i) => { const id = D.W.indexOf(w); return [{ h: `<input type="checkbox" data-xnk="${id}" aria-label="Garder ${esc(w.w)}"${w.k === 0 ? '' : ' checked'} style="width:18px;height:18px">` }, w.w, w.r, `${w.s} · ${XNL[xnLv(w.s)][1]}`, ...(C.length > 1 ? [w.c.map(c => D.c[c]).filter(Boolean).join(', ')] : []), w.en || '', w.o, { h: `<a href="https://scholar.google.com/scholar?q=${encodeURIComponent(qt(w.w))}" target="_blank" rel="noopener">Travaux ↗</a>` }] }))}<p class="small mute">La proximité est un ordre indicatif : elle vient du type de lien dans le dictionnaire, ou de l'estimation de l'IA. Vérifiez chaque mot avant de l'utiliser.</p></div></details>`; xnFig();
}
const xnTitle = () => 'Concepts voisins : ' + xnC().map(c => c[0]).join(', ');
function xnFig() { const D = xnD(), z = X$('xnG'); if (!z) return; const K = xnKeep(); z.innerHTML = K.length ? xRes(xnTitle(), XNG[D.g][1]() + `<details class="acc"><summary>Voir les mots par degré</summary><div class="acclist">${XNL.map((l, i) => [l[1], K.filter(w => xnLv(w.s) === i).map(w => w.w)]).filter(x => x[1].length).map(x => `<p><b>${x[0]} :</b> ${esc(x[1].join(', '))}.</p>`).join('')}</div></details>`) : xNone('Aucun mot de ce type.') }
let xnBusy = 0;
async function xnRun(ai) {
  if (xnBusy) return; const D = xnD(), say = t => { if (X$('xnM')) X$('xnM').textContent = t }; const N = [0, 1, 2].map(i => X$('xnc' + i).value.trim()); if (!N.some(Boolean)) { say('Écrivez au moins un mot.'); return }
  if (N.some((c, i) => norm(c) !== norm(D.c[i]))) D.W = D.W.filter(w => w.o === 'Moi').map(w => ({ ...w, c: w.c.filter(i => N[i]) })).filter(w => w.c.length); D.c = N; xnBusy = 1; const C = xnC(), T = []; let bad = [];
  say('Recherche dans le dictionnaire' + (ai ? ' et avec l\'IA' : '') + '…'); const show = () => { if (QD.con === D && !X$('qd-con').classList.contains('hide')) { xnR(); say('Recherche en cours…') } };
  const dic = Promise.allSettled(C.flatMap(([c, i]) => c.includes(' ') ? [xnWikt(c, i), ...c.split(/\s+/).filter(w => w.length > 3 && !STOP.has(w.toLowerCase())).slice(0, 2).map(w => xnWikt(w, i).then(L => L.map(x => ({ ...x, s: x.s * .75 }))))] : [xnWikt(c, i)])).then(R => { const L = R.flatMap(r => r.status === 'fulfilled' ? r.value : []); if (R.every(r => r.status === 'rejected')) bad.push('le dictionnaire ne répond pas'); xnAdd(L); if (L.length) show() });
  if (ai) T.push(xnAi().then(L => { if (!L.length) throw 0; xnAdd(L) }).catch(x => bad.push(x?.code === 'na' ? 'l\'IA demande un compte connecté' : 'l\'IA n\'a pas répondu, réessayez'))); await Promise.all([dic, ...T]); xnBusy = 0; if (QD.con !== D) return; qdT(); xnR();
  say(`${D.W.length ? `✓ ${D.W.length} mots.` : 'Aucun mot trouvé : vérifiez l\'orthographe ou essayez le singulier.'}${bad.length ? ' ' + bad.join(' ; ').replace(/^./, c => c.toUpperCase()) + '.' : ''}`); if (D.W.length) xAuto(X$('xnG'));
}
function xnEq(en) { /* un groupe par concept : le concept et ses mots proches gardés, sans les contraires */
  const D = xnD(), K = D.W.filter(w => w.k !== 0 && w.r !== 'Contraire').sort((a, b) => b.s - a.s); if (en && !K.some(w => w.en)) { X$('xnM').textContent = 'Pas encore de termes anglais : lancez « Trouver les mots » avec l\'IA.'; X$('xnM').scrollIntoView({ block: 'center' }); return }
  $('#eqRows').innerHTML = ''; xnC().forEach(([c, i]) => { const L = [...new Set(K.filter(w => w.c.includes(i) && w.s >= 55).map(w => en ? w.en : w.w).filter(Boolean))].slice(0, 9); if (en) eqAddRow(L[0] || '', L.slice(1).join(', ')); else eqAddRow(c, L.join(', ')) }); eqBuild(); labGo('eq');
}
function xnSite() {
  const W = [...xnC().map(c => c[0]), ...xnD().W.filter(w => w.k !== 0 && w.r !== 'Contraire' && w.s >= 40).map(w => w.w)].map(w => norm(w)).filter(w => w.length > 3), hit = o => { const t = ' ' + norm([o.titre, o.resume, o.mots, o.domaine].filter(x => typeof x === 'string').join(' ')).replace(/[^a-z0-9]+/g, ' ') + ' '; return W.filter(w => t.includes(' ' + w.replace(/[^a-z0-9]+/g, ' ')) ) };
  const R = [...pubs.map(p => ['pub', p]), ...bib.map(p => ['bib', p])].map(([k, p]) => [k, p, new Set(hit(p))]).filter(x => x[2].size).sort((a, b) => b[2].size - a[2].size).slice(0, 25);
  X$('xnS').innerHTML = R.length ? `<div style="margin-top:12px">${R.map(([k, p, h]) => `<div class="rlsrc"><div><b>${esc(p.titre)}</b><br><span class="small mute">${esc([k === 'pub' ? 'Publications' : 'Bibliothèque', p.auteur || p.auteurs, p.annee].filter(Boolean).join(' · '))} · contient : ${esc([...h].slice(0, 4).join(', '))}</span></div><button type="button" class="btn ghost sm" data-pj="${k}:${esc(p._id)}">➕ Au projet</button></div>`).join('')}</div>` : xNone('Aucun travail de la plateforme ne contient ces mots : essayez l\'équation de recherche.');
}
{
  const B = X$('qd-con');
  B.addEventListener('click', e => {
    const k = e.target.closest('[data-xn]')?.dataset.xn; if (!k) return; const D = xnD();
    if (k === 'go') xnRun(1); else if (k === 'dic') xnRun(0); else if (k === 'raz') { const b = e.target.closest('button'); if (b.dataset.c !== '1') { b.dataset.c = '1'; b.textContent = 'Effacer tous les mots ?'; return } QD.con = null; xnR(); qdT() }
    else if (k === 'add') { const w = X$('xnw').value.trim(); if (w) { xnAdd([{ w, r: 'Sens voisin', s: 70, c: [xnC()[0]?.[1] ?? 0], o: 'Moi' }]); const op = 1; xnDraw(); B.querySelector('details.acc:last-of-type').open = !!op; qdT() } }
    else if (k === 'eq') xnEq(0); else if (k === 'eqen') xnEq(1); else if (k === 'site') xnSite();
    else if (k === 'meth') { const M = xmD('conc'), K = xnKeep(); if (!String(M.f[0] || '').trim()) M.f[0] = xnC().map(c => c[0]).join(', '); const old = xFill('conc', 1), has = new Set(old.map(r => norm(r.n || ''))); M.f[1] = [...old, ...[...xnC().map(c => ({ w: c[0], s: 100 })), ...K.slice(0, 40)].filter(w => !has.has(norm(w.w))).map(w => ({ n: w.w, p: String(w.s), x: w.r || 'Concept de départ' }))]; xmK = 'conc'; xmS = 1; qdT(); xGo('meth') }
  });
  B.addEventListener('keydown', e => { if (e.key !== 'Enter') return; if (/^xnc\d$/.test(e.target.id)) { e.preventDefault(); xnRun(1) } else if (e.target.id === 'xnw') { e.preventDefault(); B.querySelector('[data-xn="add"]').click() } });
  B.addEventListener('change', e => { const t = e.target, D = xnD(); if (t.dataset.xnk != null) { D.W[+t.dataset.xnk].k = t.checked ? 1 : 0; xnFig(); qdT(); return } if (t.id === 'xng') D.g = t.value; else if (t.id === 'xnt') D.t = t.value; else if (t.id === 'xnn') D.n = t.value; else if (t.id.startsWith('xo_')) xO[t.id.slice(3)] = t.value; else return; xnDraw(); qdT() });
  /* depuis l'équation de recherche : les concepts déjà écrits passent dans l'explorateur */
  document.addEventListener('click', e => { if (!e.target.closest('[data-xneq]')) return; const L = eqRows().map(r => r[0]).filter(Boolean).slice(0, 3), D = xnD(); if (L.length && L.join('|') !== D.c.filter(Boolean).join('|')) { D.c = [0, 1, 2].map(i => L[i] || ''); D.W = [] } labGo('qda'); xGo('con') });
}

/* ---------- concepts d'un texte ou d'un discours, repérés par l'IA et comptés par le studio ---------- */
const xnKey = () => QD.docs.map(d => d.id + d.t.length).join() + (xO.code || ''); let xnTc = null;
function xnText() {
  if (xnTc?.k === xnKey()) { const N = QD.docs.map(d => ' ' + norm(d.t).replace(/[^a-z0-9]+/g, ' ') + ' '); return xnTc.L.map(c => { const re = new RegExp(' (?:' + c.m.slice().sort((a, b) => b.length - a.length).join('|') + ')(?= )', 'g'); return [c.n, N.reduce((a, t) => a + (t.match(re) || []).length, 0)] }).filter(x => x[1]) }
  const k = xnKey(); askJSON(`Lis ce corpus et repère de 15 à 40 concepts ou idées importantes. Pour chacun, donne un nom court et les mots ou expressions exacts du texte qui l'expriment (avec leurs formes au pluriel ou conjuguées si elles sont dans le texte). Un mot ne sert qu'à un seul concept. Réponds uniquement en JSON : {"concepts":[{"nom":"...","mots":["..."]}]}\n\nCorpus :\n${xCorpusTxt(16000)}`).then(j => { const vu = new Set(); xnTc = { k, L: (j.concepts || []).map(c => ({ n: String(c.nom || '').slice(0, 34), m: [...new Set((c.mots || []).map(w => norm(String(w)).replace(/[^a-z0-9]+/g, ' ').trim()))].filter(w => w && !vu.has(w) && vu.add(w)) })).filter(c => c.n && c.m.length) }; if (xTk === 'nuage' && xNsrc() === 'ia') xtRun(1) }).catch(() => { if (X$('xtO')) X$('xtO').innerHTML = '<p class="err">L\'IA n\'a pas répondu. Choisissez « Mots et expressions du texte », qui marche sans IA.</p>' });
  throw 'L\'IA repère les concepts du texte…';
}
/* mots et expressions de 2 ou 3 mots, sans IA : une expression commence et finit par un mot plein */
function xnExpr() {
  const L = xLex('doc'), mn = +xOv('min', 2), E = new Map(), W = new Map(L.F); L.U.forEach(u => { for (let i = 0; i < u.k.length; i++) for (const n of [2, 3]) { const g = u.k.slice(i, i + n); if (g.length < n || g[0].x || g.at(-1).x || n === 3 && !g[1].x) continue; const raw = u.t.slice(g[0].a, g.at(-1).b); if (/[.!?;:,\n]/.test(raw)) continue; const k = g.map(t => t.k).join(' '), o = E.get(k) || { n: 0, w: raw.toLowerCase(), p: [g[0].k, g.at(-1).k] }; o.n++; E.set(k, o) } });
  const X = [...E.values()].filter(o => o.n >= Math.max(2, mn)); X.forEach(o => o.p.forEach(k => W.set(k, (W.get(k) || 0) - o.n))); return [...X.map(o => [o.w, o.n]), ...[...W].filter(x => x[1] >= mn).map(([k, n]) => [L.lab(k), n])];
}

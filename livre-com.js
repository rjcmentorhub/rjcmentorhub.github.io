/* RJC MentorHub : commentaires dans le document ouvert en livre.
   monte(L, C) ; L : pont du lecteur (livre.js) ; C : {liste() → commentaires, ajoute(n), retire(id), traite(id, oui), moi, ecrire}.
   Un commentaire : {id, role: 'ia' | 'etudiant' | 'encadreur', nom, mien, at, c, q (passage), p (page), m ([premier mot, dernier mot]), x, y, w, h (fractions de la page), re (réponse à), fait}. */
window.rjCom = (() => {
const CSS = `
.lv-p{width:350px;flex:none;display:flex;flex-direction:column;min-height:0;background:var(--card);border-left:1px solid var(--line)}
.lv-p[hidden]{display:none}.lv-p .hd{padding:12px;border-bottom:1px solid var(--line);display:grid;gap:10px}.lv-p .ls{flex:1;min-height:0;overflow:auto;padding:12px}
.lv-p .btn{width:100%}.lv-p textarea{min-height:92px;font-size:15px;margin:8px 0}
.lv-c{border:1.5px solid var(--line);border-radius:12px;padding:10px 12px;margin:0 0 10px;font-size:15px;cursor:pointer;overflow-wrap:anywhere}
.lv-c.on{border-color:var(--acc)}.lv-c.fait>:not(.t){opacity:.55}
.lv-c .t{display:flex;align-items:center;gap:7px;flex-wrap:wrap;font-size:13px;color:var(--mute)}.lv-c .t b{color:var(--ink);font-size:14px}
.lv-n{display:inline-flex;align-items:center;justify-content:center;min-width:22px;height:22px;padding:0 5px;border-radius:11px;background:var(--k);color:#fff;font:700 12px Outfit,sans-serif}
.lv-c q{display:block;margin:6px 0 0;font-size:13px;color:var(--mute);border-left:3px solid var(--k);padding-left:8px;quotes:none}.lv-c p{margin:6px 0 0;white-space:pre-wrap}
.lv-re{border-top:1px solid var(--line);margin-top:8px;padding-top:8px}
.lv-c .a{display:flex;flex-wrap:wrap;gap:2px 12px;margin-top:6px}.lv-c .a button{border:0;background:none;padding:6px 0;font:600 13px Outfit,sans-serif;color:var(--acc2);cursor:pointer}
.ia{--k:#5b6684;--f:rgba(91,102,132,.22)}.etudiant{--k:#1f6fb2;--f:rgba(31,111,178,.22)}.encadreur{--k:#c8402b;--f:rgba(255,184,77,.42)}
.lv-mk{position:absolute;padding:0;border:0;background:var(--f);cursor:pointer;z-index:2;border-radius:2px;mix-blend-mode:multiply}.lv-mk.on{box-shadow:0 0 0 2px var(--k)}.lv-mk.zone{border:2px solid var(--k)}
.lv-mk.pin{mix-blend-mode:normal;background:var(--k);color:#fff;min-width:22px;height:22px;padding:0 5px;border-radius:11px;font:700 12px/22px Outfit,sans-serif;transform:translate(-50%,-70%);z-index:3;box-shadow:0 1px 4px rgba(0,0,0,.3)}
.lv-mk.fait{opacity:.35}.lv-mk.essai{background:rgba(255,184,77,.5);pointer-events:none}
#lv.pose .lv-i{cursor:crosshair}#lv.pose .lv-book,#lv.pose .lv-col{touch-action:none}#lv.pose .lv-mk:not(.essai){pointer-events:none}
@media(max-width:760px){.lv-corps{flex-direction:column}.lv-p{width:auto;height:46%;border-left:0;border-top:1px solid var(--line)}#lv.pose .lv-p{height:auto}#lv.pose .lv-p .ls{display:none}}`;
const ROLE = { ia: 'Commentaire automatique', etudiant: 'Étudiant', encadreur: 'Encadreur' };
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e };
const bout = (x, f) => { const b = el('button', '', x); b.type = 'button'; b.onclick = e => { e.stopPropagation(); f(b) }; return b };

function monte(L, C) {
  if (!document.getElementById('lvcCss')) { const s = el('style', '', CSS); s.id = 'lvcCss'; document.head.append(s) }
  const P = el('aside', 'lv-p'), hd = el('div', 'hd'), ls = el('div', 'ls'), src = L.src, B = L.bouton; P.setAttribute('aria-label', 'Commentaires'); P.append(hd, ls); L.corps.append(P);
  let N = [], cur = null, pose = false, brouillon = null, rep = null, mort = false, tour = 0, IX = null;
  const etroit = () => innerWidth <= 760;
  const ouvre = o => { P.hidden = !o; B.setAttribute('aria-expanded', o) };
  B.classList.remove('hide'); B.onclick = () => { if (!P.hidden && pose) finPose(); ouvre(P.hidden) };

  /* ---- retrouver le passage ---- */
  const T = () => (src.flux ? src.tous().flat() : null);
  const net = t => textIdx([t]).s;
  function trouve(W, n, X) { // indices du premier et du dernier mot
    if (n.m && W[n.m[0]] && W[n.m[1]] && (!n.q || net(W.slice(n.m[0], n.m[1] + 1).map(x => x.t).join('')).startsWith(net(n.q).slice(0, 40)))) return n.m;
    const q = n.q && net(n.q); if (!q || q.length < 4) return null; X ??= textIdx(W.map(x => x.t));
    for (const w of [q, q.slice(0, 40)]) { const L = []; for (let i = X.s.indexOf(w); i >= 0 && L.length < 40; i = X.s.indexOf(w, i + 1)) L.push([X.at[i][0], X.at[i + w.length - 1][0]]); if (L.length) return n.y == null || src.flux ? L[0] : L.sort((a, b) => Math.abs(W[a[0]].y - n.y) - Math.abs(W[b[0]].y - n.y))[0] }
    return null }
  async function situe(n) { // page et rectangles, une ligne à la fois
    if (src.flux) { const W = T(); IX ??= textIdx(W.map(x => x.t)); const r = trouve(W, n, IX); if (r) { let p = 1; while (p < L.n && src.base(p + 1) <= r[0]) p++; const b = src.base(p), M = src.tous()[p - 1]; return { p, R: lignes(M.slice(r[0] - b, r[1] - b + 1)) } } if (n.role === 'ia') return null }
    if (!(n.p >= 1)) return null; const p = Math.min(n.p, L.n);
    if (!src.flux && n.q) { const W = await src.mots(p).catch(() => []), r = trouve(W, n); if (r) return { p, R: lignes(W.slice(r[0], r[1] + 1)) } }
    return n.x == null ? { p, R: [] } : { p, R: [{ x: n.x, y: n.y, w: n.w || 0, h: n.h || 0 }], zone: true } }
  function lignes(W) { const R = []; for (const w of W) { const d = R[R.length - 1]; if (d && Math.abs(d.y + d.h / 2 - w.y - w.h / 2) < Math.max(d.h, w.h) * .5 && w.x >= d.x - .01) { const b = Math.max(d.x + d.w, w.x + w.w), k = Math.max(d.y + d.h, w.y + w.h); d.y = Math.min(d.y, w.y); d.w = b - d.x; d.h = k - d.y } else R.push({ x: w.x, y: w.y, w: w.w, h: w.h }) } return R }

  /* ---- repères sur les pages ---- */
  const pc = v => v * 100 + '%';
  function repere(i, r, c) { const m = el(c.includes('essai') ? 'i' : 'button', 'lv-mk ' + c); if (m.localName === 'button') m.type = 'button'; m.style.left = pc(r.x); m.style.top = pc(r.y); if (!c.includes('pin')) { m.style.width = pc(r.w); m.style.height = pc(r.h) } i.append(m); return m }
  function dessine(p, i) { for (const m of i.querySelectorAll('.lv-mk:not(.essai)')) m.remove(); let libre = 0;
    for (const n of N) { if (n.l?.p !== p) continue; const c = n.role + (n.fait ? ' fait' : '') + (n.id === cur ? ' on' : ''), sel = m => { m.onclick = e => { e.stopPropagation(); choisit(n.id, true) }; m.setAttribute('aria-label', 'Commentaire ' + n.k); return m };
      for (const r of n.l.R) if (r.w > .004) { const m = sel(repere(i, r, c + (n.l.zone ? ' zone' : ''))); m.tabIndex = -1 }
      const r = n.l.R[0] || { x: .04, y: .03 + .04 * libre++ }; sel(repere(i, { x: Math.min(.98, Math.max(.02, r.x)), y: Math.max(.02, r.y) }, 'pin ' + c)).textContent = n.k } }
  const redessine = () => { for (const [p, i] of L.feuilles()) dessine(p, i) };

  /* ---- panneau ---- */
  function entete() { hd.replaceChildren();
    if (!C.ecrire) { hd.append(el('b', '', 'Commentaires')); return }
    if (pose) { hd.append(el('b', '', etroit() ? 'Passez le doigt sur le passage à commenter.' : 'Passez la souris, bouton appuyé, sur le passage à commenter.')); const b = el('button', 'btn ghost sm', 'Annuler'); b.type = 'button'; b.onclick = finPose; hd.append(b) }
    else { const b = el('button', 'btn sm', '✎ Commenter un passage'); b.type = 'button'; b.onclick = () => { fermeBrouillon(); pose = true; L.el.classList.add('pose'); entete() }; hd.append(b) } }
  function finPose() { pose = false; L.el.classList.remove('pose'); trait = null; for (const [, i] of L.feuilles()) for (const m of i.querySelectorAll('.essai')) m.remove(); entete() }
  function saisie(envoi, annule, ph) { const f = el('form'), t = el('textarea'), e = el('div', 'err'), r = el('div', 'row'), a = el('button', 'btn sm', 'Enregistrer'), z = el('button', 'btn ghost sm', 'Annuler'); t.maxLength = 2000; t.placeholder = ph; t.setAttribute('aria-label', ph); z.type = 'button'; z.onclick = x => { x.stopPropagation(); annule() }; r.style.gap = '8px'; r.style.flexWrap = 'nowrap'; r.append(a, z); f.append(t, e, r); f.onclick = x => x.stopPropagation();
    f.onsubmit = async x => { x.preventDefault(); const c = t.value.trim(); if (!c) { t.focus(); return } a.disabled = true; e.textContent = ''; try { await envoi(c) } catch (k) { console.warn('Commentaire', k); a.disabled = false; e.textContent = k?.m || (k?.code === 'permission-denied' ? 'Votre accès ne permet pas de commenter ce document.' : 'Enregistrement impossible, réessayez.') } }; return f }
  function fermeBrouillon() { if (brouillon) { brouillon.box.remove(); brouillon.marks.forEach(m => m.remove()); brouillon = null } }
  function compose(n, marks) { fermeBrouillon(); ouvre(true); const box = el('div', 'lv-c on ' + C.moi); if (n.q) box.append(el('q', '', court(n.q))); else box.append(el('div', 't', 'Page ' + n.p));
    const f = saisie(async c => { const id = await C.ajoute({ ...n, c }); fermeBrouillon(); cur = id; await maj(); choisit(id) }, fermeBrouillon, 'Votre commentaire'); box.append(f); brouillon = { box, marks }; ls.prepend(box); ls.scrollTop = 0; f.querySelector('textarea').focus() }
  const court = q => q.length > 180 ? q.slice(0, 180) + '…' : q;
  const qui = n => { const t = el('div', 't'); t.append(el('b', '', n.mien ? 'Vous' : n.nom || ROLE[n.role]), el('span', '', [n.mien || !n.nom || n.br ? '' : ROLE[n.role], n.at ? fmtD(n.at) : ''].filter(Boolean).join(' · '))); return t };
  function carte(n) { const d = el('div', 'lv-c ' + n.role + (n.fait ? ' fait' : '') + (n.id === cur ? ' on' : '')), t = qui(n); d.dataset.id = n.id; d.tabIndex = 0; const num = el('span', 'lv-n', n.k); t.prepend(num); t.append(el('span', '', n.l ? 'p. ' + n.l.p : 'passage non retrouvé')); if (n.fait) t.append(el('b', '', '✓ Traité')); d.append(t); if (n.q) d.append(el('q', '', court(n.q))); d.append(el('p', '', n.c));
    for (const r of n.R) { const x = el('div', 'lv-re'); x.append(qui(r), el('p', '', r.c)); if (C.ecrire && r.mien) x.append(efface(r)); d.append(x) }
    if (C.ecrire && !n.br) { const a = el('div', 'a'); a.append(bout('Répondre', () => { rep = n.id; liste(); ls.querySelector('.lv-c textarea')?.focus() }));
      if (!n.fait || n.faitMien) a.append(bout(n.fait ? 'Rouvrir' : 'Marquer comme traité', async b => { b.disabled = true; try { await C.traite(n.id, !n.fait); await maj() } catch { b.textContent = 'Échec' } }));
      if (n.mien && !n.R.length) a.append(...efface(n).children); d.append(a);
      if (rep === n.id) d.append(saisie(async c => { await C.ajoute({ re: n.id, c }); rep = null; await maj() }, () => { rep = null; liste() }, 'Votre réponse')) }
    d.onclick = () => choisit(n.id); d.onkeydown = e => { if (e.key === 'Enter' && e.target === d) choisit(n.id) }; return d }
  function efface(n) { const a = el('div', 'a'); a.append(bout('Supprimer', async b => { if (!b.dataset.ok) { b.dataset.ok = 1; b.textContent = 'Confirmer la suppression'; return } b.disabled = true; try { await C.retire(n.id); await maj() } catch { b.textContent = 'Échec' } })); return a }
  function liste() { const h = ls.scrollTop, ecrit = ls.querySelector('[data-id] textarea')?.value; ls.replaceChildren(...(brouillon ? [brouillon.box] : []), ...N.map(carte)); if (!N.length && !brouillon) ls.append(el('p', 'mute small', C.ecrire ? 'Aucun commentaire. Appuyez sur « Commenter un passage », puis choisissez le passage sur la page.' : 'Aucun commentaire.'));
    if (ecrit) { const t = ls.querySelector('[data-id] textarea'); if (t) t.value = ecrit } ls.scrollTop = h;
    B.textContent = '💬 ' + (etroit() ? N.length || '' : 'Commentaires' + (N.length ? ' (' + N.length + ')' : '')); B.setAttribute('aria-label', 'Commentaires : ' + N.length) }
  function choisit(id, page) { cur = id; const n = N.find(x => x.id === id); if (!n) return; ouvre(true); for (const c of ls.querySelectorAll('.lv-c')) c.classList.toggle('on', c.dataset.id === id); const c = [...ls.querySelectorAll('.lv-c')].find(x => x.dataset.id === id); if (page) c?.scrollIntoView({ block: 'nearest' }); else if (n.l) { L.aller(n.l.p); setTimeout(() => { for (const [p, i] of L.feuilles()) if (p === n.l.p) i.querySelector('.lv-mk.on')?.scrollIntoView({ block: 'center', inline: 'nearest' }) }, 900) } redessine() }
  async function maj() { const moi = ++tour, tout = C.liste(), M = tout.filter(n => !n.re).map(n => ({ ...n })); await Promise.all(M.map(async n => { n.l = await situe(n).catch(() => null) })); if (mort || moi !== tour) return;
    for (const n of M) n.R = tout.filter(r => r.re === n.id).sort((a, b) => a.at - b.at);
    N = M.sort((a, b) => (a.l?.p ?? 1e9) - (b.l?.p ?? 1e9) || (a.l?.R[0]?.y ?? 0) - (b.l?.R[0]?.y ?? 0) || (a.at || 0) - (b.at || 0)); N.forEach((n, i) => n.k = i + 1); liste(); redessine(); C.vu?.() }

  /* ---- choisir un passage ---- */
  let trait = null;
  const point = (e, i) => { const b = i.getBoundingClientRect(); return { x: Math.min(1, Math.max(0, (e.clientX - b.left) / b.width)), y: Math.min(1, Math.max(0, (e.clientY - b.top) / b.height)), k: b.width / b.height } };
  function proche(W, p) { let m = -1, d = 1e9; W.forEach((w, i) => { if (!w.h) return; const dy = p.y < w.y ? w.y - p.y : p.y > w.y + w.h ? p.y - w.y - w.h : 0, dx = p.x < w.x ? w.x - p.x : p.x > w.x + w.w ? p.x - w.x - w.w : 0; if (dy > w.h * .6 || dx > .25) return; const v = dy * 4 + dx; if (v < d) { d = v; m = i } }); return m }
  function choix(t) { const { a, b, W, p } = t, i = proche(W, a), j = proche(W, b);
    if (i >= 0 && j >= 0 && Math.abs(j - i) < 600) { const s = Math.min(i, j), f = Math.max(i, j), R = lignes(W.slice(s, f + 1)), o = src.flux ? src.base(p) : 0, x = Math.min(...R.map(r => r.x)), y = Math.min(...R.map(r => r.y)); return { R, n: { p, m: [s + o, f + o], q: W.slice(s, f + 1).map(w => w.t).join(' ').slice(0, 600), x, y, w: Math.max(...R.map(r => r.x + r.w)) - x, h: Math.max(...R.map(r => r.y + r.h)) - y } } }
    const z = { x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), w: Math.abs(a.x - b.x), h: Math.abs(a.y - b.y) }; if (z.w < .01 && z.h < .01) z.w = z.h = 0; return { R: [z], zone: true, n: { p, ...z } } }
  function apercu(t) { t.marks.forEach(m => m.remove()); const c = choix(t); t.marks = c.R.map(r => repere(t.i, r, 'essai')); return c }
  const bas = e => { if (!pose || e.button || !e.isPrimary) return; const i = e.target.closest?.('.lv-i'); e.stopPropagation(); if (!i) return; e.preventDefault(); const a = point(e, i), t = trait = { i, p: i._p, a, b: a, W: [], marks: [], id: e.pointerId }; L.S.setPointerCapture(e.pointerId); t.pret = src.mots(t.p).then(W => { t.W = W }, () => {}) };
  const bouge = e => { if (!trait || e.pointerId !== trait.id) return; e.stopPropagation(); trait.b = point(e, trait.i); apercu(trait) };
  const haut = async e => { if (!trait || e.pointerId !== trait.id) return; e.stopPropagation(); const t = trait; trait = null; if (e.type === 'pointercancel') { t.marks.forEach(m => m.remove()); return } t.b = point(e, t.i); await t.pret; if (mort) return; const c = apercu(t); t.marks = []; finPose(); const marks = c.R.map(r => repere(t.i, r, 'essai')); compose(c.n, marks) };
  L.S.addEventListener('pointerdown', bas, true); L.S.addEventListener('pointermove', bouge, true); L.S.addEventListener('pointerup', haut, true); L.S.addEventListener('pointercancel', haut, true);

  entete(); liste(); ouvre(!etroit()); maj();
  return { page: dessine, maj, fin() { mort = true }, echap() { if (pose) { finPose(); return true } if (brouillon) { if (brouillon.box.querySelector('textarea').value.trim()) return true; fermeBrouillon(); return true } if (rep) { rep = null; liste(); return true } return false } } }
return { monte };
})();

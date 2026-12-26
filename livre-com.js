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
.lv-c.br{border-style:dashed}.lv-c .a button.lv-ok{flex:1 0 100%;border-radius:8px;padding:10px 12px;margin:4px 0;background:#1c7a4d;color:#fff;font-size:15px}.lv-c .a button.lv-ok:disabled{opacity:.6}.lv-dit{color:#1c7a4d;font-size:13px;font-weight:600}.lv-av{margin:0 0 10px;font-size:15px}.lv-av b{display:block;color:#1c7a4d;font-size:17px}.lv-av span{color:var(--mute);font-size:14px}.lv-br{border:1.5px solid var(--acc);border-radius:12px;padding:10px 12px;margin:0 0 12px;font-size:15px}.lv-br p{margin:4px 0 8px;font-size:14px;color:var(--mute)}.lv-br .btn{margin-top:8px}.lv-br select{width:100%}
.lv-re{border-top:1px solid var(--line);margin-top:8px;padding-top:8px}.lv-c .a button.lv-rp{flex:1 0 100%;text-align:left;border:1px solid var(--line);border-radius:8px;padding:9px 11px;margin:2px 0 4px;font-weight:500;color:var(--mute);background:var(--card)}
.lv-c .t .neuf{background:var(--acc2);color:#fff;border-radius:9px;padding:1px 8px;font-size:12px;line-height:18px}.lv-c details,.lv-ret{font-size:13px;color:var(--mute);margin-top:6px}.lv-c summary,.lv-ret summary{cursor:pointer;padding:4px 0}.lv-ret{margin:4px 0 12px}
.lv-c .a{display:flex;flex-wrap:wrap;gap:2px 12px;margin-top:6px}.lv-c .a button{border:0;background:none;padding:6px 0;font:600 13px Outfit,sans-serif;color:var(--acc2);cursor:pointer}
.ia{--k:#5b6684;--f:rgba(91,102,132,.22)}.etudiant{--k:#1f6fb2;--f:rgba(31,111,178,.22)}.encadreur{--k:#c8402b;--f:rgba(255,184,77,.42)}
.lv-mk{position:absolute;padding:0;border:0;background:var(--f);cursor:pointer;z-index:2;border-radius:2px;mix-blend-mode:multiply}.lv-mk.on{box-shadow:0 0 0 2px var(--k)}.lv-mk.zone{border:2px solid var(--k)}
.lv-mk.pin{mix-blend-mode:normal;background:var(--k);color:#fff;min-width:22px;height:22px;padding:0 5px;border-radius:11px;font:700 12px/22px Outfit,sans-serif;transform:translate(-50%,-70%);z-index:3;box-shadow:0 1px 4px rgba(0,0,0,.3)}
.lv-mk.fait{opacity:.35}.lv-mk.essai{background:rgba(255,184,77,.5);pointer-events:none}
#lv.pose .lv-i{cursor:crosshair}#lv.pose .lv-book,#lv.pose .lv-col{touch-action:none}#lv.pose .lv-mk:not(.essai){pointer-events:none}
@media(max-width:760px){.lv-corps{flex-direction:column}.lv-p{width:auto;height:46%;border-left:0;border-top:1px solid var(--line)}#lv.pose .lv-p{height:auto}#lv.pose .lv-p .ls{display:none}}`;
const ROLE = { ia: 'Brouillon', etudiant: 'Étudiant', encadreur: 'Encadreur' };
const css = () => { if (!document.getElementById('lvcCss')) { const s = el('style', '', CSS); s.id = 'lvcCss'; document.head.append(s) } };
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e };
const bout = (x, f) => { const b = el('button', '', x); b.type = 'button'; b.onclick = e => { e.stopPropagation(); if (e.detail < 2 || b.className !== 'lv-rp' && b.className !== 'lv-ok') f(b) }; return b }; // un double clic sur « C'est bon » ne valide pas le commentaire suivant, qui prend sa place

/* ---- fils : chaque commentaire avec ses réponses. Rien ne disparaît : un commentaire retiré garde sa place tant qu'il a des réponses,
   une réponse dont le commentaire manque reste visible, et chacun peut remettre ce qu'il a retiré (retires). */
const dateF = t => t ? fmtD(t) : '';
function fils(tout) { const ids = new Map(tout.map(n => [n.id, n])), par = new Map(), V = [], retires = tout.filter(n => n.sup && n.mien); 
  for (const n of tout) if (n.re && !n.sup) { if (!ids.has(n.re)) { const r = { id: 'x:' + n.re, role: n.role, nom: 'Commentaire d\'origine absent', vide: true, at: n.at, c: '' }; ids.set(n.re, r); V.push(r) } const k = ids.get(n.re).id; par.set(k, [...(par.get(k) || []), n]) }
  for (const n of tout) if (!n.re) { if (!n.sup) V.push({ ...n }); else if (par.has(n.id)) V.push({ ...n, mien: false, vide: true, c: 'Commentaire retiré le ' + dateF(n.sup) + '.' }) }
  for (const n of V) n.R = (par.get(n.id) || []).sort((a, b) => a.at - b.at); V.retires = retires; return V }

// toutes les décisions restent, avec leur date ; la dernière est aussi dans statut et commentaire
const histo = (d, x) => [...(d.hist || (d.statut || d.commentaire ? [{ statut: d.statut || '', commentaire: d.commentaire || '', at: d.at || 0, nom: '' }] : [])), x].slice(-60);
const avantHisto = d => { const L = (d.hist || []).slice(0, -1).reverse(); if (!L.length) return []; const x = el('details'); x.append(el('summary', '', 'Décisions précédentes (' + L.length + ')')); for (const h of L) x.append(el('p', '', [h.at ? fmtD(h.at) : '', h.statut, h.nom].filter(Boolean).join(' · ') + (h.commentaire ? '\n' + h.commentaire : ''))); return [x] };

/* ---- fiches : la liste des commentaires, la même dans le lecteur et dans le document de travail (atelier.js) ----
   C.brouillon (encadreur seulement) : {de() → {notes, bilan} ou null, statut(), statuts, nom(), change(n, texte ou null), valide(n), bilan(texte), sauve(statut, bilan), jette()} ;
   ces commentaires préparés ne partent chez l'étudiant que si l'encadreur le dit : « C'est bon » sur un commentaire (valide), ou Envoyer pour tout le reste (sauve). */
// un commentaire préparé se reconnaît à son texte, pas à sa place : la liste peut avoir changé entre l'affichage et le clic
const idBr = n => { let h = 5381, g = 52711; for (const c of (n.q || '') + '|' + n.c) { const k = c.codePointAt(0); h = Math.imul(h, 33) ^ k; g = Math.imul(g, 31) ^ k } return (h >>> 0).toString(36) + (g >>> 0).toString(36) };
const listeBr = b => { const vus = {}; return b ? b.notes.map((n, k) => { const i = idBr(n), x = vus[i] = (vus[i] || 0) + 1; return { id: 'br' + i + (x > 1 ? '_' + x : ''), kb: k, role: 'ia', br: true, nom: 'À vérifier, pas encore envoyé', p: n.p, q: n.q, c: n.c, at: b.at } }) : [] };
const ouBr = (b, n) => { const k = b ? listeBr(b).findIndex(x => x.id === n.id) : -1; if (k < 0) throw { m: 'Ce commentaire vient de changer. Relisez-le, puis recommencez.' }; return k };
let suite = Promise.resolve(); const enFile = f => { const p = suite.then(f); suite = p.catch(() => {}); return p }; // un enregistrement à la fois
const court = q => q.length > 180 ? q.slice(0, 180) + '…' : q;
// s'enregistre avec le bouton, ou tout seul dès qu'on quitte le champ
function saisie(envoi, annule, ph, texte = '') { const f = el('form'), t = el('textarea'), e = el('div', 'err'), r = el('div', 'row'), a = el('button', 'btn sm', 'Enregistrer'), z = el('button', 'btn ghost sm', 'Annuler'); let parti = false;
  t.maxLength = 2000; t.placeholder = ph; t.value = texte; t.setAttribute('aria-label', ph); z.type = 'button'; z.onclick = x => { x.stopPropagation(); parti = true; annule() }; r.style.gap = '8px'; r.style.flexWrap = 'nowrap'; r.append(a, z); f.append(t, e, r); f.onclick = x => x.stopPropagation();
  const envoie = async seul => { const c = t.value.trim(); if (parti) return; if (!c) { if (!seul) t.focus(); return } if (seul && c === texte.trim()) return; parti = a.disabled = true; e.textContent = seul ? 'Enregistrement…' : ''; try { await envoi(c, seul) } catch (k) { console.warn('Commentaire', k); parti = a.disabled = false; e.textContent = k?.m || (k?.code === 'permission-denied' ? 'Votre accès ne permet pas de commenter ce document.' : 'Enregistrement impossible, réessayez.') } };
  f.onsubmit = x => { x.preventDefault(); envoie(false) };
  f.addEventListener('focusout', x => { if (!f.contains(x.relatedTarget)) setTimeout(() => { if (!f.contains(document.activeElement)) envoie(true) }, 200) });
  f._envoie = () => envoie(true); f._laisse = () => { parti = true }; return f }
function fiches(ls, C, H) { let rep = null, mod = null, champ = null, N = [], cur = null, tete = null; const faits = new Map(), enCours = new Set(), rates = {}, cle = n => n.c; const refait = () => dessine(N, cur, tete);
  const qui = n => { const t = el('div', 't'); t.append(el('b', '', n.mien ? 'Vous' : n.nom || ROLE[n.role]), el('span', '', [n.mien || !n.nom || n.br ? '' : ROLE[n.role], n.at ? fmtD(n.at) : '', n.mod ? 'modifié le ' + dateF(n.mod) : ''].filter(Boolean).join(' · '))); if (C.lu != null && !n.mien && !n.br && !n.vide && n.role !== C.moi && n.at > C.lu) t.append(el('b', 'neuf', 'Nouveau')); return t };
  const avant = n => { if (!n.av?.length) return []; const d = el('details'); d.onclick = e => e.stopPropagation(); d.append(el('summary', '', 'Texte d\'avant'), ...n.av.map(x => el('p', '', x.c))); return [d] };
  const change = (n, f) => saisie(async c => { await f(c); mod = null; await H.maj() }, () => { mod = null; refait() }, 'Votre commentaire', n.c);
  const outils = n => { const a = el('div', 'a'); if (C.modifie) a.append(bout('Modifier', () => { mod = n.id; rep = null; refait(); ls.querySelector('[data-id] textarea')?.focus() })); a.append(...efface(n)); return a };
  function carte(n) { const d = el('div', 'lv-c ' + n.role + (n.br ? ' br' : '') + (n.fait ? ' fait' : '') + (n.id === cur ? ' on' : '')), t = qui(n); d.dataset.id = n.id; d.tabIndex = 0; const num = el('span', 'lv-n', n.k); t.prepend(num); t.append(el('span', '', n.l ? (n.l.p ? 'p. ' + n.l.p : '') : C.sansTexte?.() ? '' : 'passage non retrouvé')); if (n.fait) t.append(el('b', '', '✓ Traité' + (n.faitLe ? ' le ' + dateF(n.faitLe) : '') + (n.faitPar ? ' par ' + n.faitPar : ''))); d.append(t); if (n.q) d.append(el('q', '', court(n.q)));
    if (mod === n.id) d.append(change(n, c => n.br ? C.brouillon.change(n, c) : C.modifie(n.id, c))); else d.append(el('p', '', n.c), ...avant(n));
    for (const r of n.R) { const x = el('div', 'lv-re'); x.append(qui(r)); if (mod === r.id) x.append(change(r, c => C.modifie(r.id, c))); else { x.append(el('p', '', r.c), ...avant(r)); if (C.ecrire && r.mien) x.append(outils(r)) } d.append(x) }
    if (!n.br && n.mien && faits.has(cle(n))) d.append(el('p', 'lv-dit', '✓ Enregistré à ' + faits.get(cle(n)) + ', l\'étudiant le voit'));
    if (n.br && C.brouillon && mod !== n.id) { const a = el('div', 'a'), ok = bout(enCours.has(n.id) ? 'Enregistrement…' : '✓ C\'est bon', () => valide(n)); ok.className = 'lv-ok'; ok.disabled = enCours.has(n.id); if (rates[n.id]) d.append(el('div', 'err', rates[n.id])); a.append(ok, bout('Modifier', () => { mod = n.id; refait(); ls.querySelector('[data-id] textarea')?.focus() }), bout('Retirer', async b => { b.disabled = true; try { await C.brouillon.change(n, null); await H.maj() } catch { b.textContent = 'Échec' } })); d.append(a) }
    if (C.ecrire && !n.br && mod !== n.id && !n.id.startsWith('x:')) { const a = el('div', 'a'), rp = bout('Répondre…', () => { rep = n.id; mod = null; refait(); ls.querySelector('[data-id] textarea')?.focus() }); rp.className = 'lv-rp'; if (rep !== n.id) a.append(rp);
      if (!n.vide) if (!n.fait || n.faitMien) a.append(bout(n.fait ? 'Rouvrir' : 'Marquer comme traité', async b => { b.disabled = true; try { await C.traite(n.id, !n.fait); await H.maj() } catch { b.textContent = 'Échec' } }));
      if (n.mien && !n.R.length) a.append(...outils(n).children); d.append(a);
      if (rep === n.id) d.append(saisie(async c => { await C.ajoute({ re: n.id, c }); rep = null; await H.maj() }, () => { rep = null; refait() }, 'Votre réponse')) }
    d.onclick = () => H.choisit(n.id); d.onkeydown = e => { if (e.key === 'Enter' && e.target === d) H.choisit(n.id) }; return d }
  // validé : enregistré et visible chez l'étudiant tout de suite, sans notification (elle part une seule fois, avec Envoyer), puis on passe au commentaire préparé suivant
  async function valide(n) { if (enCours.has(n.id)) return; await ls.querySelector('[data-id] form')?._envoie(); // une correction ouverte sur un autre commentaire est gardée d'abord
    enCours.add(n.id); delete rates[n.id]; const B = N.filter(x => x.br), k = B.findIndex(x => x.id === n.id), apres = [...B.slice(k + 1), ...B.slice(0, k)].map(x => x.id); refait();
    try { await C.brouillon.valide(n); faits.set(cle(n), new Date().toLocaleTimeString('fr', { hour: '2-digit', minute: '2-digit' })) } catch (e) { console.warn('Valider', e); rates[n.id] = e?.m || 'Enregistrement impossible, réessayez.' }
    enCours.delete(n.id); await H.maj(); if (rates[n.id]) refait(); else { const s = apres.find(i => !enCours.has(i) && N.some(x => x.id === i)); if (s && !mod && !rep) H.choisit(s) } }
  function efface(n) { return [bout('Supprimer', async b => { if (!b.dataset.ok) { b.dataset.ok = 1; b.textContent = 'Confirmer la suppression'; return } b.disabled = true; try { await C.retire(n.id); await H.maj() } catch { b.textContent = 'Échec' } })] }
  let retOuvert = false;
  function retires() { const T = N.retires || []; if (!T.length || !C.remet) return []; const d = el('details', 'lv-ret'); d.open = retOuvert; d.ontoggle = () => { retOuvert = d.open }; d.append(el('summary', '', 'Retirés par vous (' + T.length + ')'));
    for (const n of T) { const x = el('div', 'lv-re'); x.append(el('div', '', 'Retiré le ' + dateF(n.sup)), el('p', '', n.c), bout('Remettre', async b => { b.disabled = true; try { await C.remet(n.id); await H.maj() } catch { b.textContent = 'Échec' } })); x.lastChild.className = 'btn ghost sm'; d.append(x) } return [d] }
  // commentaires préparés : toujours en haut, « C'est bon » visible dès l'ouverture ; la décision et l'envoi viennent juste après eux
  function aValider() { const n = N.filter(x => x.br).length; if (!n || !C.brouillon) return []; const d = el('div', 'lv-av'); d.append(el('b', '', n + (n > 1 ? ' commentaires à valider' : ' commentaire à valider')), el('span', '', 'Cliquez sur « C\'est bon » : l\'étudiant le voit tout de suite.')); const f = [...faits].pop(); if (f) d.append(el('p', 'lv-dit', '✓ « ' + court(f[0]).slice(0, 40) + (f[0].length > 40 ? '…' : '') + ' » enregistré à ' + f[1])); return [d] }
  function bandeau() { const X = C.brouillon, b = X?.de(); if (!b) return []; const d = el('div', 'lv-br'), n = b.notes.length, t = el('textarea'), s = el('select'), a = el('button', 'btn sm', 'Envoyer à l\'étudiant'), e = el('div', 'err');
    d.append(el('b', '', n ? 'Envoyer à l\'étudiant' : b.bilan ? 'Appréciation préparée' : 'Commentaires validés'), el('p', '', n ? 'Ce qui n\'est pas encore validé part en même temps, signé « ' + X.nom() + ' ». L\'étudiant reçoit une seule notification.' : 'Vos commentaires sont enregistrés. Choisissez votre décision, puis envoyez : l\'étudiant reçoit une seule notification.'));
    t.value = b.bilan || ''; t.maxLength = 4000; t.setAttribute('aria-label', 'Appréciation générale'); t.placeholder = 'Appréciation générale'; t.onchange = () => X.bilan(t.value.trim()).catch(() => { e.textContent = 'Modification non gardée, réessayez.' });
    s.setAttribute('aria-label', 'Décision'); for (const x of X.statuts) { const o = el('option', '', x); o.selected = x === X.statut(); s.append(o) }
    a.type = 'button'; a.onclick = async () => { if (ls.querySelector('[data-id] textarea')) { e.textContent = 'Enregistrez ou annulez d\'abord le commentaire en cours.'; return } a.disabled = true; a.textContent = 'Sauvegarde…'; try { await X.sauve(s.value, t.value.trim()); await H.maj() } catch (k) { console.warn('Brouillon', k); a.disabled = false; a.textContent = 'Envoyer à l\'étudiant'; e.textContent = k?.m || 'Sauvegarde impossible, réessayez.' } };
    const j = bout('Jeter ce brouillon', async () => { if (!j.dataset.ok) { j.dataset.ok = 1; j.textContent = 'Confirmer : tout jeter'; return } j.disabled = true; try { await X.jette(); await H.maj() } catch { j.disabled = false; j.textContent = 'Échec, réessayez' } }); j.className = 'btn ghost sm';
    d.append(t, s, a, j, e); return [d] }
  function dessine(L, c, box) { N = L; cur = c; tete = box; const h = ls.scrollTop, A = document.activeElement, vieux = ls.querySelector('[data-id] form'), T0 = vieux?.querySelector('textarea'), cle = rep ? 'r' + rep : mod ? 'm' + mod : null, meme = vieux && cle === champ, actif = T0 && T0 === A, k = actif && [T0.selectionStart, T0.selectionEnd]; champ = cle;
    if (vieux) meme ? vieux._laisse() : vieux._envoie(); // même champ redessiné : on garde ce qui est écrit ; autre champ : on l'enregistre
    if (C.brouillon?.de() && A?.closest?.('.lv-br') && ls.contains(A)) return; // on ne coupe pas une appréciation en cours d'écriture
    const dansBox = box?.contains(A) ? A : null; ls.replaceChildren(...(box ? [box] : []), ...aValider(), ...N.filter(n => n.br).map(carte), ...bandeau(), ...N.filter(n => !n.br).map(carte), ...retires()); dansBox?.focus();
    if (meme) { const t = ls.querySelector('[data-id] textarea'); if (t) { t.value = T0.value; if (actif) { t.focus({ preventScroll: true }); t.setSelectionRange(...k) } } } ls.scrollTop = h }
  return { dessine, echap() { if (rep || mod) { rep = mod = null; refait(); return true } return false } } }

function monte(L, C) {
  css();
  const P = el('aside', 'lv-p'), hd = el('div', 'hd'), ls = el('div', 'ls'), src = L.src, B = L.bouton; P.setAttribute('aria-label', 'Commentaires'); P.append(hd, ls); L.corps.append(P);
  let N = [], cur = null, pose = false, brouillon = null, mort = false, tour = 0, IX = null;
  const etroit = () => innerWidth <= 760, F = fiches(ls, C, { choisit, maj });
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
  function fermeBrouillon() { if (brouillon) { brouillon.box.remove(); brouillon.marks.forEach(m => m.remove()); brouillon = null } }
  function compose(n, marks) { fermeBrouillon(); ouvre(true); const box = el('div', 'lv-c on ' + C.moi); if (n.q) box.append(el('q', '', court(n.q))); else box.append(el('div', 't', 'Page ' + n.p));
    const f = saisie(async (c, seul) => { const id = await C.ajoute({ ...n, c }); fermeBrouillon(); cur = id; await maj(); if (!seul) choisit(id) }, fermeBrouillon, 'Votre commentaire'); box.append(f); brouillon = { box, marks }; ls.prepend(box); ls.scrollTop = 0; f.querySelector('textarea').focus() }
  function liste() { F.dessine(N, cur, brouillon?.box); if (!N.length && !brouillon) ls.append(el('p', 'mute small', C.ecrire ? 'Aucun commentaire. Appuyez sur « Commenter un passage », puis choisissez le passage sur la page.' : 'Aucun commentaire.'));
    B.textContent = '💬 ' + (etroit() ? N.length || '' : 'Commentaires' + (N.length ? ' (' + N.length + ')' : '')); B.setAttribute('aria-label', 'Commentaires : ' + N.length) }
  function choisit(id, page) { cur = id; const n = N.find(x => x.id === id); if (!n) return; ouvre(true); for (const c of ls.querySelectorAll('.lv-c')) c.classList.toggle('on', c.dataset.id === id); const c = [...ls.querySelectorAll('.lv-c')].find(x => x.dataset.id === id); if (page) c?.scrollIntoView({ block: 'nearest' }); else if (n.l) { L.aller(n.l.p); setTimeout(() => { for (const [p, i] of L.feuilles()) if (p === n.l.p) i.querySelector('.lv-mk.on')?.scrollIntoView({ block: 'center', inline: 'nearest' }) }, 900) } redessine() }
  async function maj() { const moi = ++tour, tout = C.liste(), M = fils(tout); await Promise.all(M.map(async n => { n.l = await situe(n).catch(() => null) })); if (mort || moi !== tour) return;
    N = M.sort((a, b) => !!b.br - !!a.br || (a.l?.p ?? 1e9) - (b.l?.p ?? 1e9) || (a.l?.R[0]?.y ?? 0) - (b.l?.R[0]?.y ?? 0) || (a.at || 0) - (b.at || 0)); N.forEach((n, i) => n.k = i + 1); liste(); redessine(); C.vu?.();
    const v = C.vise && N.find(n => n.id === C.vise || n.R?.some(r => r.id === C.vise)); if (v) { C.vise = null; setTimeout(() => { if (mort) return; choisit(v.id); [...ls.querySelectorAll('.lv-c')].find(x => x.dataset.id === v.id)?.scrollIntoView({ block: 'nearest' }) }, 400) } }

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
  return { page: dessine, maj, fin() { mort = true }, echap() { if (pose) { finPose(); return true } if (brouillon) { if (brouillon.box.querySelector('textarea').value.trim()) return true; fermeBrouillon(); return true } return F.echap() } } }
return { listeBr, idBr, ouBr, enFile, monte, fiches, fils, histo, avantHisto, saisie, css };
})();

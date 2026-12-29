/* Répondre à plusieurs envois à la fois : demandes d'accompagnement, dépôts et publications. On coche tout ou une partie, on choisit une décision, on valide une seule fois.
   Chaque ligne passe par la même écriture que la réponse une par une ; une ligne qui échoue reste cochée. */
(() => {
'use strict';
const S = { A: new Set(), M: new Set(), P: new Set() }, etu = {}; // etu[<étudiant>] : choix en cours dans l'Espace encadreur
const COL = { A: () => [...$$('#dbRows tr[data-k]')].map(r => r.dataset.k), M: () => [...$$('#menRows tr[data-mk]')].map(r => r.dataset.mk), P: () => [...$$('#pubPend [data-pacts]')].map(r => r.dataset.pacts) };
const ACT = { A: () => ACT_APP, M: () => ACT_DEP, P: () => ACT_PUB }, BAR = { A: 'lotA', M: 'lotM', P: 'lotP' };
const pl = (n, m) => n + ' ' + m + (n > 1 ? 's' : ''), MOT = { A: 'demande', M: 'dépôt', P: 'publication' };
const coche = (g, k, nom) => `<input type="checkbox" class="lot-c" data-lot="${g}" value="${esc(k)}" aria-label="Choisir ${esc(nom)}" ${S[g].has(k) ? 'checked' : ''}>`;
function barre(g) {
  const b = document.getElementById(BAR[g]); if (!b) return; const T = COL[g](), n = T.filter(k => S[g].has(k)).length; for (const k of [...S[g]]) if (!T.includes(k)) S[g].delete(k);
  if (!b.firstChild) b.innerHTML = `<div class="row if-bar"><label class="row small"><input type="checkbox" data-lott="${g}"> <span></span></label><select data-lots aria-label="Décision">${opts(ACT[g]())}</select><input data-lotm maxlength="2000" placeholder="Message (facultatif)" aria-label="Message" style="flex:1 1 200px"><button type="button" class="btn sm" data-lotv="${g}" style="background:var(--ok)"></button><span class="small mute" role="status" style="flex:1 1 100%"></span></div>`;
  b.classList.toggle('hide', !T.length); const t = b.querySelector('[data-lott]'); t.checked = !!T.length && n === T.length; t.indeterminate = n > 0 && n < T.length; t.nextElementSibling.textContent = `Tout choisir (${T.length})`; const v = b.querySelector('[data-lotv]'); if (!v.dataset.va) { v.disabled = !n; v.textContent = `✓ Valider (${n})` }
}
const opts = A => '<option value="">Choisir une décision</option>' + A.map(a => `<option value="${esc(a[0])}">${esc(a[0])}</option>`).join('');
/* une réponse : rend true si la personne est prévenue */
const UN = {
  async A(k, st, m) { const r = allRows().find(x => key(x) === k); if (!r) throw 0; const msg = m || MSG_APP[st](first(r.prenom || r.nom)); await db.doc('status/' + k).set({ statut: st, note: statuses[k]?.note || '', message: msg, at: Date.now(), by: uid }); if (r.source !== 'Site' || !r._u) return false; await setAppSt(r._u, r._id, { statut: st, message: msg }); await pushNotif(r._u, { kind: 'Demande d\'accompagnement', titre: r.besoins || 'Votre demande', statut: st, message: msg }); return true },
  async M(k, st, m) { const [u, id] = splitKey(k), s = findSub(u, id); if (!s) throw 0; const c = m || MSG_DEP[st] || ''; await comEcrit(u, id, d => ({ statut: st, commentaire: c, at: Date.now(), by: uid, hist: rjCom.histo(d, { statut: st, commentaire: c, at: Date.now(), nom: signeNom() }) })); await pushNotif(u, { kind: 'Dépôt', titre: s.titre, statut: st, message: c, ref: { t: 'dep', id } }); return true },
  async P(k, st, m) { const [u, id, it] = pFind(k); if (!it) throw 0; await pubDecide(u, id, it, st, m || MSG_PUB[st]); return true },
};
async function lance(g, L, st, m, dit) { let ok = 0, tus = 0; const ko = []; for (const k of L) { dit(`Envoi ${ok + ko.length + 1} sur ${L.length}…`); try { if (!await UN[g](k, st, m)) tus++; ok++ } catch (x) { console.warn('Réponse groupée', x); ko.push(k) } }
  dit(`✓ ${pl(ok, MOT[g])} : « ${st} ».` + (tus ? ` ${pl(tus, 'personne')} du formulaire Google : à prévenir par WhatsApp ou e-mail, depuis chaque demande.` : '') + (ko.length ? ` ${pl(ko.length, 'réponse')} non enregistrée${ko.length > 1 ? 's' : ''} : réessayez.` : '')); return ko }
document.addEventListener('change', e => { const t = e.target, g = t.dataset?.lot || t.dataset?.lott; if (!g) return; if (t.dataset.lott) { for (const k of COL[g]()) S[g][t.checked ? 'add' : 'delete'](k); for (const c of $$(`[data-lot="${g}"]`)) c.checked = t.checked } else S[g][t.checked ? 'add' : 'delete'](t.value); barre(g) });
document.addEventListener('click', async e => {
  const b = e.target.closest?.('[data-lotv]'); if (!b) return; const g = b.dataset.lotv, B = document.getElementById(BAR[g]), st = B.querySelector('[data-lots]').value, dit = t => B.querySelector('[role=status]').textContent = t; if (!st) { dit('Choisissez d\'abord une décision.'); return }
  const L = COL[g]().filter(k => S[g].has(k)); if (!L.length) return; b.dataset.va = 1; b.disabled = true; b.blur();
  const ko = await lance(g, L, st, B.querySelector('[data-lotm]').value.trim(), dit); S[g] = new Set(ko); delete b.dataset.va; if (!ko.length) { B.querySelector('[data-lots]').value = ''; B.querySelector('[data-lotm]').value = '' } ({ A: renderDb, M: renderMen, P: renderPubAdmin })[g](); barre(g);
});

/* ---- Espace encadreur : les dépôts d'un étudiant pas encore lus ---- */
const libres = u => (subsAll[u]?.items || []).filter(i => rs(u, i.id) === 'Reçu' && !cache(u, i.id, true));
function depots(u) {
  const L = libres(u), o = etu[u] ??= { sel: new Set(), st: '', m: '', dit: '' }; for (const k of [...o.sel]) if (!L.some(i => i.id === k)) o.sel.delete(k); if (L.length < 2) return o.dit ? `<p class="small mute" role="status">${esc(o.dit)}</p>` : '';
  return `<details class="acc" data-lotu="${esc(u)}" ${o.ouv ? 'open' : ''}><summary>✓ Répondre à plusieurs dépôts à la fois (${L.length} à lire)</summary><div><div class="if-p"><label><input type="checkbox" data-lout ${o.sel.size === L.length ? 'checked' : ''}><b>Tout choisir (${L.length})</b></label>${L.map(i => `<label><input type="checkbox" data-loui value="${esc(i.id)}" ${o.sel.has(i.id) ? 'checked' : ''}><span>${esc(i.titre || i.fileName || 'Sans titre')} <span class="small mute">· ${esc(i.type || '')} · ${esc(fmtD(i.ts))}</span></span></label>`).join('')}</div><div class="row" style="gap:8px;margin-top:10px"><select data-lous aria-label="Décision" style="width:auto">${opts(ACT_DEP).replace(`value="${esc(o.st)}"`, `value="${esc(o.st)}" selected`)}</select><input data-loum maxlength="2000" placeholder="Commentaire pour l'étudiant (facultatif)" aria-label="Commentaire" value="${esc(o.m)}" style="flex:1 1 200px"><button type="button" class="btn sm" data-louv style="background:var(--ok)" ${o.sel.size && !o.va ? '' : 'disabled'}>✓ Valider (${o.sel.size})</button></div><p class="small mute" role="status">${esc(o.dit)}</p></div></details>`;
}
const bloc = e => { const d = e.target.closest?.('[data-lotu]'); return d && [d, d.dataset.lotu, etu[d.dataset.lotu]] };
document.addEventListener('toggle', e => { const x = e.target.dataset?.lotu; if (x && etu[x]) etu[x].ouv = e.target.open }, true);
document.addEventListener('input', e => { const x = bloc(e); if (!x) return; const [d, , o] = x, t = e.target; if ('loum' in t.dataset) o.m = t.value; else if ('lous' in t.dataset) o.st = t.value; else { if ('lout' in t.dataset) for (const c of d.querySelectorAll('[data-loui]')) c.checked = t.checked; const C = [...d.querySelectorAll('[data-loui]')]; o.sel = new Set(C.filter(c => c.checked).map(c => c.value)); d.querySelector('[data-lout]').checked = o.sel.size === C.length; const v = d.querySelector('[data-louv]'); v.disabled = !o.sel.size; v.textContent = `✓ Valider (${o.sel.size})` } });
document.addEventListener('click', async e => { if (!e.target.closest?.('[data-louv]')) return; const [d, u, o] = bloc(e), voir = t => { o.dit = t; const p = $$('[data-lotu]').find(x => x.dataset.lotu === u)?.querySelector('[role=status]'); if (p) p.textContent = t }; if (!o.st) { voir('Choisissez d\'abord une décision.'); return }
  o.va = 1; e.target.disabled = true; document.activeElement?.blur?.(); const ko = await lance('M', [...o.sel].map(i => u + '|' + i), o.st, o.m.trim(), voir); o.sel = new Set(ko.map(k => splitKey(k)[1])); if (!ko.length) { o.st = o.m = '' } delete o.va; renderMes(); effAvis(o.dit) });
document.head.insertAdjacentHTML('beforeend', '<style>.lot-c{width:20px;height:20px;margin:0 10px 0 0;vertical-align:middle;flex:none}.if-bar select{width:auto}.if-bar input[data-lotm]{margin:0}</style>');
window.rjLot = { coche, barre, depots }; for (const g of ['A', 'M', 'P']) barre(g);
})();

/* Cliquer sur une notification ouvre ce dont elle parle : le document (au commentaire concerné), la conversation, l'étudiant ou la demande.
   n.ref = { t: 'dep' (dépôt de l'étudiant) | 'md' (document envoyé par l'encadreur) | 'doc' (document de travail) | 'msg' (conversation), id, c (commentaire) }.
   Les notifications d'avant le 26 décembre 2026 n'ont pas de ref : on retrouve le document par son titre. */
(() => {
const nomDoc = x => x.titre || x.fileName || '';
const items = { dep: u => (u === uid ? mySubs : subsAll[u])?.items || [], md: u => (u === uid ? sdTout.items : mesDocs[u]?.items) || [], doc: u => travAll[u] || [] };
const cle = { dep: 'id', md: 'id', doc: '_id' };
function parTitre(n, u) {
  for (const t of n.kind === 'Document' ? ['md', 'doc', 'dep'] : ['dep', 'doc', 'md']) {
    const x = items[t](u).filter(x => nomDoc(x) === (n.titre || '')).sort((a, b) => (b.ts || b.at || 0) - (a.ts || a.at || 0))[0]; if (x) return { t, id: x[cle[t]] } }
  return { t: 'absent' };
}
// ce que la notification ouvre, ou null s'il n'y a rien à ouvrir
function cible(n, men) {
  const u = n.u || (men ? '' : uid);
  if (n.ref?.t) return { u, ...n.ref };
  if (n.doc) return { u, t: 'doc', id: n.doc };
  if (n.kind === 'Message' || n.kind === 'Mentor' || n.kind === 'Encadreur') return { u, t: 'msg' };
  if (n.kind === 'Étudiant') { const e = n.statut === 'Affecté' && mesU.find(x => { const m = mesMem[x]?.nom || subsAll[x]?.nom; return m && n.titre?.endsWith(': ' + m) }); return e ? { t: 'etu', u: e } : null }
  if (n.kind === 'Publication') return { t: 'pub' };
  if (/accompagnement/i.test(n.kind || '')) return { t: 'dem' };
  if (n.kind === 'Accès') return { t: 'ov' };
  if (n.kind === 'Témoignage') return { t: 'temo' };
  if (n.kind === 'Université') return { t: 'uni' };
  return u && /^(Dépôt|Document|Commentaire|Réponse)$/.test(n.kind || '') ? { u, ...parTitre(n, u) } : null;
}
const DIT = { msg: 'Lire la conversation', etu: 'Voir l\'étudiant', pub: 'Voir ma publication', dem: 'Voir ma demande', ov: 'Ouvrir mon espace', temo: 'Voir mon témoignage', uni: 'Voir la réponse' };
const dit = c => c.c ? 'Ouvrir au commentaire' : DIT[c.t] || 'Ouvrir le document';
const parti = (qui, at, garde) => ({ m: 'Ce document a été supprimé' + (qui ? ' par ' + qui : '') + (at ? ' le ' + fmtD(at) : '') + (garde ? '. Il est conservé : « Remettre », dans la liste des documents de travail, le fait revenir.' : '. Il ne peut plus être ouvert.') });
async function ouvre(c, men) {
  const { t, u, id } = c;
  if (t === 'msg') { if (men) mTab('msg'); else showStu('msg'); const f = id || (u && 'msg_' + u); rjBoite.lit(men, f || ''); return }
  if (t === 'etu') { mesOpen.add(u); mTab('stu'); renderMes(); [...$$('#mesList [data-mesu]')].find(d => d.dataset.mesu === u)?.scrollIntoView({ block: 'start' }); return }
  if (t === 'dem' || t === 'ov') return showStu(t);
  if (t === 'temo') { location.hash = '#temoignages'; return }
  if (t === 'uni') { location.hash = me.uni.some(i => i.genre !== 'annonce') ? '#universites' : '#informations'; return }
  if (t === 'pub') { location.hash = '#library'; setTimeout(() => $('#pubMine').scrollIntoView({ block: 'center' }), 400); return }
  if (t === 'dep') { const i = findSub(u, id); if (!i) throw parti(); return !travDoc(i) ? openSub(u, id, c.c) : c.c ? travCom(u, id, c.c) : travOuvre(u, id) }
  if (t === 'md') { const i = items.md(u).find(x => x.id === id); if (!i || i.sup) throw parti(i?.supNom, i?.sup); if (u === uid && !i.visible) throw { m: 'Votre encadreur ne partage plus ce document.' }; return travMd(i) ? travOuvre(u, 'm:' + id) : openFile(i) }
  if (t === 'doc') { const s = await db.doc('atelier/' + u + '/docs/' + id).get(), d = s.exists && s.data(); if (!d || d.retire) throw parti(d?.retireNom, d?.retire, d); vaDoc(u, id, c.c); return }
  throw parti();
}
const vaDoc = (u, id, com) => { location.href = com ? travUrl(u, id, '0') + '&com=' + encodeURIComponent(com) : travUrl(u, id) };
// un dépôt Word s'ouvre dans son document de travail : au commentaire si ce document existe déjà
async function travCom(u, id, com) {
  const x = (travAll[u] || []).find(d => d.dep === id) || docs(await db.collection('atelier/' + u + '/docs').where('dep', '==', id).limit(1).get())[0];
  if (!x || x.retire) return travOuvre(u, id); vaDoc(u, x._id, com);
}
const vues = {}; // notifications affichées, pour retrouver celle qu'on a cliquée ; sa cible est relue au clic, quand tout est chargé
window.rjNotif = {
  bouton(n, men, ici) { const c = cible(n, men), k = ici + n.id, t = esc(n.titre || 'Sans titre'); if (!c) return `<b>${t}</b>`; vues[k] = [n, men]; return `<button type="button" class="notb" data-nb="${esc(k)}" title="${esc(dit(c))}">${t}</button>` },
  suite(n, men) { const c = cible(n, men); return c ? `<p class="small notx" role="status">${esc(dit(c))} ›</p>` : '' }
};
document.head.insertAdjacentHTML('beforeend', '<style>.notz{position:relative}.notb{all:unset;cursor:pointer;font-weight:700}.notb::after{content:"";position:absolute;inset:0;border-radius:inherit}.notb:focus-visible::after{outline:3px solid var(--acc2)}.notz:has(.notb):hover .notb{text-decoration:underline}.notz .effb{position:relative;z-index:1}.notx{margin:6px 0 0;color:var(--acc2);font-weight:600}.notx.ko{color:inherit}</style>');
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-nb]'); if (!b || b.dataset.va) return; const v = vues[b.dataset.nb]; if (!v) return;
  const x = b.closest('.notz')?.querySelector('.notx'), c = cible(...v), avant = dit(c) + ' ›'; b.dataset.va = 1; if (x) { x.classList.remove('ko'); x.textContent = 'Ouverture…' }
  try { await ouvre(c, v[1]); if (x) x.textContent = avant } catch (k) { console.warn('Notification', k); if (x) { x.classList.add('ko'); x.textContent = k?.m || 'L\'ouverture a échoué. Vérifiez la connexion, puis réessayez.' } }
  delete b.dataset.va;
});
renderNotif(); if (uid) renderMenNot();
})();

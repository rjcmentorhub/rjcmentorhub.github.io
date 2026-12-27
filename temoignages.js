/* Témoignages. Un étudiant écrit, l'Administration valide, la page publique le montre. L'étudiant choisit si son nom s'affiche. L'équipe peut aussi publier un témoignage elle-même.
   temo/<étudiant> { texte, at, nomOk (afficher mon nom), statut (attente | publie | refuse | retire), pub, nomPub (la version en ligne porte son nom), motif, by } : privé, lu par lui et l'administration. L'étudiant écrit texte, at, nomOk et statut « attente » ; le reste vient de l'administration.
   temoPub/<id au hasard> { texte, at, nom } : public. nom est vide si l'étudiant n'a pas choisi de l'afficher ; jamais de compte. Le lien est dans temo/<étudiant>.pub, fermé aux autres. Un document qu'aucun temo ne cite vient de l'équipe.
   Un texte modifié repasse en attente ; la version déjà publiée reste en ligne jusqu'à la nouvelle décision, ou jusqu'à ce que l'étudiant la retire. S'il ne veut plus de son nom, la version qui le porte quitte le site tout de suite. */
(() => {
const MAX = 800, MIN = 40, DIT = { attente: 'En attente', publie: 'Publié', refuse: 'Refusé', retire: 'Retiré' };
let pubs = null, mien, edite = false, tous = [], enLigne = [], modif = '', suivi = false, lu = '', vue = '', msg = '';
const etudiant = () => { try { return !!uid && !isAdmin && !isMentor() && !window.rjStg?.actif() && ((me.app || []).length > 0 || !!me.mentor || window.rjcEleve === true) } catch { return false } };
document.head.insertAdjacentHTML('beforeend', `<style>
.tm-l{columns:3 320px;column-gap:20px}.tm-c{break-inside:avoid;margin:0 0 20px;padding:24px;background:var(--card);border:1px solid var(--line);border-radius:18px}
.tm-c::before{content:"“";display:block;height:34px;font:700 64px/1 Georgia,serif;color:var(--acc)}.tm-c blockquote,.tm-a blockquote{margin:0;white-space:pre-line;overflow-wrap:anywhere;line-height:1.6}.tm-c figcaption{margin-top:14px;font-size:14.5px;color:var(--mute)}
.tm-v{text-align:center;max-width:620px;margin:0 auto;padding:clamp(28px,4vw,48px)}.tm-v p{margin:8px 0 0;color:var(--mute)}
.tm-f{max-width:760px;margin:0 auto;display:grid;gap:14px}.tm-f h2,.tm-f p{margin:0}.tm-f textarea{min-height:150px}.tm-f .n{text-align:right}
.tm-a{margin:0 0 14px;display:grid;gap:12px}.tm-a .row{gap:8px;align-items:center}.tm-a textarea{min-height:64px}</style>`);

/* ---- page publique ---- */
async function page() {
  if (!db || !$('#p-temoignages').classList.contains('on')) return;
  $('#tmAdm').classList.toggle('hide', !isAdmin);
  if (!pubs) { pubs = []; try { pubs = (await db.collection('temoPub').orderBy('at', 'desc').limit(60).get()).docs.map(d => d.data()) } catch (e) { pubs = null; console.warn('Témoignages', e); $('#tmList').innerHTML = `<div class="card tm-v"><h2>Les témoignages ne s'affichent pas</h2><p>${esc(await window.rjcLimite?.() || 'Vérifiez votre connexion, puis rechargez la page.')}</p></div>` } }
  if (pubs) $('#tmList').innerHTML = pubs.length ? `<div class="tm-l">${pubs.map(p => `<figure class="tm-c"><blockquote>${esc(p.texte)}</blockquote><figcaption>${esc(p.nom || 'Étudiant du programme')}</figcaption></figure>`).join('')}</div>`
    : '<div class="card tm-v"><h2>Les premiers témoignages viendront ici</h2><p>Les étudiants accompagnés par RJC MentorHub racontent ici leur expérience. Chaque texte est relu avant sa publication.</p></div>';
  if (etudiant() && lu !== uid) { lu = uid; try { const s = await db.doc('temo/' + uid).get(); mien = s.exists ? s.data() : null } catch (e) { lu = ''; mien = undefined; console.warn('Témoignage', e) } }
  forme();
}
function forme(force) {
  const b = $('#tmForm'), e = etudiant(), k = [uid, e, isAdmin, accessKnown, edite, mien === undefined, mien?.at, mien?.statut].join('|');
  if (k === vue && !force) return; vue = k; // ne jamais redessiner un texte en cours d'écriture
  const eq = document.body.classList.contains('eqp') || !!window.rjStg?.actif(); $('#tmBand').classList.toggle('hide', eq || !accessKnown); if (eq || !accessKnown) return;
  if (!e) { b.innerHTML = uid ? '<h2>Vous êtes accompagné par RJC MentorHub ?</h2><p>Seuls les étudiants du programme peuvent écrire un témoignage.</p><div class="row"><a class="btn" href="#apply">Demander un accompagnement</a></div>'
    : '<h2>Vous êtes étudiant du programme ?</h2><p>Connectez-vous pour raconter votre expérience. Vous choisissez si votre nom s\'affiche.</p><div class="row"><button type="button" class="btn" data-login>Se connecter</button></div>'; return }
  if (mien === undefined) { b.innerHTML = '<h2>Votre témoignage</h2><p>Il ne s\'affiche pas pour le moment. Rechargez la page.</p>'; return }
  const dit = msg ? `<p class="small" role="status" style="font-weight:600">${esc(msg)}</p>` : ''; msg = '';
  if (mien && !edite) {
    const s = mien.statut, ancien = !!mien.pub, nom = mien.nomOk ? 'avec votre nom' : 'sans votre nom';
    b.innerHTML = `<div class="row" style="justify-content:space-between"><h2>Votre témoignage</h2><span class="pill ${pillC(DIT[s])}">${DIT[s]}</span></div><div class="card"><blockquote style="margin:0;white-space:pre-line;overflow-wrap:anywhere">${esc(mien.texte)}</blockquote></div>
<p class="small">${s === 'publie' ? 'Il est visible par tous, ' + nom + '.' : s === 'attente' ? 'L\'équipe le relit avant de le publier ' + nom + '.' + (ancien ? ' En attendant, la version précédente reste visible.' : '') : 'Il n\'est pas visible sur le site.' + (mien.motif ? ' Message de l\'équipe : ' + esc(mien.motif) : ' Vous pouvez le modifier et l\'envoyer de nouveau.')}</p>${dit}
<div class="row"><button type="button" class="btn" data-tm="mod">Modifier</button><button type="button" class="btn ghost" data-tm="sup">Supprimer</button></div>`; return }
  b.innerHTML = `<h2>Racontez votre expérience</h2><p>Qu'est-ce que l'accompagnement a changé pour votre travail ?</p>
<form id="fTemo" novalidate style="display:grid;gap:12px"><div><label class="req" for="tmT">Votre témoignage</label><textarea id="tmT" maxlength="${MAX}">${esc(mien?.texte || '')}</textarea><div class="small mute n" id="tmN"></div></div>
<div class="opts chk"><label><input type="checkbox" id="tmOk"> J'accepte que ce texte soit publié sur le site.</label><label><input type="checkbox" id="tmNom"${mien?.nomOk ? ' checked' : ''}> Afficher aussi mon nom, visible par tous${member?.nom ? ' : ' + esc(member.nom) : ''}. Sinon : « Étudiant du programme ».</label></div><div class="err" id="tmErr" role="alert"></div>
<div class="row"><button class="btn" type="submit">Envoyer à l'équipe</button>${mien ? '<button type="button" class="btn ghost" data-tm="non">Annuler</button>' : ''}</div></form>${dit}`;
  const n = () => { $('#tmN').textContent = $('#tmT').value.length + ' / ' + MAX }; n(); $('#tmT').oninput = n;
}
$('#tmForm').addEventListener('submit', async e => {
  e.preventDefault(); const texte = $('#tmT').value.trim(), er = t => { $('#tmErr').textContent = t }, b = e.target.querySelector('[type=submit]');
  if (texte.length < MIN) return er(`Écrivez au moins ${MIN} caractères.`); if (!$('#tmOk').checked) return er('Cochez la case pour accepter la publication.');
  er(''); b.disabled = true; const nomOk = $('#tmNom').checked, d = { texte, at: Date.now(), nomOk, statut: 'attente' };
  try { // relu : l'administration a pu publier depuis l'ouverture de la page
    const r = db.doc('temo/' + uid), v = (await r.get()).data(), w = db.batch();
    if (v?.pub && v.nomPub && !nomOk) { w.delete(db.doc('temoPub/' + v.pub)); d.pub = ''; pubs = null } else if (v?.pub) mien = { ...mien, pub: v.pub };
    w.set(r, d, { merge: true }); await w.commit();
  } catch (x) { console.warn('Témoignage', x); b.disabled = false; return er(await window.rjcLimite?.() || 'L\'envoi a échoué. Votre texte est toujours ici : réessayez.') }
  mien = { ...mien, ...d }; edite = false; msg = 'Merci. Votre témoignage est bien arrivé.'; forme(true); if (!pubs) page();
  window.rjcNotify?.({ kind: 'Témoignage à valider', nom: member?.nom || '', email: member?.email || '', tel: '', detail: texte + '\n\nÀ valider dans Administration, onglet Témoignages.' });
});
$('#tmForm').addEventListener('click', async e => {
  const b = e.target.closest('[data-tm]'); if (!b) return; const k = b.dataset.tm;
  if (k === 'mod' || k === 'non') { edite = k === 'mod'; return forme(true) }
  if (!b.dataset.sur) { b.dataset.sur = 1; b.textContent = 'Oui, supprimer'; return } // second clic : supprime
  b.disabled = true;
  try { // relu avant d'effacer : l'administration a pu le publier depuis l'ouverture de la page
    const r = db.doc('temo/' + uid), p = (await r.get()).data()?.pub, w = db.batch(); if (p) w.delete(db.doc('temoPub/' + p)); w.delete(r); await w.commit();
    mien = null; edite = false; pubs = null; msg = 'Votre témoignage est supprimé.'; vue = ''; page();
  } catch (x) { console.warn('Témoignage', x); msg = 'La suppression a échoué. Réessayez.'; forme(true) }
});

/* ---- Administration ---- */
const attend = () => tous.filter(t => t.statut === 'attente');
function nomsDans(t) { // noms de l'étudiant et des mentors écrits dans le texte : prévenir avant de publier
  const mots = new Set(norm(t.texte).split(/[^a-z0-9]+/)), L = [t.nomOk ? '' : stuName(t._id), ...mentors.map(m => m.nom)];
  return [...new Set(L.filter(Boolean).flatMap(n => String(n).split(/[\s-]+/)).filter(w => w.length > 2 && mots.has(norm(w))))];
}
function suivre() { if (suivi || !isAdmin || !db) return; suivi = true; db.collection('temo').onSnapshot(s => { tous = s.docs.map(d => ({ _id: d.id, ...d.data() })); adm() }, e => { suivi = false; console.warn('Témoignages', e) }); db.collection('temoPub').onSnapshot(s => { enLigne = s.docs.map(d => ({ _id: d.id, ...d.data() })); adm() }, e => console.warn('Témoignages', e)) }
function adm() {
  const n = attend().length, tb = $('#dbTabs [data-t="temo"]'), h = '⭐ Témoignages' + (n ? ` <span class="cnt">${n}</span>` : ''); if (tb.innerHTML !== h) tb.innerHTML = h;
  const box = $('#tmA'), garde = Object.fromEntries([...box.querySelectorAll('textarea')].map(x => [x.dataset.u, x.value])), foc = document.activeElement?.closest?.('#tmA textarea')?.dataset.u;
  const G = [['À valider', attend().sort((a, b) => a.at - b.at)], ['Publiés', tous.filter(t => t.statut === 'publie').sort((a, b) => b.at - a.at)], ['Refusés ou retirés', tous.filter(t => /refuse|retire/.test(t.statut)).sort((a, b) => b.at - a.at)]];
  const liees = new Set(tous.map(t => t.pub).filter(Boolean)), eq = enLigne.filter(p => !liees.has(p._id)).sort((a, b) => b.at - a.at); // une publication d'étudiant arrive par deux lectures : adm() repasse à la seconde
  $('#tmE').innerHTML = eq.length ? `<h3>Publiés par l'équipe <span class="chipx">${eq.length}</span></h3>` + eq.map(p => `<div class="card tm-a"><div><b>${esc(p.nom)}</b> <span class="small mute">${fmtD(p.at)}</span></div><blockquote>${esc(p.texte)}</blockquote><div class="row"><button type="button" class="btn sm ghost" data-tme="mod" data-u="${esc(p._id)}">Modifier</button><button type="button" class="btn sm ghost" data-tme="sup" data-u="${esc(p._id)}">Supprimer</button></div></div>`).join('') : '';
  box.innerHTML = tous.length ? G.filter(g => g[1].length).map(([t, L]) => `<h3>${t} <span class="chipx">${L.length}</span></h3>` + L.map(carte).join('')).join('') : '<p class="mute">Aucun témoignage d\'étudiant pour le moment.</p>';
  for (const x of box.querySelectorAll('textarea')) { if (garde[x.dataset.u]) x.value = garde[x.dataset.u]; if (x.dataset.u === foc) x.focus() }
}
function carte(t) {
  const pl = t.nomOk ? 'Publier avec le nom' : 'Publier sans le nom', N = t.statut === 'attente' ? nomsDans(t) : [], b = (k, l, c = '') => `<button type="button" class="btn sm ${c}" data-tma="${k}" data-u="${esc(t._id)}">${l}</button>`;
  return `<div class="card tm-a"><div class="row" style="justify-content:space-between"><div><b>${esc(stuName(t._id))}</b> <span class="small mute">${fmtD(t.at)}</span></div><span class="pill ${pillC(DIT[t.statut])}">${DIT[t.statut]}</span></div><blockquote>${esc(t.texte)}</blockquote><p class="small mute" style="margin:0">${t.nomOk ? 'L\'étudiant veut afficher son nom.' : 'Sans nom : « Étudiant du programme ».'}</p>
${N.length ? `<p class="note small" style="margin:0">⚠️ Ce texte contient un nom : ${esc(N.join(', '))}. Refusez-le en demandant de l'enlever si ce nom ne doit pas être public.</p>` : ''}${t.statut === 'attente' && t.pub ? '<p class="small mute" style="margin:0">Une version précédente est en ligne. Publier la remplace, refuser l\'enlève.</p>' : ''}${t.motif && t.statut !== 'attente' ? `<p class="small mute" style="margin:0">Votre message : ${esc(t.motif)}</p>` : ''}
${t.statut === 'attente' ? `<textarea data-u="${esc(t._id)}" maxlength="500" placeholder="Message à l'étudiant en cas de refus (facultatif)" aria-label="Message à l'étudiant"></textarea>` : ''}
<div class="row">${t.statut === 'attente' ? b('publie', pl) + b('refuse', 'Refuser', 'ghost') : t.statut === 'publie' ? b('retire', 'Retirer du site', 'ghost') : b('publie', pl, 'ghost')}</div></div>`;
}
$('#t-temo').addEventListener('click', async e => {
  const b = e.target.closest('[data-tma]'); if (!b || !isAdmin) return; const u = b.dataset.u, statut = b.dataset.tma, t = tous.find(x => x._id === u), dit = x => { $('#tmSay').textContent = x }; if (!t) return;
  const motif = statut === 'publie' ? '' : [...$$('#tmA textarea')].find(x => x.dataset.u === u)?.value.trim() || '';
  const nom = t.nomOk ? members.find(x => x._id === u)?.nom || subsAll[u]?.nom || '' : ''; if (statut === 'publie' && t.nomOk && !nom) return dit('Le nom de cet étudiant n\'est pas encore chargé. Réessayez dans un instant.');
  b.disabled = true;
  try {
    await db.runTransaction(async w => {
      const r = db.doc('temo/' + u), d = (await w.get(r)).data(); if (!d || d.texte !== t.texte || !!d.nomOk !== !!t.nomOk) throw { change: 1 }; // l'étudiant a changé son texte entre-temps : relire avant de décider
      const p = d.pub || (statut === 'publie' ? db.collection('temoPub').doc().id : '');
      if (statut === 'publie') w.set(db.doc('temoPub/' + p), { texte: d.texte, at: Date.now(), nom }); else if (p) w.delete(db.doc('temoPub/' + p));
      w.update(r, { statut, motif, pub: statut === 'publie' ? p : '', nomPub: statut === 'publie' && !!nom, by: uid });
    });
  } catch (x) { console.warn('Témoignage', x); b.disabled = false; return dit(x?.change ? 'L\'étudiant vient de changer ou de supprimer ce texte. Relisez avant de décider.' : 'L\'enregistrement a échoué. Réessayez.') }
  pubs = null; const fait = '✓ ' + (statut === 'publie' ? 'Le témoignage est publié, ' + (nom ? 'avec' : 'sans') + ' le nom.' : statut === 'refuse' ? 'Le témoignage est refusé.' : 'Le témoignage n\'est plus sur le site.'); dit(fait);
  try { const ok = await pushNotif(u, { kind: 'Témoignage', titre: 'Votre témoignage', statut: DIT[statut], message: statut === 'publie' ? 'Merci. Il est maintenant sur le site, ' + (nom ? 'avec' : 'sans') + ' votre nom.' : motif || 'Il n\'est pas visible sur le site. Vous pouvez le modifier et l\'envoyer de nouveau.' }); dit(fait + ' La personne est prévenue sur le site.' + mailTxt(ok)) } catch (x) { console.warn('Notification', x); dit(fait + ' La personne n\'a pas pu être prévenue.') }
});

/* témoignage ajouté par l'équipe : publié directement */
const vide = () => { modif = ''; $('#fTmE').reset(); $('#tmEB').textContent = 'Publier'; $('#tmEX').classList.add('hide') };
$('#fTmE').addEventListener('submit', async e => {
  e.preventDefault(); if (!isAdmin) return; const texte = $('#tmET').value.trim(), nom = $('#tmEN').value.trim(), dit = x => { $('#tmESay').textContent = x };
  if (!texte || !nom) return dit('Écrivez le témoignage et sa signature.');
  $('#tmEB').disabled = true; const r = modif ? db.doc('temoPub/' + modif) : db.collection('temoPub').doc(), etait = modif;
  try { await r.set({ texte, nom, at: enLigne.find(p => p._id === modif)?.at || Date.now() }); vide(); pubs = null; dit(etait ? '✓ La modification est en ligne.' : '✓ Le témoignage est publié.') } catch (x) { console.warn('Témoignage', x); dit('L\'enregistrement a échoué. Votre texte est toujours ici : réessayez.') }
  $('#tmEB').disabled = false;
});
$('#tmEX').onclick = () => { vide(); $('#tmESay').textContent = '' };
$('#tmE').addEventListener('click', async e => {
  const b = e.target.closest('[data-tme]'), p = b && enLigne.find(x => x._id === b.dataset.u); if (!p || !isAdmin) return;
  if (b.dataset.tme === 'mod') { modif = p._id; $('#tmET').value = p.texte; $('#tmEN').value = p.nom || ''; $('#tmEB').textContent = 'Enregistrer'; $('#tmEX').classList.remove('hide'); $('#tmESay').textContent = ''; $('#tmEq').open = true; $('#tmET').focus(); return }
  if (!b.dataset.sur) { b.dataset.sur = 1; b.textContent = 'Oui, supprimer'; return }
  b.disabled = true; try { await db.doc('temoPub/' + p._id).delete(); if (modif === p._id) vide(); pubs = null; $('#tmESay').textContent = '✓ Le témoignage est supprimé.' } catch (x) { console.warn('Témoignage', x); b.disabled = false; $('#tmESay').textContent = 'La suppression a échoué. Réessayez.' }
});

const passe = () => { suivre(); page() };
window.rjTemo = { page: passe, nb: () => attend().length };
passe();
})();

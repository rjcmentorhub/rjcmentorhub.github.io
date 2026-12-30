/* Bilan des suivis, dans la vue d'ensemble de l'Administration (administrateurs seulement).
   Lit ce que l'administration a déjà chargé, plus trois lectures faites au clic : les réponses au formulaire Google, le tableau d'avancement et la boîte de l'équipe.
   N'écrit rien et n'envoie rien : chaque ligne ouvre la fiche où l'on agit. */
(() => {
const J = 864e5, age = t => t ? Math.max(0, Math.floor((Date.now() - t) / J)) : null, dep = t => { const n = age(t); return n === null ? 'date inconnue' : n ? 'depuis ' + n + (n > 1 ? ' jours' : ' jour') : 'depuis aujourd\'hui' };
const ex = u => String(u || '').startsWith('demo-'), lire = async (q, f) => { try { return await q.get() } catch (e) { console.warn('Bilan', f, e.code || e); return null } };
let G = null, le = 0;
async function calcule() {
  const [im, tab, bo] = await Promise.all([lire(db.collection('imported'), 'formulaire'), lire(db.collection('tableau'), 'tableau'), lire(db.collection('boite').where('boites', 'array-contains', 'equipe'), 'boîte')]);
  const D = [], add = (t, aide, L) => D.push({ t, aide, L: L.sort((a, b) => (a.ts || 0) - (b.ts || 0)) }), rate = [im || 'les réponses au formulaire Google', tab || 'les messages aux encadreurs', bo || 'la boîte de l\'équipe'].filter(x => typeof x === 'string');
  const site = siteApps.filter(r => !ex(r._u)), google = (im?.docs || []).map(d => ({ ...d.data(), _k: d.id, source: 'Google Form' })), S = allSubs().filter(s => !ex(s._u)), eleves = stuList().filter(s => !ex(s.u));
  if (im && !imported.length) { imported = google; renderDb() } // sinon une fiche du formulaire Google ne s'ouvrirait pas au premier clic
  const etat = s => reviews[s._u]?.[s.id] || {}, avis = u => notifAll[u]?.items || [];
  // 1. ce qui n'est pas arrivé à la personne
  add('Décisions pas transmises', 'Le statut est enregistré pour l\'équipe, mais l\'étudiant ne le voit pas dans son espace.', site.filter(r => st(r) !== 'Nouveau' && appStAll[r._u]?.[r._id]?.statut !== st(r)).map(r => ({ n: r.nom || '(sans nom)', d: 'Demande : ' + st(r), ts: statuses[key(r)]?.at || r.ts, a: 'avk', k: key(r) })));
  add('Réponses sans notification', 'La réponse est enregistrée, mais aucune notification n\'a été retrouvée. L\'encadreur a pu choisir de ne pas prévenir.', S.filter(s => { const e = etat(s), N = avis(s._u); return e.at && e.statut && e.statut !== 'Reçu' && e.statut !== 'En lecture' && N.length < 50 && !N.some(n => n.at >= e.at - J && (n.ref?.id === s.id || (n.titre || '') === (s.titre || ''))) }).map(s => ({ n: stuName(s._u), d: '« ' + (s.titre || s.type || 'Dépôt') + ' » : ' + etat(s).statut, ts: etat(s).at, a: 'avs', k: s._u + '|' + s.id })));
  add('E-mails non partis', 'La notification est sur le site, mais son e-mail n\'est pas parti ou n\'est pas confirmé. Noté depuis le 31 décembre 2026.', Object.keys(notifAll).filter(u => !ex(u)).flatMap(u => avis(u).filter(n => n.mail === 'non' || n.mail === '?').map(n => ({ n: stuName(u), d: [n.kind, n.titre, n.statut].filter(Boolean).join(' · ') + (n.mail === '?' ? ' (non confirmé)' : ''), ts: n.at, a: 'av', k: 'mem' }))));
  // 2. ce qui attend une réponse
  add('Demandes d\'accompagnement sans réponse', '', site.concat(google).filter(r => st(r) === 'Nouveau').map(r => ({ n: r.nom || '(sans nom)', d: [r.source === 'Site' ? 'Site' : 'Formulaire Google', r.typeTravail].filter(Boolean).join(' · '), ts: r.ts || 0, a: 'avk', k: key(r) })));
  add('Dépôts sans réponse', '', S.filter(s => ['Reçu', 'En lecture'].includes(rs(s._u, s.id))).map(s => { const m = mentors.find(m => m._id === assigns[s._u]?.mentorId); return { n: stuName(s._u), d: '« ' + (s.titre || s.type || 'Dépôt') + ' » · ' + (m ? 'encadreur : ' + m.nom : 'sans encadreur'), ts: s.ts, a: 'avs', k: s._u + '|' + s.id } }));
  const M = {}, msg = (u, n, d, ts) => { if (!ex(u) && !(M[u + d]?.ts <= ts)) M[u + d] = { n, d, ts, a: 'av', k: 'msg' } };
  for (const [u, o] of Object.entries(msgAll)) { const L = o.items || []; let a = 0; for (const i of L) a = i.from === 'etudiant' ? a || i.at : 0; if (a) msg(u, stuName(u), 'à l\'encadreur ou à l\'équipe', a) }
  for (const d of tab?.docs || []) { const r = d.data(); if (r.msg && !M[d.id + 'à l\'encadreur ou à l\'équipe']) msg(d.id, r.nom || stuName(d.id), 'à son encadreur', r.msg) }
  for (const d of bo?.docs || []) { const c = d.data(); let a = 0; for (const i of c.items || []) a = i.de !== 'equipe' ? a || i.at : 0; const k = (c.boites || []).find(x => x !== 'equipe') || ''; if (a) msg(d.id, c.noms?.[k] || (k[0] === 'u' ? stuName(k.slice(2)) : mentors.find(m => 'm_' + m._id === k)?.nom) || 'Conversation', 'à l\'équipe' + (c.objet ? ' : « ' + c.objet + ' »' : ''), a) }
  add('Messages sans réponse', '', Object.values(M));
  add('Publications proposées', '', pendList().filter(p => !ex(p._u)).map(p => ({ n: pubSubsAll[p._u]?.nom || p.soumisPar || '', d: '« ' + (p.titre || '') + ' » · ' + p._st, ts: p.ts, a: 'av', k: 'pub' })));
  const autre = [['temo', window.rjTemo?.nb() || 0, 'témoignage(s) à valider'], ['uni', window.rjInfo?.nb()?.uni || 0, 'demande(s) d\'université'], ['info', window.rjInfo?.nb()?.info || 0, 'annonce(s) à valider'], ['mem', members.filter(m => admAsk(m, m._id)).length, 'demande(s) pour être administrateur']];
  add('Autres validations', '', autre.filter(x => x[1]).map(([k, n, d]) => ({ n: n + ' ' + d, d: '', ts: 0, sans: 1, a: 'av', k })));
  // 3. ce qui n'est pas confirmé ou mal relié
  add('Adresses e-mail pas confirmées', 'La personne a créé un compte mais n\'a jamais ouvert le lien reçu : elle ne peut pas entrer.', comptes.filter(c => !c.last && !ex(c._id)).map(c => ({ n: c.fiche?.nom || c.nom || c.email || '(sans nom)', d: c.email || '', ts: c.created || 0, a: 'av', k: 'cpt' })));
  add('Encadreurs sans compte relié', 'Leur accès n\'est pas ouvert : ils ne reçoivent pas les dépôts sur le site.', mentors.filter(m => !m.uid).map(m => ({ n: m.nom || '', d: stuNb(m._id) + ' étudiant(s) affecté(s)', ts: 0, sans: 1, a: 'av', k: 'eq' })));
  add('Étudiants sans encadreur', '', eleves.filter(s => ((appsAll[s.u] || []).length || (subsAll[s.u]?.items || []).length) && !mOf(s.u)).map(s => ({ n: s.nom, d: (subsAll[s.u]?.items || []).length + ' dépôt(s)', ts: Math.min(...[...(appsAll[s.u] || []), ...(subsAll[s.u]?.items || [])].map(i => i.ts || Infinity), Date.now()), a: 'av', k: 'sans' })));
  add('Affectations mal reliées', 'L\'étudiant est confié à un encadreur supprimé, ou à un ancien compte de l\'encadreur.', Object.entries(assigns).filter(([u, a]) => !ex(u) && a.mentorId && (m => !m || (m.uid && a.mentorUid !== m.uid))(mentors.find(m => m._id === a.mentorId))).map(([u, a]) => ({ n: stuName(u), d: mentors.find(m => m._id === a.mentorId)?.nom || 'encadreur introuvable', ts: a.at || 0, a: 'av', k: 'men' })));
  add('Dépôts vides', 'Ni fichier, ni texte, ni lien : l\'envoi a sans doute été interrompu.', S.filter(s => !s.fileUrl && !s.texte && !s.lien).map(s => ({ n: stuName(s._u), d: '« ' + (s.titre || 'Dépôt') + ' »', ts: s.ts, a: 'avs', k: s._u + '|' + s.id })));
  G = { D, rate }; le = Date.now();
}
const stuNb = id => Object.values(assigns).filter(a => a.mentorId === id).length, quand = x => x.sans ? '' : dep(x.ts), total = () => G.D.reduce((n, g) => n + g.L.length, 0);
function montre() {
  const P = G.D.filter(g => g.L.length), ok = G.D.filter(g => !g.L.length);
  $('#blR').innerHTML = `<p><b>${total() ? total() + (total() > 1 ? ' points à voir' : ' point à voir') : 'Tout est à jour.'}</b> <span class="small mute">Bilan fait à ${esc(new Date(le).toLocaleTimeString('fr', { hour: '2-digit', minute: '2-digit' }))}.</span></p>${G.rate.length ? `<p class="note">Bilan incomplet : impossible de lire ${esc(G.rate.join(', '))}. Réessayez dans un instant.</p>` : ''}`
    + P.map(g => `<details class="acc"><summary>${esc(g.t)} <span class="cnt">${g.L.length}</span></summary><div>${g.aide ? `<p class="small mute">${esc(g.aide)}</p>` : ''}${g.L.map(x => `<button type="button" class="adl" data-${x.a}="${esc(x.k)}"><b>${esc(x.n)}</b><span class="small mute">${esc([x.d, quand(x)].filter(Boolean).join(' · '))}</span></button>`).join('')}</div></details>`).join('')
    + (ok.length ? `<p class="small mute">Rien à signaler : ${esc(ok.map(g => g.t.toLowerCase()).join(', '))}.</p>` : '');
}
// sans nom ni adresse : le résumé peut être collé ailleurs sans livrer les données des étudiants
const resume = () => `Bilan des suivis, ${new Date(le).toLocaleString('fr')}\n` + G.D.map(g => `- ${g.t} : ${g.L.length}` + ((v => v.length ? ` (le plus ancien : ${dep(v[0].ts)})` : '')(g.L.filter(x => x.ts)))).join('\n') + (G.rate.length ? '\nNon lu : ' + G.rate.join(', ') : '');
$('#adT').insertAdjacentHTML('afterend', `<div class="card" id="blC" style="margin-top:26px;border-radius:20px"><h3 style="margin-top:0">Bilan des suivis</h3><p class="mute">Tout ce qui n'est pas arrivé, pas confirmé ou resté sans réponse. Le bilan ne change rien et n'écrit à personne.</p><div class="row" style="gap:8px"><button type="button" class="btn" id="blGo">Faire le bilan</button><button type="button" class="btn ghost hide" id="blCp">Copier le résumé sans les noms</button><span class="small mute" id="blS" role="status"></span></div><div id="blR" style="margin-top:14px"></div></div>`);
$('#blGo').onclick = async e => {
  e.stopPropagation(); const b = $('#blGo'), S = $('#blS'); if (!isAdmin) return; b.disabled = true; S.textContent = 'Lecture en cours…';
  try { await calcule(); montre(); S.textContent = ''; b.textContent = 'Refaire le bilan'; $('#blCp').classList.remove('hide') }
  catch (x) { console.warn('Bilan', x); S.textContent = await window.rjcLimite?.() || 'Le bilan n\'a pas pu être fait. Rechargez la page, puis réessayez.' }
  b.disabled = false;
};
$('#blCp').onclick = async () => { try { await navigator.clipboard.writeText(resume()); $('#blS').textContent = '✓ Résumé copié.' } catch { $('#blS').textContent = 'La copie est bloquée par le navigateur.' } };
})();

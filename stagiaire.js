/* Espace stagiaire, dans l'Administration. Un stagiaire n'est jamais admin : il entre avec son propre compte, dont l'adresse confirmée est celle de sa fiche.
   stagiaires/<e-mail> { prenom, famille, nom (facultatifs : sinon le nom du compte), inv (invitation envoyée le), actif, fin (0 = sans limite), dem (suit les demandes), msg (écrit aux étudiants), doc (ouvre les travaux déposés), at, by } : écrite par un admin seulement.
   tableau/<étudiant> : l'avancement seulement (voir plus bas), pour tous les étudiants.
   suivis/<u_étudiant | d_demande | m_mentor (rappels)> { items: [{ id, at, by, nom, sur, texte }] } : on y ajoute, on n'y change rien.
   La barrière est dans firestore.rules, qui relit cette fiche à chaque accès ; cette page n'affiche que ce que les règles donnent déjà. */
(() => {
let moi = null, vu, FL = []; // fiche du compte connecté ; fiches de tous les stagiaires (admin)
const lu = new Promise(r => vu = r), mail = v => String(v || '').trim().toLowerCase(), moiMail = () => mail(window.firebase?.auth?.().currentUser?.email);
const ouverte = f => !!f && f.actif === true && (!f.fin || Date.now() < f.fin), actif = () => !isAdmin && ouverte(moi), monNom = () => moi?.nom || member?.nom || 'Stagiaire';

const VOIT = f => ['Tous les étudiants : fiche, contacts, encadreur, dépôts (titre, statut, retard)', 'Le tableau de bord des encadreurs, avec un bouton pour leur envoyer un rappel', ...(f.dem ? ['Les demandes d\'accompagnement : réponses, contacts et statut, qu\'il peut changer'] : []), ...(f.msg ? ['Sa messagerie, pour écrire à son nom aux étudiants, aux encadreurs et à l\'équipe'] : []), ...(f.doc ? ['Le contenu des travaux déposés et les avis envoyés'] : []), 'Son journal de suivi', 'Méthodologie, laboratoire, bibliothèque, assistant IA et formation'];
const FERME = f => [...(f.doc ? [] : ['Le contenu des travaux déposés et les avis des encadreurs']), ...(f.dem ? [] : ['Les demandes d\'accompagnement']), 'Les messages privés entre un étudiant et son encadreur ou l\'équipe', 'Les méthodes des encadreurs et les commentaires pas encore envoyés', 'Les rôles, les invitations et les réglages du site', 'La suppression et l\'export de la base, les documents masqués, la gestion des publications'];
const deux = f => `<div class="two sg-l"><div><b>✅ Il voit</b><ul>${VOIT(f).map(x => `<li>${esc(x)}</li>`).join('')}</ul></div><div><b>🔒 Il ne voit pas</b><ul>${FERME(f).map(x => `<li>${esc(x)}</li>`).join('')}</ul></div></div>`;
document.head.insertAdjacentHTML('beforeend', '<style>.sg-l{gap:18px;align-items:start}.sg-l ul{margin:6px 0 0;padding-left:20px;font-size:15px}.sg-l li{margin:4px 0}.sg-c input{width:20px;height:20px;min-height:0;flex:none}.sg-c label{display:flex;gap:10px;align-items:flex-start;font-weight:400;margin:8px 0}.sg-e{border:1px solid var(--line);border-radius:12px;background:var(--card);margin-bottom:10px}.sg-e>summary{padding:14px 16px;cursor:pointer;font-weight:600;overflow-wrap:anywhere}.sg-e>div{padding:0 16px 16px}.sg-n{border-left:3px solid var(--line);padding:2px 0 2px 12px;margin:10px 0;white-space:pre-wrap;overflow-wrap:anywhere}.sg-door{display:grid;gap:18px;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr))}.sg-door h2{font-size:24px}#dbNo:has(.sg-door){background:none;padding:0}body.stg footer [data-etu],body.stg #navStu,body.stg #p-student [data-st=dep]{display:none!important}</style>');

/* ---- la porte de l'Administration, pour qui n'a pas d'accès ---- */
function porte() {
  const d = $('#dbNo'), c = window.firebase?.auth?.().currentUser, em = esc(c?.email || '');
  if (!accessKnown) { d.innerHTML = '<p class="mute">Vérification de votre accès…</p>'; return }
  const conn = a => `<button type="button" class="btn" ${a}>Se connecter</button>`; let s;
  if (window.rjcAttente && !uid) s = `<p class="note">${esc(attenteMsg())}</p>`;
  else if (!uid) s = `<p>Entrez avec l'adresse e-mail à laquelle le responsable vous a invité.</p><div class="row" style="gap:8px">${conn('data-sgconn')}<button type="button" class="btn ghost" data-sgneuf>Première visite : créer mon compte</button></div>`;
  else if (!c?.emailVerified) s = `<p>Vous êtes connecté avec <b>${em}</b>. Confirmez d'abord cette adresse.</p><button type="button" class="btn" data-sgverif>Recevoir le lien</button> <span class="small" role="status"></span>`;
  else if (moi) s = `<p>Votre accès stagiaire est terminé${moi.fin && Date.now() >= moi.fin ? ' depuis le ' + esc(fmtD(moi.fin)) : ''}. Pour le rouvrir, écrivez au responsable.</p>`;
  else s = `<p>Vous êtes connecté avec <b>${em}</b>. Cette adresse n'a pas d'accès stagiaire. Demandez au responsable de l'inviter : votre espace s'ouvrira ici tout seul.</p>`;
  d.innerHTML = `<div class="sg-door"><div class="card"><h2 style="margin-top:0">🎓 Stagiaire</h2>${s}</div><div class="card"><h2 style="margin-top:0">🔑 Responsable</h2><p>${uid ? 'Ce compte n\'ouvre pas l\'administration. Déconnectez-vous, puis entrez avec un compte propriétaire.' : 'Entrez avec un compte propriétaire du site.'}</p>${uid ? '' : conn('data-login')}</div></div>`;
}
$('#dbNo').addEventListener('click', async e => {
  if (e.target.closest('[data-sgneuf]')) return rjcLogin(true, 'Stagiaire', true); if (e.target.closest('[data-sgconn]')) return rjcLogin(false, 'Stagiaire', true);
  const b = e.target.closest('[data-sgverif]'); if (!b) return; b.disabled = true; const s = b.nextElementSibling;
  try { await firebase.auth().currentUser.sendEmailVerification(); s.textContent = 'Lien envoyé. Cliquez dessus, puis rechargez cette page. Regardez aussi dans les spams.' } catch { b.disabled = false; s.textContent = 'Envoi impossible, réessayez dans quelques minutes.' }
});

/* ---- l'espace du stagiaire ; ap : aperçu par un responsable, sans rien écrire ---- */
/* tableau/<étudiant> { nom, mf: fiche du mentor, deps: [{ t: titre, ts, s: statut, r: répondu le }], msg: message sans réponse depuis, act: dernier suivi, maj }
   Chacun de ceux qui ont les données (l'étudiant, son mentor, l'administration) corrige la ligne quand elle a changé. L'administration ne lit pas toutes les boîtes : elle laisse msg. */
const tabVu = {}; let tabT;
async function ligne(u, o) {
  const c = tabVu[u] ||= await db.doc('tableau/' + u).get().then(s => s.data() || {}); o.act = Math.max(o.act || 0, c.act || 0);
  if (Object.keys(o).every(k => JSON.stringify(o[k]) === JSON.stringify(c[k]))) return; const n = { ...o, maj: Date.now() }; await db.doc('tableau/' + u).set(n, { merge: true }); tabVu[u] = { ...c, ...n };
}
const deps = (L, R) => (L || []).slice(-30).map(i => ({ t: String(i.titre || i.fileName || 'Sans titre').slice(0, 100), ts: i.ts || 0, s: R?.[i.id]?.statut || 'Reçu', r: R?.[i.id]?.at || 0 }));
const fait = D => D.reduce((m, d) => Math.max(m, d.r), 0);
function messages(u, vieux, fils) { // le plus ancien message de l'étudiant à son mentor resté sans réponse, et la dernière réponse
  let msg = 0, act = 0; const C = [(vieux || []).map(i => [i.at, i.from === 'etudiant']), ...fils.filter(c => c.boites.includes('u_' + u) && c.boites.some(k => k[0] === 'm')).map(c => c.items.map(i => [i.at, i.de === 'u_' + u]))];
  for (const L of C) { let a = 0; for (const [at, e] of L) if (!e) { a = 0; act = Math.max(act, at) } else a ||= at; if (a && (!msg || a < msg)) msg = a } return { msg, act };
}
async function tableauEcrit() {
  if (!db || !uid || actif()) return; const L = [], lu = K => K.every(k => tabLu.has(k));
  if (isAdmin && lu(['assigns', 'subsAll', 'reviews', 'members'])) for (const s of stuList()) { if (roles[s.u]?.admin || mentors.some(m => m.uid === s.u) || rjStg.est(s.email)) continue; const D = deps(subsAll[s.u]?.items, reviews[s.u]); L.push([s.u, { nom: s.nom, mf: assigns[s.u]?.mentorId || '', deps: D, act: fait(D) }]) }
  const F = espFiche(), fm = F && rjBoite.fils(true); if (fm) for (const u of mesU) { if (!subsAll[u] || !reviews[u] || !msgAll[u]) continue; const nom = mesMem[u]?.nom || subsAll[u].nom; if (!nom) continue; const D = deps(subsAll[u].items, reviews[u]), m = messages(u, msgAll[u].items, fm); L.push([u, { nom, mf: F._id, deps: D, msg: m.msg, act: Math.max(fait(D), m.act) }]) }
  const fe = rjBoite.fils(false); if (!isAdmin && !isMentor() && member?.nom && fe && lu(['sub', 'rev', 'assign', 'msg']) && (me.mentor || me.subs.items.length || me.app?.length)) { const D = deps(me.subs.items, me.rev), m = messages(uid, msgMine?.items, fe); L.push([uid, { nom: member.nom, mf: me.mentor || '', deps: D, msg: m.msg, act: Math.max(fait(D), m.act) }]) }
  if (isAdmin && L.length > 5 && !tableauEcrit.lu) { tableauEcrit.lu = 1; for (const d of (await db.collection('tableau').get()).docs) tabVu[d.id] ||= d.data() }
  for (const [u, o] of L) await ligne(u, o);
}
const tableau = () => { clearTimeout(tabT); tabT = setTimeout(() => tableauEcrit().catch(e => console.warn('Tableau de suivi', e.code || e)), 2500) };

const jours = t => Math.max(0, Math.floor((Date.now() - t) / 864e5)), depuis = t => (n => n ? 'depuis ' + n + (n > 1 ? ' jours' : ' jour') : 'depuis aujourd\'hui')(jours(t));
const attend = r => [...(r.deps || []).filter(d => d.s === 'Reçu' || d.s === 'En lecture').map(d => [d.ts, '« ' + d.t + ' » attend une réponse']), ...(r.msg ? [[r.msg, 'Message sans réponse']] : [])].sort((a, b) => a[0] - b[0]);
const taches = r => { const A = attend(r); return A.length || !r.deps?.length || r.act && jours(r.act) < 14 ? A : [[r.act || r.deps[r.deps.length - 1].ts, 'Aucun suivi récent']] };
const V = {}; // vues affichées : id de l'élément → { f, ap, t (onglet), dem (demandes lues) }
const mailBtn = m => m ? `<a class="btn navy sm" href="mailto:${esc(m)}">E-mail</a>` : '', waBtn = t => { const w = waUrl(t); return w ? `<a class="btn sm" style="background:#1c8a5a" target="_blank" rel="noopener" href="${esc(w)}">WhatsApp</a>` : '' };
function vue(el, f, ap) {
  const v = V[el.id] ||= { t: 'etu', q: '', fil: '' }, avant = v.f; Object.assign(v, { f, ap }); if (!f.dem && v.t === 'dem' || !f.msg && v.t === 'msg') v.t = 'etu';
  const T = [['etu', '📊 Suivi des étudiants'], ['men', '🧑‍🏫 Encadreurs'], ...(f.dem ? [['dem', '📋 Demandes']] : []), ...(f.msg ? [['msg', '✉️ Messages']] : []), ['res', '📚 Ressources']];
  if (avant && el.querySelector('.tabs') && JSON.stringify([avant.dem, avant.msg, avant.doc, avant.fin]) === JSON.stringify([f.dem, f.msg, f.doc, f.fin])) return;
  $('#sgMsgBox')?.contains($('#bt-stu')) && !ap && $('#st-msg').append($('#bt-stu')); // la messagerie est prêtée : ne pas l'effacer
  v.lignes = null; v.q = v.fil = ''; el.innerHTML = `<p class="mute">Bonjour${f.prenom || !ap && member?.prenom ? ' ' + esc(f.prenom || member.prenom) : ''}. Voici l\'avancement de tous les étudiants et ce que chaque encadreur a encore à faire.${f.fin ? ' Votre accès est ouvert jusqu\'au ' + esc(fmtD(f.fin)) + '.' : ''}</p>
<div class="tabs" role="tablist">${T.map(([k, n]) => `<button type="button" role="tab" data-sg="${k}" aria-selected="${k === v.t}">${n}${k === 'msg' && !ap ? ' <span class="cnt hide" data-nstu></span>' : ''}</button>`).join('')}</div>
<div data-sgp="etu"><div class="row" style="margin-bottom:12px;gap:8px"><input type="search" data-sgqe placeholder="Chercher un étudiant ou un encadreur" aria-label="Chercher un étudiant" style="flex:1 1 200px;max-width:360px"><select data-sgfl aria-label="Filtrer" style="max-width:240px"><option value="">Tous</option><option value="att">En attente d'une réponse</option><option value="sans">Sans encadreur</option></select><button type="button" class="btn ghost sm" data-sgre>Actualiser</button></div><div data-sget></div></div>
<div data-sgp="men"><div data-sgme></div></div>
<div data-sgp="dem"><div class="row" style="margin-bottom:12px"><input type="search" data-sgq placeholder="Rechercher (nom, filière, sujet…)" aria-label="Rechercher une demande" style="max-width:360px"></div><div data-sgd></div></div>
<div data-sgp="msg">${ap ? '<p class="note">Ici, le stagiaire écrit aux étudiants, aux encadreurs et à l\'équipe, et lit leurs réponses. Sa boîte est à lui : elle ne montre aucune autre conversation.</p>' : '<div id="sgMsgBox"></div>'}</div>
<div data-sgp="res"><div class="sg-door">${[['education', '🎓 Formation', 'Les sessions et leurs exercices'], ['learn', '🧭 Auto-formation', '36 modules avec exercices et quiz'], ['methodology', '📘 Méthodologie', 'Les cours de méthodologie'], ['laboratory', '🔬 Laboratoire', 'Les outils de recherche'], ['library', '📚 Bibliothèque', 'Livres, guides et bases'], ['ai', '🤖 Assistant IA', 'Poser une question de méthode']].map(([h, n, t]) => `<a class="card" href="#${h}" style="text-decoration:none;color:inherit"><b>${n}</b><br><span class="small mute">${t}</span></a>`).join('')}</div></div>`;
  if (!ap && f.msg) $('#sgMsgBox').append($('#bt-stu')); onglet(el, v.t); if (v.t !== 'etu' && v.t !== 'men') suivi(el); /* les destinataires des messages viennent de là */ if (!ap) window.rjBoite?.maj();
}
function onglet(el, t) {
  const v = V[el.id]; v.t = t; for (const b of el.querySelectorAll('[data-sg]')) b.setAttribute('aria-selected', b.dataset.sg === t); for (const p of el.querySelectorAll('[data-sgp]')) p.classList.toggle('hide', p.dataset.sgp !== t);
  if (t === 'etu' || t === 'men') suivi(el); if (t === 'dem') demandes(el); if (t === 'msg' && !v.ap) window.rjBoite?.maj();
}
const notes = L => (L || []).slice().reverse().map(n => `<div class="sg-n"><span class="small mute">${esc(n.nom || '')} · ${esc(fmtD(n.at))}</span><br>${esc(n.texte)}</div>`).join('') || '<p class="small mute">Aucune note pour le moment.</p>';
const journal = (k, sur, L, ap) => `<h4 style="margin:18px 0 4px">Journal de suivi</h4><p class="small mute" style="margin:0 0 8px">Lu par le responsable, jamais par l'étudiant.</p>${ap ? '' : `<form data-sgj="${esc(k)}" data-sur="${esc(sur)}"><label class="small">Nouvelle note<textarea maxlength="3000" style="min-height:70px" placeholder="Appel, relance, point à revoir…"></textarea></label><div class="row" style="gap:8px;margin-top:6px"><button class="btn sm">Ajouter la note</button><span class="small mute" role="status"></span></div></form>`}<div data-sgn>${notes(L)}</div>`;
const insc = {}; // date d'inscription de chaque étudiant, lue une fois dans sa fiche
async function inscrits(L) {
  await Promise.all(L.filter(r => !(r.u in insc)).map(async r => { try { insc[r.u] = (await lire('members/' + r.u))?.created || (await lire('comptes/' + r.u))?.created || 0 } catch (e) { console.warn('Date d\'inscription', e.code || e) } }));
  for (const r of L) r.ins = insc[r.u] || 0; return L.sort((x, y) => (x.ins || Infinity) - (y.ins || Infinity) || String(x.nom).localeCompare(String(y.nom), 'fr'));
}
async function suivi(el, neuf) {
  const v = V[el.id]; if (v.lignes && !neuf) return montreSuivi(el); if (!v.lignes) el.querySelector('[data-sget]').innerHTML = el.querySelector('[data-sgme]').innerHTML = '<p class="mute">Chargement…</p>';
  try {
    const [s, ...R] = await Promise.all([db.collection('tableau').get(), ...mentors.map(m => lire('suivis/m_' + m._id))]);
    v.lignes = await inscrits(s.docs.map(d => ({ ...d.data(), u: d.id })).filter(r => r.nom)); v.rap = Object.fromEntries(mentors.map((m, i) => [m._id, R[i]?.items || []])); montreSuivi(el);
  } catch (e) { console.warn('Espace stagiaire', e); el.querySelector('[data-sget]').innerHTML = el.querySelector('[data-sgme]').innerHTML = '<p class="note">Le tableau ne peut pas être lu pour le moment. Réessayez dans un instant.</p>' }
}
const nomMen = r => mentors.find(m => m._id === r.mf)?.nom || '', depot = d => `<div class="li"><b>${esc(d.t)}</b> <span class="pill ${pillC(d.s)}">${esc(d.s)}</span><br><span class="small mute">Déposé le ${esc(fmtD(d.ts))}${d.r ? ' · réponse le ' + esc(fmtD(d.r)) : ''}</span></div>`;
function montreSuivi(el) {
  const v = V[el.id], q = norm(v.q), box = el.querySelector('[data-sget]'), ouverts = new Set([...box.querySelectorAll('details[open][data-sgu]')].map(d => d.dataset.sgu));
  const L = v.lignes.filter(r => (!q || norm(r.nom + ' ' + nomMen(r)).includes(q)) && (!v.fil || (v.fil === 'att' ? attend(r).length : !nomMen(r))));
  box.innerHTML = `<p class="small mute">${L.length} étudiant${L.length > 1 ? 's' : ''}</p>` + L.map(r => { const A = attend(r); return `<details class="sg-e" data-sgu="${esc(r.u)}"><summary>${esc(r.nom)} ${A.length ? `<span class="pill Nouveau">${A.length} en attente</span>` : ''}<br><span class="small mute" style="font-weight:400">${esc([r.ins ? 'Inscrit le ' + fmtD(r.ins) : '', nomMen(r) ? 'Encadreur : ' + nomMen(r) : 'Sans encadreur', (r.deps?.length || 0) + ' dépôt' + (r.deps?.length > 1 ? 's' : ''), A.length ? 'attend ' + depuis(A[0][0]) : r.act ? 'dernier suivi le ' + fmtD(r.act) : ''].filter(Boolean).join(' · '))}</span></summary><div></div></details>` }).join('');
  for (const d of box.querySelectorAll('[data-sgu]')) if (ouverts.has(d.dataset.sgu)) d.open = true;
  const M = mentors.map(m => ({ m, E: v.lignes.filter(r => r.mf === m._id) })).map(x => ({ ...x, T: x.E.flatMap(r => taches(r).map(t => [t[0], r.nom, t[1]])).sort((a, b) => a[0] - b[0]) })).sort((a, b) => b.T.length - a.T.length); v.tach = Object.fromEntries(M.map(x => [x.m._id, x.T]));
  el.querySelector('[data-sgme]').innerHTML = M.map(({ m, E, T }) => { const d = v.rap[m._id]?.at(-1), tot = d && Date.now() - d.at < 864e5; return `<div class="card" style="margin-bottom:12px" data-sgm="${esc(m._id)}"><div class="row" style="justify-content:space-between;gap:8px"><b>${esc(m.nom)}</b><span class="pill ${T.length ? 'Nouveau' : 'Terminé'}">${T.length ? T.length + (T.length > 1 ? ' tâches' : ' tâche') + ' à faire' : 'À jour'}</span></div><span class="small mute">${E.length} étudiant${E.length > 1 ? 's' : ''}${d ? ' · dernier rappel le ' + esc(fmtD(d.at)) + (d.nom ? ' par ' + esc(d.nom) : '') : ''}</span>
${T.length ? `<ul class="small" style="padding-left:20px;margin:10px 0">${T.slice(0, 12).map(t => `<li><b>${esc(t[1])}</b> : ${esc(t[2])}, ${esc(depuis(t[0]))}</li>`).join('')}${T.length > 12 ? `<li>et ${T.length - 12} de plus</li>` : ''}</ul>${v.ap ? '' : tot ? '<p class="small mute" style="margin:0">Un rappel est parti il y a moins de 24 heures.</p>' : '<button type="button" class="btn sm" data-sgr>Rappeler</button>'}` : ''}<div data-sgrf></div></div>` }).join('') || '<p class="note">Aucun encadreur pour le moment.</p>';
}
function rappelTexte(m, T) { return `Bonjour ${m.prenom || m.nom},\n\nPetit rappel : ${T.length > 1 ? 'ces suivis attendent' : 'ce suivi attend'} une action de votre part sur RJC MentorHub.\n\n${T.slice(0, 12).map(t => '- ' + t[1] + ' : ' + t[2] + ', ' + depuis(t[0])).join('\n')}${T.length > 12 ? '\n- et ' + (T.length - 12) + ' de plus' : ''}\n\nMerci,\n${monNom()}` }
async function noter(k, sur, texte) { const r = db.doc('suivis/' + k), n = { id: nid(), at: Date.now(), by: uid, nom: monNom(), sur, texte }; return db.runTransaction(async t => { const L = [...((await t.get(r)).data()?.items || []), n]; t.set(r, { items: L }); return L }) }
const lire = p => db.doc(p).get().then(s => s.exists ? s.data() : null);
async function etudiant(d, v) {
  const u = d.dataset.sgu, l = v.lignes.find(r => r.u === u), nom = l.nom, b = d.querySelector('div'); b.innerHTML = '<p class="mute">Chargement…</p>';
  try {
    const [m, c, j, s, r] = await Promise.all(['members/', 'comptes/', 'suivis/u_', ...(v.f.doc ? ['subs/', 'review/'] : [])].map(p => lire(p + u))), x = { ...c?.fiche, ...m }, em = x.email || c?.email || '';
    const D = (s?.items || []).slice().sort((a, b) => (b.ts || 0) - (a.ts || 0)); d._dep = D;
    b.innerHTML = `<p style="margin:0 0 8px">${esc([x.filiere, x.etab, x.niveau].filter(Boolean).join(' · ') || 'Études non renseignées')}<br><span class="small mute">${esc([em, x.tel].filter(Boolean).join(' · '))}</span></p>
<div class="row" style="gap:6px">${waBtn(x.tel)}${mailBtn(em)}${v.f.msg && !v.ap ? `<button type="button" class="btn ghost sm" data-sgec="${esc(u)}">Écrire sur le site</button>` : ''}</div>
${taches(l).map(a => `<p class="small" style="margin:8px 0 0">⏳ ${esc(a[1])}, ${esc(depuis(a[0]))}</p>`).join('')}
<h4 style="margin:18px 0 4px">Travaux déposés</h4>${!v.f.doc ? (l.deps || []).slice().reverse().map(depot).join('') || '<p class="small mute">Aucun travail déposé.</p>' : D.map((i, n) => { const a = r?.[i.id]; return `<div class="li"><b>${esc(i.titre || i.fileName || 'Sans titre')}</b> <span class="pill ${pillC(a?.statut || 'Reçu')}">${esc(a?.statut || 'Reçu')}</span><br><span class="small mute">${esc([i.type, fmtD(i.ts)].filter(Boolean).join(' · '))}</span>${a?.commentaire ? `<details class="small"><summary>Avis envoyé à l'étudiant</summary><div class="sg-n">${esc(a.commentaire)}</div></details>` : ''}<div class="row" style="gap:6px;margin-top:6px"><button type="button" class="btn ghost sm" data-sgo="${n}">Lire</button></div></div>` }).join('') || '<p class="small mute">Aucun travail déposé.</p>'}${journal('u_' + u, nom, j?.items, v.ap)}`;
  } catch (e) { console.warn('Espace stagiaire', e); d.open = false; b.innerHTML = ''; effAvis('Ce dossier ne peut pas être ouvert pour le moment.') }
}
const dKey = r => 'd_' + key(r);
async function demandes(el) {
  const v = V[el.id], box = el.querySelector('[data-sgd]'); if (v.dem) return listeDem(el); box.innerHTML = '<p class="mute">Chargement…</p>';
  try {
    const [g, a, s] = await Promise.all(['imported', 'applications', 'status'].map(c => db.collection(c).get()));
    v.so = Object.fromEntries(s.docs.map(d => [d.id, d.data()])); v.st = Object.fromEntries(s.docs.map(d => [d.id, d.data().statut]));
    v.dem = g.docs.map(d => ({ ...d.data(), _k: d.id, source: 'Google Form' })).concat(a.docs.flatMap(d => (d.data().items || []).filter(i => !i.genre).map(i => ({ ...i, source: 'Site', _k: d.id + '-' + i.id, _u: d.id, _id: i.id })))).sort(ancien('ts')); listeDem(el);
  } catch (e) { console.warn('Espace stagiaire', e); box.innerHTML = '<p class="note">Les demandes ne peuvent pas être lues pour le moment.</p>' }
}
function listeDem(el) {
  const v = V[el.id], q = norm(el.querySelector('[data-sgq]').value.trim()), L = v.dem.filter(r => !q || norm(FIELDS.map(f => r[f[0]] || '').join(' ')).includes(q));
  el.querySelector('[data-sgd]').innerHTML = `<p class="small mute">${L.length} demande${L.length > 1 ? 's' : ''}</p>` + L.map(r => `<details class="sg-e" data-sgk="${esc(key(r))}"><summary>${esc(r.nom || '(sans nom)')} <span class="pill ${esc((v.st[key(r)] || 'Nouveau').split(' ')[0])}">${esc(v.st[key(r)] || 'Nouveau')}</span><br><span class="small mute" style="font-weight:400">${esc([r.horodateur?.split(' ')[0], r.typeTravail, r.filiere].filter(Boolean).join(' · '))}</span></summary><div></div></details>`).join('');
}
function decision(r, v) {
  const k = key(r), s = v.so[k] || {}, opt = ACT_APP.map(a => a[0]); if (v.ap) return ''; const site = r.source === 'Site' && v.f.msg;
  return `<form data-sgd2="${esc(k)}" class="note" style="margin-bottom:12px"><label>Statut<select>${[...new Set([s.statut || 'Nouveau', ...opt])].map(o => `<option>${esc(o)}</option>`).join('')}</select></label><label>Message à la personne<textarea maxlength="4000" style="min-height:80px">${esc(s.message || '')}</textarea></label>${s.note ? `<p class="small"><b>Note de l'équipe :</b> ${esc(s.note)}</p>` : ''}${site ? '<label class="row small" style="gap:8px;font-weight:600"><input type="checkbox" checked style="width:auto;min-height:0">Lui envoyer ce message sur le site, avec une copie par e-mail</label>' : '<p class="small mute">Pour la prévenir, envoyez-lui le message par WhatsApp ou e-mail.</p>'}<div class="row" style="gap:8px"><button class="btn sm">✓ Valider</button><span class="small mute" role="status">${s.at ? 'Dernière mise à jour : ' + esc(fmtD(s.at)) : ''}</span></div></form>`;
}
async function decide(F, v) {
  const k = F.dataset.sgd2, r = v.dem.find(x => key(x) === k), statut = F.querySelector('select').value, message = F.querySelector('textarea').value.trim(), S = F.querySelector('[role=status]'), b = F.querySelector('button'), dire = F.querySelector('input')?.checked && message;
  if (statut === 'Nouveau') { S.textContent = 'Choisissez d\'abord un statut.'; return } b.disabled = true; S.textContent = 'Enregistrement…'; const n = { statut, message, at: Date.now(), by: uid };
  try { await db.doc('status/' + k).set(n, { merge: true }); if (r._u) await setAppSt(r._u, r._id, { statut, message }) } catch (x) { console.warn('Demande', x); S.textContent = 'Le statut n\'a pas été enregistré. Réessayez.'; b.disabled = false; return }
  v.so[k] = { ...v.so[k], ...n }; v.st[k] = statut; const P = F.closest('details').querySelector('summary .pill'); P.className = 'pill ' + pillC(statut); P.textContent = statut; let t = '✓ Statut enregistré.';
  if (dire) try { t += ' ' + await rjBoite.poste('u_' + r._u, { objet: 'Votre demande d\'accompagnement : ' + statut, texte: message }) } catch (x) { console.warn('Demande', x); t += ' Le message n\'est pas parti : écrivez-lui par WhatsApp ou e-mail.' } S.textContent = t; b.disabled = false;
}
async function demande(d, v) {
  const r = v.dem.find(x => key(x) === d.dataset.sgk), b = d.querySelector('div'); if (!r) return; b.innerHTML = '<p class="mute">Chargement…</p>';
  try { const j = await lire('suivis/' + dKey(r)); b.innerHTML = `<div class="row" style="gap:6px;margin-bottom:10px">${waBtn(r.tel)}${mailBtn(r.email)}</div>${decision(r, v)}${FIELDS.filter(f => r[f[0]]).map(f => `<p class="small" style="margin:4px 0"><b>${esc(f[1])} :</b> ${esc(r[f[0]])}</p>`).join('')}${journal(dKey(r), r.nom || '', j?.items, v.ap)}` }
  catch (e) { console.warn('Espace stagiaire', e); d.open = false; b.innerHTML = ''; effAvis('Cette demande ne peut pas être ouverte pour le moment.') }
}
for (const id of ['stgVue', 'sgApercu']) {
  const el = document.getElementById(id);
  el.addEventListener('toggle', e => { const d = e.target; if (!d.open) return; if (d.dataset.sgu) { etudiant(d, V[id]) } else if (d.dataset.sgk) demande(d, V[id]) }, true);
  el.addEventListener('input', debounce(e => { if (e.target.matches('[data-sgq]') && V[id].dem) listeDem(el); if (e.target.matches('[data-sgqe]') && V[id].lignes) { V[id].q = e.target.value.trim(); montreSuivi(el) } }, 150));
  el.addEventListener('change', e => { const D = e.target.closest('[data-sgd2]'); if (D && e.target.matches('select')) { const T = D.querySelector('textarea'), r = V[id].dem.find(x => key(x) === D.dataset.sgd2); if (isTpl(T.value, MSG_APP) && MSG_APP[e.target.value]) T.value = MSG_APP[e.target.value](first(r.prenom || r.nom)) } if (e.target.matches('[data-sgfl]') && V[id].lignes) { V[id].fil = e.target.value; montreSuivi(el) } });
  el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const s = b.dataset;
    const v = V[id], C = b.closest('[data-sgm]'), m = C && mentors.find(x => x._id === C.dataset.sgm);
    if (s.sg) onglet(el, s.sg);
    else if ('sgre' in s) { b.disabled = true; suivi(el, true).then(() => b.disabled = false) }
    else if ('sgr' in s) { C.querySelector('[data-sgrf]').innerHTML = '<label class="small">Message à l\'encadreur<textarea maxlength="4000" style="min-height:190px"></textarea></label><div class="row" style="gap:8px;margin-top:6px"><button type="button" class="btn sm" data-sgrok>Envoyer le rappel</button><button type="button" class="btn ghost sm" data-sgrx>Annuler</button><span class="small mute" role="status"></span></div>'; C.querySelector('textarea').value = rappelTexte(m, v.tach[m._id]); b.classList.add('hide') }
    else if ('sgrx' in s) montreSuivi(el);
    else if ('sgrok' in s) { const texte = C.querySelector('textarea').value.trim(), S = C.querySelector('[data-sgrf] [role=status]'); if (!texte) return; b.disabled = true; S.textContent = 'Envoi…';
      (async () => { let r; try { r = await rjBoite.poste('m_' + m._id, { objet: 'Rappel : suivis en attente', texte }) } catch (x) { console.warn('Rappel', x); S.textContent = 'Le rappel n\'est pas parti. Réessayez.'; b.disabled = false; return }
        v.rap[m._id] = await noter('m_' + m._id, m.nom, 'Rappel envoyé : ' + v.tach[m._id].length + ' tâche(s) en attente').catch(() => [{ at: Date.now(), nom: monNom() }]); effAvis(r); montreSuivi(el) })() }
    else if (s.sgec) { onglet(el, 'msg'); rjBoite.ecrire(s.sgec, 'p-student') }
    else if (s.sgo) { const { titre, fileName, fileUrl, fileType, texte, lien } = b.closest('[data-sgu]')._dep[+s.sgo]; openFile({ titre: titre || fileName, fileName, fileUrl, fileType, texte, lien }) }
  });
  el.addEventListener('submit', async e => {
    const D = e.target.closest('[data-sgd2]'); if (D) { e.preventDefault(); return decide(D, V[id]) }
    const F = e.target.closest('[data-sgj]'); if (!F) return; e.preventDefault(); const T = F.querySelector('textarea'), S = F.querySelector('[role=status]'), b = F.querySelector('button'), texte = T.value.trim(); if (!texte) { S.textContent = 'Écrivez une note.'; return }
    b.disabled = true; S.textContent = 'Enregistrement…';
    try { const L = await noter(F.dataset.sgj, F.dataset.sur, texte); T.value = ''; S.textContent = '✓ Note enregistrée.'; F.parentElement.querySelector('[data-sgn]').innerHTML = notes(L) } catch (x) { console.warn('Suivi', x); S.textContent = 'La note n\'a pas été enregistrée. Réessayez.' } b.disabled = false;
  });
}

/* ---- côté responsable : Administration > Stagiaires ---- */
let edit = '', voir = '';
const cptDe = f => comptes.find(c => mail(c.email) === f._id), nomDe = f => f.nom || (c => c && (members.find(m => m._id === c._id)?.nom || c.fiche?.nom || c.nom))(cptDe(f)) || f._id;
$('#t-stg').querySelector('[data-sgform]').innerHTML = `<h3 id="sgT" style="margin-top:0">Inviter un stagiaire</h3><form id="fStg" novalidate>
<div><label class="req" for="sg_m">E-mail du stagiaire</label><input id="sg_m" type="email" autocomplete="off"></div>
<details id="sgPlus"><summary>Autres réglages (facultatif)</summary>
<fieldset class="sg-c" style="border:0;padding:0;margin:0"><legend class="q" style="padding:0">Il peut aussi</legend><label><input type="checkbox" id="sg_d" checked><span><b>Suivre les demandes d'accompagnement</b><br><span class="small mute">Réponses au formulaire, contacts, et changement de statut.</span></span></label><label><input type="checkbox" id="sg_e" checked><span><b>Écrire aux étudiants sur le site</b><br><span class="small mute">Depuis sa propre messagerie, à son nom.</span></span></label><label><input type="checkbox" id="sg_o"><span><b>Ouvrir les travaux déposés</b><br><span class="small mute">Contenu des documents et avis des encadreurs. Fermé si vous ne cochez pas.</span></span></label></fieldset><div class="grid"><div><label for="sg_p">Prénom</label><input id="sg_p" autocomplete="off"></div><div><label for="sg_n">Nom</label><input id="sg_n" autocomplete="off"></div></div><div><label for="sg_f">Fin du stage</label><input id="sg_f" type="date"></div></details>
<div class="err" id="sgErr" role="status"></div><div class="row"><button class="btn" id="sgOk">Envoyer l'invitation</button><button type="button" class="btn ghost" id="sgAnn">Annuler</button></div></form>`;
function remplit(f) {
  edit = f?._id && !f._neuf ? f._id : ''; $('#sgErr').textContent = ''; $('#sgT').textContent = edit ? 'Modifier : ' + nomDe(f) : 'Inviter un stagiaire'; $('#sgOk').textContent = edit ? 'Enregistrer' : 'Envoyer l\'invitation'; $('#sgPlus').open = !!edit; $('#sg_p').value = f?.prenom || ''; $('#sg_n').value = f?.famille || ''; $('#sg_m').value = f?._id || ''; $('#sg_m').disabled = !!edit; 
  $('#sg_f').value = f?.fin ? new Date(f.fin - new Date(f.fin).getTimezoneOffset() * 6e4).toISOString().slice(0, 10) : ''; $('#sg_d').checked = f?.dem ?? true; $('#sg_e').checked = f?.msg ?? true; $('#sg_o').checked = !!f?.doc;
}
$('#sgAnn').onclick = () => remplit();
$('#fStg').onsubmit = async e => {
  e.preventDefault(); const E = $('#sgErr'), p = $('#sg_p').value.trim(), n = $('#sg_n').value.trim(), m = edit || mail($('#sg_m').value), j = $('#sg_f').value, b = $('#sgOk');
  if (!/^[^\s@\/]+@[^\s@\/]+\.[^\s@\/]+$/.test(m)) { E.textContent = 'Entrez l\'e-mail du stagiaire.'; $('#sg_m').focus(); return }
  if (m === PRINCIPAL) { E.textContent = 'C\'est l\'adresse commune du site, qui ouvre tout. Entrez l\'e-mail personnel du stagiaire.'; return }
  const c = comptes.find(c => mail(c.email) === m); if (c && roles[c._id]?.admin) { E.textContent = 'Cette personne est propriétaire : elle a déjà toute l\'administration. Retirez-lui d\'abord ce rôle.'; return }
  if (mentors.some(x => mail(x.email) === m || c && x.uid === c._id)) { E.textContent = 'Cette adresse est celle d\'un encadreur. Un compte de stagiaire agit toujours comme stagiaire : entrez une autre adresse.'; return }
  if (!edit && FL.some(f => f._id === m)) { E.textContent = 'Cette personne est déjà dans la liste : cliquez sur Modifier.'; return }
  const fin = j ? new Date(j + 'T23:59:59').getTime() : 0, neuf = !edit; if (fin && fin < Date.now()) { E.textContent = 'La date de fin est déjà passée.'; return }
  b.disabled = true;
  try { E.textContent = neuf ? 'Envoi de l\'invitation…' : 'Enregistrement…'; const old = FL.find(f => f._id === m); await db.doc('stagiaires/' + m).set({ prenom: p, famille: n, nom: (p + ' ' + n).trim(), inv: old?.inv || 0, actif: neuf || old?.actif !== false, fin, dem: $('#sg_d').checked, msg: $('#sg_e').checked, doc: $('#sg_o').checked, at: Date.now(), by: uid }); const r = neuf ? await envoi(m) : ''; remplit(); E.textContent = neuf ? r : '✓ Accès mis à jour.' } catch (x) { console.warn('Stagiaire', x); E.textContent = 'Échec de l\'enregistrement, réessayez.' } b.disabled = false;
};
const NON = { limite: 'la limite d\'e-mails est atteinte pour cette heure', refus: 'l\'envoi a été refusé' };
async function envoi(m) { // le script relit la fiche dans la base : il n'écrit qu'à une adresse déjà invitée
  const r = await window.rjcInvite?.(m); if (!r?.ok) return `L'accès est ouvert, mais l'e-mail n'est pas parti : ${NON[r?.raison] || 'le service d\'e-mails ne répond pas'}. Utilisez « Copier l'invitation » dans la liste.`;
  await db.doc('stagiaires/' + m).set({ inv: Date.now() }, { merge: true }).catch(() => {}); return '✓ Invitation envoyée à ' + m + '.';
}
const invit = f => `Bonjour${f.prenom ? ' ' + f.prenom : ''},\n\nVotre espace stagiaire RJC MentorHub est prêt.\n\n1. Ouvrez ${location.origin}/#database\n2. Dans « Stagiaire », créez votre compte avec cette adresse : ${f._id}\n3. Confirmez votre adresse avec le lien reçu par e-mail (regardez aussi dans les spams).\n\nVotre espace s'ouvre ensuite tout seul.${f.fin ? '\nVotre accès est ouvert jusqu\'au ' + fmtD(f.fin) + '.' : ''}\n\nRJC MentorHub`;
function liste() {
  if (!isAdmin) return; const t = $('#dbTabs [data-t=stg]'); t.textContent = '🎓 Stagiaires' + (FL.length ? ' (' + FL.filter(ouverte).length + ')' : '');
  const box = $('#sgList'), ouverts = new Set([...box.querySelectorAll('details[open]')].map(d => d.dataset.k));
  box.innerHTML = FL.map(f => { const c = comptes.find(c => mail(c.email) === f._id), on = ouverte(f), [k, e] = !f.actif ? ['Refusé', 'Accès retiré'] : !on ? ['Annulé', 'Stage terminé'] : !c ? f.inv ? ['En', 'Invitation envoyée'] : ['Nouveau', 'Pas encore invité'] : !c.last ? ['En', 'E-mail à confirmer'] : ['Terminé', 'Actif'];
    return `<div class="li" data-sgf="${esc(f._id)}"><b>${esc(nomDe(f))}</b> <span class="pill ${k}">${e}</span><br><span class="small mute">${esc([f._id, f.fin ? 'jusqu\'au ' + fmtD(f.fin) : 'sans date de fin'].join(' · '))}</span>
<details class="small" data-k="${esc(f._id)}"><summary>Ce qu'il voit et ne voit pas</summary>${deux(f)}</details>
<div class="row" style="gap:6px;margin-top:8px">${on && !c ? `<button type="button" class="btn sm" data-sga="env">${f.inv ? 'Renvoyer l\'invitation' : 'Envoyer l\'invitation'}</button><button type="button" class="btn ghost sm" data-sga="cop">Copier l'invitation</button>` : ''}<button type="button" class="btn ghost sm" data-sga="mod">Modifier</button><button type="button" class="btn ghost sm" data-sga="ape">Voir son espace</button><button type="button" class="btn ghost sm" data-sga="${on ? 'ret' : 'rouv'}">${on ? 'Retirer l\'accès' : 'Rouvrir l\'accès'}</button>${on ? '' : '<button type="button" class="btn ghost sm" data-sga="sup">Supprimer de la liste</button>'}</div></div>` }).join('') || '<p class="mute">Aucun stagiaire. Invitez le premier avec le formulaire.</p>';
  for (const d of box.querySelectorAll('details')) d.open = ouverts.has(d.dataset.k);
  const A = comptes.filter(c => (c.profil === 'Stagiaire' || roles[c._id]?.stagiaire) && !roles[c._id]?.admin && !FL.some(f => f._id === mail(c.email)));
  $('#sgAtt').innerHTML = A.length ? `<h4 style="margin:22px 0 4px">Inscrits comme stagiaires, sans accès</h4>${A.map(c => `<div class="li">${esc(c.fiche?.nom || c.nom || members.find(m => m._id === c._id)?.nom || c.email)}<br><span class="small mute">${esc(c.email)}</span> <button type="button" class="btn ghost sm" data-sgi="${esc(c._id)}">Préparer son accès</button></div>`).join('')}` : '';
  if (voir) { const f = FL.find(f => f._id === voir); if (f) vue($('#sgApercu'), f, true) }
}
function prepare(u) { const c = comptes.find(c => c._id === u), m = members.find(m => m._id === u) || {}, x = { ...c?.fiche, ...m }, em = mail(c?.email || m.email), f = FL.find(f => f._id === em); $('#dbTabs [data-t=stg]').click(); remplit(f || { _neuf: 1, _id: em, prenom: x.prenom || '', famille: x.nomFamille || x.nom || c?.nom || '' }); $('#t-stg').scrollIntoView({ block: 'start' }) }
$('#t-stg').addEventListener('click', async e => {
  const p = e.target.closest('[data-sgi]'); if (p) return prepare(p.dataset.sgi);
  if (e.target.closest('[data-sgfin]')) { voir = ''; $('#sgAp').classList.add('hide'); return }
  const s = e.target.closest('[data-sgsuiv]'); if (s) { s.disabled = true; try { const L = (await db.collection('suivis').get()).docs.flatMap(d => d.data().items || []).sort((a, b) => b.at - a.at).slice(0, 100); $('#sgSuiv').innerHTML = L.map(n => `<div class="sg-n"><span class="small mute">${esc(n.nom)} · ${esc(fmtD(n.at))}${n.sur ? ' · au sujet de ' + esc(n.sur) : ''}</span><br>${esc(n.texte)}</div>`).join('') || '<p class="mute small">Aucune note pour le moment.</p>' } catch { $('#sgSuiv').textContent = 'Les notes ne peuvent pas être lues pour le moment.' } s.disabled = false; return }
  const b = e.target.closest('[data-sga]'); if (!b) return; const f = FL.find(f => f._id === b.closest('[data-sgf]').dataset.sgf), a = b.dataset.sga; if (!f) return;
  if (a === 'mod') { remplit(f); $('#sgT').scrollIntoView({ block: 'center' }) }
  else if (a === 'env') { b.disabled = true; b.textContent = 'Envoi…'; effAvis(await envoi(f._id)); liste() }
  else if (a === 'cop') { try { await navigator.clipboard.writeText(invit(f)); b.textContent = 'Copié ✓' } catch { b.textContent = 'Copie refusée' } }
  else if (a === 'ape') { voir = f._id; delete V.sgApercu; $('#sgApercu').innerHTML = ''; $('#sgAp').classList.remove('hide'); $('#sgAp b').textContent = 'Aperçu de l\'espace de ' + nomDe(f); vue($('#sgApercu'), f, true); $('#sgAp').scrollIntoView({ block: 'start' }) }
  else {
    if ((a === 'ret' || a === 'sup') && b.dataset.c !== '1') { b.dataset.c = '1'; b.textContent = a === 'ret' ? 'Confirmer : son espace se ferme tout de suite' : 'Confirmer la suppression'; return } b.disabled = true;
    try { if (a === 'sup') await db.doc('stagiaires/' + f._id).delete(); else await db.doc('stagiaires/' + f._id).set({ actif: a === 'rouv', ...(a === 'rouv' && f.fin && f.fin < Date.now() ? { fin: 0 } : {}), at: Date.now(), by: uid }, { merge: true }) } catch { b.disabled = false; b.textContent = 'Échec, réessayez' }
  }
});

/* ---- ce que la page demande ---- */
window.rjStg = {
  actif, lu, tableau, porte, liste, prepare, nom: u => actif() ? V.stgVue?.lignes?.find(r => r.u === u)?.nom || '' : '', moi: () => actif() ? monNom() : '', etudiants: () => actif() && moi.msg ? (V.stgVue?.lignes || []).map(r => r.u) : [],
  est: em => FL.some(f => f._id === mail(em)),
  messages() { location.hash = '#database'; onglet($('#stgVue'), moi.msg ? 'msg' : 'etu') },
  montre() { const on = actif(), el = $('#stgVue'); document.body.classList.toggle('stg', on); el.classList.toggle('hide', !on); if (on) vue(el, moi, false); else if (V.stgVue) { if ($('#sgMsgBox')?.contains($('#bt-stu'))) $('#st-msg').append($('#bt-stu')); delete V.stgVue; el.innerHTML = '' } if (!on && !isAdmin) porte() }
};
ready.then(() => {
  if (!db || !uid) { vu(); setAdminUI(); return }
  if (isAdmin) { vu(); remplit(); db.collection('stagiaires').onSnapshot(s => { FL = docs(s).sort((a, b) => String(a.nom).localeCompare(String(b.nom), 'fr')); liste() }, e => console.warn('Stagiaires', e)); return }
  if (!firebase.auth().currentUser?.emailVerified) { vu(); setAdminUI(); return }
  let fin, go; // ce compte agit toujours comme stagiaire : à l'ouverture du site, il arrive dans son espace
  db.doc('stagiaires/' + moiMail()).onSnapshot(s => { if (s.metadata.fromCache && !s.exists) return; moi = s.exists ? s.data() : null; vu(); clearTimeout(fin); if (actif() && !go) { go = 1; try { if (!sessionStorage.getItem('stgVu')) { sessionStorage.setItem('stgVu', '1'); if (/^(#home)?$/.test(location.hash)) location.hash = '#database' } } catch {} } const r = moi?.fin - Date.now(); if (r > 0 && r < 2e9) fin = setTimeout(() => { setAdminUI(); route(true) }, r + 500); setAdminUI(); route(true) }, e => { console.warn('Accès stagiaire', e); moi = null; vu(); setAdminUI() });
});
})();

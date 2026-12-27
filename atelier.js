/* RJC MentorHub : document de travail partagé entre l'étudiant, son encadreur et l'équipe (atelier.html#u=<étudiant>&d=<document>).
   L'éditeur est SuperDoc (moteur-word.js) ; le contenu partagé est un document Yjs gardé dans Firestore :
     atelier/<étudiant>/docs/<doc>            fiche : titre, v (numéro du contenu), src (fichier .docx de départ), pret, semis, la (présence), maj, versions
     atelier/<étudiant>/docs/<doc>/u/<id>     morceaux d'écriture {v, g (groupe), i, n, b, by} ; un groupe compte seulement quand ses n morceaux sont là
     atelier/<étudiant>/docs/<doc>/p/<compte_session>  curseur de chaque personne connectée
   Les écritures Yjs se fusionnent sans conflit : les relire deux fois ou dans le désordre donne le même texte. */
(async () => {
const { SuperDoc, Y, A } = RJMoteur, $ = id => document.getElementById(id);
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e };
const etat = (t, mal) => { $('etat').textContent = t; $('etat').classList.toggle('mal', !!mal) };
const stop = (t, lien) => { $('attente').hidden = false; $('attente').replaceChildren(el('b', '', t)); if (lien) { const a = el('a', 'b plein', lien); a.href = 'index.html'; $('attente').append(a) } etat(''); throw new Error(t) };
// une ouverture qui n'avance pas doit dire pourquoi
const lent = setTimeout(async () => { if ($('attente').hidden || !$('attTxt') || $('titre').value) return; const b = el('button', 'b plein', 'Recharger la page'); b.onclick = () => location.reload(); $('attTxt').textContent = navigator.onLine ? 'La connexion au site est lente. Le document s\'ouvrira dès qu\'elle répond.' : 'Vous êtes hors connexion. Vérifiez Internet, puis rechargez la page.'; $('attTxt').after(b); const l = await rjcLimite(); if (l && $('attTxt') && !$('attente').hidden) $('attTxt').textContent = l }, 15000);
const h = new URLSearchParams(location.hash.slice(1)), U = h.get('u') || '', D = h.get('d') || '';
addEventListener('hashchange', () => location.reload());
if (!/^[\w-]+$/.test(U) || !/^[\w-]+$/.test(D)) stop('Ce lien de document est incomplet.', 'Retour au site');
const use = k => window.claude ? claude.use(k) : null, user = await use('user'), db = await use('db'), assets = await use('assets'), downloads = await use('downloads');
if (!db) stop('Le site ne peut pas se connecter pour le moment. Rechargez la page.');
const moi = await user.id(); if (!moi) stop('Connectez-vous pour ouvrir ce document.', 'Aller à la connexion');
const FV = firebase.firestore.FieldValue, Blob8 = firebase.firestore.Blob, DOCX = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
const ref = db.doc(`atelier/${U}/docs/${D}`), UP = ref.collection('u'), PR = ref.collection('p');
const SES = Date.now().toString(36) + Math.random().toString(36).slice(2, 8), PART = 700 * 1024, DISTANT = 'distant', etudiant = moi === U;
$('retour').href = 'index.html#' + (etudiant ? 'student' : 'mentor');
const dodo = ms => new Promise(r => setTimeout(r, ms));
const heure = t => new Date(t).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
const quand = t => { const d = new Date(t); return d.toDateString() === new Date().toDateString() ? 'à ' + heure(t) : 'le ' + d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' }) + ' à ' + heure(t) };

/* ---- fiche du document et noms ---- */
let M = await ref.get().then(s => s.data(), async e => stop(e?.code !== 'permission-denied' && await rjcLimite() || (e?.code === 'permission-denied' ? 'Ce document est réservé à l\'étudiant, à son encadreur et à l\'équipe.' : 'Document inaccessible pour le moment. Rechargez la page.'), 'Retour au site'));
if (!M) stop('Ce document n\'existe plus.', 'Retour au site');
const V = M.v, MODE = M.mode || '', membre = (await db.doc('members/' + moi).get().catch(() => null))?.data() || {};
const nom = membre.nom || firebase.auth().currentUser?.displayName || (etudiant ? 'Étudiant' : 'Encadreur');
const ROLE = etudiant ? 'Étudiant' : 'Encadreur', couleur = etudiant ? '#1f6fb2' : '#c8402b';
let prevu = etudiant ? null : { nom: M.nom || 'Étudiant', role: 'Étudiant' }; // la personne attendue, même si elle n'est jamais venue
const signe = etudiant ? '' : 'MentorHub'; // tous les commentaires des encadreurs sont signés MentorHub
if (etudiant) try { const a = (await db.doc('assign/' + U).get()).data(), m = a?.mentorId && (await db.doc('mentors/' + a.mentorId).get()).data(); if (m) prevu = { nom: m.nom, role: 'Encadreur' } } catch {}
$('titre').value = M.titre || 'Sans titre'; document.title = (M.titre || 'Document') + ' · RJC MentorHub';

clearTimeout(lent);
// un autre compte s'est connecté dans un autre onglet du même navigateur : ses droits remplacent les nôtres
const autreTxt = () => { const a = window.rjcAutre; return a ? (a.mail ? 'Le compte ' + a.mail + ' est maintenant connecté' : 'Vous êtes déconnecté') + ' dans ce navigateur, donc rien ne s\'enregistre ici. Reconnectez-vous avec ' + (a.avant || 'votre compte') + '. Pour deux comptes en même temps, ouvrez le second dans une fenêtre de navigation privée.' : '' };
let avisCompte = false; addEventListener('rjcCompte', () => { const t = autreTxt(); if (t && !ouvert) stop(t, 'Aller à la connexion'); if (t || avisCompte) avis(t); avisCompte = !!t; if (!t) envoie() }); // n'efface pas un autre avis

/* ---- écritures ---- */
// Le forfait gratuit de Firebase permet 20 000 écritures par jour pour tout le site : d'où ces délais (2 s à plusieurs, 5 s seul, curseur 3 s, présence 30 s).
const ydoc = new Y.Doc(), aw = new A.Awareness(ydoc), vus = new Set(), vivants = new Map(), partiels = {};
let attente = [], vol = 0, envoi = false, minuterie = null, premierAttente = 0, dernierOk = 0, modifie = false, ferme = false, ouvert = false, ecritIci = false; // ouvert : ce que l'éditeur écrit tout seul au montage n'est pas une modification de la personne
const joint = P => { const o = new Uint8Array(P.reduce((s, p) => s + p.length, 0)); let k = 0; for (const p of P) { o.set(p, k); k += p.length } return o };
// un groupe = une écriture, coupée en morceaux de 700 Ko (limite de Firestore : 1 Mo par document)
// les gros contenus sont compressés (un mémoire de 23 Mo devient 7 Mo) ; la marque du début ne peut pas être celle d'une écriture Yjs
const MARQUE = [255, 255, 255, 255, 127, 90], tuyau = async (b, t) => new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(t)).arrayBuffer());
const marque = b => MARQUE.every((x, i) => b[i] === x), presse = async b => b.length < 2e5 || !window.CompressionStream ? b : joint([Uint8Array.from(MARQUE), await tuyau(b, new CompressionStream('gzip'))]);
async function ecrit(octets, { avantDernier, dernier } = {}) { octets = await presse(octets);
  const g = SES + '_' + Math.random().toString(36).slice(2, 9), n = Math.max(1, Math.ceil(octets.length / PART)); vus.add(g);
  const piece = i => ({ v: V, g, i, n, b: Blob8.fromUint8Array(octets.slice(i * PART, (i + 1) * PART)), by: moi, at: FV.serverTimestamp() });
  for (let i = 0; i < n - 1; i++) { await UP.doc(g + '_' + i).set(piece(i)); await avantDernier?.(i + 1, n) }
  const fin = UP.doc(g + '_' + (n - 1)); await (dernier ? dernier(fin, piece(n - 1)) : fin.set(piece(n - 1))); return g }
/* copie de secours sur l'appareil, seulement pour ce qui n'est pas encore enregistré en ligne (coupure de courant ou d'Internet) */
const secours = (() => { const o = new Promise((y, n) => { const r = indexedDB.open('rjcAtelier', 1); r.onupgradeneeded = () => r.result.createObjectStore('k'); r.onsuccess = () => y(r.result); r.onerror = n }), pre = [moi, U, D, V].join('/') + '/', cle = pre + SES;
  const op = async (m, f) => { const d = await o; return new Promise((y, n) => { const r = f(d.transaction('k', m).objectStore('k')); r.onsuccess = () => y(r.result); r.onerror = n }) }, plage = IDBKeyRange.bound(pre, pre + '\uffff');
  return { garde: b => op('readwrite', s => s.put(b, cle)).catch(() => {}), vide: () => op('readwrite', s => s.delete(cle)).catch(() => {}), lit: () => op('readonly', s => s.getAll(plage)).catch(() => []), purge: () => op('readwrite', s => s.delete(plage)).catch(() => {}) } })();
let enVol = [];
const garde = (() => { let t; return () => { clearTimeout(t); t = setTimeout(() => { const L = [...enVol, ...attente]; if (L.length) secours.garde(Y.mergeUpdates(L)) }, 400) } })();
ydoc.on('update', (u, origine) => { if (origine === DISTANT || !envoi) return; if (!attente.length) premierAttente = Date.now(); attente.push(u); if (ouvert) modifie = ecritIci = true; garde(); if (navigator.onLine) etat('Enregistrement…'); minuterie ??= setTimeout(envoie, autres().length ? 2000 : 5000) });
async function envoie() { clearTimeout(minuterie); minuterie = null; if (!attente.length || ferme) return; const lot = attente; attente = []; enVol.push(...lot); vol++;
  try { await ecrit(Y.mergeUpdates(lot)); enVol = enVol.filter(x => !lot.includes(x)); dernierOk = Date.now(); if (!attente.length && !enVol.length) { secours.vide(); etat('Enregistré ' + quand(dernierOk)) } if (ecritIci) { previent(); battement(true) } }
  catch (e) { console.warn('Enregistrement', e); attente = [...lot, ...attente]; enVol = enVol.filter(x => !lot.includes(x)); etat(window.rjcAutre ? 'Non enregistré : un autre compte est connecté.' : e?.code === 'permission-denied' ? 'Votre accès à ce document a été retiré : téléchargez votre copie.' : 'Non enregistré, nouvel essai…', true); minuterie ??= setTimeout(envoie, 8000) }
  vol--; range() }
// Firestore garde l'écriture en attente sans prévenir quand Internet est coupé ou le quota du jour atteint
setInterval(() => { const du = enVol.length || attente.length; if (du && Date.now() - premierAttente > 20000 && Date.now() - dernierOk > 20000) etat(navigator.onLine ? 'Pas encore enregistré en ligne. Gardez cette page ouverte, ou téléchargez votre copie.' : 'Hors connexion : l\'enregistrement reprendra dès le retour d\'Internet.', true) }, 5000);
addEventListener('offline', () => etat('Hors connexion : continuez, l\'enregistrement reprendra dès le retour d\'Internet.', true));
addEventListener('online', () => { etat(attente.length || enVol.length ? 'Enregistrement…' : 'Enregistrement automatique'); envoie(); battement() });
addEventListener('beforeunload', e => { if (enVol.length || attente.length) { envoie(); e.preventDefault(); e.returnValue = '' } });
/* Beaucoup de petites écritures : on les réunit en une seule. Un gros contenu écrit avant la compression est récrit une fois, compressé. */
let rangeEnCours = false; const petits = new Map(), lourds = new Map(); // id → octets ; id → taille
const efface = async L => { for (let i = 0; i < L.length; i += 400) { const b = db.batch(); for (const id of L.slice(i, i + 400)) b.delete(UP.doc(id)); await b.commit() } };
async function range(seuil = 120) { if (rangeEnCours || !envoi || ferme || petits.size < seuil || attente.length || enVol.length) return; rangeEnCours = true;
  try { const L = [...petits]; await ecrit(Y.mergeUpdates(L.map(x => x[1]))); await efface(L.map(x => x[0])) } catch (e) { console.warn('Rangement', e) } rangeEnCours = false }
async function allege(min = 3e6) { let t = 0; for (const n of lourds.values()) t += n; if (t < min || rangeEnCours || ferme || autres().length || !window.CompressionStream || navigator.connection?.saveData) return; rangeEnCours = true;
  try { const vieux = [...lourds.keys()]; await ecrit(Y.encodeStateAsUpdate(ydoc)); await efface(vieux) } catch (e) { console.warn('Allègement', e) } rangeEnCours = false }

/* ---- lecture en direct ---- */
let premier; const lu = new Promise(r => premier = r), recus = new Set(); let deplie = [];
UP.where('v', '==', V).onSnapshot({ includeMetadataChanges: true }, s => {
  for (const c of s.docChanges()) { const d = c.doc.data(), id = c.doc.id; if (c.type === 'removed') { vivants.delete(id); petits.delete(id); lourds.delete(id); continue } vivants.set(id, d.g);
    const b = d.b.toUint8Array(); if (d.n === 1 && b.length < 2e5 && !marque(b)) petits.set(id, b);
    if (vus.has(d.g) || recus.has(d.g)) continue; const P = partiels[d.g] ??= []; P[d.i] = b; if (P.filter(Boolean).length < d.n) continue; delete partiels[d.g]; recus.add(d.g);
    const tout = joint(P), pose = x => { Y.applyUpdate(ydoc, x, DISTANT); vus.add(d.g) };
    if (marque(tout)) deplie.push(tuyau(tout.subarray(MARQUE.length), new DecompressionStream('gzip')).then(pose)); else { if (tout.length >= 2e5) for (const [k, g] of vivants) if (g === d.g) lourds.set(k, tout.length / d.n); pose(tout) } }
  if (!s.metadata.fromCache) Promise.all(deplie).then(() => { deplie = []; premier(vus.size > 0) }, e => { console.warn('Lecture', e); stop('Ce navigateur est trop ancien pour ouvrir ce document. Mettez-le à jour.', 'Retour au site') }) }, e => { console.warn('Lecture', e); avis('La liaison avec le site est coupée. Rechargez la page.') });

const fiches0 = {}; // pret : posé quand la liste des commentaires existe
/* ---- présence ---- */
let decal = 0, gens = {}, curseurs = {}, retard = null, derPos = '';
const FRAIS = 80000, maintenant = () => Date.now() + decal;
const ici = x => !!x && !x.pause && maintenant() - x.at < FRAIS;
const autres = () => Object.entries(gens).filter(([k, x]) => k !== moi && ici(x));
let derBat = 0;
async function battement(maj) { if (ferme) return; const cache = document.hidden && Date.now() - cacheDepuis > 60000; if (maj === true && Date.now() - derBat < 25000) return; derBat = Date.now();
  const o = { ['la.' + moi]: { at: FV.serverTimestamp(), nom, role: ROLE, ...(signe ? { signe } : {}), ...(cache ? { pause: true } : {}) } }; if (modifie && dernierOk) { o.maj = { at: FV.serverTimestamp(), nom, role: ROLE }; modifie = false }
  await ref.update(o).catch(() => {}) }
let cacheDepuis = Date.now(), enPause = false;
setInterval(() => { const cache = document.hidden && Date.now() - cacheDepuis > 60000; if (cache && enPause) return; enPause = cache; battement() }, 30000);
document.addEventListener('visibilitychange', () => { if (document.hidden) { cacheDepuis = Date.now(); envoie() } else if (enPause) { enPause = false; battement() } });
addEventListener('pagehide', () => { envoie(); ref.update({ ['la.' + moi + '.pause']: true, ...(modifie ? { maj: { at: FV.serverTimestamp(), nom, role: ROLE } } : {}) }).catch(() => {}); PR.doc(moi + '_' + SES).delete().catch(() => {}) });
const lisLa = la => { gens = {}; for (const [k, x] of Object.entries(la || {})) gens[k] = { ...x, at: x.at?.toMillis?.() || maintenant() } };
ref.onSnapshot(s => { const d = s.data(); if (!d) { ferme = true; avis('Ce document vient d\'être supprimé.'); return } const filAvant = JSON.stringify(M?.fil || 0); M = d; if ((d.retire || 0) !== supVu) { const avant = supVu; supVu = d.retire || 0; if (supVu && d.retirePar !== moi) dejaSup(d); else if (!supVu && avant) avis('Ce document a été remis.', fermeAvis()) } lisLa(d.la); if (fiches0.pret && JSON.stringify(d.fil || 0) !== filAvant) fiches0.pret();
  const m = d.la?.[moi]?.at?.toMillis?.(); if (m && !s.metadata.hasPendingWrites && Date.now() - derBat < 10000) decal = m - derBat; // horloge de l'ordinateur mal réglée
  if ((d.v !== V || (d.mode || '') !== MODE) && !ferme) { ferme = true; $('attente').hidden = false; $('attente').replaceChildren(el('b', '', (d.mode || '') !== MODE ? (d.par || 'Une autre personne') + (d.mode ? ' a passé le document dans Google Docs.' : ' a repris le document dans l\'éditeur du site.') : 'Le document a été remplacé par ' + (d.par || 'une autre personne') + '.'), el('span', '', 'Ouverture de la nouvelle version…')); setTimeout(() => location.reload(), 1800); return }
  if (document.activeElement !== $('titre')) { $('titre').value = d.titre || 'Sans titre'; document.title = (d.titre || 'Document') + ' · RJC MentorHub' }
  dessineGens(); if (!$('pVer').hidden) versions() }, () => {});
setInterval(() => { dessineGens(); for (const [k, x] of Object.entries(curseurs)) { if (ici(gens[x.uid])) { const m = aw.meta.get(x.c); if (m) m.lastUpdated = Date.now() } else oublie(k) } }, 10000);
const oublie = k => { const x = curseurs[k]; delete curseurs[k]; if (x) A.removeAwarenessStates(aw, [x.c], DISTANT) };
PR.onSnapshot(s => { for (const c of s.docChanges()) { const k = c.doc.id, d = c.doc.data(); if (d.s === SES) continue; if (c.type === 'removed') { oublie(k); continue }
    if (maintenant() - (d.at?.toMillis?.() || maintenant()) > 86400000) { c.doc.ref.delete().catch(() => {}); continue }
    curseurs[k] = { uid: d.uid, c: d.c }; if (ici(gens[d.uid])) A.applyAwarenessUpdate(aw, d.a.toUint8Array(), DISTANT); else curseurs[k].a = d.a }
  dessineGens() }, () => {});
aw.setLocalStateField('user', { name: nom, color: couleur });
function montre() { const st = JSON.stringify(aw.getLocalState()); if (st === derPos || ferme) return; if (!autres().length) return; derPos = st;
  PR.doc(moi + '_' + SES).set({ uid: moi, s: SES, c: aw.clientID, a: Blob8.fromUint8Array(A.encodeAwarenessUpdate(aw, [aw.clientID])), at: FV.serverTimestamp() }).catch(() => {}) }
const montreBientot = () => { retard ??= setTimeout(() => { retard = null; montre() }, 3000) };
aw.on('update', (_, o) => { if (o !== DISTANT) montreBientot(); else dessineGens() });
const initiales = n => String(n || '?').split(/\s+/).map(x => x[0]).slice(0, 2).join('').toUpperCase();
function dessineGens() { for (const [k, x] of Object.entries(curseurs)) if (x.a && ici(gens[x.uid])) { A.applyAwarenessUpdate(aw, x.a.toUint8Array(), DISTANT); delete x.a }
  if (autres().length) montreBientot(); const L = [];
  for (const [k, x] of Object.entries(gens)) if (k !== moi) L.push({ ...x, k, ici: ici(x) });
  if (prevu && !L.some(x => x.role === prevu.role)) L.push({ ...prevu });
  L.sort((a, b) => !!b.ici - !!a.ici || (b.at || 0) - (a.at || 0));
  $('gens').replaceChildren(...L.slice(0, 4).map(x => { const c = !MODE && x.ici && Object.values(curseurs).find(y => y.uid === x.k && aw.states.has(y.c)), s = c && aw.states.get(c.c), b = el(x.ici && !MODE ? 'button' : 'div', 'p' + (x.ici ? ' ici' : '')), i = el('i', '', initiales(x.nom)), t = el('span');
    if (x.ici) i.style.background = x.role === 'Étudiant' ? '#1f6fb2' : '#c8402b';
    t.append(el('b', '', x.nom), el('span', '', x.role + ' · ' + (x.ici ? (MODE ? 'dans Google Docs' : 'en ligne') + (s?.page ? ', page ' + s.page : '') : x.at ? 'vu ' + quand(x.at - decal) : 'pas connecté'))); b.append(i, t);
    if (x.ici && !MODE) { b.type = 'button'; b.title = 'Aller là où se trouve ' + x.nom; b.onclick = () => vaVers(x.k) } return b })) }

/* ---- avis et notification ---- */
function avis(t, ...boutons) { $('avis').hidden = !t; $('avis').replaceChildren(el('span', '', t || ''), ...boutons) }
let supVu = 0;
const dejaSup = d => avis('Supprimé par ' + (d.retireNom || 'l\'autre personne') + ', le ' + new Date(d.retire).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) + '. Le document reste conservé : « Remettre », dans la liste des documents, le fait revenir.', fermeAvis());
const fermeAvis = () => { const b = el('button', 'b', 'OK'); b.onclick = () => avis(''); return b };
let prevenu = etudiant; // l'étudiant est prévenu une fois par séance quand son encadreur a modifié le document
async function notifie(o, unique) { const r = db.doc('notif/' + U);
  try { await db.runTransaction(async t => { const L = (await t.get(r)).data()?.items || [], x = L[L.length - 1]; if (unique && x?.doc === D && Date.now() - x.at < 3600000) return; t.set(r, { items: [...L.slice(-49), { id: SES + '_' + Math.random().toString(36).slice(2, 6), at: Date.now(), doc: D, ...o }] }) }); window.rjcMail?.(U) } catch (e) { console.warn('Notification', e) } }
async function previent() { if (prevenu) return; prevenu = true; await notifie({ kind: 'Document', titre: M.titre || '', statut: 'Modifié', message: nom + ' travaille sur votre document. Ouvrez-le dans Mes documents de travail.' }, true) }

/* chaque réponse est signalée : à l'étudiant par une notification, à l'encadreur par le compteur « nouveau » et un e-mail (au plus un toutes les 10 minutes par document) */
async function annonce(c, reponse, dep) { const t = c.length > 160 ? c.slice(0, 160) + '…' : c;
  if (!etudiant) { if (reponse) await notifie({ kind: 'Commentaire', titre: M.titre || '', statut: 'Réponse', message: (signe || nom) + ' a répondu : « ' + t + ' »' }); else previent(); return }
  filGarde().catch(() => {}).then(() => window.rjcEcrit?.(dep ? { dep } : { doc: D })); // le script relit le commentaire dans la fiche : elle doit être à jour
  const k = 'rjcComAl' + D; try { if (Date.now() - (+localStorage.getItem(k) || 0) < 6e5) return; localStorage.setItem(k, Date.now()) } catch {}
  window.rjcNotify?.({ kind: (reponse ? 'Réponse' : 'Commentaire') + ' d\'un étudiant dans un document', nom, detail: ['Document : ' + (M.titre || ''), '« ' + t + ' »', 'Ouvrir : https://rjcmentorhub.github.io/#mentor (Mes étudiants). Ce qui est écrit dans les 10 minutes qui suivent n\'a pas d\'e-mail séparé, mais tout est dans le document.'].join('\n') }) }

/* ---- Google Docs : l'autre éditeur au choix. Un seul est actif à la fois (fiche.mode), le texte passe de l'un à l'autre. Script : google-docs/Code.gs ---- */
const GDOCS = !!window.rjcGoogle, CLE_MAIL = 'rjcGoogle:' + moi, mailGoogle = () => { try { return localStorage.getItem(CLE_MAIL) || '' } catch { return '' } };
const RAISONS = { refus: 'Vous n\'avez pas accès à ce document.', courriel: 'Confirmez d\'abord votre adresse e-mail sur le site.', limite: 'Trop de demandes en peu de temps. Réessayez dans une heure.', occupe: 'Google prépare un autre document. Réessayez dans un instant.', fichier: 'Ce document est trop lourd pour Google Docs.', absent: 'Le document Google n\'existe plus.' };
async function google(action, plus) { const va = () => rjcGoogle(action, U, D, { mail: mailGoogle() || undefined, ...plus }).catch(() => ({})); let x = await va();
  if (x.raison === 'courriel') { const u = firebase.auth().currentUser; await u.reload().catch(() => {}); if (firebase.auth().currentUser.emailVerified) { await firebase.auth().currentUser.getIdToken(true); x = await va() } } // adresse confirmée depuis l'ouverture de la page
  if (!x.ok) throw Object.assign(new Error(RAISONS[x.raison] || await rjcLimite() || (x.raison ? 'Google n\'a pas réussi à préparer le document. Réessayez dans un instant.' : 'Google Docs ne répond pas. Vérifiez votre connexion, puis réessayez.')), { raison: x.raison, stack: '' }); return x }
const en64 = f => new Promise((y, n) => { const r = new FileReader(); r.onload = () => y(r.result.split(',')[1]); r.onerror = n; r.readAsDataURL(f) }), de64 = t => new File([Uint8Array.from(atob(t), c => c.charCodeAt(0))], propre(M.titre) + '.docx', { type: DOCX });
async function versGoogle() { await envoie(); await filGarde(true); const f = await exporte(), v = await gardeVersion('Avant le passage dans Google Docs'), vieux = M.versions, x = await google('creer', { titre: M.titre || 'Document', docx: await en64(f) });
  await db.runTransaction(async t => { const d = (await t.get(ref)).data(); if (d.v !== V || d.mode === 'google') throw new Error('Quelqu\'un vient de changer ce document. Rechargez la page.'); t.update(ref, { mode: 'google', g: { id: x.id }, par: nom, versions: avec(d.versions, v), maj: { at: FV.serverTimestamp(), nom, role: ROLE } }) }); jette(vieux); location.reload() }
async function versSite() { const x = await google('exporter'); try { const up = await assets.upload(de64(x.docx), etudiant ? {} : { for: U });
    await db.runTransaction(async t => { const d = (await t.get(ref)).data(); if (d.mode !== 'google') throw new Error('Quelqu\'un vient de changer ce document. Rechargez la page.'); t.update(ref, { mode: FV.delete(), v: Date.now().toString(36), src: up.url, pret: '', semis: FV.delete(), par: nom, maj: { at: FV.serverTimestamp(), nom, role: ROLE } }) }) }
  catch (e) { google('rouvrir').catch(() => {}); throw e }
  try { for (;;) { const s = await UP.where('v', '==', V).limit(300).get(); if (s.empty) break; const b = db.batch(); s.docs.forEach(d => b.delete(d.ref)); await b.commit() } } catch {} location.reload() }
/* Google Docs demande une adresse e-mail confirmée ; les comptes d'avant le 20 décembre 2026 ne l'ont jamais fait : on envoie le lien d'ici */
function confirmeCourriel(suite) { const u = firebase.auth().currentUser, a = el('button', 'b plein', 'Recevoir le lien'), dit = async () => { a.disabled = true; a.textContent = 'Envoi…';
    try { await u.sendEmailVerification({ url: location.origin + location.pathname.replace(/[^/]*$/, '') }) } catch (e) { console.warn('Confirmation', e); if (e?.code !== 'auth/too-many-requests') { a.disabled = false; a.textContent = 'Échec, réessayer'; return } }
    const c = el('button', 'b plein', 'C\'est confirmé, continuer'); c.onclick = () => occupe(c, 'En cours…', suite); avis('Lien envoyé à ' + u.email + '. Ouvrez-le dans votre boîte (regardez aussi les indésirables), puis revenez ici.', c) };
  a.onclick = dit; avis('Pour Google Docs, il faut d\'abord confirmer une seule fois votre adresse e-mail ' + u.email + '.', a) }
/* éditeur choisi avant d'ouvrir (#…&g=1 Google Docs, g=0 éditeur du site) : appliqué une seule fois ; si quelqu'un d'autre est dans le document, on demande d'abord */
async function choisi(f, texte, echec) { h.delete('g'); history.replaceState(null, '', '#' + h); await dodo(1200); if (autres().length) $('bGoo').click(); else { avis(texte); occupe($('bGoo'), 'En cours…', f, echec) } }
/* page affichée quand le document est dans Google Docs */
async function pageGoogle() { document.body.classList.add('google'); $('attTxt').textContent = 'Ouverture de Google Docs…'; const b = $('bGoo'); b.textContent = 'Revenir à l\'éditeur du site'; b.title = ''; b.disabled = false;
  b.onclick = () => confirme('Revenir à l\'éditeur du site ?' + presents() + ' Le texte de Google Docs y sera repris, pour tout le monde.', 'Revenir', versSite);
  $('bPlus').disabled = $('titre').disabled = $('bLis').disabled = false; suisCommentaires(); $('bTel').onclick = e => occupe(e.target, 'Préparation…', async () => { const f = de64((await google('word')).docx); await downloads.save({ filename: f.name, data: f }) });
  const autre = texte => { const i = el('input'), ok = el('button', 'b plein', 'Ouvrir'); i.type = 'email'; i.placeholder = 'votre.adresse@gmail.com'; i.setAttribute('aria-label', 'Votre adresse Google'); i.value = mailGoogle(); ok.onclick = () => { if (!i.reportValidity() || !i.value.trim()) return; try { localStorage.setItem(CLE_MAIL, i.value.trim()) } catch {} location.reload() }; avis(texte, i, ok); i.focus() };
  let x; try { x = await google('ouvrir') } catch (e) { if (e.raison === 'courriel') { $('attTxt').textContent = ''; confirmeCourriel(async () => location.reload()); return } if (e.raison !== 'pasgoogle') throw e; $('attente').hidden = false; $('attente').replaceChildren(el('b', '', 'Il faut une adresse Google pour ouvrir ce document.')); autre('L\'adresse ' + (mailGoogle() || firebase.auth().currentUser.email) + ' n\'a pas de compte Google. Écrivez votre adresse Google :'); etat(''); battement(); return }
  const url = 'https://docs.google.com/document/d/' + encodeURIComponent(x.id) + '/edit?authuser=' + encodeURIComponent(x.mail), f = el('iframe'), a = el('a', 'b plein', 'Ouvrir dans un onglet'), c = el('button', 'b', 'Changer d\'adresse Google'); f.src = url; f.title = 'Google Docs'; f.allow = 'clipboard-read; clipboard-write; fullscreen'; a.href = url; a.target = '_blank'; a.rel = 'noopener'; c.onclick = () => autre('Votre adresse Google pour ce document :');
  $('doc').replaceChildren(f); $('attente').hidden = true; etat('Google Docs enregistre tout seul'); const seul = x.deux && (etudiant ? x.deux.encadreur === false : x.deux.etudiant === false), qui = etudiant ? 'Votre encadreur' : 'L\'étudiant';
  avis('Vous êtes éditeur avec ' + x.mail + '. ' + (seul ? qui + ' le deviendra en ouvrant le document depuis le site.' : x.deux ? qui + (etudiant && x.deux.encadreur === undefined ? ' le sera dès qu\'il vous sera attribué.' : ' aussi.') : '') + ' Le partage est automatique : rien à régler dans Google. Si la page reste vide, ouvrez le document dans un onglet.', a, c); battement(); if (h.get('g') === '0') choisi(versSite, 'Retour à l\'éditeur du site…') }

/* ---- mémoire : prévenir si ce document n'est plus le document actif en commun (voir index.html, « le mémoire ») ---- */
async function suisMemoire() { const cle = M.dep || (M.md ? 'm:' + M.md : 'd:' + D); const [s, m] = await Promise.all(['subs/', 'mdocs/'].map(c => db.doc(c + U).get().then(x => x.data() || {}, () => ({})))), L = [...(s.mem || []), ...(m.mem || [])].sort((a, b) => a.at - b.at), k = L.at(-1)?.k;
  if (!k || k === cle || !L.some(x => x.k === cle)) return; const md = k.startsWith('m:'), li = k.startsWith('d:'), id = md || li ? k.slice(2) : k, docs = db.collection('atelier/' + U + '/docs'), t = li ? await docs.doc(id).get() : (await docs.where(md ? 'md' : 'dep', '==', id).limit(1).get()).docs[0], i = li ? t.data() : ((md ? m : s).items || []).find(x => x.id === id);
  const a = el('a', 'b plein', t ? 'Ouvrir le document actif' : 'Aller au document actif'), n = el('button', 'b', 'Rester ici'); if (t) a.href = 'atelier.html' + location.search + '#u=' + encodeURIComponent(U) + '&d=' + encodeURIComponent(t.id); else a.href = 'index.html#' + (etudiant ? 'student' : 'mentor'); a.onclick = () => { if (t) setTimeout(() => location.reload()) }; n.onclick = () => avis('');
  avis('Vous êtes dans une ancienne version du mémoire. Le document actif en commun est maintenant « ' + (i?.titre || 'Mémoire') + ' ».', a, n) }

/* ---- ouverture ---- */
const TEXTES = { bold: 'Gras', fontFamily: 'Police', fontSize: 'Taille', italic: 'Italique', underline: 'Souligné', highlight: 'Surligner', strikethrough: 'Barré', color: 'Couleur du texte', search: 'Rechercher', link: 'Lien', image: 'Image', tableOfContents: 'Table des matières', table: 'Insérer un tableau', tableActions: 'Options du tableau', addRowBefore: 'Ligne au-dessus', addRowAfter: 'Ligne en dessous', addColumnBefore: 'Colonne à gauche', addColumnAfter: 'Colonne à droite', deleteRow: 'Supprimer la ligne', deleteColumn: 'Supprimer la colonne', deleteTable: 'Supprimer le tableau', removeBorders: 'Enlever les bordures', mergeCells: 'Fusionner les cellules', splitCell: 'Diviser la cellule', fixTables: 'Réparer les tableaux', textAlign: 'Alignement', bulletList: 'Liste à puces', numberedList: 'Liste numérotée', indentLeft: 'Diminuer le retrait', indentRight: 'Augmenter le retrait', directionLtr: 'De gauche à droite', directionRtl: 'De droite à gauche', zoom: 'Zoom', undo: 'Annuler', redo: 'Rétablir', trackChanges: 'Suivi des modifications', trackChangesAccept: 'Accepter les modifications sélectionnées', trackChangesReject: 'Refuser les modifications sélectionnées', trackChangesOriginal: 'Afficher l\'original', trackChangesFinal: 'Afficher la version finale', clearFormatting: 'Effacer la mise en forme', copyFormat: 'Reproduire la mise en forme', lineHeight: 'Interligne', formatText: 'Mise en forme', ruler: 'Règle', formattingMarks: 'Marques de mise en forme', pageBreak: 'Saut de page', documentEditingMode: 'Modification', documentSuggestingMode: 'Suggestion', documentViewingMode: 'Lecture', documentEditingModeDescription: 'Écrire directement dans le document', documentSuggestingModeDescription: 'Les changements sont proposés, à accepter ou refuser', documentViewingModeDescription: 'Lire sans modifier', linkedStyles: 'Styles' };
let sd = null, pe = null;
/* Correcteur : orthographe.js travaille à part, dans le navigateur ; aucun texte n'est envoyé ailleurs. */
const ouvrier = fichier => { let w = null, n = 0; const suite = {}, rate = m => { for (const k in suite) { suite[k][1](new Error(m)); delete suite[k] } };
  return o => new Promise((y, non) => { try { if (!w) { w = new Worker(fichier); w.onmessage = ({ data: d }) => { const s = suite[d.n]; delete suite[d.n]; if (s) d.erreur ? s[1](new Error(d.erreur)) : s[0](d.r) }; w.onerror = e => rate(e.message || fichier) } suite[++n] = [y, non]; w.postMessage({ n, ...o }) } catch (e) { non(e) } }) };
const orthographe = ouvrier('orthographe.js?v=1'), grammaire = ouvrier('grammaire.js?v=2.3.0'); let grammairePrete = false;
const correcteur = { suggere: mot => orthographe({ mot }), async verifie(S) { const segments = S.map(s => ({ id: s.id, text: s.text })), { fautes, autres } = await orthographe({ segments }); if (!grammairePrete) return fautes;
  const G = await grammaire({ segments: segments.filter(s => !autres.includes(s.id)) }).catch(e => (console.warn('Grammaire', e), [])), L = [];
  for (const f of [...fautes.filter(x => x.ruleId === 'mot'), ...G]) if (!L.some(x => x.segmentId === f.segmentId && x.start < f.end && x.end > f.start)) L.push(f); return L } };
// la grammaire (2 Mo à charger une fois) arrive après l'ouverture ; pas sur un téléphone très limité ni en économie de données
async function chargeGrammaire() { if (navigator.connection?.saveData || navigator.deviceMemory < 2) return; await dodo(2500); try { await grammaire({ segments: [] }); grammairePrete = true; pe?.proofingManager?.updateConfig({ provider: { ...PROOF.provider } }, vue()?.state.doc) } catch (e) { console.warn('Grammaire', e) } }
const CLE_MOTS = 'rjcOrtho:' + moi, motsGardes = (() => { try { return JSON.parse(localStorage.getItem(CLE_MOTS)) || [] } catch { return [] } })();
const PROOF = { enabled: true, defaultLanguage: 'fr-FR', debounceMs: 900, timeoutMs: 60000, maxConcurrentRequests: 1, maxSegmentsPerBatch: 40, allowIgnoreWord: true, ignoredWords: [...motsGardes, ...[nom, M.nom, prevu?.nom].filter(Boolean).flatMap(x => x.toLowerCase().split(/[\s-]+/))],
  provider: { id: 'rjc-fr', getCapabilities: () => ({ issueKinds: ['spelling'], supportsSuggestions: true, requiresNetwork: false }), check: async r => ({ issues: await correcteur.verifie(r.segments) }) }, onProofingError: e => console.warn('Correcteur', e.message) };
function monte(fichier) { return new Promise((y, n) => {
  const fini = setTimeout(() => n(new Error('delai')), 120000), provider = { awareness: aw, synced: true, isSynced: true, on() {}, off() {}, disconnect() {}, destroy() {} };
  sd = new SuperDoc({ selector: '#doc', title: M.titre || 'Document', documentMode: 'editing', role: 'editor', telemetry: { enabled: false }, proofing: PROOF,
    documents: [{ id: 'atelier', type: 'docx', ...(fichier ? { data: fichier, isNewFile: true } : { isNewFile: false }) }],
    user: { id: moi, name: signe || nom, email: moi + '@rjc', color: couleur }, uiDisplayFallbackFont: 'Outfit, Arial, sans-serif',
    modules: { collaboration: { ydoc, provider }, comments: { allowResolve: true }, toolbar: { selector: '#outils', texts: TEXTES, excludeItems: ['ai'], responsiveToContainer: true } },
    onReady: () => { clearTimeout(fini); pe = sd.getPresentationEditorForDocument?.('atelier') || null; format(); if (innerWidth < 900) sd.setZoom(Math.max(40, Math.floor((innerWidth - 4) / 794 * 100))); y() },
    onException: e => { console.warn('Éditeur', e); if (!pe) { clearTimeout(fini); n(e?.error || e) } } }) }) }
/* Celui qui rejoint un document reçoit ses parties mais pas son fichier : l'éditeur croirait la page au format américain et l'écrirait dans l'export. */
function format() { const c = (pe?.editor || sd?.activeEditor)?.converter, s = c?.bodySectPr?.elements; if (!s) return; const lis = n => s.find(x => x.name === n)?.attributes || {}, t = lis('w:pgSz'), m = lis('w:pgMar'), po = v => +v / 1440; c.pageStyles ??= {};
  if (t['w:w'] && t['w:h']) c.pageStyles.pageSize = { ...c.pageStyles.pageSize, width: po(t['w:w']), height: po(t['w:h']) };
  const M2 = {}; for (const k of ['top', 'right', 'bottom', 'left', 'header', 'footer', 'gutter']) if (m['w:' + k] != null) M2[k] = po(m['w:' + k]); if (Object.keys(M2).length) c.pageStyles.pageMargins = { ...c.pageStyles.pageMargins, ...M2 } }
const typeFichier = f => new File([f], f.name || 'document.docx', { type: DOCX });
/* Une seule personne transforme le fichier Word en document partagé ; sinon le texte serait en double. */
async function reserve() { let dernier = null, depuis = 0;
  for (;;) { if (vus.size) return false; // le contenu est arrivé
    const pris = await db.runTransaction(async t => { const d = (await t.get(ref)).data(); if (d.v !== V || d.pret === V) return null; const s = d.semis; if (s?.v === V && JSON.stringify([s.s, s.k]) !== dernier) { dernier = JSON.stringify([s.s, s.k]); depuis = Date.now(); return false } if (s?.v === V && Date.now() - depuis < 60000) return false; t.update(ref, { semis: { v: V, s: SES, k: 0 } }); return true });
    if (pris) return true; $('attTxt').textContent = pris === false ? 'L\'autre personne prépare le document, encore quelques secondes.' : ''; await dodo(2500) } }
/* document vide, ou texte écrit directement dans un dépôt */
async function texteEnWord() { const t = DEP && ((await db.doc('subs/' + U).get()).data()?.items || []).find(x => x.id === DEP && !x.fileUrl)?.texte; return t ? rjEnWord.texte(t) : (await fetch('data/vierge.docx')).blob() }
async function ouvre() { $('attTxt').textContent = 'Chargement du texte. Les boutons s\'activent dès que le document est affiché.'; const plein = await lu; $('attTxt').textContent = 'Mise en page. Un long mémoire peut demander une trentaine de secondes ; les boutons s\'activent ensuite.'; await dodo(60);
  if (plein || !await reserve()) { while (!vus.size) await dodo(300); envoi = true; await monte(null) } // dès le montage : une écriture oubliée bloquerait toutes les suivantes
  else { $('attTxt').textContent = 'Préparation du document, une seule fois.'; const f = M.src?.startsWith('fb:') ? await rjEnWord.de(await assets.blob(M.src.slice(3)), M.titre || 'image') : await texteEnWord();
    await monte(typeFichier(f)); await dodo(1200); // l'éditeur finit d'écrire les images et les styles
    const tout = Y.encodeStateAsUpdate(ydoc); envoi = true;
    const tiens = async (t, plus) => { const d = (await t.get(ref)).data(); if (d.semis?.s !== SES || d.v !== V) throw { code: 'pris' }; t.update(ref, plus) };
    try { await ecrit(tout, { avantDernier: (k, n) => { $('attTxt').textContent = `Envoi du document : ${Math.round(k / n * 100)} %`; return db.runTransaction(t => tiens(t, { semis: { v: V, s: SES, k } })) }, dernier: (r, d) => db.runTransaction(async t => { await tiens(t, { pret: V, semis: FV.delete() }); t.set(r, d) }) }) }
    catch (e) { if (e?.code === 'pris') { location.reload(); return } throw e } dernierOk = Date.now() }
  envoi = true; const reste = await secours.lit(); if (reste.length) { const av = Y.encodeStateVector(ydoc); for (const r of reste) Y.applyUpdate(ydoc, r); if (Y.encodeStateAsUpdate(ydoc, av).length > 4) avis('Des modifications non envoyées la dernière fois ont été retrouvées et ajoutées.'); await secours.purge() }
  $('attente').hidden = true; ouvert = true; etat(dernierOk ? 'Enregistré ' + quand(dernierOk) : 'Enregistrement automatique'); for (const b of ['bCom', 'bLis', 'bOrt', 'bLiv', 'bGoo', 'bPlus', 'titre']) $(b).disabled = false; battement(); suisPage(); chargeGrammaire(); range(60); setTimeout(() => allege(), 20000); suisCommentaires(); if (h.get('va')) vaVers(h.get('va')); if (h.get('com')) vaCom(h.get('com')); if (h.get('g') === '1' && GDOCS) choisi(versGoogle, 'Passage dans Google Docs…', 'Google Docs ne s\'est pas ouvert, voici le document dans l\'éditeur du site. ') }

/* ---- où est chacun ---- */
function pageVue() { const z = $('zone').getBoundingClientRect(), m = z.top + z.height / 2; let p = 0, d = 1e9; for (const e of document.querySelectorAll('.superdoc-page[data-page-index]')) { const b = e.getBoundingClientRect(), x = m < b.top ? b.top - m : m > b.bottom ? m - b.bottom : 0; if (x < d) { d = x; p = +e.dataset.pageIndex + 1 } } return p }
function suisPage() { let t = null; const f = () => { t = null; const p = pageVue(); if (p && aw.getLocalState()?.page !== p) aw.setLocalStateField('page', p) }; $('zone').addEventListener('scroll', () => { t ??= setTimeout(f, 700) }, { passive: true }); setTimeout(f, 800) }
// lien venu de l'Espace mentor ou étudiant : #…&va=<compte> amène tout de suite là où se trouve cette personne
// &com=<identifiant du commentaire> : ouvre la liste et va au passage commenté
async function vaCom(k) { for (let i = 0; i < 40; i++) { const n = rangees.find(x => x.id === k || x.id.slice(x.id.indexOf(':') + 1) === k); if (n) { if ($('cote').hidden || !$('cote').offsetParent) $('bLis').click(); await dodo(300); choisitCom(n.id); $('coteL').querySelector(`[data-id="${CSS.escape(n.id)}"]`)?.scrollIntoView({ block: 'nearest' }); return } await dodo(500) } }
async function vaVers(k) { for (let i = 0; i < 40; i++) { const c = ici(gens[k]) && Object.values(curseurs).find(y => y.uid === k && aw.states.has(y.c)); if (c && (aw.states.get(c.c).cursor || aw.states.get(c.c).page || i > 8)) { va(c.c); return } await dodo(500) } }
async function va(c) { const s = aw.states.get(c), trouve = () => document.querySelector(`[data-client-id="${c}"]`); if (!s) return;
  if (!trouve() && s.page) { pe?.scrollToPage(s.page); for (let i = 0; i < 15 && !trouve(); i++) await dodo(100) } // une page lointaine n'est dessinée qu'à l'approche
  const e = trouve(); if (!e) return; e.scrollIntoView({ block: 'center', behavior: 'smooth' }); e.classList.add('vise'); setTimeout(() => trouve()?.classList.remove('vise'), 2500) }

/* ---- orthographe : bulle de correction et accents ---- */
const vue = () => (pe?.getActiveEditor?.() || pe?.editor || sd?.activeEditor)?.view, fautes = () => pe?.proofingManager?.getPaintSlices().map(s => s.issue) || [];
let bulleA = 0; const fermeBulle = () => { $('bulle').hidden = true };
function corrige(f, mot) { const v = pe.editor.view, { state } = v; let marques = null; state.doc.nodesBetween(f.pmFrom, f.pmTo, n => { if (n.isText) marques = marques ? marques.filter(m => n.marks.some(x => x.eq(m))) : [...n.marks] });
  v.dispatch(state.tr.replaceWith(f.pmFrom, f.pmTo, state.schema.text(mot, marques || []))); fermeBulle(); v.focus() }
async function bulle(f, r) { const b = $('bulle'), av = el('p', '', f.message || 'Mot inconnu : « ' + f.word + ' »'), liste = el('div'), bas = el('div', 'r'), ig = el('button', 'b', 'Ignorer'), su = el('button', 'b', 'Faute suivante');
  const montreListe = L => liste.replaceChildren(...L.length ? L.map(m => { const x = el('button', 's', m); x.onclick = () => corrige(f, m); return x }) : [el('p', '', 'Aucune suggestion.')]);
  ig.title = 'Ne plus souligner ce mot'; ig.onclick = () => { pe.proofingManager.ignoreWord(f.word); motsGardes.push(f.word.normalize('NFC').toLowerCase()); try { localStorage.setItem(CLE_MOTS, JSON.stringify([...new Set(motsGardes)].slice(-2000))) } catch {} fermeBulle() };
  su.onclick = () => suivante(f.pmFrom); bas.append(ig, su); b.replaceChildren(av, liste, bas); const place = () => { b.hidden = false; bulleA = Date.now(); const l = b.offsetWidth, h = b.offsetHeight; b.style.left = Math.max(8, Math.min(r.left, innerWidth - l - 8)) + 'px'; b.style.top = (r.bottom + h + 14 < innerHeight ? r.bottom + 6 : Math.max(8, r.top - h - 6)) + 'px' };
  montre2(f.replacements || []); function montre2(L) { montreListe(L); place() }
  if (!f.replacements?.length) { liste.replaceChildren(el('p', '', 'Recherche…')); const L = await correcteur.suggere(f.word).catch(() => []); if (liste.isConnected && !b.hidden) montre2(L) } }
/* aller à un passage, même sur une page lointaine, et le montrer quelques secondes */
const morceaux = (de, a) => { const R = [], r = document.createRange(), z = $('zone').getBoundingClientRect(); for (const e of document.querySelectorAll('.superdoc-page [data-pm-start][data-pm-end]')) { const d = +e.dataset.pmStart, f = +e.dataset.pmEnd; if (d >= a || f <= de || e.querySelector('[data-pm-start]') || e.closest('.superdoc-page-header,.superdoc-page-footer')) continue;
    const t = e.firstChild; if (t?.nodeType === 3 && t.length === f - d) { r.setStart(t, Math.max(0, de - d)); r.setEnd(t, Math.min(t.length, a - d)) } else r.selectNodeContents(e); for (const b of r.getClientRects()) if (b.width && R.length < 80) R.push({ x: b.left - z.left + $('zone').scrollLeft, y: b.top - z.top + $('zone').scrollTop, w: b.width, h: b.height, b }) } return R };
let visite = 0;
async function vaLieu(de, a) { if (!pe) return null; const moi = ++visite; await Promise.resolve(pe.scrollToPositionAsync(de, { block: 'center' })).catch(() => {}); let R = [], y = NaN;
  for (let i = 0; i < 25 && moi === visite; i++) { await dodo(100); R = morceaux(de, a); if (R.length && R[0].y === y) break; y = R[0]?.y } // on attend que la page soit dessinée et immobile
  if (moi !== visite || !R.length) return null; for (const x of $('zone').querySelectorAll('.cible')) x.remove();
  for (const m of R) { const d = el('div', 'cible'); d.style.cssText = `left:${m.x}px;top:${m.y}px;width:${m.w}px;height:${m.h}px`; $('zone').append(d); setTimeout(() => d.remove(), 3600) } return R[0].b }
let derniere = -1; // la faute où l'on est
async function vaFaute(f) { fermeBulle(); derniere = f.pmFrom; listeFautes(); const r = await vaLieu(f.pmFrom, f.pmTo); if (r) bulle(f, r) }
const suivante = depuis => { const L = fautes(); if (L.length) vaFaute(L.find(x => x.pmFrom > depuis) || L[0]) };
/* panneau de droite : fautes ou commentaires */
let cote = null; const BC = { com: 'bLis', fau: 'bOrt' };
function panneau(k) { cote = k; $('cote').hidden = !k; for (const x in BC) $(BC[x]).setAttribute('aria-expanded', x === k); document.body.classList.toggle('coms', k === 'com'); $('coteL').replaceChildren(); clef = ''; if (k === 'com') { $('coteT').textContent = 'Commentaires'; $('coteP').textContent = 'Cliquez sur un commentaire pour aller au passage.'; rjCom.css(); dessineCom() } else if (k === 'fau') { $('coteT').textContent = 'Orthographe et grammaire'; listeFautes() } }
$('coteX').onclick = () => { const b = $(BC[cote]); brouillon = null; panneau(null); b?.focus() };
let clef = '';
function listeFautes() { if (cote !== 'fau') return; const L = fautes(), c = L.map(f => f.pmFrom + f.word).join() + '|' + derniere; if (c === clef) return; clef = c; const doc = pe.editor.state.doc, h = $('coteL').scrollTop;
  $('coteP').textContent = L.length ? L.length + (L.length > 1 ? ' fautes possibles' : ' faute possible') + '. Cliquez sur une faute pour aller à sa ligne.' : 'Aucune faute trouvée. Relisez quand même : le correcteur ne voit pas tout.';
  $('coteL').replaceChildren(...L.slice(0, 600).map(f => { const b = el('button', 'fau' + (f.pmFrom === derniere ? ' on' : '')), p = doc.resolve(Math.min(f.pmFrom, doc.content.size)), bloc = [...Array(p.depth + 1).keys()].reverse().find(d => p.node(d).type.name === 'paragraph') ?? 0, lis = (x, y) => doc.textBetween(x, y, ' ', ''); b.type = 'button';
    const av = lis(Math.max(p.start(bloc), f.pmFrom - 45), f.pmFrom), ap = lis(f.pmTo, Math.max(f.pmTo, Math.min(p.end(bloc), f.pmTo + 45))); b.append(av.length > 40 ? '…' + av.slice(-38) : av, el('mark', '', lis(f.pmFrom, f.pmTo)), ap.length > 40 ? ap.slice(0, 38) + '…' : ap); if (f.message) b.append(el('br'), el('span', '', f.message)); b.onclick = () => vaFaute(f); return b })); $('coteL').scrollTop = h; const on = $('coteL').querySelector('.on'); if (on) on.scrollIntoView({ block: 'nearest' }) }
setInterval(() => { if (!document.hidden) listeFautes() }, 1500);
$('bOrt').onclick = () => { if (cote !== 'fau') { panneau('fau'); derniere = (vue()?.state.selection.from ?? 0) - 1 } suivante(derniere) };
$('zone').addEventListener('click', e => { const c = document.elementsFromPoint(e.clientX, e.clientY).find(x => x.classList.contains('sd-proofing-spelling')); if (!c || !vue()?.state.selection.empty) return fermeBulle(); if (!pe) return; const a = +c.dataset.pmStart, f = fautes().find(x => x.pmFrom < +c.dataset.pmEnd && x.pmTo > a); if (f) bulle(f, c.getBoundingClientRect()) });
$('zone').addEventListener('scroll', () => { if (!$('bulle').hidden && Date.now() - bulleA > 400) fermeBulle() }, { passive: true }); addEventListener('keydown', e => { if (e.key === 'Escape' && !$('bulle').hidden) { fermeBulle(); vue()?.focus() } else if (e.key === 'F7') { e.preventDefault(); $('bOrt').click() } else if (!$('bulle').contains(e.target)) fermeBulle() }, true);
for (const c of 'éèêëàâçùûîïôœæÉÈÊÀÂÇÎÔŒ«»’–…°€') { const b = el('button', '', c); b.type = 'button'; b.title = 'Insérer ' + c; b.onmousedown = e => e.preventDefault(); b.onclick = () => { const v = vue(); if (!v) return; v.dispatch(v.state.tr.insertText(c)); v.focus() }; $('accents').append(b) }
$('bAcc').onclick = () => { const o = $('accents').hidden = !$('accents').hidden; $('bAcc').setAttribute('aria-expanded', !o); vue()?.focus() };
/* assistant de l'encadreur : commentaires à vérifier dans ce document, ou critique dans un fichier Word à part.
   Il tourne dans index.html (ia-cadre.js) ; le document et l'étudiant ne reçoivent rien avant « C'est bon » ou « Envoyer ». */
const fermeAss = () => { $('ass').hidden = true; $('bAss').setAttribute('aria-expanded', false) };
$('bAss').onclick = () => { const o = $('ass').hidden = !$('ass').hidden; $('bAss').setAttribute('aria-expanded', !o) };
addEventListener('click', e => { if (!$('ass').hidden && e.target !== $('bAss')) fermeAss() });
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('ass').hidden) { fermeAss(); $('bAss').focus() } });
async function assiste(debut, f) { const t0 = Date.now(); let pas = debut; const dit = () => avis(pas + ' (' + Math.round((Date.now() - t0) / 1000) + ' s) Vous pouvez continuer à travailler, gardez cette page ouverte.'), h = setInterval(dit, 1000); $('bAss').disabled = true; dit(); let fin;
  try { fin = await f(await rjIACadre(), { u: U, id: BR, file: MODE ? de64((await google('word')).docx) : await exporte(), titre: M.titre || 'Document' }, t => { pas = t.replace(/ : [\d\s]+ caractères$/, '') }) } catch (e) { console.warn('Assistant', e); fin = autreTxt() || (e?.m ? e.m[0].toUpperCase() + e.m.slice(1) : 'L\'assistant n\'a pas pu terminer, réessayez.') }
  clearInterval(h); $('bAss').disabled = false; dessineCom(); avis(fin, fermeAvis()) }
const commente = () => assiste('Préparation des commentaires…', async (ia, o) => { const b = await ia.commenter(o); mesBr = { ...mesBr, [BR]: b }; panneau('com'); const n = b.notes.length; return n + (n > 1 ? ' commentaires prêts' : ' commentaire prêt') + ' à droite. Vous seul les voyez : corrigez-les, puis cliquez sur « C\'est bon » pour chacun, ou envoyez tout.' });
$('bAsC').onclick = () => { const n = brDe()?.notes.length; if (n) confirme('Refaire les commentaires ? ' + (n > 1 ? 'Les ' + n + ' commentaires préparés et pas encore envoyés seront remplacés.' : 'Le commentaire préparé et pas encore envoyé sera remplacé.'), 'Refaire', commente); else commente() };
$('bAsW').onclick = () => assiste('Lecture du document…', async (ia, o, say) => { const r = await ia.critiquer({ ...o, say }); await downloads.save({ filename: r.nom, data: r.blob }); return 'Critique téléchargée : ' + r.nom + '.' + (r.garde ? ' Elle est aussi dans « Mes critiques gardées ». ' : ' ') + 'L\'étudiant ne la voit pas.' });
$('bPlus').onclick = () => { const o = $('plus').hidden = !$('plus').hidden; $('bPlus').setAttribute('aria-expanded', !o) };
addEventListener('click', e => { if (!$('plus').hidden && e.target !== $('bPlus')) { $('plus').hidden = true; $('bPlus').setAttribute('aria-expanded', false) } });

/* ---- commentaires : une seule liste ----
   t:<id>  commentaire du texte, gardé dans le document (il part avec le fichier Word) ;
   d:<id>  commentaire fait sur le dépôt d'origine, gardé dans subs/ (étudiant) ou review/ (encadreur) ;
   M.fil   tous les commentaires du texte sont aussi gardés dans la fiche du document, avec réponses, dates et état : ils restent là quand le fichier est
           remplacé, quand on revient à une version, quand le passage est effacé ou quand le texte fait l'aller-retour par Google Docs ;
   br<k>   commentaire préparé pour l'encadreur : lui seul le voit, jusqu'à « C'est bon » ou « Envoyer ». */
const DEP = M.dep || '', nid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7), STATUTS = ['Validé', 'En lecture', 'À corriger', 'Refusé'];
let depS = null, depR = {}, mesBr = {}, brouillon = null, courant = null, C = null, fiches = null;
const magasin = () => sd?.commentsStore, brut = h => { const d = new DOMParser().parseFromString(String(h || '').replace(/<\/(p|div|li)>|<br\s*\/?>/gi, '\n'), 'text/html'); return d.body.textContent.trim() }, enHtml = t => t.split(/\r?\n/).map(l => { const p = document.createElement('p'); p.textContent = l; return p.outerHTML }).join('');
const BR = DEP || 't_' + D;
// celui de l'encadreur d'abord (corrigé ou jeté), sinon le plus récent : préparé au dépôt, ou ancien commentaire jamais vérifié (comme brDe dans index.html)
const brDe = () => { if (etudiant) return null; const V = depS?.notes?.length ? { bilan: depS.ai || '', notes: depS.notes, at: depS.aiAt || 0 } : null, b = mesBr[BR] || [depS?.iaB, V].filter(Boolean).sort((a, b) => (b.at || 0) - (a.at || 0))[0]; return b && !b.fait && b.at > (depR.soumis || 0) ? b : null };
// où se trouve chaque commentaire, et le texte pour retrouver un extrait ; refait seulement si le document a changé
let lieux = { doc: null };
function carteDoc() { const doc = pe?.editor?.state.doc; if (!doc || lieux.doc === doc) return lieux; const A = new Map(), T = [], P = []; lieux = { doc, A, T, P, Q: new Map(), X: null };
  const note = (k, a, b) => { k = String(k); const x = A.get(k); if (x) { x[0] = Math.min(x[0], a); x[1] = Math.max(x[1], b) } else A.set(k, [a, b]) };
  doc.descendants((n, p) => { if (n.isText) { T.push(n.text); P.push(p) } for (const m of n.marks) if (m.type.name === 'commentMark') for (const k of [m.attrs.commentId, m.attrs.importedId]) if (k != null) note(k, p, p + n.nodeSize); if (n.type.name === 'commentRangeStart' || n.type.name === 'commentRangeEnd') note(n.attrs['w:id'], p, p) }); return lieux }
function cherche(q) { const L = carteDoc(); if (!q || !L.doc) return null; if (L.Q.has(q)) return L.Q.get(q); L.X ??= textIdx(L.T); const n = textIdx([q]).s; let r = null; if (n.length > 3) for (const w of [n, n.slice(0, 40)]) { const i = L.X.s.indexOf(w); if (i < 0) continue; const a = L.X.at[i], b = L.X.at[i + w.length - 1]; r = [L.P[a[0]] + a[1], L.P[b[0]] + b[1] + 1]; break } L.Q.set(q, r); return r }
const pageDe = p => { const L = pe?.getPages?.() || []; for (let i = 0; i < L.length; i++) for (const f of L[i].fragments || []) if (f.pmStart != null && p >= f.pmStart && p <= f.pmEnd) return i + 1; return null };
const nes = new Set(); // commentaires écrits pendant cette séance
let parFil = new Map(); // numéro gardé dans la fiche → commentaire de l'éditeur, quand il y est encore
function listeCom() { const L = [], K = magasin()?.commentsList || [], A = carteDoc().A || new Map(), parId = new Map(); for (const c of K) for (const k of [c.commentId, c.importedId]) if (k != null) parId.set(String(k), c);
  const racine = c => { for (let i = 0; i < 20; i++) { const p = c.parentCommentId ?? c.threadingParentCommentId, q = p != null && parId.get(String(p)); if (!q || q === c) return c; c = q } return c };
  const F = M.fil || {}, vusF = new Map(), dits = new Set(), T = K.filter(c => { if (c.trackedChange || !brut(c.commentText)) return false; const a = 'i' + c.commentId, b = [c.creatorEmail || c.creatorName, c.createdTime, c.commentText].join('|'); if (dits.has(a) || c.createdTime && dits.has(b)) return false; dits.add(a).add(b); return true }), // l'éditeur peut lire deux fois le même commentaire dans un fichier Word
    pareil = t => t.normalize('NFKC').replace(/\s+/g, ' ').trim(); parFil = new Map();
  const lie = (c, id) => { vusF.set(id, c); parFil.set(id, c); c = String(c.commentId); cles.set(c, id) }, cles = new Map(), reste = [];
  for (const c of T) F[c.commentId] ? lie(c, String(c.commentId)) : reste.push(c); // même numéro, sinon même texte : un fichier Word relu reçoit de nouveaux numéros
  const parTexte = new Map(); for (const [id, f] of Object.entries(F)) if (!vusF.has(id)) for (const x of [f.c, ...(f.av || []).map(a => a.c)]) { const k = pareil(x); parTexte.set(k, [...(parTexte.get(k) || []), id]) }
  for (const c of reste) { const id = !nes.has(String(c.commentId)) && (parTexte.get(pareil(brut(c.commentText))) || []).find(i => !vusF.has(i) && !(F[i].sup && +c.createdTime > F[i].sup)); if (id) lie(c, id); else { parFil.set(String(c.commentId), c); cles.set(String(c.commentId), String(c.commentId)) } }
  const nomDe = (by, n) => M.la?.[by]?.signe || n || 'Commentaire Word', etatF = f => ({ mod: f.mod, av: f.av, sup: f.sup, faitMien: true, ...(f.fait ? { fait: true, faitLe: f.fait.at, faitPar: f.fait.nom } : {}) });
  for (const c of T) { const id = cles.get(String(c.commentId)), f = F[id], r = racine(c), re = f ? f.re : r !== c ? cles.get(String(r.commentId)) || String(r.commentId) : null, m = c.creatorEmail || '', by = f?.by ?? (m.endsWith('@rjc') ? m.slice(0, -4) : ''), role = f?.role || (by === U ? 'etudiant' : by ? 'encadreur' : 'word'), lieu = re ? null : A.get(String(c.commentId)) || A.get(String(c.importedId)) || cherche(f?.q);
    L.push({ id: 't:' + id, role, by, nom: nomDe(by, f?.nom || c.creatorName), mien: by === moi, at: f?.at || +c.createdTime || 0, c: f?.c || brut(c.commentText), lieu, q: lieu && lieu[1] > lieu[0] ? lieux.doc.textBetween(lieu[0], lieu[1], ' ', '').slice(0, 600) : f?.q || '', ...(re ? { re: 't:' + re } : {}), fait: !!c.resolvedTime, faitMien: true, garde: !!f, ...(f ? { ...etatF(f), ...('fait' in f ? { fait: !!f.fait } : {}) } : {}) }) }
  for (const [id, f] of Object.entries(F)) if (!vusF.has(id)) L.push({ id: 't:' + id, role: f.role, by: f.by, nom: nomDe(f.by, f.nom), mien: f.by === moi, at: f.at, c: f.c, q: f.q || '', lieu: f.re ? null : cherche(f.q), garde: true, ...(f.re ? { re: 't:' + f.re } : {}), ...etatF(f) });
  if (depS || depR.annots) { const ok = {}, quand = { ...depS?.tAt, ...depR.tAt }, D = [...(depS?.annots || []).map(n => ({ ...n, role: 'etudiant', nom: M.nom || '', mien: etudiant })), ...(depR.annots || []).map(n => ({ ...n, role: 'encadreur', mien: !etudiant && n.by === moi }))];
    for (const k of depS?.traites || []) ok[k] = etudiant; for (const k of depR.traites || []) ok[k] = ok[k] || !etudiant;
    for (const n of D) L.push({ id: 'd:' + n.id, role: n.role, nom: n.nom, mien: n.mien, at: n.at, mod: n.mod, av: n.av, sup: n.sup, c: n.c, q: n.q, ...(n.re ? { re: 'd:' + n.re } : { lieu: cherche(n.q) }), ...(n.id in ok ? { fait: true, faitMien: ok[n.id], faitLe: quand[n.id] } : {}) }) }
  for (const n of rjCom.listeBr(brDe())) L.push({ ...n, lieu: cherche(n.q) });
  return L }
async function depEcrit(fn) { const r = db.doc((etudiant ? 'subs/' : 'review/') + U); await db.runTransaction(async t => { const s = await t.get(r), d = s.exists ? s.data() : {}; if (etudiant) { if (!(d.items || []).some(x => x.id === DEP)) throw { m: 'Ce dépôt a été retiré.' }; t.update(r, { items: d.items.map(x => x.id === DEP ? { ...x, ...fn(x) } : x) }) } else t.set(r, { ...d, [DEP]: { ...d[DEP], ...fn(d[DEP] || {}) } }) }) }
const brGarde = async b => { const m = { ...mesBr, [BR]: { ...b, at: Date.now() } }; await db.doc('data/users/' + moi + '/iaBr').set({ m }); mesBr = m };
// un commentaire préparé, validé, entre dans le document de travail ; dans Google Docs, ou si le passage a disparu, il va dans la fiche, où l'étudiant le lit aussi
async function poseBr(n) { const fiche = () => db.runTransaction(async t => { await t.get(ref); t.update(ref, new FP('fil', nid()), { c: n.c, at: Date.now(), by: moi, role: C.moi, nom: signe || nom, ...(n.q ? { q: n.q } : {}) }) }); if (MODE || !cherche(n.q)) return fiche(); await C.ajoute({ q: n.q, c: n.c, muet: true }) }
const sienne = k => { listeCom(); return parFil.get(k.slice(2)) || null }, FP = firebase.firestore.FieldPath;
const enFil = n => ({ c: n.c.slice(0, 5000), at: n.at || Date.now(), by: n.by || '', role: n.role, nom: n.nom || '', ...(n.q ? { q: n.q } : {}), ...(n.re ? { re: n.re.slice(2) } : {}), ...(n.fait ? { fait: { nom: '', at: 0 } } : {}) });
// tous : aussi ceux des autres (à l'ouverture et juste avant un changement de fichier) ; sinon seulement les miens, l'autre garde les siens
let filVol = null; async function filGarde(tous) { while (filVol) await filVol.catch(() => {}); const N = listeCom().filter(n => n.id.startsWith('t:') && !n.garde && (tous || n.mien)); if (!N.length) return;
  filVol = db.runTransaction(async t => { const f = (await t.get(ref)).data()?.fil || {}, P = N.filter(n => !f[n.id.slice(2)]).flatMap(n => [new FP('fil', n.id.slice(2)), enFil(n)]); if (P.length) t.update(ref, ...P) }); try { await filVol } finally { filVol = null } }
async function filChange(k, fn) { const id = k.slice(2), n = listeCom().find(x => x.id === k); if (!n) throw { m: 'Ce commentaire n\'existe plus.' }; await db.runTransaction(async t => { const f = (await t.get(ref)).data()?.fil?.[id] || enFil(n); t.update(ref, new FP('fil', id), { ...f, ...fn(f) }) }) }
const retouche = (n, c) => ({ c, mod: Date.now(), av: [...(n.av || []), { c: n.c, at: n.mod || n.at }].slice(-10) });
function contexte() { C = { moi: etudiant ? 'etudiant' : 'encadreur', ecrire: true, liste: listeCom, vu() { if (DEP) try { localStorage.setItem('rjComLu:' + moi + DEP, Date.now()) } catch {} else try { localStorage.setItem('rjComLu:' + moi + D, Date.now()) } catch {} }, lu: (() => { try { return +localStorage.getItem('rjComLu:' + moi + (DEP || D)) || 0 } catch { return 0 } })(), sansTexte: () => !!MODE,
  async ajoute(n) { if (n.re?.startsWith('d:')) { const id = nid(); await depEcrit(d => { const L = d.annots || []; if (L.length >= 200) throw { m: '200 commentaires au maximum par document' }; return { annots: [...L, { id, re: n.re.slice(2), c: n.c, at: Date.now(), by: moi, ...(etudiant ? {} : { nom: signe || nom }) }] } }); annonce(n.c, true, DEP); return 'd:' + id }
    if (n.re && !sienne(n.re)) { const id = nid(); await db.runTransaction(async t => { await t.get(ref); t.update(ref, new FP('fil', id), { c: n.c, at: Date.now(), by: moi, role: C.moi, nom: signe || nom, re: n.re.slice(2) }) }); annonce(n.c, true); return 't:' + id } // le commentaire n'est plus dans le texte : la réponse va dans la fiche
    const S = magasin(); let lieu = null; if (!n.re) { const doc = pe.editor.state.doc, [a, b] = n.lieu || []; lieu = n.lieu && b <= doc.content.size && doc.textBetween(a, b, ' ', '').slice(0, 600) === n.q ? n.lieu : cherche(n.q); if (!lieu) throw { m: 'Ce passage n\'est plus dans le document. Choisissez-le à nouveau.' }; const e = pe.editor; e.commands.setTextSelection({ from: lieu[0], to: lieu[1] }) }
    const c = S.getPendingComment({ documentId: 'atelier', parentCommentId: n.re ? sienne(n.re).commentId : null, commentText: enHtml(n.c) }); nes.add(String(c.commentId)); S.addComment({ superdoc: sd, comment: c }); lieux = { doc: null }; if (lieu) pe.editor.commands.setTextSelection({ from: lieu[1], to: lieu[1] }); filGarde().catch(() => {}); if (!n.muet) annonce(n.c, !!n.re); return 't:' + c.commentId },
  async modifie(k, c) { if (k.startsWith('d:')) await depEcrit(d => ({ annots: (d.annots || []).map(n => n.id === k.slice(2) && n.by === moi ? { ...n, ...retouche(n, c) } : n) })); else { await filChange(k, f => retouche(f, c)); sienne(k)?.setText({ text: enHtml(c), superdoc: sd }) } },
  async retire(k) { if (k.startsWith('d:')) await depEcrit(d => ({ annots: (d.annots || []).map(n => n.id === k.slice(2) && n.by === moi ? { ...n, sup: Date.now() } : n) })); else { await filChange(k, () => ({ sup: Date.now() })); const c = sienne(k); if (c && !listeCom().some(n => n.re === k)) await magasin().deleteComment({ superdoc: sd, commentId: c.commentId }) } },
  async remet(k) { if (k.startsWith('d:')) await depEcrit(d => ({ annots: (d.annots || []).map(n => n.id === k.slice(2) && n.by === moi ? { ...n, sup: 0 } : n) })); else await filChange(k, () => ({ sup: 0 })) },
  async traite(k, oui) { if (k.startsWith('d:')) await depEcrit(d => ({ traites: (d.traites || []).filter(x => x !== k.slice(2)).concat(oui ? [k.slice(2)] : []), tAt: { ...d.tAt, [k.slice(2)]: Date.now() } })); else await filChange(k, () => ({ fait: oui ? { by: moi, nom: signe || nom, at: Date.now() } : null })) },
  ...(etudiant ? {} : { brouillon: { de: brDe, statuts: STATUTS, statut: () => brDe()?.statut || depR.statut || 'À corriger', nom: () => signe || nom,
    change: (n, c) => rjCom.enFile(() => { const b = brDe(), k = rjCom.ouBr(b, n); return brGarde({ ...b, notes: b.notes.flatMap((n, x) => x !== k ? [n] : c ? [{ ...n, c }] : []) }) }), bilan: t => rjCom.enFile(() => { const b = brDe(); return b && brGarde({ ...b, bilan: t }) }),
    valide: n => rjCom.enFile(async () => { const b = brDe(), k = rjCom.ouBr(b, n), x = b.notes[k];
      if (DEP) { let a = { id: 'v' + rjCom.idBr(x), q: x.q || '', c: x.c, ...(b.pages ? { p: x.p } : {}), at: Date.now(), by: moi, nom: signe || nom }, L; await depEcrit(d => { L = d.annots || []; const deja = L.find(y => y.id === a.id); if (deja && !deja.sup) return {}; if (deja) a = { ...a, id: nid() }; if (L.length >= 200) throw { m: '200 commentaires au maximum par document' }; return { annots: L = [...L, a] } }); depR = { ...depR, annots: L } }
      else { await poseBr(x); if (!MODE) await envoie() }
      const notes = b.notes.filter((_, i) => i !== k); await brGarde({ ...b, notes, valides: (b.valides || 0) + 1 }) }), jette: () => brGarde({ fait: true }),
    async sauve(statut, bilan) { return rjCom.enFile(async () => { const b = brDe(); if (!b) return; if (!b.notes.length && !bilan && !b.valides) throw { m: 'Il ne reste aucun commentaire à envoyer.' };
      if (!DEP) { for (const n of b.notes) await poseBr(n); if (!MODE) await envoie(); await brGarde({ fait: true }); await notifie({ kind: 'Document', titre: M.titre || '', statut: 'Commenté', message: 'Votre encadreur a commenté votre document de travail.' + (bilan ? ' ' + bilan : '') }); return }
      const nb = b.notes.length + (b.valides || 0), at = Date.now(), N = b.notes.map(n => ({ id: nid(), q: n.q || '', c: n.c, ...(b.pages ? { p: n.p } : {}), at, by: moi, nom: signe || nom }));
      await depEcrit(d => { if ((d.annots || []).length + N.length > 200) throw { m: '200 commentaires au maximum par document' }; return { annots: [...(d.annots || []), ...N], statut, commentaire: bilan, at, by: moi, soumis: at, hist: rjCom.histo(d, { statut, commentaire: bilan, at, nom: signe || nom }) } }); depR = { ...depR, commentaire: bilan, annots: [...(depR.annots || []), ...N], statut, soumis: at }; await brGarde({ fait: true }).catch(() => {});
      if (!b.muet) await notifie({ kind: 'Dépôt', titre: M.titre || '', statut, message: 'Votre encadreur a commenté votre document. Ouvrez-le pour lire ses commentaires et y répondre.' }); avis('✓ Envoyé à l\'étudiant à ' + heure(at) + ' : ' + nb + (nb > 1 ? ' commentaires' : ' commentaire') + ', décision « ' + statut + ' ».' + (b.muet ? ' Sans notification.' : ''), fermeAvis()) }) } } }) };
  fiches = rjCom.fiches($('coteL'), C, { choisit: choisitCom, maj: async () => dessineCom() }) }
let rangees = [], apprOuvert = false;
function rangeCom() { const N = rjCom.fils(listeCom()); for (const n of N) n.l = n.lieu ? { p: pageDe(n.lieu[0]) } : null; N.sort((a, b) => !!b.br - !!a.br || (a.fait ? 1 : 0) - (b.fait ? 1 : 0) || (a.lieu?.[0] ?? 1e9) - (b.lieu?.[0] ?? 1e9) || a.at - b.at); N.forEach((n, i) => n.k = i + 1); return N }
function dessineCom() { if (!fiches) return; const n = listeCom().filter(x => !x.re && !x.fait && !x.sup).length; const v = brDe()?.notes?.length || 0; $('bLis').textContent = v ? 'Commentaires · ' + v + ' à valider' : 'Commentaires' + (n ? ' (' + n + ')' : ''); if (cote !== 'com') return;
  rangees = rangeCom(); fiches.dessine(rangees, courant, brouillon); if ((depR.commentaire || depR.hist?.length) && !brDe()) { const d = el('details', 'appr'), p = el('p', '', depR.commentaire || ''); d.open = apprOuvert; d.ontoggle = () => { apprOuvert = d.open }; d.append(el('summary', '', 'Appréciation générale' + (depR.statut ? ' · ' + depR.statut : '')), p, ...rjCom.avantHisto(depR)); $('coteL').prepend(d) } if (!etudiant && !brDe() && (rangees.length || MODE)) { const b = el('button', 'b', 'Préparer les commentaires'); b.type = 'button'; b.disabled = $('bAss').disabled; b.onclick = () => { b.disabled = true; $('bAsC').onclick() }; $('coteL').prepend(el('p', 'mute', rangees.length ? 'Rien à valider : ces commentaires sont déjà enregistrés.' : 'Aucun commentaire pour le moment.'), b) } if (!rangees.length && !brouillon && !brDe() && !MODE) $('coteL').append(el('p', 'mute', 'Aucun commentaire pour le moment. Choisissez un passage dans le texte, puis cliquez sur « Commenter ».')); C.vu() }
function choisitCom(id) { courant = id; const n = rangees.find(x => x.id === id); for (const d of $('coteL').querySelectorAll('.lv-c')) d.classList.toggle('on', d.dataset.id === id); if (n?.lieu) vaLieu(n.lieu[0], Math.max(n.lieu[1], n.lieu[0] + 1)) }
let bientotCom = null; const majCom = () => { bientotCom ??= setTimeout(() => { bientotCom = null; dessineCom(); filGarde().catch(e => console.warn('Fil', e)) }, 700) };
async function suisCommentaires() { contexte(); $('assM').hidden = etudiant; fiches0.pret = majCom; ydoc.on('update', majCom); sd?.on('comments-update', majCom);
  const o = []; if (!etudiant) { o.push(new Promise(y => db.doc('data/users/' + moi + '/iaBr').onSnapshot(s => { mesBr = s.data()?.m || {}; majCom(); y() }, y))); }
  if (DEP) o.push(new Promise(y => db.doc('subs/' + U).onSnapshot(s => { depS = (s.data()?.items || []).find(x => x.id === DEP) || null; majCom(); y() }, y)), new Promise(y => db.doc('review/' + U).onSnapshot(s => { depR = s.data()?.[DEP] || {}; majCom(); y() }, y)));
  await Promise.all(o);
  if (signe && depR.annots?.some(n => n.by === moi && n.nom !== signe)) depEcrit(d => ({ annots: (d.annots || []).map(n => n.by === moi ? { ...n, nom: signe } : n) })).catch(() => {});
  if (!MODE) await filGarde(true).catch(e => console.warn('Fil', e)); dessineCom(); if (innerWidth >= 1100 && !cote && listeCom().some(n => n.br || !MODE && !n.fait && !n.sup)) panneau('com') } // la liste est là dès l'ouverture quand il y a quelque chose à lire
$('bLis').onclick = () => { panneau(cote === 'com' ? null : 'com') };
/* Commenter : le texte choisi, sinon le mot où se trouve le curseur */
$('bCom').onmousedown = e => e.preventDefault(); // garde la sélection
$('bCom').onclick = () => { const v = pe?.editor?.view; if (!v) return; let { from, to, $from } = v.state.selection; fermeBulle();
  if (from === to) { const P = $from.parent, o = $from.parentOffset; if (P.childCount && P.firstChild.isText) { from -= P.textBetween(0, o, '', '\ufffc').match(/[\p{L}\p{N}’'-]*$/u)[0].length; to += P.textBetween(o, P.content.size, '', '\ufffc').match(/^[\p{L}\p{N}’'-]*/u)[0].length } }
  if (from === to) { avis('Choisissez d\'abord le texte à commenter : glissez la souris dessus, puis cliquez sur Commenter.'); setTimeout(() => { if ($('avis').textContent.startsWith('Choisissez d')) avis('') }, 7000); return }
  const lieu = [from, to], q = v.state.doc.textBetween(from, to, ' ', '').slice(0, 600), d = el('div', 'lv-c on ' + C.moi), fin = () => { brouillon = null; dessineCom() }; d.append(el('q', '', q.length > 180 ? q.slice(0, 180) + '…' : q));
  const f = rjCom.saisie(async c => { courant = await C.ajoute({ lieu, q, c }); brouillon = null; dessineCom() }, fin, 'Votre commentaire'); d.append(f); brouillon?.querySelector('form')?._envoie(); brouillon = d; if (cote !== 'com') panneau('com'); else dessineCom(); $('coteL').scrollTop = 0; f.querySelector('textarea').focus() };

/* ---- lire en livre : seulement lire ; on commente dans le texte ---- */
$('bLiv').onclick = e => occupe(e.target, 'Mise en pages…', async () => { await envoie(); const f = await exporte(); await rjLivre.fichier(f, { id: D, titre: M.titre || 'Document' }, '', () => true) });

/* ---- titre, télécharger, remplacer, versions ---- */
$('titre').onchange = () => { const t = $('titre').value.trim() || 'Sans titre'; ref.update({ titre: t }).then(() => { if (MODE) google('renommer', { titre: t }).catch(() => {}) }, () => etat('Titre non enregistré.', true)) };
$('titre').onkeydown = e => { if (e.key === 'Enter') e.target.blur() };
const propre = t => (t || 'Document').replace(/[\\/:*?"<>|]+/g, ' ').trim().slice(0, 100), exporte = async () => (format(), typeFichier(new File([await sd.export({ triggerDownload: false, commentsType: 'external' })], propre(M.titre) + '.docx')));
const reessai = (b, t, f, echec) => { const r = el('button', 'b plein', 'Réessayer'); r.onclick = () => { avis(t); occupe(b, t, f, echec) }; return r };
const occupe = async (b, t, f, echec) => { const x = b.textContent; b.disabled = true; b.textContent = t; try { await f() } catch (e) { console.warn(e); if (e?.raison === 'courriel') confirmeCourriel(f); else avis((echec || '') + (e?.message && /[éè ]/.test(e.message) && !e.stack ? e.message : await rjcLimite() || 'L\'opération a échoué, réessayez.'), ...(echec ? [reessai(b, t, f, echec)] : [])) } b.disabled = false; b.textContent = x };
$('bTel').onclick = e => occupe(e.target, 'Préparation…', async () => { const f = await exporte(); await downloads.save({ filename: f.name, data: f }) });
const MAXV = 10;
async function gardeVersion(motif) { const f = await exporte(), up = await assets.upload(f, etudiant ? {} : { for: U }); return { id: up.id, src: up.url, at: Date.now(), nom, motif } }
const avec = (L, x) => [...(L || []), x].slice(-MAXV);
const jette = L => { for (const x of (L || []).slice(0, Math.max(0, L.length + 1 - MAXV))) if (x.src !== M.src) assets.delete(x.id).catch(() => {}) }; // seul le propriétaire du fichier peut l'effacer
async function remplace(src, motif) { await envoie(); await filGarde(true); const x = await gardeVersion(motif), vieux = M.versions; ferme = true; const v = Date.now().toString(36);
  await db.runTransaction(async t => { const d = (await t.get(ref)).data(); t.update(ref, { v, src, pret: '', semis: FV.delete(), par: nom, versions: avec(d.versions, x), maj: { at: FV.serverTimestamp(), nom, role: ROLE } }) }).catch(e => { ferme = false; throw e });
  jette(vieux); secours.vide(); try { for (;;) { const s = await UP.where('v', '==', V).limit(300).get(); if (s.empty) break; const b = db.batch(); s.docs.forEach(d => b.delete(d.ref)); await b.commit() } } catch {} attente = []; enVol = []; location.reload() }
const confirme = (texte, oui, f) => { const a = el('button', 'b plein', oui), n = el('button', 'b', 'Annuler'); n.onclick = () => avis(''); a.onclick = () => { n.disabled = true; occupe(a, 'En cours…', async () => { await f() }) }; avis(texte, a, n); a.focus() };
const presents = () => { const L = autres().map(x => x[1].nom); return L.length ? ' ' + L.join(' et ') + ' travaille dessus en ce moment.' : '' };
$('bRem').onclick = () => $('fRem').click();
$('fRem').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; if (!/\.docx$/i.test(f.name)) { avis('Choisissez un fichier Word (.docx).'); return } if (f.size > 10 * 1024 * 1024) { avis('Fichier trop lourd : 10 Mo au maximum.'); return }
  confirme(`Remplacer le texte par « ${f.name} » ?${presents()} Le texte actuel reste dans Versions.`, 'Remplacer', async () => { const up = await assets.upload(f, etudiant ? {} : { for: U }); await remplace(up.url, 'Avant le remplacement par ' + f.name) }) };
const origine = () => { const src = M.src0 || depS?.fileUrl; return src?.startsWith('fb:') ? { id: src.slice(3), src, at: depS?.ts || M.ts, nom: M.md ? 'Encadreur' : M.nom || 'Étudiant', motif: M.md ? 'Fichier envoyé au départ' : 'Fichier déposé au départ' } : null }; // jamais effacée par la limite des 10
function versions() { const p = $('pVer'), t = el('div', 'tete'), x = el('button', 'b', 'Fermer'), g = el('button', 'b plein', 'Garder une version maintenant'); x.onclick = () => { p.hidden = true; $('bVer').setAttribute('aria-expanded', false); $('bVer').focus() }; t.append(el('h2', '', 'Versions'), x);
  g.onclick = () => occupe(g, 'En cours…', async () => { const v = await gardeVersion('Gardée à la main'), vieux = M.versions; await db.runTransaction(async k => { const d = (await k.get(ref)).data(); k.update(ref, { versions: avec(d.versions, v) }) }); jette(vieux) });
  p.replaceChildren(t, el('p', '', 'Tout s\'enregistre tout seul. Une version est une copie Word de côté, pour y revenir plus tard. Les 10 dernières sont gardées.'), g, ...[...(origine() ? [origine()] : []), ...(M.versions || [])].reverse().map(v => { const d = el('div', 'v'), r = el('div', 'r'), a = el('button', 'b', 'Télécharger'), b = el('button', 'b', 'Revenir à cette version');
    a.onclick = () => occupe(a, 'Préparation…', async () => { const f = await assets.blob(v.id); await downloads.save({ filename: propre(M.titre) + ' (' + new Date(v.at).toISOString().slice(0, 10) + ').' + await rjEnWord.ext(f), data: f }) });
    b.onclick = () => confirme(`Revenir à la version enregistrée ${quand(v.at)} ?${presents()} Le texte actuel reste dans Versions.`, 'Revenir', () => remplace(v.src, 'Avant le retour à une version'));
    r.append(a, b); d.append(el('b', '', 'Version ' + quand(v.at)), el('div', '', v.nom + ' · ' + v.motif), r); return d })) }
$('bVer').onclick = () => { $('pVer').hidden = !$('pVer').hidden; $('bVer').setAttribute('aria-expanded', !$('pVer').hidden); if (!$('pVer').hidden) versions() };

/* ---- l'éditeur parle anglais hors de sa barre d'outils : commentaires et menus ---- */
const FR = { Ignore: 'Ignorer ce mot', 'Add a comment': 'Ajouter un commentaire', 'Add a comment...': 'Ajouter un commentaire', 'Add comment': 'Commenter', Comment: 'Commenter', Reply: 'Répondre', 'Reply or add others with @': 'Répondre', Cancel: 'Annuler', Edit: 'Modifier', Update: 'Mettre à jour', Delete: 'Supprimer', Resolve: 'Résoudre', Resolved: 'Résolu', Accepted: 'Accepté', Rejected: 'Refusé', 'Added ': 'Ajout : ', 'Added': 'Ajout :', 'Deleted ': 'Suppression : ', 'Deleted': 'Suppression :', 'Replaced ': 'Remplacement : ', 'Format: ': 'Mise en forme : ', with: 'par', 'Added hyperlink': 'Lien ajouté :', 'Changed hyperlink to': 'Lien changé :', 'Added table': 'Tableau ajouté', 'Deleted table': 'Tableau supprimé', 'Added new line': 'Nouvelle ligne', Copy: 'Copier', Paste: 'Coller', Cut: 'Couper', 'Insert text': 'Insérer du texte', 'Insert link': 'Insérer un lien', 'Insert Link': 'Insérer un lien', 'Insert table': 'Insérer un tableau', 'Insert Table': 'Insérer un tableau', 'Edit table': 'Modifier le tableau', 'Edit Table': 'Modifier le tableau', 'Edit Header': 'Modifier l\'en-tête', 'Edit Footer': 'Modifier le pied de page', 'Accept change': 'Accepter', 'Reject change': 'Refuser', 'Accept Tracked Changes': 'Accepter les modifications', 'Reject Tracked Changes': 'Refuser les modifications', 'Remove highlight': 'Enlever le surlignage', None: 'Aucune', Apply: 'Appliquer', Remove: 'Enlever', 'Open link': 'Ouvrir le lien', Find: 'Rechercher', Replace: 'Remplacer', All: 'Tout', 'No results': 'Aucun résultat' };
const MOIS = { Jan: 'janv.', Feb: 'févr.', Mar: 'mars', Apr: 'avr.', May: 'mai', Jun: 'juin', Jul: 'juil.', Aug: 'août', Sep: 'sept.', Oct: 'oct.', Nov: 'nov.', Dec: 'déc.' };
const traduit = n => { if (n.nodeType === 3) { const d = n.data.match(/^(\d{1,2}):(\d\d)([AP])M ([A-Z][a-z]{2}) (\d{1,2})$/); if (d) { n.data = `${+d[5]} ${MOIS[d[4]]}, ${String(+d[1] % 12 + (d[3] === 'P' ? 12 : 0)).padStart(2, '0')}:${d[2]}`; return } const t = n.data.trim(), f = Object.hasOwn(FR, t) && FR[t] || Object.hasOwn(FR, n.data) && FR[n.data]; if (f && !n.parentElement?.closest('.superdoc-page,[contenteditable=true],.ProseMirror')) n.data = n.data.replace(t, f.trim()); return } if (n.nodeType !== 1 || n.closest('.superdoc-page')) return;
  for (const a of ['placeholder', 'data-placeholder', 'title', 'aria-label']) { const v = n.getAttribute(a); if (v && Object.hasOwn(FR, v)) n.setAttribute(a, FR[v]) } n.childNodes.forEach(traduit) };
new MutationObserver(L => { for (const m of L) if (m.type === 'characterData') traduit(m.target); else m.addedNodes.forEach(traduit) }).observe(document.body, { childList: true, subtree: true, characterData: true });

window.rjAtelier = { get sd() { return sd }, get pe() { return pe }, ydoc, aw, get M() { return M }, vivants, autres, range, allege, lourds };
if (!GDOCS && !MODE) $('bGoo').hidden = true;
$('bGoo').onclick = () => confirme('Passer ce document dans Google Docs ?' + presents() + ' Chacun aura besoin d\'un compte Google. L\'éditeur du site sera en pause, pour garder un seul texte.', 'Passer dans Google Docs', versGoogle);
try { if (MODE === 'google') await pageGoogle(); else await ouvre(); if (h.get('tel')) $('bTel').click(); suisMemoire().catch(e => console.warn('Mémoire', e)) } catch (e) { console.error('Ouverture', e); ferme = true; stop(e?.code === 'not_found' ? 'Le fichier de départ n\'existe plus.' : MODE ? (e?.raison && RAISONS[e.raison] || (e?.stack ? '' : e?.message) || 'Google Docs ne répond pas pour le moment. Rechargez la page.') : e?.message === 'delai' ? 'L\'ouverture prend trop de temps. Rechargez la page.' : e?.m || await rjcLimite() || 'Ce fichier ne peut pas s\'ouvrir. Vérifiez qu\'il s\'ouvre bien dans Word, puis importez-le à nouveau.', 'Retour au site') }
})().catch(e => console.warn('Atelier', e));

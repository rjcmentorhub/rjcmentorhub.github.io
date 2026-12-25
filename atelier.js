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
let M = await ref.get().then(s => s.data(), e => stop(e?.code === 'permission-denied' ? 'Ce document est réservé à l\'étudiant, à son encadreur et à l\'équipe.' : 'Document inaccessible pour le moment. Rechargez la page.', 'Retour au site'));
if (!M) stop('Ce document n\'existe plus.', 'Retour au site');
const V = M.v, membre = (await db.doc('members/' + moi).get().catch(() => null))?.data() || {};
const nom = membre.nom || firebase.auth().currentUser?.displayName || (etudiant ? 'Étudiant' : 'Encadreur');
const ROLE = etudiant ? 'Étudiant' : 'Encadreur', couleur = etudiant ? '#1f6fb2' : '#c8402b';
let prevu = etudiant ? null : { nom: M.nom || 'Étudiant', role: 'Étudiant' }; // la personne attendue, même si elle n'est jamais venue
if (etudiant) try { const a = (await db.doc('assign/' + U).get()).data(), m = a?.mentorId && (await db.doc('mentors/' + a.mentorId).get()).data(); if (m) prevu = { nom: m.nom, role: 'Encadreur' } } catch {}
$('titre').value = M.titre || 'Sans titre'; document.title = (M.titre || 'Document') + ' · RJC MentorHub';

/* ---- écritures ---- */
// Le forfait gratuit de Firebase permet 20 000 écritures par jour pour tout le site : d'où ces délais (2 s à plusieurs, 5 s seul, curseur 3 s, présence 30 s).
const ydoc = new Y.Doc(), aw = new A.Awareness(ydoc), vus = new Set(), vivants = new Map(), partiels = {};
let attente = [], vol = 0, envoi = false, minuterie = null, premierAttente = 0, dernierOk = 0, modifie = false, ferme = false, ouvert = false, ecritIci = false; // ouvert : ce que l'éditeur écrit tout seul au montage n'est pas une modification de la personne
const joint = P => { const o = new Uint8Array(P.reduce((s, p) => s + p.length, 0)); let k = 0; for (const p of P) { o.set(p, k); k += p.length } return o };
// un groupe = une écriture, coupée en morceaux de 700 Ko (limite de Firestore : 1 Mo par document)
async function ecrit(octets, { avantDernier, dernier } = {}) {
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
  catch (e) { console.warn('Enregistrement', e); attente = [...lot, ...attente]; enVol = enVol.filter(x => !lot.includes(x)); etat(e?.code === 'permission-denied' ? 'Votre accès à ce document a été retiré : téléchargez votre copie.' : 'Non enregistré, nouvel essai…', true); minuterie ??= setTimeout(envoie, 8000) }
  vol--; range() }
// Firestore garde l'écriture en attente sans prévenir quand Internet est coupé ou le quota du jour atteint
setInterval(() => { const du = enVol.length || attente.length; if (du && Date.now() - premierAttente > 20000 && Date.now() - dernierOk > 20000) etat(navigator.onLine ? 'Pas encore enregistré en ligne. Gardez cette page ouverte, ou téléchargez votre copie.' : 'Hors connexion : l\'enregistrement reprendra dès le retour d\'Internet.', true) }, 5000);
addEventListener('offline', () => etat('Hors connexion : continuez, l\'enregistrement reprendra dès le retour d\'Internet.', true));
addEventListener('online', () => { etat(attente.length || enVol.length ? 'Enregistrement…' : 'Enregistrement automatique'); envoie(); battement() });
addEventListener('beforeunload', e => { if (enVol.length || attente.length) { envoie(); e.preventDefault(); e.returnValue = '' } });
/* Beaucoup de petites écritures : on les remplace par une seule qui contient tout. */
let rangeEnCours = false;
async function range(seuil = 120) { if (rangeEnCours || !envoi || vivants.size < seuil || attente.length || enVol.length) return; rangeEnCours = true;
  try { const vieux = [...vivants].filter(([, g]) => vus.has(g)).map(x => x[0]); await ecrit(Y.encodeStateAsUpdate(ydoc)); for (let i = 0; i < vieux.length; i += 400) { const b = db.batch(); for (const id of vieux.slice(i, i + 400)) b.delete(UP.doc(id)); await b.commit() } }
  catch (e) { console.warn('Rangement', e) } rangeEnCours = false }

/* ---- lecture en direct ---- */
let premier; const lu = new Promise(r => premier = r);
UP.where('v', '==', V).onSnapshot({ includeMetadataChanges: true }, s => {
  for (const c of s.docChanges()) { const d = c.doc.data(), id = c.doc.id; if (c.type === 'removed') { vivants.delete(id); continue } vivants.set(id, d.g); if (vus.has(d.g)) continue;
    const P = partiels[d.g] ??= []; P[d.i] = d.b.toUint8Array(); if (P.filter(Boolean).length < d.n) continue; delete partiels[d.g]; vus.add(d.g); Y.applyUpdate(ydoc, joint(P), DISTANT) }
  if (!s.metadata.fromCache) premier(vus.size > 0) }, e => { console.warn('Lecture', e); avis('La liaison avec le site est coupée. Rechargez la page.') });

/* ---- présence ---- */
let decal = 0, gens = {}, curseurs = {}, retard = null, derPos = '';
const FRAIS = 80000, maintenant = () => Date.now() + decal;
const ici = x => !!x && !x.pause && maintenant() - x.at < FRAIS;
const autres = () => Object.entries(gens).filter(([k, x]) => k !== moi && ici(x));
let derBat = 0;
async function battement(maj) { if (ferme) return; const cache = document.hidden && Date.now() - cacheDepuis > 60000; if (maj === true && Date.now() - derBat < 25000) return; derBat = Date.now();
  const o = { ['la.' + moi]: { at: FV.serverTimestamp(), nom, role: ROLE, ...(cache ? { pause: true } : {}) } }; if (modifie && dernierOk) { o.maj = { at: FV.serverTimestamp(), nom, role: ROLE }; modifie = false }
  await ref.update(o).catch(() => {}) }
let cacheDepuis = Date.now(), enPause = false;
setInterval(() => { const cache = document.hidden && Date.now() - cacheDepuis > 60000; if (cache && enPause) return; enPause = cache; battement() }, 30000);
document.addEventListener('visibilitychange', () => { if (document.hidden) { cacheDepuis = Date.now(); envoie() } else if (enPause) { enPause = false; battement() } });
addEventListener('pagehide', () => { envoie(); ref.update({ ['la.' + moi + '.pause']: true, ...(modifie ? { maj: { at: FV.serverTimestamp(), nom, role: ROLE } } : {}) }).catch(() => {}); PR.doc(moi + '_' + SES).delete().catch(() => {}) });
const lisLa = la => { gens = {}; for (const [k, x] of Object.entries(la || {})) gens[k] = { ...x, at: x.at?.toMillis?.() || maintenant() } };
ref.onSnapshot(s => { const d = s.data(); if (!d) { ferme = true; avis('Ce document vient d\'être supprimé.'); return } M = d; lisLa(d.la);
  const m = d.la?.[moi]?.at?.toMillis?.(); if (m && !s.metadata.hasPendingWrites && Date.now() - derBat < 10000) decal = m - derBat; // horloge de l'ordinateur mal réglée
  if (d.v !== V && !ferme) { ferme = true; $('attente').hidden = false; $('attente').replaceChildren(el('b', '', 'Le document a été remplacé par ' + (d.par || 'une autre personne') + '.'), el('span', '', 'Ouverture de la nouvelle version…')); setTimeout(() => location.reload(), 1800); return }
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
  $('gens').replaceChildren(...L.slice(0, 4).map(x => { const c = x.ici && Object.values(curseurs).find(y => y.uid === x.k && aw.states.has(y.c)), s = c && aw.states.get(c.c), b = el(x.ici ? 'button' : 'div', 'p' + (x.ici ? ' ici' : '')), i = el('i', '', initiales(x.nom)), t = el('span');
    if (x.ici) i.style.background = x.role === 'Étudiant' ? '#1f6fb2' : '#c8402b';
    t.append(el('b', '', x.nom), el('span', '', x.role + ' · ' + (x.ici ? 'en ligne' + (s?.page ? ', page ' + s.page : '') : x.at ? 'vu ' + quand(x.at - decal) : 'pas connecté'))); b.append(i, t);
    if (x.ici) { b.type = 'button'; b.title = 'Aller là où se trouve ' + x.nom; b.onclick = () => vaVers(x.k) } return b })) }

/* ---- avis et notification ---- */
function avis(t, ...boutons) { $('avis').hidden = !t; $('avis').replaceChildren(el('span', '', t || ''), ...boutons) }
let prevenu = etudiant; // l'étudiant est prévenu une fois par séance quand son encadreur a modifié le document
async function previent() { if (prevenu) return; prevenu = true; const r = db.doc('notif/' + U);
  try { await db.runTransaction(async t => { const L = (await t.get(r)).data()?.items || [], x = L[L.length - 1]; if (x?.doc === D && Date.now() - x.at < 3600000) return; t.set(r, { items: [...L.slice(-49), { id: SES, at: Date.now(), doc: D, kind: 'Document', titre: M.titre || '', statut: 'Modifié', message: nom + ' travaille sur votre document. Ouvrez-le dans Mes documents de travail.' }] }) }); window.rjcMail?.(U) } catch (e) { console.warn('Notification', e) } }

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
    user: { id: moi, name: nom, email: moi + '@rjc', color: couleur }, uiDisplayFallbackFont: 'Outfit, Arial, sans-serif',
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
async function ouvre() { const plein = await lu;
  if (plein || !await reserve()) { while (!vus.size) await dodo(300); envoi = true; await monte(null) } // dès le montage : une écriture oubliée bloquerait toutes les suivantes
  else { $('attTxt').textContent = 'Préparation du fichier Word, une seule fois.'; const f = M.src?.startsWith('fb:') ? await assets.blob(M.src.slice(3)) : await (await fetch('data/vierge.docx')).blob();
    await monte(typeFichier(f)); await dodo(1200); // l'éditeur finit d'écrire les images et les styles
    const tout = Y.encodeStateAsUpdate(ydoc); envoi = true;
    const tiens = async (t, plus) => { const d = (await t.get(ref)).data(); if (d.semis?.s !== SES || d.v !== V) throw { code: 'pris' }; t.update(ref, plus) };
    try { await ecrit(tout, { avantDernier: (k, n) => { $('attTxt').textContent = `Envoi du document : ${Math.round(k / n * 100)} %`; return db.runTransaction(t => tiens(t, { semis: { v: V, s: SES, k } })) }, dernier: (r, d) => db.runTransaction(async t => { await tiens(t, { pret: V, semis: FV.delete() }); t.set(r, d) }) }) }
    catch (e) { if (e?.code === 'pris') { location.reload(); return } throw e } dernierOk = Date.now() }
  envoi = true; const reste = await secours.lit(); if (reste.length) { const av = Y.encodeStateVector(ydoc); for (const r of reste) Y.applyUpdate(ydoc, r); if (Y.encodeStateAsUpdate(ydoc, av).length > 4) avis('Des modifications non envoyées la dernière fois ont été retrouvées et ajoutées.'); await secours.purge() }
  $('attente').hidden = true; ouvert = true; etat(dernierOk ? 'Enregistré ' + quand(dernierOk) : 'Enregistrement automatique'); for (const b of ['bCom', 'bOrt', 'bAcc', 'bTel', 'bRem', 'bVer', 'titre']) $(b).disabled = false; battement(); suisPage(); chargeGrammaire(); range(60); if (h.get('va')) vaVers(h.get('va')) }

/* ---- où est chacun ---- */
function pageVue() { const z = $('zone').getBoundingClientRect(), m = z.top + z.height / 2; let p = 0, d = 1e9; for (const e of document.querySelectorAll('.superdoc-page[data-page-index]')) { const b = e.getBoundingClientRect(), x = m < b.top ? b.top - m : m > b.bottom ? m - b.bottom : 0; if (x < d) { d = x; p = +e.dataset.pageIndex + 1 } } return p }
function suisPage() { let t = null; const f = () => { t = null; const p = pageVue(); if (p && aw.getLocalState()?.page !== p) aw.setLocalStateField('page', p) }; $('zone').addEventListener('scroll', () => { t ??= setTimeout(f, 700) }, { passive: true }); setTimeout(f, 800) }
// lien venu de l'Espace mentor ou étudiant : #…&va=<compte> amène tout de suite là où se trouve cette personne
async function vaVers(k) { for (let i = 0; i < 40; i++) { const c = ici(gens[k]) && Object.values(curseurs).find(y => y.uid === k && aw.states.has(y.c)); if (c && (aw.states.get(c.c).cursor || aw.states.get(c.c).page || i > 8)) { va(c.c); return } await dodo(500) } }
async function va(c) { const s = aw.states.get(c), trouve = () => document.querySelector(`[data-client-id="${c}"]`); if (!s) return;
  if (!trouve() && s.page) { pe?.scrollToPage(s.page); for (let i = 0; i < 15 && !trouve(); i++) await dodo(100) } // une page lointaine n'est dessinée qu'à l'approche
  const e = trouve(); if (!e) return; e.scrollIntoView({ block: 'center', behavior: 'smooth' }); e.classList.add('vise'); setTimeout(() => trouve()?.classList.remove('vise'), 2500) }

/* ---- orthographe : bulle de correction et accents ---- */
const vue = () => (pe?.getActiveEditor?.() || pe?.editor || sd?.activeEditor)?.view, fautes = () => pe?.proofingManager?.getPaintSlices().map(s => s.issue) || [];
const fermeBulle = () => { $('bulle').hidden = true };
function corrige(f, mot) { const v = pe.editor.view, { state } = v; let marques = null; state.doc.nodesBetween(f.pmFrom, f.pmTo, n => { if (n.isText) marques = marques ? marques.filter(m => n.marks.some(x => x.eq(m))) : [...n.marks] });
  v.dispatch(state.tr.replaceWith(f.pmFrom, f.pmTo, state.schema.text(mot, marques || []))); fermeBulle(); v.focus() }
async function bulle(f, r) { const b = $('bulle'), av = el('p', '', f.message || 'Mot inconnu : « ' + f.word + ' »'), liste = el('div'), bas = el('div', 'r'), ig = el('button', 'b', 'Ignorer'), su = el('button', 'b', 'Faute suivante');
  const montreListe = L => liste.replaceChildren(...L.length ? L.map(m => { const x = el('button', 's', m); x.onclick = () => corrige(f, m); return x }) : [el('p', '', 'Aucune suggestion.')]);
  ig.title = 'Ne plus souligner ce mot'; ig.onclick = () => { pe.proofingManager.ignoreWord(f.word); motsGardes.push(f.word.normalize('NFC').toLowerCase()); try { localStorage.setItem(CLE_MOTS, JSON.stringify([...new Set(motsGardes)].slice(-2000))) } catch {} fermeBulle() };
  su.onclick = () => suivante(f.pmFrom); bas.append(ig, su); b.replaceChildren(av, liste, bas); const place = () => { b.hidden = false; const l = b.offsetWidth, h = b.offsetHeight; b.style.left = Math.max(8, Math.min(r.left, innerWidth - l - 8)) + 'px'; b.style.top = (r.bottom + h + 14 < innerHeight ? r.bottom + 6 : Math.max(8, r.top - h - 6)) + 'px' };
  montre2(f.replacements || []); function montre2(L) { montreListe(L); place() }
  if (!f.replacements?.length) { liste.replaceChildren(el('p', '', 'Recherche…')); const L = await correcteur.suggere(f.word).catch(() => []); if (liste.isConnected && !b.hidden) montre2(L) } }
const elementDe = f => [...document.querySelectorAll('.superdoc-page .sd-proofing-spelling')].find(e => +e.dataset.pmStart < f.pmTo && +e.dataset.pmEnd > f.pmFrom);
async function suivante(depuis) { fermeBulle(); const L = fautes(); if (!L.length) { avis('Aucune faute trouvée. Relisez quand même : le correcteur ne voit pas tout.'); setTimeout(() => { if ($('avis').textContent.startsWith('Aucune faute')) avis('') }, 5000); return }
  const f = L.find(x => x.pmFrom > depuis) || L[0]; await pe.scrollToPositionAsync(f.pmFrom, { block: 'center' }).catch?.(() => {}); let e; for (let i = 0; i < 20 && !(e = elementDe(f)); i++) await dodo(100); if (e) { await dodo(150); bulle(f, (elementDe(f) || e).getBoundingClientRect()) } }
$('bOrt').onclick = () => suivante(vue()?.state.selection.from ?? 0);
$('zone').addEventListener('click', e => { const c = document.elementsFromPoint(e.clientX, e.clientY).find(x => x.classList.contains('sd-proofing-spelling')); if (!c || !vue()?.state.selection.empty) return fermeBulle(); if (!pe) return; const a = +c.dataset.pmStart, f = fautes().find(x => x.pmFrom < +c.dataset.pmEnd && x.pmTo > a); if (f) bulle(f, c.getBoundingClientRect()) });
$('zone').addEventListener('scroll', fermeBulle, { passive: true }); addEventListener('keydown', e => { if (e.key === 'Escape' && !$('bulle').hidden) { fermeBulle(); vue()?.focus() } else if (e.key === 'F7') { e.preventDefault(); $('bOrt').click() } else if (!$('bulle').contains(e.target)) fermeBulle() }, true);
for (const c of 'éèêëàâçùûîïôœæÉÈÊÀÂÇÎÔŒ«»’–…°€') { const b = el('button', '', c); b.type = 'button'; b.title = 'Insérer ' + c; b.onmousedown = e => e.preventDefault(); b.onclick = () => { const v = vue(); if (!v) return; v.dispatch(v.state.tr.insertText(c)); v.focus() }; $('accents').append(b) }
$('bAcc').onclick = () => { const o = $('accents').hidden = !$('accents').hidden; $('bAcc').setAttribute('aria-expanded', !o); vue()?.focus() };

/* ---- bouton Commenter : sur le texte choisi, sinon sur le mot où se trouve le curseur ---- */
$('bCom').onmousedown = e => e.preventDefault(); // garde la sélection
$('bCom').onclick = async () => { const v = vue(); if (!v) return; let { from, to, $from } = v.state.selection;
  fermeBulle(); if (from === to) { const P = $from.parent, o = $from.parentOffset; // le mot sous le curseur
    if (P.childCount && P.firstChild.isText) { from -= P.textBetween(0, o, '', '\ufffc').match(/[\p{L}\p{N}’'-]*$/u)[0].length; to += P.textBetween(o, P.content.size, '', '\ufffc').match(/^[\p{L}\p{N}’'-]*/u)[0].length }
    if (from === to) { avis('Choisissez d\'abord le texte à commenter : glissez la souris dessus, puis cliquez sur Commenter.'); setTimeout(() => { if ($('avis').textContent.startsWith('Choisissez d')) avis('') }, 7000); return }
    v.focus(); (pe.getActiveEditor?.() || pe.editor).commands.setTextSelection({ from, to }) }
  await dodo(250); // l'éditeur referme tout commentaire vide au clic : on attend la fin de ce clic
  try { sd.commentsStore.showAddComment(sd) } catch (e) { console.warn('Commentaire', e); avis('Le commentaire ne s\'ouvre pas ici. Cliquez dans le texte de la page, puis réessayez.') } };

/* ---- titre, télécharger, remplacer, versions ---- */
$('titre').onchange = () => { const t = $('titre').value.trim() || 'Sans titre'; ref.update({ titre: t }).catch(() => etat('Titre non enregistré.', true)) };
$('titre').onkeydown = e => { if (e.key === 'Enter') e.target.blur() };
const propre = t => (t || 'Document').replace(/[\\/:*?"<>|]+/g, ' ').trim().slice(0, 100), exporte = async () => (format(), typeFichier(new File([await sd.export({ triggerDownload: false, commentsType: 'external' })], propre(M.titre) + '.docx')));
const occupe = async (b, t, f) => { const x = b.textContent; b.disabled = true; b.textContent = t; try { await f() } catch (e) { console.warn(e); avis(e?.message && /[éè ]/.test(e.message) && !e.stack ? e.message : 'L\'opération a échoué, réessayez.') } b.disabled = false; b.textContent = x };
$('bTel').onclick = e => occupe(e.target, 'Préparation…', async () => { const f = await exporte(); await downloads.save({ filename: f.name, data: f }) });
const MAXV = 10;
async function gardeVersion(motif) { const f = await exporte(), up = await assets.upload(f, etudiant ? {} : { for: U }); return { id: up.id, src: up.url, at: Date.now(), nom, motif } }
const avec = (L, x) => [...(L || []), x].slice(-MAXV);
const jette = L => { for (const x of (L || []).slice(0, Math.max(0, L.length + 1 - MAXV))) if (x.src !== M.src) assets.delete(x.id).catch(() => {}) }; // seul le propriétaire du fichier peut l'effacer
async function remplace(src, motif) { await envoie(); const x = await gardeVersion(motif), vieux = M.versions; ferme = true; const v = Date.now().toString(36);
  await db.runTransaction(async t => { const d = (await t.get(ref)).data(); t.update(ref, { v, src, pret: '', semis: FV.delete(), par: nom, versions: avec(d.versions, x), maj: { at: FV.serverTimestamp(), nom, role: ROLE } }) }).catch(e => { ferme = false; throw e });
  jette(vieux); secours.vide(); try { for (;;) { const s = await UP.where('v', '==', V).limit(300).get(); if (s.empty) break; const b = db.batch(); s.docs.forEach(d => b.delete(d.ref)); await b.commit() } } catch {} attente = []; enVol = []; location.reload() }
const confirme = (texte, oui, f) => { const a = el('button', 'b plein', oui), n = el('button', 'b', 'Annuler'); n.onclick = () => avis(''); a.onclick = () => { n.disabled = true; occupe(a, 'En cours…', async () => { await f() }) }; avis(texte, a, n); a.focus() };
const presents = () => { const L = autres().map(x => x[1].nom); return L.length ? ' ' + L.join(' et ') + ' travaille dessus en ce moment.' : '' };
$('bRem').onclick = () => $('fRem').click();
$('fRem').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; if (!/\.docx$/i.test(f.name)) { avis('Choisissez un fichier Word (.docx).'); return } if (f.size > 10 * 1024 * 1024) { avis('Fichier trop lourd : 10 Mo au maximum.'); return }
  confirme(`Remplacer le texte par « ${f.name} » ?${presents()} Le texte actuel reste dans Versions.`, 'Remplacer', async () => { const up = await assets.upload(f, etudiant ? {} : { for: U }); await remplace(up.url, 'Avant le remplacement par ' + f.name) }) };
function versions() { const p = $('pVer'), t = el('div', 'tete'), x = el('button', 'b', 'Fermer'), g = el('button', 'b plein', 'Garder une version maintenant'); x.onclick = () => { p.hidden = true; $('bVer').setAttribute('aria-expanded', false); $('bVer').focus() }; t.append(el('h2', '', 'Versions'), x);
  g.onclick = () => occupe(g, 'En cours…', async () => { const v = await gardeVersion('Gardée à la main'), vieux = M.versions; await db.runTransaction(async k => { const d = (await k.get(ref)).data(); k.update(ref, { versions: avec(d.versions, v) }) }); jette(vieux) });
  p.replaceChildren(t, el('p', '', 'Tout s\'enregistre tout seul. Une version est une copie Word de côté, pour y revenir plus tard. Les 10 dernières sont gardées.'), g, ...(M.versions || []).slice().reverse().map(v => { const d = el('div', 'v'), r = el('div', 'r'), a = el('button', 'b', 'Télécharger'), b = el('button', 'b', 'Revenir à cette version');
    a.onclick = () => occupe(a, 'Préparation…', async () => downloads.save({ filename: propre(M.titre) + ' (' + new Date(v.at).toISOString().slice(0, 10) + ').docx', data: await assets.blob(v.id) }));
    b.onclick = () => confirme(`Revenir à la version enregistrée ${quand(v.at)} ?${presents()} Le texte actuel reste dans Versions.`, 'Revenir', () => remplace(v.src, 'Avant le retour à une version'));
    r.append(a, b); d.append(el('b', '', 'Version ' + quand(v.at)), el('div', '', v.nom + ' · ' + v.motif), r); return d })) }
$('bVer').onclick = () => { $('pVer').hidden = !$('pVer').hidden; $('bVer').setAttribute('aria-expanded', !$('pVer').hidden); if (!$('pVer').hidden) versions() };

/* ---- l'éditeur parle anglais hors de sa barre d'outils : commentaires et menus ---- */
const FR = { Ignore: 'Ignorer ce mot', 'Add a comment': 'Ajouter un commentaire', 'Add a comment...': 'Ajouter un commentaire', 'Add comment': 'Commenter', Comment: 'Commenter', Reply: 'Répondre', 'Reply or add others with @': 'Répondre', Cancel: 'Annuler', Edit: 'Modifier', Update: 'Mettre à jour', Delete: 'Supprimer', Resolve: 'Résoudre', Resolved: 'Résolu', Accepted: 'Accepté', Rejected: 'Refusé', 'Added ': 'Ajout : ', 'Added': 'Ajout :', 'Deleted ': 'Suppression : ', 'Deleted': 'Suppression :', 'Replaced ': 'Remplacement : ', 'Format: ': 'Mise en forme : ', with: 'par', 'Added hyperlink': 'Lien ajouté :', 'Changed hyperlink to': 'Lien changé :', 'Added table': 'Tableau ajouté', 'Deleted table': 'Tableau supprimé', 'Added new line': 'Nouvelle ligne', Copy: 'Copier', Paste: 'Coller', Cut: 'Couper', 'Insert text': 'Insérer du texte', 'Insert link': 'Insérer un lien', 'Insert Link': 'Insérer un lien', 'Insert table': 'Insérer un tableau', 'Insert Table': 'Insérer un tableau', 'Edit table': 'Modifier le tableau', 'Edit Table': 'Modifier le tableau', 'Edit Header': 'Modifier l\'en-tête', 'Edit Footer': 'Modifier le pied de page', 'Accept change': 'Accepter', 'Reject change': 'Refuser', 'Accept Tracked Changes': 'Accepter les modifications', 'Reject Tracked Changes': 'Refuser les modifications', 'Remove highlight': 'Enlever le surlignage', None: 'Aucune', Apply: 'Appliquer', Remove: 'Enlever', 'Open link': 'Ouvrir le lien', Find: 'Rechercher', Replace: 'Remplacer', All: 'Tout', 'No results': 'Aucun résultat' };
const MOIS = { Jan: 'janv.', Feb: 'févr.', Mar: 'mars', Apr: 'avr.', May: 'mai', Jun: 'juin', Jul: 'juil.', Aug: 'août', Sep: 'sept.', Oct: 'oct.', Nov: 'nov.', Dec: 'déc.' };
const traduit = n => { if (n.nodeType === 3) { const d = n.data.match(/^(\d{1,2}):(\d\d)([AP])M ([A-Z][a-z]{2}) (\d{1,2})$/); if (d) { n.data = `${+d[5]} ${MOIS[d[4]]}, ${String(+d[1] % 12 + (d[3] === 'P' ? 12 : 0)).padStart(2, '0')}:${d[2]}`; return } const t = n.data.trim(), f = Object.hasOwn(FR, t) && FR[t] || Object.hasOwn(FR, n.data) && FR[n.data]; if (f && !n.parentElement?.closest('.superdoc-page,[contenteditable=true],.ProseMirror')) n.data = n.data.replace(t, f.trim()); return } if (n.nodeType !== 1 || n.closest('.superdoc-page')) return;
  for (const a of ['placeholder', 'data-placeholder', 'title', 'aria-label']) { const v = n.getAttribute(a); if (v && Object.hasOwn(FR, v)) n.setAttribute(a, FR[v]) } n.childNodes.forEach(traduit) };
new MutationObserver(L => { for (const m of L) if (m.type === 'characterData') traduit(m.target); else m.addedNodes.forEach(traduit) }).observe(document.body, { childList: true, subtree: true, characterData: true });

window.rjAtelier = { get sd() { return sd }, get pe() { return pe }, ydoc, aw, get M() { return M }, vivants, autres, range };
try { await ouvre() } catch (e) { console.error('Ouverture', e); ferme = true; stop(e?.code === 'not_found' ? 'Le fichier Word de départ n\'existe plus.' : e?.message === 'delai' ? 'L\'ouverture prend trop de temps. Rechargez la page.' : 'Ce fichier Word ne peut pas s\'ouvrir. Vérifiez qu\'il s\'ouvre bien dans Word, puis importez-le à nouveau.', 'Retour au site') }
})().catch(e => console.warn('Atelier', e));

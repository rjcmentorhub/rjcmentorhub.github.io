/* RJC MentorHub : connexion, base de données et fichiers (Firebase).
   Fournit à index.html les services qu'il demande par window.claude.use(nom). */
(() => {
const CONFIG = { apiKey: 'AIzaSyA03wzJdBXvthkFLoAsngy7HXFhjoQvmC0', authDomain: 'rjc-mentorhub.firebaseapp.com', projectId: 'rjc-mentorhub', messagingSenderId: '326701767736', appId: '1:326701767736:web:157a18fc8c646c83e09acd' }; // configuration Web du projet Firebase (publique ; la protection vient de firestore.rules)
const PART = 700 * 1024, MAX = 10 * 1024 * 1024;
// Seuls ces types sont acceptés et rouverts : un fichier HTML ou SVG s'exécuterait avec la session de l'admin.
const TYPES = { pdf: 'application/pdf', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', gif: 'image/gif', txt: 'text/plain',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation' };
const typeOf = n => TYPES[String(n).split('.').pop().toLowerCase()];

const cfg = window.RJC_CONFIG || CONFIG;
if (!window.firebase || !cfg) return;
firebase.initializeApp(cfg);
const auth = firebase.auth(), db = firebase.firestore();
auth.languageCode = 'fr';
db.settings({ ignoreUndefinedProperties: true, merge: true });
const first = new Promise(r => { const off = auth.onAuthStateChanged(u => { off(); r(u) }) });
// Un compte créé après la mise en ligne de la confirmation n'ouvre l'espace membre qu'une fois l'adresse e-mail confirmée.
// Les règles Firebase (firestore.rules) exigent aussi l'adresse confirmée ; les anciens comptes passent s'ils ont déjà leur fiche membre.
const VERIF_DEPUIS = 1797667456013;
const needsVerif = u => !!u && !u.emailVerified && Date.parse(u.metadata.creationTime) > VERIF_DEPUIS;
const me = first.then(async u => {
  if (needsVerif(u)) await u.reload().catch(() => {});
  if (!u) return null;
  if (needsVerif(auth.currentUser)) { window.rjcAttente = u.email || ''; return null } // compte créé, adresse pas encore confirmée
  // la session garde l'ancien état jusqu'à une heure : la renouveler pour que les règles Firebase voient l'adresse confirmée
  if (auth.currentUser.emailVerified) try { if (!(await u.getIdTokenResult()).claims.email_verified) await u.getIdToken(true) } catch {}
  return u;
});
// Firebase partage la connexion entre les onglets : si un autre compte se connecte ailleurs, cette page garde l'ancien affichage mais n'a plus ses droits.
first.then(u => { if (u) auth.onAuthStateChanged(n => setTimeout(() => {
  const c = auth.currentUser; window.rjcAutre = c?.uid === u.uid ? null : { mail: c?.email || '', avant: u.email || '' };
  window.dispatchEvent(new Event('rjcCompte'));
}, 1200)) });
// sans le lien de retour si le domaine n'est pas autorisé dans Firebase Auth
const sendVerif = u => u.sendEmailVerification({ url: location.origin + location.pathname }).catch(() => u.sendEmailVerification());

const user = {
  id: async () => (await me)?.uid ?? null,
  canEdit: async () => { const u = await me; return !!u && (await db.doc('roles/' + u.uid).get()).data()?.admin === true }, // un stagiaire n'est jamais admin : son espace est dans stagiaire.js
};

// shortcut: fichiers gardés en morceaux dans Firestore (1 Go gratuit en tout), passer à Cloud Storage quand l'espace manque
const assets = {
  async upload(file, o = {}) { // o.for : uid de l'étudiant qui peut lire ce fichier ; o.pub : fichier d'une publication, lisible par tous. Sinon privé.
    const type = typeOf(file.name);
    if (!type) throw { code: 'unsupported_type', message: 'Type de fichier refusé : envoyez un PDF, un Word (.docx), un PowerPoint (.pptx), une image ou un .txt.' };
    if (file.size > MAX) throw { code: 'unsupported_type', message: 'Fichier trop lourd : 10 Mo au maximum.' };
    const u = auth.currentUser, ref = db.collection('files').doc(), n = Math.ceil(file.size / PART);
    await ref.set({ owner: u.uid, pub: !!o.pub && !o.for && await user.canEdit(), name: file.name, size: file.size, n, at: Date.now(), ...(o.for ? { for: String(o.for) } : {}), ...(o.dep ? { dep: 1 } : {}) }); // dep : fichier d'un dépôt, que l'étudiant ne peut plus effacer
    try {
      for (let i = 0; i < n; i++) {
        const b = new Uint8Array(await file.slice(i * PART, (i + 1) * PART).arrayBuffer());
        await ref.collection('p').doc(String(i)).set({ b: firebase.firestore.Blob.fromUint8Array(b) });
      }
    } catch (e) { assets.delete(ref.id).catch(() => {}); throw e }
    return { id: ref.id, url: 'fb:' + ref.id, contentType: type };
  },
  async blob(id) {
    const ref = db.collection('files').doc(id), m = (await ref.get()).data();
    if (!m) throw { code: 'not_found' };
    const parts = await Promise.all(Array.from({ length: m.n }, (_, i) => ref.collection('p').doc(String(i)).get()));
    if (parts.some(p => !p.exists)) throw { code: 'incomplete' };
    return new File(parts.map(p => p.data().b.toUint8Array()), m.name, { type: typeOf(m.name) || 'application/octet-stream' });
  },
  async delete(id) {
    const ref = db.collection('files').doc(id), n = (await ref.get()).data()?.n || 0;
    for (let i = 0; i < n; i++) await ref.collection('p').doc(String(i)).delete();
    await ref.delete();
  },
};

const downloads = {
  async save({ filename, data }) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(data instanceof Blob ? data : new Blob([data])); a.download = filename; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  },
};

// Assistant IA : Gemini par Firebase AI Logic. App Check et la connexion obligatoire protègent le quota gratuit.
// Le second modèle répond quand le premier est surchargé ou trop lent (quota gratuit de Google).
const AI_MODELS = ['gemini-4-hydrogen', 'gemini-3.5-flash-lite'], RECAPTCHA = '6LdOckguAAAAAGKQKs7b2jtqpmFz5GL_HQL2Wgr6';
let aiReady;
async function loadAI() {
  const u = m => import(`https://www.gstatic.com/firebasejs/${firebase.SDK_VERSION}/firebase-${m}.js`);
  const [app, au, ac, ai] = await Promise.all(['app', 'auth', 'app-check', 'ai'].map(u));
  const a = app.initializeApp(cfg); // même nom d'app que la version compat : la session est partagée
  ac.initializeAppCheck(a, { provider: new ac.ReCaptchaEnterpriseProvider(RECAPTCHA), isTokenAutoRefreshEnabled: true });
  await au.getAuth(a).authStateReady();
  const g = ai.getAI(a, { backend: new ai.GoogleAIBackend() });
  return (model, json, md) => ai.getGenerativeModel(g, { model, generationConfig: json ? { responseMimeType: 'application/json' } : undefined, systemInstruction: md ? undefined : 'Écris en texte simple, sans Markdown : pas de **, ni #, ni tableau. Pour une liste, commence la ligne par un tiret.' });
}
async function sample(msgs, { onText, json, md, wait: w } = {}) {
  let text = '';
  const contents = msgs.map(m => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [...(m.file ? [{ inlineData: m.file }] : []), { text: m.content }] }));
  const wait = w || (msgs.some(m => m.file || m.content.length > 20000) ? 45000 : 12000);
  for (const [i, name] of AI_MODELS.entries()) {
    const stop = new AbortController(); let timer; // limite l'attente du premier mot, pas la durée de la réponse
    text = '';
    try {
      const model = await (aiReady ??= loadAI().catch(e => { aiReady = null; throw e }));
      const { stream } = await model(name, json, md).generateContentStream({ contents }, { signal: (timer = setTimeout(() => stop.abort(), i ? Math.max(60000, wait) : wait), stop.signal) });
      for await (const c of stream) { clearTimeout(timer); text += c.text(); onText?.({ text }) }
      if (text) break;
    } catch (e) {
      console.warn('Assistant IA', name, e);
      if (i === AI_MODELS.length - 1) throw { code: /\b429\b|quota/i.test(e?.message) ? 'rate_limited' : 'failed', text };
    } finally { clearTimeout(timer) }
  }
  if (!text) throw { code: 'failed', text };
  return { text };
}

// alerte e-mail à l'équipe (script Google « Alertes e-mail RJC MentorHub », destinataire fixe, 40 par heure au plus)
const ALERTE = 'https://script.google.com/macros/s/AKfycbzM5_TTC606NObjwMT9TFMYMk3U-A6AAHNhkaYwvVkQ0_1sUF59y3UDKYaFYWQWJEXTHw/exec';
window.rjcNotify = o => fetch(ALERTE, { method: 'POST', mode: 'no-cors', keepalive: true, headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(o) }).catch(() => {});
// e-mails aux personnes (script Google « Courriels RJC MentorHub ») : il relit tout dans la base avec la session de l'appelant et garde les adresses, jamais renvoyées au site
const COURRIELS = 'https://script.google.com/macros/s/AKfycbxusmXHPmKMVHCd8Ytl6EEbd1sNHvnVOiq5PQc4XMy5ffrl33lqDr1UMfsXlRne8tEe/exec';
const courriel = async o => { // réponse du script, ou null s'il ne répond pas
  try { const r = await fetch(COURRIELS, { method: 'POST', keepalive: !o.fichier, /* 64 Ko au plus avec keepalive */ headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ ...o, idToken: await auth.currentUser.getIdToken() }) }); return await r.json() } catch { return null }
};
// copie par e-mail d'un message de la messagerie ({ fil, id, fichier? }) : le script relit le message dans la base, trouve l'adresse et vérifie que l'appelant l'a écrit
window.rjcBoite = o => courriel({ action: 'boite', ...o });
// dernière notification de la personne ; true : parti ; false : refusé ; null : envoi d'e-mails indisponible
window.rjcMail = async uid => { const r = uid === auth.currentUser?.uid ? { ok: false } : await courriel({ action: 'notif', uid }); return !r || r.raison === 'erreur' ? null : r.ok === true };
// e-mail au mentor : à chaque dépôt (appelé par l'étudiant), puis quand les commentaires sont préparés (appelé par le mentor) ; si rien ne part, l'équipe est prévenue
window.rjcPret = async (u, dep) => (await courriel({ action: 'pret', u, dep }))?.ok === true;
// e-mail au mentor quand son étudiant lui écrit (rien de plus), commente ou répond ({ dep } ou { doc }) : appelé par l'étudiant, un e-mail toutes les 10 minutes au plus, tenu par le script
window.rjcEcrit = ou => courriel({ action: 'ecrit', ...ou });
// enregistre dans le script l'adresse de « Mon e-mail personnel » ; m : aussi pour ma fiche de mentor
window.rjcAdresse = async m => (await courriel({ action: 'adresse', m: m || '' }))?.ok === true;
// invitation d'un stagiaire : { ok, raison }, ou null si le script ne répond pas
window.rjcInvite = mail => courriel({ action: 'invite', mail });
// adresses déjà dans la base, pour l'alerte « Nouveau compte créé » (administrateur seulement, vérifié par le script)
window.rjcBase = async mails => (await courriel({ action: 'base', mails }))?.ok === true;
// documents de travail dans Google Docs (script « Documents Google RJC MentorHub ») : le script revérifie le droit de la personne dans la base avant chaque action
const GDOCS = 'https://script.google.com/macros/s/AKfycbx2V9L3y7YSISSU4kiVzHNWR78I7U-HT5NijBxNlUq95hy3l5GcQS10JLK5o7Ad-0_E/exec';
window.rjcGoogle = GDOCS ? async (action, u, d, plus) => { const r = await fetch(GDOCS, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ action, u, d, idToken: await auth.currentUser.getIdToken(), ...plus }) }); return r.json() } : null;
// La base est gratuite jusqu'à 50 000 lectures par jour ; au-delà elle refuse tout jusqu'à minuit, heure de Californie.
// À appeler seulement quand quelque chose a échoué : la phrase à montrer si c'est la cause, sinon ''.
window.rjcLimite = async () => {
  try { if ((await fetch('https://firestore.googleapis.com/v1/projects/rjc-mentorhub/databases/(default)/documents/siteCfg/access', { cache: 'no-store' })).status !== 429) return '' } catch { return '' }
  const n = Date.now(), [h, m] = new Date(n).toLocaleTimeString('en-GB', { timeZone: 'America/Los_Angeles', hour: '2-digit', minute: '2-digit' }).split(':').map(Number), fin = new Date(n + ((24 - h % 24) * 60 - m) * 6e4);
  return 'Le site a atteint sa limite de lectures du jour. Il reprend tout seul ' + (fin.toDateString() === new Date(n).toDateString() ? 'aujourd\'hui' : 'demain') + ' vers ' + fin.toLocaleTimeString('fr', { hour: '2-digit', minute: '2-digit' }) + '. Rien n\'est perdu.' };
const services = { user, db, assets, downloads };
window.claude = { use: async k => k === 'sample' ? (await me && RECAPTCHA ? sample : null) : services[k] ?? null };

/* ---- connexion ---- */
if (!document.getElementById('authBtn')) return; // atelier.html : seulement les services, pas la fenêtre de connexion
const dlg = document.createElement('dialog');
dlg.className = 'login'; dlg.setAttribute('aria-labelledby', 'lgT');
dlg.innerHTML = `<form class="fcard"><h2 id="lgT" style="margin:0"></h2>
<div><label for="lgE">Adresse e-mail</label><input id="lgE" type="email" required autocomplete="username"></div>
<div><label for="lgP">Mot de passe</label><input id="lgP" type="password" required minlength="8">
<label for="lgV" style="display:flex;align-items:center;gap:8px;margin-top:8px;font-weight:400;cursor:pointer"><input id="lgV" type="checkbox" style="width:18px;height:18px;margin:0;flex:none"> Afficher le mot de passe</label></div>
<fieldset id="lgWho" style="border:0;padding:0;margin:0"><legend class="q req" style="padding:0">Vous êtes</legend><div class="opts" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr))">${document.getElementById('r_prof').innerHTML.replace(/r_profil/g, 'lgProf').replace(' checked', ' required').replace('nel(le)', 'nel')}</div></fieldset>
<fieldset id="lgInfo" class="lg-i"><label id="lgDejaL" class="lg-d"><input id="lgDeja" type="checkbox"> J'ai déjà rempli le formulaire d'accompagnement RJC MentorHub avec cette adresse e-mail</label>
<fieldset id="lgF1" class="lg-i"><div class="lg-2"><div><label class="req" for="lgPre">Prénom</label><input id="lgPre" required autocomplete="given-name"></div><div><label class="req" for="lgNom">Nom</label><input id="lgNom" required autocomplete="family-name"></div></div>
<fieldset id="lgFT" class="lg-i"><div><label class="req" for="lgTel">Téléphone / WhatsApp</label><div class="tel"><select id="lgCc" class="cc" aria-label="Pays et indicatif"></select><input id="lgTel" type="tel" required autocomplete="tel-national" placeholder="3X XX XX XX"></div></div></fieldset>
<fieldset id="lgFS" class="lg-i"><div class="lg-2"><div><label for="lgFil">Filière</label><input id="lgFil"></div><div><label for="lgNiv">Niveau</label><select id="lgNiv"><option value="">Choisissez</option><option>Licence</option><option>Master</option><option>Doctorat</option></select></div></div>
<div><label for="lgEtab">Établissement</label><select id="lgEtab" class="etab"></select><input id="lgEtab_o" class="hide" style="margin-top:8px" placeholder="Nom de votre établissement" aria-label="Autre établissement"></div></fieldset>
<fieldset id="lgFO" class="lg-i"><div><label for="lgOrg">Organisation, entreprise ou lieu de stage</label><input id="lgOrg"></div></fieldset>
<fieldset id="lgFP" class="lg-i"><div><label for="lgPro">Profession ou domaine</label><input id="lgPro"></div></fieldset></fieldset></fieldset>
<p class="err" id="lgErr" role="status"></p>
<div class="row" style="gap:8px"><button class="btn" id="lgOk"></button><button class="btn ghost" type="button" id="lgX">Fermer</button></div>
<div class="row" style="gap:8px"><button class="btn ghost sm" type="button" id="lgSw"></button><button class="btn ghost sm" type="button" id="lgF">Mot de passe oublié ?</button></div></form>`;
document.body.append(dlg);
const $ = id => dlg.querySelector('#' + id);
const voir = v => { $('lgV').checked = v; $('lgP').type = v ? 'text' : 'password' };
$('lgV').onchange = e => voir(e.target.checked);
dlg.addEventListener('close', () => voir(false)); // jamais laissé lisible à la réouverture
let creating = false;
// tout est demandé ici, une seule fois, selon le profil ; un étudiant qui a déjà répondu au formulaire Google n'a rien à redonner
const profilDe = () => dlg.querySelector('[name=lgProf]:checked')?.value || '', etu = p => p === 'Étudiant' || p === 'Stagiaire';
function champs() {
  const p = profilDe(), inv = dlg.classList.contains('inv'), voit = (id, v) => { $(id).disabled = !v; $(id).classList.toggle('hide', !v) };
  voit('lgInfo', creating && !!p); $('lgDejaL').classList.toggle('hide', !etu(p) || inv); // inv : stagiaire invité, le nom suffit
  voit('lgF1', !(etu(p) && $('lgDeja').checked)); voit('lgFT', p !== 'Visiteur' && !inv); voit('lgFS', etu(p) && !inv);
  voit('lgFO', !inv && (p === 'Stagiaire' || p === 'Professionnel' || p === 'Administrateur' || p === 'Université')); dlg.querySelector('label[for=lgOrg]').textContent = p === 'Université' ? 'Nom de l\'université' : 'Organisation, entreprise ou lieu de stage'; voit('lgFP', p === 'Professionnel');
}
$('lgWho').onchange = $('lgDeja').onchange = champs;
function infos() { // { profil, deja } ou { profil, nom, fiche }, gardé dans comptes/<uid> jusqu'à la confirmation de l'adresse
  const profil = profilDe(); if ($('lgF1').disabled) return { profil, deja: true };
  const v = id => $(id).matches(':disabled') ? '' : $(id).value.trim(), nom = v('lgPre') + ' ' + v('lgNom'), t = v('lgTel');
  return { profil, nom, fiche: { prenom: v('lgPre'), nomFamille: v('lgNom'), nom, cc: v('lgCc'), telNum: t, tel: !t || t[0] === '+' ? t : v('lgCc') + ' ' + t, filiere: v('lgFil'), etab: v('lgEtab') === '__autre' ? v('lgEtab_o') : v('lgEtab'), niveau: v('lgNiv'), organisation: v('lgOrg'), profession: v('lgPro') } };
}
function reprend() { // demande d'accompagnement commencée sans compte : ce qui y est écrit n'est pas redemandé
  const a = id => document.getElementById(id); if (!a('a_nom')?.value) return;
  for (const [x, y] of [['lgE', 'a_email'], ['lgPre', 'a_prenom'], ['lgNom', 'a_nom'], ['lgCc', 'a_cc'], ['lgTel', 'a_tel'], ['lgFil', 'a_fil']]) if (a(y)?.value && (x === 'lgCc' || !$(x).value)) $(x).value = a(y).value;
  if (a('a_etab')?.value && !$('lgEtab').value) { $('lgEtab').value = a('a_etab').value; $('lgEtab_o').value = a('a_etab_o').value; $('lgEtab_o').classList.toggle('hide', $('lgEtab').value !== '__autre'); $('lgEtab')._sync?.() }
}
function mode(c) {
  creating = c; $('lgErr').textContent = '';
  $('lgT').textContent = $('lgOk').textContent = c ? 'Créer un compte' : 'Se connecter';
  $('lgSw').textContent = c ? 'J\'ai déjà un compte' : 'Créer un compte';
  $('lgWho').disabled = !c; $('lgWho').classList.toggle('hide', !c); $('lgF').classList.toggle('hide', c); $('lgP').autocomplete = c ? 'new-password' : 'current-password'; if (c) reprend(); champs();
}
const ERR = { 'auth/email-already-in-use': 'Un compte existe déjà avec cette adresse : connectez-vous.', 'auth/invalid-email': 'Adresse e-mail invalide.',
  'auth/weak-password': 'Mot de passe trop simple : 8 caractères au minimum.', 'auth/password-does-not-meet-requirements': 'Mot de passe trop simple.',
  'auth/too-many-requests': 'Trop d\'essais. Attendez quelques minutes.', 'auth/network-request-failed': 'Pas de connexion Internet.',
  'auth/invalid-credential': 'E-mail ou mot de passe incorrect.', 'auth/wrong-password': 'E-mail ou mot de passe incorrect.', 'auth/user-not-found': 'E-mail ou mot de passe incorrect.' };
const fail = e => { $('lgErr').textContent = ERR[e?.code] || 'Connexion impossible, réessayez.' };
$('lgSw').onclick = () => { mode(!creating); $('lgWho').classList.toggle('hide', !creating || dlg.classList.contains('inv')) };
$('lgX').onclick = () => dlg.close();
$('lgF').onclick = async () => {
  if (!$('lgE').reportValidity()) return;
  const m = $('lgE').value.trim(), b = $('lgF'); b.disabled = true; $('lgErr').textContent = 'Envoi…';
  // Firebase répond « envoyé » même si aucun compte n'utilise cette adresse : le message doit le dire
  try { await auth.sendPasswordResetEmail(m); $('lgErr').textContent = 'Demande envoyée pour ' + m + '. Si un compte existe avec cette adresse, l\'e-mail arrive de rjcmentorhub@gmail.com : regardez aussi dans les spams. Rien après quelques minutes ? Le compte utilise sans doute une autre adresse.' } catch (e) { fail(e) }
  b.disabled = false;
};
dlg.querySelector('form').onsubmit = async e => {
  e.preventDefault(); const m = $('lgE').value.trim(), p = $('lgP').value; $('lgOk').disabled = true;
  try {
    await (creating ? auth.createUserWithEmailAndPassword(m, p) : auth.signInWithEmailAndPassword(m, p));
    if (creating) await sendVerif(auth.currentUser).catch(() => {});
    if (creating) {
      const f = infos(), u = auth.currentUser;
      const c = x => db.collection('comptes').doc(u.uid).set({ email: u.email.toLowerCase(), created: Date.now(), ...f, ...x }, { merge: true });
      await c().catch(x => { if (f.profil !== 'Université') throw x; return c({ profil: 'Professionnel' }) }).catch(x => console.warn('Compte', x));
      // le script dit à l'équipe si l'adresse est déjà dans la base ; il ne le dit jamais à cette page, l'adresse n'étant pas confirmée
      const x = f.fiche || {}, detail = [x.filiere, x.etab, x.niveau, x.organisation, x.profession].filter(Boolean).join(' · ');
      const r = await Promise.race([courriel({ action: 'nouveau', profil: f.profil, nom: x.nom, tel: x.tel, detail, deja: !!f.deja }), new Promise(f => setTimeout(f, 8000, { ok: true }))]);
      if (!r?.ok) await rjcNotify({ kind: 'Nouveau compte créé (' + f.profil + ')', nom: x.nom || m, email: m, tel: x.tel, detail: detail + '\nLa personne doit encore confirmer son adresse e-mail. Si cette adresse est déjà dans la base, son accès étudiant s\'ouvre ensuite tout seul. Sinon, elle est visiteur.' });
    }
    sessionStorage.setItem('rjcGo', '1');
    if (creating) sessionStorage.setItem('rjcProf', dlg.querySelector('[name=lgProf]:checked').value);
    dispatchEvent(new Event('rjc:login')); // index.html garde les formulaires commencés avant le rechargement
    location.reload();
  } catch (x) { fail(x); $('lgOk').disabled = false }
};
window.rjcReset = async () => {
  try { await auth.sendPasswordResetEmail(auth.currentUser.email); return 'Un e-mail vient de partir à ' + auth.currentUser.email + '. Regardez aussi dans les spams.' } catch (e) { return ERR[e?.code] || 'Envoi impossible, réessayez.' }
};
window.rjcLogin = (c, prof, inv) => { dlg.classList.toggle('inv', !!inv); mode(!!c); $('lgWho').classList.toggle('hide', !c || !!inv); for (const r of dlg.querySelectorAll('[name=lgProf]')) r.checked = r.value === prof; champs(); dlg.showModal() };
document.addEventListener('click', e => { const b = e.target.closest('[data-login]'); if (b) { e.preventDefault(); rjcLogin(b.dataset.login === 'new') } });

first.then(u => {
  const b = document.getElementById('authBtn');
  if (!u) return; // déconnecté : l'onglet « Connexion » du menu fait connexion et inscription, pas de bouton en double
  b.classList.remove('hide');
  b.textContent = 'Déconnexion'; b.removeAttribute('data-login');
  b.onclick = async () => { if (await me) for (const k of ['fApply', 'fReg']) localStorage.removeItem('rjcDraft:' + k); await auth.signOut(); location.hash = '#home'; location.reload() };
  me.then(ok => {
    if (ok) return;
    const n = document.createElement('div'); n.className = 'note'; n.setAttribute('role', 'status');
    n.style.cssText = 'margin:12px auto;max-width:900px;padding:14px 16px;border-radius:10px;background:#fff4d6;color:#3b2a00';
    const esc = t => t.replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';');
    n.innerHTML = `<b>Confirmez votre adresse e-mail.</b> Un e-mail de confirmation a été envoyé à ${esc(u.email || '')}. Cliquez sur le lien qu'il contient, puis revenez ici. Regardez aussi dans les spams.<div class="row" style="gap:8px;margin-top:10px"><button type="button" class="btn sm" id="vfOk">J'ai confirmé</button><button type="button" class="btn ghost sm" id="vfRe">Renvoyer l'e-mail</button></div><p class="small" id="vfMsg" style="margin:8px 0 0"></p>`;
    document.querySelector('main')?.prepend(n) || document.body.prepend(n);
    n.querySelector('#vfOk').onclick = async () => { await u.reload().catch(() => {}); if (auth.currentUser?.emailVerified) location.reload(); else n.querySelector('#vfMsg').textContent = 'L\'adresse n\'est pas encore confirmée. Ouvrez le lien reçu par e-mail.' };
    n.querySelector('#vfRe').onclick = async e => { e.target.disabled = true; try { await sendVerif(u); n.querySelector('#vfMsg').textContent = 'E-mail renvoyé à ' + u.email + '.' } catch (x) { n.querySelector('#vfMsg').textContent = ERR[x?.code] || 'Envoi impossible, réessayez dans quelques minutes.' } e.target.disabled = false };
  });
});
// Étudiant reconnu par son e-mail (eleves/<e-mail>) : donne l'accès étudiant, sinon droits de visiteur
// rjcFiche : ses réponses au formulaire Google (eleves/<e-mail>.fiche), lisibles par elle seule et l'équipe, une fois l'adresse confirmée
const eleve = me.then(u => u?.email && db.collection('eleves').doc(u.email.toLowerCase()).get());
window.rjcFiche = eleve.then(s => s?.data?.()?.fiche || null).catch(() => null);
eleve.then(s => { window.rjcEleve = !!s?.exists; if (s?.exists) { try { applyView() } catch {} dispatchEvent(new HashChangeEvent('hashchange')) } }).catch(() => { window.rjcEleve = false });
// Trace de chaque compte (comptes/<uid>) pour la liste « Comptes créés seulement » de l'administration
me.then(u => { if (!u) return; const p = sessionStorage.getItem('rjcProf'); db.collection('comptes').doc(u.uid).set({ email: (u.email || '').toLowerCase(), ...(u.displayName ? { nom: u.displayName } : {}), created: Date.parse(u.metadata.creationTime) || Date.now(), last: Date.now(), ...(p && p !== 'Université' ? { profil: p } : {}) }, { merge: true }).catch(() => {}) });
})();
// accordéons « + » : en ouvrir un ferme les autres du même groupe (mêmes parents)
document.addEventListener('toggle', e => { const d = e.target; if (d.tagName !== 'DETAILS' || !d.open || !d.parentElement) return; for (const o of d.parentElement.querySelectorAll(':scope > details[open]')) if (o !== d) o.open = false }, true);
// « Partager le site » : partage du téléphone, sinon copie du lien
document.addEventListener('click', async e => { const b = e.target.closest('[data-share]'); if (!b) return; const url = 'https://rjcmentorhub.github.io/', t0 = b.textContent;
  try { if (navigator.share) { await navigator.share({ title: 'RJC MentorHub', text: "Accompagnement des travaux de fin d'études, méthodologie, bibliothèque et laboratoire de recherche.", url }); return } await navigator.clipboard.writeText(url); b.textContent = 'Lien copié ✓' } catch (x) { if (x?.name === 'AbortError') return; b.textContent = url }
  setTimeout(() => b.textContent = t0, 2500) });

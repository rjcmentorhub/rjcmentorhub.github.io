/* Témoignages. Un étudiant écrit, l'Administration valide, la page publique le montre. L'étudiant choisit si son nom s'affiche. L'équipe peut aussi publier un témoignage elle-même.
   temo/<étudiant> { texte, at, nomOk (afficher mon nom), statut (attente | publie | refuse | retire), pub, nomPub (la version en ligne porte son nom), pubAt (date de publication), motif, by } : privé, lu par lui et l'administration. L'étudiant écrit texte, at, nomOk et statut « attente » ; le reste vient de l'administration.
   temoPub/<id au hasard> { texte, at, nom, src, info, photo, lien } : public. src « fb » : commentaire repris de Facebook (visible dans l'administration seulement). info : université, filière. photo : petite image dans le document même (data:), donc effacée avec lui. L'équipe n'écrit nom et photo qu'avec l'accord de la personne. nom est vide si l'étudiant n'a pas choisi de l'afficher ; jamais de compte. Le lien est dans temo/<étudiant>.pub, fermé aux autres. Un document qu'aucun temo ne cite vient de l'équipe.
   temo/eq_<id> { eq, texte, nom, at, src, info, photo } : témoignage de l'équipe masqué, lu par l'administration seulement ; l'afficher le remet dans temoPub/<id>.
   Afficher ou masquer ne supprime rien et ne prévient personne ; publier ou refuser un texte reçu prévient l'étudiant.
   Un texte modifié repasse en attente ; la version déjà publiée reste en ligne jusqu'à la nouvelle décision, ou jusqu'à ce que l'étudiant la retire. S'il ne veut plus de son nom, la version qui le porte quitte le site tout de suite. */
(() => {
const MAX = 800, MIN = 40, DIT = { attente: 'En attente', publie: 'Publié', refuse: 'Refusé', retire: 'Masqué' };
let pubs = null, mien, edite = false, tous = [], enLigne = [], equipe = [], modif = '', suivi = false, lu = '', vue = '', msg = '';
const etudiant = () => { try { return !!uid && !isAdmin && !isMentor() && !window.rjStg?.actif() && ((me.app || []).length > 0 || !!me.mentor || window.rjcEleve === true) } catch { return false } };
document.head.insertAdjacentHTML('beforeend', `<style>
.tm-s{position:relative;overflow:hidden;display:grid;grid-template-columns:minmax(220px,300px) minmax(0,1fr);gap:clamp(24px,4vw,64px);align-items:center;margin:0;padding:clamp(28px,4.5vw,64px);border-radius:28px;background:radial-gradient(circle at 12% 15%,#2a4590 0,transparent 46%),linear-gradient(135deg,#0d1b42,#16275c);color:#fff;box-shadow:0 34px 70px -40px rgba(13,27,66,.9)}
.tm-s::before{content:"";position:absolute;right:-90px;bottom:-130px;width:340px;height:340px;border:46px solid rgba(217,150,43,.16);border-radius:50%}
.tm-s figcaption{position:relative;display:grid;justify-items:center;gap:6px;text-align:center;font-weight:700;font-size:21px;line-height:1.25}.tm-s .tm-av{width:clamp(120px,14vw,176px);height:clamp(120px,14vw,176px);font-size:52px;margin-bottom:12px;box-shadow:0 0 0 5px #0d1b42,0 0 0 9px #D9962B}.tm-s small{display:block;margin-top:4px;font-weight:400;font-size:15px;color:#c9d3ef}
.tm-s blockquote{position:relative;margin:0;font:400 clamp(20px,2.2vw,31px)/1.5 Georgia,'Times New Roman',serif;white-space:pre-line;overflow-wrap:anywhere;text-wrap:pretty}.tm-s.long blockquote{font-size:clamp(17.5px,1.5vw,21px);line-height:1.65}.tm-s>div{position:relative}.tm-q{display:block;width:clamp(44px,5vw,68px);height:auto;margin-bottom:18px;color:#D9962B}
.tm-src{display:inline-flex;align-items:center;gap:8px;margin:0;font-size:14px;color:var(--mute)}.tm-src svg{color:#D9962B;flex:none}.tm-s .tm-src{margin-top:24px;padding:7px 14px 7px 9px;border-radius:99px;background:rgba(255,255,255,.1);color:#dfe6f8}.tm-s .tm-src svg{color:#fff}.tm-src a{display:inline-flex;align-items:center;gap:8px;color:inherit;font-weight:600;text-decoration:underline;text-underline-offset:3px}.tm-s .tm-src:has(a){padding:0;background:#D9962B;color:#0d1b42}.tm-s .tm-src a svg{color:#0d1b42}.tm-s .tm-src a{padding:10px 18px 10px 12px;font-size:15.5px;text-decoration:none}.tm-s .tm-src:has(a):hover{background:#eeb257}
.tm-av{flex:none;display:grid;place-items:center;border-radius:50%;object-fit:cover;background:#22356f;color:#fff;font-weight:700}
.tm-g{display:flex;flex-wrap:wrap;justify-content:center;gap:64px 26px;margin-top:84px}
.tm-c{position:relative;box-sizing:border-box;flex:0 1 calc((100% - 52px)/3);min-width:min(290px,100%);display:flex;flex-direction:column;align-items:center;text-align:center;margin:0;padding:60px 28px 26px;background:var(--card);border:1px solid var(--line);border-top:4px solid #D9962B;border-radius:22px;box-shadow:0 22px 48px -34px rgba(13,27,66,.6)}
.tm-c .tm-av{position:absolute;top:-46px;left:50%;width:84px;height:84px;margin-left:-42px;font-size:26px;box-shadow:0 0 0 5px var(--card),0 8px 20px -6px rgba(13,27,66,.45)}.tm-c .tm-q{width:26px;margin:0 0 12px}
.tm-c blockquote{margin:0;font:400 17.5px/1.6 Georgia,'Times New Roman',serif;white-space:pre-line;overflow-wrap:anywhere;text-wrap:pretty}.tm-c blockquote.cut{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:8;overflow:hidden}.tm-c .btn{margin-top:10px}
.tm-c figcaption{margin-top:auto;padding-top:22px;font-weight:700;font-size:16.5px}.tm-c figcaption::before{content:"";display:block;width:40px;height:3px;margin:0 auto 12px;border-radius:2px;background:#D9962B}.tm-c small{display:block;margin-top:2px;font-weight:400;font-size:14px;color:var(--mute)}.tm-c .tm-src{margin-top:12px}
.tm-c .ex,.tm-s .ex{color:#0d1b42;background:#eef0f4;position:absolute;top:18px;right:18px;z-index:1}.tm-ap{display:flex;flex-wrap:wrap;align-items:center;gap:10px 18px;margin:48px 0 24px;padding:16px 20px;border:2px dashed var(--acc);border-radius:16px}.tm-ap p{margin:0;flex:1 1 320px}.tm-ap+.tm-g{margin-top:76px}
.tm-b{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,7fr);gap:clamp(24px,4vw,56px);align-items:center}.tm-e{list-style:none;margin:20px 0 0;padding:0;display:grid;gap:18px;counter-reset:e}.tm-e li{counter-increment:e;display:grid;grid-template-columns:44px 1fr;gap:14px;align-items:center}.tm-e li::before{content:counter(e);display:grid;place-items:center;width:44px;height:44px;border-radius:50%;background:#0d1b42;color:#fff;font-weight:700;box-shadow:0 0 0 3px #D9962B}.tm-b #tmForm{margin:0;max-width:none;padding:clamp(22px,3vw,38px);background:var(--card);border:1px solid var(--line);border-radius:24px;box-shadow:0 22px 48px -34px rgba(13,27,66,.6)}
@media(max-width:800px){.tm-s{grid-template-columns:1fr;text-align:center}.tm-q{margin-inline:auto}.tm-c{flex-basis:100%}.tm-b{grid-template-columns:1fr}}
.tm-a blockquote{margin:0;white-space:pre-line;overflow-wrap:anywhere;line-height:1.6}
.tm-v{text-align:center;max-width:620px;margin:0 auto;padding:clamp(28px,4vw,48px)}.tm-v p{margin:8px 0 0;color:var(--mute)}
.tm-f{max-width:760px;margin:0 auto;display:grid;gap:14px}.tm-f h2,.tm-f p{margin:0}.tm-f textarea{min-height:150px}.tm-f .n{text-align:right}
.tm-a{margin:0 0 14px;display:grid;gap:12px}.tm-a .row{gap:8px;align-items:center}.tm-a textarea{min-height:64px}</style>`);

/* exemples : textes inventés, pour que l'administrateur essaie « Afficher » et « Masquer ». Le choix reste dans son navigateur (rjTemoEx) et change seulement son aperçu : rien n'est enregistré dans la base, un visiteur ne les voit jamais. */
const EX = [
  'J\'avais trois idées et aucune question précise. Avec mon encadreur, j\'ai délimité mon sujet en deux séances, puis j\'ai écrit ma problématique. J\'ai enfin su quoi chercher.',
  'Je ne savais pas comment analyser mes entretiens. On m\'a montré comment les coder et comment présenter mes résultats. Mon chapitre de méthodologie est devenu clair.',
  'La simulation de soutenance m\'a beaucoup aidé. J\'ai appris à présenter mon travail en quinze minutes et à répondre calmement au jury.',
  'Des commentaires précis à chaque dépôt, et toujours une réponse à mes questions.',
].map((texte, i) => ({ _id: 'ex_' + i, texte, nom: '', ex: true }));
let exVus = []; try { exVus = JSON.parse(localStorage.getItem('rjTemoEx')) || [] } catch { }
const OEIL = '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9.5"/><path d="M7.8 12.4l2.9 2.9 5.6-6"/></svg>';
const image = v => /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(v || '') ? v : '';
const QU = '<svg class="tm-q" aria-hidden="true" viewBox="0 0 60 44" fill="currentColor"><path d="M0 44V26C0 11 8 2 25 0v8c-8 2-12 7-12 14h12v22zM34 44V26C34 11 42 2 59 0v8c-8 2-12 7-12 14h12v22z"/></svg>';
const avatar = p => image(p.photo) ? `<img class="tm-av" alt="" src="${image(p.photo)}">` : p.nom && !/^(étudiant|équipe)/i.test(p.nom) ? `<b class="tm-av" aria-hidden="true">${ini(p.nom)}</b>` : '<svg class="tm-av" aria-hidden="true" viewBox="0 0 44 44" fill="currentColor"><circle cx="22" cy="17" r="7"/><path d="M9 37a13 12 0 0 1 26 0 22 22 0 0 1-26 0z"/></svg>';
const qui2 = p => `<span>${esc(p.nom || 'Étudiant du programme')}${p.info ? `<small>${esc(p.info)}</small>` : ''}</span>`;
/* lien : page où le témoignage a été écrit (Facebook ou un autre site), pour que chacun puisse le vérifier. Le bouton ne nomme aucun site. LIENS : le même lien pour un témoignage enregistré avant l'arrivée de ce champ. */
const LIENS = { OBuYXLtyAIHUHwaKb1dV: 'https://www.facebook.com/permalink.php?story_fbid=pfbid02Ljm9svjTBjRQgX8CzheSmZANVjRbS8FvTC1A3BEGGntG7zwVioUsaMoKMdPQxeB4l&id=61589068935035' };
const lienOk = v => { try { const u = new URL(v); return u.protocol === 'https:' ? u.href : '' } catch { return '' } }, lien = p => lienOk(p.lien || LIENS[p._id] || '');
const src = p => lien(p) ? `<p class="tm-src"><a href="${esc(lien(p))}" target="_blank" rel="noopener noreferrer">${OEIL} Voir le témoignage d'origine <span aria-hidden="true">↗</span><span class="sr"> (nouvel onglet)</span></a></p>` : '', ex = p => p.ex ? '<span class="pill ex">Exemple</span>' : '';
/* le premier témoignage tient la scène, les autres suivent en cartes de même hauteur ; la dernière rangée est centrée */
const scene = p => `<figure class="tm-s${p.texte.length > 320 ? ' long' : ''}">${ex(p)}<figcaption>${avatar(p)}${qui2(p)}</figcaption><div>${QU}<blockquote>${esc(p.texte)}</blockquote>${src(p)}</div></figure>`;
const carteP = p => { const l = p.texte.length > 300; return `<figure class="tm-c">${ex(p)}${avatar(p)}${QU}<blockquote${l ? ' class="cut"' : ''}>${esc(p.texte)}</blockquote>${l ? '<button type="button" class="btn ghost sm" data-tmlire aria-expanded="false">Lire la suite</button>' : ''}<figcaption>${qui2(p)}</figcaption>${src(p)}</figure>` };
const mur = L => { const une = L.find(p => image(p.photo)) || L[0], R = L.filter(p => p !== une); return scene(une) + (R.length ? `<div class="tm-g">${R.map(carteP).join('')}</div>` : '') };
$('#tmList').addEventListener('click', e => { const b = e.target.closest('[data-tmlire]'); if (!b) return; const o = b.previousElementSibling.classList.toggle('cut'); b.textContent = o ? 'Lire la suite' : 'Réduire'; b.setAttribute('aria-expanded', !o) });

/* ---- page publique ---- */
async function page() {
  if (!db || !$('#p-temoignages').classList.contains('on')) return;
  $('#tmAdm').classList.toggle('hide', !isAdmin);
  if (!pubs) { pubs = []; try { pubs = (await db.collection('temoPub').orderBy('at', 'desc').limit(60).get()).docs.map(d => ({ ...d.data(), _id: d.id })) } catch (e) { pubs = null; console.warn('Témoignages', e); $('#tmList').innerHTML = `<div class="card tm-v"><h2>Les témoignages ne s'affichent pas</h2><p>${esc(await window.rjcLimite?.() || 'Vérifiez votre connexion, puis rechargez la page.')}</p></div>` } }
  if (pubs) {
    const vrais = pubs.length ? mur(pubs) : '<div class="card tm-v"><h2>Les premiers témoignages viendront ici</h2><p>Les étudiants accompagnés par RJC MentorHub racontent ici leur expérience. Chaque texte est relu avant sa publication.</p></div>';
    const essai = EX.filter(x => exVus.includes(x._id));
    $('#tmList').innerHTML = !isAdmin ? vrais : vrais + (essai.length ? `<div class="tm-ap"><p><b>Aperçu, visible par vous seul.</b> Exemples que vous avez affichés pour essayer. Les visiteurs ne les voient jamais.</p></div>` + `<div class="tm-g">${essai.map(carteP).join('')}</div>` : '');
  }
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
<p class="small">${s === 'publie' ? 'Il est visible par tous, ' + nom + '.' : s === 'attente' ? 'L\'équipe le relit avant de le publier ' + nom + '.' + (ancien ? ' En attendant, la version précédente reste visible.' : '') : 'Il n\'est pas visible sur le site' + (s === 'retire' ? ' pour le moment' : '') + '.' + (mien.motif ? ' Message de l\'équipe : ' + esc(mien.motif) : s === 'retire' ? '' : ' Vous pouvez le modifier et l\'envoyer de nouveau.')}</p>${dit}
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
let arrets = [], charge = {}; // charge : ce que les deux lectures ont donné, 1 = reçu, -1 = refusé
function suivre() {
  if (suivi || !isAdmin || !db) return; suivi = true; arrets.forEach(f => f()); charge = {};
  const lire = (nom, prend) => db.collection(nom).onSnapshot(s => { prend(s.docs.map(d => ({ _id: d.id, ...d.data() }))); charge[nom] = 1; adm() }, e => { suivi = false; charge[nom] = -1; console.warn('Témoignages', e); adm() });
  arrets = [lire('temo', L => { tous = L }), lire('temoPub', L => { enLigne = L })];
}
/* une seule liste : tout ce qui existe, étudiants, Facebook et équipe */
function adm() {
  const n = attend().length, tb = $('#dbTabs [data-t="temo"]'), h = '⭐ Témoignages' + (n ? ` <span class="cnt">${n}</span>` : ''); if (tb.innerHTML !== h) tb.innerHTML = h;
  const box = $('#tmA'); if (charge.temo < 0 || charge.temoPub < 0) { box.innerHTML = '<p class="note">Les témoignages ne se chargent pas. Vérifiez votre connexion, puis rechargez la page.</p>'; return }
  if (!charge.temo || !charge.temoPub) { box.innerHTML = '<p class="mute">Chargement…</p>'; return } // les deux : sinon un texte d'étudiant passerait pour un texte de l'équipe
  const garde = Object.fromEntries([...box.querySelectorAll('textarea')].map(x => [x.dataset.u, x.value])), foc = document.activeElement?.closest?.('#tmA textarea')?.dataset.u, recent = (a, b) => b.at - a.at;
  const liees = new Set(tous.map(t => t.pub).filter(Boolean)), cachees = tous.filter(t => t.eq).map(t => ({ ...t, _id: t._id.slice(3), off: 1 }));
  equipe = enLigne.filter(p => !liees.has(p._id) && !cachees.some(c => c._id === p._id)).concat(cachees);
  const T = tous.filter(t => !t.eq).concat(equipe.map(p => ({ ...p, eq: true, statut: p.off ? 'retire' : 'publie' })), EX.map(x => ({ ...x, at: 0, statut: exVus.includes(x._id) ? 'publie' : 'retire' }))), de = (s, tri = recent) => T.filter(t => t.statut === s).sort(tri);
  const G = [['À valider', de('attente', (a, b) => a.at - b.at)], ['Affichés', de('publie')], ['Masqués', de('retire')], ['Refusés', de('refuse')]];
  box.innerHTML = T.length ? G.filter(g => g[1].length).map(([t, L]) => `<h3>${t} <span class="chipx">${L.length}</span></h3>` + L.map(t => t.ex ? carteEx(t) : t.eq ? carteEq(t) : carte(t)).join('')).join('') : '<p class="mute">Aucun témoignage pour le moment.</p>';
  for (const x of box.querySelectorAll('textarea')) { if (garde[x.dataset.u]) x.value = garde[x.dataset.u]; if (x.dataset.u === foc) x.focus() }
}
const inter = (u, on, q = '') => `<button type="button" class="btn sm${on ? ' ghost' : ''}" data-tmi="${q}" data-on="${on ? '' : 1}" data-u="${esc(u)}">${on ? 'Masquer' : 'Valider et afficher'}</button>`;
const tete = (nom, d, genre, s, on = 'Affiché') => `<div class="row" style="justify-content:space-between"><div><b>${esc(nom)}</b> <span class="small mute">${d ? fmtD(d) + ' · ' : ''}${genre}</span></div><span class="pill ${pillC(DIT[s])}">${s === 'publie' ? on : DIT[s]}</span></div>`;
const carteEx = p => `<div class="card tm-a">${tete('Exemple', 0, 'Texte inventé', p.statut, 'Affiché pour vous seul')}<blockquote>${esc(p.texte)}</blockquote><p class="small mute" style="margin:0">Pour essayer : seul votre aperçu change, les visiteurs ne le voient jamais.</p><div class="row">${inter(p._id, p.statut === 'publie', 'ex').replace('Valider et afficher', 'Afficher dans mon aperçu')}</div></div>`;
const carteEq = p => `<div class="card tm-a">${tete(p.nom, p.at, p.src === 'fb' ? 'Commentaire Facebook' : 'Ajouté par l\'équipe', p.statut)}<blockquote>${esc(p.texte)}</blockquote><div class="row">${inter(p._id, !p.off, 'eq')}<button type="button" class="btn sm ghost" data-tme="mod" data-u="${esc(p._id)}">Modifier</button><button type="button" class="btn sm ghost" data-tme="sup" data-u="${esc(p._id)}">Supprimer</button></div></div>`;
function carte(t) {
  const pl = 'Valider et afficher ' + (t.nomOk ? 'avec le nom' : 'sans le nom'), N = t.statut === 'attente' ? nomsDans(t) : [], b = (k, l, c = '') => `<button type="button" class="btn sm ${c}" data-tma="${k}" data-u="${esc(t._id)}">${l}</button>`;
  return `<div class="card tm-a">${tete(stuName(t._id), t.at, 'Étudiant', t.statut)}<blockquote>${esc(t.texte)}</blockquote><p class="small mute" style="margin:0">${t.nomOk ? 'L\'étudiant veut afficher son nom.' : 'Sans nom : « Étudiant du programme ».'}</p>
${N.length ? `<p class="note small" style="margin:0">⚠️ Ce texte contient un nom : ${esc(N.join(', '))}. Refusez-le en demandant de l'enlever si ce nom ne doit pas être public.</p>` : ''}${t.statut === 'attente' && t.pub ? '<p class="small mute" style="margin:0">Une version précédente est en ligne. Publier la remplace, refuser l\'enlève.</p>' : ''}${t.motif && t.statut !== 'attente' ? `<p class="small mute" style="margin:0">Votre message : ${esc(t.motif)}</p>` : ''}
${t.statut === 'attente' ? `<textarea data-u="${esc(t._id)}" maxlength="500" placeholder="Message à l'étudiant en cas de refus (facultatif)" aria-label="Message à l'étudiant"></textarea>` : ''}
<div class="row">${t.statut === 'attente' ? b('publie', pl) + b('refuse', 'Refuser', 'ghost') : t.statut === 'refuse' ? b('publie', pl, 'ghost') : inter(t._id, t.statut === 'publie')}</div></div>`;
}
async function decide(u, statut, discret) { // discret : afficher ou masquer, sans message à l'étudiant
  const t = tous.find(x => x._id === u), dit = x => { $('#tmSay').textContent = x }; if (!t) return false;
  const motif = statut === 'refuse' ? [...$$('#tmA textarea')].find(x => x.dataset.u === u)?.value.trim() || '' : '';
  const nom = t.nomOk ? members.find(x => x._id === u)?.nom || subsAll[u]?.nom || '' : ''; if (statut === 'publie' && t.nomOk && !nom) { dit('Le nom de cet étudiant n\'est pas encore chargé. Réessayez dans un instant.'); return false }
  try {
    await db.runTransaction(async w => {
      const r = db.doc('temo/' + u), d = (await w.get(r)).data(); if (!d || d.texte !== t.texte || d.statut !== t.statut || !!d.nomOk !== !!t.nomOk) throw { change: 1 }; // l'étudiant a changé son texte entre-temps : relire avant de décider
      const p = d.pub || (statut === 'publie' ? db.collection('temoPub').doc().id : ''), pubAt = discret && d.pubAt || Date.now();
      if (statut === 'publie') w.set(db.doc('temoPub/' + p), { texte: d.texte, at: pubAt, nom }); else if (p) w.delete(db.doc('temoPub/' + p));
      w.update(r, { statut, motif, pub: statut === 'publie' ? p : '', nomPub: statut === 'publie' && !!nom, by: uid, ...(statut === 'publie' ? { pubAt } : {}) });
    });
  } catch (x) { console.warn('Témoignage', x); dit(x?.change ? 'L\'étudiant vient de changer ou de supprimer ce texte. Relisez avant de décider.' : 'L\'enregistrement a échoué. Réessayez.'); return false }
  pubs = null; const avec = nom ? 'avec' : 'sans', fait = '✓ ' + (statut === 'publie' ? 'Le témoignage est affiché, ' + avec + ' le nom.' : statut === 'refuse' ? 'Le témoignage est refusé.' : 'Le témoignage est masqué. Le texte est gardé ici.'); dit(fait); if (discret) return true;
  try { const ok = await pushNotif(u, { kind: 'Témoignage', titre: 'Votre témoignage', statut: DIT[statut], message: statut === 'publie' ? 'Merci. Il est maintenant sur le site, ' + avec + ' votre nom.' : motif || 'Il n\'est pas visible sur le site. Vous pouvez le modifier et l\'envoyer de nouveau.' }); dit(fait + ' La personne est prévenue sur le site.' + mailTxt(ok)) } catch (x) { console.warn('Notification', x); dit(fait + ' La personne n\'a pas pu être prévenue.') }
  return true;
}
$('#t-temo').addEventListener('click', async e => { const b = e.target.closest('[data-tma]'); if (!b || !isAdmin) return; b.disabled = true; if (!await decide(b.dataset.u, b.dataset.tma)) b.disabled = false });
$('#tmA').addEventListener('click', async e => {
  const b = e.target.closest('[data-tmi]'); if (!b || !isAdmin) return; const u = b.dataset.u, on = !!b.dataset.on; b.disabled = true;
  if (!(b.dataset.tmi === 'ex' ? exemple(u, on) : b.dataset.tmi === 'eq' ? await montre(u, on) : await decide(u, on ? 'publie' : 'retire', true))) b.disabled = false;
});
$('#dbTabs [data-t="temo"]').addEventListener('click', suivre);
// un témoignage de l'équipe est soit dans temoPub (affiché), soit dans temo/eq_ (masqué) : le passage se fait en une seule écriture
function range(id, d, on) { const w = db.batch(), P = db.doc('temoPub/' + id), C = db.doc('temo/eq_' + id); if (on) { w.set(P, d); w.delete(C) } else { w.set(C, { ...d, eq: true, statut: 'retire' }); w.delete(P) } return w.commit() }
function exemple(id, on) {
  exVus = exVus.filter(x => x !== id).concat(on ? id : []); try { localStorage.setItem('rjTemoEx', JSON.stringify(exVus)) } catch { }
  $('#tmSay').textContent = on ? '✓ Exemple affiché dans votre aperçu seulement.' : '✓ Exemple masqué.'; adm(); return true;
}
async function montre(id, on) {
  const p = equipe.find(x => x._id === id), dit = x => { $('#tmSay').textContent = x }; if (!p) return false;
  try { await range(id, { texte: p.texte, nom: p.nom || '', at: p.at, src: p.src || '', info: p.info || '', photo: p.photo || '', ...(lien(p) ? { lien: lien(p) } : {}) }, on) } catch (x) { console.warn('Témoignage', x); dit('L\'enregistrement a échoué. Réessayez.'); return false }
  pubs = null; dit(on ? '✓ Le témoignage est affiché.' : '✓ Le témoignage est masqué. Le texte est gardé ici.'); return true;
}

/* témoignage ajouté par l'équipe : affiché ou masqué, au choix */
let photo = '';
const photoDit = () => { $('#tmEPv').innerHTML = photo ? `<img alt="Photo choisie" src="${image(photo)}" style="width:44px;height:44px;border-radius:50%;object-fit:cover"><button type="button" class="btn ghost sm" id="tmEPx">Enlever la photo</button>` : '' };
$('#tmEPv').addEventListener('click', e => { if (e.target.id === 'tmEPx') { photo = ''; $('#tmEP').value = ''; photoDit() } });
$('#tmEP').onchange = async e => { // réduite à 160 px, carrée
  const f = e.target.files[0]; if (!f) return;
  try { const b = await createImageBitmap(f), c = document.createElement('canvas'), k = Math.min(b.width, b.height), n = Math.min(160, k); c.width = c.height = n; c.getContext('2d').drawImage(b, (b.width - k) / 2, (b.height - k) / 2, k, k, 0, 0, n, n); photo = c.toDataURL('image/jpeg', .85); $('#tmESay').textContent = '' } catch { photo = ''; $('#tmESay').textContent = 'Cette image ne s\'ouvre pas. Choisissez une photo JPG ou PNG.' }
  photoDit();
};
const vide = () => { modif = ''; photo = ''; photoDit(); $('#fTmE').reset(); $('#tmEX').classList.add('hide') };
$('#fTmE').addEventListener('submit', async e => {
  e.preventDefault(); if (!isAdmin) return; const texte = $('#tmET').value.trim(), nom = $('#tmEN').value.trim(), dit = x => { $('#tmESay').textContent = x };
  if (!texte || !nom) return dit('Écrivez le témoignage et sa signature.'); const lf = $('#tmELi').value.trim(), url = lienOk(lf); if (lf && !url) return dit('Ce lien n\'est pas complet. Copiez l\'adresse entière, qui commence par https://.');
  $('#tmEB').disabled = true; const on = $('#tmEA').checked, id = modif || db.collection('temoPub').doc().id, at = equipe.find(x => x._id === modif)?.at || Date.now();
  try { await range(id, { texte, nom, at, src: $('#tmES').value, info: $('#tmEI').value.trim(), photo, ...(url ? { lien: url } : {}) }, on); vide(); pubs = null; dit(on ? '✓ Le témoignage est enregistré et affiché.' : '✓ Le témoignage est enregistré et masqué.') } catch (x) { console.warn('Témoignage', x); dit('L\'enregistrement a échoué. Votre texte est toujours ici : réessayez.') }
  $('#tmEB').disabled = false;
});
$('#tmEX').onclick = () => { vide(); $('#tmESay').textContent = '' };
$('#tmA').addEventListener('click', async e => {
  const b = e.target.closest('[data-tme]'), p = b && equipe.find(x => x._id === b.dataset.u); if (!p || !isAdmin) return;
  if (b.dataset.tme === 'mod') { modif = p._id; $('#tmET').value = p.texte; $('#tmEN').value = p.nom || ''; $('#tmES').value = p.src || ''; $('#tmELi').value = lien(p); $('#tmEI').value = p.info || ''; photo = p.photo || ''; photoDit(); $('#tmEA').checked = !p.off; $('#tmEX').classList.remove('hide'); $('#tmESay').textContent = ''; $('#tmEq').open = true; $('#tmET').focus(); return }
  if (!b.dataset.sur) { b.dataset.sur = 1; b.textContent = 'Oui, supprimer'; return }
  b.disabled = true; try { const w = db.batch(); w.delete(db.doc('temoPub/' + p._id)); w.delete(db.doc('temo/eq_' + p._id)); await w.commit(); if (modif === p._id) vide(); pubs = null; $('#tmSay').textContent = '✓ Le témoignage est supprimé.' } catch (x) { console.warn('Témoignage', x); b.disabled = false; $('#tmSay').textContent = 'La suppression a échoué. Réessayez.' }
});

const passe = () => { suivre(); page() };
window.rjTemo = { page: passe, nb: () => attend().length };
passe();
})();

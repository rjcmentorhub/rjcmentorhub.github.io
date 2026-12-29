/* Messagerie : une boîte par personne, avec ses dossiers. Rien n'est partagé dans le rangement : chacun classe et efface de son côté.
   Clé d'une boîte : u_<compte> (étudiant), m_<fiche de mentors/> (mentor, quel que soit le compte qui l'ouvre), equipe (Administration).
   boite/<conversation> { boites: [expéditeur, destinataire], noms, objet, maj, items: [{ id, at, by, de, texte, pj }] } : on y ajoute, on n'y change et n'y efface rien (règles Firestore).
   boites/<clé> { r: { <conversation>: { d: a|c|x, id, at } }, lu: { <conversation>: dernier message lu }, br: { <brouillon> }, x: messages et notifications effacés, vu }.
     d : archives, corbeille ou supprimé, jusqu'au message id compris ; un message arrivé ensuite ramène la conversation dans Réception.
   Un encadreur a un espace de discussion par étudiant, et l'étudiant un espace avec son encadreur : tout ce qu'ils se sont écrit, à part du reste de la boîte (voir « espaces »).
   La discussion de chaque étudiant (msg/<étudiant>) apparaît comme une conversation « msg_<étudiant> » et garde son fonctionnement. */
(() => {
const DOS = [['r', '📥', 'Réception'], ['e', '📤', 'Envoyés'], ['b', '📝', 'Brouillons'], ['a', '🗄️', 'Archives'], ['c', '🗑️', 'Corbeille']];
const VIDE = { r: 'Aucun message reçu.', e: 'Aucun message envoyé.', b: 'Aucun brouillon.', a: 'Rien dans les archives.', c: 'La corbeille est vide.' };
const BIN = '🗑️ Supprimer';
const KO = { limite: 'trop d\'e-mails envoyés en une heure', jour: 'la limite d\'e-mails du jour est atteinte', adresse: 'cette personne n\'a pas d\'adresse e-mail enregistrée', fichier: 'ce fichier ne peut pas partir par e-mail', inscription: 'votre fiche d\'inscription manque' };
const MAX = 5 * 1024 * 1024, quand = t => { const d = new Date(t); return d.toDateString() === new Date().toDateString() ? d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : fmtD(t) };
const nomEtu = u => u === uid ? (window.rjStg?.moi() ? rjStg.moi() + ' (stagiaire)' : member?.nom || 'Moi') : window.rjStg?.nom(u) || mesMem[u]?.nom || members.find(m => m._id === u)?.nom || subsAll[u]?.nom || '';
const nomCle = (k, c) => k === 'equipe' ? 'L\'équipe RJC MentorHub' : (k[0] === 'm' ? mentors.find(m => m._id === k.slice(2))?.nom : nomEtu(k.slice(2)) || appsAll[k.slice(2)]?.[0]?.nom) || c?.noms?.[k] || '(sans nom)';
const supprime = () => firebase.firestore.FieldValue.delete();
const b64 = f => new Promise((ok, ko) => { const r = new FileReader(); r.onload = () => ok(r.result.slice(r.result.indexOf(',') + 1)); r.onerror = ko; r.readAsDataURL(f) });
const poids = f => f && f.size > MAX ? 'Fichier trop lourd : 5 Mo au maximum.' : '';

// notes : liste de notifications affichée dans la boîte, et ce qu'il faut faire quand on l'ouvre
function cree(el, badges, notes, vues) {
  const B = { cle: '', dos: 'r', ouvert: '', q: '', fils: [], etat: {}, vieux: [], nn: 0, sel: new Set(), ebauches: {}, choisi: false, vise: '' }; let off = [], pret = false;
  el.classList.add('bt');
  el.innerHTML = `<div class="bt-h"><button type="button" class="btn sm" data-bn>✏️ Nouveau message</button><input type="search" placeholder="Rechercher" aria-label="Rechercher dans la messagerie"></div><div class="bt-c"><nav class="bt-d" aria-label="Dossiers"></nav><div class="bt-g"><div class="bt-s"></div><div class="bt-l"></div></div><div class="bt-m"></div><div class="bt-no"></div><div class="bt-es"></div></div>`;
  const D = el.querySelector('.bt-d'), L = el.querySelector('.bt-l'), S = el.querySelector('.bt-s'), M = el.querySelector('.bt-m'), dossiers = notes ? [DOS[0], ['n', '🔔', 'Notifications'], ...DOS.slice(1)] : DOS, ES = el.querySelector('.bt-es'); B.notes = el.querySelector('.bt-no');
  const ref = () => db.doc('boites/' + B.cle);
  const ecrit = o => ref().set(o, { merge: true }).catch(e => { console.warn('Messagerie', e); effAvis('Ce changement n\'a pas été enregistré. Réessayez.'); throw e });
  B.masque = () => B.cle[0] === 'u' ? masqD.x : { ...(mentors.find(m => 'm_' + m._id === B.cle)?.uid === uid ? masqD.x : {}), ...B.etat.x };

  /* ---- conversations ---- */
  const disc = (u, d, moi) => d?.items?.length ? [{ id: 'msg_' + u, u, objet: 'Discussion', autre: moi === 'etudiant' ? (me.mentor ? 'm_' + me.mentor : 'equipe') : 'u_' + u, vuAt: d[moi === 'etudiant' ? 'seenStu' : 'seenEq'] || 0,
    items: d.items.map(i => ({ id: i.id, at: i.at, texte: i.texte, nom: i.nom, moi: i.from === moi, pj: i.fileUrl && { url: i.fileUrl, nom: i.fileName, type: i.fileType } })) }] : [];
  const toutes = () => [...B.fils.map(c => ({ ...c, autre: c.boites.find(k => k !== B.cle) || c.boites[1], items: c.items.map(i => ({ ...i, moi: i.de === B.cle })) })), ...B.vieux,
    ...(B.cle[0] === 'u' ? disc(uid, msgMine, 'etudiant') : B.cle[0] === 'm' ? mesU.flatMap(u => disc(u, msgAll[u], 'equipe')) : Object.keys(msgAll).flatMap(u => disc(u, msgAll[u], 'equipe')))].map(c => {
      const r = B.etat.r?.[c.id], apres = r ? (n => n >= 0 ? c.items.slice(n + 1) : c.items.filter(i => i.at > r.at))(c.items.findIndex(i => i.id === r.id)) : c.items, x = B.masque();
      const V = (r?.d === 'x' ? apres : c.items).filter(i => !x['m' + i.id]), range = r && r.d !== 'x' && !apres.some(i => !i.moi) ? r.d : '';
      const lu = B.etat.lu?.[c.id], n = c.items.findIndex(i => i.id === lu), neuf = V.filter(i => !i.moi && (lu === undefined ? i.at > (c.vuAt || 0) : c.items.indexOf(i) > n));
      return { ...c, V, range, neuf: range ? 0 : neuf.length, der: V[V.length - 1] } }).filter(c => c.V.length).sort((a, b) => b.der.at - a.der.at);
  /* ---- espaces : une discussion à part pour chaque étudiant ---- */
  const espaces = () => B.cle[0] === 'm' ? mesU.filter(u => u !== uid).map(u => ({ cle: 'u_' + u, u, nom: nomCle('u_' + u) })).sort((a, b) => a.nom.localeCompare(b.nom, 'fr')) : B.cle[0] === 'u' && me.mentor && mentors.some(m => m._id === me.mentor) ? [{ cle: 'm_' + me.mentor, u: uid, nom: nomCle('m_' + me.mentor) }] : [];
  const aEspace = c => !!c.autre && !c.lecture && espaces().some(e => e.cle === c.autre), filsDe = (cle, T) => T.filter(c => c.autre === cle && !c.lecture && !c.range), neufs = (cle, T) => filsDe(cle, T).reduce((s, c) => s + c.neuf, 0);
  const visible = b => b.checkVisibility ? b.checkVisibility() : !!b.offsetParent;
  function espace(box, e, T) { // box garde ce qui est en train d'être écrit : seul le fil est redessiné
    if (box.dataset.e !== e.cle) {
      box.dataset.e = e.cle; box.className = 'esp-d';
      box.innerHTML = `<h3></h3><p class="small mute">${B.cle[0] === 'm' ? 'Uniquement vos échanges avec cet étudiant.' : 'Uniquement vos échanges avec votre encadreur.'}</p><div class="thread"></div><form class="msgform"><label>Votre message<textarea maxlength="5000"></textarea></label><div class="row" style="gap:8px"><input type="file" aria-label="Joindre un fichier" style="flex:1 1 200px"><button class="btn">Envoyer</button></div><p class="small mute" role="status" style="margin:0"></p></form>`;
      box.onclick = ev => { const b = ev.target.closest('[data-bi],[data-bp]'); if (!b) return; if (b.dataset.bi) return cache(b.dataset.bi, Date.now()); const p = toutes().flatMap(c => c.items).find(i => i.id === b.dataset.bp)?.pj; if (p) openFile({ titre: p.nom, fileUrl: p.url, fileType: p.type }) };
      box.querySelector('form').onsubmit = ev => { ev.preventDefault(); ev.stopPropagation(); espEnvoie(box, e) };
      box.querySelector('textarea').value = B.ebauches[e.cle] || ''; box.querySelector('textarea').oninput = ev => { B.ebauches[e.cle] = ev.target.value };
    }
    box.querySelector('h3').textContent = 'Discussion avec ' + e.nom; const C = filsDe(e.cle, T), I = C.flatMap(c => c.V.map(i => ({ ...i, c }))).sort((a, b) => a.at - b.at); let o = '';
    const h = I.map(i => { const t = i.c.objet && i.c.objet !== 'Discussion' && i.c.id !== o ? `<div class="small mute"><b>Objet : ${esc(i.c.objet)}</b></div>` : ''; o = i.c.id; return bulle(i, e.cle, i.c, t) }).join('') || '<p class="mute">Aucun message pour le moment. Écrivez le premier ci-dessous.</p>', th = box.querySelector('.thread');
    if (th.dataset.h !== h) { th.dataset.h = h; th.innerHTML = h; th.scrollTop = th.scrollHeight }
    const N = C.filter(c => c.neuf); if (N.length && !document.hidden && visible(box)) { th.scrollTop = th.scrollHeight; setTimeout(() => lusTous(N)) }
  }
  function lusTous(N) {
    const l = Object.fromEntries(N.map(c => [c.id, c.der.id])); if (N.every(c => B.etat.lu?.[c.id] === c.der.id)) return; B.etat = { ...B.etat, lu: { ...B.etat.lu, ...l } }; ecrit({ lu: l }).catch(() => {});
    for (const c of N) if (c.u) db.doc('msg/' + c.u).set({ [c.u === uid ? 'seenStu' : 'seenEq']: Date.now() }, { merge: true }).catch(() => {}); maj()
  }
  async function espEnvoie(box, e) { // à la suite du dernier échange ; sinon une nouvelle conversation entre eux deux
    const T = box.querySelector('textarea'), f = box.querySelector('input'), E = box.querySelector('[role=status]'), texte = T.value.trim(), g = f.files[0], C = filsDe(e.cle, toutes()).filter(c => c.u || c.items.length < 100).sort((x, y) => y.der.at - x.der.at)[0];
    const bt = box.querySelector('form button'); if (bt.disabled) return;
    if (C?.u) { await sendMsg(C.u, C.u === uid ? 'etudiant' : 'equipe', T, f, E, bt); if (/^Envoyé/.test(E.textContent)) { delete B.ebauches[e.cle]; E.textContent = '✓ ' + E.textContent } maj(); return }
    if (!texte && !g) { E.textContent = 'Écrivez un message ou joignez un fichier.'; return } if (E.textContent = poids(g)) return; bt.disabled = true; E.textContent = 'Envoi…';
    try { const r = await poste(B.cle, e.cle, { objet: 'Discussion', texte, f: g, fil: C?.id }); T.value = f.value = ''; delete B.ebauches[e.cle]; E.textContent = dit(r) } catch (x) { console.warn('Messagerie', x); E.textContent = errTxt(x) } bt.disabled = false
  }
  // tout ce qui montre un espace : ici, et dans la fiche de chaque étudiant (index.html, data-esp)
  function espMaj(T) {
    const X = espaces(), sel = B.dos[0] === 's' && X.find(e => 's:' + e.cle === B.dos); el.classList.toggle('esp', !!sel || B.dos === 's');
    let d = ES.firstElementChild;
    if (sel) { if (!d || !d.dataset.e) { ES.innerHTML = '<div></div>'; d = ES.firstElementChild } if (d.dataset.e !== sel.cle) { ES.innerHTML = '<div></div>'; d = ES.firstElementChild } espace(d, sel, T) }
    else if (B.dos === 's') { ES.innerHTML = '<h3>Mes étudiants</h3><p class="small mute">Une discussion séparée pour chacun. Cliquez sur un nom.</p>' + X.map(e => { const n = neufs(e.cle, T), i = filsDe(e.cle, T).map(c => c.der).sort((a, b) => b.at - a.at)[0]; return `<button type="button" class="esp-c ${n ? 'neuf' : ''}" data-bd="s:${esc(e.cle)}"><span class="bt-n"><b>${esc(e.nom)}${n ? ` <span class="cnt">${n}</span>` : ''}</b><span class="small mute">${i ? esc(quand(i.at)) : ''}</span></span><span class="small mute">${i ? (i.moi ? 'Vous : ' : '') + (i.pj ? '📎 ' : '') + esc((i.texte || i.pj?.nom || '').slice(0, 110)) : 'Pas encore de message'}</span></button>` }).join('') }
    else if (d) ES.innerHTML = '';
    if (B.cle[0] !== 'm') return;
    for (const b of $$('#mesList [data-esp]')) { const e = X.find(e => e.cle === b.dataset.esp); if (e) espace(b, e, T) }
    for (const b of $$('#mesList [data-espn]')) { const n = neufs(b.dataset.espn, T), h = n ? ` <span class="cnt" title="Messages non lus">💬 ${n}</span>` : ''; if (b._h !== h) { b._h = h; b.innerHTML = h } }
  }
  const dans = (c, d) => (d === 'r' || d === 'e') && aEspace(c) ? false : d === 'a' || d === 'c' ? c.range === d : !c.range && c.V.some(i => d === 'r' ? !i.moi : i.moi);
  const brs = () => Object.entries(B.etat.br || {}).map(([id, b]) => ({ id, ...b })).sort((a, b) => b.at - a.at);

  /* ---- affichage ---- */
  // ce que montre la liste ; le bouton du haut agit sur ce qui est coché, ou sur tout
  const vus = T => { const Q = norm(B.q); return Q ? T.filter(c => c.range !== 'c' && norm([c.objet, c.avec || nomCle(c.autre, c), ...c.V.map(i => (i.texte || '') + ' ' + (i.pj?.nom || ''))].join(' ')).includes(Q)) : T.filter(c => dans(c, B.dos)) };
  const vises = () => { const R = B.dos === 'b' && !B.q ? brs() : vus(toutes()), C = R.filter(c => B.sel.has(c.id)); return C.length ? C : R };
  const total = () => { const V = vises(), n = V.length, c = V.some(x => B.sel.has(x.id)); S.innerHTML = n ? `<button type="button" class="effb" data-bv>${c ? BIN + ' la sélection' : B.dos === 'c' && !B.q ? '🗑️ Vider la corbeille' : '🗑️ Tout supprimer'} (${n})</button><span class="small mute">De votre côté seulement.</span>` : '' };
  const coche = (id, n) => `<input type="checkbox" class="effc" data-bk="${esc(id)}" aria-label="Choisir ${esc(n)}" ${B.sel.has(id) ? 'checked' : ''}>`;
  function maj() {
    if (!B.cle) return; const T = toutes(), Q = norm(B.q), haut = L.scrollTop, X = espaces(), nr = T.filter(c => dans(c, 'r')).reduce((s, c) => s + c.neuf, 0), nb = T.filter(c => !c.range).reduce((s, c) => s + c.neuf, 0);
    if (B.vise && pret) { const v = B.vise; B.vise = ''; B.lit(v); return }
    if (!B.choisi) B.dos = !X.length ? 'r' : B.cle[0] === 'u' ? 's:' + X[0].cle : 's'; else if (B.dos[0] === 's' && B.dos !== 's' && !X.some(e => 's:' + e.cle === B.dos) || B.dos === 's' && !X.length) B.dos = 'r';
    for (const s of badges) for (const b of $$(s)) { b.textContent = nb + B.nn || ''; b.classList.toggle('hide', !(nb + B.nn)) }
    el.classList.toggle('note', B.dos === 'n' && !Q);
    D.innerHTML = (X.length ? (B.cle[0] === 'm' ? [['s', '👥', 'Mes étudiants', 0]] : []).concat(X.map(e => ['s:' + e.cle, '💬', e.nom, neufs(e.cle, T)])).map(([d, i, n, k]) => `<button type="button" class="${d === 's' ? '' : 'esp-n'}" data-bd="${esc(d)}" ${d === B.dos && !Q ? 'aria-current="true"' : ''}><span aria-hidden="true">${i}</span> ${esc(n)}${k ? ` <span class="cnt">${k}</span>` : ''}</button>`).join('') + '<div class="bt-sep small mute">Autres messages</div>' : '') + dossiers.map(([d, i, n]) => { const k = d === 'r' ? nr : d === 'n' ? B.nn : d === 'b' ? brs().length : 0; return `<button type="button" data-bd="${d}" ${d === B.dos && !Q ? 'aria-current="true"' : ''}><span aria-hidden="true">${i}</span> ${n}${k ? ` <span class="${d === 'r' || d === 'n' ? 'cnt' : 'small mute'}">${k}</span>` : ''}</button>` }).join(''); espMaj(pret && !Q ? T : pret ? T : []); if (Q) el.classList.remove('esp');
    if (!pret) { S.innerHTML = ''; L.innerHTML = '<p class="mute">Chargement…</p>'; return } total();
    if (B.dos === 'b' && !Q) L.innerHTML = brs().map(b => { const c = b.fil && T.find(c => c.id === b.fil); return `<div class="bt-i">${coche(b.id, 'ce brouillon')}<button type="button" data-bb="${esc(b.id)}"><b>${esc(b.fil ? 'Réponse à ' + (c ? nomCle(c.autre, c) : '…') : b.vers ? b.vers === '*' ? 'Tous les étudiants' : nomCle(b.vers) : 'Sans destinataire')}</b><span>${esc(b.fil ? c?.objet || '' : b.objet || '(sans objet)')}</span><span class="small mute">${esc((b.texte || '').slice(0, 90))}</span></button><button type="button" class="effb" data-bx="${esc(b.id)}" aria-label="Supprimer ce brouillon">${BIN}</button></div>` }).join('') || `<p class="mute">${VIDE.b}</p>`;
    else {
      const R = vus(T);
      L.innerHTML = (R.map(c => { const i = B.dos === 'e' && !Q ? c.V.filter(i => i.moi).pop() : c.der; return `<div class="bt-i ${c.neuf ? 'neuf' : ''} ${c.id === B.ouvert ? 'on' : ''}">${coche(c.id, 'la conversation avec ' + (c.avec || nomCle(c.autre, c)) + ' : ' + c.objet)}<button type="button" data-bo="${esc(c.id)}"><span class="bt-n"><b>${esc((B.dos === 'e' && !Q ? 'À : ' : '') + (c.avec || nomCle(c.autre, c)))}</b><span class="small mute">${esc(quand(i.at))}</span></span><span>${esc(c.objet)}${c.V.length > 1 ? ` <span class="small mute">(${c.V.length})</span>` : ''}${c.neuf ? ` <span class="cnt">${c.neuf}</span>` : ''}</span><span class="small mute">${i.moi ? 'Vous : ' : ''}${i.pj ? '📎 ' : ''}${esc((i.texte || i.pj?.nom || '').slice(0, 90))}</span></button><button type="button" class="effb" data-bz="${esc(c.id)}" aria-label="Supprimer ${esc('la conversation avec ' + (c.avec || nomCle(c.autre, c)) + ' : ' + c.objet)}">${BIN}</button></div>` }).join('') || `<p class="mute">${Q ? 'Aucun résultat.' : VIDE[B.dos]}</p>`);
    }
    L.scrollTop = haut; montre(T.find(c => c.id === B.ouvert));
  }
  const bulle = (i, autre, c, tete = '') => `<div class="bub ${i.moi ? 'me' : ''}">${tete}<div class="small mute">${esc(i.moi ? i.nom || nomCle(B.cle, c) : i.nom || nomCle(autre, c))} · ${esc(quand(i.at))}</div>${i.texte ? `<div>${esc(i.texte)}</div>` : ''}${i.pj?.url ? `<button type="button" class="btn ghost sm" data-bp="${esc(i.id)}">📎 ${esc(i.pj.nom || 'Document')}</button>` : i.pj ? `<span class="small">📎 ${esc(i.pj.nom)}</span>` : ''}${c.range === 'c' ? '' : `<button type="button" class="effb" data-bi="${esc(i.id)}" aria-label="Supprimer ce message">${BIN}</button>`}</div>`;
  function montre(c) {
    el.classList.toggle('lit', !!c);
    if (!c) { B.ouvert = ''; M.dataset.c = ''; M.innerHTML = '<p class="mute">Choisissez un message pour le lire.</p>'; return }
    if (M.dataset.c !== c.id) { // la réponse en cours n'est jamais redessinée
      M.dataset.c = c.id; const br = B.etat.br?.['r_' + c.id]?.texte || '';
      M.innerHTML = `<button type="button" class="btn ghost sm bt-r" data-bf>← Liste</button><h3></h3><p class="small mute"></p><div class="row bt-a"></div><div class="thread"></div>` + (c.lecture ? '' : `<form class="msgform"><label>Répondre<textarea maxlength="5000"></textarea></label><div class="row" style="gap:8px"><input type="file" aria-label="Joindre un fichier" style="flex:1 1 200px"><button class="btn">Envoyer</button></div><p class="small mute" role="status" style="margin:0"></p></form>`);
      if (!c.lecture) M.querySelector('textarea').value = br;
    }
    M.querySelector('h3').textContent = c.objet; M.querySelector('h3 + p').textContent = 'Avec ' + (c.avec || nomCle(c.autre, c));
    M.querySelector('.bt-a').innerHTML = c.range ? `<button type="button" class="btn ghost sm" data-br="">Remettre dans Réception</button>${c.range === 'c' ? '<button type="button" class="effb" data-br="x">🗑️ Supprimer pour toujours</button>' : `<button type="button" class="effb" data-br="c">${BIN} la conversation</button>`}`
      : `<button type="button" class="btn ghost sm" data-br="a">Archiver</button><button type="button" class="effb" data-br="c">${BIN} la conversation</button>${c.V.some(i => !i.moi) ? '<button type="button" class="btn ghost sm" data-bu>Marquer non lu</button>' : ''}`;
    if (B.cle === 'equipe' && c.autre[0] === 'u') { const w = waUrl(personOf(c.autre.slice(2)).tel, ''); if (w) M.querySelector('.bt-a').insertAdjacentHTML('beforeend', `<a class="btn sm" style="background:#1c8a5a" target="_blank" rel="noopener" href="${esc(w)}">WhatsApp</a>`) }
    const th = M.querySelector('.thread'), h = c.V.map(i => bulle(i, c.autre, c)).join('');
    if (th.dataset.h !== h) { th.dataset.h = h; th.innerHTML = h; th.scrollTop = th.scrollHeight }
    if (c.neuf && el.offsetParent && !document.hidden) lu(c);
  }
  function lu(c) {
    B.etat = { ...B.etat, lu: { ...B.etat.lu, [c.id]: c.der.id } }; ecrit({ lu: { [c.id]: c.der.id } }).catch(() => {});
    if (c.u) db.doc('msg/' + c.u).set({ [c.u === uid ? 'seenStu' : 'seenEq']: Date.now() }, { merge: true }).catch(() => {}); maj()
  }
  // un seul message : caché de ce côté, l'autre personne le garde
  async function cache(id, v) {
    const k = 'm' + id, dit = v && 'Message supprimé de votre côté.', retour = () => cache(id, 0);
    if (B.cle[0] === 'u') { await effEcrit([k], v); if (!!masqD.x[k] !== !!v) return } else try { await ecrit({ x: { [k]: v } }) } catch { return }
    if (dit) effAvis(dit, retour)
  }
  async function jette(L) { // vers la corbeille ; ce qui y est déjà part pour toujours
    if (B.dos === 'c' && !B.q) return range(L, 'x', ''); const n = L.length; await range(L, 'c', (n > 1 ? n + ' conversations mises' : 'Conversation mise') + ' à la corbeille.')
  }
  async function jetteBr(L) {
    const br = Object.fromEntries(L.map(({ id, ...d }) => [id, d]));
    try { await ecrit({ br: Object.fromEntries(L.map(d => [d.id, supprime()])) }) } catch { return }
    effAvis(L.length > 1 ? L.length + ' brouillons supprimés.' : 'Brouillon supprimé.', () => ecrit({ br }).catch(() => {}))
  }
  async function range(L, d, dit) {
    const avant = B.etat.r || {}, r = Object.fromEntries(L.map(c => { const i = c.items[c.items.length - 1]; return [c.id, d ? { d, id: i.id, at: i.at } : supprime()] }));
    try { await ecrit({ r }) } catch { return } if (L.some(c => c.id === B.ouvert)) { B.ouvert = ''; maj() }
    if (dit) effAvis(dit, () => ecrit({ r: Object.fromEntries(L.map(c => [c.id, avant[c.id] || supprime()])) }).catch(() => {}));
  }

  /* ---- gestes ---- */
  el.querySelector('input[type=search]').oninput = e => { B.q = e.target.value.trim(); maj() };
  const sur = (b, t) => { if (b.dataset.c === '1') return true; b.dataset.c = '1'; b.textContent = t }; // un second clic confirme
  el.addEventListener('change', e => { const k = e.target.dataset.bk; if (!k) return; B.sel[e.target.checked ? 'add' : 'delete'](k); total() });
  el.addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b) return; const s = b.dataset, c = B.ouvert && toutes().find(c => c.id === B.ouvert);
    if ('bn' in s) compose({ B });
    else if (s.bd) { B.choisi = true; B.dos = s.bd; B.sel.clear(); B.q = el.querySelector('input[type=search]').value = ''; B.ouvert = ''; maj(); if (s.bd === 'n') vues() }
    else if (s.bo) { B.ouvert = s.bo; maj(); if (matchMedia('(max-width:800px)').matches) M.scrollIntoView({ block: 'start' }) }
    else if ('bf' in s) { B.ouvert = ''; maj() }
    else if (s.bb) { const d = B.etat.br[s.bb]; if (d.fil) { if (!toutes().some(c => c.id === d.fil)) return effAvis('Cette conversation n\'est plus dans votre boîte.'); B.ouvert = d.fil; maj() } else compose({ B, br: s.bb }) }
    else if (s.bx) jetteBr(brs().filter(d => d.id === s.bx));
    else if (s.bz) { if (B.dos === 'c' && !B.q && !sur(b, 'Confirmer')) return; jette(toutes().filter(c => c.id === s.bz)) }
    else if ('bv' in s) { const V = vises(), br = B.dos === 'b' && !B.q; if (B.dos === 'c' && !B.q && !sur(b, 'Confirmer : supprimer pour toujours (' + V.length + ')')) return; B.sel.clear(); br ? jetteBr(V) : jette(V) }
    else if (!c) return;
    else if ('br' in s) { if (s.br === 'x' && s.c !== '1') { s.c = '1'; b.textContent = 'Confirmer la suppression'; return } range([c], s.br, { a: 'Conversation archivée.', c: 'Conversation mise à la corbeille.' }[s.br]) }
    else if ('bu' in s) { const k = c.V.map(i => i.moi).lastIndexOf(false); B.ouvert = ''; ecrit({ lu: { [c.id]: c.V[k - 1]?.id || '' } }).catch(() => {}); maj() }
    else if (s.bi) cache(s.bi, Date.now());
    else if (s.bp) { const p = c.items.find(i => i.id === s.bp).pj; openFile({ titre: p.nom, fileUrl: p.url, fileType: p.type }) }
  });
  let t; const garde = (id, d) => { clearTimeout(t); return ecrit({ br: { [id]: d || supprime() } }) }; B.garde = garde;
  M.addEventListener('input', e => { if (!e.target.matches('textarea')) return; const v = e.target.value, id = B.ouvert; clearTimeout(t); t = setTimeout(() => garde('r_' + id, v.trim() && { fil: id, texte: v, at: Date.now() }).catch(() => {}), 1500) });
  M.addEventListener('submit', async e => {
    e.preventDefault(); const F = e.target, T = F.querySelector('textarea'), f = F.querySelector('input'), E = F.querySelector('[role=status]'), b = F.querySelector('button'), c = toutes().find(c => c.id === B.ouvert); if (!c) return; clearTimeout(t);
    if (c.u) { await sendMsg(c.u, c.u === uid ? 'etudiant' : 'equipe', T, f, E, b); if (/^Envoyé/.test(E.textContent)) garde('r_' + c.id).catch(() => {}); maj(); return }
    const texte = T.value.trim(), g = f.files[0]; if (!texte && !g) { E.textContent = 'Écrivez un message ou joignez un fichier.'; return } if (E.textContent = poids(g)) return;
    if (c.items.length >= 100) { E.textContent = 'Cette conversation est pleine. Écrivez un nouveau message.'; return }
    b.disabled = true; E.textContent = 'Envoi…';
    try { const r = await poste(B.cle, c.autre, { texte, f: g, fil: c.id }); T.value = f.value = ''; E.textContent = dit(r); garde('r_' + c.id).catch(() => {}) } catch (x) { console.warn('Messagerie', x); E.textContent = errTxt(x) } b.disabled = false;
  });

  B.maj = maj; B.lit = id => {
    B.choisi = true; if (!pret && id) { B.vise = id; return } const c = toutes().find(c => c.id === id), k = c ? !c.range && c.autre : id.startsWith('msg_') ? B.cle[0] === 'm' ? 'u_' + id.slice(4) : espaces()[0]?.cle : '';
    B.q = el.querySelector('input[type=search]').value = ''; if (k && espaces().some(e => e.cle === k)) { B.dos = 's:' + k; B.ouvert = '' } else { B.dos = 'r'; B.ouvert = id } maj() };
  B.lus = () => pret ? B.fils : null;
  B.ouvre = cle => {
    if (cle === B.cle) return maj(); off.forEach(f => f()); clearTimeout(t); off = []; pret = false; B.sel.clear(); Object.assign(B, { cle, dos: 'r', ouvert: '', q: '', fils: [], etat: {}, vieux: [], ebauches: {}, choisi: false, vise: '' }); ES.innerHTML = ''; el.querySelector('input[type=search]').value = ''; M.dataset.c = ''; montre();
    for (const s of badges) for (const b of $$(s)) { b.textContent = ''; b.classList.add('hide') } if (!cle) { D.innerHTML = L.innerHTML = ''; return }
    let a = 0; const vu = () => { if (++a >= 2) pret = true; if (B.cle === cle) maj(); if (pret) window.rjStg?.tableau() };
    // shortcut: toutes les conversations de la boîte sont lues à l'ouverture (une lecture chacune) ; à découper par date avec un index si une boîte en compte des centaines
    off.push(db.collection('boite').where('boites', 'array-contains', cle).onSnapshot(s => { B.fils = s.docs.map(d => ({ ...d.data(), id: d.id })); vu() }, e => { console.warn('Messagerie', e); L.innerHTML = '<p class="mute">Messagerie indisponible pour le moment.</p>' }),
      db.doc('boites/' + cle).onSnapshot(s => { B.etat = s.exists ? s.data() : {}; if (cle[0] === 'm') { renderMenNot() } vu() }, vu));
    // e-mails écrits avant la messagerie (26 décembre 2026)
    if (cle === 'u_' + uid || mentors.find(m => 'm_' + m._id === cle)?.uid === uid) db.doc('data/users/' + uid + '/envoyes').get().then(s => { if (B.cle !== cle || !s.exists) return; B.vieux = (s.data().items || []).map(x => ({ id: 'env_' + x.id, objet: x.objet, avec: x.a, lecture: true, items: [{ id: x.id, at: x.at, texte: x.texte, moi: true, pj: x.fichier && { nom: x.fichier } }] })); maj() }).catch(() => {});
  };
  B.voirNotes = () => { B.choisi = true; B.dos = 'n'; B.q = el.querySelector('input[type=search]').value = ''; B.ouvert = ''; maj(); vues() };
  B.accueil = () => { if (B.dos === 'n') { B.choisi = false; maj() } };
  B.compte = n => { if (B.nn !== n) { B.nn = n; maj() } };
  return B;
}

/* ---- envoyer : d'abord dans la boîte du site, puis une copie à l'e-mail personnel (script Courriels, qui relit le message dans la base) ---- */
const dit = r => r?.ok ? '✓ Envoyé, avec une copie à son e-mail personnel.' : '✓ Envoyé dans sa boîte du site. L\'e-mail n\'est pas parti : ' + (KO[r?.raison] || 'le service d\'e-mails ne répond pas') + '.';
async function poste(de, vers, { objet, texte, f, fil }) {
  const i = { id: nid(), at: Date.now(), by: uid, de, texte };
  if (f) { const as = await getAssets(), pour = vers[0] === 'u' ? vers.slice(2) : vers[0] === 'm' ? mentors.find(m => m._id === vers.slice(2))?.uid : '', up = await as.upload(f, pour && pour !== uid ? { for: pour } : {}); i.pj = { url: up.url, id: up.id, nom: f.name, type: up.contentType || f.type } }
  const r = db.collection('boite').doc(fil || nid());
  if (fil) await db.runTransaction(async t => { const d = (await t.get(r)).data(); t.update(r, { items: [...d.items, i], maj: i.at }) });
  else await r.set({ boites: [de, vers], noms: { [de]: nomCle(de), [vers]: nomCle(vers) }, objet, maj: i.at, items: [i] });
  return window.rjcBoite({ fil: r.id, id: i.id, ...(f && { fichier: { nom: f.name, type: f.type || 'application/octet-stream', b64: await b64(f) } }) });
}

/* ---- nouveau message ---- */
let dlg, C = null;
function pour(cle) {
  const L = [], tri = (a, b) => a[1].localeCompare(b[1], 'fr');
  if (cle[0] === 'u') { if (me.mentor && mentors.some(m => m._id === me.mentor)) L.push(['m_' + me.mentor, nomCle('m_' + me.mentor) + ' (mon encadreur)']); for (const u of window.rjStg?.etudiants() || []) L.push(['u_' + u, nomCle('u_' + u)]); if (window.rjStg?.etudiants().length) L.push(...mentors.filter(m => m.nom).map(m => ['m_' + m._id, m.nom + ' (encadreur)']).sort(tri)) }
  else {
    const E = (cle === 'equipe' ? [...new Set([...members.map(m => m._id), ...Object.keys(appsAll), ...Object.keys(subsAll)])] : mesU).filter(u => u !== uid).map(u => ['u_' + u, nomCle('u_' + u)]).sort(tri); if (cle !== 'equipe' && E.length > 1) L.push(['*', 'Tous mes étudiants (' + E.length + ')']);
    L.push(...E, ...mentors.filter(m => 'm_' + m._id !== cle && m.nom).map(m => ['m_' + m._id, m.nom + ' (encadreur)']).sort(tri));
  }
  if (cle !== 'equipe') L.push(['equipe', nomCle('equipe')]); return L;
}
function compose({ B, br, vers, texte }) {
  if (!B?.cle) return; if (!member && B.cle[0] === 'u') { location.hash = '#registration'; return }
  if (!dlg) {
    dlg = document.createElement('dialog'); dlg.className = 'login crd'; dlg.setAttribute('aria-labelledby', 'bnT');
    dlg.innerHTML = '<form class="fcard" novalidate><h2 id="bnT" style="margin:0">Nouveau message</h2><div><label for="bnV">À</label><select id="bnV"></select></div><div><label for="bnO">Objet</label><input id="bnO" maxlength="150"></div><div><label for="bnM">Message</label><textarea id="bnM" maxlength="5000" style="min-height:150px"></textarea></div><div><label for="bnF">Joindre un fichier (5 Mo au plus)</label><input type="file" id="bnF"></div><p class="small mute" style="margin:0">Il arrive dans sa boîte du site, avec une copie à son e-mail personnel. Dans cette copie, votre adresse personnelle est visible pour vous répondre.</p><p class="small" id="bnE" role="status" style="margin:0"></p><div class="row" style="gap:8px"><button class="btn">Envoyer</button><button class="btn ghost" type="button">Fermer</button></div></form>';
    document.body.append(dlg); dlg.querySelector('button[type=button]').onclick = () => dlg.close(); dlg.querySelector('form').onsubmit = e => { e.preventDefault(); envoie() };
    dlg.addEventListener('close', () => { if (C?.t) { clearTimeout(C.t); brouillon() } });
    dlg.addEventListener('input', e => { if (e.target.id === 'bnF') { $('#bnE').textContent = poids(e.target.files[0]); return } C.faits.clear(); $('#bnE').textContent = ''; clearTimeout(C.t); C.t = setTimeout(brouillon, 1500) });
  }
  const id = br || nid(), d = B.etat.br?.[id] || { vers, texte }; C = { B, id, faits: new Set(), t: 0 };
  $('#bnV').innerHTML = pour(B.cle).map(([v, n]) => `<option value="${esc(v)}">${esc(n)}</option>`).join(''); if (d.vers) $('#bnV').value = d.vers; if ($('#bnV').selectedIndex < 0) $('#bnV').selectedIndex = 0;
  $('#bnO').value = d.objet || ''; $('#bnM').value = d.texte || ''; $('#bnF').value = ''; $('#bnE').textContent = ''; dlg.showModal(); $('#bnO').focus();
}
async function brouillon() {
  const c = C, objet = $('#bnO').value, texte = $('#bnM').value; c.t = 0; const plein = objet.trim() || texte.trim();
  await c.B.garde(c.id, plein && { vers: $('#bnV').value, objet, texte, at: Date.now() }).then(() => { if (C === c && plein && !$('#bnE').textContent) $('#bnE').textContent = 'Brouillon enregistré à ' + quand(Date.now()) + ($('#bnF').files[0] ? ', sans le fichier joint.' : '.') }).catch(() => {});
}
async function envoie() {
  const c = C, E = $('#bnE'), b = dlg.querySelector('.btn'), objet = $('#bnO').value.trim(), texte = $('#bnM').value.trim(), f = $('#bnF').files[0], v = $('#bnV').value;
  if (!objet || !texte) { E.textContent = 'Écrivez l\'objet et le message.'; return } if (E.textContent = poids(f)) return;
  clearTimeout(c.t); c.t = 0; b.disabled = true; const P = v === '*' ? pour(c.B.cle).filter(([k]) => k[0] === 'u').map(([k]) => k) : [v]; let r, sans = 0, ko;
  for (const k of P) { if (c.faits.has(k)) continue; E.textContent = P.length > 1 ? 'Envoi… ' + (c.faits.size + 1) + ' sur ' + P.length : 'Envoi…'; try { r = await poste(c.B.cle, k, { objet, texte, f }); c.faits.add(k); if (!r?.ok) sans++ } catch (x) { console.warn('Messagerie', x); ko = x; break } }
  b.disabled = false;
  if (ko) { E.textContent = c.faits.size ? 'Parti pour ' + c.faits.size + ' sur ' + P.length + '. Cliquez encore sur Envoyer pour les autres.' : errTxt(ko); return }
  c.B.garde(c.id).catch(() => {}); dlg.close(); effAvis(P.length > 1 ? '✓ Envoyé à ' + P.length + ' étudiants' + (sans ? ', dont ' + sans + ' sans copie par e-mail.' : '.') : dit(r));
}

/* ---- les trois boîtes ---- */
document.head.insertAdjacentHTML('beforeend', '<style>#msgAnc{display:none}#menTabs [data-mt=not],#stuOn:not(.preview) #stuTabs [data-st=not]{display:none!important}.bt-no{grid-column:2/-1;min-width:0;display:none}.bt.note .bt-no{display:block}.bt.note :is(.bt-g,.bt-m){display:none!important}.bt-es{grid-column:2/-1;min-width:0;display:none;border:1px solid var(--line);border-radius:12px;padding:16px;background:var(--card)}.bt.esp:not(.note) .bt-es{display:block}.bt.esp :is(.bt-g,.bt-m){display:none!important}.bt-es h3,.esp-d h3{margin:0;overflow-wrap:anywhere}.esp-d .msgform label{display:grid;gap:6px}.esp-c{display:grid;gap:2px;width:100%;text-align:left;border:1px solid var(--line);border-radius:10px;background:var(--card);color:inherit;font:inherit;padding:10px 12px;margin:0 0 8px;cursor:pointer;overflow-wrap:anywhere}.esp-c:hover{border-color:var(--ink)}.esp-c.neuf{border-left:4px solid var(--acc)}.bt-d .esp-n{white-space:normal;overflow-wrap:anywhere;padding-left:20px}.bt-sep{padding:10px 10px 2px;font-weight:600}.bt-g{min-width:0}.bt-s{display:flex;flex-wrap:wrap;gap:4px 8px;align-items:center;margin:0 0 8px}.bt-i{display:grid;grid-template-columns:auto 1fr;align-items:start}.bt-i>.effc{margin:13px 0 0 10px}.bt-i>.effb{grid-column:2;justify-self:end;margin:0 10px 10px}.bub .effb{display:block;margin:8px 0 0 auto;padding:3px 8px;font-size:12px}.bt-h{display:flex;gap:10px;margin:0 0 12px}.bt-h input{flex:1;min-width:0}.bt-c{display:grid;grid-template-columns:170px minmax(200px,300px) 1fr;gap:14px;align-items:start}.bt-d{display:grid;gap:4px}.bt-d button{white-space:nowrap;text-align:left;border:0;background:none;color:inherit;font:inherit;padding:9px 10px;border-radius:9px;cursor:pointer}.bt-d button[aria-current]{background:var(--paper);font-weight:700}.bt-l{display:grid;gap:6px;max-height:600px;overflow:auto;align-content:start}.bt-i{border:1px solid var(--line);border-radius:10px;background:var(--card)}.bt-i>.effc+button{min-width:0;display:grid;gap:2px;width:100%;text-align:left;border:0;background:none;color:inherit;font:inherit;padding:10px 12px;cursor:pointer;overflow-wrap:anywhere}.bt-i.on{border-color:var(--acc)}.bt-i.neuf{border-left:4px solid var(--acc)}.bt-i b{font-weight:600}.bt-i.neuf b{font-weight:800}.bt-n{display:flex;justify-content:space-between;gap:8px}.bt-m{border:1px solid var(--line);border-radius:12px;padding:16px;background:var(--card);min-width:0}.bt-m h3{margin:0;overflow-wrap:anywhere}.bt-m h3+p{margin:2px 0 10px}.bt-a{gap:6px}.bt-m label{display:grid;gap:6px}.bt-r{display:none;margin-bottom:10px}@media(max-width:1100px){.bt-es{grid-column:1/-1}.bt-sep{align-self:center;padding:0 6px}.bt-d .esp-n{padding-left:10px}.bt-c{grid-template-columns:minmax(180px,260px) 1fr}.bt-no{grid-column:1/-1}.bt-d{grid-column:1/-1;display:flex;flex-wrap:wrap}}@media(max-width:800px){.bt-c{grid-template-columns:1fr}.bt-r{display:inline-flex}.bt.lit .bt-g,.bt:not(.lit) .bt-m{display:none}}</style>');
const stu = cree($('#bt-stu'), ['[data-nstu]'], true, () => markSeen()), men = cree($('#mt-msg'), ['[data-nmsg]'], true, () => renderMenNot()), adm = cree($('#bt-adm'), ['[data-nadm]']);
const cleMen = () => { const f = (isMentor() || mesAdm()) && espFiche(); return f ? 'm_' + f._id : '' };
men.notes.append($('#mt-not')); $('#mt-not').classList.remove('hide');
window.rjBoite = {
  fils: cheMentor => (cheMentor ? men : stu).lus(), // conversations de la boîte, null tant qu'elles ne sont pas arrivées
  poste: (vers, o) => poste('u_' + uid, vers, o).then(dit),
  // appelée quand une donnée ou la personne choisie change
  maj() { if (!uid) return; const p = !!viewAs; $('#bt-prive').classList.toggle('hide', !p); $('#bt-stu').classList.toggle('hide', p); (p ? $('#st-not') : stu.notes).append($('#notifList')); // l'aperçu d'un étudiant par l'équipe garde son onglet
   if (!p && $('#st-not').classList.contains('on')) showStu('not'); stu.ouvre('u_' + uid); men.ouvre(cleMen()); adm.ouvre(mesAdm() ? 'equipe' : '') },
  masque: () => men.cle ? men.masque() : {}, vu: () => men.etat.vu, garde: o => db.doc('boites/' + men.cle).set(o, { merge: true }), cle: () => men.cle,
  notes(cheMentor) { (cheMentor ? men : stu).voirNotes() }, accueil(cheMentor) { (cheMentor ? men : stu).accueil() }, compte(cheMentor, n) { (cheMentor ? men : stu).compte(n) },
  equipe(u) { if (msgAll[u]?.items?.length) adm.lit('msg_' + u); else compose({ B: adm, vers: 'u_' + u }) },
  lit(cheMentor, id) { (cheMentor ? men : stu).lit(id) },
  ecrire(vers, ou, texte) { const B = ou === 'p-mentor' ? men : ou === 'p-database' ? adm : stu; compose({ B, vers: vers === 'mentor' ? 'm_' + me.mentor : vers && 'u_' + vers, texte }) }
};
rjBoite.maj();
})();

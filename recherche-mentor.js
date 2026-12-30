/* Recherche dans l'Espace mentor : tableau de bord des travaux et recherche rapide.
   travaux/<id> { uid, f (fiche du mentor), src (p:<projet du laboratoire> ou l:<travail ajouté à la main>), vis 'mentors'|'public', + ce qui est montré } : lu par les mentors et l'équipe. Un travail privé n'y est pas.
   vitrine/<même id> { titre, genre, dom, resume, etape, etat, maj } : lu par tout le monde. Ni nom, ni compte, ni fiche : le lien avec le mentor reste dans travaux.
   data/users/<mentor>/travaux { items : travaux ajoutés à la main, veille : sujets suivis }. La barrière est dans firestore.rules. */
(() => {
const GENRES = ['Projet de recherche', 'Article', 'Ouvrage', 'Encadrement', 'Formation', 'Outil'], ETATS = ['En cours', 'En pause', 'Terminé'];
const PHASES = [['Conception', 0, 'Question, idées et cadrage'], ['Terrain et analyse', 3, 'Protocole, données et traitements'], ['Rédaction et diffusion', 6, 'Rapport, article ou soutenance']];
const PUB = ['titre', 'genre', 'dom', 'resume', 'etape', 'etat', 'maj'], NB = 7;
const phase = n => n >= 6 ? 2 : n >= 3 ? 1 : 0, jour = () => Math.floor(Date.now() / 864e5) * 864e5;
const hasard = () => [...crypto.getRandomValues(new Uint8Array(10))].map(x => x.toString(16).padStart(2, '0')).join('');
const montre = t => Object.fromEntries(PUB.map(k => [k, t[k]])), $r = s => document.querySelector(s);
const coupe = (t, n) => { t = String(t || '').trim(); return t.length > n ? t.slice(0, n - 1).trimEnd() + '…' : t };

/* ---------- cartes et chiffres, communs au mentor et au visiteur ---------- */
const barre = n => `<span class="rm-b" role="img" aria-label="${n} étapes sur ${NB}">${Array.from({ length: NB }, (_, i) => `<i${i < n ? ' class="on"' : ''}></i>`).join('')}</span>`;
const carte = (t, plus = '') => `<article class="rm-c"><div class="rm-g"><span>${esc(t.genre)}</span>${t.etat !== 'En cours' ? `<em>${esc(t.etat)}</em>` : ''}</div><h3>${esc(t.titre)}</h3>${t.dom ? `<p class="rm-d">${esc(t.dom)}</p>` : ''}${t.resume ? `<p class="rm-r">${esc(t.resume)}</p>` : ''}<div class="rm-p">${barre(t.etape)}<span>${t.etat === 'Terminé' ? 'Terminé' : PHASES[phase(t.etape)][0]}</span></div>${plus}</article>`;
function chiffres(L, mentors) {
  const act = L.filter(t => t.etat !== 'Terminé'), doms = new Set(L.map(t => t.dom).filter(Boolean)).size, pl = (n, s, p) => `<div><b>${n}</b><span>${n > 1 ? p : s}</span></div>`;
  return `<div class="rm-k">${pl(act.length, 'travail en cours', 'travaux en cours')}${pl(doms, 'domaine', 'domaines')}${mentors != null ? pl(mentors, 'encadreur', 'encadreurs') : L.length > act.length ? pl(L.length - act.length, 'travail terminé', 'travaux terminés') : ''}</div>
  <div class="rm-ph">${PHASES.map(([n, , d], i) => { const c = act.filter(t => phase(t.etape) === i).length; return `<div><div class="rm-pt"><b>${n}</b><span>${c}</span></div><div class="rm-pb"><i style="width:${act.length ? c / act.length * 100 : 0}%"></i></div><p>${d}</p></div>` }).join('')}</div>`;
}

/* ---------- visiteur : une seule lecture, aucune écoute ---------- */
async function publique(box) {
  if (!box) return; try { await ready } catch { }
  let L; try { if (!db) return; L = docs(await db.collection('vitrine').orderBy('maj', 'desc').limit(60).get()) } catch (x) { console.warn('Vitrine', x); return }
  box.innerHTML = L.length ? `<section class="rm" aria-labelledby="rmPubT"><h2 id="rmPubT">Nos recherches en cours</h2>${chiffres(L)}<div class="rm-l">${L.map(t => carte(t)).join('')}</div></section>` : '';
}

/* ---------- données du mentor ---------- */
let T = null, off = null, priv = { items: [], veille: [] }, privOk = false, projets = null, ouvert = '', filtre = '', dit = {}, brouillon = null;
const moi = () => esp(), miens = () => (T || []).filter(t => t.uid === moi()), parSrc = s => miens().find(t => t.src === s);
const privDoc = () => db.doc('data/users/' + moi() + '/travaux');
const etapes = P => { try { return RLSTG.filter(s => s[2](P)).length } catch { return 0 } };
const deProjet = P => ({ src: 'p:' + P.id, titre: P.titre || 'Projet sans titre', genre: 'Projet de recherche', dom: typeof DOMT !== 'undefined' && DOMT[P.dom] ? DOMT[P.dom][1] : '', resume: P.question || '', etape: etapes(P), etat: ETATS.includes(P.statut) ? P.statut : 'En cours' });
async function charge() {
  if (!db || !moi()) return;
  if (!off) off = db.collection('travaux').limit(300).onSnapshot(s => { T = docs(s); rend() }, x => { console.warn('Travaux', x); T = T || []; dit.tab = 'Le tableau commun ne répond pas pour le moment.'; rend() });
  if (!privOk) { try { const s = await privDoc().get(); priv = { items: [], veille: [], ...(s.exists ? s.data() : {}) }; privOk = true } catch (x) { console.warn('Travaux privés', x) } }
  const idx = await rlGet('rlidx'); if (!Array.isArray(idx?.items)) { projets = projets || []; rend(); return }
  const L = []; for (const it of idx.items.slice(0, 20)) { const deja = projets?.find(p => p.src === 'p:' + it.id && p._maj === it.maj); if (deja) { L.push(deja); continue } const P = RL.P?.id === it.id ? RL.P : await rlGet('rlp_' + it.id); if (P) L.push({ ...deProjet(rlNorm({ ...P })), _maj: it.maj }) }
  projets = L; rend(); for (const p of L) suit(p);
}
const liste = () => [...(projets || []), ...priv.items.map(i => ({ ...i, src: 'l:' + i.id }))];

/* l'avancement d'un projet déjà affiché suit le laboratoire ; le titre et le texte choisis par le mentor ne bougent pas */
async function suit(p) { const t = parSrc(p.src); if (!t || t.etape === p.etape && t.etat === p.etat) return; try { await ecrit({ ...t, etape: p.etape, etat: p.etat }, t._id, t.vis) } catch (x) { console.warn('Avancement', x) } }
async function ecrit(o, id, vis) {
  const b = db.batch(), d = { titre: coupe(o.titre, 140), genre: GENRES.includes(o.genre) ? o.genre : GENRES[0], dom: coupe(o.dom, 80), resume: coupe(o.resume, 300), etape: Math.max(0, Math.min(NB, o.etape | 0)), etat: o.etat, maj: jour() }, v = db.doc('vitrine/' + id);
  b.set(db.doc('travaux/' + id), { ...d, uid: moi(), f: espFiche()?._id || '', src: o.src, vis }); if (vis === 'public') b.set(v, d); else if ((T || []).find(t => t._id === id)?.vis === 'public') b.delete(v);
  await b.commit();
}
async function retire(t) { const b = db.batch(); if (t.vis === 'public') b.delete(db.doc('vitrine/' + t._id)); b.delete(db.doc('travaux/' + t._id)); await b.commit() }
{ const s0 = rlSaveNow; rlSaveNow = async function () { await s0(); const P = RL.P; if (P && T && miens().length) suit(deProjet(P)) };
  const d0 = rlDelDoc; rlDelDoc = async function (n) { await d0(n); if (!/^rlp_/.test(n) || !T) return; const t = parSrc('p:' + n.slice(4)); if (t) retire(t).catch(x => console.warn('Retrait', x)) } }

/* Avant l'affichage public : nom d'un mentor ou d'un étudiant, e-mail, téléphone. Nom entier : refusé. Un seul mot du nom : à confirmer. */
function verifie(txt) {
  if (/[^\s@]+@[^\s@]+\.\w+/.test(txt)) return { non: 'une adresse e-mail' }; if (/(?:\d[ .-]?){8,}/.test(txt)) return { non: 'un numéro de téléphone' };
  const mots = s => norm(String(s || '')).split(/[^a-z0-9]+/).filter(w => w.length > 2), dans = new Set(mots(txt)), propre = new Set((txt.match(/\p{Lu}[\p{L}]+/gu) || []).map(norm));
  let peut = ''; for (const n of [...mentors.map(m => m.nom), ...Object.values(mesMem).map(m => m?.nom), ...(isAdmin ? members.map(m => m.nom) : [])]) { const M = mots(n), k = M.filter(w => dans.has(w)); if (M.length > 1 && k.length > 1) return { non: 'le nom « ' + n + ' »' }; const u = k.find(w => w.length > 3 && propre.has(w)); if (u && !peut) peut = u }
  return peut ? { peut } : null;
}

/* ---------- tableau de bord ---------- */
const VIS = [['', '🔒 Privé'], ['mentors', '👥 Encadreurs'], ['public', '🌍 Public']];
const ligne = o => { const t = parSrc(o.src), v = t?.vis || '', s = esc(o.src);
  return `<div class="rm-m" data-src="${s}"><div class="rm-mi"><b>${esc(t?.titre || o.titre)}</b><span class="small mute">${esc(o.genre)}${o.etat !== 'En cours' ? ' · ' + esc(o.etat) : ''}</span>${barre(o.etape)}</div>
  <div class="rm-v" role="group" aria-label="Qui voit ce travail">${VIS.map(([k, l]) => `<button type="button" data-vis="${k}" aria-pressed="${v === k}">${l}</button>`).join('')}</div>
  <div class="rm-a">${o.src[0] === 'p' ? `<button type="button" class="btn ghost sm" data-ouvre>Ouvrir</button>${v ? '<button type="button" class="btn ghost sm" data-texte>Texte affiché</button>' : ''}` : `<button type="button" class="btn ghost sm" data-modif>Modifier</button>`}</div>
  <span class="small rm-s" role="status">${esc(dit[o.src] || '')}</span>${ouvert === o.src ? form(o, t) : ''}</div>` };
const champ = (k, l, h) => `<div><label for="rmf_${k}">${l}</label>${h}</div>`, opt = (L, v) => L.map(x => `<option${x === v ? ' selected' : ''}>${esc(x)}</option>`).join('');
/* un formulaire pour les deux usages : le texte montré d'un travail, ou un travail ajouté à la main */
function form(o, t) { const b = brouillon, main = o.src[0] === 'l', pub = b.vis === 'public';
  return `<form class="rm-f" novalidate><div>${champ('titre', 'Titre', `<input id="rmf_titre" name="titre" maxlength="140" value="${esc(b.titre)}">`)}
  <div class="rm-2">${main ? champ('genre', 'Type', `<select id="rmf_genre" name="genre">${opt(GENRES, b.genre)}</select>`) : ''}${champ('dom', 'Domaine', `<input id="rmf_dom" name="dom" maxlength="80" value="${esc(b.dom)}" placeholder="Ex. : Génie civil">`)}
  ${main ? champ('etape', 'Où en est-il ?', `<select id="rmf_etape" name="etape">${PHASES.map(([n], i) => `<option value="${[1, 4, 6][i]}"${phase(b.etape) === i ? ' selected' : ''}>${n}</option>`).join('')}</select>`) + champ('etat', 'État', `<select id="rmf_etat" name="etat">${opt(ETATS, b.etat)}</select>`) : ''}</div>
  ${champ('resume', 'En une phrase (facultatif)', `<textarea id="rmf_resume" name="resume" maxlength="300" rows="2">${esc(b.resume)}</textarea>`)}
  <div class="row" style="gap:8px;margin-top:12px"><button class="btn sm" type="submit">${b.vis === 'public' ? b.sur ? 'Afficher quand même' : 'Afficher au public' : b.vis === 'mentors' ? 'Montrer aux encadreurs' : 'Enregistrer'}</button><button class="btn ghost sm" type="button" data-annule>Annuler</button>${main && !b.neuf ? '<button class="btn ghost sm" type="button" data-suppr>Supprimer</button>' : ''}<span class="small err" data-err role="status">${esc(b.err || '')}</span></div></div>
  <div class="rm-ap"><p class="small mute">${pub ? 'Ce que le public voit, sans votre nom' : b.vis === 'mentors' ? 'Ce que les encadreurs voient, avec votre nom' : 'Aperçu, visible par vous seul'}</p><div data-ap>${carte(b)}</div></div></form>` }
function rendTab(box) {
  const M = liste(), A = (T || []).filter(t => !filtre || t.genre === filtre).sort((a, b) => b.maj - a.maj), nomDe = t => mentors.find(m => m._id === t.f)?.nom || mentors.find(m => m.uid === t.uid)?.nom || 'Encadreur', G = [...new Set((T || []).map(t => t.genre))], neuf = ouvert === 'l:neuf';
  box.innerHTML = `<div class="rm"><h2>Travaux de l'équipe</h2>${T === null ? '<p class="mute">Chargement…</p>' : T.length ? chiffres(T, new Set(T.map(t => t.uid)).size) : ''}${dit.tab ? `<p class="small err">${esc(dit.tab)}</p>` : ''}
  <div class="rm-h"><h3>Mes travaux</h3><button type="button" class="btn sm" data-plus>+ Ajouter un travail</button></div><p class="small mute" style="margin:0 0 10px">Tout est privé au départ. Vous choisissez, travail par travail, qui le voit.</p>
  ${neuf ? `<div class="rm-m" data-src="l:neuf">${form({ src: 'l:neuf' })}</div>` : ''}${projets === null ? '<p class="mute">Chargement…</p>' : M.map(ligne).join('') || (neuf ? '' : '<p class="mute">Aucun travail pour le moment. Créez un projet dans le Laboratoire ou ajoutez un travail ici.</p>')}
  <div class="rm-h"><h3>Sur quoi les encadreurs travaillent</h3>${G.length > 1 ? `<div class="rm-v" role="group" aria-label="Filtrer par type">${['', ...G].map(g => `<button type="button" data-filtre="${esc(g)}" aria-pressed="${g === filtre}">${esc(g || 'Tout')}</button>`).join('')}</div>` : ''}</div>
  ${A.length ? `<div class="rm-l">${A.map(t => carte(t, `<p class="rm-q"><b>${esc(nomDe(t))}</b><span>${t.vis === 'public' ? '🌍 Public' : '👥 Encadreurs'}</span></p>`)).join('')}</div>` : T ? '<p class="mute">Rien n\'est encore partagé. Le premier travail montré aux encadreurs ou au public apparaîtra ici.</p>' : ''}</div>`;
}
const ouvreForm = (o, vis, plus) => { const t = parSrc(o.src); brouillon = { ...o, ...(t && o.src[0] === 'p' ? { titre: t.titre, dom: t.dom, resume: t.resume } : {}), vis, ...plus }; ouvert = o.src; rend(); $r('#rmf_titre')?.focus() };
const ferme = () => { ouvert = ''; brouillon = null; rend() };
async function sauvePriv(fn) { if (!privOk) throw new Error('Vos travaux ne sont pas encore chargés, réessayez.'); const ref = privDoc(); priv = await db.runTransaction(async tx => { const s = await tx.get(ref), d = { items: [], veille: [], ...(s.exists ? s.data() : {}) }; fn(d); tx.set(ref, d); return d }) }

async function clicTab(e) {
  let b; if (b = e.target.closest('[data-filtre]')) { filtre = b.dataset.filtre; rend(); return }
  if (e.target.closest('[data-plus]')) { dit = {}; ouvreForm({ src: 'l:neuf', titre: '', genre: 'Article', dom: '', resume: '', etape: 1, etat: 'En cours' }, '', { neuf: 1 }); return }
  const d = e.target.closest('[data-src]'); if (!d) return; const src = d.dataset.src, o = liste().find(x => x.src === src);
  if (e.target.closest('[data-annule]')) { ferme(); return } if (!o) return; const t = parSrc(src);
  if (e.target.closest('[data-ouvre]')) { mTab('x-laboratory'); if (RL.P?.id !== src.slice(2)) { if (RL.P) await rlSaveNow(); await rlOpenId(src.slice(2)) } labGo('home'); return }
  if (e.target.closest('[data-modif]')) { ouvreForm(o, t?.vis || ''); return } if (e.target.closest('[data-texte]')) { ouvreForm(o, t.vis); return }
  if (b = e.target.closest('[data-suppr]')) { if (b.dataset.c !== '1') { b.dataset.c = '1'; b.textContent = 'Confirmer'; return } try { if (t) await retire(t); await sauvePriv(p => { p.items = p.items.filter(x => x.id !== src.slice(2)) }); ferme() } catch (x) { brouillon.err = 'Suppression impossible, réessayez.'; rend() } return }
  if (b = e.target.closest('[data-vis]')) { const v = b.dataset.vis; if (v === (t?.vis || '')) return; dit = {};
    if (v === 'public' || v === 'mentors' && !t) { ouvreForm(o, v); return }
    try { if (v) await ecrit(t, t._id, v); else await retire(t); dit[src] = v ? '✓ Retiré du public, visible par les encadreurs.' : '✓ Redevenu privé.'; if (ouvert === src) ferme() } catch (x) { console.warn('Visibilité', x); dit[src] = 'Changement impossible, réessayez.' } rend() }
}
async function envoieTab(e) { e.preventDefault(); const b = brouillon, dire = m => { b.err = m; rend() }; lit(e.target); if (!b.titre) { dire('Écrivez un titre.'); return }
  if (b.vis === 'public') { const q = verifie([b.titre, b.dom, b.resume].join(' \n ')); if (q?.non) { b.sur = 0; dire('Retirez ' + q.non + ' : un visiteur ne doit voir aucun nom.'); return } if (q?.peut && b.sur !== q.peut) { b.sur = q.peut; dire('« ' + q.peut + ' » est aussi le nom d\'une personne du site. Vérifiez le texte.'); return } }
  const bt = e.target.querySelector('[type=submit]'); bt.disabled = true; let src = b.src;
  try { if (src[0] === 'l') { const id = b.neuf ? nid() : src.slice(2), it = { id, titre: b.titre, genre: b.genre, dom: b.dom, resume: b.resume, etape: b.etape, etat: b.etat }; await sauvePriv(p => { const i = p.items.findIndex(x => x.id === id); if (i < 0) p.items.unshift(it); else p.items[i] = it }); src = 'l:' + id }
    if (b.vis) await ecrit({ ...b, src }, parSrc(src)?._id || hasard(), b.vis); dit = { [src]: b.vis === 'public' ? '✓ Affiché au public, sans votre nom.' : b.vis ? '✓ Visible par les encadreurs.' : '✓ Enregistré, privé.' }; ferme() } catch (x) { console.warn('Travail', x); dire('Enregistrement impossible, réessayez.') } }
const lit = f => { for (const k of ['titre', 'genre', 'dom', 'resume', 'etat']) if (f.elements[k]) brouillon[k] = f.elements[k].value.trim(); if (f.elements.etape) brouillon.etape = +f.elements.etape.value };

/* ---------- recherche rapide ---------- */
const S = { q: '', y: '', oa: false, tri: 'pert', n: 0, L: [], page: 1, src: {}, titre: '' };
const nette = h => { const d = new DOMParser().parseFromString(String(h || ''), 'text/html'); return (d.body.textContent || '').replace(/\s+/g, ' ').trim() }, sur = u => /^https?:\/\//i.test(u || '') ? u : '';
const doiNu = d => String(d || '').replace(/^https?:\/\/(dx\.)?doi\.org\//i, '').toLowerCase(), cle = t => norm(nette(t)).replace(/[^\p{L}\p{N}]+/gu, '').slice(0, 90);
const nomApa = (p, f) => f ? f + (p ? ', ' + p.split(/[\s-]+/).filter(Boolean).map(x => x[0].toUpperCase() + '.').join(' ') : '') : p;
const propre = n => n && n === n.toUpperCase() ? n.toLowerCase().replace(/(^|[\s'-])\p{L}/gu, c => c.toUpperCase()) : n; // noms tout en capitales
const nomLibre = n => { const M = String(n || '').trim().split(/\s+/); if (M.length < 2) return M[0] || ''; let i = M.length - 1; while (i > 1 && /^(de|du|des|da|di|van|von|der|den|la|le|el|al|ben)$/i.test(M[i - 1])) i--; return nomApa(M.slice(0, i).join(' '), M.slice(i).join(' ')) };
const resumeOA = x => { if (!x) return ''; const W = []; for (const k in x) for (const p of x[k]) W[p] = k; return W.join(' ') };
const TY = { article: 'article', review: 'article', preprint: 'article', book: 'livre', 'book-chapter': 'chapitre', dissertation: 'these', report: 'rapport', 'journal-article': 'article', monograph: 'livre', ART: 'article', COMM: 'article', OUV: 'livre', COUV: 'chapitre', THESE: 'these', HDR: 'these', MEM: 'these', REPORT: 'rapport' };
const lire = {
  oa: w => ({ titre: nette(w.display_name), aut: (w.authorships || []).map(a => nomLibre(a.author?.display_name)).filter(Boolean), an: w.publication_year, rev: w.primary_location?.source?.display_name || '', doi: doiNu(w.doi), pdf: sur(w.best_oa_location?.pdf_url), libre: !!w.open_access?.is_oa, lien: sur(w.doi) || sur(w.primary_location?.landing_page_url), cit: w.cited_by_count, res: nette(resumeOA(w.abstract_inverted_index)), type: TY[w.type] || 'article', oa: String(w.id || '').split('/').pop(), vol: w.biblio?.volume, num: w.biblio?.issue, pg: [w.biblio?.first_page, w.biblio?.last_page].filter(Boolean).join('-') }),
  hal: d => ({ titre: nette([].concat(d.title_s)[0]), aut: (d.authFullName_s || []).map(nomLibre), an: d.producedDateY_i, rev: d.journalTitle_s || '', doi: doiNu(d.doiId_s), pdf: sur(d.fileMain_s), libre: !!d.fileMain_s, lien: sur(d.uri_s), res: nette([].concat(d.abstract_s || '')[0]), type: TY[d.docType_s] || 'article' }),
  th: t => ({ titre: nette(t.titrePrincipal), aut: (t.auteurs || []).map(a => nomApa(a.prenom, propre(a.nom))), an: +(String(t.dateSoutenance || '').match(/\d{4}/) || [''])[0] || '', rev: t.etabSoutenanceN || '', doi: doiNu(t.doi), lien: /^[\w-]+$/.test(t.id || '') ? 'https://theses.fr/' + t.id : '', type: 'these' }),
  cr: w => ({ titre: nette([].concat(w.title || '')[0]), aut: (w.author || []).map(a => nomApa(a.given, a.family || a.name)), an: w.issued?.['date-parts']?.[0]?.[0], rev: [].concat(w['container-title'] || '')[0] || '', doi: doiNu(w.DOI), lien: w.DOI ? 'https://doi.org/' + w.DOI : '', cit: w['is-referenced-by-count'], res: nette(w.abstract), type: TY[w.type] || 'article' })
};
const va = async u => { const r = await fetch(u, { signal: AbortSignal.timeout(15000) }); if (!r.ok) throw new Error(r.status); return r.json() }, E = encodeURIComponent;
const OAU = 'https://api.openalex.org/works?per-page=20&select=id,doi,display_name,publication_year,authorships,primary_location,best_oa_location,open_access,cited_by_count,type,biblio,abstract_inverted_index';
const triOA = t => t === 'cit' ? '&sort=cited_by_count:desc' : t === 'neuf' ? '&sort=publication_date:desc' : '';
const oaF = s => [s.y && `from_publication_date:${s.y}-01-01`, `to_publication_date:${new Date().toISOString().slice(0, 10)}`, s.oa && 'is_oa:true'].filter(Boolean);
const BASES = {
  oa: ['OpenAlex', async s => { const f = '&filter=' + oaF(s).join(','); try { const j = await va(OAU + '&page=' + s.page + '&search=' + E(s.q) + f + triOA(s.tri)); return [j.results.map(lire.oa), j.meta?.count] } catch (x) { if (s.oa) throw x; const j = await va('https://api.crossref.org/works?rows=20&offset=' + (s.page - 1) * 20 + '&query.bibliographic=' + E(s.q) + (s.y ? '&filter=from-pub-date:' + s.y : '') + (s.tri === 'cit' ? '&sort=is-referenced-by-count&order=desc' : s.tri === 'neuf' ? '&sort=published&order=desc' : '')); return [j.message.items.map(lire.cr), j.message['total-results']] } }],
  hal: ['HAL', async s => { const j = await va('https://api.archives-ouvertes.fr/search/?wt=json&rows=10&start=' + (s.page - 1) * 10 + '&fl=title_s,authFullName_s,producedDateY_i,journalTitle_s,doiId_s,uri_s,fileMain_s,abstract_s,docType_s&q=' + E(mots(s.q).join(' AND ')) + (s.y ? '&fq=' + E(`producedDateY_i:[${s.y} TO *]`) : '') + (s.oa ? '&fq=submitType_s:file' : '') + (s.tri === 'neuf' ? '&sort=' + E('producedDateY_i desc') : '')); return [j.response.docs.map(lire.hal), j.response.numFound] }],
  th: ['theses.fr', async s => { if (s.oa || s.tri === 'cit') return [[], 0]; const j = await va('https://theses.fr/api/v1/theses/recherche/?nombre=10&debut=' + (s.page - 1) * 10 + '&q=' + E(mots(s.q).join(' ')) + (s.tri === 'neuf' ? '&tri=dateDesc' : '')); return [j.theses.filter(t => t.status === 'soutenue' || t.dateSoutenance).map(lire.th).filter(t => !s.y || t.an >= +s.y), j.totalHits] }]
};
const mots = q => String(q).replace(/[^\p{L}\p{N}'’\s]+/gu, ' ').split(/[\s'’]+/).filter(w => w.length > 1 && !/^(le|la|les|de|du|des|et|en|un|une|au|aux|sur|dans|par|pour|the|of|and|in|on|for|or|and|not)$/i.test(w));

/* un même texte trouvé dans plusieurs bases n'apparaît qu'une fois, avec les informations réunies */
function reunit(R, tri) { const L = []; const vu = new Map();
  for (const [k, A] of Object.entries(R)) A.forEach((w, i) => { if (!w.titre) return; const ks = [w.doi && 'd' + w.doi, cle(w.titre).length > 14 && 't' + cle(w.titre)].filter(Boolean), d = ks.map(x => vu.get(x)).find(Boolean), pts = 1 / (i + (k === 'oa' ? 6 : 8));
    if (d) { for (const c of ['pdf', 'res', 'doi', 'rev', 'lien', 'oa', 'cit', 'vol', 'num', 'pg']) if (!d[c] && w[c]) d[c] = w[c]; d.libre ||= w.libre; if (!d.bases.includes(k)) d.bases.push(k); d.pts += pts; ks.forEach(x => vu.set(x, d)) } else { const n = { ...w, bases: [k], pts }; L.push(n); ks.forEach(x => vu.set(x, n)) } });
  return L.sort(tri === 'cit' ? (a, b) => (b.cit || 0) - (a.cit || 0) : tri === 'neuf' ? (a, b) => (b.an || 0) - (a.an || 0) || b.pts - a.pts : (a, b) => b.pts - a.pts) }
let R = {};
async function cherche(suite) { const n = ++S.n; if (suite) S.page++; else { S.page = 1; R = {} } S.titre = ''; S.src = {}; for (const k in BASES) S.src[k] = '…'; const s = { ...S }; rendRes(); litNous();
  await Promise.all(Object.entries(BASES).map(async ([k, [, f]]) => { let A = [], c; try { [A, c] = await f(s) } catch (x) { console.warn('Recherche', k, x); c = null } if (n !== S.n) return; R[k] = [...(R[k] || []), ...A]; S.src[k] = c; S.L = reunit(R, S.tri); rendRes() })) }
async function lies(w, quoi) { const n = ++S.n, F = { cites: 'cites:', refs: 'cited_by:', proches: 'related_to:' }, N = { cites: 'Ils citent', refs: 'Cités par', proches: 'Proches de' }; S.titre = N[quoi] + ' « ' + coupe(w.titre, 90) + ' »'; S.src = { oa: '…' }; S.L = []; rendRes(); $r('#rmRes')?.scrollIntoView({ block: 'start' });
  let c = null, A = []; try { const j = await va(OAU + '&filter=' + F[quoi] + w.oa + (quoi === 'proches' ? '' : '&sort=cited_by_count:desc')); A = j.results.map(lire.oa); c = j.meta?.count } catch (x) { console.warn('Liés', x) } if (n !== S.n) return; S.src = { oa: c }; S.L = reunit({ oa: A }, quoi === 'proches' ? 'pert' : 'cit'); rendRes() }

const dejaRef = w => refs.find(r => w.doi && doiNu(r.doi) === w.doi || cle(r.titre) === cle(w.titre)), dejaPrj = w => RL.P?.sources.some(s => w.doi && doiNu(s.lien) === w.doi || cle(s.titre) === cle(w.titre));
const enRef = w => ({ type: w.type, auteurs: w.aut.join('; '), annee: String(w.an || ''), titre: w.titre, source: w.type === 'these' || w.type === 'livre' ? '' : w.rev, editeur: w.type === 'these' || w.type === 'livre' ? w.rev : '', volume: w.vol || '', numero: w.num || '', pages: w.pg || '', doi: w.doi ? 'https://doi.org/' + w.doi : w.lien || '', tags: '', statut: 'À lire', notes: '' });
const resu = (w, i) => `<article class="rm-w" data-w="${i}"><h4>${w.lien ? `<a href="${esc(w.lien)}" target="_blank" rel="noopener">${esc(w.titre)}</a>` : esc(w.titre)}</h4><p class="small mute">${esc(w.aut.slice(0, 4).join(' ; ') + (w.aut.length > 4 ? ' et al.' : ''))}${w.an ? ' (' + esc(w.an) + ')' : ''}${w.rev ? ' · ' + esc(w.rev) : ''}${w.cit ? ' · cité ' + esc(w.cit) + ' fois' : ''}</p>${w.res ? `<details><summary>Résumé</summary><p class="small">${esc(coupe(w.res, 1800))}</p></details>` : ''}
  <div class="row" style="gap:6px">${w.pdf ? `<a class="btn navy sm" href="${esc(w.pdf)}" target="_blank" rel="noopener">Lire le PDF</a>` : ''}<button type="button" class="btn ghost sm" data-ref ${dejaRef(w) ? 'disabled>✓ Dans ma bibliothèque' : '>+ Ma bibliothèque'}</button>${RL.P ? `<button type="button" class="btn ghost sm" data-prj title="${esc(RL.P.titre)}" ${dejaPrj(w) ? 'disabled>✓ Dans le projet' : '>+ Projet actif'}</button>` : ''}<button type="button" class="btn ghost sm" data-cite>Citer</button>${w.oa ? `<select data-lies aria-label="Articles liés à ${esc(coupe(w.titre, 60))}"><option value="">Articles liés</option><option value="proches">Proches</option><option value="refs">Ses références</option><option value="cites">Ceux qui le citent</option></select>` : ''}<span class="small" data-dit role="status"></span></div></article>`;

/* ce que le mentor et le site ont déjà. Bibliothèque et publications ne se chargent d'habitude qu'à l'ouverture de leur page : une lecture ici, à la première recherche. */
let nousLu = 0; const ici = { bib: [], pubs: [] }, dBib = () => bib.length ? bib : ici.bib, dPubs = () => pubs.length ? pubs : ici.pubs;
async function litNous() { if (nousLu) return; nousLu = 1; const f = async (c, a) => { if (a.length) return; try { ici[c === 'library' ? 'bib' : 'pubs'] = docs(await db.collection(c).get()) } catch (x) { nousLu = 0; console.warn('Site', c, x) } }; await Promise.all([f('library', bib), f('pubs', pubs)]); rendRes() }
function chezNous(q) { const M = mots(norm(q)); if (!M.length) return []; const va = (...t) => { const x = norm(t.filter(Boolean).join(' ')); return M.every(m => x.includes(m)) };
  return [['Mes références', refs.filter(r => va(r.titre, r.auteurs, r.source, r.tags, r.notes, r.annee)).map(r => [r.titre, r.auteurs, 'ref|' + r.titre])],
    ['Mes fiches de lecture', fiches.filter(f => va(ficSrc(f), f.resume, f.concepts, f.citations, f.critique, f.lien)).map(f => [ficSrc(f), coupe(f.resume, 110), 'fic|' + f._id])],
    ['Mes projets', (projets || []).filter(p => va(p.titre, p.resume, p.dom)).map(p => [p.titre, p.dom, 'prj|' + p.src.slice(2)])],
    ['Cours et méthodologie', libDocs.filter(d => va(d.titre, d.categorie, d.description)).map(d => [d.titre, d.categorie, 'doc|' + d._id])],
    ['Bibliothèque du site', dBib().filter(b => va(b.titre, b.auteurs, b.discipline, b.description, b.type)).map(b => [b.titre, b.auteurs, 'bib|' + b.titre])],
    ['Publications et mémoires', dPubs().filter(p => va(p.titre, p.auteurs, p.resume, p.motscles, p.filiere, p.etab)).map(p => [p.titre, [p.auteurs, p.annee].filter(Boolean).join(' · '), 'pub|' + p._id])]].filter(g => g[1].length) }
function ouvreNous(k) { const i = k.indexOf('|'), t = k.slice(0, i), v = k.slice(i + 1), met = (s, x) => { const e = $r(s); if (e) { e.value = x; e.dispatchEvent(new Event('input')) } };
  if (t === 'ref') { mTab('outils'); met('#refQ', v) } else if (t === 'fic') { mTab('outils'); $r('#mt-bib [data-mbib="fic"]').open = true; openFic(fiches.find(f => f._id === v)) } else if (t === 'prj') { mTab('x-laboratory'); rlOpenId(v).then(() => labGo('home')) } else if (t === 'doc') openDoc(v); else if (t === 'bib') { mTab('x-library'); met('#bibQ', v) } else if (t === 'pub') { const p = dPubs().find(x => x._id === v); if (p) pubView(p) } }
function rendRes() { const b = $r('#rmRes'); if (!b) return; const enCours = Object.values(S.src).includes('…'), pannes = Object.keys(S.src).filter(k => S.src[k] === null).map(k => BASES[k][0]), tot = Object.values(S.src).reduce((a, c) => a + (+c || 0), 0), N = S.titre ? [] : chezNous(S.q), suivi = priv.veille.some(v => v.q === S.q), ouverts = new Set([...b.querySelectorAll('details[open][data-g]')].map(d => d.dataset.g));
  b.innerHTML = `${N.length ? `<div class="rm-n"><h3>Déjà chez vous et sur le site</h3>${N.map(([g, L]) => `<details data-g="${esc(g)}"${ouverts.has(g) ? ' open' : ''}><summary>${esc(g)} <span class="cnt">${L.length}</span></summary>${L.slice(0, 15).map(([t, s, k]) => `<button type="button" data-nous="${esc(k)}"><b>${esc(t)}</b>${s ? `<span class="small mute">${esc(s)}</span>` : ''}</button>`).join('')}</details>`).join('')}</div>` : ''}
  <div class="rm-h"><h3>${S.titre ? esc(S.titre) : 'Publications scientifiques'}</h3>${S.titre ? '<button type="button" class="btn ghost sm" data-retour>← Ma recherche</button>' : `<button type="button" class="btn ghost sm" data-suivre ${suivi ? 'disabled' : ''}>${suivi ? '✓ Sujet suivi' : '☆ Suivre ce sujet'}</button>`}</div>
  <p class="small mute" role="status">${enCours ? 'Recherche en cours…' : tot.toLocaleString('fr-FR') + ' résultat' + (tot > 1 ? 's' : '') + '.'}${pannes.length ? ` ${esc(pannes.join(' et '))} ne répond${pannes.length > 1 ? 'ent' : ''} pas pour le moment.` : ''}</p>
  ${S.L.map(resu).join('') || (enCours ? '' : '<p class="mute">Rien trouvé. Essayez moins de mots, ou les mêmes en anglais.</p>')}${!enCours && !S.titre && S.L.length && tot > S.L.length ? '<button type="button" class="btn ghost" data-suite>Voir plus</button>' : ''}` }
const veille = () => priv.veille.length ? `<div class="rm-ve"><span class="small mute">Sujets suivis</span>${priv.veille.map(v => `<span class="chipx"><button type="button" data-va="${esc(v.q)}">${esc(v.q)}</button><button type="button" data-oubli="${esc(v.q)}" aria-label="Ne plus suivre ${esc(v.q)}">✕</button></span>`).join('')}</div>` : '';
function rendCh(box) { if (box.querySelector('#rmQ')) { box.querySelector('[data-veille]').innerHTML = veille(); return }
  box.innerHTML = `<div class="rm"><h2>Recherche rapide</h2><form class="rm-q1" role="search"><input type="search" id="rmQ" aria-label="Chercher" placeholder="Sujet, titre, auteur ou DOI" value="${esc(S.q)}"><button class="btn" type="submit">Chercher</button></form>
  <div class="rm-o"><label>Depuis <input id="rmY" inputmode="numeric" maxlength="4" placeholder="année"></label><label><input type="checkbox" id="rmOa"> Texte gratuit seulement</label><label>Trier <select id="rmTri"><option value="pert">Pertinence</option><option value="cit">Les plus cités</option><option value="neuf">Les plus récents</option></select></label></div><div data-veille>${veille()}</div><div id="rmRes"><p class="mute">Une seule recherche regarde dans vos documents, le site, OpenAlex, HAL et theses.fr.</p></div></div>` }
function lance() { const q = $r('#rmQ').value.trim(); if (!q) { $r('#rmQ').focus(); return } S.q = q; S.y = ($r('#rmY').value.match(/^(1[89]|20)\d\d$/) || [''])[0]; S.oa = $r('#rmOa').checked; S.tri = $r('#rmTri').value; const d = q.match(/10\.\d{4,9}\/\S+/); if (d) { parDoi(doiNu(d[0])); return } cherche() }
async function parDoi(d) { const n = ++S.n; S.titre = 'DOI ' + d; S.src = { oa: '…' }; S.L = []; rendRes(); let A = [], c = null; try { A = [lire.oa(await va('https://api.openalex.org/works/doi:' + E(d)))]; c = 1 } catch { try { A = [lire.cr((await va('https://api.crossref.org/works/' + E(d))).message)]; c = 1 } catch { } } if (n !== S.n) return; S.src = { oa: c }; S.L = reunit({ oa: A }, 'pert'); rendRes() }
async function clicCh(e) { let b; if (b = e.target.closest('[data-nous]')) { ouvreNous(b.dataset.nous); return } if (e.target.closest('[data-suite]')) { cherche(true); return } if (e.target.closest('[data-retour]')) { cherche(); return }
  if (b = e.target.closest('[data-va]')) { $r('#rmQ').value = b.dataset.va; $r('#rmTri').value = 'neuf'; lance(); return }
  if (b = e.target.closest('[data-suivre],[data-oubli]')) { const q = b.dataset.oubli || S.q, plus = !b.dataset.oubli; b.disabled = true; try { await sauvePriv(p => { p.veille = p.veille.filter(v => v.q !== q); if (plus) p.veille = [{ q, at: Date.now() }, ...p.veille].slice(0, 12) }); rend(); if (S.q) rendRes() } catch (x) { console.warn('Suivi', x); b.disabled = false; b.textContent = 'Échec, réessayer' } return }
  const a = e.target.closest('[data-w]'); if (!a) return; const w = S.L[a.dataset.w], dis = a.querySelector('[data-dit]');
  if (b = e.target.closest('[data-ref]')) { b.disabled = true; try { await saveRef(enRef(w)); b.textContent = '✓ Dans ma bibliothèque' } catch (x) { console.warn('Référence', x); b.disabled = false; dis.textContent = 'Ajout impossible, réessayez.' } }
  else if (b = e.target.closest('[data-prj]')) { if (!RL.P || dejaPrj(w)) return; RL.P.sources.unshift({ id: nid(), titre: w.titre, aut: w.aut.slice(0, 20).join('; '), an: String(w.an || ''), src: w.rev, lien: w.doi ? 'https://doi.org/' + w.doi : w.lien || '', note: '', p: 2 }); fsRender(); rlTouch(); b.disabled = true; b.textContent = '✓ Dans le projet' }
  else if (e.target.closest('[data-cite]')) dis.textContent = await copyRich(apa(enRef(w))) ? '✓ Référence copiée.' : 'Copie refusée par le navigateur.' }

/* ---------- branchement ---------- */
let onglet = '';
function rend() { const box = $r('#mt-rec'); if (!box || !onglet) return; if (onglet === 'rec') { const f = document.activeElement, id = box.contains(f) && f.id, p = id && f.selectionStart; if (ouvert && brouillon && box.querySelector('.rm-f') && box.querySelector('[data-src="' + CSS.escape(ouvert) + '"] .rm-f')) lit(box.querySelector('.rm-f')); rendTab(box); if (id) { const n = document.getElementById(id); n?.focus(); try { if (p != null) n.setSelectionRange(p, p) } catch { } } } else rendCh(box) }
function montreOnglet(t) { const box = $r('#mt-rec'), on = t === 'rec' || t === 'chr'; box.classList.toggle('hide', !on); if (!on) { onglet = ''; return } if (onglet !== t) box.innerHTML = ''; onglet = t; rend(); if (t === 'chr' && S.q) { $r('#rmY').value = S.y; $r('#rmOa').checked = S.oa; $r('#rmTri').value = S.tri; rendRes() } charge() }
{ const box = $r('#mt-rec'); box.addEventListener('click', e => (onglet === 'rec' ? clicTab : clicCh)(e)); box.addEventListener('submit', e => { if (onglet === 'rec') envoieTab(e); else { e.preventDefault(); lance() } });
  box.addEventListener('input', e => { const f = e.target.closest('.rm-f'); if (!f) return; lit(f); brouillon.sur = 0; brouillon.err = f.querySelector('[data-err]').textContent = ''; if (brouillon.vis === 'public') f.querySelector('[type=submit]').textContent = 'Afficher au public'; f.querySelector('[data-ap]').innerHTML = carte(brouillon) });
  box.addEventListener('change', e => { if (e.target.matches('[data-lies]') && e.target.value) lies(S.L[e.target.closest('[data-w]').dataset.w], e.target.value); else if (e.target.matches('#rmY,#rmOa,#rmTri') && S.q) lance() }) }

document.head.insertAdjacentHTML('beforeend', `<style>
.rm h2{margin:0 0 16px}.rm-h{display:flex;flex-wrap:wrap;gap:10px;justify-content:space-between;align-items:center;margin:30px 0 8px}.rm-h h3{margin:0}
.rm-k{display:flex;flex-wrap:wrap;gap:12px 44px;margin:0 0 18px}.rm-k div{display:flex;align-items:baseline;gap:10px}.rm-k b{font-size:38px;line-height:1}.rm-k span{color:var(--mute)}
.rm-ph{display:grid;gap:18px;grid-template-columns:repeat(auto-fit,minmax(min(100%,190px),1fr));padding:20px 22px;border-radius:18px;background:var(--paper);margin-bottom:22px}.rm-pt{display:flex;justify-content:space-between;gap:8px}.rm-pb{height:8px;border-radius:9px;background:var(--line);margin:8px 0;overflow:hidden}.rm-pb i{display:block;height:100%;background:var(--acc);border-radius:9px}.rm-ph p{margin:0;font-size:14px;color:var(--mute)}
.rm-l{display:grid;gap:16px;grid-template-columns:repeat(auto-fill,minmax(min(100%,270px),1fr))}.rm-c{display:flex;flex-direction:column;gap:8px;background:var(--card);border:1px solid var(--line);border-radius:18px;padding:20px;overflow-wrap:anywhere}.rm-c h3{margin:0;font-size:18px;line-height:1.3}.rm-c p{margin:0}.rm-g{display:flex;justify-content:space-between;gap:8px;font-size:13px;font-weight:600;color:var(--acc2)}.rm-g em{font-style:normal;color:var(--mute)}.rm-d{font-size:14px;color:var(--mute)}.rm-r{font-size:15px}
.rm-p{margin-top:auto;padding-top:8px;display:flex;flex-wrap:wrap;gap:6px 12px;align-items:center;font-size:13px;color:var(--mute)}.rm-b{display:inline-flex;gap:3px}.rm-b i{width:16px;height:6px;border-radius:4px;background:var(--line)}.rm-b i.on{background:var(--ok)}.rm-c .rm-q{display:flex;justify-content:space-between;gap:8px;border-top:1px solid var(--line);padding-top:10px;font-size:14px}
.rm-m{display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:8px 16px;align-items:center;padding:14px 0;border-bottom:1px solid var(--line)}.rm-mi{display:flex;flex-direction:column;gap:4px;align-items:flex-start;overflow-wrap:anywhere}.rm-s:empty{display:none}.rm-s,.rm-f{grid-column:1/-1}.rm-a{display:flex;gap:6px;justify-content:flex-end}
.rm-v{display:inline-flex;flex-wrap:wrap;gap:2px;padding:3px;border-radius:12px;background:var(--paper)}.rm-v button{border:0;background:transparent;color:var(--ink);font:500 14px Outfit,sans-serif;min-height:38px;padding:4px 11px;border-radius:9px;cursor:pointer}.rm-v button[aria-pressed=true]{background:light-dark(#0d1b42,#3a529f);color:#fff}
.rm-f{display:grid;gap:22px;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);padding:18px;border-radius:16px;background:var(--paper)}.rm-f label{margin-top:8px}.rm-2{display:grid;gap:0 12px;grid-template-columns:repeat(auto-fit,minmax(150px,1fr))}.rm-ap>p{margin:0 0 8px}
.rm-q1{display:flex;gap:8px}.rm-q1 input{flex:1;min-width:0}.rm-o{display:flex;flex-wrap:wrap;gap:8px 22px;align-items:center;margin:12px 0}.rm-o label{display:inline-flex;gap:8px;align-items:center;margin:0;font-size:15px;font-weight:500}.rm-o input:not([type=checkbox]){width:84px}.rm-o input[type=checkbox]{width:20px;height:20px;min-height:0;margin:0;accent-color:var(--acc)}.rm-o select{width:auto}
.rm-ve{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:0 0 12px}.rm-ve button{border:0;background:none;color:inherit;font:inherit;cursor:pointer;min-height:30px;padding:0 4px}
.rm-n{padding:16px 20px;border-radius:18px;background:var(--paper);margin:14px 0}.rm-n h3{margin:0 0 6px;font-size:17px}.rm-n summary{cursor:pointer;padding:8px 0;font-weight:600}.rm-n details button{display:flex;flex-direction:column;width:100%;text-align:left;border:0;border-top:1px solid var(--line);background:none;color:inherit;font:inherit;padding:9px 0;cursor:pointer}.rm-n details button:hover b{text-decoration:underline}
.rm-w{padding:18px 0;border-bottom:1px solid var(--line);overflow-wrap:anywhere}.rm-w h4{margin:0 0 4px;font-size:17px;line-height:1.35}.rm-w h4 a{color:var(--ink)}.rm-w p{margin:0 0 8px}.rm-w details{margin:0 0 10px}.rm-w summary{cursor:pointer;font-size:14px;font-weight:600}.rm-w select{width:auto;min-height:38px;padding:4px 10px;font-size:14px}
@media(max-width:820px){.rm-m{grid-template-columns:minmax(0,1fr)}.rm-a{justify-content:flex-start}.rm-f{grid-template-columns:minmax(0,1fr)}.rm-q1{flex-wrap:wrap}.rm-q1 input{flex-basis:100%}}
</style>`);
/* sujets suivis, partagés avec le bureau de recherche et la carte d'un domaine */
async function lisPriv() { if (!privOk) { const s = await privDoc().get(); priv = { items: [], veille: [], ...(s.exists ? s.data() : {}) }; privOk = true } }
const sujets = async () => { await lisPriv(); return priv.veille.map(v => v.q) }, suivre = async q => { await lisPriv(); await sauvePriv(p => { p.veille = [{ q, at: Date.now() }, ...p.veille.filter(v => v.q !== q)].slice(0, 12) }) };
window.rjRech = { publique, onglet: montreOnglet, sujets, suivre };
})();

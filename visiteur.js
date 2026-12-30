/* Ce que voit un visiteur : personne sans compte, ou compte sans accès (ni étudiant, ni mentor, ni équipe, ni stagiaire).
   Il voit toutes les sections, sans les exploiter : bases de données et liens vers les autres sites fermés, laboratoire à regarder sans résultat.
   siteCfg/access.use { laboratory, datahub, publications, library } : true = le responsable laisse les visiteurs utiliser la section.
   Les adresses fermées ne sont pas écrites dans la page (verrou() dans index.html). Le code du site reste public : c'est une règle d'usage, pas un secret.
   La page Espace mentor du visiteur (#p-vitrine) ne lit aucune fiche de mentor : aucun nom ne peut y paraître. */
(() => {
const TXT = {
  datahub: ['Ouvrir cette base', 'Les bases sur Haïti sont ouvertes à tout le monde. Les bases mondiales s\'ouvrent avec un accès.'],
  publications: ['Lire le texte intégral', 'Ce document se trouve sur un autre site. Le lien s\'ouvre avec un accès.'],
  library: ['Consulter cette ressource', 'Cette ressource se trouve sur un autre site. Le lien s\'ouvre avec un accès.'],
  laboratory: ['Utiliser le laboratoire', 'Vous pouvez visiter tous les espaces et tous les instruments. La saisie, les calculs et les résultats demandent un accès.'],
};
document.head.insertAdjacentHTML('beforeend', `<style>
body.vis [data-pj],body.vis #dhFavBtn,body:not(.vis) .vis-b{display:none!important}
#nav a.adm-only{display:none}
.vis-b{display:flex;flex-wrap:wrap;gap:12px 20px;align-items:center;justify-content:space-between;padding:16px 20px;margin:0 0 20px;border-radius:18px;background:light-dark(#fdeee9,#1a2350)}.vis-b p{margin:0;flex:1 1 300px}
body.vislab :is(#ssOut,#plRes,#plGraphC,#plOut,#crOut){position:relative;min-height:90px;max-height:340px;overflow:hidden;user-select:none;cursor:pointer}
body.vislab :is(#ssOut,#plRes,#plGraphC,#plOut,#crOut)>*{filter:blur(7px)}
body.vislab :is(#ssOut,#plRes,#plGraphC,#plOut,#crOut)::after{content:"🔒 Résultat visible avec un accès";position:absolute;inset:0;display:grid;place-items:center;text-align:center;font-weight:600;color:var(--ink);background:color-mix(in srgb,var(--card) 55%,transparent)}
#accD{border:0;border-radius:22px;padding:clamp(22px,4vw,34px);background:var(--card);color:var(--ink);width:min(480px,calc(100vw - 32px))}#accD::backdrop{background:rgba(6,12,34,.6)}#accD h2{margin:0 0 10px;font-size:26px}#accD .row{gap:10px;margin-top:20px}
.vt-hero .in{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:clamp(24px,5vw,72px);align-items:center}.vt-hero svg{width:100%;height:auto;padding:clamp(12px,2vw,24px);border-radius:24px;background:rgba(13,27,66,.82)}
.vt-ax{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,7fr);gap:24px clamp(24px,5vw,72px);align-items:center;padding:clamp(28px,4vw,52px) 0;border-top:1px solid var(--line)}.vt-ax:first-of-type{border-top:0}
.vt-ax h2{font-size:clamp(28px,3.4vw,44px);margin-bottom:.3em}.vt-ax ul{margin:14px 0 0;padding:0;list-style:none;display:grid;gap:10px}.vt-ax li{display:flex;gap:12px;align-items:flex-start}.vt-ax li .ic{width:22px;height:22px;color:var(--acc2);stroke-width:2.6;margin-top:2px}
.vt-f{border-radius:24px;padding:clamp(18px,2.4vw,30px);background:var(--paper)}
.vt-g{display:grid;gap:7px;font-size:14.5px}.vt-g>div{display:grid;grid-template-columns:minmax(0,190px) minmax(0,1fr);gap:12px;align-items:center}.vt-g i{display:block;height:18px;border-radius:6px;background:light-dark(#0d1b42,#5570c4);margin-left:calc(var(--a)*100%/24);width:calc(var(--n)*100%/24)}.vt-g .s2 i{background:var(--acc)}.vt-g .h{color:var(--mute);font-weight:600}.vt-g .h span:last-child{display:grid;grid-template-columns:1fr 1fr}
#hmStat ul,#vtStat ul{margin:0 auto}
.vt-p{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}.vt-p div{border-radius:16px;padding:18px;background:var(--card);border:1px solid var(--line)}.vt-p .ic{width:34px;height:34px;color:var(--acc2);margin-bottom:10px}.vt-p b{display:block;font-size:18px}.vt-p span{color:var(--mute);font-size:15px}
.vt-pr>div{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:20px;margin-top:28px}.vt-pr section{border-radius:24px;padding:clamp(18px,2.4vw,28px);background:var(--paper)}.vt-pr h3{margin:0 0 18px;color:var(--acc2)}.vt-pr ol{list-style:none;margin:0;padding:0;display:grid;gap:18px}.vt-pr li{display:grid;grid-template-columns:36px minmax(0,1fr);gap:14px}.vt-pr li>b{width:36px;height:36px;border-radius:50%;display:grid;place-items:center;background:light-dark(#0d1b42,#2f4384);color:#fff}.vt-pr strong{display:block;line-height:1.3}.vt-pr li span{color:var(--mute);font-size:15px}
@media(max-width:860px){.vt-pr>div{grid-template-columns:minmax(0,1fr)}}
.vt-r{list-style:none;margin:26px 0 0;padding:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 clamp(24px,5vw,72px)}.vt-r li{padding:18px 0;border-top:1px solid #33406f}.vt-r b{display:block;font-size:20px;margin-bottom:4px}.vt-r span{color:#c9d0e4}
.vt-d{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px 32px;margin-top:20px}.vt-d div{border-top:1px solid var(--line);padding:14px 0}.vt-d b{display:block}.vt-d span{color:var(--mute);font-size:15px}
#vitProj:empty{display:none}.vt-in{max-width:74ch;color:var(--mute);font-size:18px;margin-bottom:22px}
.vt-et{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:8px}.vt-et button{display:flex;flex-direction:column;align-items:center;gap:8px;padding:16px 8px;border:1.5px solid var(--line);border-radius:16px;background:var(--card);color:var(--ink);font:500 16px Outfit,sans-serif;cursor:pointer}.vt-et .ic{width:30px;height:30px;color:var(--acc2)}.vt-et button[aria-selected=true]{background:light-dark(#0d1b42,#2f4384);border-color:transparent;color:#fff}.vt-et button[aria-selected=true] .ic{color:#ff9a86}
#vtEp{display:grid;grid-template-columns:1fr 1.15fr 1fr;gap:18px 40px;padding:28px 4px}#vtEp h3{font-size:28px;margin:0 0 8px}#vtEp h4{margin:0 0 10px}#vtEp p{margin:0 0 16px}#vtEp ul{list-style:none;margin:0;padding:0;display:grid;gap:10px}#vtEp li{display:flex;gap:12px}#vtEp li .ic{width:22px;height:22px;flex:none;color:var(--acc2)}.vt-i{border:1.5px solid var(--line);border-radius:99px;padding:7px 14px;color:var(--ink);text-decoration:none;font-size:15px}.vt-i:hover{border-color:var(--ink)}
@media(max-width:860px){#vtEp{grid-template-columns:minmax(0,1fr)}.vt-et{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media(max-width:860px){.vt-hero .in,.vt-ax{grid-template-columns:minmax(0,1fr)}.vt-r{grid-template-columns:minmax(0,1fr)}.vt-d{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:560px){.vt-p{grid-template-columns:repeat(2,minmax(0,1fr))}.vt-d{grid-template-columns:minmax(0,1fr)}.vt-g>div{grid-template-columns:minmax(0,120px) minmax(0,1fr);font-size:13px}}
</style>`);

/* ---- demander un accès ---- */
const dlg = document.createElement('dialog'); dlg.id = 'accD'; dlg.setAttribute('aria-labelledby', 'accDt'); document.body.append(dlg);
function demande(k) {
  if (dlg.open) return; const [t, d] = TXT[k] || TXT.laboratory;
  dlg.innerHTML = accesEtat() === 'attente' ? '<h2 id="accDt">Vérification de votre accès…</h2><p>Réessayez dans un instant.</p><div class="row"><button type="button" class="btn ghost" data-x>Fermer</button></div>'
    : `<h2 id="accDt">🔒 ${esc(t)}</h2><p style="margin:0">${esc(d)}</p><div class="row"><a class="btn" href="${siteOff['f:apply'] ? '#contact' : '#apply'}" data-x>Demander un accès</a>${uid ? '' : '<button type="button" class="btn ghost" data-x data-login>J\'ai déjà un compte</button>'}<button type="button" class="btn ghost" data-x>Continuer la visite</button></div>`;
  dlg.showModal();
}
dlg.addEventListener('click', e => { if (e.target === dlg || e.target.closest('[data-x]')) dlg.close() }, true);
document.addEventListener('click', e => { const b = e.target.closest('[data-acces]'); if (b) { e.preventDefault(); demande(b.dataset.acces) } });
const bande = (sel, k, t) => $(sel).insertAdjacentHTML('afterbegin', `<div class="vis-b" data-vb="${k}"><p>${t}</p><a class="btn sm" href="#apply">Demander un accès</a></div>`);
bande('#dh', 'datahub', '<b>Les données sur Haïti sont ouvertes à tout le monde.</b> Ouvrez-les sans compte. Les bases mondiales demandent un accès.');
$('#rl').insertAdjacentHTML('beforebegin', '<div class="vis-b" data-vb="laboratory"><p><b>Vous visitez le laboratoire.</b> Ouvrez chaque espace et chaque instrument. Les calculs et les résultats demandent un accès.</p><a class="btn sm" href="#apply">Demander un accès</a></div>');

/* ---- laboratoire : on regarde, rien ne se calcule. Écouté sur window, avant tous les instruments. ---- */
const VOIR = '[data-lt],[data-la],[data-la-app],[data-la-f],[data-go-lt],[data-eco],[data-eco-go],[data-fam],[data-pc-ro],[data-pc-sub],[data-qt],[data-qs1],[data-ro],[data-dpick],[data-dreset],[data-tcm],[data-wv],[data-cat],[data-adv],[data-mx],[data-mxd],summary';
const CACHE = '#ssOut,#plRes,#plGraphC,#plOut,#crOut', ACTIF = 'button,a,input,select,textarea,label,[contenteditable],[role=button],[tabindex]';
const dansLabo = e => verrou('laboratory') && e.target instanceof Element && !!e.target.closest('#rl');
const stop = e => { if (e.cancelable) e.preventDefault(); e.stopImmediatePropagation() };
addEventListener('click', e => { if (!dansLabo(e)) return; const t = e.target; if (t.closest(CACHE)) { stop(e); return demande('laboratory') }
  if (t.closest(VOIR) || !t.closest(ACTIF)) return; if (t.matches('input:not([type=checkbox],[type=radio],[type=file],[type=button],[type=submit]),textarea')) return; stop(e); demande('laboratory') }, true);
for (const k of ['beforeinput', 'input', 'change', 'submit', 'paste', 'drop']) addEventListener(k, e => { if (dansLabo(e) && !e.target.closest('[data-libre]')) { stop(e); demande('laboratory') } }, true);
for (const k of ['copy', 'cut', 'dragstart']) addEventListener(k, e => { if (dansLabo(e)) stop(e) }, true);
addEventListener('mousedown', e => { if (dansLabo(e) && e.target.closest('select')) { stop(e); demande('laboratory') } }, true);
addEventListener('keydown', e => { if (dansLabo(e) && (e.target.matches('select') && e.key !== 'Tab' || e.key === 'Enter' && e.target.matches('input'))) { stop(e); demande('laboratory') } }, true);

/* ---- Espace mentor vu par un visiteur ---- */
const ic = n => `<svg class="ic" aria-hidden="true"><use href="#i-${n}"/></svg>`, li = L => `<ul>${L.map(x => `<li>${ic('check')}<span>${x}</span></li>`).join('')}</ul>`;
function courbe() { // loi normale centrée réduite, tracée par le calcul ; zone colorée : entre -1,96 et 1,96
  const X = z => 260 + z * 68, Y = z => 250 - 205 * Math.exp(-z * z / 2), P = (a, b) => { let s = ''; for (let z = a; z <= b + 1e-9; z += (b - a) / 60) s += `L${X(z).toFixed(1)} ${Y(z).toFixed(1)}`; return s.slice(1) };
  return `<svg viewBox="0 0 520 310" role="img" aria-label="Courbe de la loi normale : 95 % des valeurs se trouvent entre moins 1,96 et plus 1,96 écarts-types"><path d="M${X(-1.96)} 250L${P(-1.96, 1.96)}L${X(1.96)} 250Z" fill="#e8553e" opacity=".85"/><path d="M${P(-3.5, 3.5)}" fill="none" stroke="#fff" stroke-width="3.5"/><path d="M16 250H504" stroke="#c9d0e4" stroke-width="1.5"/>${[-3, -2, -1, 0, 1, 2, 3].map(z => `<path d="M${X(z)} 250v7" stroke="#c9d0e4" stroke-width="1.5"/><text x="${X(z)}" y="276" text-anchor="middle" fill="#c9d0e4" font-size="15">${z === 0 ? 'μ' : (z > 0 ? '+' : '−') + Math.abs(z) + 'σ'}</text>`).join('')}<text x="260" y="190" text-anchor="middle" fill="#fff" font-size="40" font-weight="700">95 %</text><text x="260" y="303" text-anchor="middle" fill="#c9d0e4" font-size="15">Ce qu'un intervalle de confiance veut dire</text></svg>`;
}
/* ---- universités : une réponse libre (« ueh », « Univ. Quisqueya », « UEH - FDS ») rapportée à un seul établissement ---- */
const uNorm = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\b([a-z])\.(?=[a-z]\b)/g, '$1').replace(/[^a-z0-9]+/g, ' ').trim();
const VIDE = new Set('universite universitaire university univ uni de des du d la le les l a au aux en et of the haiti haitienne institut superieur superieure ecole faculte campus centre national nationale'.split(' '));
const mots = t => [...new Set(uNorm(t).split(' ').filter(m => m.length > 1 && !VIDE.has(m)).map(m => m.replace(/qu/g, 'k').replace(/ph/g, 'f').replace(/y/g, 'i').replace(/(.)\1/g, '$1')))]; // quisqueya, quiskeya, kiskeya
const proche = (a, b) => { if (a === b) return true; const n = Math.min(a.length, b.length), max = n > 8 ? 2 : n > 4 ? 1 : 0; if (!max || Math.abs(a.length - b.length) > max) return false;
  let L = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const M = [i]; for (let j = 1; j <= b.length; j++) M[j] = Math.min(L[j] + 1, M[j - 1] + 1, L[j - 1] + (a[i - 1] !== b[j - 1])); L = M } return L[b.length] <= max };
const dedans = (A, B) => A.length > 0 && A.every(a => B.some(b => proche(a, b)));
const UEH = UNIS[0], REPERE = UNIS.map(n => { // les facultés de l'UEH et les écoles de droit de province comptent pour l'UEH
  const ueh = /^UEH|^(École|Faculté) de Droit/.test(n), sig = [...n.matchAll(/\(([^)]+)\)/g)].map(m => m[1]), nom = n.replace(/^UEH – /, '').replace(/\([^)]*\)/g, '');
  return { nom: ueh ? UEH : n, sig: sig.filter(x => /^[A-Z]{2,}$/.test(x)), entier: uNorm(nom), mots: mots(nom) } });
function etablissement(t) { // nom de référence, '' si la réponse ne dit rien
  const u = uNorm(t), T = u.split(' '); if (!u || /^(aucune?|autre|non|neant|n a|na|rien|x+|test|pas encore.*|je ne.*)$/.test(u)) return '';
  if (/\bueh\b/.test(u) || /universite d etat|etat d haiti/.test(u)) return UEH;
  const e = REPERE.find(x => x.entier === u); if (e) return e.nom;
  // sigle court (UP, UC, FE…) : seulement écrit en capitales ou seul
  const s = REPERE.filter(x => x.sig.some(g => { const m = g.toLowerCase(); return T.includes(m) && (g.length > 3 || u === m || new RegExp('(^|[^A-Za-z])' + g + '([^A-Za-z]|$)').test(t)) })); if (s.length) return s[0].nom;
  const M = mots(t), c = REPERE.filter(x => x.mots.length && dedans(x.mots, M)).sort((a, b) => b.mots.length - a.mots.length); if (c.length) return c[0].nom;
  const i = M.length ? [...new Set(REPERE.filter(x => dedans(M, x.mots)).map(x => x.nom))] : []; if (i.length === 1) return i[0];
  return M.length ? '?' + M.sort().join(' ') : '';
}
function universites(L) { // Map : établissement → réponses regroupées
  const G = new Map(); for (const t of L) { let k = etablissement(t); if (!k) continue;
    if (k[0] === '?') { const M = k.slice(1).split(' '), d = [...G.keys()].find(x => { if (x[0] !== '?') return false; const N = x.slice(1).split(' '); return dedans(M, N) || dedans(N, M) }); if (d) k = d }
    (G.get(k) || G.set(k, new Set()).get(k)).add(String(t).trim()) }
  return G;
}

/* ---- chiffres publics : siteCfg/stats { etudiants, universites, maj }, sans aucun nom. Calculé par la page d'un administrateur, qui a déjà la base sous les yeux ; un visiteur ne lit que le total. ---- */
const NOTRE = () => [[LAB_PH.flatMap(p => p[2]).length, 'instruments d\'analyse au laboratoire'], [DHB.length, 'bases de données répertoriées'], [SESSIONS.length, 'séances de formation']];
let nEtu = 0, nUni = 0; const chiffres = L => `<ul>${(nEtu ? [[nEtu, 'étudiants dans le programme']] : []).concat(nUni ? [[nUni, 'universités différentes']] : [], nUni ? L.slice(0, 2) : L).map(([n, t]) => `<li><b>${n}</b><span>${t}</span></li>`).join('')}</ul>`;
const montreStat = () => { $('#hmStat').innerHTML = chiffres(NOTRE()); const v = $('#vtStat'); if (v) v.innerHTML = chiffres(NOTRE()) };
// Étudiant du programme : adresse de la base (Google Form ou accès donné) ou demande faite sur le site. La même adresse, le même compte ou le même nom complet = une seule personne.
function total() {
  const P = {}, chef = k => { while (P[k] !== k) k = P[k]; return k }, lie = (a, b) => { P[a] ??= a; P[b] ??= b; P[chef(a)] = chef(b) };
  const hors = new Set(comptes.filter(c => roles[c._id]?.admin || mentors.some(m => m.uid === c._id) || window.rjStg?.est(cptEm(c))).map(cptEm)), n = t => { const m = lieMots(t); return m.includes(' ') ? 'n:' + m : '' };
  const ajoute = (em, nom, u) => { em = String(em || '').trim().toLowerCase(); if (em && hors.has(em)) return; const C = [em && 'e:' + em, n(nom), u && 'u:' + u].filter(Boolean); for (const c of C) lie(C[0], c) };
  for (const em of elvSet) { ajoute(em, elvFic[em]?.nom); }
  for (const c of comptes) if (elvSet.has(cptEm(c))) ajoute(cptEm(c), '', c._id);
  for (const [u, L] of Object.entries(appsAll)) if (!u.startsWith('demo-') && !roles[u]?.admin && !mentors.some(m => m.uid === u)) for (const a of L) ajoute(a.email, a.nom, u);
  return Object.keys(P).filter(k => P[k] === k).length;
}
// dans l'Administration : le détail du compte, pour le vérifier
function montreUni(G) { let d = $('#uniD'); if (!d) { $('#t-vue').insertAdjacentHTML('beforeend', '<details class="acc" id="uniD" style="margin-top:18px"><summary></summary><div></div></details>'); d = $('#uniD') }
  d.firstChild.textContent = 'Universités des étudiants (' + G.size + ')'; const nom = (k, V) => k[0] === '?' ? [...V][0] : k;
  d.lastChild.innerHTML = '<p class="small mute">Ce nombre est affiché aux visiteurs, sans la liste. Les différentes écritures d\'un même établissement comptent une seule fois.</p>' + [...G].sort((a, b) => nom(...a).localeCompare(nom(...b), 'fr')).map(([k, V]) => `<div class="li"><b>${esc(nom(k, V))}</b>${V.size > 1 || nom(k, V) !== [...V][0] ? `<br><span class="small mute">Écrit : ${esc([...V].join(' ; '))}</span>` : ''}</div>`).join('') }
let cT; function compte() { clearTimeout(cT); if (!isAdmin || !accLu.elv || !accLu.apps || !accLu.cpt || !accLu.men) return; cT = setTimeout(async () => { const t = total(); if (!t) return;
  const G = universites([...elvSet].map(em => elvFic[em]?.etab).concat(Object.entries(appsAll).filter(([u]) => !u.startsWith('demo-') && !roles[u]?.admin && !mentors.some(m => m.uid === u)).flatMap(([, L]) => L.map(a => a.etab)))), u = G.size; montreUni(G);
  try { const r = db.doc('siteCfg/stats'), s = await r.get({ source: 'server' }); if (s.data()?.etudiants !== t || s.data()?.universites !== u) await r.set({ etudiants: t, universites: u, maj: Date.now() }); nEtu = t; nUni = u; montreStat() } catch (e) { console.warn('Statistique', e) } }, 3000) }
montreStat(); ready.then(() => db?.doc('siteCfg/stats').get().then(s => { nEtu = +s.data()?.etudiants || nEtu; nUni = +s.data()?.universites || nUni; montreStat() })).catch(() => {});

const ETAP = [ // icône, titre, ce qui s'y passe, contrôles, instruments, trace
  ['question', 'Question', 'Un constat daté devient un problème, puis une seule question. C\'est l\'étape qui décide de toutes les autres.', ['Le problème s\'appuie sur des faits et des écrits', 'La question est unique, ouverte et réalisable', 'La population, le lieu et la période sont dits'], [['Analyser un sujet', '#robot/sujet'], ['Carte d\'un domaine', '']], 'Une page : le constat, la question, les objectifs et les raisons de ce choix.'],
  ['livre', 'Littérature', 'On cherche avec méthode, on trie, on compare. Une revue n\'est pas une suite de résumés : elle montre les accords, les désaccords et le vide.', ['Les bases, les mots et les dates de recherche sont notés', 'Les sources se répondent entre elles', 'Le cadre théorique servira à l\'analyse'], [['Publications', '#publications'], ['Auto-formation', '#learn']], 'Un journal de recherche documentaire et un tableau de lecture.'],
  ['methode', 'Protocole', 'On choisit l\'approche, l\'échantillon et les outils avant le terrain. Tout changement ultérieur est daté et expliqué.', ['La méthode répond à la question', 'La taille de l\'échantillon est calculée ou justifiée', 'Le consentement et la protection des données sont prévus'], [['Laboratoire', '#laboratory'], ['Données ouvertes', '#datahub']], 'Un protocole signé et daté, un questionnaire ou un guide testé.'],
  ['graph', 'Analyse', 'Les données sont contrôlées, puis analysées comme prévu. Un résultat inattendu est un résultat.', ['Les valeurs manquantes et les exclusions sont comptées', 'Le test convient aux variables', 'L\'écart et son intervalle accompagnent la valeur p'], [['Laboratoire', '#laboratory'], ['Haïti en chiffres', '#informations']], 'Un fichier brut intact, un fichier nettoyé et le journal des traitements.'],
  ['plume', 'Rédaction', 'On écrit pour un lecteur pressé et sévère : une idée par paragraphe, une preuve par idée.', ['Les conclusions ne dépassent pas les données', 'Les limites et leurs conséquences sont dites', 'Chaque source citée est dans la bibliographie'], [['Mon parcours', '#robot/parcours'], ['Auto-formation', '#learn']], 'Des versions numérotées, avec les remarques reçues et les réponses.'],
  ['toque', 'Diffusion', 'On défend son travail devant un jury, puis on le propose à une revue ou à un colloque.', ['L\'exposé tient dans le temps donné', 'Les réponses au jury sont préparées', 'La revue visée est sérieuse et convient au sujet'], [['Face au jury', '#robot/jury'], ['Publier un travail', '#publications']], 'Le diaporama, la version déposée et les réponses aux évaluateurs.'],
];
let fait = false;
function vitrine() {
  const el = $('#p-vitrine');
  if (!fait) { fait = true;
el.innerHTML = `<div class="band dark ph vt-hero" style="--img:url(img/laboratoire.webp)"><div class="in"><div><h1>Espace encadreur</h1><p>Ici, on travaille comme dans une équipe de recherche : on cartographie un domaine, on lit avec un œil critique, on décide sur des preuves. Essayez.</p><div class="row"><button type="button" class="btn" data-vtgo="vtCarte">Cartographier un domaine</button><a class="btn ghost" href="#apply">Solliciter un encadreur</a></div></div>${courbe()}</div></div>
<div class="fm-fig" id="vtStat">${chiffres(NOTRE())}</div>
<div class="band"><div class="in" id="vtCarte"><h2>Que sait-on déjà sur votre sujet ?</h2><p class="vt-in">Avant de poser une question, un chercheur regarde qui a travaillé, où, quand, et ce qui manque. Écrivez votre domaine : la page interroge le catalogue mondial ouvert OpenAlex et explique les chiffres.</p><div data-vtc></div></div></div>
<div class="band soft"><div class="in"><h2>Lire comme un évaluateur</h2><p class="vt-in">Chaque texte remis est lu ligne par ligne. Touchez un passage souligné : vous voyez la remarque qu'un encadreur ferait, et comment corriger.</p><div data-vtl></div></div></div>
<div class="band"><div class="in"><h2>De la question à la publication</h2><p class="vt-in">Une recherche avance par étapes, et chaque étape laisse une trace vérifiable. Choisissez une étape.</p><div class="vt-et" role="tablist" aria-label="Étapes d'une recherche">${ETAP.map((e, i) => `<button type="button" role="tab" id="vtE${i}" aria-controls="vtEp" aria-selected="${!i}" data-vte="${i}">${ic(e[0])}<b>${e[1]}</b></button>`).join('')}</div><div id="vtEp" role="tabpanel" aria-live="polite"></div>
<div class="vt-f vt-g" role="img" aria-label="Calendrier de la recherche en 24 séances"><div class="h"><span>Étape</span><span><span>Semestre 1</span><span>Semestre 2</span></span></div>${PHASES.map(([a, b, t]) => `<div class="${a > 12 ? 's2' : ''}"><span>${esc(t)}</span><i style="--a:${a - 1};--n:${b - a + 1}"></i></div>`).join('')}</div></div></div>
<div class="band soft" id="vitProjB"><div class="in" id="vitProj"></div></div>
<div class="band dark"><div class="in"><h2>Ce que nous exigeons d'une recherche</h2><ul class="vt-r">${[['Reproductible', 'Le protocole permet à un autre chercheur de refaire l\'étude.'], ['Mesurée', 'Un résultat est donné avec sa marge d\'erreur et la taille de l\'effet.'], ['Sourcée', 'Une affirmation s\'appuie sur une source lue et citée.'], ['Éthique', 'Les participants donnent leur accord et leurs données sont protégées.']].map(([t, d]) => `<li><b>${t}</b><span>${d}</span></li>`).join('')}</ul></div></div>
<div class="band"><div class="in"><h2>Les travaux déjà réunis, par domaine</h2><p class="vt-in">Les encadreurs et les étudiants partent du même catalogue, haïtien et étranger.</p><div data-vtd></div><a class="btn ghost" href="#publications">Ouvrir le catalogue</a>
<div class="fm-att">${ic('mentor')}<p><b>Votre sujet mérite cette exigence.</b><br>Les noms des encadreurs et les travaux des étudiants restent confidentiels. Votre encadreur vous est présenté après votre demande.</p><a class="btn" href="#apply">Demander un accompagnement</a></div></div></div>`;
const etape = i => { const [, t, d, F, I, P] = ETAP[i]; el.querySelectorAll('[data-vte]').forEach((b, k) => { b.setAttribute('aria-selected', k === i); b.tabIndex = k === i ? 0 : -1 }); const z = el.querySelector('#vtEp'); z.setAttribute('aria-labelledby', 'vtE' + i); z.innerHTML = `<div><h3>${t}</h3><p>${d}</p></div><div><h4>Ce que l'encadreur vérifie</h4>${li(F)}</div><div><h4>Les instruments</h4><p class="cr-m">${I.map(([n, h]) => h ? `<a class="vt-i" href="${h}">${n}</a>` : `<button type="button" data-vtgo="vtCarte">${n}</button>`).join('')}</p><h4>La trace à garder</h4><p>${P}</p></div>` };
etape(0); el.addEventListener('click', e => { let b; if (b = e.target.closest('[data-vte]')) etape(+b.dataset.vte); else if (b = e.target.closest('[data-vtgo]')) { const c = el.querySelector('#' + b.dataset.vtgo); c.scrollIntoView({ behavior: 'smooth' }); c.querySelector('input')?.focus({ preventScroll: true }) } });
el.addEventListener('keydown', e => { const b = e.target.closest('[data-vte]'), p = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!b || !p) return; e.preventDefault(); const i = (+b.dataset.vte + p + ETAP.length) % ETAP.length; etape(i); el.querySelector('#vtE' + i).focus() });
const C = window.rjCher; if (C) { C.carte(el.querySelector('[data-vtc]')); C.critique(el.querySelector('[data-vtl]')); C.fonds(el.querySelector('[data-vtd]')) }
  }
  const z = $('#vitProj'); try { Promise.resolve(window.rjRech?.publique?.(z)).catch(e => console.warn('Projets publics', e)) } catch (e) { console.warn('Projets publics', e) }
}
new MutationObserver(() => $('#vitProjB')?.classList.toggle('hide', !$('#vitProj').childElementCount)).observe($('#p-vitrine'), { childList: true, subtree: true });

window.rjVis = { vitrine, demande, compte, universites };
compte();
window.rjStg?.lu.then(() => { accLu.stg = 1; route(true) });
route(true);
})();

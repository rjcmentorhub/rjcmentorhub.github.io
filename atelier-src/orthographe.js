// Correcteur français, exécuté dans le navigateur (Worker) : aucun texte ne sort de l'ordinateur. Construction : voir README.md.
import { getModuleLoader } from 'emscripten-wasm-loader';
import { hunspellLoader } from 'hunspell-asm/dist/cjs/hunspellLoader';
import * as moteur from 'hunspell-asm/dist/cjs/lib/browser/hunspell';
const base = new URL('data/', self.location.href);
const pret = (async () => {
  const [aff, dic, f] = await Promise.all([...['fr-aff.txt', 'fr-dic.txt'].map(async n => { const r = await fetch(new URL(n, base)); if (!r.ok) throw new Error(n + ' ' + r.status); return new Uint8Array(await r.arrayBuffer()) }), (async () => (await getModuleLoader(m => hunspellLoader(m), moteur.default || moteur))())()]);
  return f.create(f.mountBuffer(aff, 'fr.aff'), f.mountBuffer(dic, 'fr.dic')) })();
let H; const connus = new Map(), bon = m => { let b = connus.get(m); if (b === undefined) connus.set(m, b = H.spell(m)); return b };

/* ---- accents oubliés : on essaie les lettres accentuées avant les suggestions générales ---- */
const LETTRES = ['aàâä', 'cç', 'eéèêë', 'iîï', 'oôö', 'uùûü'], FAMILLE = {}; for (const f of LETTRES) for (const x of f) FAMILLE[x] = f;
const casse = (modele, m) => modele === modele.toUpperCase() && modele.length > 1 ? m.toUpperCase() : modele[0] !== modele[0].toLowerCase() ? m[0].toUpperCase() + m.slice(1) : m;
const vusAccents = new Map();
function accents(mot) { if (vusAccents.has(mot)) return vusAccents.get(mot); const L = mot.toLowerCase(), out = [], nomPropre = mot !== L;
  for (const d of [L, L.replace(/oe/g, 'œ')]) { if (d !== L && bon(d)) out.push(d); const P = [...d].map((c, i) => FAMILLE[c] ? i : -1).filter(i => i >= 0); let essais = 0;
    const va = (m, k, reste) => { for (let j = k; j < P.length && essais < 900; j++) for (const c of FAMILLE[d[P[j]]]) { if (c === d[P[j]]) continue; const n = m.slice(0, P[j]) + c + m.slice(P[j] + 1); if (reste === 1) { essais++; if ((bon(n) || nomPropre && bon(casse(mot, n))) && !out.includes(n)) out.push(n) } else va(n, j + 1, reste - 1) } };
    for (let n = 1; n <= 3 && !out.length; n++) va(d, 0, n) }
  const r = out.map(x => casse(mot, x)); vusAccents.set(mot, r); return r }
const vuesSuggestions = new Map();
function suggestions(mot) { if (!vuesSuggestions.has(mot)) { const A = accents(mot), S = H.suggest(mot).filter(x => !A.includes(x)); vuesSuggestions.set(mot, [...A, ...S.filter(x => !/[ -]/.test(x)), ...S.filter(x => /[ -]/.test(x))].slice(0, 5)) } return vuesSuggestions.get(mot) }

/* ---- fautes que le dictionnaire ne voit pas : seulement des cas presque sûrs ---- */
const V = 'aàâeéèêiîoôuûœ', B = '(?<![\\p{L}\'’-])', F = '(?![\\p{L}\'’-])';
const AVOIR = `(?:j['’]ai|tu as|(?:il|elle|on|qui|ça|cela) (?:a|avait|aura|aurait)|nous (?:avons|avions)|vous (?:avez|aviez)|(?:ils|elles) (?:ont|avaient|auront|auraient))`;
const R = [
  [`${B}(grace|quant|face|jusqu['’]|par rapport|grâce)( ?)a${F}`, (m, x, e) => (x.toLowerCase() === 'grace' ? casse(x, 'grâce') : x) + e + 'à', '« à » prend un accent ici.'],
  [`${B}a (partir|cause|travers|savoir|condition|propos|côté|moins|force|titre|cet égard|ce sujet|ce stade|l['’]aide|l['’]issue|la fois|la suite|la fin|la base|long terme|court terme|moyen terme)${F}`, (m, x) => (m[0] === 'A' ? 'À ' : 'à ') + x, '« à » prend un accent ici.'],
  [`${B}(il|elle|on) à (été|eu|fait|pu|dû|dit|pris|permis|montré|donné|mis|vu|voulu|su|reçu|suivi|choisi|établi|identifié|analysé|réalisé|constaté|étudié)${F}`, (m, x, y) => x + ' a ' + y, 'Le verbe avoir s\'écrit « a », sans accent.'],
  [`${B}(ils|elles) on ([\\p{L}]+(?:é|ée|és|ées|i|u|is|it))${F}`, (m, x, y) => x + ' ont ' + y, 'Avec « ils » ou « elles », le verbe avoir s\'écrit « ont ».'],
  [`${B}(ils|elles) son${F}`, (m, x) => x + ' sont', 'Le verbe être s\'écrit « sont ».'],
  [`${B}(${AVOIR}) ([\\p{L}]{2,})er${F}`, (m, x, y) => bon(y + 'é') && !/^(hi|ch|am|fi|entie|premi|derni)$/i.test(y) && x + ' ' + y + 'é', 'Après avoir, le participe passé se termine par « é ».'],
  [`${B}(des|mes|tes|ses|ces|nos|vos|plusieurs|quelques) ([\\p{Ll}]{3,})${F}`, (m, d, n) => !/[sxz]$/.test(n) && !/(ment|eau|eu|al|ail)$/.test(n) && !INV.has(n) && bon(n) && bon(n + 's') && d + ' ' + n + 's', 'Accord au pluriel.'],
  [`${B}(des|mes|tes|ses|ces|nos|vos|plusieurs|quelques) ([\\p{Ll}]{3,})(eau|ement)${F}`, (m, d, n, f) => bon(n + f) && bon(n + f + (f === 'eau' ? 'x' : 's')) && `${d} ${n}${f}${f === 'eau' ? 'x' : 's'}`, 'Accord au pluriel.'],
  [`${B}(le|la|de|que|ne|je|me|te|se|jusque|lorsque|puisque) ([${V}][\\p{Ll}]+)${F}`, (m, d, n) => !SANSEL.test(n) && bon(n) && bon(d.slice(0, -1) + '\'' + n) && d.slice(0, -1) + '’' + n, 'Il faut une apostrophe devant une voyelle.'],
  [`${B}([\\p{L}]{2,}) \\1${F}`, (m, x) => !/^(nous|vous|très|bla|cha|pas|ha|hé|là)$/i.test(x) && x, 'Mot répété.'],
  [`${B}si j['’](?:aurai|aurais)${F}`, m => m.replace(/aurais?$/, 'avais'), 'Après « si », on écrit « j’avais ».']
].map(([r, f, t]) => [new RegExp(r, 'giu'), f, t]);
const INV = new Set('quatre cinq sept huit neuf onze douze treize quatorze quinze seize vingt trente quarante cinquante soixante cent mille autre très trop non quasi demi dire lire être avoir faire rire soi que qui dont'.split(' ').filter(x => x !== 'autre'));
const SANSEL = /^(onz|oui|ouistiti|un$|une$|uns|huit|yaourt|ulul|unième|uhlan|ouate|a$|à$|y$|et$|ou$|où$|en$|est$|au$|aux$|ex$|e$|i$|o$|u$)/;

const ELISION = /^(?:[ldjmtsnc]|qu|jusqu|lorsqu|puisqu|quoiqu)['’]/i, MOT = /[\p{L}\p{M}\d]+(?:['’-][\p{L}\p{M}\d]+)*/gu;
// un nom propre ou un sigle inconnu n'est pas une faute ; en début de phrase, on ne peut pas savoir
const nomOuSigle = (p, t, j) => /\p{Lu}/u.test(p.slice(1)) || /^\p{Lu}/u.test(p) && !/(^|[.!?:…]\s*|\n)$/u.test(t.slice(0, j));
function verifie(t) { const F = [], P = (i, m, plus) => F.push({ start: i, end: i + m.length, kind: 'spelling', ...plus }); let mots = 0, faux = 0;
  for (const x of t.matchAll(MOT)) { let m = x[0], i = x.index; const avant = t[i - 1], apres = t.slice(i + m.length, i + m.length + 2);
    if (/\d/.test(m) || /[@/\\_]/.test(avant || '') || /^(@|\/|_|\.\p{L})/u.test(apres)) continue; mots++;
    if (bon(m)) continue; let k; while ((k = m.match(ELISION)) && m.length > k[0].length) { m = m.slice(k[0].length); i += k[0].length }
    if (bon(m)) continue; let mauvais = [[i, m]]; if (m.includes('-') && !accents(m).length) { mauvais = []; let j = i; for (const p of m.split('-')) { if (p.length > 1 && !bon(p)) mauvais.push([j, p]); j += p.length + 1 } if (!mauvais.length) continue }
    mauvais = mauvais.filter(([j, p]) => p.length > 1 && (accents(p).length || !nomOuSigle(p, t, j))); if (!mauvais.length) continue; if (mauvais.some(([, p]) => !accents(p).length)) faux++;
    for (const [j, p] of mauvais) P(j, p, { ruleId: 'mot', replacements: accents(p).slice(0, 5) }) }
  if (mots > 7 && faux / mots > .45) return null; // sans doute une autre langue : résumé en anglais, passage en créole
  for (const [r, f, message] of R) for (const x of t.matchAll(r)) { const y = f(...x); if (!y || y === x[0]) continue; const a = x.index, b = a + x[0].length; if (F.some(z => z.start < b && z.end > a)) continue; P(a, x[0], { ruleId: 'regle', message, replacements: [y] }) }
  return F }
const tout = S => { const fautes = [], autres = []; for (const s of S) { const L = verifie(s.text); if (L) fautes.push(...L.map(x => ({ ...x, segmentId: s.id }))); else autres.push(s.id) } return { fautes, autres } };
self.onmessage = async e => { const { n, segments, mot } = e.data; try { H = await pret; postMessage({ n, r: mot ? suggestions(mot) : tout(segments) }) } catch (x) { postMessage({ n, erreur: String(x?.message || x) }) } };

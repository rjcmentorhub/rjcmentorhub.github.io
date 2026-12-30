/* Publications : travaux déposés dans l'archive ouverte HAL par des institutions haïtiennes, thèses et mémoires sur Haïti, géosciences d'Haïti.
   Lecture directe de l'API publique de HAL (aucune donnée du visiteur n'est envoyée), copie gardée un jour dans le navigateur. */
window.RJ_HAL = (() => {
  const API = 'https://api.archives-ouvertes.fr/search/?wt=json', CLE = 'rj_hal2';
  const Q = 'structCountry_s:ht OR (title_t:(haiti OR haitien OR haitienne OR haitiens OR haitian OR hispaniola) AND (docType_s:(THESE OR MEM) OR level0_domain_s:sdu))';
  const FL = 'halId_s,title_s,authFullName_s,producedDateY_i,docType_s,journalTitle_s,bookTitle_s,doiId_s,domain_s,structName_s,structCountry_s,submitType_s';
  const plat = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const net = t => { t = String(t || ''); if (/[<&]/.test(t)) t = new DOMParser().parseFromString(t, 'text/html').body.textContent; return t.replace(/\s+/g, ' ').trim() };
  const UNI = [
    ["Université d'État d'Haïti (UEH)", /universite d.? ?etat d.? ?haiti|urgeo\b|unite de recherche en geotech|langue, societe, education|henry christophe|universite de limonade|state university of haiti/],
    ['Université Quisqueya', /quisqueya|cre?ged\b|centre de recherche en gestion et economie du dev|laboratoire laque|laboratoire de qualite de l.eau et de l.env|appui aux politiques urbaines/],
    ["Université Notre-Dame d'Haïti (UNDH)", /notre.?dame d.? ?haiti/],
    ['ISTEAH', /isteah|etudes avancees d.? ?haiti/],
    ['Universités publiques en région', /universite publique d/],
    ['Bureau des Mines et de l\'Énergie (BME)', /bureau des mines/],
    ['GHESKIO', /gheskio|syndrome de kaposi/],
    ['Haïti Sciences et Société', /haiti sciences et societe/]];
  const DOM = [
    ['Géosciences', /\.sdu/], ['Agronomie et environnement', /\.sde|\.sdv\.sa|\.sdv\.ee|\.sdv\.bv|\.sdv\.ba/], ['Santé', /\.sdv\.(mhep|mp|spee|imm|sp|can|neu|bbm|mhe)/],
    ['Économie, gestion, finances', /\.shs\.(eco|gestion)|\.qfin/], ['Droit et sciences politiques', /\.shs\.(droit|scipo)/], ['Éducation', /\.shs\.edu/], ['Philosophie', /\.shs\.(phil|hisphilso)/],
    ['Psychologie et sciences sociales', /\.shs\.(langue|socio|anthro|hist|psy|genre|geo|museo|litt|relig|archeo|demo|archi|art|info|envir|stat)|\.scco/], ['Génie et technologie', /\.(info|spi|math|phys|chim|stat|nlin)/]];
  const TYP = { ART: 'Article', THESE: 'Thèse', HDR: 'Thèse', MEM: 'Mémoire', COUV: 'Chapitre de livre', OUV: 'Livre', COMM: 'Communication', POSTER: 'Communication', PROCEEDINGS: 'Communication', REPORT: 'Rapport', UNDEFINED: 'Prépublication', ISSUE: 'Livre' };
  const lire = d => {
    const st = plat([].concat(d.structName_s || []).join(' | ')), ht = [].concat(d.structCountry_s || []).includes('ht');
    const unis = UNI.filter(u => u[1].test(st)).map(u => u[0]), dm = [].concat(d.domain_s || []).join(' ');
    let doms = DOM.filter(x => x[1].test(dm)).map(x => x[0]); if (!doms.length) doms = [/\.shs/.test(dm) ? 'Psychologie et sciences sociales' : /\.sdv/.test(dm) ? 'Santé' : 'Autres domaines'];
    const au = [].concat(d.authFullName_s || []).map(net), src = net(d.journalTitle_s || d.bookTitle_s || ''), type = TYP[d.docType_s] || 'Autre';
    if (!unis.length) unis.push(ht ? 'Autres institutions haïtiennes' : 'Travaux sur Haïti menés ailleurs');
    return { _id: 'hal-' + d.halId_s, hal: d.halId_s, fixe: 1, type, titre: net([].concat(d.title_s || '')[0]), auteurs: au.slice(0, 4).join('; ') + (au.length > 4 ? ' et al.' : ''), annee: d.producedDateY_i ? String(d.producedDateY_i) : '',
      etab: unis.join(', '), unis, doms, filiere: doms.join(', '), motscles: '', resume: '', notice: d.submitType_s === 'notice' ? 1 : 0, source: 'archive ouverte HAL' + (src ? ', ' + src : ''),
      doi: d.doiId_s || '', lien: 'https://hal.science/' + d.halId_s, publishedAt: 0 } };
  let p = null;
  const charger = () => p ??= (async () => {
    let vieux = null; try { vieux = JSON.parse(localStorage.getItem(CLE)); if (vieux && Date.now() - vieux.t < 864e5 && vieux.l?.length) return vieux.l } catch { }
    try {
      const page = s => fetch(`${API}&rows=400&start=${s}&sort=${encodeURIComponent('producedDate_s desc,docid asc')}&fl=${FL}&q=${encodeURIComponent(Q)}`, { signal: AbortSignal.timeout(45000) }).then(r => { if (!r.ok) throw Error(r.status); return r.json() }).then(j => j.response);
      const a = await page(0), S = []; for (let s = 400; s < Math.min(a.numFound, 4000); s += 400) S.push(page(s));
      const L = [a, ...await Promise.all(S)].flatMap(x => x.docs).filter(d => d.halId_s && d.title_s).map(lire);
      try { localStorage.setItem(CLE, JSON.stringify({ t: Date.now(), l: L })) } catch { } return L
    } catch (e) { if (vieux?.l?.length) return vieux.l; p = null; throw e }
  })();
  const resume = async x => { const j = await (await fetch(`${API}&rows=1&fl=abstract_s,keyword_s&q=${encodeURIComponent('halId_s:"' + x.hal + '"')}`, { signal: AbortSignal.timeout(12000) })).json(), d = j.response?.docs?.[0] || {};
    x.resume = net([].concat(d.abstract_s || '')[0]) || 'Pas de résumé dans la notice HAL.'; x.motscles = [].concat(d.keyword_s || []).slice(0, 6).map(net).join(', ') };
  return { charger, resume }
})();

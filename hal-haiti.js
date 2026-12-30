/* Publications : travaux déposés dans l'archive ouverte HAL par des institutions haïtiennes, thèses et mémoires sur Haïti, géosciences d'Haïti.
   Et articles sur Haïti signés depuis une institution haïtienne, tous éditeurs confondus (Elsevier, Springer Nature, Wiley…), par le catalogue ouvert OpenAlex.
   Lecture directe des deux API publiques (aucune donnée du visiteur n'est envoyée), copie gardée un jour (HAL) ou sept jours (OpenAlex) dans le navigateur. */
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
    ['Géosciences', /\.sdu/], ['Agronomie et environnement', /\.sde|\.sdv\.sa|\.sdv\.ee|\.sdv\.bv|\.sdv\.ba/], ['Santé', /\.sdv\.(mhep|mp|spee|imm|sp|can|neu|bbm|mhe|aen|ot)/],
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
  /* OpenAlex */
  const OA = 'https://api.openalex.org/works', CO = 'rj_oa1', OF = 'authorships.institutions.country_code:ht,type:article|review|preprint|book-chapter|book|dissertation|report,title.search:haiti|haitian|haïti|haïtien|haïtienne|port-au-prince|hispaniola';
  const OI = [["Université d'État d'Haïti (UEH)", /^university of haiti|state university of haiti/], ['Université Quisqueya', /^quisqueya univ/], ["Université Notre-Dame d'Haïti (UNDH)", /notre dame d.haiti/], ['ISTEAH', /isteah|etudes avancees/], ['GHESKIO', /gheskio/], ['Ministère de la Santé publique (MSPP)', /ministere de la sante|ministry of public health/], ['Bureau des Mines et de l\'Énergie (BME)', /bureau des mines|bureau of mines/], ['Universités publiques en région', /universite publique d/]];
  const OT = { article: 'Article', review: 'Article', preprint: 'Prépublication', 'book-chapter': 'Chapitre de livre', book: 'Livre', dissertation: 'Thèse', report: 'Rapport' };
  const OD = [['Santé', /medicine|health|nurs|immuno|dentist|pharma|neuro|biochem/], ['Agronomie et environnement', /agricult|environmental|veterin/], ['Géosciences', /earth/], ['Économie, gestion, finances', /business|economics|decision/], ['Génie et technologie', /engineer|computer|energy|material|chemi|physics|math/], ['Psychologie et sciences sociales', /social|psycho|arts/]];
  const lireO = w => {
    const hi = [...new Set((w.authorships || []).flatMap(x => (x.institutions || []).filter(i => i.country_code === 'HT').map(i => plat(i.display_name))))], unis = OI.filter(o => hi.some(h => o[1].test(h))).map(o => o[0]);
    if (!unis.length) unis.push('Autres institutions haïtiennes');
    const au = (w.authorships || []).slice(0, 4).map(x => net(x.author?.display_name)).filter(Boolean), f = plat(w.primary_topic?.field?.display_name), sf = plat(w.primary_topic?.subfield?.display_name);
    const d = /^education/.test(sf) ? 'Éducation' : /politic|law/.test(sf) ? 'Droit et sciences politiques' : (OD.find(o => o[1].test(f)) || ['Autres domaines'])[0], lp = w.primary_location || {}, libre = !!w.open_access?.is_oa;
    const url = (libre && w.open_access.oa_url) || w.doi || lp.landing_page_url || '', id = String(w.id).split('/').pop(), src = net(lp.source?.display_name || lp.source?.host_organization_name || '');
    return { _id: 'oa-' + id, hal: 0, oa: id, fixe: 1, type: OT[w.type] || 'Autre', titre: net(w.title), auteurs: au.join('; ') + (w.authorships.length > 4 ? ' et al.' : ''), annee: String(w.publication_year || ''), etab: unis.join(', '), unis, doms: [d], filiere: d, motscles: '', resume: '',
      notice: libre ? 0 : 1, source: src || 'catalogue OpenAlex', doi: String(w.doi || '').replace(/^https?:\/\/doi\.org\//, ''), lien: /^https:\/\//.test(url) ? url : String(w.doi || '').replace(/^http:/, 'https:'), publishedAt: 0 } };
  let po = null;
  const chargerOA = () => po ??= (async () => {
    let vieux = null; try { vieux = JSON.parse(localStorage.getItem(CO)); if (vieux && Date.now() - vieux.t < 6048e5 && vieux.l?.length) return vieux.l } catch { }
    try {
      const page = n => fetch(`${OA}?per-page=200&page=${n}&sort=publication_date:desc&select=id,doi,title,publication_year,type,authorships,primary_location,open_access,primary_topic&filter=${encodeURIComponent(OF)}`, { signal: AbortSignal.timeout(60000) }).then(r => { if (!r.ok) throw Error(r.status); return r.json() });
      const a = await page(1), L = a.results.filter(w => w.title).map(lireO), N = Math.min(Math.ceil(a.meta.count / 200), 15);
      for (let n = 2; n <= N; n += 3) (await Promise.all([n, n + 1, n + 2].filter(x => x <= N).map(page))).forEach(j => L.push(...j.results.filter(w => w.title).map(lireO)));
      try { localStorage.setItem(CO, JSON.stringify({ t: Date.now(), l: L })) } catch { } return L
    } catch (e) { if (vieux?.l?.length) return vieux.l; po = null; throw e }
  })();
  const resume = async x => {
    const sg = { signal: AbortSignal.timeout(12000) };
    if (x.oa) { const j = await (await fetch(`${OA}/${x.oa}?select=abstract_inverted_index`, sg)).json(), t = []; Object.entries(j.abstract_inverted_index || {}).forEach(([m, P]) => P.forEach(i => t[i] = m)); x.resume = net(t.join(' ')) || 'L\'éditeur ne diffuse pas le résumé de ce travail en accès libre. Suivez le lien pour voir sa fiche.'; return }
    const j = await (await fetch(`${API}&rows=1&fl=abstract_s,keyword_s&q=${encodeURIComponent('halId_s:"' + x.hal + '"')}`, sg)).json(), d = j.response?.docs?.[0] || {};
    x.resume = net([].concat(d.abstract_s || '')[0]) || 'Pas de résumé dans la notice HAL.'; x.motscles = [].concat(d.keyword_s || []).slice(0, 6).map(net).join(', ') };
  return { charger, chargerOA, resume }
})();

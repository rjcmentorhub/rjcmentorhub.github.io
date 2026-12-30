/* Catalogue des travaux, haïtiens et étrangers : data/catalogue.json puis data/catalogue-2.json, tirés de la copie ouverte d'OpenAlex (CC0).
   Sert à Publications (source « oa »), au recensement d'Informations et au robot guide. Une ligne = [id, titre, auteurs, année, type, revue, domaine, doi ou lien, langue, citations, drapeaux, universités]. */
window.RJ_CATALOGUE = (() => {
  const lire = n => fetch('data/' + n + '.json?v=2').then(r => { if (!r.ok) throw Error(r.status); return r.json() }).then(j => j.l.map(([id, t, a, y, ty, s, d, u, lg, c, f, un]) => {
    const ht = !!(f & 1), libre = !!(f & 4), dom = j.dom[d], unis = ht ? (un.length ? un.map(i => j.uni[i]) : ['Autres institutions haïtiennes']) : [f & 2 ? 'Travaux sur Haïti menés ailleurs' : f & 8 ? 'Travaux sur la Caraïbe' : 'Travaux étrangers en français'], lien = /^https?:/.test(u) ? u.replace(/^http:/, 'https:') : u ? 'https://doi.org/' + u : 'https://openalex.org/' + id;
    return { _id: 'oa-' + id, hal: 0, oa: id, fixe: 1, type: j.ty[ty], titre: t, auteurs: a, annee: y ? String(y) : '', etab: unis.join(', '), unis, doms: [dom], filiere: dom, motscles: '', resume: '', notice: libre ? 0 : 1, source: s < 0 ? 'catalogue OpenAlex' : j.src[s], doi: /^https?:/.test(u) ? '' : u, lien, publishedAt: 0, ht, cit: c, lg: j.lg[lg] };
  }));
  let a = null, p = null;
  const debut = () => a ??= lire('catalogue').catch(e => { a = null; throw e }); // 7 000 travaux : tous ceux signés en Haïti, puis les plus cités et les plus récents
  const charger = () => p ??= debut().then(async A => A.concat(await lire('catalogue-2'))).catch(e => { p = null; throw e });
  return { debut, charger };
})();
